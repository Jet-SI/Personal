import { useEffect, useMemo, useRef, useState } from "react";
import { getPosition } from "suncalc";
import { examples, parseReport, roundPlace, sceneForCode, intensityForCode } from "@/lib/weather.mjs";

export interface Location {
  label: string;
  lat: number;
  lon: number;
  zone?: string;
}
type Sample = keyof typeof examples;
type Report = NonNullable<ReturnType<typeof parseReport>>;
export type Sky = ReturnType<typeof makeSky>;

function makeSky(
  now: number,
  place: Location | null,
  report: Report | null,
  sample: Sample | null,
  theme: string | null,
) {
  const date = new Date(now);
  const offset = date.getHours() + date.getMinutes() / 60 - 12;
  // Before opting into a location, use the device clock without a network request.
  const pos = place && getPosition(date, place.lat, place.lon);
  let alt = pos ? (pos.altitude * 180) / Math.PI : 51 * Math.cos((offset * Math.PI) / 12);
  let az = pos ? (pos.azimuth * 180) / Math.PI : offset * 15;
  let code = report?.code ?? 0,
    cover = report?.cover ?? 18,
    wind = report?.wind ?? 10;
  if (sample) {
    const [, a, b, c, d, e] = examples[sample];
    alt = Number(a);
    az = Number(b);
    code = Number(c);
    cover = Number(d);
    wind = Number(e);
  }
  // A manual color preference changes the lighting while preserving precipitation.
  if (theme === "light" && alt < -4) alt = 30;
  if (theme === "dark" && alt >= -4) alt = -28;
  const kind = sceneForCode(code);
  const direction = sample ? 65 : (report?.direction ?? 65);
  return {
    alt,
    az,
    kind,
    wind,
    cover: Math.max(
      cover,
      kind === "fog" ? 92 : kind === "clouds" ? 82 : kind === "clear" || kind === "partly" ? 0 : 75,
    ),
    crosswind: -Math.sin((direction * Math.PI) / 180) * Math.min(wind, 55),
    intensity: intensityForCode(code),
  };
}

function previewMode() {
  const key = new URLSearchParams(window.location.search).get("weather");
  return key && Object.hasOwn(examples, key) ? (key as Sample) : null;
}

export function useWeather(active: boolean, reduced: boolean) {
  const [now, setNow] = useState<number | null>(null);
  const [place, setPlace] = useState<Location | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [pending, setPending] = useState(false);
  const [visible, setVisible] = useState(true);
  const [sample, setSample] = useState<Sample | null>(null);
  const [preview, setPreview] = useState(false);
  const [theme, setTheme] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState(false);
  const nextRefresh = useRef(0);

  useEffect(() => {
    function init() {
      const chosen = previewMode();
      setSample(chosen);
      const comparing = !!chosen || new URLSearchParams(window.location.search).get("weather") === "local";
      setPreview(comparing);
      try {
        const saved = localStorage.getItem("profile.theme");
        setTheme(comparing ? null : saved);
        setPaused(localStorage.getItem("profile.paused") === "yes");
      } catch {}
    }
    function visibility() {
      setVisible(!document.hidden);
      if (!document.hidden) setNow(Date.now());
    }
    init();
    visibility();
    window.addEventListener("popstate", init);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("popstate", init);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  const running = active && visible;
  useEffect(() => {
    if (!active) setOpen(false);
  }, [active]);
  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(tick);
  }, [running]);

  const local = running && !sample;
  useEffect(() => {
    if (!local || !place) return;
    let disposed = false;
    let timer: ReturnType<typeof setTimeout>;
    const controller = new AbortController();
    async function loadWeather(location: Location) {
      const params = new URLSearchParams({
        latitude: String(location.lat),
        longitude: String(location.lon),
        current: "temperature_2m,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m",
        timezone: "auto",
        timeformat: "unixtime",
        forecast_days: "1",
      });
      setPending(true);
      let fresh: Report | null = null;
      try {
        const response = await fetch("https://api.open-meteo.com/v1/forecast?" + params, {
          referrerPolicy: "no-referrer",
          credentials: "omit",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(9000)]),
        });
        if (response.ok) fresh = parseReport(await response.json(), Date.now());
      } catch {
        /* Keep the sun calculation available offline. */
      }
      if (disposed) return;
      setPending(false);
      setReport(fresh);
      setNow(Date.now());
      const interval = fresh ? 900000 : 120000;
      nextRefresh.current = Date.now() + interval;
      timer = setTimeout(() => loadWeather(location), interval);
    }
    // Returning from another view must not trigger a new request every time.
    timer = setTimeout(() => loadWeather(place), Math.max(0, nextRefresh.current - Date.now()));
    return () => {
      disposed = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [local, place]);

  const skyTime = sample ? 0 : now;
  const sky = useMemo(
    () => (skyTime === null ? null : makeSky(skyTime, place, report, sample, theme)),
    [skyTime, place, report, sample, theme],
  );
  function changeTheme(value: string | null) {
    setTheme(value);
    if (preview) return;
    try {
      if (value) localStorage.setItem("profile.theme", value);
      else localStorage.removeItem("profile.theme");
    } catch {}
  }
  function choose(value: Sample | null) {
    setSample(value);
    setTheme(null);
    const url = new URL(window.location.href);
    url.searchParams.set("weather", value ?? "local");
    window.history.replaceState(null, "", url);
  }
  function locate(value: Location | null) {
    if (sample) choose(null);
    nextRefresh.current = 0;
    setPending(!!value);
    setReport(null);
    setPlace(value ? { ...value, ...roundPlace(value.lat, value.lon) } : null);
  }
  function pause() {
    setPaused(!paused);
    if (!preview)
      try {
        localStorage.setItem("profile.paused", paused ? "no" : "yes");
      } catch {}
  }
  return {
    open,
    setOpen,
    preview,
    sample,
    choose,
    sky,
    now,
    place,
    report,
    pending,
    locate,
    theme,
    changeTheme,
    paused,
    reduced,
    pause,
    animate: running && !reduced && !paused,
  };
}
export type WeatherState = ReturnType<typeof useWeather>;

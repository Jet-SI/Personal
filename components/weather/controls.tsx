import { useCallback, useEffect, useRef, useState } from "react";
import { examples, sceneForCode } from "@/lib/weather.mjs";
import type { Location, WeatherState } from "./use-weather";

const labels = {
  clear: "Clear",
  partly: "Partly cloudy",
  clouds: "Overcast",
  fog: "Fog",
  rain: "Rain",
  showers: "Showers",
  snow: "Snow",
  storm: "Thunderstorm",
};
const samples = Object.keys(examples) as (keyof typeof examples)[];

export function WeatherPreview({ weather }: { weather: WeatherState }) {
  if (!weather.preview) return null;
  return (
    <div className="weather-preview" role="group" aria-label="模拟天气" lang="zh-CN">
      <button
        type="button"
        aria-pressed={!weather.sample}
        onClick={() => {
          weather.choose(null);
          weather.setOpen(true);
        }}
      >
        当地
      </button>
      {samples.map((key) => (
        <button
          key={key}
          type="button"
          aria-pressed={weather.sample === key}
          onClick={() => weather.choose(key)}
        >
          {examples[key][0]}
        </button>
      ))}
    </div>
  );
}

interface CityResult {
  id: number;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

function LocationChooser({ onChange }: { onChange: (place: Location) => void }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [results, setResults] = useState<CityResult[]>([]);
  const version = useRef(0);
  useEffect(
    () => () => {
      version.current++;
    },
    [],
  );

  function locate() {
    if (!navigator.geolocation || !window.isSecureContext) {
      setMessage("Location unavailable. Try searching for a city.");
      return;
    }
    const id = ++version.current;
    setBusy(true);
    setMessage("Waiting for location…");
    setResults([]);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (version.current !== id) return;
        onChange({ label: "Nearby", lat: coords.latitude, lon: coords.longitude });
      },
      () => {
        if (version.current !== id) return;
        setBusy(false);
        setMessage("Location unavailable. Try searching for a city.");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  }

  async function search(name: string) {
    if (name.length < 2) {
      setMessage("Enter at least two characters.");
      return;
    }
    const id = ++version.current;
    setResults([]);
    setMessage("Searching…");
    setBusy(false);
    try {
      const params = new URLSearchParams({
        name,
        count: "4",
        language: /[\u3400-\u9fff]/.test(name) ? "zh" : "en",
      });
      const response = await fetch("https://geocoding-api.open-meteo.com/v1/search?" + params, {
        referrerPolicy: "no-referrer",
        credentials: "omit",
        signal: AbortSignal.timeout(8500),
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      if (version.current !== id) return;
      setResults(data.results ?? []);
      setMessage(data.results?.length ? "" : "No cities found. Try another spelling.");
    } catch {
      if (version.current === id) setMessage("Search unavailable. Try again later.");
    }
  }
  return (
    <>
      <button type="button" className="weather-locate" onClick={locate} disabled={busy}>
        Use my location
      </button>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          void search(String(new FormData(e.currentTarget).get("city")).trim());
        }}
      >
        <input
          name="city"
          type="search"
          placeholder="Find a city"
          aria-label="City name"
          autoComplete="off"
          maxLength={60}
          onChange={() => {
            version.current++;
            setBusy(false);
            setResults([]);
            setMessage("");
          }}
        />
        <button type="submit" aria-label="Search cities">
          →
        </button>
      </form>
      <span role="status">{message}</span>
      {results.map((city) => (
        <button
          key={city.id}
          type="button"
          className="weather-city"
          onClick={() =>
            onChange({
              label: city.name,
              lat: city.latitude,
              lon: city.longitude,
              zone: city.timezone,
            })
          }
        >
          {[...new Set([city.name, city.admin1, city.country].filter(Boolean))].join(", ")}
        </button>
      ))}
      <p>
        Open-Meteo receives your city search or coordinates rounded to 0.1°. This site does not save your
        location.
      </p>
    </>
  );
}

export function WeatherControl({ weather: w }: { weather: WeatherState }) {
  const { open, setOpen } = w;
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }, [setOpen]);
  useEffect(() => {
    if (!open) return;
    function outside(e: Event) {
      if (e.target instanceof Node && !menu.current?.contains(e.target) && !trigger.current?.contains(e.target))
        setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, setOpen, close]);

  const time = w.now
    ? new Intl.DateTimeFormat("en-GB", {
        timeZone: w.report?.zone ?? w.place?.zone,
        hour: "2-digit",
        minute: "2-digit",
      }).format(w.now)
    : "";
  const title = w.sample
    ? "Preview · " + examples[w.sample][0]
    : (w.place?.label ?? "Local time") + " · " + time;
  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="weather-toggle"
        title="Local weather & motion"
        aria-label="Weather and motion"
        aria-expanded={open}
        aria-controls={open ? "weather-settings" : undefined}
        onClick={() => setOpen(!open)}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6.5 18a4.5 4.5 0 0 1-.68-8.95A6.5 6.5 0 0 1 18.36 10a4 4 0 0 1 .14 8Z" />
        </svg>
      </button>
      {open && (
        <div id="weather-settings" role="group" aria-label="Local weather" ref={menu}>
          <div className="weather-heading">
            <strong>{title}</strong>
            <button type="button" aria-label="Close weather settings" onClick={close}>
              ×
            </button>
          </div>
          {!w.sample && w.place && (
            <span role="status">
              {w.report
                ? labels[sceneForCode(w.report.code)] + " · " + w.report.temp + "°C"
                : w.pending
                  ? "Checking weather…"
                  : "Weather unavailable · sunlight only"}
            </span>
          )}
          <div className="weather-actions">
            <button type="button" onClick={w.pause} disabled={w.reduced}>
              {w.reduced ? "Reduced motion" : w.paused ? "Resume motion" : "Pause motion"}
            </button>
            {w.theme && (
              <button type="button" onClick={() => w.changeTheme(null)}>
                Auto theme
              </button>
            )}
          </div>
          <LocationChooser
            onChange={(value) => {
              w.locate(value);
              close();
            }}
          />
          <div className="weather-foot">
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo ↗
            </a>
            {(w.place || w.sample) && (
              <button
                type="button"
                onClick={() => {
                  w.locate(null);
                  close();
                }}
              >
                Time only
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

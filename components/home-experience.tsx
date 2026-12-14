"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { ExploreView } from "@/config/home";
import { devices } from "@/config/devices";
import { getDeviceTransitionDuration } from "@/lib/device-transition.mjs";

import AboutSection, { ExploreNav } from "./about-section";
import DeviceGrid from "./device-grid";
import HomeCollection from "./home-collection";
import HomeFrame from "./home-frame";

import { useWeather } from "./weather/use-weather";
import { WeatherBackground } from "./weather/background";
import { WeatherPreview } from "./weather/controls";

type HomeView = "profile" | ExploreView;

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const DEVICE_HINT_KEY = "devices.hintSeen";

export default function HomeExperience() {
  const [view, setView] = useState<HomeView>("profile");
  const [isExiting, setIsExiting] = useState(false);
  const [isDeviceReady, setIsDeviceReady] = useState(false);
  const [hasReadyModel, setHasReadyModel] = useState(false);
  const [showDeviceHint, setShowDeviceHint] = useState(false);
  const hintSeenRef = useRef(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const weather = useWeather(view === "profile", prefersReducedMotion);
  const dark = weather.sky ? weather.sky.alt < -4 : false;
  const gestureRef = useRef({ startedOnDevice: false });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const deviceHeadingRef = useRef<HTMLHeadingElement>(null);
  const focusDeviceViewRef = useRef(false);
  const restoreProfileFocusRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const transitionDuration = getDeviceTransitionDuration(devices.length);

  const clearExitTimer = useCallback(() => {
    if (exitTimerRef.current === null) return;
    window.clearTimeout(exitTimerRef.current);
    exitTimerRef.current = null;
  }, []);

  const enterView = useCallback((next: ExploreView, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    clearExitTimer();
    focusDeviceViewRef.current = next === "devices";
    restoreProfileFocusRef.current = false;
    setIsExiting(false);
    setIsDeviceReady(false);
    setHasReadyModel(false);
    setView(next);
  }, [clearExitTimer]);

  const closeView = useCallback(() => {
    if (view === "profile" || isExiting) return;

    clearExitTimer();
    restoreProfileFocusRef.current = true;
    setIsExiting(true);
    setIsDeviceReady(false);
    setShowDeviceHint(false);

    if (prefersReducedMotion) {
      setView("profile");
      setIsExiting(false);
      return;
    }

    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      setView("profile");
      setIsExiting(false);
    }, view === "devices" ? transitionDuration : 320);
  }, [clearExitTimer, isExiting, prefersReducedMotion, transitionDuration, view]);

  useEffect(() => {
    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);

    updatePreference();
    mediaQuery.addEventListener?.("change", updatePreference);
    return () => mediaQuery.removeEventListener?.("change", updatePreference);
  }, []);

  useEffect(() => {
    if (view !== "devices" || isExiting) return;

    if (prefersReducedMotion) {
      const frame = window.requestAnimationFrame(() => setIsDeviceReady(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const timer = window.setTimeout(() => setIsDeviceReady(true), transitionDuration);
    return () => window.clearTimeout(timer);
  }, [isExiting, prefersReducedMotion, transitionDuration, view]);

  useEffect(() => {
    if (!isDeviceReady || !hasReadyModel || hintSeenRef.current) return;
    hintSeenRef.current = true;
    try {
      if (sessionStorage.getItem(DEVICE_HINT_KEY)) return;
      sessionStorage.setItem(DEVICE_HINT_KEY, "1");
    } catch {
      // The in-memory flag still works when browser storage is disabled.
    }

    setShowDeviceHint(true);
    const timer = window.setTimeout(() => setShowDeviceHint(false), 4500);
    return () => window.clearTimeout(timer);
  }, [hasReadyModel, isDeviceReady]);

  useEffect(() => {
    if (view === "devices" && !isExiting && focusDeviceViewRef.current) {
      focusDeviceViewRef.current = false;
      deviceHeadingRef.current?.focus();
    }

    if (view === "profile" && !isExiting && restoreProfileFocusRef.current) {
      restoreProfileFocusRef.current = false;
      triggerRef.current?.focus();
    }
  }, [isExiting, view]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || view === "profile") return;
      event.preventDefault();
      closeView();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeView, view]);

  useEffect(() => () => clearExitTimer(), [clearExitTimer]);

  const handlePointerDownCapture = (event: React.PointerEvent<HTMLElement>) => {
    gestureRef.current.startedOnDevice =
      event.target instanceof Element && Boolean(event.target.closest(".device-model-hit-area"));
  };

  const handlePointerCancelCapture = () => {
    gestureRef.current.startedOnDevice = false;
  };

  const handleBlankClick = (event: React.MouseEvent<HTMLElement>) => {
    if (view !== "devices" || isExiting) return;

    if (event.target instanceof Element && event.target.closest("button, a")) return;
    const clickedInsideDevice =
      event.target instanceof Element && Boolean(event.target.closest(".device-model-hit-area"));
    if (clickedInsideDevice || gestureRef.current.startedOnDevice) {
      gestureRef.current.startedOnDevice = false;
      return;
    }

    closeView();
  };

  const profileHidden = view !== "profile" || isExiting;
  const deviceLayerHidden = view !== "devices" || isExiting;
  const deviceInteractive = view === "devices" && isDeviceReady && !isExiting;

  return (
    <div
      className={`g-home-experience g-view-${view}${isExiting ? " is-exiting" : ""}${isDeviceReady ? " is-device-ready" : ""}`}
      data-device-ready={deviceInteractive ? "true" : "false"}
      data-view={view}
      data-theme={dark ? "dark" : "light"}
      style={{ "--device-transition-duration": `${transitionDuration}ms` } as React.CSSProperties}
      onClick={handleBlankClick}
      onPointerCancelCapture={handlePointerCancelCapture}
      onPointerDownCapture={handlePointerDownCapture}
    >
      {view === "profile" && weather.sky && (
        <WeatherBackground sky={weather.sky} animate={weather.animate} />
      )}
      {view === "profile" && <WeatherPreview weather={weather} />}
      <AboutSection isHidden={profileHidden} />
      <HomeFrame
        home={view === "profile"}
        dark={dark}
        onClose={closeView}
        weather={weather}
        onToggleTheme={() => weather.changeTheme(dark ? "light" : "dark")}
      >
        <ExploreNav onExplore={enterView} />
      </HomeFrame>
      {(view === "projects" || view === "moments") && (
        <HomeCollection view={view} exiting={isExiting} onClose={closeView} />
      )}

      <section
        aria-hidden={deviceLayerHidden}
        aria-labelledby="device-view-heading"
        className="g-device-view"
        id="device-view"
        inert={deviceLayerHidden}
      >
        <h2
          ref={deviceHeadingRef}
          aria-describedby="device-instructions"
          className="g-sr-only"
          id="device-view-heading"
          tabIndex={-1}
        >
          Devices
        </h2>
        <p id="device-instructions" className="g-sr-only">
          Drag a model to rotate it. Press Escape or click the background to return.
        </p>
        <DeviceGrid
          isEnabled={view === "devices"}
          isExiting={isExiting}
          isInteractive={deviceInteractive}
          onModelReady={setHasReadyModel}
        />
      </section>
      {showDeviceHint && (
        <p className="g-device-hint" aria-hidden="true">
          <span>Drag to rotate · Click the background to return</span>
          <span>Swipe sideways to rotate · Tap outside to return</span>
        </p>
      )}
    </div>
  );
}

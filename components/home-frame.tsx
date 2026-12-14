"use client";

import { type ReactNode, useRef, useState } from "react";

import { WeatherControl } from "./weather/controls";
import type { WeatherState } from "./weather/use-weather";

function Music() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    setError(false);
    audio.volume = 0.55;
    try {
      await audio.play();
    } catch (reason) {
      if (!(reason instanceof DOMException && reason.name === "AbortError")) setError(true);
    }
  };

  const label = error ? "Retry music" : playing ? "Pause Soft Focus" : "Play music, Soft Focus";
  return (
    <>
      <audio
        ref={audioRef}
        src="/assets/audio/soft-focus.mp3"
        loop
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => { setError(true); setPlaying(false); }}
      />
      <button
        type="button"
        onClick={toggle}
        className="music-toggle"
        aria-label={label}
        title={label}
        aria-pressed={playing}
      >
        <span className="music-bars" aria-hidden="true"><i /><i /><i /><i /><i /></span>
      </button>
    </>
  );
}

interface FrameProps {
  children: ReactNode;
  home: boolean;
  dark: boolean;
  weather: WeatherState;
  onToggleTheme: () => void;
  onClose: () => void;
}

export default function HomeFrame({ children, home, dark, weather, onToggleTheme, onClose }: FrameProps) {
  return (
    <div className="home-tools">
      <div hidden={!home}>{children}</div>
      <Music />
      {home && <WeatherControl weather={weather} />}
      {home ? (
        <button
          type="button"
          className="theme-toggle"
          aria-label={dark ? "Use light theme" : "Use dark theme"}
          title={dark ? "Light mode" : "Dark mode"}
          onClick={onToggleTheme}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
            {dark ? <path d="M20.6 14.5A9 9 0 0 1 9.5 3.4a9 9 0 1 0 11.1 11.1Z" /> : (
              <>
                <circle cx="12" cy="12" r="4.45" />
                <path d="M12 1.5V4M12 20v2.5M1.5 12H4M20 12h2.5M4.5 4.5l1.8 1.8M17.7 17.7l1.8 1.8M4.5 19.5l1.8-1.8M17.7 6.3l1.8-1.8" />
              </>
            )}
          </svg>
        </button>
      ) : (
        <button className="exit-view" type="button" aria-label="Close and return home" onClick={onClose}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M5 5L19 19M19 5L5 19" />
          </svg>
        </button>
      )}
    </div>
  );
}

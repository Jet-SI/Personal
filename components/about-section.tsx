"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { ExploreView } from "@/config/home";
import { siteConfig } from "@/config/site";

const sections = [
  { id: "projects", title: "Projects" },
  { id: "devices", title: "Devices" },
  { id: "moments", title: "Moments" },
] as const;

const zhengzhouTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Shanghai",
  hour: "2-digit",
  minute: "2-digit",
});

function LocalTime({ location }: { location: string }) {
  const [time, setTime] = useState("");
  const show = () => setTime(zhengzhouTime.format(new Date()));

  useEffect(() => {
    if (!time) return;
    const timer = window.setTimeout(() => {
      setTime(zhengzhouTime.format(new Date()));
    }, 60_000 - (Date.now() % 60_000));
    return () => window.clearTimeout(timer);
  }, [time]);

  return (
    <button
      className="profile-location"
      type="button"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") show(); }}
      onClick={show}
      onFocus={show}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") setTime(""); }}
      onBlur={() => setTime("")}
      onKeyDown={(event) => { if (event.key === "Escape") setTime(""); }}
      aria-label={location + ", show local time"}
    >
      {location}
      <time aria-live="polite">{time && time + " CST"}</time>
    </button>
  );
}

export function ExploreNav({ onExplore }: {
  onExplore: (view: ExploreView, trigger: HTMLButtonElement) => void;
}) {
  return (
    <nav aria-label="Explore" className="explore-links">
      {sections.map(({ id, title }) => (
        <button
          key={id}
          type="button"
          data-section={id}
          aria-controls={id === "devices" ? "device-view" : undefined}
          onClick={(event) => onExplore(id, event.currentTarget)}
        >
          {title}
        </button>
      ))}
    </nav>
  );
}

export default function AboutSection({ isHidden }: { isHidden: boolean }) {
  return (
    <section
      aria-hidden={isHidden}
      aria-labelledby="profile-name"
      className="g-about-long-page"
      id="about"
      inert={isHidden}
    >
      <div className="g-about-content" id="main-content">
        <section className="g-about-row g-about-bio">
          <div className="g-about-bio-copy has-animation" data-delay="150">
            <h1 id="profile-name">{siteConfig.name}</h1>
            <p className="g-about-role">{siteConfig.role}</p>
            <p className="g-about-summary">
              {siteConfig.affiliation}<span>·</span><LocalTime location={siteConfig.location} />
            </p>
            <nav aria-label="Profile links" className="g-about-links">
              {siteConfig.links.resume && (
                <a
                  className="g-about-button"
                  href={siteConfig.links.resume}
                  rel="noreferrer"
                  target="_blank"
                >
                  View CV
                </a>
              )}
              <a
                className="g-about-button"
                href={siteConfig.links.github}
                rel="noreferrer"
                target="_blank"
              >
                GitHub
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M5 19 18 6M6 6h12v12" />
                </svg>
              </a>
              <a className="g-about-button" href={siteConfig.links.email}>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <rect x="2" y="4.5" width="20" height="15" rx="3" />
                  <path d="m3.5 6.5 7 5a2.6 2.6 0 0 0 3 0l7-5" />
                </svg>
                Email
              </a>
            </nav>
          </div>
          <div className="g-about-photo has-animation" data-delay="100">
            <Image
              alt={`${siteConfig.name} avatar`}
              height={1080}
              priority
              sizes="(max-width: 767px) clamp(108px, 32vw, 152px), clamp(196px, 19vw, 224px)"
              src="/assets/images/profile/me.jpg"
              width={1080}
            />
            <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="#ed8ea7" strokeLinecap="round">
              <path strokeWidth="4.6" d="M27 30Q22 24 12 17M39 22Q38 14 36 6M18 40Q12 38 5 38" />
            </svg>
          </div>
        </section>
      </div>
    </section>
  );
}

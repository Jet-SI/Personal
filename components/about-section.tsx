"use client";

import Image from "next/image";
import type { RefObject } from "react";

import { siteConfig } from "@/config/site";

interface AboutSectionProps {
  devicesButtonRef: RefObject<HTMLButtonElement | null>;
  isDevicesActive: boolean;
  isHidden: boolean;
  onDevicesClick: () => void;
}

export default function AboutSection({
  devicesButtonRef,
  isDevicesActive,
  isHidden,
  onDevicesClick,
}: AboutSectionProps) {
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
              {siteConfig.affiliation}<span>·</span>{siteConfig.location}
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
              <button
                ref={devicesButtonRef}
                aria-pressed={isDevicesActive}
                aria-controls="device-view"
                className="g-about-button"
                type="button"
                onClick={onDevicesClick}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M12 2 21 7v10l-9 5-9-5V7zM3.5 7.3 12 12l8.5-4.7M12 12v10" />
                </svg>
                Devices
              </button>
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

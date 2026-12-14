"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { moments, projects } from "@/config/home";

function Pager({ current, total, move }: {
  current: number;
  total: number;
  move: (step: number) => void;
}) {
  return (
    <div className="collection-pager">
      <button type="button" aria-label="Previous image" onClick={() => move(-1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg>
      </button>
      <span aria-live="polite">{String(current + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
      <button type="button" aria-label="Next image" onClick={() => move(1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12H20m-7-7 7 7-7 7" /></svg>
      </button>
    </div>
  );
}

function Project({ index, move }: { index: number; move: (step: number) => void }) {
  const app = projects[0];
  return (
    <article className="project-feature" aria-labelledby="projects-title">
      <div className="feature-copy">
        <div className="feature-title">
          <Image src={app.icon} unoptimized width={64} height={64} alt="" />
          <h2 id="projects-title" lang="zh-CN">{app.name}</h2>
        </div>
        <h3>A concert journal for iPhone</h3>
        <p>Keep your setlists, photos and notes together. Flip through your concert posters to revisit each show.</p>
        <a className="g-about-button feature-link" href={app.url} target="_blank" rel="noreferrer">
          App Store
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 19 19 5M6 5h13v13" />
          </svg>
        </a>
      </div>
      <div className="feature-screens">
        <button className="feature-screen" type="button" onClick={() => move(1)} aria-label="Show next app screenshot">
          <Image
            key={index}
            src={`/assets/yezai/screen-${index + 1}.jpg`}
            alt={app.screens[index]}
            width={552}
            height={1200}
            draggable={false}
            loading="eager"
            unoptimized
          />
        </button>
        <Pager current={index} total={app.screens.length} move={move} />
      </div>
    </article>
  );
}

function Print({ index }: { index: number }) {
  const item = moments[index];
  return (
    <>
      <Image alt={item.alt} width={540} height={540} unoptimized draggable={false} src={`/assets/moments/${item.image}.jpg`} />
      <span>{item.title}</span>
    </>
  );
}

interface CollectionProps {
  view: "projects" | "moments";
  exiting: boolean;
  onClose: () => void;
}

export default function HomeCollection({ view, exiting, onClose }: CollectionProps) {
  const isProject = view === "projects";
  const [index, setIndex] = useState(isProject ? 0 : -1);
  const total = isProject ? projects[0].screens.length : moments.length;
  const detail = !isProject && index !== -1;
  const section = useRef<HTMLElement>(null);
  const lastPrint = useRef<HTMLButtonElement | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const move = (step: number) => setIndex((old) => (old + step + total) % total);

  useEffect(() => {
    if (exiting) return;
    if (!detail && lastPrint.current) lastPrint.current.focus({ preventScroll: true });
    else section.current?.focus({ preventScroll: true });
  }, [detail, exiting]);

  return (
    <section
      ref={section}
      tabIndex={-1}
      id={view + "-view"}
      className={`home-collection ${view}-collection`}
      aria-label={isProject ? "Projects" : "Moments"}
      inert={exiting}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        if (detail) setIndex(-1);
        else onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && detail) {
          event.stopPropagation();
          setIndex(-1);
        }
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          const direction = event.key === "ArrowLeft" ? -1 : 1;
          if (index === -1) {
            const selected = direction === 1 ? 0 : total - 1;
            section.current?.querySelectorAll<HTMLButtonElement>(".moment-print")[selected]?.click();
          } else move(direction);
        }
      }}
      onTouchStart={(event) => {
        const point = event.touches[0];
        touch.current = { x: point.clientX, y: point.clientY };
      }}
      onTouchEnd={(event) => {
        if (index < 0 || !touch.current) return;
        const dx = event.changedTouches[0].clientX - touch.current.x;
        const dy = event.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      {isProject ? <Project index={index} move={move} /> : (
        <>
          <div className="moment-album" hidden={detail}>
            <h2 className="g-sr-only">Moments</h2>
            <div className="moment-prints">
              {moments.map((item, i) => (
                <button
                  key={item.image}
                  type="button"
                  className="moment-print"
                  style={{ animationDelay: `${i * 55}ms` }}
                  onClick={(event) => {
                    lastPrint.current = event.currentTarget;
                    setIndex(i);
                  }}
                >
                  <Print index={i} />
                </button>
              ))}
            </div>
          </div>
          {detail && (
            <div className="moment-detail">
              <button type="button" className="moment-print" aria-label="Return to all moments" onClick={() => setIndex(-1)}>
                <Print key={index} index={index} />
              </button>
              <Pager current={index} total={total} move={move} />
              <button className="all-moments" type="button" onClick={() => setIndex(-1)}>All moments</button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

import { useEffect, useRef } from "react";
import { precipitation } from "./precipitation";
import { renderSky } from "./sky";
import type { Sky } from "./use-weather";

export function WeatherBackground({ sky, animate }: { sky: Sky; animate: boolean }) {
  const layer = useRef<HTMLDivElement>(null);
  const frame = useRef<((dt: number) => void) | undefined>(undefined);
  const running = useRef(false);
  const request = useRef(0);

  useEffect(() => {
    const node = layer.current!;
    let resize: number, cleanup: number;
    function draw() {
      const w = node.clientWidth,
        h = node.clientHeight;
      if (!w || !h) return;
      const stage = document.createElement("div");
      stage.className = "sky-stage";
      renderSky(stage, sky, w, h);
      frame.current = precipitation(stage, w, h, sky);
      frame.current?.(0);
      const previous = node.lastElementChild;
      if (previous && running.current) {
        node.replaceChildren(previous, stage);
        stage.style.opacity = "0";
        void stage.offsetWidth;
        stage.style.opacity = "1";
        window.clearTimeout(cleanup);
        cleanup = window.setTimeout(() => previous.remove(), 800);
      } else node.replaceChildren(stage);
      if (running.current) start();
    }
    draw();
    let width = node.clientWidth,
      height = node.clientHeight;
    const observer = new ResizeObserver(() => {
      if (width === node.clientWidth && height === node.clientHeight) return;
      width = node.clientWidth;
      height = node.clientHeight;
      window.clearTimeout(resize);
      resize = window.setTimeout(draw, 120);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(cleanup);
      window.clearTimeout(resize);
    };
  }, [sky]);

  function start() {
    window.cancelAnimationFrame(request.current);
    if (!frame.current) return;
    let last = 0;
    function tick(t: number) {
      if (!frame.current || !running.current) return;
      if (t - last >= 31) {
        frame.current(Math.min(0.05, (t - last) / 1000));
        last = t;
      }
      request.current = window.requestAnimationFrame(tick);
    }
    request.current = window.requestAnimationFrame(tick);
  }
  useEffect(() => {
    running.current = animate;
    if (animate) start();
    return () => {
      running.current = false;
      window.cancelAnimationFrame(request.current);
    };
  }, [animate]);

  return <div ref={layer} className={animate ? "sky-layer" : "sky-layer sky-still"} aria-hidden="true" />;
}

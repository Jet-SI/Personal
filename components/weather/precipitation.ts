import type { Sky } from "./use-weather";

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const random = (low: number, high: number) => low + Math.random() * (high - low);

// Reuse tiny sprites for unfocused snow and the reflected light on wet glass.
function sprite(snow: boolean, dark: boolean, soft: boolean) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 32;
  const ctx = tile.getContext("2d")!;
  const fill = snow ? ctx.createRadialGradient(16, 16, 0, 16, 16, 16) : ctx.createLinearGradient(16, 2, 16, 30);
  if (snow) {
    fill.addColorStop(0, "#fff");
    fill.addColorStop(soft ? 0.25 : 0.66, soft ? "#ffffffcc" : "#fffffff2");
    fill.addColorStop(1, "#ffffff00");
  } else {
    fill.addColorStop(0, dark ? "#aab9ca" : "#556779");
    fill.addColorStop(0.53, "#8fabb52b");
    fill.addColorStop(0.85, "#f5faffd6");
    fill.addColorStop(1, "#fff");
  }
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(16, 16, snow ? 16 : 14, 0, Math.PI * 2);
  ctx.fill();
  if (!snow) {
    ctx.fillStyle = "#ffffffee";
    ctx.beginPath();
    ctx.ellipse(11, 9, 3.5, 2, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  return tile;
}
// A single feathered streak is sheared along each drop's velocity.
function streak() {
  const tile = document.createElement("canvas");
  tile.width = 4;
  tile.height = 64;
  const ctx = tile.getContext("2d")!;
  const light = ctx.createLinearGradient(0, 0, 0, 64);
  light.addColorStop(0, "#ffffff00");
  light.addColorStop(0.72, "#ffffffc9");
  light.addColorStop(0.97, "#fff");
  light.addColorStop(1, "#ffffff00");
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 4, 64);
  return tile;
}

function glass(w: number, h: number, dark: boolean) {
  const tile = sprite(false, dark, false);
  function bead() {
    const u = random(0.01, 0.23);
    return {
      x: w * (Math.random() > 0.5 ? u : 1 - u),
      y: random(-4, h),
      r: random(0.6, 2.2),
      v: 0,
      wait: random(2, 12),
      alpha: 0.68 * (1 - u * 3.6),
    };
  }
  const beads = Array.from({ length: Math.min(270, Math.ceil((w * h) / 4100)) }, bead);
  // Pair some beads on a common path so the larger one picks up water as it slides.
  for (let i = 0; i < beads.length - 1; i += 12) {
    const b = beads[i];
    b.r = 2.65;
    b.wait = random(0, 4);
    b.y *= 0.72;
    beads[i + 1].x = b.x + 1;
    beads[i + 1].y = b.y + random(14, 39);
  }
  return (ctx: CanvasRenderingContext2D, dt: number) => {
    for (const b of beads) {
      b.wait -= dt;
      b.r = Math.min(4.2, b.r + dt * 0.085);
      if (b.wait <= 0 && b.r > 2.2) {
        b.v = Math.min(125, b.v + dt * b.r * 61);
        b.y += b.v * dt;
        b.x += Math.cos(b.y * 0.09) * dt * 2.8;
        if (b.y > h + 10) {
          Object.assign(b, bead(), { y: -3, r: 2.8, wait: 0 });
          continue;
        }
        for (const next of beads) {
          if (next === b || Math.abs(next.y - b.y) > b.r + next.r || Math.abs(next.x - b.x) > b.r) continue;
          b.r = Math.min(4.2, Math.cbrt(b.r ** 3 + next.r ** 3));
          b.v += 22;
          Object.assign(next, bead(), { r: 0.45 });
        }
        if (b.wait < -1) {
          b.v = 0;
          b.wait = random(1, 6);
          b.r *= 0.77;
        }
      }
      const tail = b.v * 0.32;
      if (tail > 2) {
        ctx.globalAlpha = b.alpha * 0.45;
        ctx.fillStyle = "#fff";
        ctx.fillRect(b.x - b.r / 4, b.y - tail, b.r / 2, tail);
      }
      const ry = b.r * (1.13 + b.v * 0.005);
      ctx.globalAlpha = b.alpha;
      ctx.drawImage(tile, b.x - b.r, b.y - ry, b.r * 2, ry * 2);
    }
  };
}

export function precipitation(stage: HTMLElement, w: number, h: number, sky: Sky) {
  const { kind, crosswind, intensity } = sky;
  const snow = kind === "snow",
    storm = kind === "storm",
    showers = kind === "showers";
  if (!snow && !storm && !showers && kind !== "rain") return;
  const canvas = document.createElement("canvas");
  // Keep the animation buffer bounded even on high-DPI displays.
  const scale = Math.min(1, Math.sqrt(1800000 / (w * h)));
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  stage.append(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(scale, scale);
  const dark = sky.alt < -4;
  const flakes = snow ? [sprite(true, dark, false), sprite(true, dark, true)] : null;
  const trail = snow ? null : streak();
  const beads = snow ? null : glass(w, h, dark);
  const count = Math.min(
    480,
    Math.ceil(Math.max(68, (w * h) / 5600) * intensity * (storm ? 2.5 : showers ? 1.85 : 1)),
  );
  const particles = Array.from({ length: count }, () => {
    const depth = Math.random() ** 1.6;
    return {
      depth,
      x: random(0, w),
      y: random(0, h),
      phase: random(0, 6.28),
      weight: Math.random(),
      speed: (snow ? 17 : storm ? 360 : showers ? 295 : 209) * (1 + depth * 1.8) * random(0.81, 1.17),
    };
  });
  let elapsed = 0;
  return (dt: number) => {
    elapsed += dt;
    const gust = 1 + 0.3 * Math.sin(elapsed * 1.3) + 0.18 * Math.sin(elapsed * 0.57);
    const burst = showers ? 0.58 + 0.38 * Math.sin(elapsed * 0.93) : 1;
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      const { depth, phase, speed } = p;
      const wind = crosswind * gust;
      const sway = Math.sin(phase + elapsed * (0.64 + depth));
      const slope = wind * 0.012 + 0.026 * sway;
      p.y += speed * dt * (snow ? 1 + 0.13 * sway : 1);
      p.x += dt * (snow ? wind * (1 + depth) + sway * (14 + depth * 24) : slope * speed);
      if (p.y > h + 48) {
        p.y = -random(10, 80);
        p.x = random(0, w);
      }
      if (p.x < -15) p.x += w + 30;
      if (p.x > w + 15) p.x -= w + 30;
      const { x, y } = p;
      const edge = clamp((Math.abs(x / w - 0.5) - 0.25) * 4 + Math.max(0.31 - y / h, y / h - 0.81, 0) * 2.5);
      const strength = (0.17 + edge * 0.83) * clamp((burst - p.weight) * 7 + 0.1);
      if (flakes) {
        // Near flakes drift farther and fall faster than the distant layer.
        const radius = (1.1 + depth * 3.9) * (0.88 + 0.15 * Math.cos(phase + elapsed * 2));
        ctx.globalAlpha = strength * (0.59 + depth * 0.41);
        ctx.drawImage(flakes[depth > 0.7 ? 1 : 0], x - radius, y - radius, radius * 2, radius * 2);
      } else if (trail) {
        ctx.globalAlpha = strength * (0.28 + 0.49 * depth) * (dark ? 0.54 : 1);
        const length = speed * (0.031 + depth * 0.025);
        const width = 0.65 + depth * 0.85;
        ctx.setTransform(scale, 0, slope * scale, scale, x * scale, y * scale);
        ctx.drawImage(trail, -width / 2, -length, width, length);
      }
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    beads?.(ctx, dt);
  };
}

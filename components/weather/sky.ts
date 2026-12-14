import type { Sky } from "./use-weather";
const bounded = (x: number) => Math.max(0, Math.min(x, 1));
const smooth = (x: number) => bounded(x) ** 2 * (3 - 2 * bounded(x));
const color = (a: string, b: string, t: number) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
// Paint a static base once per lighting or viewport change. Wind and moving
// light use separate, composited layers, leaving the profile untouched.
export function renderSky(stage: HTMLDivElement, sky: Sky, w: number, h: number) {
  const { alt, az, kind, cover, wind } = sky;
  const rain = kind === "rain" || kind === "storm" || kind === "showers";
  stage.dataset.sky = kind;
  stage.style.setProperty("--drift", 36 - Math.min(20, wind * 0.78) + "s");
  stage.style.setProperty("--flow", sky.crosswind > 0 ? "alternate-reverse" : "alternate");
  const canvas = document.createElement("canvas");
  stage.append(canvas);
  stage.style.setProperty("--wind", 10 - Math.min(6, wind * 0.17) + "s");

  const ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2400000 / (w * h)));
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const ctx = canvas.getContext("2d", { alpha: false })!;
  if (!ctx) return;
  ctx.scale(ratio, ratio);
  let seed = 237843;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const between = (a: number, b: number) => a + random() * (b - a);
  const paint = (fill: string | CanvasGradient, weight = 1) => {
    ctx.globalAlpha = bounded(weight);
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  };
  function field(x: number, y: number, rx: number, ry: number, c: string, a: number) {
    ctx.save();
    ctx.translate(w * x, h * y);
    ctx.scale(w * rx, h * ry);
    const f = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    f.addColorStop(0, c);
    f.addColorStop(0.42, c + "97");
    f.addColorStop(0.76, c + "30");
    f.addColorStop(1, c + "00");
    ctx.globalAlpha = bounded(a);
    ctx.fillStyle = f;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  function wash(angle: number, stops: [number, string][], a = 1) {
    const x = Math.cos(angle),
      y = Math.sin(angle),
      d = (Math.abs(w * x) + Math.abs(h * y)) * 0.5;
    const g = ctx.createLinearGradient(w * 0.5 - d * x, h * 0.5 - d * y, w * 0.5 + d * x, h * 0.5 + d * y);
    for (const [f, c] of stops) g.addColorStop(f, c);
    paint(g, a);
  }
  const dark = alt < -4,
    morning = az < 0,
    cloud = cover / 100,
    shine = 1 - smooth((cloud - 0.05) / 1.02);
  const warm = 1 - smooth((alt - 1) / 22),
    twilight = 1 - smooth((-alt - 3) / 12);
  const x = 0.5 + 0.59 * Math.sin((az * Math.PI) / 180),
    y = 0.13 + warm * 0.55;
  const edge = smooth((az + 28) / 56),
    sideLight = smooth(Math.abs(az) / 36);
  if (dark) {
    wash(1.5, [
      [0, color("#0e1320", "#1b202a", cloud)],
      [0.62, color("#191f31", "#1c202a", cloud)],
      [1, "#171921"],
    ]);
    field(0.85, 0.04, 0.8, 0.93, "#51628c", 0.21 + shine * 0.27);
    field(0.11, 0.83, 0.76, 0.82, "#252639", 0.42);
    field(0.9, 1.2, 0.74, 0.56, "#78627e", 0.15);
    field(x, 0.96, 0.87, 0.74, "#82588c", twilight * 0.55);
    field(x, 1.09, 0.68, 0.43, "#f0a080", twilight * (0.28 + 0.5 * shine));
    field(0.12, 0.02, 0.63, 0.69, "#38455f", 0.16 + cloud * 0.2);
    if (shine > 0.1) {
      for (let i = 0; i < Math.min(w * 0.12, 158); i++) {
        const xx = random() * w,
          yy = random() ** 1.9 * h * 0.72,
          r = between(0.3, 1);
        ctx.globalAlpha = shine * between(0.12, 0.5) * (1 - yy / h);
        ctx.beginPath();
        ctx.arc(xx, yy, r, 0, Math.PI * 2);
        ctx.fillStyle = "#d3e0ff";
        ctx.fill();
        if (i % 19 === 0) field(xx / w, yy / h, 6 / w, 6 / h, "#b9d7ff", shine * 0.22);
      }
      ctx.globalAlpha = 1;
    }
  } else {
    const top = color("#e9f2fb", morning ? "#faf2e5" : "#dddbf0", warm);
    const base = color("#fefefd", morning ? "#fffaf1" : "#fff3e9", warm);
    const foot = color("#f5f6f4", morning ? "#f2e8dc" : "#fadbc6", warm);
    wash(Math.PI / 2, [
      [0, top],
      [0.45, base],
      [0.65, base],
      [1, foot],
    ]);
    field(1 - edge, 0.03, 0.72, 0.84, morning ? "#cadbf3" : "#b6bee3", 0.27 + warm * 0.32);
    field(x, y, 0.78, 0.84, morning ? "#ffda9c" : "#ffaa69", 0.16 + warm * (morning ? 0.44 : 0.62));
    field(x, 0.43, 0.58, 0.43, "#fffce6", 0.65);
    field(0.43, 0.52, 0.69, 0.58, "#ffffff", 0.59);
    if (shine > 0.01) {
      const theta = (morning ? 1 : -1) * (0.42 + warm * 0.58) * sideLight,
        ang = morning ? theta : Math.PI + theta;
      wash(
        ang,
        [
          [0, "#6a738640"],
          [0.09, "#6b6c8727"],
          [0.145, "#baaa9800"],
          [0.19, "#fffcdb14"],
          [0.29, "#fffcdb06"],
          [0.308, "#8784951d"],
          [0.324, "#87849520"],
          [0.346, "#6c748600"],
          [0.52, "#ffffff08"],
          [0.61, "#ffffff00"],
          [0.635, "#7780951a"],
          [0.67, "#535b771a"],
          [1, "#65718828"],
        ],
        shine * (0.54 + warm * 0.16) * (0.33 + 0.67 * sideLight),
      );
      wash(
        ang + Math.PI / 2,
        [
          [0, "#464f7521"],
          [0.22, "#69728800"],
          [0.57, "#66799400"],
          [0.59, "#75849618"],
          [0.606, "#7f889619"],
          [0.64, "#8594ab00"],
          [0.94, "#7a8fa30f"],
          [1, "#8c95ad18"],
        ],
        shine * 0.6 * (0.33 + 0.67 * sideLight),
      );
      // Soft shadows from overhead leaves only touch the outer edges.
      const mask = document.createElement("canvas");
      const factor = 0.32,
        unit = Math.min(w * 0.81, h) * factor;
      mask.width = Math.ceil(w * factor);
      mask.height = Math.ceil(h * factor);
      const m = mask.getContext("2d")!;
      m.fillStyle = m.strokeStyle = "#434459";
      if (!morning) {
        m.translate(mask.width, 0);
        m.scale(-1, 1);
      }
      function twig(px: number, py: number, heading: number, len: number, depth: number) {
        const tx = px + len * Math.cos(heading),
          ty = py + len * Math.sin(heading);
        m.beginPath();
        m.moveTo(px, py);
        m.quadraticCurveTo(px + (tx - px) * 0.59, py + (ty - py) * 0.32, tx, ty);
        m.lineWidth = len * (depth > 1 ? 0.055 : 0.026);
        m.stroke();
        if (depth > 0) {
          for (let k = -1; k <= 1; k++)
            twig(tx, ty, heading + 0.64 * k + between(-0.33, 0.33), len * between(0.52, 0.77), depth - 1);
        } else {
          for (let k = 0; k < 7; k++) {
            const a = heading + between(-2, 2),
              u = tx + len * between(-1, 1),
              v = ty + len * between(-1, 1);
            m.beginPath();
            m.ellipse(u, v, unit * between(0.017, 0.047), unit * between(0.007, 0.017), a, 0, Math.PI * 2);
            m.fill();
          }
        }
      }
      const shadow = (i: number) => {
        const opacity =
          shine * (w < 650 ? 0.092 : 0.113) * (1 + 0.17 * warm) * sideLight * (1 - smooth(-alt / 4));
        if (opacity < 0.006) return;
        const shade = document.createElement("canvas");
        shade.width = mask.width;
        shade.height = mask.height;
        const b = shade.getContext("2d")!;
        b.filter = "blur(" + Math.max(1.3, Math.min(w, h) * factor * (i ? 0.007 : 0.011)) + "px)";
        b.globalAlpha = opacity * (i ? 0.85 : 1);
        b.drawImage(mask, 0, 0);
        shade.className = i ? "sky-limb sky-near" : "sky-limb";
        shade.style.transformOrigin = (morning ? "left" : "right") + " top";
        stage.append(shade);
        m.clearRect(0, 0, mask.width, mask.height);
      };
      twig(-unit * 0.1, unit * 0.04, 0.34, unit * 0.195, 3);
      twig(-unit * 0.24, mask.height * 0.58, -0.54, unit * 0.096, 3);
      shadow(0);
      twig(unit * 0.28, -unit * 0.12, 0.54, unit * 0.14, 3);
      shadow(1);
    }
    if (cloud > 0.05) {
      const opacity = smooth((cloud - 0.06) / 0.88);
      wash(
        1.5,
        [
          [0, rain ? "#adbdce" : "#c6d1dc"],
          [0.52, rain ? "#e4ecf1" : "#f4f6f7"],
          [1, rain ? "#c9d8e2" : "#e4e9ed"],
        ],
        opacity * 0.94,
      );
      field(0.18, 0.46, 0.83, 0.57, "#ffffff", opacity * 0.68);
      field(0.96, 0.23, 0.6, 0.7, "#8fa7c4", opacity * (rain ? 0.48 : 0.25));
      field(0.98, 0.96, 0.59, 0.42, "#9db3c4", opacity * 0.26);
      field(0.72, -0.07, 0.55, 0.29, "#ffffff", opacity * 0.66);
      field(0.15, -0.08, 0.43, 0.34, "#859ab1", opacity * 0.36);
      field(x, 0.9, 0.67, 0.46, "#f3d6bd", warm * opacity * 0.24);
    }
    paint("#ffffff", warm * 0.12 + cloud * 0.055);
  }
  // Approach the same blue-hour palette from both sides of the text-color change.
  if (alt < 0 && alt > -11) {
    const weight = dark ? 1 - smooth((-alt - 4) / 7) : smooth(-alt / 4);
    const c = dark ? ["#444f69", "#565970", "#675e74"] : ["#98a3bf", "#b1afbf", "#d5b5af"];
    wash(
      1.57,
      [
        [0, c[0]],
        [0.56, c[1]],
        [1, c[2]],
      ],
      weight,
    );
    field(x, 1.02, 0.85, 0.45, "#f59d77", weight * shine * (dark ? 0.19 : 0.41));
  }
  if (kind === "storm") {
    wash(
      1.39,
      dark
        ? [
            [0, "#0e1526"],
            [1, "#20223b"],
          ]
        : [
            [0, "#8190ab"],
            [0.67, "#d7e1ed"],
            [1, "#9eacc3"],
          ],
      0.76,
    );
    field(0.18, 0.47, 0.67, 0.53, "#f4f7ff", dark ? 0.02 : 0.48);
  } else if (kind === "snow") {
    wash(
      1.75,
      dark
        ? [
            [0, "#162337"],
            [1, "#2c4052"],
          ]
        : [
            [0, "#a5bdd1"],
            [0.56, "#e3edf3"],
            [1, "#cbdce8"],
          ],
      0.9,
    );
    field(0.69, 1.08, 0.94, 0.33, "#f6fcff", dark ? 0.08 : 0.76);
  } else if (kind === "fog") {
    wash(
      1.64,
      dark
        ? [
            [0, "#1a2430"],
            [1, "#34454c"],
          ]
        : [
            [0, "#bccac8"],
            [0.55, "#e7ecea"],
            [1, "#cbd1cc"],
          ],
      0.87,
    );
    field(0.16, 0.22, 0.64, 0.51, "#fff2d7", dark ? 0.04 : 0.54);
  }
  const mist = document.createElement("div");
  mist.className = "sky-veil " + (dark ? "sky-dusk" : cloud > 0.6 ? "sky-fog" : "sky-daylight");
  mist.style.setProperty("--origin", x * 100 + "%");
  stage.append(mist);
  if (["fog", "partly", "showers", "storm", "clouds"].includes(kind)) {
    for (const name of ["sky-bank", "sky-bank sky-bank-near"]) {
      const bank = document.createElement("div");
      bank.className = name;
      stage.append(bank);
    }
  }
  if (kind === "storm") {
    const light = document.createElement("div");
    light.className = "sky-cloud-light";
    stage.append(light);
  }
  if (dark && shine > 0.12) {
    for (let j = 0; j < 3; j++) {
      const dots = document.createElement("canvas");
      dots.width = Math.min(w, 1440);
      dots.height = Math.min(h, 1000);
      dots.className = "sky-twinkle";
      dots.style.animationDuration = 3.2 + j * 1.74 + "s";
      dots.style.animationDelay = -j * 1.28 + "s";
      const c = dots.getContext("2d")!;
      c.scale(dots.width / w, dots.height / h);
      for (let k = 0; k < Math.max(6, w / 95); k++) {
        const xx = random() * w,
          yy = random() ** 1.55 * h * 0.7;
        c.fillStyle = "#e9f5ff";
        c.shadowColor = "#a3c9ff";
        c.shadowBlur = 3;
        c.globalAlpha = shine * between(0.45, 0.94) * (1 - (0.78 * yy) / h);
        c.beginPath();
        c.arc(xx, yy, between(0.55, 1.25), 0, Math.PI * 2);
        c.fill();
      }
      stage.append(dots);
    }
  }
}

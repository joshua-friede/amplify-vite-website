import { getLunarPhase } from "../astronomy";
import type { Season, Theme } from "../seasons";

/** Shared sky coordinates for the Moon / Sun (used by both rendering and hover hit-testing) */
export function getCelestialPos(
  width: number,
  height: number,
  season: Season,
): { x: number; y: number; hitRadius: number } {
  return {
    x: width * (width < 640 ? 0.82 : 0.84),
    y:
      height * (season === "summer" ? 0.14 : season === "winter" ? 0.22 : 0.17),
    hitRadius: width < 640 ? 34 : 42,
  };
}

let cachedMoonKey = "";
let cachedMoonCanvas: HTMLCanvasElement | null = null;

/**
 * Generates a semi-realistic near-side Moon texture once on a 128Ã—128 offscreen canvas:
 * real feathered lunar maria basins, subtle regolith grain, Tycho & Copernicus highlights,
 * spherical limb shading, and the exact live astronomical phase terminator.
 */
function getMoonSprite(
  season: Season,
  phase: number,
  illumination: number,
): HTMLCanvasElement {
  // Bucket phase to 0.002 (~1.4h) so we only regenerate when phase/season meaningfully changes
  const phaseBucket = Math.round(phase * 500);
  const key = `${season}:${phaseBucket}`;
  if (cachedMoonCanvas && cachedMoonKey === key) return cachedMoonCanvas;

  const size = 128;
  const half = size / 2;
  const r = 56;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const mctx = c.getContext("2d");
  if (!mctx) return c;

  const isWarm = season === "autumn";

  // 1. Base spherical lunar regolith (subtle highlands brightness + limb falloff)
  mctx.save();
  mctx.beginPath();
  mctx.arc(half, half, r, 0, Math.PI * 2);
  mctx.clip();

  const baseGrad = mctx.createRadialGradient(
    half - r * 0.14,
    half - r * 0.14,
    r * 0.1,
    half,
    half,
    r * 1.05,
  );
  if (isWarm) {
    baseGrad.addColorStop(0, "#fdf6e7");
    baseGrad.addColorStop(0.68, "#e6d8be");
    baseGrad.addColorStop(1, "#bfa989");
  } else {
    baseGrad.addColorStop(0, "#f5f8fc");
    baseGrad.addColorStop(0.68, "#d8e1ec");
    baseGrad.addColorStop(1, "#aab8c9");
  }
  mctx.fillStyle = baseGrad;
  mctx.fillRect(0, 0, size, size);

  // 2. Feathered real near-side lunar maria (soft radial basins)
  const mariaColor = isWarm ? "86, 70, 52" : "74, 88, 106";
  const basins: [number, number, number, number][] = [
    [-0.56, -0.04, 0.42, 0.34],
    [-0.48, 0.24, 0.32, 0.26],
    [-0.36, -0.42, 0.26, 0.24],
    [-0.24, -0.32, 0.36, 0.4],
    [-0.14, -0.18, 0.22, 0.24],
    [-0.08, -0.68, 0.28, 0.22],
    [0.18, -0.3, 0.26, 0.36],
    [0.36, -0.04, 0.3, 0.42],
    [0.24, 0.08, 0.2, 0.26],
    [0.54, 0.16, 0.24, 0.32],
    [0.34, 0.28, 0.18, 0.28],
    [0.64, -0.18, 0.17, 0.42],
    [-0.22, 0.34, 0.26, 0.3],
    [-0.46, 0.4, 0.18, 0.28],
  ];

  for (const [bx, by, br, strength] of basins) {
    const px = half + bx * r;
    const py = half + by * r;
    const pr = br * r;
    const g = mctx.createRadialGradient(px, py, pr * 0.12, px, py, pr);
    g.addColorStop(0, `rgba(${mariaColor}, ${strength})`);
    g.addColorStop(0.6, `rgba(${mariaColor}, ${(strength * 0.55).toFixed(3)})`);
    g.addColorStop(1, `rgba(${mariaColor}, 0)`);
    mctx.fillStyle = g;
    mctx.beginPath();
    mctx.arc(px, py, pr, 0, Math.PI * 2);
    mctx.fill();
  }

  // 3. Subtle bright highland craters (Tycho in south + Copernicus near center-west)
  const tychoX = half - 0.12 * r;
  const tychoY = half + 0.62 * r;
  mctx.strokeStyle = isWarm
    ? "rgba(255, 248, 232, 0.2)"
    : "rgba(255, 255, 255, 0.22)";
  mctx.lineWidth = 1.1;
  for (let a = 0; a < 7; a++) {
    const ang = -2.4 + a * 0.48;
    const len = r * (0.28 + (a % 3) * 0.14);
    mctx.beginPath();
    mctx.moveTo(tychoX, tychoY);
    mctx.lineTo(tychoX + Math.cos(ang) * len, tychoY + Math.sin(ang) * len);
    mctx.stroke();
  }
  const brightCraters: [number, number, number][] = [
    [-0.12, 0.62, 0.075],
    [-0.24, 0.02, 0.08],
    [-0.48, -0.08, 0.055],
    [0.12, -0.02, 0.05],
  ];
  for (const [kx, ky, kr] of brightCraters) {
    const px = half + kx * r;
    const py = half + ky * r;
    const cg = mctx.createRadialGradient(px, py, 0, px, py, kr * r * 1.9);
    cg.addColorStop(0, "rgba(255, 255, 255, 0.45)");
    cg.addColorStop(0.5, "rgba(255, 255, 255, 0.14)");
    cg.addColorStop(1, "rgba(255, 255, 255, 0)");
    mctx.fillStyle = cg;
    mctx.beginPath();
    mctx.arc(px, py, kr * r * 1.9, 0, Math.PI * 2);
    mctx.fill();
  }

  // 4. Fine deterministic regolith micro-texture speckles
  for (let i = 0; i < 110; i++) {
    const u = (((Math.sin(i * 91.7 + 13.3) * 43758.5453) % 1) + 1) % 1;
    const v = (((Math.sin(i * 213.1 + 47.9) * 43758.5453) % 1) + 1) % 1;
    const angle = u * Math.PI * 2;
    const dist = Math.sqrt(v) * r * 0.94;
    const sx = half + Math.cos(angle) * dist;
    const sy = half + Math.sin(angle) * dist;
    mctx.fillStyle =
      i % 2 === 0 ? `rgba(${mariaColor}, 0.16)` : "rgba(255, 255, 255, 0.14)";
    mctx.beginPath();
    mctx.arc(sx, sy, 0.8 + (i % 3) * 0.55, 0, Math.PI * 2);
    mctx.fill();
  }

  // 5. Softly feathered lunar phase mask via alpha (waxing lit right, waning lit left)
  if (illumination < 0.995) {
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = size;
    maskCanvas.height = size;
    const sctx = maskCanvas.getContext("2d");
    if (sctx) {
      const waxing = phase <= 0.5;
      const cosP = Math.cos(2 * Math.PI * phase);
      const rx = Math.max(0.01, r * Math.abs(cosP));

      sctx.fillStyle = "rgba(0, 0, 0, 0.045)";
      sctx.fillRect(0, 0, size, size);

      if (illumination > 0.008) {
        sctx.filter = "blur(3.2px)";
        sctx.fillStyle = "#000000";
        sctx.beginPath();
        if (waxing) {
          sctx.arc(half, half, r + 3, -Math.PI / 2, Math.PI / 2, false);
          sctx.ellipse(
            half,
            half,
            rx,
            r + 3,
            0,
            Math.PI / 2,
            -Math.PI / 2,
            cosP > 0,
          );
        } else {
          sctx.arc(half, half, r + 3, -Math.PI / 2, Math.PI / 2, true);
          sctx.ellipse(
            half,
            half,
            rx,
            r + 3,
            0,
            Math.PI / 2,
            -Math.PI / 2,
            cosP < 0,
          );
        }
        sctx.closePath();
        sctx.fill();
      }
      mctx.globalCompositeOperation = "destination-in";
      mctx.drawImage(maskCanvas, 0, 0);
      mctx.globalCompositeOperation = "source-over";
    }
  }

  mctx.restore();

  cachedMoonCanvas = c;
  cachedMoonKey = key;
  return c;
}

/** Subtle celestial layer: Sun + wispy clouds (Day) or real-phase Moon + quiet stars (Night) */
export function drawSky(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  season: Season,
  theme: Theme,
  now: number,
  staticOnly: boolean,
  pointerNormX: number,
) {
  const isDark = theme === "dark";
  const t = staticOnly ? 0 : now * 0.001;
  const parallax = staticOnly ? 0 : (pointerNormX - 0.5) * -6;

  const pos = getCelestialPos(width, height, season);
  const cx = pos.x + parallax;
  const cy = pos.y;

  ctx.save();

  if (isDark) {
    // 1. Quiet upper-sky pinpoint stars (upper ~50% only so lower meadow stays calm for fireflies)
    const starCount = 26;
    for (let i = 0; i < starCount; i++) {
      const hx = (((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1) + 1) % 1;
      const hy = (((Math.sin(i * 269.5 + 183.3) * 43758.5453) % 1) + 1) % 1;
      const sx = hx * width + parallax * 0.35;
      const sy = hy * height * 0.48 + 10;
      if (Math.hypot(sx - cx, sy - cy) < 42) continue;

      const twinkle = staticOnly
        ? 0.7
        : 0.45 +
          0.55 * (0.5 + 0.5 * Math.sin(t * (0.6 + (i % 4) * 0.22) + i * 2.1));
      const r = i % 5 === 0 ? 1.35 : 0.85;
      ctx.globalAlpha = twinkle * (season === "summer" ? 0.55 : 0.62);
      ctx.fillStyle = i % 3 === 0 ? "#e8f1ff" : "#fffcf2";
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Real astronomical lunar phase, real parallactic sky tilt & lit-limb glow
    const { phase, illumination, tilt: moonTilt } = getLunarPhase();
    const moonR = width < 640 ? 16 : 22;
    const haloStrength = 0.06 + Math.pow(illumination, 0.85) * 0.74;
    const litDir = phase <= 0.5 ? 1 : -1;
    const litShift = litDir * (1 - illumination) * moonR * 0.45;
    const haloX = cx + Math.cos(moonTilt) * litShift;
    const haloY = cy + Math.sin(moonTilt) * litShift;
    const haloR = moonR * (3.2 + illumination * 2.2);
    const halo = ctx.createRadialGradient(
      haloX,
      haloY,
      moonR * 0.25,
      haloX,
      haloY,
      haloR,
    );
    const haloTint =
      season === "autumn"
        ? `rgba(255, 224, 178, ${(0.11 * haloStrength).toFixed(3)})`
        : season === "winter"
          ? `rgba(186, 220, 255, ${(0.12 * haloStrength).toFixed(3)})`
          : `rgba(226, 240, 255, ${(0.11 * haloStrength).toFixed(3)})`;
    halo.addColorStop(0, haloTint);
    halo.addColorStop(
      0.45,
      `rgba(210, 230, 255, ${(0.032 * haloStrength).toFixed(3)})`,
    );
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(haloX, haloY, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Render cached semi-realistic real-phase Moon sprite
    const moonSprite = getMoonSprite(season, phase, illumination);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(moonTilt);
    ctx.globalAlpha = 0.94;
    const drawSize = moonR * (128 / 56);
    ctx.drawImage(moonSprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    ctx.restore();
  } else {
    // 1. Soft luminous seasonal sun
    const sunR = width < 640 ? 16 : 21;
    const sunCore =
      season === "winter"
        ? "#ffffff"
        : season === "autumn"
          ? "#fff3d6"
          : "#fffbeb";
    const sunHaloInner =
      season === "winter"
        ? "rgba(255, 255, 255, 0.48)"
        : season === "autumn"
          ? "rgba(255, 214, 148, 0.36)"
          : season === "summer"
            ? "rgba(255, 236, 168, 0.4)"
            : "rgba(255, 244, 206, 0.36)";
    const sunHaloMid =
      season === "autumn"
        ? "rgba(255, 205, 138, 0.12)"
        : "rgba(255, 248, 220, 0.12)";

    const halo = ctx.createRadialGradient(
      cx,
      cy,
      sunR * 0.5,
      cx,
      cy,
      sunR * 6.5,
    );
    halo.addColorStop(0, sunHaloInner);
    halo.addColorStop(0.4, sunHaloMid);
    halo.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, sunR * 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = season === "winter" ? 0.72 : 0.88;
    ctx.fillStyle = sunCore;
    ctx.beginPath();
    ctx.arc(cx, cy, sunR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Airy, minimalist drifting cloud wisps
    const clouds = [
      { baseX: 0.28, y: 0.14, scale: 1.05, speed: 3.2, alpha: 0.34 },
      { baseX: 0.66, y: 0.24, scale: 0.85, speed: 2.2, alpha: 0.26 },
      { baseX: 0.46, y: 0.31, scale: 0.7, speed: 1.7, alpha: 0.2 },
    ];

    for (const c of clouds) {
      const span = width + 260;
      const x =
        ((((c.baseX * width + t * c.speed + parallax * 1.4) % span) + span) %
          span) -
        130;
      const y = height * c.y;
      const s = c.scale * (width < 640 ? 0.72 : 1);

      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = season === "winter" ? c.alpha * 0.85 : c.alpha;
      ctx.fillStyle = season === "autumn" ? "#fff9f2" : "#ffffff";

      ctx.beginPath();
      ctx.arc(-28 * s, 4 * s, 16 * s, 0, Math.PI * 2);
      ctx.arc(-6 * s, -4 * s, 23 * s, 0, Math.PI * 2);
      ctx.arc(20 * s, 1 * s, 18 * s, 0, Math.PI * 2);
      ctx.arc(38 * s, 6 * s, 12 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

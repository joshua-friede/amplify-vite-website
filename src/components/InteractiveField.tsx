import { useEffect, useRef } from "react";
import { getLunarPhase, type Season, type Theme } from "../seasons";
import {
  buildBurOak,
  drawBurOak,
  drawOakLeafShape,
  drawRedAronia,
  type BurOakModel,
} from "./woodlandFlora";

export type SceneSubject = "oak" | "aronia" | "celestial";

interface InteractiveFieldProps {
  theme: Theme;
  season: Season;
  calmMotion?: boolean;
  onInspect?: (subject: SceneSubject | null) => void;
}

interface Ripple {
  x: number;
  y: number;
  born: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  phase: number;
  depth: number;
  colorIdx: number;
  variant: number;
}

interface SeasonPalette {
  contour: string;
  contourAccent: string;
  horizonBack: string;
  horizonFront: string;
  glowInner: string;
  glowMid: string;
  glowOuter: string;
  particles: string[];
}

const PALETTES: Record<Season, Record<Theme, SeasonPalette>> = {
  spring: {
    light: {
      contour: "rgba(50, 94, 68, 0.08)",
      contourAccent: "rgba(190, 77, 107, 0.2)",
      horizonBack: "rgba(68, 122, 90, 0.1)",
      horizonFront: "rgba(44, 90, 64, 0.14)",
      glowInner: "rgba(217, 119, 140, 0.12)",
      glowMid: "rgba(82, 152, 114, 0.05)",
      glowOuter: "rgba(220, 232, 224, 0)",
      particles: ["#ffffff", "#fce8ee", "#f6cfd9", "#fff7f9"],
    },
    dark: {
      contour: "rgba(134, 186, 156, 0.06)",
      contourAccent: "rgba(242, 158, 178, 0.18)",
      horizonBack: "rgba(32, 62, 48, 0.28)",
      horizonFront: "rgba(20, 40, 31, 0.42)",
      glowInner: "rgba(242, 158, 178, 0.1)",
      glowMid: "rgba(82, 183, 136, 0.04)",
      glowOuter: "rgba(11, 19, 16, 0)",
      particles: ["#ffffff", "#fae2e9", "#f2c2d0", "#fff5f8"],
    },
  },
  summer: {
    light: {
      contour: "rgba(54, 96, 62, 0.08)",
      contourAccent: "rgba(196, 124, 16, 0.2)",
      horizonBack: "rgba(62, 112, 68, 0.1)",
      horizonFront: "rgba(40, 82, 48, 0.14)",
      glowInner: "rgba(234, 168, 46, 0.13)",
      glowMid: "rgba(67, 148, 92, 0.05)",
      glowOuter: "rgba(229, 226, 208, 0)",
      particles: ["#c4820c", "#d99e16", "#4d9154", "#b87408"],
    },
    dark: {
      contour: "rgba(130, 172, 138, 0.055)",
      contourAccent: "rgba(244, 206, 98, 0.17)",
      horizonBack: "rgba(24, 48, 34, 0.32)",
      horizonFront: "rgba(14, 30, 21, 0.48)",
      glowInner: "rgba(244, 206, 98, 0.1)",
      glowMid: "rgba(116, 188, 102, 0.04)",
      glowOuter: "rgba(9, 18, 14, 0)",
      particles: ["#fde047", "#f4d35e", "#d9f99d", "#fbbf24"],
    },
  },
  autumn: {
    light: {
      contour: "rgba(122, 68, 38, 0.085)",
      contourAccent: "rgba(186, 78, 36, 0.22)",
      horizonBack: "rgba(154, 88, 48, 0.12)",
      horizonFront: "rgba(112, 58, 32, 0.16)",
      glowInner: "rgba(218, 120, 56, 0.11)",
      glowMid: "rgba(208, 150, 56, 0.045)",
      glowOuter: "rgba(245, 239, 231, 0)",
      particles: ["#b3542e", "#c48034", "#8e3a2b", "#c46e3b"],
    },
    dark: {
      contour: "rgba(196, 142, 106, 0.06)",
      contourAccent: "rgba(245, 158, 66, 0.18)",
      horizonBack: "rgba(64, 34, 20, 0.3)",
      horizonFront: "rgba(38, 20, 12, 0.44)",
      glowInner: "rgba(245, 148, 66, 0.1)",
      glowMid: "rgba(201, 78, 42, 0.04)",
      glowOuter: "rgba(19, 13, 10, 0)",
      particles: ["#f29940", "#df6b35", "#eab308", "#c84736"],
    },
  },
  winter: {
    light: {
      contour: "rgba(44, 78, 118, 0.08)",
      contourAccent: "rgba(38, 102, 174, 0.2)",
      horizonBack: "rgba(74, 108, 146, 0.1)",
      horizonFront: "rgba(50, 82, 118, 0.14)",
      glowInner: "rgba(255, 255, 255, 0.24)",
      glowMid: "rgba(125, 190, 245, 0.06)",
      glowOuter: "rgba(207, 220, 233, 0)",
      particles: ["#ffffff", "#ffffff", "#fcfdff", "#ffffff"],
    },
    dark: {
      contour: "rgba(148, 184, 222, 0.055)",
      contourAccent: "rgba(147, 197, 253, 0.17)",
      horizonBack: "rgba(24, 42, 68, 0.3)",
      horizonFront: "rgba(14, 26, 44, 0.46)",
      glowInner: "rgba(147, 197, 253, 0.09)",
      glowMid: "rgba(94, 234, 212, 0.035)",
      glowOuter: "rgba(8, 13, 23, 0)",
      particles: ["#ffffff", "#f8fbff", "#f2f7ff", "#ffffff"],
    },
  },
};

function createParticles(
  count: number,
  width: number,
  height: number,
  season: Season,
): Particle[] {
  const list: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const depth = 0.45 + Math.random() * 0.75;
    const p: Particle = {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0,
      vy: 0,
      size: 3,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.018,
      phase: Math.random() * Math.PI * 2,
      depth,
      colorIdx: Math.floor(Math.random() * 4),
      variant: i % 3,
    };

    if (season === "winter") {
      p.vx = (Math.random() - 0.35) * 0.35 * depth;
      p.vy = (0.32 + Math.random() * 0.55) * depth;
      p.size =
        p.variant === 0
          ? (4.5 + Math.random() * 4.5) * depth
          : (2.2 + Math.random() * 2.2) * depth;
      p.spin = (Math.random() - 0.5) * 0.012;
    } else if (season === "autumn") {
      p.vx = (0.22 + Math.random() * 0.4) * depth;
      p.vy = (0.4 + Math.random() * 0.55) * depth;
      p.size = (8.5 + Math.random() * 6) * depth;
    } else if (season === "spring") {
      p.vx = (0.32 + Math.random() * 0.45) * depth;
      p.vy = (0.2 + Math.random() * 0.38) * depth;
      p.size = (4.8 + Math.random() * 4.2) * depth;
    } else {
      p.vx = (Math.random() - 0.5) * 0.4;
      p.vy = (Math.random() - 0.5) * 0.4;
      p.size = (1.8 + Math.random() * 2) * depth;
      // Keep Summer Night fireflies naturally clustered in the lower meadow/understory
      p.y = height * (0.48 + Math.random() * 0.48);
    }

    list.push(p);
  }
  return list;
}

function drawCrystalSnowflake(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  alpha: number,
  detailed: boolean,
) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineWidth = detailed
    ? Math.max(1.05, size * 0.135)
    : Math.max(0.95, size * 0.19);

  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * size, sin * size);

    if (detailed) {
      const mid = size * 0.58;
      const twig = size * 0.32;
      const mx = cos * mid;
      const my = sin * mid;
      ctx.moveTo(mx, my);
      ctx.lineTo(
        mx + Math.cos(a + 0.55) * twig,
        my + Math.sin(a + 0.55) * twig,
      );
      ctx.moveTo(mx, my);
      ctx.lineTo(
        mx + Math.cos(a - 0.55) * twig,
        my + Math.sin(a - 0.55) * twig,
      );
    }
  }
  ctx.stroke();
}

/** Slightly slendered native Crabapple / Apple (Malus ioensis) cupped white & blush petal */
function drawPetal(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  alpha: number,
) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 1.08 * size);
  ctx.bezierCurveTo(
    -0.66 * size,
    0.7 * size,
    -0.82 * size,
    -0.36 * size,
    -0.36 * size,
    -0.96 * size,
  );
  ctx.quadraticCurveTo(-0.12 * size, -1.14 * size, 0, -0.96 * size);
  ctx.quadraticCurveTo(0.12 * size, -1.14 * size, 0.36 * size, -0.96 * size);
  ctx.bezierCurveTo(
    0.82 * size,
    -0.36 * size,
    0.66 * size,
    0.7 * size,
    0,
    1.08 * size,
  );
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = alpha * 0.36;
  ctx.strokeStyle = "#d97b96";
  ctx.lineWidth = Math.max(0.65, size * 0.085);
  ctx.stroke();
}

/** Delicate Midwest milkweed / dandelion seed fluff (pappus) drifting on summer breezes */
function drawSeedFluff(
  ctx: CanvasRenderingContext2D,
  size: number,
  alpha: number,
) {
  const s = size * 1.9;
  // Tiny warm seed achene at base
  ctx.globalAlpha = alpha * 0.85;
  ctx.fillStyle = "#7a5e42";
  ctx.beginPath();
  ctx.ellipse(0, s * 0.65, s * 0.14, s * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fine stalk connecting seed to pappus crown
  ctx.strokeStyle = "rgba(122, 94, 66, 0.55)";
  ctx.lineWidth = Math.max(0.65, s * 0.08);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.lineTo(0, -s * 0.15);
  ctx.stroke();

  // Silky white radiating pappus filaments (parachute tuft)
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "#ffffff";
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(0.75, s * 0.09);
  const rays = 7;
  for (let i = 0; i < rays; i++) {
    const frac = i / (rays - 1) - 0.5; // -0.5 .. 0.5
    const angle = -Math.PI / 2 + frac * 1.65;
    const len = s * (0.95 - Math.abs(frac) * 0.25);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.15);
    ctx.quadraticCurveTo(
      Math.cos(angle) * len * 0.55,
      -s * 0.15 + Math.sin(angle) * len * 0.72,
      Math.cos(angle) * len,
      -s * 0.15 + Math.sin(angle) * len,
    );
    ctx.stroke();
  }

  // Subtle soft airy halo around the white tuft
  ctx.globalAlpha = alpha * 0.32;
  const g = ctx.createRadialGradient(0, -s * 0.55, 0, 0, -s * 0.55, s * 1.05);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -s * 0.55, s * 1.05, 0, Math.PI * 2);
  ctx.fill();
}

/** Magical Midwest firefly: true 562nm luciferin bioluminescence (cold electric gold, zero tungsten amber or muddy olive) */
function drawFirefly(
  ctx: CanvasRenderingContext2D,
  size: number,
  flash: number,
) {
  if (flash < 0.01) return;

  const prevComposite = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = "lighter";

  // 1. Wide, gossamer-thin bioluminescent twilight haze (pure electric firefly gold, balanced R/G)
  const outerR = size * 13.5 * (0.76 + flash * 0.44);
  const outer = ctx.createRadialGradient(0, 0, 0, 0, 0, outerR);
  outer.addColorStop(0, "rgba(255, 248, 92, 0.36)");
  outer.addColorStop(0.18, "rgba(255, 242, 68, 0.21)");
  outer.addColorStop(0.4, "rgba(250, 232, 44, 0.095)");
  outer.addColorStop(0.65, "rgba(242, 220, 32, 0.032)");
  outer.addColorStop(0.86, "rgba(234, 210, 24, 0.008)");
  outer.addColorStop(1, "rgba(230, 204, 20, 0)");
  ctx.globalAlpha = flash;
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.arc(0, 0, outerR, 0, Math.PI * 2);
  ctx.fill();

  // 2. Crisp electric bioluminescent inner aura bridging pinpoint spark to haze
  const midR = size * 3.8 * (0.8 + flash * 0.32);
  const mid = ctx.createRadialGradient(0, 0, 0, 0, 0, midR);
  mid.addColorStop(0, "rgba(255, 255, 234, 0.92)");
  mid.addColorStop(0.28, "rgba(255, 248, 122, 0.56)");
  mid.addColorStop(0.62, "rgba(252, 236, 58, 0.16)");
  mid.addColorStop(1, "rgba(245, 224, 38, 0)");
  ctx.globalAlpha = flash;
  ctx.fillStyle = mid;
  ctx.beginPath();
  ctx.arc(0, 0, midR, 0, Math.PI * 2);
  ctx.fill();

  // 3. Always-tiny piercing cold-white bioluminescent pinpoint (brighter fireflies grow their halo, not their body)
  const coreR = Math.min(1.65, Math.max(1.15, size * 0.45));
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR);
  core.addColorStop(0, "rgba(255, 255, 248, 1)");
  core.addColorStop(0.5, "rgba(255, 252, 192, 0.9)");
  core.addColorStop(1, "rgba(255, 244, 96, 0)");
  ctx.globalAlpha = Math.min(1, flash * 1.12);
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, coreR, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalCompositeOperation = prevComposite;
}

interface DepthPlaneSpec {
  yFractions: number[];
  freqA: number;
  freqB: number;
  ampA: number;
  ampB: number;
  speed: number;
  lineWidth: number;
  alphaScale: number;
  parallax: number;
  cursorRadius: number;
  cursorPush: number;
  ripplePush: number;
}

const DEPTH_PLANES: Record<"far" | "mid" | "near", DepthPlaneSpec> = {
  // Distant upper-sky / horizon currents: closer spacing, finer strokes, gentler curves, slower drift
  far: {
    yFractions: [0.1, 0.17, 0.25, 0.34],
    freqA: 0.0052,
    freqB: 0.011,
    ampA: 9,
    ampB: 4,
    speed: 0.00022,
    lineWidth: 0.8,
    alphaScale: 0.62,
    parallax: 4,
    cursorRadius: 140,
    cursorPush: 10,
    ripplePush: 7,
  },
  // Midground currents weaving through the Bur Oak canopy: medium spacing & balanced organic sweep
  mid: {
    yFractions: [0.43, 0.56, 0.69],
    freqA: 0.0033,
    freqB: 0.0072,
    ampA: 20,
    ampB: 9,
    speed: 0.00038,
    lineWidth: 1.0,
    alphaScale: 0.9,
    parallax: 11,
    cursorRadius: 200,
    cursorPush: 22,
    ripplePush: 13,
  },
  // Foreground breeze ribbons across the lower plane: wide spacing, broad sweeping curves, stronger parallax
  near: {
    yFractions: [0.8, 0.92],
    freqA: 0.0021,
    freqB: 0.0046,
    ampA: 30,
    ampB: 13,
    speed: 0.00056,
    lineWidth: 1.25,
    alphaScale: 1.05,
    parallax: 20,
    cursorRadius: 245,
    cursorPush: 32,
    ripplePush: 18,
  },
};

function drawDepthContours(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  now: number,
  staticOnly: boolean,
  pointer: { x: number; y: number; active: boolean },
  ripples: Ripple[],
  palette: SeasonPalette,
  plane: "far" | "mid" | "near",
) {
  const spec = DEPTH_PLANES[plane];
  const stepX = 26;
  const t = staticOnly ? 0 : now * spec.speed;
  const parallaxShift = staticOnly
    ? 0
    : (pointer.x / (width || 1) - 0.5) * spec.parallax;

  ctx.save();
  ctx.lineWidth = spec.lineWidth;
  ctx.lineCap = "round";

  for (let i = 0; i < spec.yFractions.length; i++) {
    const baseY = height * spec.yFractions[i];
    const phase =
      i * 1.35 + (plane === "mid" ? 2.1 : plane === "near" ? 4.2 : 0);

    const nearCursor =
      pointer.active &&
      !staticOnly &&
      Math.abs(pointer.y - baseY) < spec.cursorRadius * 0.72;
    ctx.strokeStyle = nearCursor ? palette.contourAccent : palette.contour;
    ctx.globalAlpha = spec.alphaScale;

    ctx.beginPath();
    for (let x = -stepX; x <= width + stepX; x += stepX) {
      const sx = x + parallaxShift;
      let y =
        baseY +
        Math.sin(sx * spec.freqA + t + phase) * spec.ampA +
        Math.cos(sx * spec.freqB - t * 0.72 + phase * 1.4) * spec.ampB;

      if (pointer.active && !staticOnly) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < spec.cursorRadius && dist > 1) {
          const norm = 1 - dist / spec.cursorRadius;
          const eased = norm * norm * (3 - 2 * norm);
          y += (dy / dist) * eased * spec.cursorPush;
        }
      }

      if (!staticOnly && ripples.length > 0) {
        for (const ripple of ripples) {
          const age = (now - ripple.born) / 1000;
          const radius = age * 320;
          const dist = Math.hypot(x - ripple.x, y - ripple.y);
          const band = Math.abs(dist - radius);
          if (band < 54 && dist > 1) {
            const fade = Math.max(0, 1 - age / 1.5);
            const wave =
              Math.cos(((dist - radius) / 54) * Math.PI * 0.5) * fade;
            y += ((y - ripple.y) / dist) * wave * spec.ripplePush;
          }
        }
      }

      if (x === -stepX) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

let cachedMoonKey = "";
let cachedMoonCanvas: HTMLCanvasElement | null = null;

/**
 * Generates a semi-realistic near-side Moon texture once on a 128×128 offscreen canvas:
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

  // 2. Feathered real near-side lunar maria (soft radial basins — no hard cartoon ovals!)
  const mariaColor = isWarm ? "86, 70, 52" : "74, 88, 106";
  // [nx, ny, radius, strength] in normalized moon coords (-1..1, north = -y, east = +x)
  const basins: [number, number, number, number][] = [
    // Oceanus Procellarum (broad western dark expanse)
    [-0.56, -0.04, 0.42, 0.34],
    [-0.48, 0.24, 0.32, 0.26],
    [-0.36, -0.42, 0.26, 0.24],
    // Mare Imbrium (large prominent northern-west basin)
    [-0.24, -0.32, 0.36, 0.4],
    [-0.14, -0.18, 0.22, 0.24],
    // Mare Frigoris (thin far-north strip)
    [-0.08, -0.68, 0.28, 0.22],
    // Mare Serenitatis (upper-right round sea)
    [0.18, -0.3, 0.26, 0.36],
    // Mare Tranquillitatis (middle-right iconic dark basin)
    [0.36, -0.04, 0.3, 0.42],
    [0.24, 0.08, 0.2, 0.26],
    // Mare Fecunditatis & Mare Nectaris (lower-right)
    [0.54, 0.16, 0.24, 0.32],
    [0.34, 0.28, 0.18, 0.28],
    // Mare Crisium (distinct isolated eastern oval)
    [0.64, -0.18, 0.17, 0.42],
    // Mare Nubium & Mare Humorum (south-west)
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
    [-0.12, 0.62, 0.075], // Tycho
    [-0.24, 0.02, 0.08], // Copernicus
    [-0.48, -0.08, 0.055], // Kepler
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
  //    Unlit side fades into the night sky with only a ~4% whisper of earthshine (no dark cutout)
  if (illumination < 0.995) {
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = size;
    maskCanvas.height = size;
    const sctx = maskCanvas.getContext("2d");
    if (sctx) {
      const waxing = phase <= 0.5;
      const cosP = Math.cos(2 * Math.PI * phase);
      const rx = Math.max(0.01, r * Math.abs(cosP));

      // Barely-there earthshine base so the unlit hemisphere dissolves naturally into the sky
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
function drawSkyCelestials(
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

  // Position cleanly in upper-right sky to balance the Bur Oak on the left
  const cx = width * (width < 640 ? 0.82 : 0.84) + parallax;
  const cy =
    height * (season === "summer" ? 0.14 : season === "winter" ? 0.22 : 0.17);

  ctx.save();

  if (isDark) {
    // 1. Quiet upper-sky pinpoint stars (upper ~50% only so lower meadow stays calm for fireflies)
    const starCount = 26;
    for (let i = 0; i < starCount; i++) {
      // Deterministic pseudo-random sky coordinates
      const hx = (((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1) + 1) % 1;
      const hy = (((Math.sin(i * 269.5 + 183.3) * 43758.5453) % 1) + 1) % 1;
      const sx = hx * width + parallax * 0.35;
      const sy = hy * height * 0.48 + 10;
      // Avoid crowding right on top of the moon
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

    // 2. Real astronomical lunar phase + subtle lunar maria texture & glow biased to lit limb
    const { phase, illumination } = getLunarPhase();
    const moonR = width < 640 ? 16 : 22;
    const moonTilt = -0.2;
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

    // 2. Airy, minimalist drifting cloud wisps (very soft, modern layered pills)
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

      // Soft sculpted cloud cluster (flat airy base + gentle puffs)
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

function getFrontGroundY(
  x: number,
  width: number,
  height: number,
  parallax: number,
  sway: number,
): number {
  const sx = x + parallax + sway;
  // Gentle natural knoll swelling on the right under the Red Aronia for extra footer breathing room
  const moundCenter = width * 0.9;
  const moundSpan = Math.max(150, width * 0.22);
  const dx = (x - moundCenter) / moundSpan;
  const aroniaMound = Math.exp(-dx * dx * 1.8) * 20;

  return (
    height -
    48 -
    aroniaMound -
    Math.sin(sx * 0.007 + 2.1) * 8 -
    Math.cos(sx * 0.023) * 3.5 -
    Math.sin(sx * 0.052) * 1.5
  );
}

/** Clips flora cleanly along the undulating foreground earth ridge so roots & stems sink into the hill */
function clipAboveGroundRidge(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  now: number,
  staticOnly: boolean,
  pointerX: number,
  insetY = 2,
) {
  const parallax = staticOnly ? 0 : (pointerX / (width || 1) - 0.5) * 14;
  const sway = staticOnly ? 0 : Math.sin(now * 0.00045) * 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width, 0);
  for (let x = width + 24; x >= -24; x -= 24) {
    ctx.lineTo(x, getFrontGroundY(x, width, height, parallax, sway) + insetY);
  }
  ctx.closePath();
  ctx.clip();
}

function drawWoodlandHorizon(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  now: number,
  staticOnly: boolean,
  pointerX: number,
  palette: SeasonPalette,
) {
  const parallax = staticOnly ? 0 : (pointerX / (width || 1) - 0.5) * 14;
  const sway = staticOnly ? 0 : Math.sin(now * 0.00045) * 3;

  ctx.fillStyle = palette.horizonBack;
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width + 40; x += 40) {
    const h =
      height -
      82 -
      Math.sin((x + parallax * 0.5) * 0.0045 + 0.6) * 18 -
      Math.sin((x + parallax * 0.5) * 0.014) * 6;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = palette.horizonFront;
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width + 24; x += 24) {
    ctx.lineTo(x, getFrontGroundY(x, width, height, parallax, sway));
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();
}

export function InteractiveField({
  theme,
  season,
  calmMotion = false,
  onInspect,
}: InteractiveFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<Theme>(theme);
  const seasonRef = useRef<Season>(season);
  const calmMotionRef = useRef<boolean>(calmMotion);
  const onInspectRef = useRef(onInspect);
  const particlesRef = useRef<Particle[]>([]);
  const oakRef = useRef<BurOakModel | null>(null);

  useEffect(() => {
    calmMotionRef.current = calmMotion;
  }, [calmMotion]);

  useEffect(() => {
    onInspectRef.current = onInspect;
  }, [onInspect]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    seasonRef.current = season;
    const count = season === "winter" ? 40 : 24;
    particlesRef.current = createParticles(
      count,
      window.innerWidth,
      window.innerHeight,
      season,
    );
  }, [season]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pointer = {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.5,
      tx: window.innerWidth * 0.5,
      ty: window.innerHeight * 0.5,
      vx: 0,
      vy: 0,
      active: false,
    };

    const ripples: Ripple[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      oakRef.current = buildBurOak(width, height);

      if (particlesRef.current.length === 0) {
        const s = seasonRef.current;
        const count = s === "winter" ? 40 : 24;
        particlesRef.current = createParticles(count, width, height, s);
      }
    };

    let lastInspected: SceneSubject | null = null;

    const hitTestScene = (
      x: number,
      y: number,
      target: HTMLElement | null,
    ): SceneSubject | null => {
      if (target?.closest(".card, .site-footer, .motion-toggle-btn"))
        return null;

      // 1. Upper-right Moon / Sun
      const s = seasonRef.current;
      const cx = width * (width < 640 ? 0.82 : 0.84);
      const cy =
        height * (s === "summer" ? 0.14 : s === "winter" ? 0.22 : 0.17);
      const celestialHitR = width < 640 ? 34 : 42;
      if (Math.hypot(x - cx, y - cy) <= celestialHitR) return "celestial";

      // 2. Lower-right foreground Red Aronia
      const isMobile = width < 720;
      const aroniaScale = isMobile
        ? Math.max(0.85, width / 460)
        : Math.min(1.45, Math.max(1.05, width / 980));
      const aroniaBaseX = width * (isMobile ? 0.9 : 0.89);
      const aroniaBaseY = height - 52;
      if (
        x >= aroniaBaseX - 165 * aroniaScale &&
        x <= aroniaBaseX + 28 * aroniaScale &&
        y >= aroniaBaseY - 172 * aroniaScale &&
        y <= aroniaBaseY
      ) {
        return "aronia";
      }

      // 3. Left ancient Bur Oak (distance against actual trunk, limb & crown segments)
      const oak = oakRef.current;
      if (oak) {
        for (const seg of oak.segments) {
          const pad = Math.max(26, seg.wStart * 0.85 + 18);
          if (
            Math.hypot(x - seg.x, y - seg.y) <= pad ||
            Math.hypot(x - seg.mx, y - seg.my) <= pad ||
            Math.hypot(x - seg.ex, y - seg.ey) <= pad
          ) {
            return "oak";
          }
        }
      }

      return null;
    };

    const reportInspection = (next: SceneSubject | null) => {
      if (next !== lastInspected) {
        lastInspected = next;
        onInspectRef.current?.(next);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!pointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
      pointer.vx = Math.max(-18, Math.min(18, e.clientX - pointer.tx));
      pointer.vy = Math.max(-18, Math.min(18, e.clientY - pointer.ty));
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = true;

      if (e.pointerType !== "touch") {
        reportInspection(
          hitTestScene(e.clientX, e.clientY, e.target as HTMLElement | null),
        );
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      reportInspection(null);
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button")) return;
      reportInspection(hitTestScene(e.clientX, e.clientY, target));
      if (calmMotionRef.current) return;

      ripples.push({ x: e.clientX, y: e.clientY, born: performance.now() });
      if (ripples.length > 5) ripples.shift();

      for (const p of particlesRef.current) {
        const dx = p.x - e.clientX;
        const dy = p.y - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist < 220 && dist > 1) {
          const force = (1 - dist / 220) * 3.6;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }
    };

    const drawFrame = (now: number, staticOnly: boolean) => {
      const activeTheme = themeRef.current;
      const isDark = activeTheme === "dark";
      const activeSeason = seasonRef.current;
      const palette = PALETTES[activeSeason][activeTheme];

      ctx.clearRect(0, 0, width, height);

      const calm = calmMotionRef.current;

      if (pointer.active && !staticOnly && !calm) {
        pointer.x += (pointer.tx - pointer.x) * 0.12;
        pointer.y += (pointer.ty - pointer.y) * 0.12;
        pointer.vx *= 0.88;
        pointer.vy *= 0.88;
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        if (calm || now - ripples[i].born > 1500) {
          ripples.splice(i, 1);
        }
      }

      if (pointer.active && !staticOnly && !calm) {
        const glow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          130,
        );
        glow.addColorStop(0, palette.glowInner);
        glow.addColorStop(0.5, palette.glowMid);
        glow.addColorStop(1, palette.glowOuter);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      const activePointer = calm
        ? { x: width * 0.5, y: height * 0.5, active: false }
        : pointer;
      const pointerNormX = calm ? 0.5 : pointer.x / (width || 1);
      const horizonPointerX = calm ? width * 0.5 : pointer.x;

      // 0. Celestial sky layer (Sun + wispy clouds in Day; Crescent Moon + quiet stars in Night)
      drawSkyCelestials(
        ctx,
        width,
        height,
        activeSeason,
        activeTheme,
        now,
        staticOnly,
        pointerNormX,
      );

      // 1. Far plane: tighter, finer, slower distant currents behind the horizon & Bur Oak
      drawDepthContours(
        ctx,
        width,
        height,
        now,
        staticOnly,
        activePointer,
        ripples,
        palette,
        "far",
      );

      // 2. Subtle layered woodland horizon silhouette
      drawWoodlandHorizon(
        ctx,
        width,
        height,
        now,
        staticOnly,
        horizonPointerX,
        palette,
      );

      // 3. Ancient Bur Oak (clipped along the foreground earth ridge so roots plant seamlessly)
      if (oakRef.current) {
        ctx.save();
        clipAboveGroundRidge(
          ctx,
          width,
          height,
          now,
          staticOnly,
          horizonPointerX,
          3,
        );
        drawBurOak(
          ctx,
          oakRef.current,
          activeSeason,
          activeTheme,
          now,
          staticOnly,
          pointerNormX,
        );
        ctx.restore();
      }

      // 4. Midground plane: medium-spaced organic curves weaving gently across the Bur Oak
      drawDepthContours(
        ctx,
        width,
        height,
        now,
        staticOnly,
        activePointer,
        ripples,
        palette,
        "mid",
      );

      // 5. Near plane: wide, sweeping breeze ribbons behind the foreground Red Aronia
      drawDepthContours(
        ctx,
        width,
        height,
        now,
        staticOnly,
        activePointer,
        ripples,
        palette,
        "near",
      );

      // 6. Red Aronia shrub (clipped cleanly along the foreground earth ridge above the footer)
      ctx.save();
      clipAboveGroundRidge(
        ctx,
        width,
        height,
        now,
        staticOnly,
        horizonPointerX,
        2,
      );
      drawRedAronia(
        ctx,
        width,
        height,
        activeSeason,
        activeTheme,
        now,
        staticOnly,
        pointerNormX,
      );
      ctx.restore();

      // 4. Drifting seasonal particles (snowflakes / petals / oak leaves / fireflies)
      const particles = particlesRef.current;
      const pad = 32;

      for (const p of particles) {
        if (!staticOnly) {
          const sway = Math.sin(now * 0.0011 + p.phase);

          if (activeSeason === "summer") {
            if (isDark) {
              // Each firefly gets an independent incommensurate period & meandering frequency
              const period = 5200 + ((p.phase * 1931) % 3400);
              const offset = p.phase * 4729 + p.depth * 3100;
              const cyclePos = ((now + offset) % period) / period;
              const isGlowing = cyclePos < 0.22;
              const fx = 0.00028 + (p.phase % 0.00034);
              const fy = 0.00031 + ((p.depth * 0.00041) % 0.00032);
              p.vx +=
                Math.cos(now * fx + p.phase * 3.1) * 0.009 +
                (Math.random() - 0.5) * 0.012;
              p.vy +=
                (isGlowing ? -0.011 : 0.002) +
                Math.sin(now * fy + p.phase * 5.7) * 0.008 +
                (Math.random() - 0.5) * 0.01;
              // Gently keep fireflies in the lower ~50% above the raised woodland ground
              const minFireflyY = height * 0.44;
              const maxFireflyY = height - 52;
              if (p.y < minFireflyY) p.vy += 0.02;
              if (p.y > maxFireflyY) p.vy -= 0.02;
              p.vx *= 0.965;
              p.vy *= 0.965;
            } else {
              // Daytime milkweed / cottonwood seed fluff riding warm summer thermals
              const targetVx = (0.38 + sway * 0.35) * p.depth;
              const targetVy =
                (Math.cos(now * 0.00085 + p.phase) * 0.24 - 0.04) * p.depth;
              p.vx += (targetVx - p.vx) * 0.025;
              p.vy += (targetVy - p.vy) * 0.025;
              p.angle = sway * 0.28;
            }
          } else if (activeSeason === "winter") {
            const targetVx = sway * 0.4 * p.depth;
            const targetVy = 0.52 * p.depth;
            p.vx += (targetVx - p.vx) * 0.025;
            p.vy += (targetVy - p.vy) * 0.025;
            p.angle += p.spin;
          } else if (activeSeason === "autumn") {
            const targetVx = (0.32 + sway * 0.45) * p.depth;
            const targetVy = 0.62 * p.depth;
            p.vx += (targetVx - p.vx) * 0.03;
            p.vy += (targetVy - p.vy) * 0.03;
            p.angle += p.spin + sway * 0.01;
          } else {
            const targetVx = (0.44 + sway * 0.34) * p.depth;
            const targetVy =
              (0.3 + Math.cos(now * 0.001 + p.phase) * 0.16) * p.depth;
            p.vx += (targetVx - p.vx) * 0.03;
            p.vy += (targetVy - p.vy) * 0.03;
            p.angle += p.spin;
          }

          if (pointer.active && !calm) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 160 && dist > 1) {
              const factor = (1 - dist / 160) * 0.15;
              if (activeSeason === "summer") {
                p.vx +=
                  (-dy / dist) * factor * 1.3 + pointer.vx * factor * 0.15;
                p.vy += (dx / dist) * factor * 1.3 + pointer.vy * factor * 0.15;
              } else {
                p.vx +=
                  (dx / dist) * factor * 1.15 + pointer.vx * factor * 0.25;
                p.vy +=
                  (dy / dist) * factor * 1.15 + pointer.vy * factor * 0.25;
              }
            }
          }

          p.x += p.vx;
          p.y += p.vy;

          if (p.x > width + pad) p.x = -pad;
          if (p.x < -pad) p.x = width + pad;
          if (p.y > height + pad) {
            p.y = -pad;
            p.x = Math.random() * width;
          }
          if (p.y < -pad) p.y = height + pad;
        }

        const color = palette.particles[p.colorIdx % palette.particles.length];
        ctx.save();
        ctx.translate(p.x, p.y);

        if (activeSeason === "winter") {
          ctx.rotate(p.angle);
          const snowAlpha = isDark
            ? Math.min(0.95, 0.45 + p.depth * 0.45)
            : Math.min(1, 0.72 + p.depth * 0.28);
          drawCrystalSnowflake(ctx, p.size, color, snowAlpha, p.variant === 0);
        } else if (activeSeason === "spring") {
          ctx.rotate(p.angle);
          const flutter =
            0.65 + 0.35 * Math.abs(Math.sin(now * 0.002 + p.phase));
          ctx.scale(flutter, 1);
          const petalAlpha = isDark
            ? Math.min(0.88, 0.48 + p.depth * 0.35)
            : Math.min(0.95, 0.62 + p.depth * 0.32);
          drawPetal(ctx, p.size, color, petalAlpha);
        } else if (activeSeason === "autumn") {
          ctx.rotate(p.angle);
          const flutter =
            0.55 + 0.45 * Math.abs(Math.cos(now * 0.0018 + p.phase));
          ctx.scale(flutter, 1);
          drawOakLeafShape(
            ctx,
            p.size,
            color,
            (isDark ? 0.62 : 0.68) * p.depth,
            isDark,
            true,
          );
        } else {
          if (isDark) {
            // Crisp Photinus pyralis flash (~0.28s light-up, brief bright peak, smooth natural fade)
            const period = 5200 + ((p.phase * 1931) % 3400);
            const offset = p.phase * 4729 + p.depth * 3100;
            const cyclePos = staticOnly
              ? p.phase % 1
              : ((now + offset) % period) / period;
            let flash = 0;
            if (cyclePos < 0.22) {
              const u = cyclePos / 0.22;
              if (u < 0.22) {
                const s = u / 0.22;
                flash = s * s * (3 - 2 * s);
              } else if (u < 0.38) {
                flash = 1;
              } else {
                const s = 1 - (u - 0.38) / 0.62;
                flash = s * s * (3 - 2 * s);
              }
            }
            drawFirefly(ctx, p.size, flash);
          } else {
            ctx.rotate(p.angle);
            drawSeedFluff(ctx, p.size, Math.min(0.92, 0.55 + p.depth * 0.35));
          }
        }

        ctx.restore();
      }

      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      drawFrame(now, false);
      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    rafId = window.requestAnimationFrame(tick);

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="field-canvas" aria-hidden="true" />;
}

import type { Season, Theme } from "../../seasons";
import type { BurOakModel } from "../woodlandFlora";

export interface Ripple {
  x: number;
  y: number;
  born: number;
}

export interface Particle {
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
  /** 0 = normal falling; >0 = softly melting onto a branch (0..1 progress) */
  meltProgress: number;
  /** Whether this flake lies in the tree's depth plane and can land on branches */
  canCatchBranch: boolean;
  /** Smooth 0..1 opacity ramp when a leaf detaches from inside the Bur Oak canopy */
  spawnFade: number;
}

export interface SeasonPalette {
  contour: string;
  contourAccent: string;
  horizonBack: string;
  horizonFront: string;
  glowInner: string;
  glowMid: string;
  glowOuter: string;
  particles: string[];
}

export const PALETTES: Record<Season, Record<Theme, SeasonPalette>> = {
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

/** Shared Photinus pyralis flash cycle so firefly movement & glow stay locked in sync */
export function getFireflyCycle(
  now: number,
  p: Particle,
  staticOnly = false,
): { isGlowing: boolean; flash: number } {
  const period = 5200 + ((p.phase * 1931) % 3400);
  const offset = p.phase * 4729 + p.depth * 3100;
  const cyclePos = staticOnly
    ? p.phase % 1
    : ((now + offset) % period) / period;
  if (cyclePos >= 0.22) return { isGlowing: false, flash: 0 };

  const u = cyclePos / 0.22;
  let flash = 1;
  if (u < 0.22) {
    const s = u / 0.22;
    flash = s * s * (3 - 2 * s);
  } else if (u >= 0.38) {
    const s = 1 - (u - 0.38) / 0.62;
    flash = s * s * (3 - 2 * s);
  }
  return { isGlowing: true, flash };
}

export function getAutumnLeafFlutter(now: number, p: Particle): number {
  return 0.52 + 0.48 * Math.abs(Math.cos(now * 0.0013 + p.phase));
}

export function respawnAutumnLeaf(
  p: Particle,
  oak: BurOakModel | null,
  height: number,
  pad: number,
) {
  if (oak && oak.leafAnchors.length > 0 && Math.random() < 0.8) {
    const anchor =
      oak.leafAnchors[Math.floor(Math.random() * oak.leafAnchors.length)];
    p.x = anchor.x + (Math.random() - 0.5) * 14;
    p.y = anchor.y + (Math.random() - 0.5) * 10;
    p.vx = (Math.random() - 0.44) * 0.26 * p.depth;
    p.vy = (0.26 + Math.random() * 0.24) * p.depth;
    p.angle = anchor.angle;
    p.spawnFade = 0;
  } else {
    p.x = -pad;
    p.y = height * (0.22 + Math.random() * 0.46);
    p.vx = (0.36 + Math.random() * 0.3) * p.depth;
    p.vy = (0.24 + Math.random() * 0.28) * p.depth;
    p.spawnFade = 1;
  }
}

export function respawnSpringPetal(p: Particle, height: number, pad: number) {
  p.x = -pad;
  p.y = height * (0.26 + Math.random() * 0.48);
  p.vx = (0.36 + Math.random() * 0.35) * p.depth;
  p.vy = (0.14 + Math.random() * 0.22) * p.depth;
  p.spawnFade = 1;
}

export function createParticles(
  count: number,
  width: number,
  height: number,
  season: Season,
  oak?: BurOakModel | null,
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
      meltProgress: 0,
      canCatchBranch: i % 5 < 2,
      spawnFade: 1,
    };

    if (season === "winter") {
      p.vx = (Math.random() - 0.35) * 0.35 * depth;
      p.vy = (0.32 + Math.random() * 0.55) * depth;
      p.size = (3.8 + Math.random() * 4.8) * depth;
      p.spin = (Math.random() - 0.5) * 0.012;
    } else if (season === "autumn") {
      p.vx = (0.38 + Math.random() * 0.38) * depth;
      p.vy = (0.36 + Math.random() * 0.45) * depth;
      p.size = (8.5 + Math.random() * 6) * depth;
      const origin =
        oak && oak.leafAnchors.length > 0
          ? oak.leafAnchors[Math.floor(Math.random() * oak.leafAnchors.length)]
          : {
              x: width * (0.04 + Math.random() * 0.3),
              y: height * (0.3 + Math.random() * 0.34),
            };
      const maxDrop = Math.max(60, height - 76 - origin.y);
      const drop = Math.random() * maxDrop;
      const isCalmDrop = i % 3 === 0;
      const windArc =
        !isCalmDrop && Math.random() < 0.35
          ? -(height * (0.08 + Math.random() * 0.14))
          : 0;
      const horizShift = isCalmDrop
        ? (Math.random() - 0.52) * drop * 0.45
        : drop * (0.45 + Math.random() * 0.85) +
          (windArc < 0 ? width * (0.14 + Math.random() * 0.32) : 0);
      p.x = Math.max(12, Math.min(width - 24, origin.x + horizShift));
      p.y = Math.max(height * 0.12, origin.y + drop + windArc);
    } else if (season === "spring") {
      p.vx = (0.36 + Math.random() * 0.4) * depth;
      p.vy = (0.16 + Math.random() * 0.26) * depth;
      p.size = (4.8 + Math.random() * 4.2) * depth;
      p.y = height * (0.28 + Math.random() * 0.6);
    } else {
      p.vx = (Math.random() - 0.5) * 0.4;
      p.vy = (Math.random() - 0.5) * 0.4;
      p.size = (1.8 + Math.random() * 2) * depth;
      p.y = height * (0.48 + Math.random() * 0.48);
    }

    list.push(p);
  }
  return list;
}

function addCrystalBarbs(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  angle: number,
  spread: number,
  twig: number,
) {
  ctx.moveTo(mx, my);
  ctx.lineTo(
    mx + Math.cos(angle + spread) * twig,
    my + Math.sin(angle + spread) * twig,
  );
  ctx.moveTo(mx, my);
  ctx.lineTo(
    mx + Math.cos(angle - spread) * twig,
    my + Math.sin(angle - spread) * twig,
  );
}

export function drawCrystalSnowflake(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  alpha: number,
  variant: number,
) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(0.95, size * 0.125);

  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * size, sin * size);

    if (variant === 0) {
      addCrystalBarbs(
        ctx,
        cos * size * 0.44,
        sin * size * 0.44,
        a,
        0.58,
        size * 0.28,
      );
      addCrystalBarbs(
        ctx,
        cos * size * 0.72,
        sin * size * 0.72,
        a,
        0.58,
        size * 0.22,
      );
    } else if (variant === 1) {
      const nextA = ((i + 1) * Math.PI) / 3;
      const hexR = size * 0.42;
      ctx.moveTo(cos * hexR, sin * hexR);
      ctx.lineTo(Math.cos(nextA) * hexR, Math.sin(nextA) * hexR);
      addCrystalBarbs(
        ctx,
        cos * size * 0.72,
        sin * size * 0.72,
        a,
        0.55,
        size * 0.2,
      );
    } else {
      addCrystalBarbs(
        ctx,
        cos * size * 0.56,
        sin * size * 0.56,
        a,
        0.46,
        size * 0.34,
      );
    }
  }
  ctx.stroke();
}

/** Slightly slendered native Crabapple / Apple (Malus ioensis) cupped white & blush petal */
export function drawPetal(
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
export function drawSeedFluff(
  ctx: CanvasRenderingContext2D,
  size: number,
  alpha: number,
) {
  const s = size * 1.9;
  ctx.globalAlpha = alpha * 0.85;
  ctx.fillStyle = "#7a5e42";
  ctx.beginPath();
  ctx.ellipse(0, s * 0.65, s * 0.14, s * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(122, 94, 66, 0.55)";
  ctx.lineWidth = Math.max(0.65, s * 0.08);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.lineTo(0, -s * 0.15);
  ctx.stroke();

  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "#ffffff";
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(0.75, s * 0.09);
  const rays = 7;
  for (let i = 0; i < rays; i++) {
    const frac = i / (rays - 1) - 0.5;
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

  ctx.globalAlpha = alpha * 0.32;
  const g = ctx.createRadialGradient(0, -s * 0.55, 0, 0, -s * 0.55, s * 1.05);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -s * 0.55, s * 1.05, 0, Math.PI * 2);
  ctx.fill();
}

/** Midwest firefly: 562nm luciferin bioluminescence (electric gold haze + crisp pinpoint core) */
export function drawFirefly(
  ctx: CanvasRenderingContext2D,
  size: number,
  flash: number,
) {
  if (flash < 0.01) return;

  const prevComposite = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = "lighter";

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

export function drawDepthContours(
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

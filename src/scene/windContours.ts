import type { ScenePalette } from "./palettes";

export interface Ripple {
  x: number;
  y: number;
  born: number;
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

export function drawWindContours(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  now: number,
  staticOnly: boolean,
  pointer: { x: number; y: number; active: boolean },
  ripples: Ripple[],
  palette: ScenePalette,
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

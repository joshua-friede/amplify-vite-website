import type { Season, Theme } from "../../seasons";
import { drawOakLeafShape } from "../woodlandFlora";
import { drawPetal, type SeasonPalette } from "./particles";

export interface SettledItem {
  xFrac: number;
  yOffset: number;
  size: number;
  angle: number;
  flutter: number;
  colorIdx: number;
  variant: number;
  flipX: 1 | -1;
  depth: number;
  born: number;
  /** Timestamp when an oldest settled item starts gently fading into the ground over 2.5s */
  retireAt?: number;
}

/** Shared horizontal ground parallax and gentle earth sway used across horizon, snow, and leaf litter */
export function getGroundMotion(
  width: number,
  now: number,
  staticOnly: boolean,
  pointerX: number,
): { parallax: number; sway: number } {
  return {
    parallax: staticOnly ? 0 : (pointerX / (width || 1) - 0.5) * 14,
    sway: staticOnly ? 0 : Math.sin(now * 0.00045) * 3,
  };
}

/** Normalized 0..1 Gaussian bell for the right-side Red Aronia knoll */
function getAroniaKnoll(x: number, width: number): number {
  const dx = (x - width * 0.9) / Math.max(150, width * 0.22);
  return Math.exp(-dx * dx * 1.8);
}

export function getFrontGroundY(
  x: number,
  width: number,
  height: number,
  parallax: number,
  sway: number,
): number {
  const sx = x + parallax + sway;
  const aroniaMound = getAroniaKnoll(x, width) * 20;

  return (
    height -
    48 -
    aroniaMound -
    Math.sin(sx * 0.007 + 2.1) * 8 -
    Math.cos(sx * 0.023) * 3.5 -
    Math.sin(sx * 0.052) * 1.5
  );
}

export function getSnowSurfaceY(
  x: number,
  width: number,
  height: number,
  parallax: number,
  sway: number,
  snowAccum: number,
): number {
  const groundY = getFrontGroundY(x, width, height, parallax, sway);
  if (snowAccum <= 0.002) return groundY;
  // Smooth two-stage ease: crisp dusting early, deepening into lush drifts for lingering visitors
  const s = Math.pow(snowAccum, 0.85);
  // Natural wind-sculpted drifts: fuller in sheltered hollows & by the oak, slightly leaner atop the aronia knoll
  const knollFactor = 1 - 0.32 * getAroniaKnoll(x, width);
  const driftWave =
    0.7 +
    0.3 * Math.sin((x + parallax) * 0.0085 + 1.1) +
    0.14 * Math.cos((x + parallax) * 0.019);
  return groundY - 23 * s * driftWave * knollFactor;
}

/** Clips flora cleanly along the undulating foreground earth / snow ridge so roots & stems sink into the hill */
export function clipAboveGroundRidge(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  now: number,
  staticOnly: boolean,
  pointerX: number,
  snowAccum = 0,
  insetY = 0,
) {
  const { parallax, sway } = getGroundMotion(width, now, staticOnly, pointerX);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width, 0);
  for (let x = width + 24; x >= -24; x -= 24) {
    ctx.lineTo(
      x,
      getSnowSurfaceY(x, width, height, parallax, sway, snowAccum) + insetY,
    );
  }
  ctx.closePath();
  ctx.clip();
}

export function drawWoodlandHorizon(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  now: number,
  staticOnly: boolean,
  pointerX: number,
  palette: SeasonPalette,
  season: Season,
  theme: Theme,
  snowAccum: number,
) {
  const { parallax, sway } = getGroundMotion(width, now, staticOnly, pointerX);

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

  // Smoothly emerging winter snow blanket along the foreground hill crest
  if (season === "winter" && snowAccum > 0.002) {
    const isDark = theme === "dark";
    const s = Math.pow(snowAccum, 0.85);
    const vis = Math.min(1, snowAccum * 1.65);
    const maxLift = 24 * s;
    const underDrop = 16 + 14 * s;
    const topPts: [number, number][] = [];
    for (let x = -24; x <= width + 24; x += 24) {
      topPts.push([
        x,
        getSnowSurfaceY(x, width, height, parallax, sway, snowAccum),
      ]);
    }

    ctx.save();
    ctx.beginPath();
    topPts.forEach(([x, y], idx) => {
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    for (let x = width + 24; x >= -24; x -= 24) {
      const groundY = getFrontGroundY(x, width, height, parallax, sway);
      ctx.lineTo(x, groundY + underDrop);
    }
    ctx.closePath();

    const gradTop = height - 74 - maxLift;
    const gradBot = height - 18;
    const grad = ctx.createLinearGradient(0, gradTop, 0, gradBot);
    if (isDark) {
      grad.addColorStop(0, `rgba(230, 243, 255, ${(0.64 * vis).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(182, 212, 240, ${(0.4 * vis).toFixed(3)})`);
      grad.addColorStop(1, "rgba(130, 166, 204, 0)");
    } else {
      grad.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * vis).toFixed(3)})`);
      grad.addColorStop(0.6, `rgba(248, 252, 255, ${(0.72 * vis).toFixed(3)})`);
      grad.addColorStop(1, "rgba(228, 239, 250, 0)");
    }
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    topPts.forEach(([x, y], idx) => {
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = isDark
      ? `rgba(242, 250, 255, ${(0.68 * vis).toFixed(3)})`
      : `rgba(255, 255, 255, ${(0.95 * vis).toFixed(3)})`;
    ctx.lineWidth = 1.2 + s * 1.4;
    ctx.lineCap = "round";
    ctx.stroke();

    if (!isDark) {
      ctx.beginPath();
      topPts.forEach(([x, y], idx) => {
        const sy = y + 3 + s * 3.2;
        if (idx === 0) ctx.moveTo(x, sy);
        else ctx.lineTo(x, sy);
      });
      ctx.strokeStyle = `rgba(110, 146, 186, ${(0.22 * vis).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    ctx.restore();
  }
}

const AUTUMN_LITTER_LIGHT = ["#9a6338", "#ab7d44", "#8a4d32", "#a26d3a"];
const AUTUMN_LITTER_DARK = ["#946338", "#885032", "#9e773e", "#7d4630"];

function lerpHexColor(hexA: string, hexB: string, t: number): string {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

export function drawSettledGroundFlora(
  ctx: CanvasRenderingContext2D,
  settled: SettledItem[],
  width: number,
  height: number,
  now: number,
  staticOnly: boolean,
  pointerX: number,
  palette: SeasonPalette,
  season: Season,
  isDark: boolean,
) {
  if (settled.length === 0 || (season !== "autumn" && season !== "spring")) {
    return;
  }
  const { parallax, sway } = getGroundMotion(width, now, staticOnly, pointerX);
  const litterPalette = isDark ? AUTUMN_LITTER_DARK : AUTUMN_LITTER_LIGHT;

  // Prune fully faded retired items first, then draw oldest -> newest so fresh leaves rest atop weathered litter
  for (let i = settled.length - 1; i >= 0; i--) {
    const ret = settled[i].retireAt;
    if (ret !== undefined && now - ret >= 2500) {
      settled.splice(i, 1);
    }
  }

  for (let i = 0; i < settled.length; i++) {
    const item = settled[i];
    const retireFade =
      item.retireAt !== undefined
        ? Math.max(0, 1 - (now - item.retireAt) / 2500)
        : 1;
    if (retireFade <= 0.01) continue;

    const x = item.xFrac * width;
    const groundY = getFrontGroundY(x, width, height, parallax, sway);
    const y = groundY + item.yOffset;
    const idx = item.colorIdx % palette.particles.length;
    const baseColor = palette.particles[idx];

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(item.angle);
    ctx.scale(item.flutter * item.flipX, 1);

    if (season === "autumn") {
      const ageMs = now - item.born;
      const weatherT = Math.min(1, Math.max(0, (ageMs - 4000) / 22000));
      const weatherEase = weatherT * weatherT * (3 - 2 * weatherT);
      const litterColor = litterPalette[idx % litterPalette.length];
      const color =
        weatherEase > 0.005
          ? lerpHexColor(baseColor, litterColor, weatherEase * 0.78)
          : baseColor;
      const startAlpha = isDark ? 0.62 : 0.68;
      const endAlpha = isDark ? 0.48 : 0.56;
      const alpha =
        (startAlpha + (endAlpha - startAlpha) * weatherEase) *
        item.depth *
        retireFade;
      drawOakLeafShape(
        ctx,
        item.size,
        color,
        alpha,
        isDark,
        true,
        item.variant,
      );
    } else {
      const fadeT = Math.min(1, Math.max(0, (now - item.born) / 2400));
      const startAlpha = isDark ? 0.56 : 0.72;
      const endAlpha = isDark ? 0.42 : 0.54;
      const alpha =
        (startAlpha + (endAlpha - startAlpha) * fadeT) *
        item.depth *
        retireFade;
      drawPetal(ctx, item.size, baseColor, alpha);
    }
    ctx.restore();
  }
}

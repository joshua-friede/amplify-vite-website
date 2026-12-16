import type { Season, Theme } from "../seasons";
import {
  buildBurOak,
  drawBurOak,
  drawOakLeafShape,
  type BurOakModel,
} from "./burOak";
import { drawSkyCelestials, getCelestialPos } from "./celestials";
import {
  clipAboveGroundRidge,
  drawSettledGroundFlora,
  drawWoodlandHorizon,
  getFrontGroundY,
  getGroundMotion,
  getSnowSurfaceY,
  type SettledItem,
} from "./ground";
import { SCENE_PALETTES } from "./palettes";
import {
  createParticles,
  drawCrystalSnowflake,
  drawDepthContours,
  drawFirefly,
  drawPetal,
  drawSeedFluff,
  getAutumnLeafFlutter,
  getFireflyCycle,
  respawnAutumnLeaf,
  respawnSpringPetal,
  type Particle,
  type Ripple,
} from "./particles";
import { drawRedAronia, getRedAroniaBounds } from "./redAronia";

export type SceneSubject = "oak" | "aronia" | "celestial";

export interface PointerState {
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  active: boolean;
}

export interface SceneState {
  width: number;
  height: number;
  oak: BurOakModel | null;
  particles: Particle[];
  settled: SettledItem[];
  ripples: Ripple[];
  snowAccum: number;
  snowTarget: number;
  branchSnow: number[];
  branchSnowTarget: number[];
  aroniaSnow: number;
  aroniaSnowTarget: number;
  lastFrameTime: number;
}

export function createSceneState(): SceneState {
  return {
    width: 0,
    height: 0,
    oak: null,
    particles: [],
    settled: [],
    ripples: [],
    snowAccum: 0,
    snowTarget: 0,
    branchSnow: [],
    branchSnowTarget: [],
    aroniaSnow: 0,
    aroniaSnowTarget: 0,
    lastFrameTime: 0,
  };
}

export function resetSceneSeason(
  state: SceneState,
  season: Season,
  width: number,
  height: number,
) {
  state.settled = [];
  state.snowAccum = 0;
  state.snowTarget = 0;
  state.branchSnow = [];
  state.branchSnowTarget = [];
  state.aroniaSnow = 0;
  state.aroniaSnowTarget = 0;
  const count = season === "winter" ? 40 : 24;
  state.particles = createParticles(count, width, height, season, state.oak);
}

export function resizeScene(
  state: SceneState,
  width: number,
  height: number,
  season: Season,
) {
  state.width = width;
  state.height = height;
  state.oak = buildBurOak(width, height);
  if (state.particles.length === 0) {
    const count = season === "winter" ? 40 : 24;
    state.particles = createParticles(count, width, height, season, state.oak);
  }
}

export function hitTestScene(
  state: SceneState,
  season: Season,
  x: number,
  y: number,
  target: HTMLElement | null,
): SceneSubject | null {
  if (target?.closest(".card, .site-footer, .motion-toggle-btn")) return null;

  const { width, height, oak } = state;

  // 1. Upper-right Moon / Sun
  const celestial = getCelestialPos(width, height, season);
  if (Math.hypot(x - celestial.x, y - celestial.y) <= celestial.hitRadius) {
    return "celestial";
  }

  // 2. Lower-right foreground Red Aronia
  const aronia = getRedAroniaBounds(width, height);
  if (
    x >= aronia.baseX - 165 * aronia.scale &&
    x <= aronia.baseX + 28 * aronia.scale &&
    y >= aronia.baseY - 172 * aronia.scale &&
    y <= aronia.baseY
  ) {
    return "aronia";
  }

  // 3. Left ancient Bur Oak (distance against actual trunk, limb & crown segments)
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
}

export function applyClickImpulse(
  state: SceneState,
  pointerX: number,
  clickX: number,
  clickY: number,
  now: number,
) {
  state.ripples.push({ x: clickX, y: clickY, born: now });
  if (state.ripples.length > 5) state.ripples.shift();

  for (const p of state.particles) {
    if (p.meltProgress > 0) continue;
    const dx = p.x - clickX;
    const dy = p.y - clickY;
    const dist = Math.hypot(dx, dy);
    if (dist < 220 && dist > 1) {
      const force = (1 - dist / 220) * 2.2 * (0.4 + p.depth * 0.6);
      p.vx += (dx / dist) * force;
      p.vy += (dy / dist) * force;
    }
  }

  if (state.settled.length > 0) {
    const { parallax, sway } = getGroundMotion(
      state.width,
      now,
      false,
      pointerX,
    );
    for (const item of state.settled) {
      if (item.retireAt !== undefined) continue;
      const sx = item.xFrac * state.width;
      const sy =
        getFrontGroundY(sx, state.width, state.height, parallax, sway) +
        item.yOffset;
      if (Math.hypot(sx - clickX, sy - clickY) < 110) {
        item.retireAt = now - 1600;
      }
    }
  }
}

function retireCrowdedItem(settled: SettledItem[], width: number, now: number) {
  const crowdDistFrac = 36 / (width || 1);
  let retireCandidate: SettledItem | null = null;
  let fallbackOldest: SettledItem | null = null;

  for (let i = 0; i < settled.length; i++) {
    const cand = settled[i];
    if (cand.retireAt !== undefined) continue;
    if (!fallbackOldest) fallbackOldest = cand;
    let neighbors = 0;
    for (let j = 0; j < settled.length; j++) {
      if (i === j || settled[j].retireAt !== undefined) continue;
      if (Math.abs(settled[j].xFrac - cand.xFrac) < crowdDistFrac) {
        neighbors++;
        if (neighbors >= 2) break;
      }
    }
    if (neighbors >= 2) {
      retireCandidate = cand;
      break;
    }
  }
  const toRetire = retireCandidate ?? fallbackOldest;
  if (toRetire) toRetire.retireAt = now;
}

/** Advances particle physics & seasonal accumulation by one frame and renders all 8 canvas layers */
export function stepAndRenderScene(
  ctx: CanvasRenderingContext2D,
  state: SceneState,
  pointer: PointerState,
  season: Season,
  theme: Theme,
  calm: boolean,
  now: number,
) {
  const { width, height } = state;
  const isDark = theme === "dark";
  const palette = SCENE_PALETTES[season][theme];

  const dt =
    state.lastFrameTime === 0
      ? 1
      : Math.min(2.5, Math.max(0.1, (now - state.lastFrameTime) / 16.667));
  state.lastFrameTime = now;

  ctx.clearRect(0, 0, width, height);

  // Smoothly ease displayed snow toward landing-driven targets
  if (season === "winter") {
    const snowEase = 1 - Math.pow(1 - 0.006, dt);
    state.snowAccum += (state.snowTarget - state.snowAccum) * snowEase;
    state.aroniaSnow += (state.aroniaSnowTarget - state.aroniaSnow) * snowEase;

    for (let i = 0; i < state.branchSnowTarget.length; i++) {
      const target = state.branchSnowTarget[i];
      if (target !== undefined) {
        const cur = state.branchSnow[i] ?? 0;
        state.branchSnow[i] = cur + (target - cur) * snowEase;
      }
    }
  }

  if (pointer.active && !calm) {
    const ptrEase = 1 - Math.pow(1 - 0.12, dt);
    const ptrDamp = Math.pow(0.88, dt);
    pointer.x += (pointer.tx - pointer.x) * ptrEase;
    pointer.y += (pointer.ty - pointer.y) * ptrEase;
    pointer.vx *= ptrDamp;
    pointer.vy *= ptrDamp;
  }

  for (let i = state.ripples.length - 1; i >= 0; i--) {
    if (calm || now - state.ripples[i].born > 1500) {
      state.ripples.splice(i, 1);
    }
  }

  if (pointer.active && !calm) {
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
  const { parallax: gParallax, sway: gSway } = getGroundMotion(
    width,
    now,
    false,
    horizonPointerX,
  );

  // 0. Celestial sky layer
  drawSkyCelestials(
    ctx,
    width,
    height,
    season,
    theme,
    now,
    false,
    pointerNormX,
  );

  // 1. Far plane wind contours
  drawDepthContours(
    ctx,
    width,
    height,
    now,
    false,
    activePointer,
    state.ripples,
    palette,
    "far",
  );

  // 2. Woodland horizon + winter snow blanket
  drawWoodlandHorizon(
    ctx,
    width,
    height,
    now,
    false,
    horizonPointerX,
    palette,
    season,
    theme,
    state.snowAccum,
  );

  // 3. Ancient Bur Oak (clipped along the foreground earth / snow ridge)
  const activeSnow = season === "winter" ? state.snowAccum : 0;
  if (state.oak) {
    ctx.save();
    clipAboveGroundRidge(
      ctx,
      width,
      height,
      now,
      false,
      horizonPointerX,
      activeSnow,
      0,
    );
    drawBurOak(
      ctx,
      state.oak,
      season,
      theme,
      now,
      false,
      pointerNormX,
      state.branchSnow,
    );
    ctx.restore();
  }

  // 4–5. Midground & near wind contours
  drawDepthContours(
    ctx,
    width,
    height,
    now,
    false,
    activePointer,
    state.ripples,
    palette,
    "mid",
  );
  drawDepthContours(
    ctx,
    width,
    height,
    now,
    false,
    activePointer,
    state.ripples,
    palette,
    "near",
  );

  // 6. Red Aronia shrub (clipped cleanly along the foreground earth / snow ridge)
  ctx.save();
  clipAboveGroundRidge(
    ctx,
    width,
    height,
    now,
    false,
    horizonPointerX,
    activeSnow,
    0,
  );
  drawRedAronia(
    ctx,
    width,
    height,
    season,
    theme,
    now,
    false,
    pointerNormX,
    state.aroniaSnow,
  );
  ctx.restore();

  // 7. Drifting seasonal particles & landings
  const pad = 32;
  const lerp25 = 1 - Math.pow(1 - 0.025, dt);
  const lerp30 = 1 - Math.pow(1 - 0.03, dt);
  const fireflyDamp = Math.pow(0.965, dt);

  for (const p of state.particles) {
    const sway = Math.sin(now * 0.0011 + p.phase);
    let fireflyFlash = 0;

    if (season === "summer") {
      if (isDark) {
        const cycle = getFireflyCycle(now, p);
        fireflyFlash = cycle.flash;
        const fx = 0.00028 + (p.phase % 0.00034);
        const fy = 0.00031 + ((p.depth * 0.00041) % 0.00032);
        p.vx +=
          (Math.cos(now * fx + p.phase * 3.1) * 0.009 +
            (Math.random() - 0.5) * 0.012) *
          dt;
        p.vy +=
          ((cycle.isGlowing ? -0.011 : 0.002) +
            Math.sin(now * fy + p.phase * 5.7) * 0.008 +
            (Math.random() - 0.5) * 0.01) *
          dt;
        if (p.y < height * 0.44) p.vy += 0.02 * dt;
        if (p.y > height - 52) p.vy -= 0.02 * dt;
        p.vx *= fireflyDamp;
        p.vy *= fireflyDamp;
      } else {
        const targetVx = (0.38 + sway * 0.35) * p.depth;
        const targetVy =
          (Math.cos(now * 0.00085 + p.phase) * 0.24 - 0.04) * p.depth;
        p.vx += (targetVx - p.vx) * lerp25;
        p.vy += (targetVy - p.vy) * lerp25;
        p.angle = sway * 0.28;
      }
    } else if (season === "winter") {
      const snowFreq = 0.00055 + p.variant * 0.00018 + (p.phase % 0.00032);
      const snowSway =
        Math.sin(now * snowFreq + p.phase * 1.7) * 0.32 +
        Math.cos(now * snowFreq * 0.63 + p.phase * 2.9) * 0.14;
      const targetVx = snowSway * p.depth;
      const targetVy = (0.32 + ((p.phase * 0.37) % 0.2)) * p.depth;
      p.vx += (targetVx - p.vx) * lerp25;
      p.vy += (targetVy - p.vy) * lerp25;
      p.angle += p.spin * dt;
    } else if (season === "autumn") {
      if (p.spawnFade < 1) {
        p.spawnFade = Math.min(1, p.spawnFade + (dt * 16.667) / 650);
      }
      const breezeWave = Math.sin(now * 0.00038 - (p.x / (width || 1)) * 0.85);
      const breezePulse = Math.max(0, (breezeWave - 0.15) / 0.85);
      const breeze = breezePulse * breezePulse;
      const rockT = now * 0.00115 + p.phase;
      const rock = Math.sin(rockT);
      const flare = Math.cos(2 * rockT);
      const shelter = p.variant === 0 ? 0.35 : 1;
      const sharedWindX = (0.08 + breeze * 0.48) * shelter;
      const sharedLiftY = -breeze * 0.2 * shelter;
      const ceilingPush =
        p.y < height * 0.14
          ? ((height * 0.14 - p.y) / (height * 0.14)) * 0.35
          : 0;
      const targetVx = (sharedWindX + rock * 0.28) * p.depth;
      const targetVy =
        (0.56 - flare * 0.1 + sharedLiftY + ceilingPush) * p.depth;
      p.vx += (targetVx - p.vx) * lerp25;
      p.vy += (targetVy - p.vy) * lerp25;

      if (p.variant !== 2) {
        const targetAngle = -rock * 0.36 + sharedWindX * 0.45;
        const diff = Math.atan2(
          Math.sin(targetAngle - p.angle),
          Math.cos(targetAngle - p.angle),
        );
        p.angle += diff * (1 - Math.pow(1 - 0.05, dt));
      } else {
        p.angle += (p.spin * 0.85 + rock * 0.008) * dt;
      }
    } else {
      const springCeiling =
        p.y < height * 0.24
          ? ((height * 0.24 - p.y) / (height * 0.24)) * 0.45
          : 0;
      const targetVx = (0.48 + sway * 0.32) * p.depth;
      const targetVy =
        (0.22 + Math.cos(now * 0.001 + p.phase) * 0.15 + springCeiling) *
        p.depth;
      p.vx += (targetVx - p.vx) * lerp30;
      p.vy += (targetVy - p.vy) * lerp30;
      p.angle += p.spin * dt;
    }

    if (pointer.active && !calm && p.meltProgress === 0) {
      const dx = p.x - pointer.x;
      const dy = p.y - pointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 160 && dist > 1) {
        const depthWeight = 0.45 + p.depth * 0.55;
        const factor = (1 - dist / 160) * 0.075 * depthWeight * dt;
        if (season === "summer") {
          p.vx += (-dy / dist) * factor * 1.3 + pointer.vx * factor * 0.15;
          p.vy += (dx / dist) * factor * 1.3 + pointer.vy * factor * 0.15;
        } else {
          p.vx += (dx / dist) * factor * 1.15 + pointer.vx * factor * 0.25;
          p.vy += (dy / dist) * factor * 1.15 + pointer.vy * factor * 0.25;
        }
      }
    }

    if (season === "winter" && p.meltProgress > 0) {
      p.vx *= Math.pow(0.94, dt);
      p.vy *= Math.pow(0.92, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.meltProgress += (dt * 16.667) / 900;
      if (p.meltProgress >= 1) {
        p.meltProgress = 0;
        p.y = -pad;
        p.x = Math.random() * width;
      }
    } else {
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Tree-plane flakes (~40%) softly dust oak limbs or Red Aronia stems
      if (season === "winter" && p.vy > 0 && p.canCatchBranch) {
        let caught = false;
        if (state.oak) {
          const bTgt = state.branchSnowTarget;
          for (let sIdx = 0; sIdx < state.oak.segments.length; sIdx++) {
            const seg = state.oak.segments[sIdx];
            if (seg.isTrunk || seg.depth < 1 || seg.depth > 3) continue;
            const dx = seg.ex - seg.x;
            const dy = seg.ey - seg.y;
            if (Math.abs(dx) <= Math.abs(dy) * 0.68) continue;

            const minX = Math.min(seg.x, seg.ex);
            const maxX = Math.max(seg.x, seg.ex);
            if (p.x < minX || p.x > maxX) continue;

            const u = Math.max(0.02, Math.min(0.98, (p.x - seg.x) / dx));
            if ((seg.parentIdx === undefined || seg.isSideSprout) && u < 0.24) {
              continue;
            }
            const inv = 1 - u;
            const segY =
              inv * inv * seg.y + 2 * inv * u * seg.my + u * u * seg.ey;
            const wHere = seg.wStart * (1 - u) + seg.wEnd * u;
            const upperEdgeY = segY - wHere * 0.44;

            if (Math.abs(p.y - upperEdgeY) <= Math.max(4.5, wHere * 0.4)) {
              const curTgt = bTgt[sIdx] ?? 0;
              if (curTgt < 1) {
                bTgt[sIdx] = Math.min(1, curTgt + 0.15 * (1 - 0.55 * curTgt));
                if (
                  seg.parentIdx !== undefined &&
                  (bTgt[seg.parentIdx] ?? 0) < 1
                ) {
                  const pCur = bTgt[seg.parentIdx] ?? 0;
                  bTgt[seg.parentIdx] = Math.min(
                    1,
                    pCur + 0.055 * (1 - 0.55 * pCur),
                  );
                }
                if (seg.hasChildren) {
                  for (
                    let cIdx = sIdx + 1;
                    cIdx < state.oak.segments.length;
                    cIdx++
                  ) {
                    if (state.oak.segments[cIdx].parentIdx === sIdx) {
                      const cCur = bTgt[cIdx] ?? 0;
                      if (cCur < 1) {
                        bTgt[cIdx] = Math.min(
                          1,
                          cCur + 0.045 * (1 - 0.55 * cCur),
                        );
                      }
                    }
                  }
                }
                p.meltProgress = 0.01;
                caught = true;
                break;
              }
            }
          }
        }

        if (!caught && state.aroniaSnowTarget < 1) {
          const {
            baseX: aBaseX,
            baseY: aBaseY,
            scale: aScale,
          } = getRedAroniaBounds(width, height);
          if (
            p.x >= aBaseX - 155 * aScale &&
            p.x <= aBaseX + 20 * aScale &&
            p.y >= aBaseY - 155 * aScale &&
            p.y <= aBaseY - 22 * aScale &&
            Math.random() < 0.013 * dt
          ) {
            const aCur = state.aroniaSnowTarget;
            state.aroniaSnowTarget = Math.min(
              1,
              aCur + 0.07 * (1 - 0.55 * aCur),
            );
            p.meltProgress = 0.01;
          }
        }
      }
    }

    // Cushioned ground landing for autumn leaves & spring petals
    if (
      (season === "autumn" || season === "spring") &&
      p.vy > 0 &&
      p.x >= -pad &&
      p.x <= width + pad
    ) {
      const groundY = getFrontGroundY(p.x, width, height, gParallax, gSway);
      let pileLift = 0;
      if (
        season === "autumn" &&
        state.settled.length > 0 &&
        p.y > groundY - 42
      ) {
        const xFracNow = p.x / (width || 1);
        const pileRadius = 46 / (width || 1);
        let localCount = 0;
        for (let k = 0; k < state.settled.length; k++) {
          if (
            state.settled[k].retireAt === undefined &&
            Math.abs(state.settled[k].xFrac - xFracNow) < pileRadius
          ) {
            localCount++;
            if (localCount >= 14) break;
          }
        }
        pileLift = Math.min(11, localCount * 0.78);
      }
      const targetOffset =
        season === "autumn"
          ? 2 + ((p.phase * 9.7) % 13) - pileLift
          : 2 + ((p.phase * 7.3) % 10);
      const targetY = groundY + targetOffset;
      const distToGround = targetY - p.y;

      if (distToGround > 0 && distToGround < 28) {
        const tNear = distToGround / 28;
        const damp = Math.pow(0.88 + tNear * 0.1, dt);
        p.vx *= damp;
        p.vy = Math.max(0.14 * p.depth, p.vy * damp);
      } else if (distToGround <= 0) {
        const cap = season === "autumn" ? 320 : 185;
        if (p.x >= 0 && p.x <= width) {
          const landingFlutter =
            season === "autumn"
              ? getAutumnLeafFlutter(now, p)
              : 0.65 + 0.35 * Math.abs(Math.sin(now * 0.002 + p.phase));
          const leafVariant = (p.variant + p.colorIdx) % 4;
          const leafFlip: 1 | -1 = p.colorIdx % 2 === 0 ? 1 : -1;
          state.settled.push({
            xFrac: p.x / (width || 1),
            yOffset: targetOffset,
            size: p.size,
            angle: p.angle,
            flutter: landingFlutter,
            colorIdx: p.colorIdx,
            variant: leafVariant,
            flipX: season === "autumn" ? leafFlip : 1,
            depth: p.depth,
            born: now,
          });

          let activeCount = 0;
          for (const item of state.settled) {
            if (item.retireAt === undefined) activeCount++;
          }
          if (activeCount > cap) {
            retireCrowdedItem(state.settled, width, now);
          }
        }

        if (season === "autumn") {
          respawnAutumnLeaf(p, state.oak, height, pad);
        } else {
          respawnSpringPetal(p, height, pad);
        }
      }
    }

    if (season === "autumn") {
      if (
        p.x > width + pad ||
        p.x < -pad ||
        p.y > height + pad ||
        p.y < -pad * 2
      ) {
        respawnAutumnLeaf(p, state.oak, height, pad);
      }
    } else if (season === "spring") {
      if (p.x > width + pad || p.x < -pad || p.y > height + pad || p.y < -pad) {
        respawnSpringPetal(p, height, pad);
      }
    } else {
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

    if (season === "winter") {
      ctx.rotate(p.angle);
      const surfaceY = getSnowSurfaceY(
        p.x,
        width,
        height,
        gParallax,
        gSway,
        state.snowAccum,
      );
      if (p.meltProgress === 0 && p.y >= surfaceY + 2) {
        if (state.snowTarget < 1) {
          const cur = state.snowTarget;
          state.snowTarget = Math.min(1, cur + 0.012 * (1 - 0.56 * cur));
        }
        p.y = -pad;
        p.x = Math.random() * width;
      } else {
        const surfaceFade =
          p.y > surfaceY - 14
            ? Math.max(0, 1 - (p.y - (surfaceY - 14)) / 16)
            : 1;
        const meltFade =
          p.meltProgress > 0 ? Math.pow(Math.max(0, 1 - p.meltProgress), 2) : 1;
        const snowAlpha =
          (isDark
            ? Math.min(0.95, 0.45 + p.depth * 0.45)
            : Math.min(1, 0.72 + p.depth * 0.28)) *
          surfaceFade *
          meltFade;
        if (snowAlpha > 0.01) {
          drawCrystalSnowflake(ctx, p.size, color, snowAlpha, p.variant);
        }
      }
    } else if (season === "spring") {
      ctx.rotate(p.angle);
      const flutter = 0.65 + 0.35 * Math.abs(Math.sin(now * 0.002 + p.phase));
      ctx.scale(flutter, 1);
      const petalAlpha = isDark
        ? Math.min(0.88, 0.48 + p.depth * 0.35)
        : Math.min(0.95, 0.62 + p.depth * 0.32);
      drawPetal(ctx, p.size, color, petalAlpha);
    } else if (season === "autumn") {
      ctx.rotate(p.angle);
      const flutter = getAutumnLeafFlutter(now, p);
      const leafFlip = p.colorIdx % 2 === 0 ? 1 : -1;
      ctx.scale(flutter * leafFlip, 1);
      const leafAlpha = (isDark ? 0.62 : 0.68) * p.depth * p.spawnFade;
      if (leafAlpha > 0.01) {
        drawOakLeafShape(
          ctx,
          p.size,
          color,
          leafAlpha,
          isDark,
          true,
          (p.variant + p.colorIdx) % 4,
        );
      }
    } else if (isDark) {
      drawFirefly(ctx, p.size, fireflyFlash);
    } else {
      ctx.rotate(p.angle);
      drawSeedFluff(ctx, p.size, Math.min(0.92, 0.55 + p.depth * 0.35));
    }

    ctx.restore();
  }

  // 8. Fallen autumn oak leaves & spring petals resting along the foreground hill
  drawSettledGroundFlora(
    ctx,
    state.settled,
    width,
    height,
    now,
    false,
    horizonPointerX,
    palette,
    season,
    isDark,
  );

  ctx.globalAlpha = 1;
}

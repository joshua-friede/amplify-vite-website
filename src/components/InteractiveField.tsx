import { useEffect, useRef } from "react";
import type { Season, Theme } from "../seasons";
import { drawSkyCelestials, getCelestialPos } from "./scene/celestials";
import {
  clipAboveGroundRidge,
  drawSettledGroundFlora,
  drawWoodlandHorizon,
  getFrontGroundY,
  getGroundMotion,
  getSnowSurfaceY,
  type SettledItem,
} from "./scene/ground";
import {
  createParticles,
  drawCrystalSnowflake,
  drawDepthContours,
  drawFirefly,
  drawPetal,
  drawSeedFluff,
  getAutumnLeafFlutter,
  getFireflyCycle,
  PALETTES,
  respawnAutumnLeaf,
  respawnSpringPetal,
  type Particle,
  type Ripple,
} from "./scene/particles";
import {
  buildBurOak,
  drawBurOak,
  drawOakLeafShape,
  drawRedAronia,
  getRedAroniaBounds,
  type BurOakModel,
} from "./woodlandFlora";

export type SceneSubject = "oak" | "aronia" | "celestial";

interface InteractiveFieldProps {
  theme: Theme;
  season: Season;
  calmMotion?: boolean;
  onInspect?: (subject: SceneSubject | null) => void;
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
  const settledRef = useRef<SettledItem[]>([]);
  const snowAccumRef = useRef<number>(0);
  const snowTargetRef = useRef<number>(0);
  const branchSnowRef = useRef<number[]>([]);
  const branchSnowTargetRef = useRef<number[]>([]);
  const aroniaSnowRef = useRef<number>(0);
  const aroniaSnowTargetRef = useRef<number>(0);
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
    settledRef.current = [];
    snowAccumRef.current = 0;
    snowTargetRef.current = 0;
    branchSnowRef.current = [];
    branchSnowTargetRef.current = [];
    aroniaSnowRef.current = 0;
    aroniaSnowTargetRef.current = 0;
    const count = season === "winter" ? 40 : 24;
    particlesRef.current = createParticles(
      count,
      window.innerWidth,
      window.innerHeight,
      season,
      oakRef.current,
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
    let lastFrameTime = 0;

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
        particlesRef.current = createParticles(
          count,
          width,
          height,
          s,
          oakRef.current,
        );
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
      const celestial = getCelestialPos(width, height, seasonRef.current);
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
        if (p.meltProgress > 0) continue;
        const dx = p.x - e.clientX;
        const dy = p.y - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist < 220 && dist > 1) {
          const force = (1 - dist / 220) * 2.2 * (0.4 + p.depth * 0.6);
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }

      // Clicking near settled leaves or petals gently retires nearby ones
      const settled = settledRef.current;
      if (settled.length > 0) {
        const nowTs = performance.now();
        const { parallax, sway } = getGroundMotion(
          width,
          nowTs,
          false,
          pointer.x,
        );
        for (const item of settled) {
          if (item.retireAt !== undefined) continue;
          const sx = item.xFrac * width;
          const sy =
            getFrontGroundY(sx, width, height, parallax, sway) + item.yOffset;
          if (Math.hypot(sx - e.clientX, sy - e.clientY) < 110) {
            item.retireAt = nowTs - 1600;
          }
        }
      }
    };

    const drawFrame = (now: number) => {
      const activeTheme = themeRef.current;
      const isDark = activeTheme === "dark";
      const activeSeason = seasonRef.current;
      const palette = PALETTES[activeSeason][activeTheme];

      const dt =
        lastFrameTime === 0
          ? 1
          : Math.min(2.5, Math.max(0.1, (now - lastFrameTime) / 16.667));
      lastFrameTime = now;

      ctx.clearRect(0, 0, width, height);

      const calm = calmMotionRef.current;

      // Smoothly ease displayed snow toward landing-driven targets
      if (activeSeason === "winter") {
        const snowEase = 1 - Math.pow(1 - 0.006, dt);
        snowAccumRef.current +=
          (snowTargetRef.current - snowAccumRef.current) * snowEase;
        aroniaSnowRef.current +=
          (aroniaSnowTargetRef.current - aroniaSnowRef.current) * snowEase;

        const bCur = branchSnowRef.current;
        const bTgt = branchSnowTargetRef.current;
        for (let i = 0; i < bTgt.length; i++) {
          if (bTgt[i] !== undefined) {
            const cur = bCur[i] ?? 0;
            bCur[i] = cur + (bTgt[i] - cur) * snowEase;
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

      for (let i = ripples.length - 1; i >= 0; i--) {
        if (calm || now - ripples[i].born > 1500) {
          ripples.splice(i, 1);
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
        activeSeason,
        activeTheme,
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
        ripples,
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
        activeSeason,
        activeTheme,
        snowAccumRef.current,
      );

      // 3. Ancient Bur Oak (clipped along the foreground earth / snow ridge)
      const activeSnow = activeSeason === "winter" ? snowAccumRef.current : 0;
      if (oakRef.current) {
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
          oakRef.current,
          activeSeason,
          activeTheme,
          now,
          false,
          pointerNormX,
          branchSnowRef.current,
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
        ripples,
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
        ripples,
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
        activeSeason,
        activeTheme,
        now,
        false,
        pointerNormX,
        aroniaSnowRef.current,
      );
      ctx.restore();

      // 7. Drifting seasonal particles (snowflakes / petals / oak leaves / fireflies / seed fluff)
      const particles = particlesRef.current;
      const pad = 32;
      const lerp25 = 1 - Math.pow(1 - 0.025, dt);
      const lerp30 = 1 - Math.pow(1 - 0.03, dt);
      const fireflyDamp = Math.pow(0.965, dt);

      for (const p of particles) {
        const sway = Math.sin(now * 0.0011 + p.phase);
        let fireflyFlash = 0;

        if (activeSeason === "summer") {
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
            const minFireflyY = height * 0.44;
            const maxFireflyY = height - 52;
            if (p.y < minFireflyY) p.vy += 0.02 * dt;
            if (p.y > maxFireflyY) p.vy -= 0.02 * dt;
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
        } else if (activeSeason === "winter") {
          const snowFreq = 0.00055 + p.variant * 0.00018 + (p.phase % 0.00032);
          const snowSway =
            Math.sin(now * snowFreq + p.phase * 1.7) * 0.32 +
            Math.cos(now * snowFreq * 0.63 + p.phase * 2.9) * 0.14;
          const targetVx = snowSway * p.depth;
          const targetVy = (0.32 + ((p.phase * 0.37) % 0.2)) * p.depth;
          p.vx += (targetVx - p.vx) * lerp25;
          p.vy += (targetVy - p.vy) * lerp25;
          p.angle += p.spin * dt;
        } else if (activeSeason === "autumn") {
          if (p.spawnFade < 1) {
            p.spawnFade = Math.min(1, p.spawnFade + (dt * 16.667) / 650);
          }
          const breezeWave = Math.sin(
            now * 0.00038 - (p.x / (width || 1)) * 0.85,
          );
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
            if (activeSeason === "summer") {
              p.vx += (-dy / dist) * factor * 1.3 + pointer.vx * factor * 0.15;
              p.vy += (dx / dist) * factor * 1.3 + pointer.vy * factor * 0.15;
            } else {
              p.vx += (dx / dist) * factor * 1.15 + pointer.vx * factor * 0.25;
              p.vy += (dy / dist) * factor * 1.15 + pointer.vy * factor * 0.25;
            }
          }
        }

        if (activeSeason === "winter" && p.meltProgress > 0) {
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
          if (activeSeason === "winter" && p.vy > 0 && p.canCatchBranch) {
            const oak = oakRef.current;
            const bTgt = branchSnowTargetRef.current;
            let caught = false;

            if (oak) {
              for (let sIdx = 0; sIdx < oak.segments.length; sIdx++) {
                const seg = oak.segments[sIdx];
                if (seg.isTrunk || seg.depth < 1 || seg.depth > 3) continue;
                const dx = seg.ex - seg.x;
                const dy = seg.ey - seg.y;
                if (Math.abs(dx) <= Math.abs(dy) * 0.68) continue;

                const minX = Math.min(seg.x, seg.ex);
                const maxX = Math.max(seg.x, seg.ex);
                if (p.x < minX || p.x > maxX) continue;

                const u = Math.max(0.02, Math.min(0.98, (p.x - seg.x) / dx));
                if (
                  (seg.parentIdx === undefined || seg.isSideSprout) &&
                  u < 0.24
                ) {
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
                    const step = 0.15 * (1 - 0.55 * curTgt);
                    bTgt[sIdx] = Math.min(1, curTgt + step);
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
                        cIdx < oak.segments.length;
                        cIdx++
                      ) {
                        if (oak.segments[cIdx].parentIdx === sIdx) {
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

            if (!caught && aroniaSnowTargetRef.current < 1) {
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
                const aCur = aroniaSnowTargetRef.current;
                aroniaSnowTargetRef.current = Math.min(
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
          (activeSeason === "autumn" || activeSeason === "spring") &&
          p.vy > 0 &&
          p.x >= -pad &&
          p.x <= width + pad
        ) {
          const groundY = getFrontGroundY(p.x, width, height, gParallax, gSway);
          const settled = settledRef.current;
          let pileLift = 0;
          if (
            activeSeason === "autumn" &&
            settled.length > 0 &&
            p.y > groundY - 42
          ) {
            const xFracNow = p.x / (width || 1);
            const pileRadius = 46 / (width || 1);
            let localCount = 0;
            for (let k = 0; k < settled.length; k++) {
              if (
                settled[k].retireAt === undefined &&
                Math.abs(settled[k].xFrac - xFracNow) < pileRadius
              ) {
                localCount++;
                if (localCount >= 14) break;
              }
            }
            pileLift = Math.min(11, localCount * 0.78);
          }
          const targetOffset =
            activeSeason === "autumn"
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
            const cap = activeSeason === "autumn" ? 320 : 185;
            if (p.x >= 0 && p.x <= width) {
              const landingFlutter =
                activeSeason === "autumn"
                  ? getAutumnLeafFlutter(now, p)
                  : 0.65 + 0.35 * Math.abs(Math.sin(now * 0.002 + p.phase));
              const leafVariant = (p.variant + p.colorIdx) % 4;
              const leafFlip: 1 | -1 = p.colorIdx % 2 === 0 ? 1 : -1;
              settled.push({
                xFrac: p.x / (width || 1),
                yOffset: targetOffset,
                size: p.size,
                angle: p.angle,
                flutter: landingFlutter,
                colorIdx: p.colorIdx,
                variant: leafVariant,
                flipX: activeSeason === "autumn" ? leafFlip : 1,
                depth: p.depth,
                born: now,
              });

              let activeCount = 0;
              for (const item of settled) {
                if (item.retireAt === undefined) activeCount++;
              }
              if (activeCount > cap) {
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
                    if (
                      Math.abs(settled[j].xFrac - cand.xFrac) < crowdDistFrac
                    ) {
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
            }

            if (activeSeason === "autumn") {
              respawnAutumnLeaf(p, oakRef.current, height, pad);
            } else {
              respawnSpringPetal(p, height, pad);
            }
          }
        }

        if (activeSeason === "autumn") {
          if (
            p.x > width + pad ||
            p.x < -pad ||
            p.y > height + pad ||
            p.y < -pad * 2
          ) {
            respawnAutumnLeaf(p, oakRef.current, height, pad);
          }
        } else if (activeSeason === "spring") {
          if (
            p.x > width + pad ||
            p.x < -pad ||
            p.y > height + pad ||
            p.y < -pad
          ) {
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

        if (activeSeason === "winter") {
          ctx.rotate(p.angle);
          const surfaceY = getSnowSurfaceY(
            p.x,
            width,
            height,
            gParallax,
            gSway,
            snowAccumRef.current,
          );
          if (p.meltProgress === 0 && p.y >= surfaceY + 2) {
            if (snowTargetRef.current < 1) {
              const cur = snowTargetRef.current;
              snowTargetRef.current = Math.min(
                1,
                cur + 0.012 * (1 - 0.56 * cur),
              );
            }
            p.y = -pad;
            p.x = Math.random() * width;
          } else {
            const surfaceFade =
              p.y > surfaceY - 14
                ? Math.max(0, 1 - (p.y - (surfaceY - 14)) / 16)
                : 1;
            const meltFade =
              p.meltProgress > 0
                ? Math.pow(Math.max(0, 1 - p.meltProgress), 2)
                : 1;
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
        settledRef.current,
        width,
        height,
        now,
        false,
        horizonPointerX,
        palette,
        activeSeason,
        isDark,
      );

      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      drawFrame(now);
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

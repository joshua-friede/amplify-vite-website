import { useEffect, useRef } from "react";
import type { Season, Theme } from "../seasons";
import {
  applyClickImpulse,
  createSceneState,
  hitTestScene,
  resetSceneSeason,
  resizeScene,
  stepAndRenderScene,
  type PointerState,
  type SceneState,
  type SceneSubject,
} from "../scene/simulation";

export type { SceneSubject };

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
  const stateRef = useRef<SceneState>(createSceneState());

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
    resetSceneSeason(
      stateRef.current,
      season,
      window.innerWidth,
      window.innerHeight,
    );
  }, [season]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const state = stateRef.current;
    const pointer: PointerState = {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.5,
      tx: window.innerWidth * 0.5,
      ty: window.innerHeight * 0.5,
      vx: 0,
      vy: 0,
      active: false,
    };

    let rafId = 0;
    let lastInspected: SceneSubject | null = null;

    const reportInspection = (next: SceneSubject | null) => {
      if (next !== lastInspected) {
        lastInspected = next;
        onInspectRef.current?.(next);
      }
    };

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      resizeScene(state, width, height, seasonRef.current);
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
          hitTestScene(
            state,
            seasonRef.current,
            e.clientX,
            e.clientY,
            e.target as HTMLElement | null,
          ),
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
      reportInspection(
        hitTestScene(state, seasonRef.current, e.clientX, e.clientY, target),
      );
      if (calmMotionRef.current) return;
      applyClickImpulse(
        state,
        pointer.x,
        e.clientX,
        e.clientY,
        performance.now(),
      );
    };

    const tick = (now: number) => {
      stepAndRenderScene(
        ctx,
        state,
        pointer,
        seasonRef.current,
        themeRef.current,
        calmMotionRef.current,
        now,
      );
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

import { useEffect, useRef } from "react";
import type { Season } from "../seasons";

interface InteractiveFieldProps {
  theme: "light" | "dark";
  season: Season;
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

const PALETTES: Record<Season, Record<"light" | "dark", SeasonPalette>> = {
  spring: {
    light: {
      contour: "rgba(50, 94, 68, 0.12)",
      contourAccent: "rgba(190, 77, 107, 0.28)",
      horizonBack: "rgba(68, 122, 90, 0.14)",
      horizonFront: "rgba(44, 90, 64, 0.19)",
      glowInner: "rgba(217, 119, 140, 0.14)",
      glowMid: "rgba(82, 152, 114, 0.06)",
      glowOuter: "rgba(220, 232, 224, 0)",
      particles: ["#d66886", "#e88fa6", "#5a9a70", "#df7e98"],
    },
    dark: {
      contour: "rgba(134, 186, 156, 0.085)",
      contourAccent: "rgba(242, 158, 178, 0.24)",
      horizonBack: "rgba(32, 62, 48, 0.34)",
      horizonFront: "rgba(20, 40, 31, 0.48)",
      glowInner: "rgba(242, 158, 178, 0.12)",
      glowMid: "rgba(82, 183, 136, 0.05)",
      glowOuter: "rgba(11, 19, 16, 0)",
      particles: ["#f4a7bc", "#f8c8d5", "#76c89d", "#e58ba4"],
    },
  },
  summer: {
    light: {
      contour: "rgba(54, 96, 62, 0.12)",
      contourAccent: "rgba(196, 124, 16, 0.28)",
      horizonBack: "rgba(62, 112, 68, 0.14)",
      horizonFront: "rgba(40, 82, 48, 0.2)",
      glowInner: "rgba(234, 168, 46, 0.16)",
      glowMid: "rgba(67, 148, 92, 0.06)",
      glowOuter: "rgba(229, 226, 208, 0)",
      particles: ["#c4820c", "#d99e16", "#4d9154", "#b87408"],
    },
    dark: {
      contour: "rgba(130, 172, 138, 0.075)",
      contourAccent: "rgba(244, 206, 98, 0.22)",
      horizonBack: "rgba(24, 48, 34, 0.38)",
      horizonFront: "rgba(14, 30, 21, 0.56)",
      glowInner: "rgba(244, 206, 98, 0.11)",
      glowMid: "rgba(116, 188, 102, 0.045)",
      glowOuter: "rgba(9, 18, 14, 0)",
      particles: ["#fde047", "#f4d35e", "#d9f99d", "#fbbf24"],
    },
  },
  autumn: {
    light: {
      contour: "rgba(114, 66, 38, 0.12)",
      contourAccent: "rgba(186, 74, 32, 0.28)",
      horizonBack: "rgba(142, 82, 44, 0.14)",
      horizonFront: "rgba(98, 52, 28, 0.2)",
      glowInner: "rgba(217, 104, 48, 0.14)",
      glowMid: "rgba(204, 142, 38, 0.06)",
      glowOuter: "rgba(231, 218, 208, 0)",
      particles: ["#bd4a24", "#c97a18", "#942d20", "#cf682c"],
    },
    dark: {
      contour: "rgba(196, 142, 106, 0.08)",
      contourAccent: "rgba(245, 158, 66, 0.24)",
      horizonBack: "rgba(64, 34, 20, 0.36)",
      horizonFront: "rgba(38, 20, 12, 0.52)",
      glowInner: "rgba(245, 148, 66, 0.12)",
      glowMid: "rgba(201, 78, 42, 0.05)",
      glowOuter: "rgba(19, 13, 10, 0)",
      particles: ["#f29940", "#df6b35", "#eab308", "#c84736"],
    },
  },
  winter: {
    light: {
      contour: "rgba(44, 78, 118, 0.12)",
      contourAccent: "rgba(38, 102, 174, 0.28)",
      horizonBack: "rgba(74, 108, 146, 0.14)",
      horizonFront: "rgba(50, 82, 118, 0.19)",
      glowInner: "rgba(255, 255, 255, 0.28)",
      glowMid: "rgba(125, 190, 245, 0.08)",
      glowOuter: "rgba(207, 220, 233, 0)",
      particles: ["#ffffff", "#f4f9ff", "#e8f2fc", "#ffffff"],
    },
    dark: {
      contour: "rgba(148, 184, 222, 0.075)",
      contourAccent: "rgba(147, 197, 253, 0.22)",
      horizonBack: "rgba(24, 42, 68, 0.36)",
      horizonFront: "rgba(14, 26, 44, 0.54)",
      glowInner: "rgba(147, 197, 253, 0.11)",
      glowMid: "rgba(94, 234, 212, 0.04)",
      glowOuter: "rgba(8, 13, 23, 0)",
      particles: ["#e6f0fc", "#cbe0fa", "#a5c8f5", "#dce8f7"],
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
      // Foreground crystalline snowflakes vs tiny distant flurries
      p.size =
        p.variant === 0
          ? (4.5 + Math.random() * 4.5) * depth
          : (2.2 + Math.random() * 2.2) * depth;
      p.spin = (Math.random() - 0.5) * 0.012;
    } else if (season === "autumn") {
      p.vx = (0.22 + Math.random() * 0.4) * depth;
      p.vy = (0.4 + Math.random() * 0.55) * depth;
      p.size = (9 + Math.random() * 6.5) * depth;
    } else if (season === "spring") {
      p.vx = (0.32 + Math.random() * 0.45) * depth;
      p.vy = (0.2 + Math.random() * 0.38) * depth;
      p.size = (3.8 + Math.random() * 3.8) * depth;
    } else {
      p.vx = (Math.random() - 0.5) * 0.4;
      p.vy = (Math.random() - 0.5) * 0.4;
      p.size = (1.8 + Math.random() * 2) * depth;
    }

    list.push(p);
  }
  return list;
}

/** Delicate 6-arm branched crystalline snowflake */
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
    ? Math.max(0.85, size * 0.11)
    : Math.max(0.75, size * 0.16);

  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * size, sin * size);

    if (detailed) {
      // Two delicate side chevrons on each arm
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

/** Curved spring woodland blossom petal */
function drawPetal(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  alpha: number,
) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(
    size * 0.85,
    -size * 0.45,
    size * 0.65,
    size * 0.65,
    0,
    size,
  );
  ctx.bezierCurveTo(
    -size * 0.65,
    size * 0.65,
    -size * 0.85,
    -size * 0.45,
    0,
    -size,
  );
  ctx.fill();
}

/** Iconic White Oak (Quercus alba) leaf silhouette with deep rounded lobes, stem, and veins */
function drawOakLeaf(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  alpha: number,
  isDark: boolean,
) {
  const s = size;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;

  ctx.beginPath();
  // Terminal rounded lobe (top)
  ctx.moveTo(0, -1.32 * s);
  ctx.bezierCurveTo(
    0.24 * s,
    -1.32 * s,
    0.28 * s,
    -1.06 * s,
    0.18 * s,
    -0.92 * s,
  );
  // Sinus 1 -> Upper right lobe
  ctx.bezierCurveTo(
    0.38 * s,
    -1.02 * s,
    0.68 * s,
    -0.96 * s,
    0.72 * s,
    -0.72 * s,
  );
  ctx.bezierCurveTo(
    0.75 * s,
    -0.52 * s,
    0.44 * s,
    -0.52 * s,
    0.24 * s,
    -0.44 * s,
  );
  // Sinus 2 -> Broadest middle right lobe
  ctx.bezierCurveTo(
    0.56 * s,
    -0.44 * s,
    0.92 * s,
    -0.34 * s,
    0.9 * s,
    -0.06 * s,
  );
  ctx.bezierCurveTo(0.88 * s, 0.14 * s, 0.5 * s, 0.06 * s, 0.26 * s, 0.12 * s);
  // Sinus 3 -> Lower-middle right lobe
  ctx.bezierCurveTo(0.54 * s, 0.16 * s, 0.74 * s, 0.28 * s, 0.68 * s, 0.48 * s);
  ctx.bezierCurveTo(0.62 * s, 0.64 * s, 0.36 * s, 0.52 * s, 0.2 * s, 0.56 * s);
  // Sinus 4 -> Small basal right lobe tapering to stem
  ctx.bezierCurveTo(0.38 * s, 0.64 * s, 0.42 * s, 0.8 * s, 0.28 * s, 0.88 * s);
  ctx.bezierCurveTo(0.16 * s, 0.94 * s, 0.08 * s, 0.98 * s, 0, 1.04 * s);

  // Mirror cleanly up the left side
  ctx.bezierCurveTo(
    -0.08 * s,
    0.98 * s,
    -0.16 * s,
    0.94 * s,
    -0.28 * s,
    0.88 * s,
  );
  ctx.bezierCurveTo(
    -0.42 * s,
    0.8 * s,
    -0.38 * s,
    0.64 * s,
    -0.2 * s,
    0.56 * s,
  );
  ctx.bezierCurveTo(
    -0.36 * s,
    0.52 * s,
    -0.62 * s,
    0.64 * s,
    -0.68 * s,
    0.48 * s,
  );
  ctx.bezierCurveTo(
    -0.74 * s,
    0.28 * s,
    -0.54 * s,
    0.16 * s,
    -0.26 * s,
    0.12 * s,
  );
  ctx.bezierCurveTo(
    -0.5 * s,
    0.06 * s,
    -0.88 * s,
    0.14 * s,
    -0.9 * s,
    -0.06 * s,
  );
  ctx.bezierCurveTo(
    -0.92 * s,
    -0.34 * s,
    -0.56 * s,
    -0.44 * s,
    -0.24 * s,
    -0.44 * s,
  );
  ctx.bezierCurveTo(
    -0.44 * s,
    -0.52 * s,
    -0.75 * s,
    -0.52 * s,
    -0.72 * s,
    -0.72 * s,
  );
  ctx.bezierCurveTo(
    -0.68 * s,
    -0.96 * s,
    -0.38 * s,
    -1.02 * s,
    -0.18 * s,
    -0.92 * s,
  );
  ctx.bezierCurveTo(-0.28 * s, -1.06 * s, -0.24 * s, -1.32 * s, 0, -1.32 * s);
  ctx.closePath();
  ctx.fill();

  // Petiole stem
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(0.85, s * 0.09);
  ctx.beginPath();
  ctx.moveTo(0, 0.98 * s);
  ctx.quadraticCurveTo(0.06 * s, 1.24 * s, 0.12 * s, 1.44 * s);
  ctx.stroke();

  // Subtle central midrib & primary lateral veins
  ctx.globalAlpha = alpha * 0.35;
  ctx.strokeStyle = isDark ? "#1a0f0a" : "#fff8f0";
  ctx.lineWidth = Math.max(0.6, s * 0.065);
  ctx.beginPath();
  ctx.moveTo(0, 0.95 * s);
  ctx.lineTo(0, -1.08 * s);
  ctx.moveTo(0, -0.5 * s);
  ctx.lineTo(0.54 * s, -0.72 * s);
  ctx.moveTo(0, 0.05 * s);
  ctx.lineTo(0.72 * s, -0.12 * s);
  ctx.moveTo(0, 0.48 * s);
  ctx.lineTo(0.52 * s, 0.38 * s);
  ctx.moveTo(0, -0.5 * s);
  ctx.lineTo(-0.54 * s, -0.72 * s);
  ctx.moveTo(0, 0.05 * s);
  ctx.lineTo(-0.72 * s, -0.12 * s);
  ctx.moveTo(0, 0.48 * s);
  ctx.lineTo(-0.52 * s, 0.38 * s);
  ctx.stroke();
}

/** Photinus pyralis firefly with natural flash-and-pause pulse */
function drawFirefly(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  blink: number,
  isDark: boolean,
) {
  const radius = size * (isDark ? 4.8 : 3.2) * (0.55 + blink * 0.65);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  g.addColorStop(0, color);
  g.addColorStop(0.28, color);
  g.addColorStop(1, "rgba(244, 206, 98, 0)");
  ctx.globalAlpha = (isDark ? 0.14 : 0.12) + blink * (isDark ? 0.78 : 0.48);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** Subtle flowing topographic / wind contour ribbons that bend around the cursor */
function drawFlowingContours(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  now: number,
  staticOnly: boolean,
  pointer: { x: number; y: number; active: boolean },
  ripples: Ripple[],
  palette: SeasonPalette,
) {
  const lineCount = Math.max(8, Math.min(14, Math.floor(height / 76)));
  const stepX = 28;
  const t = staticOnly ? 0 : now * 0.00038;

  ctx.lineWidth = 1;
  ctx.lineCap = "round";

  for (let i = 0; i < lineCount; i++) {
    const ratio = (i + 0.5) / lineCount;
    const baseY = height * (0.06 + ratio * 0.88);
    const phase = i * 0.85;

    // Subtle accent tint for lines passing close to the cursor
    const nearCursor =
      pointer.active && !staticOnly && Math.abs(pointer.y - baseY) < 130;
    ctx.strokeStyle = nearCursor ? palette.contourAccent : palette.contour;

    ctx.beginPath();
    for (let x = -stepX; x <= width + stepX; x += stepX) {
      let y =
        baseY +
        Math.sin(x * 0.0032 + t + phase) * 20 +
        Math.cos(x * 0.0072 - t * 0.7 + phase * 1.4) * 9;

      if (pointer.active && !staticOnly) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 210 && dist > 1) {
          const norm = 1 - dist / 210;
          const eased = norm * norm * (3 - 2 * norm);
          y += (dy / dist) * eased * 24;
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
            y += ((y - ripple.y) / dist) * wave * 14;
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
}

/** Soft layered woodland treeline horizon along the very bottom edge */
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

  // Back ridge
  ctx.fillStyle = palette.horizonBack;
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width + 40; x += 40) {
    const h =
      height -
      46 -
      Math.sin((x + parallax * 0.5) * 0.0045 + 0.6) * 20 -
      Math.sin((x + parallax * 0.5) * 0.014) * 7;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Front soft woodland canopy silhouette
  ctx.fillStyle = palette.horizonFront;
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width + 24; x += 24) {
    const sx = x + parallax + sway;
    const h =
      height -
      22 -
      Math.sin(sx * 0.007 + 2.1) * 12 -
      Math.cos(sx * 0.023) * 5 -
      Math.sin(sx * 0.052) * 2.5;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();
}

export function InteractiveField({ theme, season }: InteractiveFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<"light" | "dark">(theme);
  const seasonRef = useRef<Season>(season);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    seasonRef.current = season;
    const count = season === "winter" ? 44 : season === "summer" ? 32 : 28;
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

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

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

      if (particlesRef.current.length === 0) {
        const s = seasonRef.current;
        const count = s === "winter" ? 44 : s === "summer" ? 32 : 28;
        particlesRef.current = createParticles(count, width, height, s);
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
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button")) return;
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
      const isDark = themeRef.current === "dark";
      const activeSeason = seasonRef.current;
      const palette = PALETTES[activeSeason][themeRef.current];

      ctx.clearRect(0, 0, width, height);

      if (pointer.active && !staticOnly) {
        pointer.x += (pointer.tx - pointer.x) * 0.12;
        pointer.y += (pointer.ty - pointer.y) * 0.12;
        pointer.vx *= 0.88;
        pointer.vy *= 0.88;
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].born > 1500) {
          ripples.splice(i, 1);
        }
      }

      // Warm seasonal pointer glow
      if (pointer.active && !staticOnly) {
        const glow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          260,
        );
        glow.addColorStop(0, palette.glowInner);
        glow.addColorStop(0.5, palette.glowMid);
        glow.addColorStop(1, palette.glowOuter);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      // 1. Organic flowing topographic / breeze contours
      drawFlowingContours(
        ctx,
        width,
        height,
        now,
        staticOnly,
        pointer,
        ripples,
        palette,
      );

      // 2. Subtle layered woodland horizon silhouette
      drawWoodlandHorizon(
        ctx,
        width,
        height,
        now,
        staticOnly,
        pointer.x,
        palette,
      );

      // 3. Seasonal organic elements
      const particles = particlesRef.current;
      const pad = 32;

      for (const p of particles) {
        if (!staticOnly) {
          const sway = Math.sin(now * 0.0011 + p.phase);

          if (activeSeason === "summer") {
            p.vx += Math.cos(now * 0.0008 + p.phase) * 0.014;
            p.vy += Math.sin(now * 0.001 + p.phase * 1.3) * 0.014;
            p.vx *= 0.985;
            p.vy *= 0.985;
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

          if (pointer.active) {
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
          if (!isDark) {
            ctx.shadowColor = "rgba(46, 80, 120, 0.28)";
            ctx.shadowBlur = 4;
          }
          drawCrystalSnowflake(
            ctx,
            p.size,
            color,
            (isDark ? 0.68 : 0.88) * p.depth,
            p.variant === 0,
          );
          ctx.shadowBlur = 0;
        } else if (activeSeason === "spring") {
          ctx.rotate(p.angle);
          const flutter =
            0.65 + 0.35 * Math.abs(Math.sin(now * 0.002 + p.phase));
          ctx.scale(flutter, 1);
          drawPetal(ctx, p.size, color, (isDark ? 0.52 : 0.6) * p.depth);
        } else if (activeSeason === "autumn") {
          ctx.rotate(p.angle);
          const flutter =
            0.55 + 0.45 * Math.abs(Math.cos(now * 0.0018 + p.phase));
          ctx.scale(flutter, 1);
          drawOakLeaf(
            ctx,
            p.size,
            color,
            (isDark ? 0.58 : 0.64) * p.depth,
            isDark,
          );
        } else {
          // Natural firefly blink: quiet dark pause with warm slow flash
          const raw = Math.sin(now * 0.0018 + p.phase * 2.5);
          const blink = Math.pow(Math.max(0, raw), 3);
          drawFirefly(ctx, p.size, color, blink, isDark);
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

    if (reducedMotionQuery.matches) {
      drawFrame(0, true);
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    const handleMotionChange = () => {
      window.cancelAnimationFrame(rafId);
      if (reducedMotionQuery.matches) {
        drawFrame(0, true);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    document.addEventListener("mouseleave", handlePointerLeave);
    reducedMotionQuery.addEventListener("change", handleMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("mouseleave", handlePointerLeave);
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      window.dispatchEvent(new Event("resize"));
    }
  }, [theme, season]);

  return <canvas ref={canvasRef} className="field-canvas" aria-hidden="true" />;
}

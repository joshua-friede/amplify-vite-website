import type { Season, Theme } from "../seasons";

export interface FloraPalette {
  bark: string;
  barkHighlight: string;
  oakLeaves: string[];
  acornCap: string;
  acornNut: string;
  aroniaStem: string;
  aroniaLeaves: string[];
  aroniaBerry: string;
  aroniaBloom: string;
  aroniaCenter: string;
  snow: string;
}

export const FLORA_PALETTES: Record<Season, Record<Theme, FloraPalette>> = {
  spring: {
    light: {
      bark: "#574e46",
      barkHighlight: "#756a60",
      oakLeaves: ["#6b9472", "#7fa682", "#598261", "#8eae8c"],
      acornCap: "#665a4d",
      acornNut: "#7a8c67",
      aroniaStem: "#544b47",
      aroniaLeaves: ["#5a8465", "#6c9676"],
      aroniaBerry: "#a63e4a",
      aroniaBloom: "#fcf6f8",
      aroniaCenter: "#c27890",
      snow: "#ffffff",
    },
    dark: {
      bark: "#3a3f3c",
      barkHighlight: "#525954",
      oakLeaves: ["#3d6950", "#4d7a5f", "#325843", "#5c886c"],
      acornCap: "#4c463d",
      acornNut: "#5e6f52",
      aroniaStem: "#3c3b3a",
      aroniaLeaves: ["#355d47", "#436d55"],
      aroniaBerry: "#b54954",
      aroniaBloom: "#d9cfd4",
      aroniaCenter: "#c48498",
      snow: "#c8d9eb",
    },
  },
  summer: {
    light: {
      bark: "#52493e",
      barkHighlight: "#6f6356",
      oakLeaves: ["#476e4e", "#57805c", "#3a5e40", "#658c67"],
      acornCap: "#635645",
      acornNut: "#6b7e50",
      aroniaStem: "#4f463e",
      aroniaLeaves: ["#3f6647", "#4f7756"],
      aroniaBerry: "#754040",
      aroniaBloom: "#f5f4f0",
      aroniaCenter: "#b58594",
      snow: "#ffffff",
    },
    dark: {
      bark: "#343731",
      barkHighlight: "#4a4e46",
      oakLeaves: ["#2a4a36", "#355a42", "#223d2c", "#40664c"],
      acornCap: "#4d4539",
      acornNut: "#5b6c48",
      aroniaStem: "#363631",
      aroniaLeaves: ["#274734", "#335841"],
      aroniaBerry: "#7d4444",
      aroniaBloom: "#d4d8d2",
      aroniaCenter: "#b58594",
      snow: "#c8d9eb",
    },
  },
  autumn: {
    light: {
      bark: "#524137",
      barkHighlight: "#705b4d",
      oakLeaves: ["#a65332", "#bd7d3a", "#823c2c", "#c2904a"],
      acornCap: "#634e3c",
      acornNut: "#8c623d",
      aroniaStem: "#4f3d36",
      aroniaLeaves: ["#a33436", "#b5483a"],
      aroniaBerry: "#ab2934",
      aroniaBloom: "#f5f0ec",
      aroniaCenter: "#b58594",
      snow: "#ffffff",
    },
    dark: {
      bark: "#3e322b",
      barkHighlight: "#57463d",
      oakLeaves: ["#8a4e32", "#9e6b36", "#70392c", "#a8793e"],
      acornCap: "#524034",
      acornNut: "#78573b",
      aroniaStem: "#40322c",
      aroniaLeaves: ["#8c3638", "#9e463d"],
      aroniaBerry: "#b53c44",
      aroniaBloom: "#d9d0ca",
      aroniaCenter: "#b58594",
      snow: "#c8d9eb",
    },
  },
  winter: {
    light: {
      bark: "#4c5866",
      barkHighlight: "#697887",
      oakLeaves: ["#78695a"],
      acornCap: "#594f45",
      acornNut: "#706356",
      aroniaStem: "#4b5561",
      aroniaLeaves: [],
      aroniaBerry: "#9e2b38",
      aroniaBloom: "#f5f8fc",
      aroniaCenter: "#b58594",
      snow: "#ffffff",
    },
    dark: {
      bark: "#344254",
      barkHighlight: "#4b5d73",
      oakLeaves: ["#594e45"],
      acornCap: "#4a433d",
      acornNut: "#63584e",
      aroniaStem: "#394657",
      aroniaLeaves: [],
      aroniaBerry: "#b03a46",
      aroniaBloom: "#d9e4f0",
      aroniaCenter: "#b58594",
      snow: "#bfd3e8",
    },
  },
};

interface BranchSegment {
  x: number;
  y: number;
  mx: number;
  my: number;
  ex: number;
  ey: number;
  wStart: number;
  wEnd: number;
  depth: number;
  isTrunk?: boolean;
  parentIdx?: number;
  hasChildren?: boolean;
  isSideSprout?: boolean;
}

interface LeafAnchor {
  x: number;
  y: number;
  size: number;
  angle: number;
  colorIdx: number;
  phase: number;
  depth: number;
}

interface AcornAnchor {
  x: number;
  y: number;
  size: number;
  angle: number;
  phase: number;
  pair: boolean;
}

export interface BurOakModel {
  segments: BranchSegment[];
  leafAnchors: LeafAnchor[];
  acornAnchors: AcornAnchor[];
  baseX: number;
  baseY: number;
  baseW: number;
  trunkTotalH: number;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface LeafCurlSpec {
  bend: number;
  sTwist: number;
  curlL: number;
  curlR: number;
  widthScale: number;
  tipDrop: number;
  skewY: number;
  shadeSide: -1 | 0 | 1;
}

const OAK_LEAF_VARIANTS: LeafCurlSpec[] = [
  // 0: Gently arched asymmetric broad Bur Oak leaf
  {
    bend: 0.14,
    sTwist: 0.05,
    curlL: 0.94,
    curlR: 1.04,
    widthScale: 1.0,
    tipDrop: 0.03,
    skewY: 0.06,
    shadeSide: 1,
  },
  // 1: Cupped / curled dry leaf (right margin rolled inward in 3/4 view)
  {
    bend: 0.3,
    sTwist: -0.06,
    curlL: 1.04,
    curlR: 0.54,
    widthScale: 0.96,
    tipDrop: 0.09,
    skewY: -0.08,
    shadeSide: 1,
  },
  // 2: Slender S-twisted wind-curved leaf (left margin curled)
  {
    bend: -0.24,
    sTwist: 0.11,
    curlL: 0.58,
    curlR: 1.02,
    widthScale: 0.86,
    tipDrop: 0.07,
    skewY: 0.1,
    shadeSide: -1,
  },
  // 3: Deeply curled autumn leaf (arched spine, folded half-profile)
  {
    bend: 0.38,
    sTwist: 0.04,
    curlL: 1.0,
    curlR: 0.38,
    widthScale: 0.92,
    tipDrop: 0.14,
    skewY: -0.1,
    shadeSide: 1,
  },
];

/** Iconic White / Bur Oak lobed leaf with organic asymmetry, 3D curl & fold shading */
export function drawOakLeafShape(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  alpha: number,
  isDark: boolean,
  withStem = true,
  variant = 0,
) {
  const s = size;
  const spec =
    OAK_LEAF_VARIANTS[
      ((variant % OAK_LEAF_VARIANTS.length) + OAK_LEAF_VARIANTS.length) %
        OAK_LEAF_VARIANTS.length
    ];

  const warp = (bx: number, by: number): [number, number] => {
    const v = Math.max(0, Math.min(1, (1.04 - by) / 2.36));
    const sideScale = bx >= 0 ? spec.curlR : spec.curlL;
    const xCurved =
      bx * sideScale * spec.widthScale +
      spec.bend * v * v +
      spec.sTwist * Math.sin(v * Math.PI);
    const yCurved =
      by * (1 - spec.tipDrop * v * v) +
      (bx >= 0 ? spec.skewY : -spec.skewY) * Math.abs(bx) * 0.14;
    return [xCurved * s, yCurved * s];
  };

  const bc = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
  ) => {
    const [p1x, p1y] = warp(x1, y1);
    const [p2x, p2y] = warp(x2, y2);
    const [p3x, p3y] = warp(x3, y3);
    ctx.bezierCurveTo(p1x, p1y, p2x, p2y, p3x, p3y);
  };

  const buildBladePath = () => {
    ctx.beginPath();
    // Authentic Quercus macrocarpa (Bur Oak) obovate fiddle silhouette:
    // broad flaring upper crown with shallow upper sinuses -> dramatic deep central waist -> narrower basal lobes
    const [tipX, tipY] = warp(0, -1.34);
    ctx.moveTo(tipX, tipY);

    // Right side: broad rounded apex lobe -> shallow notch -> flaring upper crown -> huge wide shoulder
    bc(0.32, -1.34, 0.42, -1.14, 0.28, -1.02);
    bc(0.54, -1.08, 0.88, -0.98, 0.9, -0.76);
    bc(0.92, -0.58, 0.64, -0.6, 0.46, -0.54);
    bc(0.76, -0.56, 1.08, -0.44, 1.04, -0.18);
    // Dramatic deep central Bur Oak "waist" sinus cutting almost to the midrib
    bc(1.0, 0.04, 0.42, -0.06, 0.16, 0.06);
    // Narrower lower lobe & small basal lobe tapering cleanly to the cuneate base
    bc(0.46, 0.08, 0.68, 0.2, 0.62, 0.38);
    bc(0.56, 0.52, 0.34, 0.46, 0.2, 0.52);
    bc(0.36, 0.58, 0.4, 0.72, 0.28, 0.82);
    bc(0.18, 0.9, 0.08, 0.96, 0, 1.04);

    // Left side: subtle natural asymmetry in lobe width & waist height
    bc(-0.08, 0.96, -0.16, 0.9, -0.26, 0.8);
    bc(-0.36, 0.7, -0.32, 0.56, -0.18, 0.5);
    bc(-0.32, 0.44, -0.52, 0.5, -0.58, 0.34);
    bc(-0.64, 0.16, -0.42, 0.04, -0.14, 0.02);
    // Deep central waist opening back up into the broad upper crown
    bc(-0.4, -0.1, -0.96, 0.0, -0.98, -0.22);
    bc(-1.02, -0.46, -0.7, -0.58, -0.42, -0.56);
    bc(-0.6, -0.62, -0.88, -0.62, -0.86, -0.8);
    bc(-0.84, -1.0, -0.5, -1.1, -0.26, -1.04);
    bc(-0.4, -1.16, -0.3, -1.34, 0, -1.34);
    ctx.closePath();
  };

  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  buildBladePath();
  ctx.fill();

  // Subtle 3D cupped fold shading along the curled half of the blade
  if (spec.shadeSide !== 0) {
    ctx.save();
    buildBladePath();
    ctx.clip();
    const [b0x, b0y] = warp(0, 1.08);
    const [b1x, b1y] = warp(0, 0.32);
    const [b2x, b2y] = warp(0, -0.46);
    const [b3x, b3y] = warp(0, -1.36);
    const edgeX = spec.shadeSide * 1.45 * s;
    ctx.beginPath();
    ctx.moveTo(b0x, b0y);
    ctx.bezierCurveTo(b1x, b1y, b2x, b2y, b3x, b3y);
    ctx.lineTo(b3x + edgeX, b3y);
    ctx.lineTo(b0x + edgeX, b0y);
    ctx.closePath();
    ctx.fillStyle = isDark ? "rgba(6, 3, 2, 0.28)" : "rgba(38, 18, 8, 0.17)";
    ctx.globalAlpha = alpha;
    ctx.fill();
    ctx.restore();
  }

  if (withStem) {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(0.8, s * 0.085);
    const [st0x, st0y] = warp(0, 0.98);
    ctx.beginPath();
    ctx.moveTo(st0x, st0y);
    ctx.quadraticCurveTo(
      st0x + (0.06 - spec.bend * 0.16) * s,
      st0y + 0.26 * s,
      st0x + (0.12 - spec.bend * 0.34) * s,
      st0y + 0.46 * s,
    );
    ctx.stroke();
  }

  // Curved organic midrib & lateral lobe veins following the warped Bur Oak crown & basal lobes
  ctx.globalAlpha = alpha * 0.32;
  ctx.strokeStyle = isDark ? "#140c08" : "#fffcf5";
  ctx.lineWidth = Math.max(0.55, s * 0.06);
  const [m0x, m0y] = warp(0, 0.95);
  const [m1x, m1y] = warp(0, 0.25);
  const [m2x, m2y] = warp(0, -0.45);
  const [m3x, m3y] = warp(0, -1.08);
  const [v1ax, v1ay] = warp(0, -0.58);
  const [v1rx, v1ry] = warp(0.7, -0.8);
  const [v1lx, v1ly] = warp(-0.66, -0.82);
  const [v2ax, v2ay] = warp(0, -0.18);
  const [v2rx, v2ry] = warp(0.84, -0.32);
  const [v2lx, v2ly] = warp(-0.8, -0.34);
  const [v3ax, v3ay] = warp(0, 0.44);
  const [v3rx, v3ry] = warp(0.46, 0.32);
  const [v3lx, v3ly] = warp(-0.42, 0.3);
  ctx.beginPath();
  ctx.moveTo(m0x, m0y);
  ctx.bezierCurveTo(m1x, m1y, m2x, m2y, m3x, m3y);
  ctx.moveTo(v1ax, v1ay);
  ctx.lineTo(v1rx, v1ry);
  ctx.moveTo(v1ax, v1ay);
  ctx.lineTo(v1lx, v1ly);
  ctx.moveTo(v2ax, v2ay);
  ctx.lineTo(v2rx, v2ry);
  ctx.moveTo(v2ax, v2ay);
  ctx.lineTo(v2lx, v2ly);
  ctx.moveTo(v3ax, v3ay);
  ctx.lineTo(v3rx, v3ry);
  ctx.moveTo(v3ax, v3ay);
  ctx.lineTo(v3lx, v3ly);
  ctx.stroke();
}

function drawBurAcorn(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  angle: number,
  pal: FloraPalette,
  layerAlpha = 1,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = 0.88 * layerAlpha;

  ctx.strokeStyle = pal.bark;
  ctx.lineWidth = Math.max(1, s * 0.16);
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.5);
  ctx.lineTo(0, 0);
  ctx.stroke();

  ctx.fillStyle = pal.acornNut;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.85, s * 0.56, s * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-s * 0.12, s * 1.5);
  ctx.lineTo(0, s * 1.72);
  ctx.lineTo(s * 0.12, s * 1.5);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.beginPath();
  ctx.ellipse(-s * 0.2, s * 0.9, s * 0.12, s * 0.26, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.acornCap;
  ctx.beginPath();
  ctx.arc(0, s * 0.58, s * 0.68, Math.PI, 0);
  ctx.quadraticCurveTo(0, s * 0.82, -s * 0.68, s * 0.58);
  ctx.closePath();
  ctx.fill();

  // Signature fringed Bur Oak cup lip
  ctx.strokeStyle = pal.acornCap;
  ctx.lineWidth = Math.max(0.8, s * 0.11);
  for (let i = -3; i <= 3; i++) {
    const fx = i * s * 0.2;
    ctx.beginPath();
    ctx.moveTo(fx, s * 0.6);
    ctx.lineTo(fx + i * s * 0.05, s * 0.86);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Appends a tapered quadratic branch polygon (and rounded joint caps) with
 * consistent clockwise (+1) screen winding so the entire tree skeleton can be
 * filled in one seamless nonzero pass with zero overlapping alpha seams.
 */
function addTaperedBranchPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  mx: number,
  my: number,
  ex: number,
  ey: number,
  wStart: number,
  wEnd: number,
  capStart = true,
) {
  const steps = 6;
  const leftPts: [number, number][] = [];
  const rightPts: [number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const inv = 1 - u;
    const px = inv * inv * x + 2 * inv * u * mx + u * u * ex;
    const py = inv * inv * y + 2 * inv * u * my + u * u * ey;

    const tx = 2 * inv * (mx - x) + 2 * u * (ex - mx);
    const ty = 2 * inv * (my - y) + 2 * u * (ey - my);
    const mag = Math.hypot(tx, ty) || 1;
    const nx = -ty / mag;
    const ny = tx / mag;

    const r = (wStart * (1 - u) + wEnd * u) * 0.5;
    leftPts.push([px - nx * r, py - ny * r]);
    rightPts.push([px + nx * r, py + ny * r]);
  }

  ctx.moveTo(leftPts[0][0], leftPts[0][1]);
  for (let i = 1; i <= steps; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
  for (let i = steps; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
  ctx.closePath();

  // Clockwise joint caps smooth bends & branch forks inside the unified silhouette
  const rStart = wStart * 0.49;
  if (capStart && rStart >= 1.2) {
    ctx.moveTo(x + rStart, y);
    ctx.arc(x, y, rStart, 0, Math.PI * 2, false);
  }
  const rEnd = wEnd * 0.49;
  if (rEnd >= 1.0) {
    ctx.moveTo(ex + rEnd, ey);
    ctx.arc(ex, ey, rEnd, 0, Math.PI * 2, false);
  }
}

/** Stroke a sub-range [uStart..1] of a quadratic Bézier (e.g. starting outside the trunk) */
function strokeQuadSubrange(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  mx: number,
  my: number,
  ex: number,
  ey: number,
  uStart: number,
  offsetX0: number,
  offsetX1: number,
  offsetY0: number,
  offsetY1: number,
) {
  const steps = 6;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const u = uStart + (1 - uStart) * f;
    const inv = 1 - u;
    const px =
      inv * inv * x +
      2 * inv * u * mx +
      u * u * ex +
      offsetX0 +
      (offsetX1 - offsetX0) * u;
    const py =
      inv * inv * y +
      2 * inv * u * my +
      u * u * ey +
      offsetY0 +
      (offsetY1 - offsetY0) * u;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

/**
 * Appends a sleek, clockwise (+1 winding) winter snow dusting hugging the exact
 * sky-facing bark edge of a branch segment. Enforces a >= 1.65px rasterizable
 * ribbon height along active limbs so 1x (dpr=1) displays never suffer sub-pixel
 * MSAA dropout or flickering dashed lines during wind sway.
 */
function addBranchSnowDustingPath(
  ctx: CanvasRenderingContext2D,
  seg: BranchSegment,
  segIdx: number,
  sw0: number,
  sw1: number,
  sw2: number,
  smooth: number,
): boolean {
  const x0 = seg.x + sw0;
  const y0 = seg.y;
  const mx = seg.mx + sw1;
  const my = seg.my;
  const x1 = seg.ex + sw2;
  const y1 = seg.ey;

  // Skip steep upright branches cleanly instead of drawing sub-pixel slivers
  const chordHoriz = Math.abs(x1 - x0) / (Math.hypot(x1 - x0, y1 - y0) || 1);
  if (chordHoriz < 0.62) return false;

  // Limbs emerging from the trunk or sprouting out of a thicker parent limb's midpoint start cleanly outside
  // the parent bark so snow never cuts through a horizontal bough; end-fork branches start at u = 0
  const detachedStart =
    seg.parentIdx === undefined || Boolean(seg.isSideSprout);
  const uStart = detachedStart ? 0.24 : 0;
  const uEnd = seg.hasChildren ? 1 : 0.96;
  const steps = 8;

  // Keep polygon body rasterizable (>= ~1.7px total height) even during early accumulation,
  // then plump into a richer snow cushion (up to ~7.2px on thick boughs) for lingering visitors.
  const thickScale = 0.42 + 0.58 * smooth;

  const topPts: [number, number][] = [];
  const botPts: [number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = uStart + (uEnd - uStart) * t;
    const inv = 1 - u;
    const px = inv * inv * x0 + 2 * inv * u * mx + u * u * x1;
    const py = inv * inv * y0 + 2 * inv * u * my + u * u * y1;

    const tx = 2 * inv * (mx - x0) + 2 * u * (x1 - mx);
    const ty = 2 * inv * (my - y0) + 2 * u * (y1 - my);
    const mag = Math.hypot(tx, ty) || 1;

    const wHere = seg.wStart * (1 - u) + seg.wEnd * u;

    // Snow rests naturally on horizontal & gently-sloping boughs (clamped >= 0.55 on qualifying limbs)
    const skyFace = Math.abs(tx) / mag;
    const slopeFactor =
      0.55 + 0.45 * Math.pow(Math.max(0, (skyFace - 0.56) / 0.44), 0.85);

    // Gentle feathering at detached starts and terminal twig tips; full thickness through end-forks
    let endEnv = 1;
    if (detachedStart && t < 0.22) {
      endEnv *= 0.25 + 0.75 * Math.sin((t / 0.22) * Math.PI * 0.5);
    }
    if (!seg.hasChildren && t > 0.78) {
      endEnv *= 0.2 + 0.8 * Math.sin(((1 - t) / 0.22) * Math.PI * 0.5);
    }

    // Subtle organic snow undulation along the branch (no blobs)
    const naturalWave =
      0.86 +
      0.14 * Math.sin(u * Math.PI * (2.5 + (segIdx % 3) * 0.6) + segIdx * 2.1) +
      0.06 * Math.cos(u * Math.PI * 4.6 + segIdx * 3.4);

    const dustAbove =
      Math.max(1.25, Math.min(7.2, Math.max(2.3, wHere * 0.42)) * thickScale) *
      slopeFactor *
      naturalWave *
      endEnv;
    const dustBelow = Math.max(0.55, dustAbove * 0.24) * endEnv;

    // Pure vertical upper rim so meeting fork limbs share the exact same vertical edge
    const rimY = py - wHere * (0.42 - smooth * 0.14);
    topPts.push([px, rimY - dustAbove]);
    botPts.push([px, rimY + dustBelow]);
  }

  // Always emit clockwise (+1 screen winding)
  if (x1 >= x0) {
    ctx.moveTo(topPts[0][0], topPts[0][1]);
    for (let i = 1; i <= steps; i++) ctx.lineTo(topPts[i][0], topPts[i][1]);
    for (let i = steps; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1]);
  } else {
    ctx.moveTo(topPts[steps][0], topPts[steps][1]);
    for (let i = steps - 1; i >= 0; i--) ctx.lineTo(topPts[i][0], topPts[i][1]);
    for (let i = 0; i <= steps; i++) ctx.lineTo(botPts[i][0], botPts[i][1]);
  }
  ctx.closePath();
  return true;
}

/**
 * Deterministic ancient Bur Oak skeleton: thick buttressed trunk, strong central
 * leader climbing to a balanced dome, responsive on both desktop & mobile.
 */
export function buildBurOak(w: number, h: number): BurOakModel {
  const rand = mulberry32(2049);
  const segments: BranchSegment[] = [];
  const leafAnchors: LeafAnchor[] = [];
  const acornAnchors: AcornAnchor[] = [];

  const isMobile = w < 720;
  const leafScale = isMobile ? 0.78 : Math.min(1.18, Math.max(0.9, w / 1150));

  /**
   * Real oak leaves grow in clustered terminal rosettes directly from twig tips/nodes,
   * fanning outward along the branch direction (never floating detached in mid-air).
   */
  function pushLeafCluster(
    x: number,
    y: number,
    baseAngle: number,
    count: number,
    scaleMul: number,
    depth: number,
  ) {
    for (let i = 0; i < count; i++) {
      const fanFrac = count === 1 ? 0 : i / (count - 1) - 0.5; // -0.5 .. +0.5
      const fanAngle = fanFrac * 2.1 + (rand() - 0.5) * 0.28;
      // Rotate leaf so its apex (-y in local space) points outward along baseAngle + fanAngle
      leafAnchors.push({
        x,
        y,
        size: (8.2 + rand() * 4.4) * scaleMul * leafScale,
        angle: baseAngle + fanAngle + Math.PI / 2,
        colorIdx: Math.floor(rand() * 4),
        phase: rand() * Math.PI * 2,
        depth,
      });
    }
  }

  function growBranch(
    x: number,
    y: number,
    angle: number,
    len: number,
    wStart: number,
    depth: number,
    maxDepth: number,
    parentIdx?: number,
    isSideSprout = false,
  ) {
    const wEnd = Math.max(1.4, wStart * 0.7);
    const kink = (rand() - 0.5) * (depth === 1 ? 0.24 : 0.34);
    const mx = x + Math.cos(angle + kink * 0.6) * (len * 0.52);
    const my = y + Math.sin(angle + kink * 0.6) * (len * 0.52);
    const ex = mx + Math.cos(angle - kink * 0.35) * (len * 0.48);
    const ey = my + Math.sin(angle - kink * 0.35) * (len * 0.48);

    const segIdx = segments.length;
    segments.push({
      x,
      y,
      mx,
      my,
      ex,
      ey,
      wStart,
      wEnd,
      depth,
      parentIdx,
      hasChildren: depth < maxDepth,
      isSideSprout,
    });

    if (depth >= 2) {
      // Terminal rosette attached right at twig tip
      pushLeafCluster(
        ex,
        ey,
        angle,
        depth === maxDepth ? 4 : 3,
        depth === maxDepth ? 0.92 : 1.0,
        depth,
      );
      // Side pair attached right at mid-twig node for natural leafy branch fullness
      if (depth === maxDepth) {
        pushLeafCluster(mx, my, angle - 0.55, 1, 0.86, depth);
        pushLeafCluster(mx, my, angle + 0.55, 1, 0.86, depth);
      }
      if (depth === 2 && rand() < 0.45) {
        acornAnchors.push({
          x: mx,
          y: my + wStart * 0.38,
          size: (5.8 + rand() * 2.2) * leafScale,
          angle: (rand() - 0.5) * 0.26,
          phase: rand() * Math.PI * 2,
          pair: rand() < 0.5,
        });
      }
    }

    if (depth >= maxDepth) return;

    const forkA = angle - (0.34 + rand() * 0.2);
    const forkB = angle + (0.34 + rand() * 0.2);
    growBranch(
      ex,
      ey,
      forkA,
      len * (0.64 + rand() * 0.1),
      wEnd,
      depth + 1,
      maxDepth,
      segIdx,
    );
    growBranch(
      ex,
      ey,
      forkB,
      len * (0.64 + rand() * 0.1),
      wEnd,
      depth + 1,
      maxDepth,
      segIdx,
    );

    if (depth === 1 && rand() < 0.7) {
      const side = Math.cos(angle) >= 0 ? -0.45 : 0.45;
      growBranch(
        mx,
        my,
        angle + side,
        len * 0.58,
        wEnd * 0.82,
        depth + 1,
        maxDepth,
        segIdx,
        true,
      );
    }
  }

  // Responsive grounding: planted below the raised hill ridge so roots sink naturally into the slope
  const baseX = isMobile
    ? Math.max(48, w * 0.14)
    : Math.max(135, Math.min(w * 0.165, 290));
  const baseY = h - 28;
  const trunkTotalH = isMobile
    ? Math.min(h * 0.78, 580)
    : Math.min(h * 0.8, 720);
  const baseW = isMobile
    ? Math.max(28, w * 0.075)
    : Math.max(42, Math.min(62, w * 0.044));

  const tiers = 4;
  let cx = baseX;
  let cy = baseY;
  let curW = baseW;
  const leaderDrift = [-0.05, 0.06, -0.04, 0.03];
  const trunkTaper = [0.86, 0.82, 0.74, 0.62];
  const spreadFactor = isMobile ? 0.68 : 1;

  for (let i = 0; i < tiers; i++) {
    const segLen =
      trunkTotalH * (i === 0 ? 0.34 : i === 1 ? 0.25 : i === 2 ? 0.22 : 0.19);
    const segAngle = -Math.PI / 2 + leaderDrift[i];
    const nextW = curW * trunkTaper[i];
    const mx =
      cx + Math.cos(segAngle + (i % 2 === 0 ? -0.05 : 0.05)) * (segLen * 0.5);
    const my = cy + Math.sin(segAngle) * (segLen * 0.5);
    const ex = cx + Math.cos(segAngle) * segLen;
    const ey = cy + Math.sin(segAngle) * segLen;

    segments.push({
      x: cx,
      y: cy,
      mx,
      my,
      ex,
      ey,
      wStart: curW,
      wEnd: nextW,
      depth: 0,
      isTrunk: true,
    });

    if (i === 0) {
      const limbLen = trunkTotalH * 0.36 * spreadFactor;
      growBranch(ex, ey + 8, -0.22, limbLen * 1.05, nextW * 0.52, 1, 3);
      growBranch(
        ex,
        ey + 14,
        -Math.PI + 0.28,
        limbLen * 0.84,
        nextW * 0.48,
        1,
        3,
      );
    } else if (i === 1) {
      const limbLen = trunkTotalH * 0.34 * spreadFactor;
      growBranch(ex, ey + 5, -0.56, limbLen * 1.02, nextW * 0.58, 1, 3);
      growBranch(
        ex,
        ey + 7,
        -Math.PI + 0.58,
        limbLen * 0.92,
        nextW * 0.55,
        1,
        3,
      );
    } else if (i === 2) {
      const limbLen = trunkTotalH * 0.26 * spreadFactor;
      growBranch(ex, ey + 3, -0.92, limbLen, nextW * 0.65, 1, 3);
      growBranch(
        ex,
        ey + 3,
        -Math.PI + 0.94,
        limbLen * 0.95,
        nextW * 0.64,
        1,
        3,
      );
    } else {
      const apexLen = trunkTotalH * 0.17 * spreadFactor;
      growBranch(ex, ey, -Math.PI / 2 - 0.34, apexLen, nextW * 0.78, 2, 3);
      growBranch(ex, ey, -Math.PI / 2 + 0.34, apexLen, nextW * 0.78, 2, 3);
      pushLeafCluster(ex, ey - 10, -Math.PI / 2, 5, 1.0, 2);
    }

    cx = ex;
    cy = ey;
    curW = nextW;
  }

  return {
    segments,
    leafAnchors,
    acornAnchors,
    baseX,
    baseY,
    baseW,
    trunkTotalH,
  };
}

export function drawBurOak(
  ctx: CanvasRenderingContext2D,
  tree: BurOakModel,
  season: Season,
  theme: Theme,
  now: number,
  staticOnly: boolean,
  pointerNormX: number,
  branchSnow?: number[],
) {
  const pal = FLORA_PALETTES[season][theme];
  const isDark = theme === "dark";
  const t = staticOnly ? 0 : now * 0.001;
  const sway = staticOnly
    ? 0
    : Math.sin(t * 0.85) * 2.2 + (pointerNormX - 0.5) * 8;

  // Continuous height-based sway keeps roots planted and every branch/leaf joint 100% locked
  const swayAt = (y: number) => {
    if (sway === 0) return 0;
    const hFrac = Math.max(0, (tree.baseY - y) / tree.trunkTotalH);
    return sway * Math.pow(hFrac, 1.35) * 0.45;
  };

  // Quiet atmospheric backdrop layer so the center card stays the focal point
  const layer = isDark ? 0.5 : 0.72;

  // 1. Back oak leaves (anchored at petiole base directly onto twig nodes, synced to twig sway)
  if (season !== "winter") {
    for (let i = 0; i < tree.leafAnchors.length; i += 2) {
      const lf = tree.leafAnchors[i];
      const sw = swayAt(lf.y);
      const flutter = staticOnly ? 0 : Math.sin(t * 1.35 + lf.phase) * 0.05;
      const leafS = lf.size * (season === "spring" ? 0.78 : 1);
      ctx.save();
      ctx.translate(lf.x + sw, lf.y);
      ctx.rotate(lf.angle + flutter);
      // Offset so the leaf's petiole base (y = +1.08*s) attaches directly to the twig node
      ctx.translate(0, -1.08 * leafS);
      drawOakLeafShape(
        ctx,
        leafS,
        pal.oakLeaves[lf.colorIdx % pal.oakLeaves.length],
        (season === "spring" ? 0.68 : 0.76) * layer,
        isDark,
        true,
        season === "autumn" ? i % 4 : i % 3,
      );
      ctx.restore();
    }
  }

  // 2. Unified wood silhouette (root flare + trunk + all limbs & twigs filled in ONE nonzero pass
  //    so semi-transparent branches never show overlapping darker starts inside the trunk)
  ctx.save();
  ctx.fillStyle = pal.bark;
  ctx.globalAlpha = 0.84 * layer;
  ctx.beginPath();

  // Buttressed root flare extending cleanly into the clipped earth ridge
  const rootTopSw = swayAt(tree.baseY - 56);
  ctx.moveTo(tree.baseX + rootTopSw - tree.baseW * 0.52, tree.baseY - 56);
  ctx.lineTo(tree.baseX + rootTopSw + tree.baseW * 0.52, tree.baseY - 56);
  ctx.quadraticCurveTo(
    tree.baseX + tree.baseW * 0.68,
    tree.baseY - 18,
    tree.baseX + tree.baseW * 1.22,
    tree.baseY + 4,
  );
  ctx.lineTo(tree.baseX - tree.baseW * 1.2, tree.baseY + 4);
  ctx.quadraticCurveTo(
    tree.baseX - tree.baseW * 0.68,
    tree.baseY - 18,
    tree.baseX + rootTopSw - tree.baseW * 0.52,
    tree.baseY - 56,
  );
  ctx.closePath();

  for (const seg of tree.segments) {
    const sw0 = swayAt(seg.y);
    const sw1 = swayAt(seg.my);
    const sw2 = swayAt(seg.ey);
    addTaperedBranchPath(
      ctx,
      seg.x + sw0,
      seg.y,
      seg.mx + sw1,
      seg.my,
      seg.ex + sw2,
      seg.ey,
      seg.wStart,
      seg.wEnd,
      !(seg.isTrunk && seg.y === tree.baseY),
    );
  }
  ctx.fill("nonzero");
  ctx.restore();

  // 3. Bark highlights (starting outside the trunk edge on primary limbs)
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let segIdx = 0; segIdx < tree.segments.length; segIdx++) {
    const seg = tree.segments[segIdx];
    const sw0 = swayAt(seg.y);
    const sw1 = swayAt(seg.my);
    const sw2 = swayAt(seg.ey);

    if (seg.wStart >= 7) {
      ctx.strokeStyle = pal.barkHighlight;
      ctx.globalAlpha = 0.24 * layer;
      ctx.lineWidth = Math.max(1.2, seg.wStart * 0.12);
      const uStart = seg.isTrunk ? 0 : seg.depth === 1 ? 0.28 : 0.12;
      strokeQuadSubrange(
        ctx,
        seg.x + sw0,
        seg.y,
        seg.mx + sw1,
        seg.my,
        seg.ex + sw2,
        seg.ey,
        uStart,
        -seg.wStart * 0.16,
        -seg.wEnd * 0.12,
        0,
        0,
      );
    }
  }

  // 3b. Subtle, translucent winter snow dusting flowing continuously along upper branch rims.
  //     Each dusted branch keeps a rasterizable >= 1.7px polygon and fades in smoothly via alpha
  //     so 1x displays never show sub-pixel MSAA flicker or broken dashes.
  if (season === "winter" && branchSnow && branchSnow.length > 0) {
    const baseSnowAlpha = isDark ? 0.68 : 0.86;
    ctx.save();
    ctx.fillStyle = pal.snow;
    for (let segIdx = 0; segIdx < tree.segments.length; segIdx++) {
      const seg = tree.segments[segIdx];
      if (seg.isTrunk || seg.depth < 1 || seg.depth > 3) continue;
      const limbSnow = Math.max(0, Math.min(1, branchSnow[segIdx] ?? 0));
      if (limbSnow <= 0.006) continue;
      // Zero-slope smoothstep onset so fresh branches fade in imperceptibly with zero pop
      const smooth = limbSnow * limbSnow * (3 - 2 * limbSnow);
      ctx.beginPath();
      if (
        addBranchSnowDustingPath(
          ctx,
          seg,
          segIdx,
          swayAt(seg.y),
          swayAt(seg.my),
          swayAt(seg.ey),
          smooth,
        )
      ) {
        ctx.globalAlpha = baseSnowAlpha * Math.pow(smooth, 0.72);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 4. Hanging Bur Oak Acorns (autumn only)
  if (season === "autumn") {
    for (const ac of tree.acornAnchors) {
      const sw = swayAt(ac.y);
      const swing = staticOnly ? 0 : Math.sin(t * 1.4 + ac.phase) * 0.08;
      drawBurAcorn(ctx, ac.x + sw, ac.y, ac.size, ac.angle + swing, pal, layer);
      if (ac.pair) {
        drawBurAcorn(
          ctx,
          ac.x + sw + ac.size * 0.9,
          ac.y + 2,
          ac.size * 0.88,
          ac.angle - 0.25 + swing,
          pal,
          layer,
        );
      }
    }
  }

  // 5. Foreground oak leaves (petiole-attached to twig tips, plus occasional dry winter leaves)
  for (let i = 1; i < tree.leafAnchors.length; i += 2) {
    const lf = tree.leafAnchors[i];
    if (season === "winter" && i % 11 !== 1) continue;
    const sw = swayAt(lf.y);
    const flutter = staticOnly ? 0 : Math.sin(t * 1.45 + lf.phase) * 0.06;
    const leafS = lf.size * (season === "spring" ? 0.76 : 0.96);
    ctx.save();
    ctx.translate(lf.x + sw, lf.y);
    ctx.rotate(lf.angle + flutter);
    ctx.translate(0, -1.08 * leafS);
    drawOakLeafShape(
      ctx,
      leafS,
      pal.oakLeaves[lf.colorIdx % pal.oakLeaves.length],
      (season === "winter" ? 0.55 : 0.8) * layer,
      isDark,
      true,
      season === "winter" ? 3 : season === "autumn" ? i % 4 : i % 3,
    );
    ctx.restore();
  }

  ctx.globalAlpha = 1;
}

/**
 * Elliptical Red Aronia leaf pivoting directly from its petiole base at (x, y)
 * and extending outward along `angle` (0 = pointing right along +x, like atan2).
 */
function drawAroniaLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  angle: number,
  color: string,
  stemColor: string,
  alpha: number,
  isDark: boolean,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Short petiole connecting blade cleanly to the woody stem
  const petiole = len * 0.2;
  ctx.globalAlpha = alpha * 0.85;
  ctx.strokeStyle = stemColor;
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(0.8, len * 0.065);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(petiole, 0);
  ctx.stroke();

  // Elliptical pointed Aronia leaf blade extending from petiole to tip
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(petiole, 0);
  ctx.quadraticCurveTo(petiole + len * 0.45, -len * 0.34, petiole + len, 0);
  ctx.quadraticCurveTo(petiole + len * 0.45, len * 0.34, petiole, 0);
  ctx.closePath();
  ctx.fill();

  // Subtle central midrib vein
  ctx.globalAlpha = alpha * 0.32;
  ctx.strokeStyle = isDark ? "#120d0b" : "#fffcf8";
  ctx.lineWidth = Math.max(0.5, len * 0.04);
  ctx.beginPath();
  ctx.moveTo(petiole, 0);
  ctx.lineTo(petiole + len * 0.84, 0);
  ctx.stroke();

  ctx.restore();
}

function drawAroniaFlower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  pal: FloraPalette,
  layerAlpha: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = 0.84 * layerAlpha;
  ctx.fillStyle = pal.aroniaBloom;
  for (let p = 0; p < 5; p++) {
    const a = (p * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(
      Math.cos(a) * r * 0.55,
      Math.sin(a) * r * 0.55,
      r * 0.44,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.fillStyle = pal.aroniaCenter;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAroniaBerryCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  pal: FloraPalette,
  layerAlpha: number,
  snowLevel = 0,
) {
  const offsets: [number, number][] = [
    [0, 0],
    [5.8 * scale, 2.2 * scale],
    [-5.2 * scale, 3.2 * scale],
    [2.1 * scale, 6.8 * scale],
    [-3.1 * scale, -4.2 * scale],
  ];
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = pal.aroniaStem;
  ctx.lineWidth = Math.max(0.8, 0.9 * scale);
  ctx.globalAlpha = 0.6 * layerAlpha;
  for (const [ox, oy] of offsets) {
    ctx.beginPath();
    ctx.moveTo(0, -6 * scale);
    ctx.lineTo(ox, oy);
    ctx.stroke();
  }
  for (const [ox, oy] of offsets) {
    ctx.globalAlpha = 0.84 * layerAlpha;
    ctx.fillStyle = pal.aroniaBerry;
    ctx.beginPath();
    ctx.arc(ox, oy, 3.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.36)";
    ctx.beginPath();
    ctx.arc(ox - 1.0 * scale, oy - 1.1 * scale, 0.95 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Delicate winter snow cap dusting the top of each crimson berry
    if (snowLevel > 0.01) {
      ctx.globalAlpha = Math.min(0.95, 0.88 * layerAlpha * snowLevel);
      ctx.fillStyle = pal.snow;
      ctx.beginPath();
      ctx.arc(
        ox,
        oy - 1.1 * scale,
        (2.1 + 0.85 * snowLevel) * scale,
        Math.PI * 1.08,
        -Math.PI * 0.08,
      );
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Shared Red Aronia anchor & responsive scale (used by rendering, hover hit-testing, and snow catch) */
export function getRedAroniaBounds(w: number, h: number) {
  const isMobile = w < 720;
  const scale = isMobile
    ? Math.max(0.85, w / 460)
    : Math.min(1.45, Math.max(1.05, w / 980));
  const baseX = isMobile ? w * 0.9 : w * 0.89;
  const baseY = h - 50;
  return { baseX, baseY, scale };
}

/** Graceful arching Red Aronia (Aronia arbutifolia) in the lower-right foreground */
export function drawRedAronia(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  season: Season,
  theme: Theme,
  now: number,
  staticOnly: boolean,
  pointerNormX: number,
  snowAccum = 0,
) {
  const pal = FLORA_PALETTES[season][theme];
  const layer = theme === "dark" ? 0.54 : 0.76;
  const t = staticOnly ? 0 : now * 0.001;
  const { baseX, baseY, scale } = getRedAroniaBounds(w, h);
  const sway = staticOnly
    ? 0
    : Math.sin(t * 1.2 + 1.8) * 3 + (pointerNormX - 0.5) * -10;

  const stems: { p: [number, number][]; w: number }[] = [
    {
      p: [
        [0, 0],
        [-26, -48],
        [-76, -80],
        [-134, -66],
      ],
      w: 3.8,
    },
    {
      p: [
        [-6, 0],
        [-18, -66],
        [-54, -122],
        [-104, -130],
      ],
      w: 3.3,
    },
    {
      p: [
        [6, 0],
        [-2, -64],
        [-18, -130],
        [-52, -158],
      ],
      w: 3.0,
    },
    {
      p: [
        [14, 0],
        [12, -56],
        [4, -110],
        [-12, -142],
      ],
      w: 2.6,
    },
    {
      p: [
        [-12, 0],
        [-42, -32],
        [-94, -44],
        [-152, -26],
      ],
      w: 2.8,
    },
  ];

  ctx.save();
  ctx.translate(baseX, baseY);

  for (let i = 0; i < stems.length; i++) {
    const st = stems[i];
    const p0: [number, number] = [st.p[0][0] * scale, st.p[0][1] * scale];
    const p1: [number, number] = [
      st.p[1][0] * scale + sway * 0.25,
      st.p[1][1] * scale,
    ];
    const p2: [number, number] = [
      st.p[2][0] * scale + sway * 0.55,
      st.p[2][1] * scale,
    ];
    const p3: [number, number] = [
      st.p[3][0] * scale + sway * 0.85,
      st.p[3][1] * scale,
    ];

    ctx.strokeStyle = pal.aroniaStem;
    ctx.lineCap = "round";
    ctx.lineWidth = st.w * Math.min(1.2, scale);
    ctx.globalAlpha = 0.78 * layer;
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
    ctx.stroke();

    // Soft, clumpy winter snow cushion resting along the upper arching Aronia stems
    const stemOnset = i * 0.08;
    const stemSnow =
      season === "winter"
        ? Math.max(0, Math.min(1, (snowAccum - stemOnset) / (1 - stemOnset)))
        : 0;
    const smoothStemSnow = stemSnow * (2 - stemSnow);
    if (smoothStemSnow > 0.004) {
      const steps = 12;
      const uStart = 0.28;
      const uEnd = 0.98;
      const stemW = st.w * Math.min(1.2, scale);
      const topPts: [number, number][] = [];
      const botPts: [number, number][] = [];

      for (let sIdx = 0; sIdx <= steps; sIdx++) {
        const f = sIdx / steps;
        const u = uStart + (uEnd - uStart) * f;
        const inv = 1 - u;
        const sx =
          inv ** 3 * p0[0] +
          3 * inv ** 2 * u * p1[0] +
          3 * inv * u ** 2 * p2[0] +
          u ** 3 * p3[0];
        const sy =
          inv ** 3 * p0[1] +
          3 * inv ** 2 * u * p1[1] +
          3 * inv * u ** 2 * p2[1] +
          u ** 3 * p3[1];
        const tx =
          3 * inv ** 2 * (p1[0] - p0[0]) +
          6 * inv * u * (p2[0] - p1[0]) +
          3 * u ** 2 * (p3[0] - p2[0]);
        const ty =
          3 * inv ** 2 * (p1[1] - p0[1]) +
          6 * inv * u * (p2[1] - p1[1]) +
          3 * u ** 2 * (p3[1] - p2[1]);
        const horiz = Math.abs(tx) / (Math.hypot(tx, ty) || 1);
        const angleW = Math.pow(Math.max(0, (horiz - 0.2) / 0.8), 0.75);
        const env = Math.sin(f * Math.PI);
        const clump =
          0.76 +
          0.26 * Math.sin(f * Math.PI * 3.1 + i * 2.1) +
          0.14 * Math.cos(f * Math.PI * 5.2 + i * 3.4);
        const thick =
          (stemW * 1.05 + 2.6) *
          (0.45 + 0.55 * smoothStemSnow) *
          angleW *
          clump *
          (0.32 + env * 0.68);
        const rimY = sy - stemW * (0.42 - smoothStemSnow * 0.22);
        topPts.push([sx, rimY - thick]);
        botPts.push([sx, rimY + 0.6]);
      }

      ctx.fillStyle = pal.snow;
      ctx.globalAlpha = (theme === "dark" ? 0.66 : 0.84) * smoothStemSnow;
      ctx.beginPath();
      ctx.moveTo(topPts[0][0], topPts[0][1]);
      for (let k = 1; k <= steps; k++) ctx.lineTo(topPts[k][0], topPts[k][1]);
      for (let k = steps; k >= 0; k--) ctx.lineTo(botPts[k][0], botPts[k][1]);
      ctx.closePath();
      ctx.fill();
    }

    // Alternate phyllotaxis along the actual Bézier tangent of each arching stem
    const nodes = [0.3, 0.44, 0.58, 0.72, 0.85, 0.97];
    const isDark = theme === "dark";
    for (let k = 0; k < nodes.length; k++) {
      const u = nodes[k];
      const inv = 1 - u;
      const bx =
        inv ** 3 * p0[0] +
        3 * inv ** 2 * u * p1[0] +
        3 * inv * u ** 2 * p2[0] +
        u ** 3 * p3[0];
      const by =
        inv ** 3 * p0[1] +
        3 * inv ** 2 * u * p1[1] +
        3 * inv * u ** 2 * p2[1] +
        u ** 3 * p3[1];

      // Exact cubic Bézier derivative for natural leaf-to-stem attachment angle
      const dtx =
        3 * inv * inv * (p1[0] - p0[0]) +
        6 * inv * u * (p2[0] - p1[0]) +
        3 * u * u * (p3[0] - p2[0]);
      const dty =
        3 * inv * inv * (p1[1] - p0[1]) +
        6 * inv * u * (p2[1] - p1[1]) +
        3 * u * u * (p3[1] - p2[1]);
      const tangent = Math.atan2(dty, dtx);

      if (season !== "winter" && pal.aroniaLeaves.length > 0) {
        const lCol = pal.aroniaLeaves[(i + k) % pal.aroniaLeaves.length];
        const sizeFade = 1.05 - u * 0.28; // slightly smaller fresh leaves near growing tip
        const leafLen = 17.5 * scale * sizeFade;
        const side = (k + i) % 2 === 0 ? -1 : 1;

        if (k === nodes.length - 1) {
          // Graceful terminal leaf extending along the growing tip
          drawAroniaLeaf(
            ctx,
            bx,
            by,
            leafLen * 0.9,
            tangent,
            lCol,
            pal.aroniaStem,
            0.78 * layer,
            isDark,
          );
        } else {
          // Alternate leaf attached directly to the stem node at ~38° off the tangent
          drawAroniaLeaf(
            ctx,
            bx,
            by,
            leafLen,
            tangent + side * 0.66,
            lCol,
            pal.aroniaStem,
            0.8 * layer,
            isDark,
          );
          // Smaller opposite companion leaf slightly offset for lushness on mid-stem nodes
          if (k >= 1 && k <= 3) {
            drawAroniaLeaf(
              ctx,
              bx,
              by,
              leafLen * 0.78,
              tangent - side * 0.78,
              pal.aroniaLeaves[(i + k + 1) % pal.aroniaLeaves.length],
              pal.aroniaStem,
              0.68 * layer,
              isDark,
            );
          }
        }
      }

      if (season === "spring" && k >= 3) {
        drawAroniaFlower(ctx, bx, by - 3 * scale, 5.4 * scale, pal, layer);
        if (k === 4) {
          drawAroniaFlower(
            ctx,
            bx + Math.cos(tangent + 0.8) * 7 * scale,
            by + Math.sin(tangent + 0.8) * 7 * scale,
            4.5 * scale,
            pal,
            layer,
          );
        }
      }

      if (
        (season === "autumn" || season === "winter") &&
        (k === 3 || k === 5)
      ) {
        drawAroniaBerryCluster(
          ctx,
          bx,
          by + 4 * scale,
          scale * 0.9,
          pal,
          layer * 1.15,
          smoothStemSnow,
        );
      }
    }
  }

  ctx.restore();
  ctx.globalAlpha = 1;
}

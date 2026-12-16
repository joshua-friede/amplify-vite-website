import type { Season, Theme } from "../../seasons";
import { FLORA_PALETTES, type FloraPalette } from "../palettes";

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

    // Alternate phyllotaxis along the actual BÃ©zier tangent of each arching stem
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

      // Exact cubic BÃ©zier derivative for natural leaf-to-stem attachment angle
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
          // Alternate leaf attached directly to the stem node at ~38Â° off the tangent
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

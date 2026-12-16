import type { Season, Theme } from "../seasons";

export interface ScenePalette {
  contour: string;
  contourAccent: string;
  horizonBack: string;
  horizonFront: string;
  glowInner: string;
  glowMid: string;
  glowOuter: string;
  particles: string[];
}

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

export const SCENE_PALETTES: Record<Season, Record<Theme, ScenePalette>> = {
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

export const AUTUMN_LITTER_PALETTES: Record<Theme, string[]> = {
  light: ["#9a6338", "#ab7d44", "#8a4d32", "#a26d3a"],
  dark: ["#946338", "#885032", "#9e773e", "#7d4630"],
};

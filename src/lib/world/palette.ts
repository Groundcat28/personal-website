import { SEASON_PALETTES } from "./seasons";

/** Default (spring) palette — seasonal palettes live in seasons.ts. */
export const SPRING = SEASON_PALETTES.spring;

/** Architectural colours shared by all buildings. */
export const ARCH = {
  white: "#f8f5ee",
  cream: "#efe5d2",
  plinth: "#d3cbbd",
  plinthDark: "#bdb4a5",
  wood: "#d9b38c",
  woodDark: "#a77b56",
  woodDeep: "#7f5c42",
  roofRose: "#cf8f80",
  roofTeal: "#86b3a9",
  roofSlate: "#8597ab",
  sage: "#8fb5a3",
  teal: "#7fb6b0",
  peach: "#f0d4c0",
  brick: "#c27c6b",
  metal: "#5f6b78",
  windowGlass: "#a9d0da",
  lantern: "#ffd99a",
  soil: "#8c6c50",
} as const;

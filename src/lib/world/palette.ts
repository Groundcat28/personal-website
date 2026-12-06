/**
 * Colour palette. Phase 1 ships the spring palette; seasonal palettes
 * (Phase 3) will provide the same keys so components stay unchanged.
 */
export const SPRING = {
  sky: "#dcebef",
  fog: "#e3eeee",

  grassA: "#acd18c",
  grassB: "#9cc77f",
  meadow: "#c3dc98",
  forest: "#86b371",
  highland: "#b3cc95",
  sand: "#eadcae",
  riverbed: "#86b9a6",
  pathDirt: "#d8cba6",

  water: "#9ad7db",

  trunk: "#8a6a4f",
  leaves: ["#8cc56a", "#7dbd66", "#9dcd72", "#74b25f"],
  blossom: ["#f6c3d0", "#f2b1c4", "#f9d5de", "#efa9bd"],
  pine: ["#5e9d6b", "#6aa874", "#58936a", "#6fae7a"],
  bush: ["#86c06a", "#7ab863", "#95c872"],
  flowers: ["#f7a9be", "#ffd77a", "#ffffff", "#c9b3ec", "#ff9f8a", "#f4c6e0"],
  rock: ["#c9c4bb", "#b9b4ab", "#d6d1c7"],
  stone: ["#e2dccf", "#d4cdbe", "#cbc3b2", "#dcd5c6"],
} as const;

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

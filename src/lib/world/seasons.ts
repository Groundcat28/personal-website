/**
 * Seasonal palettes. Every season provides the same keys, so the world is
 * built once and only colours / scales / light values are interpolated.
 * No Three.js here — the UI imports the season list too.
 */
export type Season = "spring" | "summer" | "autumn" | "winter";

export const SEASONS: { id: Season; label: string }[] = [
  { id: "spring", label: "Spring" },
  { id: "summer", label: "Summer" },
  { id: "autumn", label: "Autumn" },
  { id: "winter", label: "Winter" },
];

export interface SeasonPalette {
  // atmosphere + light
  sky: string;
  fog: string;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  /** Sun position relative to the world target. */
  sunOffset: [number, number, number];

  // terrain
  grassA: string;
  grassB: string;
  meadow: string;
  forest: string;
  highland: string;
  sand: string;
  riverbed: string;
  riverbedDeep: string;
  pathDirt: string;
  pathMix: number;

  // water (ice in winter)
  water: string;
  waterOpacity: number;
  waterRoughness: number;
  waveAmp: number;

  // vegetation
  trunk: string;
  leaves: string[];
  /** Cherry trees: pink in spring, green in summer, red in autumn. */
  blossom: string[];
  pine: string[];
  bush: string[];
  bushScale: number;
  flowers: string[];
  /** Meadow wildflower scale (0 = gone). */
  flowerAmount: number;
  rock: string[];
  stone: string[];
  reed: string[];
  reedScale: number;
  /** 0 → leafy crowns, 1 → bare branches (deciduous trees). */
  bare: number;
  /** 0 → no snow, 1 → snow on pines, roofs and garden beds. */
  snow: number;

  // shared garden materials
  hedge: string;
  gardenLeaf: string;
  lily: string;
  rose: string;

  /** Particle system weights (0..1). Fireflies only appear at night, pollen only by day. */
  particles: { petals: number; pollen: number; leaves: number; snow: number; fireflies: number };

  /** Night-time atmosphere for this season (blended in by the day/night toggle). */
  night: NightLight;
}

export interface NightLight {
  sky: string;
  fog: string;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  /** Moonlight. */
  moonColor: string;
  moonIntensity: number;
  moonOffset: [number, number, number];
}

const NIGHT: NightLight = {
  sky: "#1a2540",
  fog: "#1e2a45",
  hemiSky: "#40547f",
  hemiGround: "#1f2828",
  hemiIntensity: 0.6,
  ambientColor: "#6474a8",
  ambientIntensity: 0.32,
  moonColor: "#bccbff",
  moonIntensity: 0.6,
  moonOffset: [-16, 26, 12],
};

const spring: SeasonPalette = {
  sky: "#dcebef",
  fog: "#e3eeee",
  hemiSky: "#e4f1ff",
  hemiGround: "#9fbf86",
  hemiIntensity: 1.25,
  ambientColor: "#fff6ea",
  ambientIntensity: 0.18,
  sunColor: "#fff0d9",
  sunIntensity: 2.6,
  sunOffset: [16, 26, 14],

  grassA: "#acd18c",
  grassB: "#9cc77f",
  meadow: "#c3dc98",
  forest: "#86b371",
  highland: "#b3cc95",
  sand: "#eadcae",
  riverbed: "#86b9a6",
  riverbedDeep: "#6fa596",
  pathDirt: "#d8cba6",
  pathMix: 0.45,

  water: "#9ad7db",
  waterOpacity: 0.84,
  waterRoughness: 0.12,
  waveAmp: 1,

  trunk: "#8a6a4f",
  leaves: ["#8cc56a", "#7dbd66", "#9dcd72", "#74b25f"],
  blossom: ["#f6c3d0", "#f2b1c4", "#f9d5de", "#efa9bd"],
  pine: ["#5e9d6b", "#6aa874", "#58936a", "#6fae7a"],
  bush: ["#86c06a", "#7ab863", "#95c872"],
  bushScale: 1,
  flowers: ["#f7a9be", "#ffd77a", "#ffffff", "#c9b3ec", "#ff9f8a", "#f4c6e0"],
  flowerAmount: 1,
  rock: ["#c9c4bb", "#b9b4ab", "#d6d1c7"],
  stone: ["#e2dccf", "#d4cdbe", "#cbc3b2", "#dcd5c6"],
  reed: ["#7fae62", "#8dbb6c"],
  reedScale: 1,
  bare: 0,
  snow: 0,

  hedge: "#7fb866",
  gardenLeaf: "#86bd68",
  lily: "#7fbb72",
  rose: "#f29bb2",

  particles: { petals: 1, pollen: 0, leaves: 0, snow: 0, fireflies: 0.6 },
  night: NIGHT,
};

const summer: SeasonPalette = {
  sky: "#cfe5f3",
  fog: "#d6e9f0",
  hemiSky: "#dbeeff",
  hemiGround: "#8cbd72",
  hemiIntensity: 1.2,
  ambientColor: "#fff8e8",
  ambientIntensity: 0.2,
  sunColor: "#fff1cf",
  sunIntensity: 3.0,
  sunOffset: [12, 32, 12],

  grassA: "#93c96f",
  grassB: "#80bb60",
  meadow: "#a8d176",
  forest: "#6fa85a",
  highland: "#97c072",
  sand: "#ecdcaa",
  riverbed: "#7db3a0",
  riverbedDeep: "#62a08f",
  pathDirt: "#d6c59a",
  pathMix: 0.45,

  water: "#86cfe0",
  waterOpacity: 0.85,
  waterRoughness: 0.1,
  waveAmp: 1,

  trunk: "#82634a",
  leaves: ["#5fa851", "#6db35a", "#4f9a4a", "#78bb5f"],
  blossom: ["#6aae57", "#78b862", "#5fa452", "#84bf66"],
  pine: ["#4f8f5e", "#5a9a66", "#4a875c", "#5f9f69"],
  bush: ["#68ad55", "#5ea34e", "#77b85e"],
  bushScale: 1.1,
  flowers: ["#ffd34d", "#ffffff", "#b9a2ea", "#ff8f7a", "#f7a9be", "#ffe08a"],
  flowerAmount: 1.1,
  rock: ["#c9c4bb", "#b9b4ab", "#d6d1c7"],
  stone: ["#e2dccf", "#d4cdbe", "#cbc3b2", "#dcd5c6"],
  reed: ["#6aa152", "#78ad5c"],
  reedScale: 1.2,
  bare: 0,
  snow: 0,

  hedge: "#64a653",
  gardenLeaf: "#6db35a",
  lily: "#6fb066",
  rose: "#e8607e",

  particles: { petals: 0, pollen: 1, leaves: 0, snow: 0, fireflies: 1 },
  night: { ...NIGHT, hemiGround: "#1c2a24" },
};

const autumn: SeasonPalette = {
  sky: "#efe4d4",
  fog: "#efe3d1",
  hemiSky: "#fbe6cc",
  hemiGround: "#b59a6a",
  hemiIntensity: 1.1,
  ambientColor: "#ffeedd",
  ambientIntensity: 0.2,
  sunColor: "#ffd6a0",
  sunIntensity: 2.7,
  sunOffset: [22, 18, 10],

  grassA: "#c8c58c",
  grassB: "#bab176",
  meadow: "#d7c88e",
  forest: "#a9a068",
  highland: "#cbb98a",
  sand: "#e8d3a4",
  riverbed: "#8fae98",
  riverbedDeep: "#789c88",
  pathDirt: "#cdb48a",
  pathMix: 0.45,

  water: "#8fc6c8",
  waterOpacity: 0.85,
  waterRoughness: 0.12,
  waveAmp: 0.8,

  trunk: "#7a5a43",
  leaves: ["#e48a3c", "#d9652f", "#f0b54a", "#c9502e", "#e9a03f"],
  blossom: ["#d65a3a", "#e07a3a", "#c94a3a", "#e8913f"],
  pine: ["#5b8a5e", "#668f60", "#557f58", "#6a9563"],
  bush: ["#c9773a", "#b8652f", "#d99a45", "#a8a24f"],
  bushScale: 1,
  flowers: ["#f0a03a", "#d9652f", "#f5d27a", "#b9584a"],
  flowerAmount: 0.45,
  rock: ["#c6bfb2", "#b5ad9f", "#d2c9ba"],
  stone: ["#ddd2bd", "#cfc3ab", "#c6b99f", "#d8ccb6"],
  reed: ["#c9ab6a", "#b99a5a"],
  reedScale: 1,
  bare: 0,
  snow: 0,

  hedge: "#9c9a4e",
  gardenLeaf: "#b98a3e",
  lily: "#a8a85a",
  rose: "#a8423e",

  particles: { petals: 0, pollen: 0, leaves: 1, snow: 0, fireflies: 0.3 },
  night: { ...NIGHT, sky: "#1d2440", fog: "#222944", hemiGround: "#2b2720", ambientColor: "#76709e" },
};

const winter: SeasonPalette = {
  sky: "#dfe7ef",
  fog: "#e5ecf2",
  hemiSky: "#e8f0ff",
  hemiGround: "#cbd6e2",
  hemiIntensity: 1.3,
  ambientColor: "#eef4ff",
  ambientIntensity: 0.25,
  sunColor: "#e4edff",
  sunIntensity: 2.0,
  sunOffset: [18, 20, 16],

  grassA: "#eef2f5",
  grassB: "#e3eaef",
  meadow: "#f5f7f9",
  forest: "#e2e9ee",
  highland: "#f3f6f8",
  sand: "#e1e6e7",
  riverbed: "#cfdde3",
  riverbedDeep: "#c3d4dc",
  pathDirt: "#c9c3b8",
  pathMix: 0.65,

  water: "#dcebf1",
  waterOpacity: 0.97,
  waterRoughness: 0.22,
  waveAmp: 0,

  trunk: "#6e5a4b",
  leaves: ["#9fae9a", "#a8b5a2"],
  blossom: ["#9fae9a", "#a8b5a2"],
  pine: ["#3f6f5e", "#47765f", "#3b6a58", "#4a7a63"],
  bush: ["#eef2f4", "#e5ebef", "#f3f6f7"],
  bushScale: 0.92,
  flowers: ["#ffffff"],
  flowerAmount: 0,
  rock: ["#e9eef1", "#dde4e8", "#f0f3f5"],
  stone: ["#cfccc6", "#c4c0b8", "#d8d5cf", "#cac6bf"],
  reed: ["#d8c9a0", "#cbb98c"],
  reedScale: 0.7,
  bare: 1,
  snow: 1,

  hedge: "#e3ebe9",
  gardenLeaf: "#dfe8e6",
  lily: "#dcebf1",
  rose: "#f4f6f7",

  particles: { petals: 0, pollen: 0, leaves: 0, snow: 1, fireflies: 0 },
  // snow reflects moonlight: brighter, bluer nights
  night: { ...NIGHT, sky: "#22304d", fog: "#283653", hemiGround: "#5a6a8a", hemiIntensity: 0.75, moonIntensity: 0.8 },
};

export const SEASON_PALETTES: Record<Season, SeasonPalette> = { spring, summer, autumn, winter };

/** Pick an entry from a palette list using a stable per-object seed in [0, 1). */
export const pickBySeed = <T,>(list: readonly T[], seed: number) =>
  list[Math.floor(seed * list.length) % list.length];

/**
 * Terrain height + masks. Pure functions so that every object in the world
 * (trees, stones, buildings) can sit exactly on the generated ground.
 */
import { BRIDGE, GARDEN, LAKE, LOCATIONS, PATHS, PLAZA, RIVER } from "./layout";
import {
  catmullRom,
  distToPolyline,
  fbm,
  lerp,
  smoothstep,
  valueNoise,
  type Vec2,
} from "./noise";

export const WATER_LEVEL = -0.22;
export const TERRAIN_SIZE = 170;

/** Gentle undulation everywhere (always above water level). */
function gentle(x: number, z: number) {
  return (
    0.26 +
    (fbm(x * 0.07, z * 0.07, 3, 11) - 0.5) * 0.55 +
    (valueNoise(x * 0.42, z * 0.42, 5) - 0.5) * 0.1
  );
}

/**
 * Rolling hills are composed from soft Gaussian mounds: [x, z, radius, height].
 * Two layers behind the village plus low shoulders at the sides. They are kept
 * low enough that a band of hazy sky remains visible above the far ridge.
 */
const MOUNDS: [number, number, number, number][] = [
  // near ridge
  [-34, -27, 10, 4.2],
  [-10, -31, 9, 3.6],
  [6, -29, 10, 4.4],
  [22, -27, 10, 4.0],
  [38, -21, 11, 4.6],
  // far ridge (softened by fog)
  [-28, -44, 13, 5.4],
  [-2, -47, 14, 6.0],
  [24, -43, 13, 5.6],
  [50, -36, 13, 5.2],
  [-52, -36, 12, 5.0],
  // side shoulders
  [-40, -8, 10, 3.2],
  [-44, 10, 10, 2.4],
  [36, -6, 9, 3.0],
  [40, 12, 9, 2.2],
];

function mounds(x: number, z: number) {
  let h = 0;
  for (const [mx, mz, r, mh] of MOUNDS) {
    const d2 = ((x - mx) ** 2 + (z - mz) ** 2) / (r * r);
    if (d2 < 9) h += mh * Math.exp(-d2);
  }
  return h;
}

/** 0 in the valley → 1 on the hills (used for colour, trees, river banks). */
export function hillMask(x: number, z: number) {
  return smoothstep(0.6, 3.2, mounds(x, z));
}

function hills(x: number, z: number) {
  const m = mounds(x, z);
  // a touch of noise so slopes facet nicely in low-poly
  return m * (0.88 + fbm(x * 0.09, z * 0.09, 2, 3) * 0.24);
}

export function lakeMask(x: number, z: number) {
  const dx = x - LAKE.center[0];
  const dz = z - LAKE.center[1];
  const c = Math.cos(LAKE.rotation);
  const s = Math.sin(LAKE.rotation);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  let d = Math.hypot(lx / LAKE.radius[0], lz / LAKE.radius[1]);
  d *= 1 + (valueNoise(x * 0.55, z * 0.55, 21) - 0.5) * 0.2;
  return 1 - smoothstep(0.72, 1.12, d);
}

export function riverMask(x: number, z: number) {
  const d = distToPolyline(x, z, RIVER);
  if (d > 8) return 0;
  const hm = hillMask(x, z);
  const half = 0.55 + (valueNoise(x * 0.3, z * 0.3, 31) - 0.5) * 0.25;
  const bank = 1.0 + hm * 3.2;
  return 1 - smoothstep(half, half + bank, d);
}

/** Flattened building pads (target height sampled once at module load). */
interface Pad {
  x: number;
  z: number;
  r: number;
  h: number;
}
const PADS: Pad[] = [
  ...LOCATIONS.map((l) => ({ x: l.position[0], z: l.position[1], r: l.padRadius, h: 0 })),
  { x: PLAZA.center[0], z: PLAZA.center[1], r: PLAZA.radius + 0.6, h: 0 },
  { x: GARDEN.center[0], z: GARDEN.center[1], r: 3.6, h: 0 },
].map((p) => ({ ...p, h: gentle(p.x, p.z) }));

export function terrainHeight(x: number, z: number): number {
  let h = gentle(x, z);
  h += hills(x, z);

  for (const p of PADS) {
    const d = Math.hypot(x - p.x, z - p.z);
    if (d < p.r + 2.4) h = lerp(h, p.h, 1 - smoothstep(p.r, p.r + 2.4, d));
  }

  const lm = lakeMask(x, z);
  if (lm > 0) h = lerp(h, -0.95, lm);
  const rm = riverMask(x, z);
  if (rm > 0) h = lerp(h, -0.8, rm);
  return h;
}

/* ------------------------------------------------------------------ */
/* Paths                                                               */
/* ------------------------------------------------------------------ */

export interface PathPolyline {
  points: Vec2[];
  min: Vec2;
  max: Vec2;
}

export const PATH_POLYLINES: PathPolyline[] = PATHS.map((ctrl) => {
  const points = catmullRom(ctrl, 10);
  const xs = points.map((p) => p[0]);
  const zs = points.map((p) => p[1]);
  return {
    points,
    min: [Math.min(...xs), Math.min(...zs)],
    max: [Math.max(...xs), Math.max(...zs)],
  };
});

/** Distance to the nearest path centre-line (cheap bbox rejection). */
export function distToPaths(x: number, z: number, maxDist = 3): number {
  let best = Infinity;
  for (const p of PATH_POLYLINES) {
    if (
      x < p.min[0] - maxDist ||
      x > p.max[0] + maxDist ||
      z < p.min[1] - maxDist ||
      z > p.max[1] + maxDist
    )
      continue;
    const d = distToPolyline(x, z, p.points);
    if (d < best) best = d;
  }
  const plaza = Math.hypot(x - PLAZA.center[0], z - PLAZA.center[1]) - PLAZA.radius;
  return Math.min(best, Math.max(plaza, 0));
}

/* ------------------------------------------------------------------ */
/* Placement helpers                                                   */
/* ------------------------------------------------------------------ */

export function isWater(x: number, z: number, margin = 0) {
  if (margin === 0) return terrainHeight(x, z) < WATER_LEVEL + 0.05;
  return lakeMask(x, z) > 0.02 || riverMask(x, z) > 0.02 ||
    terrainHeight(x, z) < WATER_LEVEL + 0.05 + margin * 0.1;
}

/** True if (x, z) is reserved for buildings, paths, water, garden, etc. */
export function isReserved(x: number, z: number, margin = 0.6): boolean {
  if (isWater(x, z, margin)) return true;
  for (const l of LOCATIONS) {
    if (Math.hypot(x - l.position[0], z - l.position[1]) < l.padRadius - 0.4 + margin)
      return true;
  }
  if (distToPaths(x, z) < 0.9 + margin) return true;
  if (
    Math.abs(x - GARDEN.center[0]) < GARDEN.halfSize[0] + margin &&
    Math.abs(z - GARDEN.center[1]) < GARDEN.halfSize[1] + margin
  )
    return true;
  if (Math.hypot(x - BRIDGE.center[0], z - BRIDGE.center[1]) < BRIDGE.length / 2 + margin)
    return true;
  return false;
}

/**
 * Deterministic placement of vegetation and rocks.
 * Hand-picked "feature" trees frame the locations; the rest is procedural,
 * denser on the hills, and always clear of paths, water and buildings.
 */
import { LAKE } from "@/lib/world/layout";
import { mulberry32, smoothstep, valueNoise } from "@/lib/world/noise";
import { SPRING } from "@/lib/world/palette";
import {
  hillMask,
  isReserved,
  lakeMask,
  riverMask,
  terrainHeight,
  WATER_LEVEL,
} from "@/lib/world/terrain";
import type { InstanceItem } from "../core/Instanced";

export type TreeKind = "round" | "blossom" | "pine";

export interface Scatter {
  trunks: InstanceItem[];
  crowns: Record<TreeKind, InstanceItem[]>;
  bushes: InstanceItem[];
  rocks: InstanceItem[];
  flowers: InstanceItem[];
  reeds: InstanceItem[];
}

const pick = <T,>(arr: readonly T[], r: number) => arr[Math.floor(r * arr.length) % arr.length];

/** Hand-placed trees that compose the scene (skipped if they'd collide). */
const FEATURE_TREES: [TreeKind, number, number, number][] = [
  ["blossom", 3.4, -1.0, 1.15],
  ["blossom", -3.0, -3.8, 1.1],
  ["blossom", -2.6, 6.0, 0.95],
  ["blossom", 5.6, 2.6, 1.0],
  ["blossom", 6.2, 9.6, 1.1],
  ["blossom", -11.8, 5.4, 1.05],
  ["blossom", -16.2, 0.2, 1.1],
  ["round", -9.4, -10.8, 1.2],
  ["round", -3.6, -10.4, 1.15],
  ["pine", -4.2, -12.6, 1.3],
  ["round", 12.0, -8.4, 1.25],
  ["pine", 11.6, -3.2, 1.2],
  ["round", 6.0, -9.8, 1.1],
  ["blossom", 4.8, -13.2, 1.15],
  ["round", -1.6, -14.0, 1.2],
  ["pine", 13.4, 1.0, 1.25],
  ["round", 14.2, 7.6, 1.15],
  ["blossom", -15.2, 5.6, 1.0],
  ["round", -12.0, -6.4, 1.1],
];

export function buildScatter(palette = SPRING): Scatter {
  const rand = mulberry32(7);
  const out: Scatter = {
    trunks: [],
    crowns: { round: [], blossom: [], pine: [] },
    bushes: [],
    rocks: [],
    flowers: [],
    reeds: [],
  };

  const addTree = (kind: TreeKind, x: number, z: number, s: number) => {
    const y = terrainHeight(x, z) - 0.05;
    const rot: [number, number, number] = [0, rand() * Math.PI * 2, 0];
    const squash = 0.9 + rand() * 0.2;
    const scale: [number, number, number] = [s, s * squash, s];
    out.trunks.push({ position: [x, y, z], rotation: rot, scale, color: palette.trunk });
    const colors =
      kind === "round" ? palette.leaves : kind === "blossom" ? palette.blossom : palette.pine;
    out.crowns[kind].push({ position: [x, y, z], rotation: rot, scale, color: pick(colors, rand()) });
  };

  for (const [kind, x, z, s] of FEATURE_TREES) {
    if (!isReserved(x, z, 0.3)) addTree(kind, x, z, s);
  }

  // procedural trees + bushes + rocks on a jittered grid
  const STEP = 1.7;
  for (let gz = -64; gz < 24; gz += STEP) {
    for (let gx = -60; gx < 60; gx += STEP) {
      const x = gx + (rand() - 0.5) * STEP * 0.9;
      const z = gz + (rand() - 0.5) * STEP * 0.9;
      const hm = hillMask(x, z);
      const r = rand();
      const front = z > 10.5 && Math.abs(x + 1) < 17; // keep the foreground open
      const nearCenter = Math.hypot(x + 1.5, z + 1) < 6;

      const treeChance = hm > 0.1
        ? 0.03 + 0.55 * smoothstep(0.1, 0.55, hm) * smoothstep(0.52, 0.8, valueNoise(x * 0.075, z * 0.075, 5))
        : nearCenter ? 0 : 0.07;

      if (!front && r < treeChance) {
        if (isReserved(x, z, 0.9)) continue;
        const k = rand();
        const kind: TreeKind =
          hm > 0.3
            ? k < 0.58 ? "pine" : k < 0.97 ? "round" : "blossom"
            : k < 0.42 ? "round" : k < 0.82 ? "blossom" : "pine";
        const s = hm > 0.3 ? 1.1 + rand() * 0.7 : 0.85 + rand() * 0.4;
        addTree(kind, x, z, s);
        continue;
      }

      if (hm < 0.6 && r < treeChance + 0.08) {
        if (isReserved(x, z, 0.35)) continue;
        const y = terrainHeight(x, z);
        out.bushes.push({
          position: [x, y - 0.05, z],
          rotation: [0, rand() * Math.PI, 0],
          scale: 0.7 + rand() * 0.6,
          color: pick(palette.bush, rand()),
        });
        continue;
      }

      const rockChance = hm > 0.2 ? 0.04 : 0.015;
      if (r > 1 - rockChance) {
        if (isReserved(x, z, 0.3)) continue;
        const y = terrainHeight(x, z);
        const s = hm > 0.2 ? 0.8 + rand() * 1.4 : 0.4 + rand() * 0.6;
        out.rocks.push({
          position: [x, y - 0.08 * s, z],
          rotation: [rand() * 0.3, rand() * Math.PI * 2, rand() * 0.3],
          scale: s,
          color: pick(palette.rock, rand()),
        });
      }
    }
  }

  // shoreline rocks + reeds around the lake and the lower river
  for (let i = 0; i < 260; i++) {
    const a = rand() * Math.PI * 2;
    const rr = 0.95 + rand() * 0.25;
    const c = Math.cos(LAKE.rotation);
    const s = Math.sin(LAKE.rotation);
    const lx = Math.cos(a) * LAKE.radius[0] * rr;
    const lz = Math.sin(a) * LAKE.radius[1] * rr;
    const x = LAKE.center[0] + lx * c + lz * s;
    const z = LAKE.center[1] - lx * s + lz * c;
    const y = terrainHeight(x, z);
    if (y < WATER_LEVEL - 0.25 || y > 0.15) continue;
    if (isReserved(x, z, -0.2) && lakeMask(x, z) < 0.02) continue;
    if (rand() < 0.22) {
      out.rocks.push({
        position: [x, y - 0.05, z],
        rotation: [0, rand() * Math.PI * 2, 0],
        scale: 0.35 + rand() * 0.4,
        color: pick(palette.rock, rand()),
      });
    } else if (rand() < 0.5 && Math.sin(a * 3) > -0.2) {
      out.reeds.push({
        position: [x, Math.max(y, WATER_LEVEL) - 0.05, z],
        rotation: [0, rand() * Math.PI, 0],
        scale: 0.8 + rand() * 0.6,
        color: rand() < 0.5 ? "#7fae62" : "#8dbb6c",
      });
    }
  }
  for (let i = 0; i < 160; i++) {
    const x = -22 + rand() * 16;
    const z = -20 + rand() * 24;
    const m = riverMask(x, z);
    if (m < 0.25 || m > 0.6) continue;
    const y = terrainHeight(x, z);
    if (Math.hypot(x + 10.3, z) < 2.6) continue; // bridge
    out.reeds.push({
      position: [x, Math.max(y, WATER_LEVEL) - 0.05, z],
      rotation: [0, rand() * Math.PI, 0],
      scale: 0.7 + rand() * 0.5,
      color: "#86b567",
    });
  }

  // meadow wildflowers in drifts
  for (let i = 0; i < 2600; i++) {
    const x = -24 + rand() * 46;
    const z = -18 + rand() * 34;
    const drift = valueNoise(x * 0.25, z * 0.25, 99);
    if (drift < 0.64 || hillMask(x, z) > 0.4) continue;
    if (isReserved(x, z, 0.15)) continue;
    out.flowers.push({
      position: [x, terrainHeight(x, z) + 0.06, z],
      rotation: [0, rand() * Math.PI, 0],
      scale: 0.8 + rand() * 0.6,
      color: pick(palette.flowers, drift * 7 + rand() * 0.6),
    });
  }

  return out;
}

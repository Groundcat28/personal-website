import { useMemo } from "react";
import * as THREE from "three";
import { hash2, lerp, smoothstep, valueNoise } from "@/lib/world/noise";
import { SPRING } from "@/lib/world/palette";
import {
  distToPaths,
  hillMask,
  lakeMask,
  riverMask,
  TERRAIN_SIZE,
  terrainHeight,
  WATER_LEVEL,
} from "@/lib/world/terrain";
import { mat } from "../core/materials";

const SEGMENTS = 190;
/** Grid density bias: < 1 packs vertices toward the centre. */
const CENTER_DENSITY = 0.42;

/** Map a uniform grid coordinate u ∈ [-1, 1] to world space, denser at the centre. */
const warp = (u: number) => (TERRAIN_SIZE / 2) * u * (CENTER_DENSITY + (1 - CENTER_DENSITY) * u * u);

function buildTerrain(palette = SPRING) {
  const n = SEGMENTS + 1;
  const positions = new Float32Array(n * n * 3);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      // jitter in grid space (not on the outer border) for organic facets
      const edge = i === 0 || j === 0 || i === n - 1 || j === n - 1;
      const ju = edge ? 0 : (hash2(i, j, 7) - 0.5) * 0.55;
      const jv = edge ? 0 : (hash2(i, j, 8) - 0.5) * 0.55;
      const u = ((i + ju) / SEGMENTS) * 2 - 1;
      const v = ((j + jv) / SEGMENTS) * 2 - 1;
      const x = warp(u);
      const z = warp(v);
      const k = (j * n + i) * 3;
      positions[k] = x;
      positions[k + 1] = terrainHeight(x, z);
      positions[k + 2] = z;
    }
  }
  const index: number[] = [];
  for (let j = 0; j < SEGMENTS; j++) {
    for (let i = 0; i < SEGMENTS; i++) {
      const a = j * n + i;
      const b = a + 1;
      const c = a + n;
      const d = c + 1;
      // alternate the diagonal for a less regular triangle pattern
      if ((i + j) % 2 === 0) index.push(a, c, b, b, c, d);
      else index.push(a, c, d, a, d, b);
    }
  }
  let geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setIndex(index);
  geo = geo.toNonIndexed() as THREE.BufferGeometry;

  // per-face colours
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const tmp = new THREE.Color();
  const C = {
    grassA: new THREE.Color(palette.grassA),
    grassB: new THREE.Color(palette.grassB),
    meadow: new THREE.Color(palette.meadow),
    forest: new THREE.Color(palette.forest),
    highland: new THREE.Color(palette.highland),
    sand: new THREE.Color(palette.sand),
    bed: new THREE.Color(palette.riverbed),
    path: new THREE.Color(palette.pathDirt),
  };

  for (let f = 0; f < pos.count; f += 3) {
    const x = (pos.getX(f) + pos.getX(f + 1) + pos.getX(f + 2)) / 3;
    const y = (pos.getY(f) + pos.getY(f + 1) + pos.getY(f + 2)) / 3;
    const z = (pos.getZ(f) + pos.getZ(f + 1) + pos.getZ(f + 2)) / 3;

    const hm = hillMask(x, z);
    const patch = valueNoise(x * 0.12, z * 0.12, 77);
    c.copy(C.grassA).lerp(C.grassB, smoothstep(0.35, 0.75, patch));
    c.lerp(C.meadow, smoothstep(0.62, 0.9, valueNoise(x * 0.2 + 9, z * 0.2, 78)) * 0.7);
    c.lerp(C.forest, hm * 0.8);
    c.lerp(C.highland, smoothstep(6, 12, y) * 0.7);

    const water = Math.max(lakeMask(x, z), riverMask(x, z));
    if (y < WATER_LEVEL - 0.05) {
      c.copy(C.bed).lerp(tmp.set("#6fa596"), smoothstep(-0.3, -0.9, y));
    } else if (water > 0.08 && y < 0.18) {
      c.lerp(C.sand, 0.85);
    }

    if (hm < 0.5) {
      const pd = distToPaths(x, z, 1.4);
      if (pd < 1.25) c.lerp(C.path, (1 - pd / 1.25) * 0.45);
    }

    // subtle per-face variation for the faceted look
    const shade = 1 + (hash2(Math.round(x * 50), Math.round(z * 50), 3) - 0.5) * 0.07;
    c.multiplyScalar(lerp(shade, 1, 0.2));

    for (let k = 0; k < 3; k++) {
      colors[(f + k) * 3] = c.r;
      colors[(f + k) * 3 + 1] = c.g;
      colors[(f + k) * 3 + 2] = c.b;
    }
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export function Terrain() {
  const geometry = useMemo(() => buildTerrain(), []);
  return (
    <mesh
      geometry={geometry}
      material={mat("#ffffff", { vertexColors: true, roughness: 0.95 })}
      receiveShadow
    />
  );
}

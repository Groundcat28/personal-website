import { useMemo, useRef } from "react";
import * as THREE from "three";
import { hash2, lerp, smoothstep, valueNoise } from "@/lib/world/noise";
import { SEASON_PALETTES, SEASONS, type Season, type SeasonPalette } from "@/lib/world/seasons";
import {
  distToPaths,
  hillMask,
  lakeMask,
  riverMask,
  TERRAIN_SIZE,
  terrainHeight,
  WATER_LEVEL,
} from "@/lib/world/terrain";
import { seasonLive, useSeasonBlend } from "../seasons/director";

const SEGMENTS = 190;
/** Grid density bias: < 1 packs vertices toward the centre. */
const CENTER_DENSITY = 0.42;

/** Map a uniform grid coordinate u ∈ [-1, 1] to world space, denser at the centre. */
const warp = (u: number) => (TERRAIN_SIZE / 2) * u * (CENTER_DENSITY + (1 - CENTER_DENSITY) * u * u);

/** Per-face data computed once; colours for any season are derived from it. */
interface FaceData {
  count: number;
  y: Float32Array;
  hill: Float32Array;
  patch: Float32Array;
  meadow: Float32Array;
  water: Float32Array;
  path: Float32Array;
  shade: Float32Array;
}

function buildGeometry() {
  const n = SEGMENTS + 1;
  const positions = new Float32Array(n * n * 3);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      // jitter in grid space (not on the outer border) for organic facets
      const edge = i === 0 || j === 0 || i === n - 1 || j === n - 1;
      const ju = edge ? 0 : (hash2(i, j, 7) - 0.5) * 0.55;
      const jv = edge ? 0 : (hash2(i, j, 8) - 0.5) * 0.55;
      const x = warp(((i + ju) / SEGMENTS) * 2 - 1);
      const z = warp(((j + jv) / SEGMENTS) * 2 - 1);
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
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const faces = pos.count / 3;
  const data: FaceData = {
    count: faces,
    y: new Float32Array(faces),
    hill: new Float32Array(faces),
    patch: new Float32Array(faces),
    meadow: new Float32Array(faces),
    water: new Float32Array(faces),
    path: new Float32Array(faces),
    shade: new Float32Array(faces),
  };
  for (let f = 0; f < faces; f++) {
    const v = f * 3;
    const x = (pos.getX(v) + pos.getX(v + 1) + pos.getX(v + 2)) / 3;
    const y = (pos.getY(v) + pos.getY(v + 1) + pos.getY(v + 2)) / 3;
    const z = (pos.getZ(v) + pos.getZ(v + 1) + pos.getZ(v + 2)) / 3;
    const hm = hillMask(x, z);
    data.y[f] = y;
    data.hill[f] = hm;
    data.patch[f] = valueNoise(x * 0.12, z * 0.12, 77);
    data.meadow[f] = valueNoise(x * 0.2 + 9, z * 0.2, 78);
    data.water[f] = Math.max(lakeMask(x, z), riverMask(x, z));
    data.path[f] = hm < 0.5 ? distToPaths(x, z, 1.4) : 99;
    data.shade[f] = lerp(1 + (hash2(Math.round(x * 50), Math.round(z * 50), 3) - 0.5) * 0.07, 1, 0.2);
  }
  return { geometry: geo, data };
}

function colorize(d: FaceData, p: SeasonPalette): Float32Array {
  const out = new Float32Array(d.count * 9);
  const C = {
    grassA: new THREE.Color(p.grassA),
    grassB: new THREE.Color(p.grassB),
    meadow: new THREE.Color(p.meadow),
    forest: new THREE.Color(p.forest),
    highland: new THREE.Color(p.highland),
    sand: new THREE.Color(p.sand),
    bed: new THREE.Color(p.riverbed),
    bedDeep: new THREE.Color(p.riverbedDeep),
    path: new THREE.Color(p.pathDirt),
  };
  const c = new THREE.Color();
  for (let f = 0; f < d.count; f++) {
    const y = d.y[f];
    c.copy(C.grassA).lerp(C.grassB, smoothstep(0.35, 0.75, d.patch[f]));
    c.lerp(C.meadow, smoothstep(0.62, 0.9, d.meadow[f]) * 0.7);
    c.lerp(C.forest, d.hill[f] * 0.8);
    c.lerp(C.highland, smoothstep(6, 12, y) * 0.7);
    if (y < WATER_LEVEL - 0.05) {
      c.copy(C.bed).lerp(C.bedDeep, smoothstep(-0.3, -0.9, y));
    } else if (d.water[f] > 0.08 && y < 0.18) {
      c.lerp(C.sand, 0.85);
    }
    if (d.path[f] < 1.25) c.lerp(C.path, (1 - d.path[f] / 1.25) * p.pathMix);
    c.multiplyScalar(d.shade[f]);
    for (let k = 0; k < 3; k++) {
      const i = (f * 3 + k) * 3;
      out[i] = c.r;
      out[i + 1] = c.g;
      out[i + 2] = c.b;
    }
  }
  return out;
}

/**
 * Terrain material: blends between two per-vertex colour sets on the GPU,
 * so a season change costs one buffer upload, not a per-frame CPU loop.
 */
function makeMaterial() {
  const uniforms = { uSeasonMix: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uSeasonMix = uniforms.uSeasonMix;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 colorB;\nuniform float uSeasonMix;")
      .replace("#include <color_vertex>", "#include <color_vertex>\nvColor.xyz = mix(color.xyz, colorB, uSeasonMix);");
  };
  m.customProgramCacheKey = () => "terrain-season-blend";
  return { material: m, uniforms };
}

export function Terrain() {
  const { geometry, colors, material, uniforms } = useMemo(() => {
    const { geometry, data } = buildGeometry();
    const colors = Object.fromEntries(
      SEASONS.map((s) => [s.id, colorize(data, SEASON_PALETTES[s.id])]),
    ) as Record<Season, Float32Array>;
    const initial = colors[seasonLive.target];
    geometry.setAttribute("color", new THREE.BufferAttribute(initial.slice(), 3));
    geometry.setAttribute("colorB", new THREE.BufferAttribute(initial.slice(), 3));
    return { geometry, colors, ...makeMaterial() };
  }, []);

  const bSeason = useRef<Season | null>(null);
  useSeasonBlend<Season>(
    // capture: bake whatever is on screen into attribute A
    () => {
      const a = geometry.attributes.color as THREE.BufferAttribute;
      const b = geometry.attributes.colorB as THREE.BufferAttribute;
      const t = uniforms.uSeasonMix.value;
      const A = a.array as Float32Array;
      const B = b.array as Float32Array;
      if (t >= 1) A.set(B);
      else if (t > 0) for (let i = 0; i < A.length; i++) A[i] += (B[i] - A[i]) * t;
      a.needsUpdate = true;
      return bSeason.current ?? seasonLive.target;
    },
    (_p, season) => season,
    (_from, to, t) => {
      const b = geometry.attributes.colorB as THREE.BufferAttribute;
      if (bSeason.current !== to) {
        (b.array as Float32Array).set(colors[to]);
        bSeason.current = to;
        b.needsUpdate = true;
      }
      uniforms.uSeasonMix.value = t;
    },
  );

  return <mesh geometry={geometry} material={material} receiveShadow />;
}

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SEASON_PALETTES, SEASONS, type Season, type SeasonPalette } from "@/lib/world/seasons";
import { seasonLive, useSeasonBlend } from "./director";

export interface SeasonalItem {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  /** Stable random in [0, 1) used to pick colours from palette lists. */
  seed: number;
}

/** How one instance looks in a given season. */
export type SeasonLook<T extends SeasonalItem> = (
  palette: SeasonPalette,
  item: T,
  season: Season,
) => { color: string; scale?: number };

const _m = new THREE.Matrix4();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

/**
 * Instanced mesh whose per-instance colour and scale follow the season.
 * All four seasonal looks are precomputed; transitions just lerp arrays.
 */
export function SeasonalInstanced<T extends SeasonalItem>({
  geometry,
  material,
  items,
  look,
  castShadow = true,
  receiveShadow = true,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  items: T[];
  look: SeasonLook<T>;
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = items.length;

  const pre = useMemo(() => {
    const base = items.map((it) => {
      _e.set(...(it.rotation ?? [0, 0, 0]));
      const s = it.scale ?? 1;
      return {
        p: new THREE.Vector3(...it.position),
        q: new THREE.Quaternion().setFromEuler(_e),
        s: typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s),
      };
    });
    const looks = {} as Record<Season, { colors: Float32Array; scales: Float32Array }>;
    let scalesVary = false;
    for (const { id } of SEASONS) {
      const colors = new Float32Array(n * 3);
      const scales = new Float32Array(n);
      items.forEach((it, i) => {
        const l = look(SEASON_PALETTES[id], it, id);
        _c.set(l.color);
        colors[i * 3] = _c.r;
        colors[i * 3 + 1] = _c.g;
        colors[i * 3 + 2] = _c.b;
        scales[i] = l.scale ?? 1;
        if (scales[i] !== 1) scalesVary = true;
      });
      looks[id] = { colors, scales };
    }
    const start = looks[seasonLive.target];
    return { base, looks, scalesVary, colors: start.colors.slice(), scales: start.scales.slice() };
    // items/look are created once per mount by callers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const write = (colors: Float32Array, scales: Float32Array, matrices: boolean) => {
    const mesh = ref.current;
    if (!mesh) return;
    for (let i = 0; i < n; i++) {
      if (matrices) {
        const b = pre.base[i];
        const k = Math.max(scales[i], 0.0001);
        _s.copy(b.s).multiplyScalar(k);
        _m.compose(scales[i] <= 0.001 ? _p.set(b.p.x, -50, b.p.z) : b.p, b.q, _s);
        mesh.setMatrixAt(i, _m);
      }
      mesh.setColorAt(i, _c.setRGB(colors[i * 3], colors[i * 3 + 1], colors[i * 3 + 2]));
    }
    if (matrices) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };

  // initial matrices
  useLayoutEffect(() => {
    write(pre.colors, pre.scales, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pre]);

  useSeasonBlend(
    () => ({ colors: pre.colors.slice(), scales: pre.scales.slice() }),
    (_p, season) => pre.looks[season],
    (a, b, t) => {
      for (let i = 0; i < n * 3; i++) pre.colors[i] = a.colors[i] + (b.colors[i] - a.colors[i]) * t;
      let scaleChanged = false;
      for (let i = 0; i < n; i++) {
        const s = a.scales[i] + (b.scales[i] - a.scales[i]) * t;
        if (s !== pre.scales[i]) scaleChanged = true;
        pre.scales[i] = s;
      }
      write(pre.colors, pre.scales, pre.scalesVary && scaleChanged);
    },
  );

  if (n === 0) return null;
  return (
    <instancedMesh
      key={n}
      ref={ref}
      args={[geometry, material, n]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
}

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hash2 } from "@/lib/world/noise";

const cache = new Map<string, THREE.BufferGeometry>();
function cached<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
  let g = cache.get(key) as T | undefined;
  if (!g) {
    g = make();
    cache.set(key, g);
  }
  return g;
}

export const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);

export const cylinderGeo = (rt: number, rb: number, h: number, seg = 8, open = false) =>
  cached(`cyl:${rt}:${rb}:${h}:${seg}:${open}`, () =>
    new THREE.CylinderGeometry(rt, rb, h, seg, 1, open),
  );

export const coneGeo = (r: number, h: number, seg = 8) =>
  cached(`cone:${r}:${h}:${seg}`, () => new THREE.ConeGeometry(r, h, seg));

export const sphereGeo = (
  r: number,
  ws = 8,
  hs = 6,
  thetaStart = 0,
  thetaLength = Math.PI,
) =>
  cached(`sph:${r}:${ws}:${hs}:${thetaStart}:${thetaLength}`, () =>
    new THREE.SphereGeometry(r, ws, hs, 0, Math.PI * 2, thetaStart, thetaLength),
  );

export const torusGeo = (r: number, tube: number, rs = 6, ts = 12, arc = Math.PI * 2) =>
  cached(`torus:${r}:${tube}:${rs}:${ts}:${arc}`, () =>
    new THREE.TorusGeometry(r, tube, rs, ts, arc),
  );

/**
 * Triangular prism (gable shape): base `w` wide on the x axis at y=0,
 * apex at height `h`, extruded `len` along z (centred).
 */
export const prismGeo = (w: number, h: number, len: number) =>
  cached(`prism:${w}:${h}:${len}`, () => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(0, h);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
    g.translate(0, 0, -len / 2);
    return g;
  });

/**
 * Displace vertices by a position-keyed hash so coincident vertices move
 * together (keeps faces closed) — gives organic low-poly silhouettes.
 */
export function jitter(geo: THREE.BufferGeometry, amount: number, seed = 1) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const kx = Math.round(x * 1000);
    const ky = Math.round(y * 1000);
    const kz = Math.round(z * 1000);
    const h1 = hash2(kx + ky * 7, kz, seed) - 0.5;
    const h2 = hash2(ky + kz * 3, kx, seed + 1) - 0.5;
    const h3 = hash2(kz + kx * 5, ky, seed + 2) - 0.5;
    pos.setXYZ(i, x + h1 * amount, y + h2 * amount, z + h3 * amount);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

type Part = { geo: THREE.BufferGeometry; at?: [number, number, number]; scale?: [number, number, number] };

/** Merge several geometries (converted to non-indexed) into one. */
export function mergeParts(parts: Part[]): THREE.BufferGeometry {
  const geos = parts.map(({ geo, at = [0, 0, 0], scale = [1, 1, 1] }) => {
    let g = geo.clone();
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute("uv");
    g.scale(...scale);
    g.translate(...at);
    return g;
  });
  const merged = mergeGeometries(geos, false)!;
  merged.computeVertexNormals();
  return merged;
}

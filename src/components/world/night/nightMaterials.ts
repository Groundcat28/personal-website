import * as THREE from "three";
import { glass, lanternGlow } from "../core/materials";

/**
 * Materials that light up at night. Shared and cached, so a single update
 * per frame (only while the day/night value changes) restyles every window,
 * lantern and light pool in the world.
 */

const glowGlassCache = new Map<string, THREE.MeshStandardMaterial>();

/** Window glass: cool and reflective by day, warm interior glow by night. */
export function glowGlass(color = "#a9d0da", roughness = 0.15) {
  const key = `${color}:${roughness}`;
  let m = glowGlassCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness: 0.15,
      flatShading: true,
      emissive: "#ffc56e",
      emissiveIntensity: 0,
    });
    glowGlassCache.set(key, m);
  }
  return m;
}

/** Soft radial gradient used for lamp halos and light pools. */
function radialTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.55)");
  g.addColorStop(0.6, "rgba(255,255,255,0.15)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let _radial: THREE.Texture | null = null;
export const radial = () => (_radial ??= radialTexture());

const additive = (color: string) =>
  new THREE.MeshBasicMaterial({
    color,
    map: radial(),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });

let _night: {
  halo: THREE.SpriteMaterial;
  pool: THREE.MeshBasicMaterial;
  marker: THREE.MeshStandardMaterial;
} | null = null;

/** Lazily created (needs `document` for the canvas texture). */
export function nightMats() {
  if (!_night) {
    _night = {
      halo: new THREE.SpriteMaterial({
        color: "#ffcf86",
        map: radial(),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
      pool: additive("#ffbf6a"),
      marker: new THREE.MeshStandardMaterial({
        color: "#d9d1c0",
        roughness: 0.6,
        flatShading: true,
        emissive: "#ffd18a",
        emissiveIntensity: 0,
      }),
    };
    _night.halo.visible = false;
    _night.pool.visible = false;
  }
  return _night;
}

/** Apply the day (0) → night (1) value to every night-reactive material. */
export function applyNight(n: number) {
  for (const m of glowGlassCache.values()) m.emissiveIntensity = n * 1.5;
  const lantern = lanternGlow();
  lantern.emissiveIntensity = 0.35 + n * 3;
  const g = glass();
  g.emissive.set("#ffe2a6");
  g.emissiveIntensity = n * 0.55;
  const N = nightMats();
  N.halo.opacity = n * 0.85;
  N.pool.opacity = n * 0.5;
  N.halo.visible = N.pool.visible = n > 0.01;
  N.marker.emissiveIntensity = n * 2.2;
}

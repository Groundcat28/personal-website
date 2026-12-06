import * as THREE from "three";

export interface MatOpts {
  roughness?: number;
  metalness?: number;
  transparent?: boolean;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
  depthWrite?: boolean;
  flat?: boolean;
  vertexColors?: boolean;
  side?: THREE.Side;
}

const cache = new Map<string, THREE.MeshStandardMaterial>();

/**
 * Cached low-poly material. Same colour + options → same material instance,
 * so hundreds of meshes share a handful of materials (fewer shader switches).
 */
export function mat(color: string, o: MatOpts = {}): THREE.MeshStandardMaterial {
  const key = color + JSON.stringify(o);
  let m = cache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      flatShading: o.flat ?? true,
      roughness: o.roughness ?? 0.85,
      metalness: o.metalness ?? 0,
      transparent: o.transparent ?? false,
      opacity: o.opacity ?? 1,
      emissive: o.emissive ?? "#000000",
      emissiveIntensity: o.emissiveIntensity ?? 1,
      depthWrite: o.depthWrite ?? true,
      vertexColors: o.vertexColors ?? false,
      side: o.side ?? THREE.FrontSide,
    });
    cache.set(key, m);
  }
  return m;
}

export const glass = () =>
  mat("#d9f3ef", {
    transparent: true,
    opacity: 0.32,
    roughness: 0.05,
    metalness: 0.1,
    depthWrite: false,
  });

export const windowGlass = (color = "#a9d0da") =>
  mat(color, { roughness: 0.15, metalness: 0.15 });

export const lanternGlow = () =>
  mat("#ffe2a8", { emissive: "#ffcf80", emissiveIntensity: 0.35, roughness: 0.4 });

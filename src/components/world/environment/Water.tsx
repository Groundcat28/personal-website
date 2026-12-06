import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { SPRING } from "@/lib/world/palette";
import { WATER_LEVEL } from "@/lib/world/terrain";
import { mat } from "../core/materials";

/**
 * One gently rippling low-poly water sheet covering the lake and river.
 * Terrain above water level hides it everywhere else.
 */
const BOUNDS = { minX: -30, maxX: 0, minZ: -64, maxZ: 12 };

export function Water() {
  const ref = useRef<THREE.Mesh>(null);

  const { geometry, base } = useMemo(() => {
    const w = BOUNDS.maxX - BOUNDS.minX;
    const d = BOUNDS.maxZ - BOUNDS.minZ;
    const g = new THREE.PlaneGeometry(w, d, Math.round(w / 0.9), Math.round(d / 0.9));
    g.rotateX(-Math.PI / 2);
    g.translate((BOUNDS.minX + BOUNDS.maxX) / 2, WATER_LEVEL, (BOUNDS.minZ + BOUNDS.maxZ) / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    return { geometry: g, base: Float32Array.from(pos.array as Float32Array) };
  }, []);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    const pos = mesh.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const z = base[i * 3 + 2];
      arr[i * 3 + 1] =
        base[i * 3 + 1] +
        Math.sin(x * 1.3 + t * 0.9) * 0.025 +
        Math.cos(z * 1.1 - t * 0.7) * 0.025;
    }
    pos.needsUpdate = true;
  });

  return (
    <mesh
      ref={ref}
      geometry={geometry}
      material={mat(SPRING.water, {
        transparent: true,
        opacity: 0.84,
        roughness: 0.12,
        metalness: 0.05,
      })}
      receiveShadow
    />
  );
}

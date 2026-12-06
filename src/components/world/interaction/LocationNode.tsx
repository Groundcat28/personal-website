import { useCursor } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { easing } from "maath";
import { useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { useWorld } from "@/lib/store";
import type { WorldLocation } from "@/lib/world/layout";
import { terrainHeight } from "@/lib/world/terrain";
import { cylinderGeo } from "../core/geometry";

const RING_GEO = new THREE.RingGeometry(0.93, 1.0, 48).rotateX(-Math.PI / 2);
const HALO_GEO = new THREE.CircleGeometry(1.0, 48).rotateX(-Math.PI / 2);

/**
 * Makes a location interactive: an invisible hit volume (so clicks are easy
 * and never leak to neighbours), a glowing ground ring, a gentle hover lift,
 * (labels live in a DOM overlay — see labels.tsx).
 */
export function LocationNode({ loc, children }: { loc: WorldLocation; children: ReactNode }) {
  const hovered = useWorld((s) => s.hovered === loc.id);
  const isActive = useWorld((s) => s.active === loc.id);
  const select = useWorld((s) => s.select);
  const setHovered = useWorld((s) => s.setHovered);
  const unhover = useWorld((s) => s.unhover);

  const [pointerOver, setPointerOver] = useState(false);
  useCursor(pointerOver);

  const model = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const ringMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#fffaf0", transparent: true, opacity: 0, depthWrite: false }),
    [],
  );
  const haloMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#fff6dc", transparent: true, opacity: 0, depthWrite: false }),
    [],
  );

  const { radius, height, offset = [0, 0], scale = [1, 1] } = loc.hit;
  const ringScale: [number, number, number] = [(radius + 0.35) * scale[0], 1, (radius + 0.35) * scale[1]];
  const y = terrainHeight(loc.position[0], loc.position[1]) - 0.02;

  useFrame(({ clock }, dt) => {
    const lit = hovered || isActive;
    if (model.current) {
      easing.damp(model.current.position, "y", hovered && !isActive ? 0.14 : 0, 0.15, dt);
      const s = hovered && !isActive ? 1.025 : 1;
      easing.damp3(model.current.scale, [s, s, s], 0.15, dt);
    }
    easing.damp(ringMat, "opacity", lit ? 0.9 : 0, 0.2, dt);
    easing.damp(haloMat, "opacity", lit ? 0.22 : 0, 0.2, dt);
    if (ring.current) {
      const pulse = 1 + Math.sin(clock.elapsedTime * 2.4) * 0.025;
      ring.current.scale.set(pulse, 1, pulse);
    }
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setPointerOver(true);
    setHovered(loc.id);
  };
  const out = () => {
    setPointerOver(false);
    unhover(loc.id);
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    setPointerOver(false);
    select(loc.id);
  };

  return (
    <group name={loc.id} position={[loc.position[0], y, loc.position[1]]} rotation={[0, loc.rotation, 0]}>
      <group ref={model}>{children}</group>

      {/* ground highlight */}
      <group position={[offset[0], 0.06, offset[1]]} scale={ringScale}>
        <mesh ref={ring} geometry={RING_GEO} material={ringMat} renderOrder={2} />
        <mesh geometry={HALO_GEO} material={haloMat} renderOrder={1} />
      </group>

      {/* invisible hit volume */}
      <mesh
        geometry={cylinderGeo(1, 1, 1, 16)}
        position={[offset[0], height / 2, offset[1]]}
        scale={[radius * scale[0], height, radius * scale[1]]}
        visible={false}
        onPointerOver={over}
        onPointerOut={out}
        onClick={click}
      />

    </group>
  );
}

import { glowGlass } from "../night/nightMaterials";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import { ARCH } from "@/lib/world/palette";
import { mat } from "../core/materials";
import { Ball, Box, Cone, Cyl, GableRoof } from "../core/primitives";
import { Bench, Lamp } from "../props/Props";

/** Oval outdoor rink with boards, warming hut and a gliding skater (THE RINK). */
const RX = 3.1;
const RZ = 2.1;
const BOARD_H = 0.32;
const SEGMENTS = 30;
/** Gap in the boards (radians, centred on local -x) for the entrance. */
const GATE = 0.32;

function Skater() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime * 0.35;
    const x = Math.cos(t) * (RX - 1.0);
    const z = Math.sin(t) * (RZ - 0.8);
    g.position.set(x, 0.2, z);
    // face along the direction of travel
    g.rotation.y = Math.atan2(-Math.sin(t) * (RX - 1.0), Math.cos(t) * (RZ - 0.8));
    g.rotation.z = Math.sin(clock.elapsedTime * 2) * 0.05;
  });
  return (
    <group ref={ref} userData={{ dynamic: true }}>
      <Cone r={0.13} h={0.32} seg={6} position={[0, 0.24, 0]} color="#d98fa5" />
      <Cyl rt={0.06} rb={0.08} h={0.22} seg={6} position={[0, 0.48, 0]} color="#e9a8b8" />
      <Ball r={0.07} ws={6} hs={5} position={[0, 0.66, 0]} color="#f1d2bd" />
      <Ball r={0.075} ws={6} hs={4} half position={[0, 0.68, -0.01]} color="#6b4a3a" />
      <Box size={[0.36, 0.04, 0.04]} position={[0, 0.5, 0]} color="#e9a8b8" />
      {[-0.04, 0.04].map((x) => (
        <Box key={x} size={[0.04, 0.1, 0.1]} position={[x, 0.05, 0]} color={ARCH.white} />
      ))}
    </group>
  );
}

export function SkatingRink() {
  const boards: { x: number; z: number; len: number; a: number }[] = [];
  for (let i = 0; i < SEGMENTS; i++) {
    const a0 = (i / SEGMENTS) * Math.PI * 2;
    const a1 = ((i + 1) / SEGMENTS) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    const fromGate = Math.abs(Math.atan2(Math.sin(am - Math.PI), Math.cos(am - Math.PI)));
    if (fromGate < GATE) continue;
    const x0 = Math.cos(a0) * RX;
    const z0 = Math.sin(a0) * RZ;
    const x1 = Math.cos(a1) * RX;
    const z1 = Math.sin(a1) * RZ;
    boards.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, len: Math.hypot(x1 - x0, z1 - z0) + 0.02, a: -Math.atan2(z1 - z0, x1 - x0) });
  }
  const ice = mat("#e8f5f9", { roughness: 0.08, metalness: 0.1 });
  return (
    <group>
      <Cyl rt={1} h={0.16} seg={36} scale={[RX + 0.25, 1, RZ + 0.25]} position={[0, 0.08, 0]} color={ARCH.plinth} />
      <Cyl rt={1} h={0.06} seg={36} scale={[RX, 1, RZ]} position={[0, 0.18, 0]} material={ice} />
      <Cyl rt={1} h={0.005} seg={36} scale={[0.6, 1, 0.6]} position={[0, 0.215, 0]} material={mat("#b9dbe8", { roughness: 0.2 })} cast={false} />
      <Cyl rt={1} h={0.006} seg={36} scale={[0.5, 1, 0.5]} position={[0, 0.216, 0]} material={ice} cast={false} />
      {boards.map((b, i) => (
        <group key={i} position={[b.x, 0.16, b.z]} rotation={[0, b.a, 0]}>
          <Box size={[b.len, BOARD_H, 0.07]} position={[0, BOARD_H / 2, 0]} color={ARCH.white} />
          <Box size={[b.len, 0.05, 0.1]} position={[0, BOARD_H, 0]} color="#8fc0d4" />
        </group>
      ))}
      <Skater />

      {/* warming hut */}
      <group position={[0.8, 0, -RZ - 1.4]} rotation={[0, 0.1, 0]}>
        <Box size={[1.6, 0.12, 1.2]} position={[0, 0.06, 0]} color={ARCH.plinthDark} />
        <Box size={[1.4, 1.05, 1.0]} position={[0, 0.645, 0]} color="#e7b7a6" />
        <GableRoof span={1.0} length={1.4} height={0.6} overhang={0.2} color={ARCH.roofSlate} wallColor="#e7b7a6" position={[0, 1.17, 0]} />
        <Box size={[0.42, 0.75, 0.05]} position={[-0.3, 0.5, 0.52]} color={ARCH.sage} />
        <Box size={[0.38, 0.34, 0.05]} position={[0.3, 0.7, 0.52]} material={glowGlass()} />
        <Box size={[0.08, 0.6, 0.08]} position={[0.5, 1.5, -0.2]} color={ARCH.brick} />
      </group>
      <Lamp position={[-RX - 0.4, 0, -RZ + 0.2]} />
      <Lamp position={[RX + 0.3, 0, RZ - 0.5]} />
      <Bench position={[-RX - 0.7, 0, 1.4]} rotation={Math.PI / 2 + 0.3} />
    </group>
  );
}

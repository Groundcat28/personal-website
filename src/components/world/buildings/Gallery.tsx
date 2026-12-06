import { ARCH } from "@/lib/world/palette";
import { mat } from "../core/materials";
import { SEASONAL_MATS } from "../seasons/seasonalMaterials";
import { Ball, Box, Cyl, Prism } from "../core/primitives";

/** Little classical gallery with a portico and easels outside (THE GALLERY). */
const W = 3.0;
const D = 2.3;
const BASE = 0.3;
const H = 1.8;
const TOP = BASE + H;
const WALL = ARCH.peach;

function ArchedWindow({ position, rotation }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  const g = mat("#a9d0da", { roughness: 0.15, metalness: 0.15 });
  return (
    <group position={position} rotation={rotation}>
      <Box size={[0.5, 0.75, 0.05]} color={ARCH.white} cast={false} />
      <Cyl rt={0.25} h={0.05} seg={10} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.375, 0]} color={ARCH.white} cast={false} />
      <Box size={[0.4, 0.68, 0.06]} position={[0, -0.02, 0.01]} material={g} cast={false} />
      <Cyl rt={0.2} h={0.06} seg={10} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.32, 0.01]} material={g} cast={false} />
    </group>
  );
}

function Easel({ position, rotation, art }: { position: [number, number, number]; rotation?: number; art: [string, string] }) {
  return (
    <group position={position} rotation={[0, rotation ?? 0, 0]}>
      <Box size={[0.04, 1.1, 0.04]} position={[-0.2, 0.55, 0.05]} rotation={[0.08, 0, 0.12]} color={ARCH.woodDark} />
      <Box size={[0.04, 1.1, 0.04]} position={[0.2, 0.55, 0.05]} rotation={[0.08, 0, -0.12]} color={ARCH.woodDark} />
      <Box size={[0.04, 1.05, 0.04]} position={[0, 0.5, -0.18]} rotation={[-0.3, 0, 0]} color={ARCH.woodDark} />
      <group position={[0, 0.85, 0.04]} rotation={[-0.08, 0, 0]}>
        <Box size={[0.62, 0.48, 0.04]} color={ARCH.white} />
        {/* placeholder "photograph": two-tone landscape */}
        <Box size={[0.52, 0.2, 0.05]} position={[0, 0.08, 0.005]} color={art[0]} cast={false} />
        <Box size={[0.52, 0.18, 0.05]} position={[0, -0.11, 0.005]} color={art[1]} cast={false} />
      </group>
      <Box size={[0.5, 0.04, 0.08]} position={[0, 0.6, 0.06]} color={ARCH.woodDark} />
    </group>
  );
}

export function Gallery() {
  const cols = [-1.05, -0.35, 0.35, 1.05];
  const front = D / 2;
  return (
    <group>
      <Box size={[W + 0.5, BASE, D + 1.3]} position={[0, BASE / 2, 0.4]} color={ARCH.plinth} />
      {[0, 1].map((i) => (
        <Box key={i} size={[1.6 - i * 0.2, 0.1, 0.35]} position={[0, 0.05 + i * 0.1, D / 2 + 1.15 - i * 0.12]} color={ARCH.plinthDark} />
      ))}
      <Box size={[W, H, D]} position={[0, BASE + H / 2, 0]} color={WALL} />
      {/* cornice + gable roof running front-to-back so the pediment faces the visitor */}
      <Box size={[W + 0.25, 0.14, D + 1.15]} position={[0, TOP + 0.07, 0.4]} color={ARCH.white} />
      <Prism w={W + 0.25} h={0.75} len={D + 1.15} position={[0, TOP + 0.14, 0.4]} color={ARCH.roofRose} />
      <Prism w={W + 0.33} h={0.8} len={D + 1.05} position={[0, TOP + 0.13, 0.4]} material={SEASONAL_MATS.snow} cast={false} />
      <Prism w={W - 0.1} h={0.62} len={0.06} position={[0, TOP + 0.18, D / 2 + 0.99]} color={ARCH.white} />

      {/* portico */}
      {cols.map((x) => (
        <group key={x} position={[x, BASE, front + 0.8]}>
          <Cyl rt={0.09} rb={0.1} h={H} seg={8} position={[0, H / 2, 0]} color={ARCH.white} />
          <Box size={[0.24, 0.1, 0.24]} position={[0, H - 0.05, 0]} color={ARCH.white} />
          <Box size={[0.24, 0.1, 0.24]} position={[0, 0.05, 0]} color={ARCH.white} />
        </group>
      ))}
      <group position={[0, BASE, front + 0.03]}>
        <Box size={[0.95, 1.35, 0.05]} position={[0, 0.675, 0]} color={ARCH.white} cast={false} />
        <Box size={[0.8, 1.25, 0.06]} position={[0, 0.625, 0.01]} color={ARCH.roofTeal} cast={false} />
        <Box size={[0.03, 1.25, 0.07]} position={[0, 0.625, 0.02]} color={ARCH.white} cast={false} />
        <Ball r={0.04} ws={5} hs={4} position={[0.12, 0.65, 0.06]} color={ARCH.lantern} cast={false} />
      </group>
      {[-1, 1].map((side) => (
        <group key={side} position={[(side * W) / 2 + side * 0.03, BASE + 1.0, 0]} rotation={[0, (side * Math.PI) / 2, 0]}>
          <ArchedWindow position={[-0.55, 0, 0]} />
          <ArchedWindow position={[0.55, 0, 0]} />
        </group>
      ))}
      <Easel position={[-1.9, 0, 2.5]} rotation={0.4} art={["#bfe0ef", "#9fcf86"]} />
      <Easel position={[2.0, 0, 2.3]} rotation={-0.35} art={["#f7d9c4", "#e8a99a"]} />
    </group>
  );
}

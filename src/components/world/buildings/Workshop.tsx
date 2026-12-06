import { ARCH } from "@/lib/world/palette";
import { Box, Cyl, GableRoof, Window } from "../core/primitives";
import { Barrel, Crate } from "../props/Props";
import { SEASONAL_MATS } from "../seasons/seasonalMaterials";

/** Timber workshop with a big barn door, chimney and gear sign (THE WORKSHOP). */
const W = 3.4;
const H = 1.8;
const D = 2.6;
const BASE = 0.15;
const TOP = BASE + H;
const WALL = ARCH.wood;

function Gear({ position, rotation }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  const teeth = 8;
  return (
    <group position={position} rotation={rotation}>
      <Cyl rt={0.3} h={0.07} seg={teeth * 2} rotation={[Math.PI / 2, 0, 0]} color={ARCH.metal} />
      {Array.from({ length: teeth }, (_, i) => {
        const a = (i / teeth) * Math.PI * 2;
        return (
          <Box key={i} size={[0.12, 0.12, 0.07]} position={[Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0]} rotation={[0, 0, a]} color={ARCH.metal} />
        );
      })}
      <Cyl rt={0.1} h={0.09} seg={8} rotation={[Math.PI / 2, 0, 0]} color={ARCH.lantern} />
    </group>
  );
}

export function Workshop() {
  const front = D / 2 + 0.03;
  return (
    <group>
      <Box size={[W + 0.25, BASE, D + 0.25]} position={[0, BASE / 2, 0]} color={ARCH.plinthDark} />
      <Box size={[W, H, D]} position={[0, BASE + H / 2, 0]} color={WALL} />
      {/* board battens */}
      {[-1.4, -0.95, 0.35, 0.8, 1.25].map((x) => (
        <Box key={x} size={[0.04, H, 0.04]} position={[x, BASE + H / 2, front - 0.01]} color="#c9a27b" cast={false} />
      ))}
      {[-W / 2, W / 2].map((x) =>
        [-D / 2, D / 2].map((z) => (
          <Box key={`${x}${z}`} size={[0.12, H, 0.12]} position={[x, BASE + H / 2, z]} color={ARCH.woodDark} />
        )),
      )}
      <GableRoof span={D} length={W} height={1.1} overhang={0.3} color={ARCH.roofRose} wallColor={WALL} position={[0, TOP, 0]} />

      {/* barn door with braces */}
      <group position={[-0.45, BASE, front + 0.02]}>
        <Box size={[1.5, 1.42, 0.05]} position={[0, 0.71, 0]} color={ARCH.white} cast={false} />
        <Box size={[1.38, 1.32, 0.06]} position={[0, 0.66, 0.01]} color={ARCH.sage} cast={false} />
        <Box size={[1.8, 0.07, 0.04]} position={[0, 0.66, 0.05]} rotation={[0, 0, 0.76]} color={ARCH.white} cast={false} />
        <Box size={[1.8, 0.07, 0.04]} position={[0, 0.66, 0.05]} rotation={[0, 0, -0.76]} color={ARCH.white} cast={false} />
        <Box size={[1.7, 0.06, 0.05]} position={[0, 1.48, 0.04]} color={ARCH.metal} cast={false} />
      </group>
      <Window w={0.6} h={0.55} position={[1.0, BASE + 1.05, front]} />
      {/* side windows */}
      <Window w={0.7} h={0.55} position={[W / 2 + 0.03, BASE + 1.05, 0]} rotation={[0, Math.PI / 2, 0]} />
      <Window w={0.7} h={0.55} position={[-W / 2 - 0.03, BASE + 1.05, 0]} rotation={[0, -Math.PI / 2, 0]} />
      <Gear position={[W / 2 + 0.05, TOP + 0.42, 0]} rotation={[0, Math.PI / 2, 0]} />

      {/* chimney */}
      <Box size={[0.36, 1.25, 0.36]} position={[1.0, TOP + 0.75, -0.6]} color={ARCH.brick} />
      <Box size={[0.44, 0.08, 0.44]} position={[1.0, TOP + 1.4, -0.6]} color="#a96858" />

      {/* lean-to shed */}
      <group position={[-W / 2 - 0.55, 0, -0.3]}>
        <Box size={[1.0, 1.15, 1.7]} position={[0, BASE + 0.575, 0]} color="#cfa57c" />
        <Box size={[1.25, 0.08, 1.95]} position={[-0.05, BASE + 1.27, 0]} rotation={[0, 0, 0.28]} color={ARCH.roofSlate} />
        <Box size={[1.2, 0.07, 1.9]} position={[-0.07, BASE + 1.34, 0]} rotation={[0, 0, 0.28]} material={SEASONAL_MATS.snow} cast={false} />
      </group>

      {/* yard */}
      <group position={[1.45, 0, front + 0.7]}>
        <Box size={[1.1, 0.06, 0.5]} position={[0, 0.62, 0]} color="#c89c70" />
        {[-0.48, 0.48].map((x) => (
          <Box key={x} size={[0.06, 0.62, 0.42]} position={[x, 0.31, 0]} color={ARCH.woodDark} />
        ))}
        <Box size={[0.3, 0.12, 0.18]} position={[-0.2, 0.71, 0]} color={ARCH.teal} />
        <Cyl rt={0.06} h={0.18} seg={6} position={[0.25, 0.74, 0.05]} color={ARCH.brick} />
      </group>
      <Crate position={[-1.75, 0, front + 0.55]} rotation={0.3} />
      <Crate position={[-1.45, 0, front + 0.95]} rotation={-0.2} size={0.38} />
      <Crate position={[-1.7, 0.45, front + 0.55]} rotation={0.6} size={0.32} />
      <Barrel position={[2.0, 0, -0.6]} />
    </group>
  );
}

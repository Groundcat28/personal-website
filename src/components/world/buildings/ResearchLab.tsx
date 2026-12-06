import { ARCH } from "@/lib/world/palette";
import { mat } from "../core/materials";
import { SEASONAL_MATS } from "../seasons/seasonalMaterials";
import { Ball, Box, Cyl, Window } from "../core/primitives";
import { Plant } from "../props/Props";

/** Small modern research building with a rooftop observatory (THE LAB). */
const W = 3.6;
const H = 2.5;
const D = 2.6;
const BASE = 0.2;
const ROOF = BASE + H;
const WALL = "#f3f0ea";
const TRIM = "#dcd6cb";

export function ResearchLab() {
  const front = D / 2 + 0.03;
  return (
    <group>
      <Box size={[W + 0.3, BASE, D + 0.3]} position={[0, BASE / 2, 0]} color={ARCH.plinth} />
      <Box size={[W, H, D]} position={[0, BASE + H / 2, 0]} color={WALL} />
      {/* accent band + parapet */}
      <Box size={[W + 0.03, 0.12, D + 0.03]} position={[0, BASE + 1.38, 0]} color={ARCH.teal} />
      <Box size={[W + 0.16, 0.2, D + 0.16]} position={[0, ROOF + 0.06, 0]} color={TRIM} />
      <Box size={[W + 0.1, 0.1, D + 0.1]} position={[0, ROOF + 0.2, 0]} material={SEASONAL_MATS.snow} cast={false} />
      <Box size={[1.62, 0.08, 2.02]} position={[W / 2 + 0.8, BASE + 1.6, -0.25]} material={SEASONAL_MATS.snow} cast={false} />

      {/* front facade */}
      {[-1.2, -0.4, 0.4, 1.2].map((x) => (
        <Window key={x} w={0.52} h={0.62} position={[x, BASE + 1.95, front]} />
      ))}
      {[-1.2, 1.2].map((x) => (
        <Window key={x} w={0.55} h={0.62} position={[x, BASE + 0.78, front]} />
      ))}
      <group position={[0, BASE, front]}>
        <Box size={[0.9, 1.2, 0.05]} position={[0, 0.6, 0]} color={TRIM} cast={false} />
        <Box size={[0.36, 1.1, 0.06]} position={[-0.19, 0.55, 0.02]} material={mat("#bfe0e6", { roughness: 0.1, metalness: 0.2 })} cast={false} />
        <Box size={[0.36, 1.1, 0.06]} position={[0.19, 0.55, 0.02]} material={mat("#bfe0e6", { roughness: 0.1, metalness: 0.2 })} cast={false} />
        {/* canopy */}
        <Box size={[1.4, 0.07, 0.8]} position={[0, 1.38, 0.38]} color={ARCH.teal} />
        {[-0.6, 0.6].map((x) => (
          <Box key={x} size={[0.05, 1.38, 0.05]} position={[x, 0.69, 0.72]} color={TRIM} />
        ))}
        {/* sign */}
        <Box size={[0.8, 0.18, 0.04]} position={[0, 1.6, 0.02]} color={ARCH.teal} cast={false} />
      </group>

      {/* side facades */}
      {[-1, 1].map((side) => (
        <group key={side} position={[(side * W) / 2 + side * 0.03, 0, 0]} rotation={[0, (side * Math.PI) / 2, 0]}>
          {[-0.65, 0.65].map((z) => (
            <group key={z}>
              <Window w={0.55} h={0.62} position={[z, BASE + 1.95, 0]} />
              <Window w={0.55} h={0.62} position={[z, BASE + 0.78, 0]} />
            </group>
          ))}
        </group>
      ))}

      {/* glass annex */}
      <group position={[W / 2 + 0.8, 0, -0.25]}>
        <Box size={[1.6, BASE, 2.1]} position={[0, BASE / 2, 0]} color={ARCH.plinth} />
        <Box size={[1.6, 1.45, 2.0]} position={[0, BASE + 0.725, 0]} color={WALL} />
        <Box size={[1.66, 0.12, 2.06]} position={[0, BASE + 1.5, 0]} color={TRIM} />
        <Box size={[1.3, 0.95, 0.05]} position={[0, BASE + 0.75, 1.02]} material={mat("#a9d0da", { roughness: 0.15, metalness: 0.15 })} cast={false} />
        {[-0.33, 0.33].map((x) => (
          <Box key={x} size={[0.04, 0.95, 0.07]} position={[x, BASE + 0.75, 1.03]} color={WALL} cast={false} />
        ))}
        <Window w={0.5} h={0.5} position={[0.83, BASE + 0.85, 0]} rotation={[0, Math.PI / 2, 0]} />
      </group>

      {/* rooftop: observatory dome, solar panel, antenna, vents */}
      <group position={[-0.85, ROOF + 0.16, -0.3]}>
        <Cyl rt={0.66} h={0.34} seg={14} position={[0, 0.17, 0]} color={TRIM} />
        <Ball r={0.66} ws={14} hs={6} half position={[0, 0.34, 0]} material={mat("#e3e9ef", { roughness: 0.35, metalness: 0.3 })} />
        <Box size={[0.16, 0.62, 0.5]} position={[0, 0.66, 0.32]} rotation={[-0.75, 0, 0]} color={ARCH.metal} />
      </group>
      <group position={[0.85, ROOF + 0.16, 0.45]}>
        <Box size={[1.05, 0.05, 0.62]} position={[0, 0.32, 0]} rotation={[0.45, 0, 0]} material={mat("#5f82a8", { roughness: 0.25, metalness: 0.4 })} />
        <Box size={[0.06, 0.3, 0.06]} position={[0, 0.15, 0]} color={ARCH.metal} />
      </group>
      <Cyl rt={0.02} h={1.1} seg={5} position={[1.4, ROOF + 0.7, -0.85]} color={ARCH.metal} />
      <Ball r={0.06} ws={6} hs={4} position={[1.4, ROOF + 1.27, -0.85]} color="#e9887a" />
      <Box size={[0.5, 0.3, 0.4]} position={[0.7, ROOF + 0.31, -0.6]} color={TRIM} />

      <Plant position={[-1.5, BASE, D / 2 + 0.45]} scale={0.9} />
      <Plant position={[1.5, BASE, D / 2 + 0.45]} scale={0.9} />
    </group>
  );
}

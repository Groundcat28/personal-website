import { glowGlass } from "../night/nightMaterials";
import { ARCH } from "@/lib/world/palette";
import { glass } from "../core/materials";
import { Ball, Box, Cone, Prism, type V3 } from "../core/primitives";
import { FlowerBed, Plant } from "../props/Props";

/** Victorian glasshouse — the heart of the village (ORIGINS). */
const W = 4.8;
const D = 3.0;
const PLINTH = 0.35;
const WALL_H = 1.7;
const ROOF_H = 1.15;
const TOP = PLINTH + WALL_H;
const FRAME = ARCH.white;

export function Greenhouse() {
  const g = glass();
  const posts: V3[] = [];
  const NX = 6;
  for (let i = 0; i <= NX; i++) {
    const x = -W / 2 + (i * W) / NX;
    posts.push([x, PLINTH + WALL_H / 2, D / 2], [x, PLINTH + WALL_H / 2, -D / 2]);
  }
  const NZ = 4;
  for (let i = 1; i < NZ; i++) {
    const z = -D / 2 + (i * D) / NZ;
    posts.push([W / 2, PLINTH + WALL_H / 2, z], [-W / 2, PLINTH + WALL_H / 2, z]);
  }
  const rafterLen = Math.hypot(D / 2, ROOF_H);
  const rafterAngle = Math.atan2(ROOF_H, D / 2);

  return (
    <group>
      {/* plinth */}
      <Box size={[W + 0.4, PLINTH, D + 0.4]} position={[0, PLINTH / 2, 0]} color={ARCH.plinth} />
      <Box size={[W + 0.5, 0.06, D + 0.5]} position={[0, PLINTH, 0]} color={ARCH.plinthDark} />

      {/* planting inside (visible through the glass) */}
      <Plant position={[-1.6, PLINTH, -0.7]} scale={1.3} pot={false} color="#6fb35f" />
      <Plant position={[-0.7, PLINTH, 0.6]} scale={1.0} bloom="#f6a8bf" />
      <Plant position={[0.9, PLINTH, -0.6]} scale={1.35} pot={false} color="#86c46c" bloom="#ffd77a" />
      <Plant position={[1.7, PLINTH, 0.55]} scale={0.95} bloom="#f6a8bf" />
      <Plant position={[0.2, PLINTH, 0.1]} scale={1.9} pot={false} color="#5fa65d" />
      <Plant position={[-1.9, PLINTH, 0.7]} scale={0.8} bloom="#c9b3ec" />

      {/* glass skin */}
      <Box size={[W, WALL_H, D]} position={[0, PLINTH + WALL_H / 2, 0]} material={g} cast={false} receive={false} />
      <Prism w={D} h={ROOF_H} len={W} position={[0, TOP, 0]} rotation={[0, Math.PI / 2, 0]} material={g} cast={false} receive={false} />

      {/* white iron frame */}
      {posts.map((p, i) => (
        <Box key={i} size={[0.07, WALL_H, 0.07]} position={p} color={FRAME} />
      ))}
      {[PLINTH + 0.04, PLINTH + WALL_H * 0.58, TOP].map((y) => (
        <group key={y}>
          <Box size={[W + 0.07, 0.06, 0.07]} position={[0, y, D / 2]} color={FRAME} />
          <Box size={[W + 0.07, 0.06, 0.07]} position={[0, y, -D / 2]} color={FRAME} />
          <Box size={[0.07, 0.06, D]} position={[W / 2, y, 0]} color={FRAME} />
          <Box size={[0.07, 0.06, D]} position={[-W / 2, y, 0]} color={FRAME} />
        </group>
      ))}
      {Array.from({ length: NX + 1 }, (_, i) => {
        const x = -W / 2 + (i * W) / NX;
        return (
          <group key={i} position={[x, 0, 0]}>
            <Box size={[0.06, 0.06, rafterLen]} position={[0, TOP + ROOF_H / 2, D / 4]} rotation={[rafterAngle, 0, 0]} color={FRAME} />
            <Box size={[0.06, 0.06, rafterLen]} position={[0, TOP + ROOF_H / 2, -D / 4]} rotation={[-rafterAngle, 0, 0]} color={FRAME} />
          </group>
        );
      })}
      <Box size={[W + 0.15, 0.09, 0.09]} position={[0, TOP + ROOF_H, 0]} color={FRAME} />
      {[-W / 2, W / 2].map((x) => (
        <Box key={x} size={[0.06, ROOF_H, 0.06]} position={[x, TOP + ROOF_H / 2, 0]} color={FRAME} />
      ))}

      {/* cupola */}
      <group position={[0, TOP + ROOF_H - 0.05, 0]}>
        <Box size={[0.75, 0.5, 0.75]} position={[0, 0.25, 0]} material={g} cast={false} />
        {[-0.36, 0.36].map((x) =>
          [-0.36, 0.36].map((z) => (
            <Box key={`${x}${z}`} size={[0.06, 0.5, 0.06]} position={[x, 0.25, z]} color={FRAME} />
          )),
        )}
        <Box size={[0.85, 0.06, 0.85]} position={[0, 0.52, 0]} color={FRAME} />
        <Cone r={0.62} h={0.45} seg={4} position={[0, 0.77, 0]} rotation={[0, Math.PI / 4, 0]} color={ARCH.roofTeal} />
        <Ball r={0.06} ws={6} hs={4} position={[0, 1.04, 0]} color={FRAME} />
      </group>

      {/* entrance */}
      <group position={[0, PLINTH, D / 2 + 0.04]}>
        <Box size={[1.0, 1.42, 0.08]} position={[0, 0.71, 0]} color={FRAME} />
        <Box size={[0.38, 1.25, 0.06]} position={[-0.2, 0.64, 0.03]} color={ARCH.sage} />
        <Box size={[0.38, 1.25, 0.06]} position={[0.2, 0.64, 0.03]} color={ARCH.sage} />
        <Box size={[0.3, 0.55, 0.07]} position={[-0.2, 0.85, 0.04]} material={glowGlass("#cdebea", 0.1)} cast={false} />
        <Box size={[0.3, 0.55, 0.07]} position={[0.2, 0.85, 0.04]} material={glowGlass("#cdebea", 0.1)} cast={false} />
        {/* little pediment over the door */}
        <Cone r={0.72} h={0.38} seg={4} position={[0, 1.6, 0.02]} rotation={[0, Math.PI / 4, 0]} color={FRAME} />
        <Box size={[1.2, 0.08, 0.3]} position={[0, -0.25, 0.25]} color={ARCH.plinth} />
      </group>

      {/* window boxes along the front */}
      <FlowerBed position={[-1.65, 0, D / 2 + 0.45]} size={[1.2, 0.35]} />
      <FlowerBed position={[1.65, 0, D / 2 + 0.45]} size={[1.2, 0.35]} />
    </group>
  );
}

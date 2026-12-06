import type { ReactNode } from "react";
import { BRIDGE, LOCATIONS, PLAZA, type LocationId } from "@/lib/world/layout";
import { terrainHeight, WATER_LEVEL } from "@/lib/world/terrain";
import { ModelSlot } from "./core/ModelSlot";
import { StaticMerge } from "./core/StaticMerge";
import { LocationNode } from "./interaction/LocationNode";
import { Gallery } from "./buildings/Gallery";
import { Garden } from "./buildings/Garden";
import { Greenhouse } from "./buildings/Greenhouse";
import { ReadingPavilion } from "./buildings/ReadingPavilion";
import { ResearchLab } from "./buildings/ResearchLab";
import { SkatingRink } from "./buildings/SkatingRink";
import { Workshop } from "./buildings/Workshop";
import { Paths } from "./environment/Paths";
import { Terrain } from "./environment/Terrain";
import { Water } from "./environment/Water";
import { Vegetation } from "./nature/Vegetation";
import {
  Bench,
  Boat,
  Bridge,
  Dock,
  Fountain,
  Lamp,
  LilyPads,
} from "./props/Props";

/** Procedural model for each location (used unless a GLB is configured). */
const STRUCTURES: Record<LocationId, () => ReactNode> = {
  origins: () => <Greenhouse />,
  lab: () => <ResearchLab />,
  workshop: () => <Workshop />,
  rink: () => <SkatingRink />,
  library: () => <ReadingPavilion />,
  gallery: () => <Gallery />,
};

const LAMPS: [number, number][] = [
  [-2.7, 1.5],
  [2.7, 1.6],
  [5.2, -5.2],
  [-7.2, 1.6],
  [-12.0, -0.9],
  [-0.9, 5.6],
];

const BENCHES: { at: [number, number]; rot: number }[] = [
  { at: [-4.6, 3.8], rot: 0.15 }, // looking over the lake
  { at: [3.5, 5.2], rot: -2.4 }, // plaza
  { at: [3.6, -10.0], rot: -0.6 }, // gallery lawn
  { at: [-3.6, -6.4], rot: 1.2 }, // near the lab
];

const at = (x: number, z: number, lift = 0): [number, number, number] => [
  x,
  terrainHeight(x, z) + lift,
  z,
];

function bridgeY() {
  const [cx, cz] = BRIDGE.center;
  const dx = Math.cos(BRIDGE.rotation) * (BRIDGE.length / 2);
  const dz = -Math.sin(BRIDGE.rotation) * (BRIDGE.length / 2);
  return (
    (terrainHeight(cx + dx, cz + dz) + terrainHeight(cx - dx, cz - dz)) / 2 +
    0.05
  );
}

/** Everything that lives in the miniature world. */
export function World() {
  return (
    <group>
      <Terrain />
      <Water />
      <Paths />
      <Vegetation />

      <group name="locations">
        {LOCATIONS.map((loc) => (
          <LocationNode key={loc.id} loc={loc}>
            <ModelSlot
              url={loc.modelUrl}
              fallback={<StaticMerge>{STRUCTURES[loc.id]()}</StaticMerge>}
            />
          </LocationNode>
        ))}
      </group>

      {/* static props are batched into a few draw calls (see StaticMerge) */}
      <StaticMerge>
        <group name="garden-and-plaza">
          <Garden />
          <Fountain position={at(PLAZA.center[0], PLAZA.center[1], -0.05)} />
        </group>

        <group name="waterfront">
          <Bridge
            position={[BRIDGE.center[0], bridgeY(), BRIDGE.center[1]]}
            rotation={BRIDGE.rotation}
            length={BRIDGE.length}
            width={BRIDGE.width}
          />
          <Dock
            position={[-6.3, WATER_LEVEL + 0.08, 3.6]}
            rotation={Math.PI / 2 + 0.1}
            length={2.0}
          />
          <Boat position={[-7.9, WATER_LEVEL + 0.02, 7.6]} rotation={0.7} />
          <LilyPads y={WATER_LEVEL} />
        </group>

        <group name="street-furniture">
          {LAMPS.map(([x, z]) => (
            <Lamp key={`${x},${z}`} position={at(x, z, -0.02)} />
          ))}
          {BENCHES.map((b) => (
            <Bench
              key={`${b.at}`}
              position={at(b.at[0], b.at[1], -0.02)}
              rotation={b.rot}
            />
          ))}
        </group>
      </StaticMerge>
    </group>
  );
}

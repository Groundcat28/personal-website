import { GARDEN } from "@/lib/world/layout";
import { terrainHeight } from "@/lib/world/terrain";
import { Ball, Box } from "../core/primitives";
import { SEASONAL_MATS } from "../seasons/seasonalMaterials";
import { Bench, FlowerBed, RoseArch } from "../props/Props";

/** Flower garden: raised beds, a rose arch over the path, low hedges. */
export function Garden() {
  const y = (x: number, z: number) => terrainHeight(x, z);
  const [ax, az] = GARDEN.arch.position;
  const hedges: [number, number, number, number][] = [
    // x, z, length, rotation
    [5.2, 8.6, 3.6, Math.PI / 2],
    [-2.1, 9.0, 2.0, Math.PI / 2 + 0.1],
  ];
  return (
    <group>
      {GARDEN.beds.map((b, i) => (
        <FlowerBed key={i} position={[b.position[0], y(...b.position) - 0.04, b.position[1]]} rotation={b.rotation} size={b.size} />
      ))}
      <RoseArch position={[ax, y(ax, az), az]} rotation={GARDEN.arch.rotation} />
      {hedges.map(([x, z, len, rot], i) => (
        <group key={i} position={[x, y(x, z), z]} rotation={[0, rot, 0]}>
          <Box size={[len, 0.42, 0.42]} position={[0, 0.21, 0]} material={SEASONAL_MATS.hedge} />
          {Array.from({ length: Math.round(len / 0.5) }, (_, k) => (
            <Ball key={k} r={0.2} ws={5} hs={4} position={[-len / 2 + 0.25 + k * 0.5, 0.42, 0]} material={SEASONAL_MATS.hedge} />
          ))}
        </group>
      ))}
      <Bench position={[2.5, y(2.5, 12.0), 12.0]} rotation={-0.2} />
    </group>
  );
}

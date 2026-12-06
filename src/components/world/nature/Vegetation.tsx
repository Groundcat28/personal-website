import { useMemo } from "react";
import { pickBySeed } from "@/lib/world/seasons";
import { mat } from "../core/materials";
import { SeasonalInstanced, type SeasonalItem, type SeasonLook } from "../seasons/SeasonalInstanced";
import {
  BARE_BRANCHES,
  BLOSSOM_CROWN,
  BUSH,
  FLOWER,
  PINE_CROWN,
  PINE_SNOW,
  REED,
  ROCK,
  ROUND_CROWN,
  TRUNK,
} from "./natureGeometry";
import { buildScatter } from "./scatter";

const SNOW = "#f6f9fb";

/* How each kind of plant looks per season (colours picked by stable seed). */
const trunkLook: SeasonLook<SeasonalItem> = (p) => ({ color: p.trunk });
const roundLook: SeasonLook<SeasonalItem> = (p, it) => ({ color: pickBySeed(p.leaves, it.seed), scale: 1 - p.bare });
const blossomLook: SeasonLook<SeasonalItem> = (p, it) => ({ color: pickBySeed(p.blossom, it.seed), scale: 1 - p.bare });
const bareLook: SeasonLook<SeasonalItem> = (p) => ({ color: p.trunk, scale: p.bare });
const pineLook: SeasonLook<SeasonalItem> = (p, it) => ({ color: pickBySeed(p.pine, it.seed) });
const pineSnowLook: SeasonLook<SeasonalItem> = (p) => ({ color: SNOW, scale: p.snow });
const bushLook: SeasonLook<SeasonalItem> = (p, it) => ({ color: pickBySeed(p.bush, it.seed), scale: p.bushScale });
const rockLook: SeasonLook<SeasonalItem> = (p, it) => ({ color: pickBySeed(p.rock, it.seed) });
const reedLook: SeasonLook<SeasonalItem> = (p, it) => ({ color: pickBySeed(p.reed, it.seed), scale: p.reedScale });
const flowerLook: SeasonLook<SeasonalItem> = (p, it) => ({ color: pickBySeed(p.flowers, it.seed), scale: p.flowerAmount });

/** All scattered trees, bushes, rocks, reeds and wildflowers (instanced + seasonal). */
export function Vegetation() {
  const s = useMemo(() => {
    const sc = buildScatter();
    return { ...sc, deciduous: [...sc.crowns.round, ...sc.crowns.blossom] };
  }, []);
  const white = mat("#ffffff", { roughness: 0.9 });
  const foliage = mat("#ffffff", { roughness: 0.8 });

  return (
    <group>
      <SeasonalInstanced geometry={TRUNK} material={white} items={s.trunks} look={trunkLook} />
      <SeasonalInstanced geometry={ROUND_CROWN} material={foliage} items={s.crowns.round} look={roundLook} />
      <SeasonalInstanced geometry={BLOSSOM_CROWN} material={foliage} items={s.crowns.blossom} look={blossomLook} />
      <SeasonalInstanced geometry={BARE_BRANCHES} material={white} items={s.deciduous} look={bareLook} />
      <SeasonalInstanced geometry={PINE_CROWN} material={foliage} items={s.crowns.pine} look={pineLook} />
      <SeasonalInstanced geometry={PINE_SNOW} material={foliage} items={s.crowns.pine} look={pineSnowLook} castShadow={false} />
      <SeasonalInstanced geometry={BUSH} material={foliage} items={s.bushes} look={bushLook} />
      <SeasonalInstanced geometry={ROCK} material={white} items={s.rocks} look={rockLook} />
      <SeasonalInstanced geometry={REED} material={foliage} items={s.reeds} look={reedLook} castShadow={false} />
      <SeasonalInstanced geometry={FLOWER} material={foliage} items={s.flowers} look={flowerLook} castShadow={false} />
    </group>
  );
}

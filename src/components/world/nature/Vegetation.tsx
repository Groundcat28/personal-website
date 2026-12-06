import { useMemo } from "react";
import { Instanced } from "../core/Instanced";
import { mat } from "../core/materials";
import {
  BLOSSOM_CROWN,
  BUSH,
  FLOWER,
  PINE_CROWN,
  REED,
  ROCK,
  ROUND_CROWN,
  TRUNK,
} from "./natureGeometry";
import { buildScatter } from "./scatter";

/** All scattered trees, bushes, rocks, reeds and wildflowers (instanced). */
export function Vegetation() {
  const s = useMemo(() => buildScatter(), []);
  const white = mat("#ffffff", { roughness: 0.9 });
  const foliage = mat("#ffffff", { roughness: 0.8 });

  return (
    <group>
      <Instanced geometry={TRUNK} material={white} items={s.trunks} />
      <Instanced geometry={ROUND_CROWN} material={foliage} items={s.crowns.round} />
      <Instanced geometry={BLOSSOM_CROWN} material={foliage} items={s.crowns.blossom} />
      <Instanced geometry={PINE_CROWN} material={foliage} items={s.crowns.pine} />
      <Instanced geometry={BUSH} material={foliage} items={s.bushes} />
      <Instanced geometry={ROCK} material={white} items={s.rocks} />
      <Instanced geometry={REED} material={foliage} items={s.reeds} castShadow={false} />
      <Instanced geometry={FLOWER} material={foliage} items={s.flowers} castShadow={false} />
    </group>
  );
}

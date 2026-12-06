import * as THREE from "three";
import { SEASON_PALETTES } from "@/lib/world/seasons";
import { useSeasonBlend } from "./director";

const spring = SEASON_PALETTES.spring;
const std = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, ...extra });

/**
 * Materials whose look changes with the season. Shared by many meshes, so a
 * single colour update per frame (during transitions) restyles all of them.
 */
export const SEASONAL_MATS = {
  water: std(spring.water, { transparent: true, opacity: spring.waterOpacity, roughness: spring.waterRoughness, metalness: 0.05 }),
  hedge: std(spring.hedge),
  gardenLeaf: std(spring.gardenLeaf),
  lily: std(spring.lily),
  rose: std(spring.rose),
  /** Fades in on roofs, beds and benches in winter. */
  snow: std("#f6f9fb", { roughness: 0.95, transparent: true, opacity: 0, depthWrite: true }),
};
SEASONAL_MATS.snow.visible = false;

type MatState = {
  water: THREE.Color;
  waterOpacity: number;
  waterRoughness: number;
  hedge: THREE.Color;
  gardenLeaf: THREE.Color;
  lily: THREE.Color;
  rose: THREE.Color;
  snow: number;
};

/** Mount inside <Canvas>; keeps SEASONAL_MATS in sync with the season. */
export function SeasonalMaterials() {
  const M = SEASONAL_MATS;
  useSeasonBlend<MatState>(
    () => ({
      water: M.water.color.clone(),
      waterOpacity: M.water.opacity,
      waterRoughness: M.water.roughness,
      hedge: M.hedge.color.clone(),
      gardenLeaf: M.gardenLeaf.color.clone(),
      lily: M.lily.color.clone(),
      rose: M.rose.color.clone(),
      snow: M.snow.opacity,
    }),
    (p) => ({
      water: new THREE.Color(p.water),
      waterOpacity: p.waterOpacity,
      waterRoughness: p.waterRoughness,
      hedge: new THREE.Color(p.hedge),
      gardenLeaf: new THREE.Color(p.gardenLeaf),
      lily: new THREE.Color(p.lily),
      rose: new THREE.Color(p.rose),
      snow: p.snow,
    }),
    (a, b, t) => {
      M.water.color.lerpColors(a.water, b.water, t);
      M.water.opacity = THREE.MathUtils.lerp(a.waterOpacity, b.waterOpacity, t);
      M.water.roughness = THREE.MathUtils.lerp(a.waterRoughness, b.waterRoughness, t);
      M.hedge.color.lerpColors(a.hedge, b.hedge, t);
      M.gardenLeaf.color.lerpColors(a.gardenLeaf, b.gardenLeaf, t);
      M.lily.color.lerpColors(a.lily, b.lily, t);
      M.rose.color.lerpColors(a.rose, b.rose, t);
      const snow = THREE.MathUtils.lerp(a.snow, b.snow, t);
      M.snow.opacity = snow;
      M.snow.visible = snow > 0.01;
    },
  );
  return null;
}

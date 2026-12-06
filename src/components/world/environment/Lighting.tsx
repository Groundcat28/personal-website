import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SEASON_PALETTES, type SeasonPalette } from "@/lib/world/seasons";
import { useSeasonBlend } from "../seasons/director";
import { WORLD_TARGET } from "./CameraRig";

type LightState = {
  sky: THREE.Color;
  fog: THREE.Color;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemi: number;
  ambientColor: THREE.Color;
  ambient: number;
  sunColor: THREE.Color;
  sun: number;
  sunPos: THREE.Vector3;
};

const fromPalette = (p: SeasonPalette): LightState => ({
  sky: new THREE.Color(p.sky),
  fog: new THREE.Color(p.fog),
  hemiSky: new THREE.Color(p.hemiSky),
  hemiGround: new THREE.Color(p.hemiGround),
  hemi: p.hemiIntensity,
  ambientColor: new THREE.Color(p.ambientColor),
  ambient: p.ambientIntensity,
  sunColor: new THREE.Color(p.sunColor),
  sun: p.sunIntensity,
  sunPos: new THREE.Vector3(WORLD_TARGET[0] + p.sunOffset[0], p.sunOffset[1], WORLD_TARGET[2] + p.sunOffset[2]),
});

const lerp = THREE.MathUtils.lerp;
const INITIAL = fromPalette(SEASON_PALETTES.spring);

/**
 * Sky, fog and lights. Each season sets the mood — fresh spring light, high
 * warm summer sun, low golden autumn sun, cool blue winter light — and the
 * values glide between seasons together with the landscape.
 */
export function Lighting() {
  const get = useThree((s) => s.get);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const initial = INITIAL;

  useEffect(() => {
    const light = sun.current;
    if (!light) return;
    light.target.position.set(...WORLD_TARGET);
    light.target.updateMatrixWorld();
  }, []);

  useSeasonBlend<LightState>(
    () => {
      const { scene } = get();
      return {
        sky: (scene.background as THREE.Color).clone(),
        fog: (scene.fog as THREE.Fog).color.clone(),
        hemiSky: hemi.current!.color.clone(),
        hemiGround: hemi.current!.groundColor.clone(),
        hemi: hemi.current!.intensity,
        ambientColor: ambient.current!.color.clone(),
        ambient: ambient.current!.intensity,
        sunColor: sun.current!.color.clone(),
        sun: sun.current!.intensity,
        sunPos: sun.current!.position.clone(),
      };
    },
    fromPalette,
    (a, b, t) => {
      const { scene } = get();
      if (scene.background instanceof THREE.Color) scene.background.lerpColors(a.sky, b.sky, t);
      if (scene.fog instanceof THREE.Fog) scene.fog.color.lerpColors(a.fog, b.fog, t);
      if (hemi.current) {
        hemi.current.color.lerpColors(a.hemiSky, b.hemiSky, t);
        hemi.current.groundColor.lerpColors(a.hemiGround, b.hemiGround, t);
        hemi.current.intensity = lerp(a.hemi, b.hemi, t);
      }
      if (ambient.current) {
        ambient.current.color.lerpColors(a.ambientColor, b.ambientColor, t);
        ambient.current.intensity = lerp(a.ambient, b.ambient, t);
      }
      if (sun.current) {
        sun.current.color.lerpColors(a.sunColor, b.sunColor, t);
        sun.current.intensity = lerp(a.sun, b.sun, t);
        sun.current.position.lerpVectors(a.sunPos, b.sunPos, t);
      }
    },
  );

  return (
    <>
      <hemisphereLight ref={hemi} args={[initial.hemiSky, initial.hemiGround, initial.hemi]} />
      <ambientLight ref={ambient} intensity={initial.ambient} color={initial.ambientColor} />
      <directionalLight
        ref={sun}
        position={initial.sunPos}
        intensity={initial.sun}
        color={initial.sunColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={1}
        shadow-camera-far={90}
      />
    </>
  );
}

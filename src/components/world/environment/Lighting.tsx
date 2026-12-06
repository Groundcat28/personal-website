import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { quality } from "@/lib/quality";
import { SEASON_PALETTES, type SeasonPalette } from "@/lib/world/seasons";
import { nightLive } from "../night/director";
import { useSeasonBlend } from "../seasons/director";
import { WORLD_TARGET } from "./CameraRig";

interface LightState {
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
}

const pos = (o: [number, number, number]) =>
  new THREE.Vector3(WORLD_TARGET[0] + o[0], o[1], WORLD_TARGET[2] + o[2]);

const dayState = (p: SeasonPalette): LightState => ({
  sky: new THREE.Color(p.sky),
  fog: new THREE.Color(p.fog),
  hemiSky: new THREE.Color(p.hemiSky),
  hemiGround: new THREE.Color(p.hemiGround),
  hemi: p.hemiIntensity,
  ambientColor: new THREE.Color(p.ambientColor),
  ambient: p.ambientIntensity,
  sunColor: new THREE.Color(p.sunColor),
  sun: p.sunIntensity,
  sunPos: pos(p.sunOffset),
});

const nightState = ({ night: n }: SeasonPalette): LightState => ({
  sky: new THREE.Color(n.sky),
  fog: new THREE.Color(n.fog),
  hemiSky: new THREE.Color(n.hemiSky),
  hemiGround: new THREE.Color(n.hemiGround),
  hemi: n.hemiIntensity,
  ambientColor: new THREE.Color(n.ambientColor),
  ambient: n.ambientIntensity,
  sunColor: new THREE.Color(n.moonColor),
  sun: n.moonIntensity,
  sunPos: pos(n.moonOffset),
});

const clone = (s: LightState): LightState => ({
  ...s,
  sky: s.sky.clone(),
  fog: s.fog.clone(),
  hemiSky: s.hemiSky.clone(),
  hemiGround: s.hemiGround.clone(),
  ambientColor: s.ambientColor.clone(),
  sunColor: s.sunColor.clone(),
  sunPos: s.sunPos.clone(),
});

const lerp = THREE.MathUtils.lerp;
function mix(out: LightState, a: LightState, b: LightState, t: number) {
  out.sky.lerpColors(a.sky, b.sky, t);
  out.fog.lerpColors(a.fog, b.fog, t);
  out.hemiSky.lerpColors(a.hemiSky, b.hemiSky, t);
  out.hemiGround.lerpColors(a.hemiGround, b.hemiGround, t);
  out.hemi = lerp(a.hemi, b.hemi, t);
  out.ambientColor.lerpColors(a.ambientColor, b.ambientColor, t);
  out.ambient = lerp(a.ambient, b.ambient, t);
  out.sunColor.lerpColors(a.sunColor, b.sunColor, t);
  out.sun = lerp(a.sun, b.sun, t);
  out.sunPos.lerpVectors(a.sunPos, b.sunPos, t);
  return out;
}

const INITIAL = dayState(SEASON_PALETTES.spring);

/**
 * Sky, fog and lights. Each season defines a day mood and a night mood; the
 * season blend and the day/night value combine every frame, so all eight
 * combinations (and every transition between them) are continuous.
 */
export function Lighting() {
  const get = useThree((s) => s.get);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);

  // current season-blended day & night states
  const states = useRef({
    day: dayState(SEASON_PALETTES.spring),
    night: nightState(SEASON_PALETTES.spring),
    out: clone(INITIAL),
  });

  useEffect(() => {
    const light = sun.current;
    if (!light) return;
    light.target.position.set(...WORLD_TARGET);
    light.target.updateMatrixWorld();
  }, []);

  useSeasonBlend<{ day: LightState; night: LightState }>(
    () => ({ day: clone(states.current.day), night: clone(states.current.night) }),
    (p) => ({ day: dayState(p), night: nightState(p) }),
    (a, b, t) => {
      mix(states.current.day, a.day, b.day, t);
      mix(states.current.night, a.night, b.night, t);
    },
  );

  useFrame(() => {
    const s = states.current;
    const o = mix(s.out, s.day, s.night, nightLive.value);
    const { scene } = get();
    if (scene.background instanceof THREE.Color) scene.background.copy(o.sky);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(o.fog);
    if (hemi.current) {
      hemi.current.color.copy(o.hemiSky);
      hemi.current.groundColor.copy(o.hemiGround);
      hemi.current.intensity = o.hemi;
    }
    if (ambient.current) {
      ambient.current.color.copy(o.ambientColor);
      ambient.current.intensity = o.ambient;
    }
    if (sun.current) {
      sun.current.color.copy(o.sunColor);
      sun.current.intensity = o.sun;
      sun.current.position.copy(o.sunPos);
    }
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={[INITIAL.hemiSky, INITIAL.hemiGround, INITIAL.hemi]} />
      <ambientLight ref={ambient} intensity={INITIAL.ambient} color={INITIAL.ambientColor} />
      <directionalLight
        ref={sun}
        position={INITIAL.sunPos}
        intensity={INITIAL.sun}
        color={INITIAL.sunColor}
        castShadow
        shadow-mapSize={[quality().shadowMapSize, quality().shadowMapSize]}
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

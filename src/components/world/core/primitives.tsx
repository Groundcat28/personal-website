import { glowGlass } from "../night/nightMaterials";
import type * as THREE from "three";
import { coneGeo, cylinderGeo, prismGeo, sphereGeo, UNIT_BOX } from "./geometry";
import { mat } from "./materials";
import { SEASONAL_MATS } from "../seasons/seasonalMaterials";

export type V3 = [number, number, number];

interface Common {
  position?: V3;
  rotation?: V3;
  color?: string;
  material?: THREE.Material;
  cast?: boolean;
  receive?: boolean;
}

function useMat(color?: string, material?: THREE.Material) {
  return material ?? mat(color ?? "#ffffff");
}

/** Unit box scaled to `size` — the main building block for architecture. */
export function Box({ size = [1, 1, 1], position, rotation, color, material, cast = true, receive = true }: Common & { size?: V3 }) {
  return (
    <mesh
      geometry={UNIT_BOX}
      material={useMat(color, material)}
      position={position}
      rotation={rotation}
      scale={size}
      castShadow={cast}
      receiveShadow={receive}
    />
  );
}

export function Cyl({
  rt,
  rb,
  h,
  seg = 8,
  scale,
  position,
  rotation,
  color,
  material,
  cast = true,
  receive = true,
}: Common & { rt: number; rb?: number; h: number; seg?: number; scale?: V3 }) {
  return (
    <mesh
      geometry={cylinderGeo(rt, rb ?? rt, h, seg)}
      material={useMat(color, material)}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow={cast}
      receiveShadow={receive}
    />
  );
}

export function Cone({ r, h, seg = 8, position, rotation, color, material, cast = true, receive = true }: Common & { r: number; h: number; seg?: number }) {
  return (
    <mesh
      geometry={coneGeo(r, h, seg)}
      material={useMat(color, material)}
      position={position}
      rotation={rotation}
      castShadow={cast}
      receiveShadow={receive}
    />
  );
}

export function Ball({
  r,
  ws = 8,
  hs = 6,
  scale,
  position,
  rotation,
  color,
  material,
  cast = true,
  receive = true,
  half = false,
}: Common & { r: number; ws?: number; hs?: number; scale?: V3; half?: boolean }) {
  return (
    <mesh
      geometry={sphereGeo(r, ws, hs, 0, half ? Math.PI / 2 : Math.PI)}
      material={useMat(color, material)}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow={cast}
      receiveShadow={receive}
    />
  );
}

/** Gable prism; ridge runs along z by default. */
export function Prism({ w, h, len, position, rotation, color, material, cast = true, receive = true }: Common & { w: number; h: number; len: number }) {
  return (
    <mesh
      geometry={prismGeo(w, h, len)}
      material={useMat(color, material)}
      position={position}
      rotation={rotation}
      castShadow={cast}
      receiveShadow={receive}
    />
  );
}

/**
 * Pitched roof with overhang made of two slanted slabs plus a gable fill.
 * Ridge runs along x. Place the group at the top of the walls (y = 0 is
 * the eave line). `span` = wall depth on z, `length` = wall width on x.
 */
export function GableRoof({
  span,
  length,
  height,
  overhang = 0.25,
  thickness = 0.1,
  color,
  wallColor,
  position,
  rotation,
}: {
  span: number;
  length: number;
  height: number;
  overhang?: number;
  thickness?: number;
  color: string;
  wallColor: string;
  position?: V3;
  rotation?: V3;
}) {
  const half = span / 2 + overhang;
  const slope = Math.hypot(half, height);
  const angle = Math.atan2(height, half);
  const nx = Math.sin(angle) * (thickness / 2);
  const ny = Math.cos(angle) * (thickness / 2);
  return (
    <group position={position} rotation={rotation}>
      <Box
        size={[length + overhang * 1.4, thickness, slope]}
        position={[0, height / 2 + ny, half / 2 + nx]}
        rotation={[angle, 0, 0]}
        color={color}
      />
      <Box
        size={[length + overhang * 1.4, thickness, slope]}
        position={[0, height / 2 + ny, -half / 2 - nx]}
        rotation={[-angle, 0, 0]}
        color={color}
      />
      {/* winter snow on both slopes (fades in with the season) */}
      {[1, -1].map((side) => (
        <Box
          key={side}
          size={[length + overhang * 1.2, 0.09, slope - 0.06]}
          position={[0, height / 2 + ny + Math.cos(angle) * (thickness / 2 + 0.045), side * (half / 2 + nx + Math.sin(angle) * (thickness / 2 + 0.045))]}
          rotation={[side * angle, 0, 0]}
          material={SEASONAL_MATS.snow}
          cast={false}
        />
      ))}
      {/* gable infill under the slabs */}
      <Prism w={span} h={height * (span / 2) / half} len={length} rotation={[0, Math.PI / 2, 0]} color={wallColor} />
    </group>
  );
}

/** Framed window set into a wall; faces +z. */
export function Window({
  w,
  h,
  position,
  rotation,
  frame = "#f8f5ee",
  glassColor = "#a9d0da",
  mullion = true,
}: {
  w: number;
  h: number;
  position: V3;
  rotation?: V3;
  frame?: string;
  glassColor?: string;
  mullion?: boolean;
}) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[w + 0.1, h + 0.1, 0.05]} color={frame} cast={false} />
      <Box size={[w, h, 0.06]} position={[0, 0, 0.01]} material={glowGlass(glassColor)} cast={false} />
      {mullion && (
        <>
          <Box size={[0.04, h, 0.08]} position={[0, 0, 0.02]} color={frame} cast={false} />
          <Box size={[w, 0.04, 0.08]} position={[0, 0, 0.02]} color={frame} cast={false} />
        </>
      )}
    </group>
  );
}

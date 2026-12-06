import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";

/** The point the overview camera looks at. */
export const WORLD_TARGET: [number, number, number] = [-1.6, 0, -1.5];

const FOV = 30;
const ELEVATION = THREE.MathUtils.degToRad(27);
const AZIMUTH = THREE.MathUtils.degToRad(8);

/** How much of the world must stay visible (world units at the target). */
const FRAME = {
  landscape: { width: 40, height: 25 },
  portrait: { width: 21, height: 30 },
};

/** Fraction of the viewport height the scene is shifted down by. */
const LENS_SHIFT = { landscape: 0.12, portrait: 0.04 };

/**
 * Fixed, composed overview camera. Distance is derived from the viewport so
 * the whole village stays framed on any screen; a very small pointer
 * parallax adds life without moving the composition.
 */
export function CameraRig({ parallax = 0.6 }: { parallax?: number }) {
  const get = useThree((s) => s.get);
  const size = useThree((s) => s.size);

  const distance = useMemo(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const frame = aspect < 1 ? FRAME.portrait : FRAME.landscape;
    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    return Math.max(frame.height / 2 / t, frame.width / 2 / (t * aspect));
  }, [size.width, size.height]);

  const basePos = useMemo(() => {
    const horizontal = Math.cos(ELEVATION) * distance;
    return new THREE.Vector3(
      WORLD_TARGET[0] + Math.sin(AZIMUTH) * horizontal,
      WORLD_TARGET[1] + Math.sin(ELEVATION) * distance,
      WORLD_TARGET[2] + Math.cos(AZIMUTH) * horizontal,
    );
  }, [distance]);

  const target = useMemo(() => new THREE.Vector3(...WORLD_TARGET), []);

  useLayoutEffect(() => {
    const { camera: cam, scene } = get();
    const camera = cam as THREE.PerspectiveCamera;
    camera.fov = FOV;
    camera.near = 1;
    camera.far = distance * 4;
    camera.position.copy(basePos);
    camera.lookAt(target);
    // vertical lens shift: the village sits low in the frame, hills + sky above
    const shift = size.width < size.height ? LENS_SHIFT.portrait : LENS_SHIFT.landscape;
    camera.setViewOffset(size.width, size.height, 0, -size.height * shift, size.width, size.height);
    camera.updateProjectionMatrix();
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.near = distance * 0.95;
      scene.fog.far = distance * 2.3;
    }
  }, [get, basePos, target, distance, size.width, size.height]);

  const goal = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ pointer, camera }, delta) => {
    goal.set(
      basePos.x + pointer.x * parallax,
      basePos.y + pointer.y * parallax * 0.5,
      basePos.z,
    );
    camera.position.lerp(goal, 1 - Math.exp(-delta * 2));
    camera.lookAt(target);
  });

  return null;
}

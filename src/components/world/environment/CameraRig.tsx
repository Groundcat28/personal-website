import { useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useWorld } from "@/lib/store";
import { isSidePanel, PANEL } from "@/lib/ui";
import { getLocation } from "@/lib/world/layout";
import { terrainHeight } from "@/lib/world/terrain";

/** The point the overview camera looks at. */
export const WORLD_TARGET: [number, number, number] = [-1.6, 0, -1.5];

const FOV = 30;
const T = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const AZIMUTH = THREE.MathUtils.degToRad(8);

const OVERVIEW = {
  /** Steeper on portrait screens so the village fills more of the tall frame. */
  elevation: { landscape: THREE.MathUtils.degToRad(27), portrait: THREE.MathUtils.degToRad(42) },
  /** World units that must stay visible at the target (portrait: every building). */
  landscape: { width: 40, height: 25 },
  portrait: { width: 32, height: 30 },
  /** Vertical lens shift (fraction of viewport, negative = scene lower). */
  shift: { landscape: -0.12, portrait: -0.1 },
};

const FOCUS = {
  elevation: THREE.MathUtils.degToRad(30),
  /** World units around the building that must stay visible in the uncovered area. */
  width: 17,
  height: 11,
  mobileWidth: 10,
  mobileHeight: 8,
  lift: 1.1,
};

/** Smoothing time for camera moves (critically damped, ~seconds). */
const SMOOTH = 0.55;

const fitDistance = (width: number, height: number, aspect: number) =>
  Math.max(height / 2 / T, width / 2 / (T * aspect));

function orbit(target: THREE.Vector3, distance: number, elevation: number) {
  const horizontal = Math.cos(elevation) * distance;
  return new THREE.Vector3(
    target.x + Math.sin(AZIMUTH) * horizontal,
    target.y + Math.sin(elevation) * distance,
    target.z + Math.cos(AZIMUTH) * horizontal,
  );
}

/**
 * Overview camera + smooth focus transitions. When a location is active the
 * camera glides toward it and uses a lens shift so the building sits in the
 * area the content panel leaves uncovered (left on desktop, top on mobile).
 */
export function CameraRig({ parallax = 0.6 }: { parallax?: number }) {
  const get = useThree((s) => s.get);
  const size = useThree((s) => s.size);
  const active = useWorld((s) => s.active);

  const overviewDistance = useMemo(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const frame = aspect < 1 ? OVERVIEW.portrait : OVERVIEW.landscape;
    return fitDistance(frame.width, frame.height, aspect);
  }, [size.width, size.height]);

  const goal = useMemo(() => {
    const aspect = size.width / Math.max(size.height, 1);
    if (!active) {
      const target = new THREE.Vector3(...WORLD_TARGET);
      return {
        target,
        position: orbit(target, overviewDistance, aspect < 1 ? OVERVIEW.elevation.portrait : OVERVIEW.elevation.landscape),
        shift: new THREE.Vector2(0, aspect < 1 ? OVERVIEW.shift.portrait : OVERVIEW.shift.landscape),
        parallax: 1,
      };
    }
    const loc = getLocation(active);
    const [x, z] = loc.position;
    const target = new THREE.Vector3(x, terrainHeight(x, z) + FOCUS.lift, z);
    const shift = new THREE.Vector2();
    let distance: number;
    if (isSidePanel(size.width)) {
      // panel docked right: frame the building in the remaining left area
      const covered = PANEL.sideWidth(size.width) + PANEL.sideMargin;
      const visibleAspect = Math.max((size.width - covered) / size.height, 0.5);
      distance = fitDistance(FOCUS.width, FOCUS.height, visibleAspect);
      shift.x = covered / 2 / size.width;
    } else {
      // bottom sheet: frame the building in the strip between the top bar and the sheet
      const top = PANEL.mobileTopInset / size.height;
      const visibleH = Math.max(1 - PANEL.sheetFraction - PANEL.navHeight / size.height - top, 0.2);
      distance = Math.max(
        FOCUS.mobileHeight / 2 / (T * visibleH),
        FOCUS.mobileWidth / 2 / (T * aspect),
      );
      shift.y = 0.5 - (top + visibleH / 2);
    }
    return { target, position: orbit(target, distance, FOCUS.elevation), shift, parallax: 0.15 };
  }, [active, overviewDistance, size.width, size.height]);

  const state = useRef({ target: new THREE.Vector3(...WORLD_TARGET), shift: new THREE.Vector2(), ready: false });
  const desired = useMemo(() => new THREE.Vector3(), []);

  // static camera parameters; jump straight to the first pose on mount
  useLayoutEffect(() => {
    const { camera: cam, scene } = get();
    const camera = cam as THREE.PerspectiveCamera;
    camera.fov = FOV;
    camera.near = 1;
    camera.far = overviewDistance * 4;
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.near = overviewDistance * 0.95;
      scene.fog.far = overviewDistance * 2.3;
    }
    const s = state.current;
    if (!s.ready) {
      camera.position.copy(goal.position);
      s.target.copy(goal.target);
      s.shift.copy(goal.shift);
      s.ready = true;
    }
    camera.updateProjectionMatrix();
  }, [get, overviewDistance, goal]);

  useFrame(({ pointer, camera, size: sz }, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const s = state.current;
    const p = parallax * goal.parallax;
    desired.set(goal.position.x + pointer.x * p, goal.position.y + pointer.y * p * 0.5, goal.position.z);
    easing.damp3(cam.position, desired, SMOOTH, dt);
    easing.damp3(s.target, goal.target, SMOOTH, dt);
    easing.damp2(s.shift, goal.shift, SMOOTH, dt);
    cam.lookAt(s.target);
    cam.setViewOffset(sz.width, sz.height, s.shift.x * sz.width, s.shift.y * sz.height, sz.width, sz.height);
    cam.updateProjectionMatrix();
  });

  return null;
}

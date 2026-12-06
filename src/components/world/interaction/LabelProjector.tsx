import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { LOCATIONS, type LocationId } from "@/lib/world/layout";
import { terrainHeight } from "@/lib/world/terrain";
import { labelElements as elements } from "./labelRegistry";

const anchors = new Map<LocationId, THREE.Vector3>(
  LOCATIONS.map((l) => [
    l.id,
    new THREE.Vector3(l.position[0], terrainHeight(l.position[0], l.position[1]) + l.labelHeight, l.position[1]),
  ]),
);

/** Lives inside <Canvas>; mount it after the camera rig so it projects the final camera pose. */
export function LabelProjector() {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    for (const [id, el] of elements) {
      const anchor = anchors.get(id);
      if (!anchor) continue;
      v.copy(anchor).project(camera);
      const behind = v.z > 1;
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      el.style.visibility = behind ? "hidden" : "visible";
    }
  });
  return null;
}


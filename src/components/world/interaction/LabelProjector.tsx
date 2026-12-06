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

/** Default stem length (px) and spacing rules for the overlap pass. */
const STEM = 12;
const EDGE = 8;
const GAP_X = 6;
const GAP_Y = 4;

interface Placed {
  el: HTMLElement;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Pill centre x after clamping to the screen. */
  cx: number;
  /** Extra stem length pushing the pill upward. */
  lift: number;
  visible: boolean;
}

/**
 * Lives inside <Canvas>; mount it after the camera rig so it projects the final
 * camera pose. Each frame it projects every label anchor, keeps pills inside
 * the screen edges, and lifts labels that would overlap a nearer one.
 */
export function LabelProjector() {
  const v = useMemo(() => new THREE.Vector3(), []);
  const placed = useMemo<Placed[]>(() => [], []);

  useFrame(({ camera, size }) => {
    // 1. read: project anchors + measure pills (all reads before any writes)
    placed.length = 0;
    for (const [id, el] of elements) {
      const anchor = anchors.get(id);
      const pill = el.querySelector<HTMLElement>("[data-pill]");
      if (!anchor || !pill) continue;
      v.copy(anchor).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      const w = pill.offsetWidth;
      const h = pill.offsetHeight;
      const cx = Math.min(Math.max(x, EDGE + w / 2), size.width - EDGE - w / 2);
      placed.push({ el, x, y, w, h, cx, lift: 0, visible: v.z <= 1 });
    }

    // 2. resolve overlaps: nearer labels (lower on screen) keep their place,
    //    farther ones rise above them on a longer stem
    placed.sort((a, b) => b.y - a.y);
    for (let i = 0; i < placed.length; i++) {
      const p = placed[i];
      if (!p.visible) continue;
      for (let pass = 0; pass < 3; pass++) {
        let moved = false;
        for (let j = 0; j < i; j++) {
          const q = placed[j];
          if (!q.visible) continue;
          if (Math.abs(p.cx - q.cx) >= (p.w + q.w) / 2 + GAP_X) continue;
          const pBottom = p.y - STEM - 6 - p.lift;
          const qTop = q.y - STEM - 6 - q.lift - q.h;
          const pTop = pBottom - p.h;
          const qBottom = qTop + q.h;
          if (pBottom > qTop - GAP_Y && pTop < qBottom + GAP_Y) {
            p.lift += pBottom - (qTop - GAP_Y);
            moved = true;
          }
        }
        if (!moved) break;
      }
    }

    // 3. write
    for (const p of placed) {
      const s = p.el.style;
      s.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      s.visibility = p.visible ? "visible" : "hidden";
      s.setProperty("--dx", `${(p.cx - p.x).toFixed(1)}px`);
      s.setProperty("--stem", `${(STEM + p.lift).toFixed(1)}px`);
    }
  });
  return null;
}

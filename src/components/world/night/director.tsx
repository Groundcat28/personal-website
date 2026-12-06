import { useFrame } from "@react-three/fiber";
import { easing } from "maath";
import { useRef } from "react";
import { useWorld } from "@/lib/store";
import { applyNight } from "./nightMaterials";

/** 0 = full day, 1 = full night (smoothly damped). Read by lights, sky, particles. */
export const nightLive = { value: 0 };

/** Mount once inside <Canvas>, before anything that reads `nightLive`. */
export function NightDirector() {
  const night = useWorld((s) => s.night);
  const last = useRef(-1);
  useFrame((_, dt) => {
    easing.damp(nightLive, "value", night ? 1 : 0, 0.7, Math.min(dt, 0.05), Infinity, undefined, 0.0005);
    const v = nightLive.value;
    if (Math.abs(v - last.current) > 0.0005) {
      applyNight(v);
      last.current = v;
    }
  });
  return null;
}

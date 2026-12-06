"use client";

import dynamic from "next/dynamic";
import { LabelLayer } from "./interaction/LabelLayer";

/** WebGL scene is browser-only; keep Three.js out of the server render. */
const Scene = dynamic(() => import("./Scene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center">
      <p className="text-xs uppercase tracking-[0.4em] text-[#6f7f78] animate-pulse">
        Growing the world…
      </p>
    </div>
  ),
});

export function WorldCanvas() {
  return (
    <div className="absolute inset-0">
      <Scene />
      <LabelLayer />
    </div>
  );
}

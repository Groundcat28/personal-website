"use client";

import dynamic from "next/dynamic";
import { LabelLayer } from "./interaction/LabelLayer";

/** WebGL scene is browser-only; keep Three.js out of the server render. The <Loader> covers the download. */
const Scene = dynamic(() => import("./Scene"), { ssr: false });

export function WorldCanvas() {
  return (
    <div className="absolute inset-0">
      <Scene />
      <LabelLayer />
    </div>
  );
}

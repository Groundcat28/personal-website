"use client";

import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import { quality } from "@/lib/quality";
import { useWorld } from "@/lib/store";
import * as THREE from "three";
import { SPRING } from "@/lib/world/palette";
import { CameraRig } from "./environment/CameraRig";
import { Lighting } from "./environment/Lighting";
import { LabelProjector } from "./interaction/LabelProjector";
import { NightDirector } from "./night/director";
import { NightScenery } from "./night/NightScenery";
import { SeasonDirector } from "./seasons/director";
import { SeasonParticles } from "./seasons/SeasonParticles";
import { SeasonalMaterials } from "./seasons/seasonalMaterials";
import { World } from "./World";

/** Tells the interface the world is on screen (after a few rendered frames, once shaders have compiled). */
function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    if (frames.current > 3) return;
    if (++frames.current > 3) useWorld.getState().setReady();
  });
  return null;
}

export default function Scene() {
  const q = quality();
  const [dpr, setDpr] = useState(q.dpr);
  const select = useWorld((s) => s.select);
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, dpr]}
      camera={{ fov: 30, near: 1, far: 300, position: [0, 30, 40] }}
      gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, powerPreference: "high-performance" }}
      // clicking empty world while a panel is open returns to the overview
      onPointerMissed={() => {
        if (useWorld.getState().active) select(null);
      }}
      onCreated={({ gl, scene }) => {
        gl.toneMappingExposure = 1.0;
        // dev-only handle for automated checks (draw calls, triangles)
        if (process.env.NODE_ENV === "development") Object.assign(window, { __three: { gl, scene } });
      }}
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr(1);
          q.particles = Math.min(q.particles, 0.5);
        }}
        onIncline={() => setDpr(q.dpr)}
      />
      <AdaptiveDpr pixelated={false} />
      <color attach="background" args={[SPRING.sky]} />
      <fog attach="fog" args={[SPRING.fog, 45, 110]} />
      {/* the director must run before anything seasonal in each frame */}
      <SeasonDirector />
      <NightDirector />
      <SeasonalMaterials />
      <CameraRig />
      <Lighting />
      <World />
      <SeasonParticles />
      <NightScenery />
      <LabelProjector />
      <ReadySignal />
    </Canvas>
  );
}

"use client";

import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useState } from "react";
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

export default function Scene() {
  const [dpr, setDpr] = useState(1.75);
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
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.0;
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.75)} />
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
    </Canvas>
  );
}

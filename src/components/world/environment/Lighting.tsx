import { useEffect, useRef } from "react";
import * as THREE from "three";
import { WORLD_TARGET } from "./CameraRig";

/**
 * Spring daylight: soft sky/ground fill + warm low sun from the front-right
 * so building facades facing the camera are lit and shadows fall backward.
 */
export function Lighting() {
  const sun = useRef<THREE.DirectionalLight>(null);

  useEffect(() => {
    const light = sun.current;
    if (!light) return;
    light.target.position.set(...WORLD_TARGET);
    light.target.updateMatrixWorld();
  }, []);

  return (
    <>
      <hemisphereLight args={["#e4f1ff", "#9fbf86", 1.25]} />
      <ambientLight intensity={0.18} color="#fff6ea" />
      <directionalLight
        ref={sun}
        position={[WORLD_TARGET[0] + 16, 26, WORLD_TARGET[2] + 14]}
        intensity={2.6}
        color="#fff0d9"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={1}
        shadow-camera-far={90}
      />
    </>
  );
}

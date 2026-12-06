import { useGLTF } from "@react-three/drei";
import { asset } from "@/lib/asset";
import { Component, Suspense, useLayoutEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";

/**
 * Renders a Blender GLB when `url` is provided, otherwise (or if the file is
 * missing / fails to load) the procedural `fallback`. This lets each
 * building be upgraded to a hand-made model without touching the scene.
 */
export function ModelSlot({ url, fallback, scale = 1 }: { url?: string; fallback: ReactNode; scale?: number }) {
  if (!url) return <>{fallback}</>;
  return (
    <ModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GLBModel url={url} scale={scale} />
      </Suspense>
    </ModelErrorBoundary>
  );
}

function GLBModel({ url, scale }: { url: string; scale: number }) {
  const { scene } = useGLTF(asset(url));
  const object = useMemo(() => scene.clone(true), [scene]);
  useLayoutEffect(() => {
    object.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
  }, [object]);
  return <primitive object={object} scale={scale} />;
}

class ModelErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[ModelSlot] GLB failed to load, using procedural model.", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Rendering quality tier, decided once on the client from the device.
 * Phones and low-core machines get a lighter world: lower pixel ratio,
 * a smaller shadow map and fewer particles. The PerformanceMonitor in the
 * scene can lower `particles` further at runtime if frames drop.
 */
export interface Quality {
  low: boolean;
  /** Max device-pixel-ratio. */
  dpr: number;
  shadowMapSize: number;
  /** Fraction of each particle system's count that is simulated. */
  particles: number;
}

function detect(): Quality {
  if (typeof window === "undefined") return { low: false, dpr: 1.75, shadowMapSize: 2048, particles: 1 };
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const low = small || cores <= 4 || memory <= 4;
  return low
    ? { low, dpr: 1.5, shadowMapSize: 1024, particles: 0.55 }
    : { low, dpr: 1.75, shadowMapSize: 2048, particles: 1 };
}

let current: Quality | null = null;
export const quality = (): Quality => (current ??= detect());

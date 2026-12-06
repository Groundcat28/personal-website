import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { quality } from "@/lib/quality";
import { mulberry32 } from "@/lib/world/noise";
import { nightLive } from "../night/director";
import { useSeasonBlend } from "./director";

/** Particle volume over the village (world units). */
const VOL = { minX: -24, maxX: 20, minZ: -20, maxZ: 15, top: 13 };

type Kind = "petals" | "pollen" | "leaves" | "snow" | "fireflies";

interface Spec {
  count: number;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  colors?: string[];
  fall: [number, number];
  drift: number;
  wind: number;
  tumble: number;
  scale: [number, number];
  /** Pollen hovers instead of falling. */
  hover?: boolean;
  /** Max hover height. */
  ceiling?: number;
  /** Only visible by day / by night. */
  time?: "day" | "night";
  /** Fireflies blink. */
  blink?: boolean;
}

const kite = (w: number, h: number) => {
  const s = new THREE.Shape();
  s.moveTo(0, h / 2);
  s.lineTo(w / 2, 0);
  s.lineTo(0, -h / 2);
  s.lineTo(-w / 2, 0);
  s.closePath();
  return new THREE.ShapeGeometry(s);
};

const leafMat = () =>
  new THREE.MeshStandardMaterial({ color: "#ffffff", side: THREE.DoubleSide, roughness: 0.8, transparent: true, opacity: 0 });

const SPECS: Record<Kind, Spec> = {
  petals: {
    count: 260,
    geometry: kite(0.16, 0.11),
    material: leafMat(),
    colors: ["#f7c4d2", "#f4b3c6", "#fbdbe3", "#ffffff"],
    fall: [0.25, 0.45],
    drift: 0.9,
    wind: 0.35,
    tumble: 2.2,
    scale: [0.8, 1.3],
  },
  pollen: {
    count: 180,
    geometry: new THREE.IcosahedronGeometry(0.05, 0),
    material: new THREE.MeshBasicMaterial({ color: "#fff4c2", transparent: true, opacity: 0 }),
    fall: [0, 0],
    drift: 0.6,
    wind: 0.15,
    tumble: 0,
    scale: [0.7, 1.4],
    hover: true,
    time: "day",
  },
  fireflies: {
    count: 140,
    geometry: new THREE.IcosahedronGeometry(0.06, 0),
    material: new THREE.MeshBasicMaterial({
      color: "#f6ffb0",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
    fall: [0, 0],
    drift: 0.5,
    wind: 0,
    tumble: 0,
    scale: [0.9, 1.6],
    hover: true,
    ceiling: 2.2,
    time: "night",
    blink: true,
  },
  leaves: {
    count: 300,
    geometry: kite(0.24, 0.16),
    material: leafMat(),
    colors: ["#e48a3c", "#d9652f", "#f0b54a", "#c9502e", "#e9a03f"],
    fall: [0.45, 0.8],
    drift: 1.1,
    wind: 0.5,
    tumble: 3,
    scale: [0.8, 1.3],
  },
  snow: {
    count: 1500,
    geometry: new THREE.IcosahedronGeometry(0.06, 0),
    material: new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 }),
    fall: [0.55, 1.05],
    drift: 0.35,
    wind: 0.15,
    tumble: 0,
    scale: [0.7, 1.5],
  },
};

function Particles({ kind, weight }: { kind: Kind; weight: { current: number } }) {
  const spec = SPECS[kind];
  const ref = useRef<THREE.InstancedMesh>(null);
  const sim = useMemo(() => {
    const r = mulberry32(kind.length * 977);
    const n = spec.count;
    const pos = new Float32Array(n * 3);
    const speed = new Float32Array(n);
    const phase = new Float32Array(n);
    const size = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = VOL.minX + r() * (VOL.maxX - VOL.minX);
      pos[i * 3 + 1] = spec.hover ? 0.3 + r() * ((spec.ceiling ?? 4) - 0.3) : r() * VOL.top;
      pos[i * 3 + 2] = VOL.minZ + r() * (VOL.maxZ - VOL.minZ);
      speed[i] = spec.fall[0] + r() * (spec.fall[1] - spec.fall[0]);
      phase[i] = r() * Math.PI * 2;
      size[i] = spec.scale[0] + r() * (spec.scale[1] - spec.scale[0]);
    }
    return { pos, speed, phase, size, rand: r };
  }, [kind, spec]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh || !spec.colors) return;
    const c = new THREE.Color();
    for (let i = 0; i < spec.count; i++) mesh.setColorAt(i, c.set(spec.colors[i % spec.colors.length]));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [spec]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock, camera }, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const n = nightLive.value;
    const w = weight.current * (spec.time === "night" ? n : spec.time === "day" ? 1 - n : 1);
    const mat = spec.material as THREE.MeshBasicMaterial;
    mat.opacity = Math.min(1, w * 1.4);
    mesh.visible = w > 0.005;
    if (!mesh.visible) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    const { pos, speed, phase, size, rand } = sim;
    const active = Math.max(1, Math.round(spec.count * quality().particles * Math.min(1, w * 1.2)));
    mesh.count = active;
    for (let i = 0; i < active; i++) {
      const k = i * 3;
      const ph = phase[i];
      if (spec.hover) {
        pos[k] += Math.sin(t * 0.3 + ph) * spec.drift * dt;
        pos[k + 1] += Math.cos(t * 0.5 + ph * 1.3) * 0.25 * dt;
        pos[k + 2] += Math.cos(t * 0.25 + ph) * spec.drift * dt;
        if (pos[k + 1] < 0.3) pos[k + 1] = 0.3;
        if (pos[k + 1] > (spec.ceiling ?? 4)) pos[k + 1] = spec.ceiling ?? 4;
      } else {
        pos[k] += (Math.sin(t * 0.8 + ph) * spec.drift + spec.wind) * dt;
        pos[k + 1] -= speed[i] * dt;
        pos[k + 2] += Math.cos(t * 0.6 + ph * 1.7) * spec.drift * 0.6 * dt;
        if (pos[k + 1] < -0.2) {
          pos[k] = VOL.minX + rand() * (VOL.maxX - VOL.minX);
          pos[k + 1] = VOL.top + rand() * 2;
          pos[k + 2] = VOL.minZ + rand() * (VOL.maxZ - VOL.minZ);
        }
      }
      if (pos[k] > VOL.maxX) pos[k] = VOL.minX;
      if (pos[k] < VOL.minX) pos[k] = VOL.maxX;
      dummy.position.set(pos[k], pos[k + 1], pos[k + 2]);
      if (spec.tumble) dummy.rotation.set(t * spec.tumble * 0.5 + ph, t * 0.7 + ph, t * spec.tumble * 0.3);
      // shrink particles that drift close to the camera (avoids huge flakes in close-ups)
      const near = THREE.MathUtils.smoothstep(dummy.position.distanceTo(camera.position), 5, 14);
      const pulse = spec.blink
        ? Math.max(0, Math.sin(t * 1.6 + ph * 3)) ** 2
        : spec.hover
          ? 0.75 + 0.25 * Math.sin(t * 2 + ph)
          : 1;
      const s = size[i] * pulse * near;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={ref}
      args={[spec.geometry, spec.material, spec.count]}
      frustumCulled={false}
      visible={false}
    />
  );
}

/** Falling petals, summer pollen, autumn leaves, snowfall and night fireflies, cross-faded by season and time. */
export function SeasonParticles() {
  const weights = useRef<Record<Kind, number>>({ petals: 0, pollen: 0, leaves: 0, snow: 0, fireflies: 0 });
  const refs = useMemo(
    () => ({
      petals: { current: 0 },
      pollen: { current: 0 },
      leaves: { current: 0 },
      snow: { current: 0 },
      fireflies: { current: 0 },
    }),
    [],
  );
  useSeasonBlend(
    () => ({ ...weights.current }),
    (p) => ({ ...p.particles }),
    (a, b, t) => {
      for (const k of Object.keys(refs) as Kind[]) {
        const v = a[k] + (b[k] - a[k]) * t;
        weights.current[k] = v;
        refs[k].current = v;
      }
    },
  );
  return (
    <group>
      {(Object.keys(SPECS) as Kind[]).map((k) => (
        <Particles key={k} kind={k} weight={refs[k]} />
      ))}
    </group>
  );
}

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type * as THREE from "three";
import { ARCH, SPRING } from "@/lib/world/palette";
import { waterMotion } from "../environment/Water";
import { lanternGlow } from "../core/materials";
import { nightMats } from "../night/nightMaterials";
import { SEASONAL_MATS } from "../seasons/seasonalMaterials";
import { Ball, Box, Cone, Cyl, type V3 } from "../core/primitives";

type Placed = { position?: V3; rotation?: number; scale?: number };

/** Park bench, seat facing +z. */
export function Bench({ position, rotation = 0, scale = 1 }: Placed) {
  const wood = ARCH.wood;
  const metal = ARCH.metal;
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      {[-0.08, 0.08].map((z) => (
        <Box key={z} size={[1.1, 0.05, 0.13]} position={[0, 0.36, z]} color={wood} />
      ))}
      <Box size={[1.12, 0.05, 0.32]} position={[0, 0.405, 0]} material={SEASONAL_MATS.snow} cast={false} />
      <Box size={[1.1, 0.12, 0.04]} position={[0, 0.58, -0.18]} rotation={[-0.15, 0, 0]} color={wood} />
      <Box size={[1.1, 0.1, 0.04]} position={[0, 0.74, -0.2]} rotation={[-0.15, 0, 0]} color={wood} />
      {[-0.46, 0.46].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Box size={[0.05, 0.36, 0.05]} position={[0, 0.18, 0.12]} color={metal} />
          <Box size={[0.05, 0.78, 0.05]} position={[0, 0.39, -0.17]} rotation={[-0.12, 0, 0]} color={metal} />
        </group>
      ))}
    </group>
  );
}

/** Lamp post with a warm lantern; glows and lights the ground at night. */
export function Lamp({ position, scale = 1 }: Placed) {
  const metal = "#4d5864";
  return (
    <group position={position} scale={scale}>
      <Cyl rt={0.1} rb={0.13} h={0.14} seg={6} position={[0, 0.07, 0]} color={metal} />
      <Cyl rt={0.035} rb={0.045} h={1.45} seg={6} position={[0, 0.8, 0]} color={metal} />
      <Box size={[0.2, 0.04, 0.2]} position={[0, 1.53, 0]} color={metal} />
      <Box size={[0.15, 0.22, 0.15]} position={[0, 1.66, 0]} material={lanternGlow()} cast={false} />
      <Cone r={0.17} h={0.14} seg={4} position={[0, 1.84, 0]} rotation={[0, Math.PI / 4, 0]} color={metal} />
      <Ball r={0.03} ws={5} hs={4} position={[0, 1.93, 0]} color={metal} />
      <LampGlow />
    </group>
  );
}

/** Night-only halo around the lantern + warm pool of light on the ground. */
function LampGlow() {
  const m = useMemo(() => nightMats(), []);
  return (
    <>
      <sprite material={m.halo} position={[0, 1.66, 0]} scale={[1.3, 1.3, 1.3]} renderOrder={5} />
      <mesh material={m.pool} position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={4}>
        <circleGeometry args={[2.1, 24]} />
      </mesh>
    </>
  );
}

/**
 * Arched wooden footbridge along local x. `length` spans bank to bank;
 * `rise` is the arch height above the end points.
 */
export function Bridge({ position, rotation = 0, length = 4, width = 1.1, rise = 0.55 }: Placed & { length?: number; width?: number; rise?: number }) {
  const planks = 14;
  const arch = (x: number) => rise * Math.cos((x / length) * Math.PI);
  const slope = (x: number) => -rise * (Math.PI / length) * Math.sin((x / length) * Math.PI);
  const items = Array.from({ length: planks }, (_, i) => {
    const x = -length / 2 + (i + 0.5) * (length / planks);
    return { x, y: arch(x), a: Math.atan(slope(x)) };
  });
  const postXs = [-length / 2 + 0.1, -length / 4, 0, length / 4, length / 2 - 0.1];
  const railSegs = 8;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {items.map((p, i) => (
        <Box
          key={i}
          size={[length / planks - 0.02, 0.07, width]}
          position={[p.x, p.y, 0]}
          rotation={[0, 0, p.a]}
          color={i % 2 ? ARCH.wood : "#d0a983"}
        />
      ))}
      {/* stringers */}
      {[-width / 2 + 0.06, width / 2 - 0.06].map((z) =>
        items.map((p, i) => (
          <Box key={`${z}-${i}`} size={[length / planks + 0.02, 0.12, 0.08]} position={[p.x, p.y - 0.08, z]} rotation={[0, 0, p.a]} color={ARCH.woodDark} />
        )),
      )}
      {[-width / 2, width / 2].map((z) => (
        <group key={z}>
          {postXs.map((x) => (
            <Box key={x} size={[0.07, 0.55, 0.07]} position={[x, arch(x) + 0.26, z]} color={ARCH.woodDark} />
          ))}
          {Array.from({ length: railSegs }, (_, i) => {
            const x0 = -length / 2 + 0.1 + (i * (length - 0.2)) / railSegs;
            const x1 = -length / 2 + 0.1 + ((i + 1) * (length - 0.2)) / railSegs;
            const xm = (x0 + x1) / 2;
            const y0 = arch(x0) + 0.52;
            const y1 = arch(x1) + 0.52;
            return (
              <Box key={i} size={[Math.hypot(x1 - x0, y1 - y0) + 0.02, 0.05, 0.06]} position={[xm, (y0 + y1) / 2, z]} rotation={[0, 0, Math.atan2(y1 - y0, x1 - x0)]} color={ARCH.wood} />
            );
          })}
        </group>
      ))}
    </group>
  );
}

/** Small wooden jetty running along local -x into the water. */
export function Dock({ position, rotation = 0, length = 2.2 }: Placed & { length?: number }) {
  const n = Math.round(length / 0.25);
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {Array.from({ length: n }, (_, i) => (
        <Box key={i} size={[0.22, 0.06, 0.9]} position={[-i * 0.25, 0.12, 0]} color={i % 2 ? ARCH.wood : "#d0a983"} />
      ))}
      {[0.2, -length + 0.2].map((x) =>
        [-0.4, 0.4].map((z) => (
          <Cyl key={`${x}${z}`} rt={0.05} h={0.9} seg={6} position={[x, -0.2, z]} color={ARCH.woodDark} />
        )),
      )}
    </group>
  );
}

/** Little rowboat that bobs on the lake. */
export function Boat({ position, rotation = 0 }: Placed) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    const amp = waterMotion.amp; // frozen in winter
    ref.current.position.y = (position?.[1] ?? 0) + Math.sin(t * 1.2) * 0.03 * amp;
    ref.current.rotation.z = Math.sin(t * 0.9) * 0.04 * amp;
  });
  return (
    <group ref={ref} position={position} rotation={[0, rotation, 0]} userData={{ dynamic: true }}>
      <Ball r={0.5} ws={8} hs={4} scale={[1.6, 0.55, 0.75]} rotation={[Math.PI, 0, 0]} half color="#d88a73" />
      <Cyl rt={0.81} h={0.04} seg={8} scale={[1, 1, 0.47]} position={[0, 0.01, 0]} color={ARCH.white} rotation={[0, 0, 0]} />
      <Box size={[0.12, 0.05, 0.62]} position={[0.15, 0.02, 0]} color={ARCH.wood} />
      <Box size={[0.9, 0.025, 0.05]} position={[0.1, 0.06, 0.28]} rotation={[0, 0.25, 0.1]} color={ARCH.woodDark} />
    </group>
  );
}

const PADS: [number, number, number, boolean][] = [
  [-8.6, 8.4, 0.28, true],
  [-8.1, 8.9, 0.2, false],
  [-9.2, 7.8, 0.22, false],
  [-5.2, 5.4, 0.25, true],
  [-4.8, 5.9, 0.18, false],
  [-9.8, 6.0, 0.2, false],
];

export function LilyPads({ y }: { y: number }) {
  return (
    <group>
      {PADS.map(([x, z, r, flower], i) => (
        <group key={i} position={[x, y + 0.03, z]} rotation={[0, i * 1.7, 0]}>
          <Cyl rt={r} h={0.02} seg={7} material={SEASONAL_MATS.lily} cast={false} />
          {flower && <Ball r={0.07} ws={5} hs={3} position={[0.05, 0.05, 0]} material={SEASONAL_MATS.rose} cast={false} />}
        </group>
      ))}
    </group>
  );
}

/** Plaza fountain. */
export function Fountain({ position }: Placed) {
  const water = SEASONAL_MATS.water;
  return (
    <group position={position}>
      <Cyl rt={1.0} rb={1.08} h={0.36} seg={10} position={[0, 0.18, 0]} color={ARCH.plinth} />
      <Cyl rt={0.86} h={0.05} seg={10} position={[0, 0.33, 0]} material={water} cast={false} />
      <Cyl rt={0.14} rb={0.2} h={0.75} seg={8} position={[0, 0.6, 0]} color={ARCH.cream} />
      <Cyl rt={0.42} rb={0.2} h={0.16} seg={10} position={[0, 0.98, 0]} color={ARCH.cream} />
      <Cyl rt={0.36} h={0.03} seg={10} position={[0, 1.06, 0]} material={water} cast={false} />
      <Cyl rt={0.07} rb={0.1} h={0.3} seg={6} position={[0, 1.2, 0]} color={ARCH.cream} />
      <Ball r={0.11} ws={6} hs={4} position={[0, 1.4, 0]} material={water} cast={false} />
    </group>
  );
}

/** Wooden flower bed full of instanced-colour blooms (deterministic). */
export function FlowerBed({ position, rotation = 0, size }: Placed & { size: [number, number] }) {
  const [w, d] = size;
  const cols = Math.max(2, Math.round(w / 0.24));
  const rows = Math.max(2, Math.round(d / 0.24));
  const blooms: { x: number; z: number; c: string; h: number }[] = [];
  let k = Math.round(w * 13 + d * 7);
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      k = (k * 9301 + 49297) % 233280;
      const r = k / 233280;
      const band = Math.floor((i / cols) * 3 + (r - 0.5) * 0.8);
      const c = SPRING.flowers[(band * 2 + (j % 2)) % SPRING.flowers.length];
      blooms.push({
        x: -w / 2 + (i + 0.5) * (w / cols) + (r - 0.5) * 0.08,
        z: -d / 2 + (j + 0.5) * (d / rows) + (r - 0.5) * 0.08,
        c,
        h: 0.3 + r * 0.1,
      });
    }
  }
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Box size={[w + 0.14, 0.22, d + 0.14]} position={[0, 0.11, 0]} color={ARCH.woodDark} />
      <Box size={[w, 0.06, d]} position={[0, 0.22, 0]} color={ARCH.soil} />
      {/* winter: a soft snow blanket covers the bed */}
      <Box size={[w + 0.06, 0.22, d + 0.06]} position={[0, 0.34, 0]} material={SEASONAL_MATS.snow} cast={false} />
      {blooms.map((b, i) => (
        <group key={i} position={[b.x, b.h, b.z]}>
          <Ball r={0.11} ws={5} hs={3} position={[0, -0.06, 0]} material={SEASONAL_MATS.gardenLeaf} cast={false} />
          <Ball r={0.07} ws={5} hs={3} position={[0, 0.03, 0]} color={b.c} cast={false} />
        </group>
      ))}
    </group>
  );
}

/** Rose arch over the garden path. */
export function RoseArch({ position, rotation = 0 }: Placed) {
  const span = 0.75;
  const roses = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 12) * Math.PI;
    return [Math.cos(a) * span, 1.35 + Math.sin(a) * span] as const;
  });
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[-span, span].map((x) => (
        <Box key={x} size={[0.07, 1.35, 0.07]} position={[x, 0.675, 0]} color={ARCH.white} />
      ))}
      {roses.slice(0, -1).map(([x, y], i) => {
        const [x2, y2] = roses[i + 1];
        return (
          <Box key={i} size={[Math.hypot(x2 - x, y2 - y) + 0.02, 0.06, 0.06]} position={[(x + x2) / 2, (y + y2) / 2, 0]} rotation={[0, 0, Math.atan2(y2 - y, x2 - x)]} color={ARCH.white} />
        );
      })}
      {roses.map(([x, y], i) => (
        <group key={i} position={[x, y, 0]}>
          <Ball r={0.14} ws={5} hs={4} material={SEASONAL_MATS.gardenLeaf} />
          <Ball r={0.07} ws={5} hs={3} position={[0.04, 0.06, 0.1]} material={SEASONAL_MATS.rose} cast={false} />
        </group>
      ))}
      {[-span, span].map((x) =>
        [0.35, 0.8].map((y) => (
          <group key={`${x}${y}`} position={[x, y, 0]}>
            <Ball r={0.12} ws={5} hs={4} material={SEASONAL_MATS.gardenLeaf} />
            <Ball r={0.06} ws={5} hs={3} position={[0, 0.05, 0.09]} material={SEASONAL_MATS.rose} cast={false} />
          </group>
        )),
      )}
    </group>
  );
}

/** Potted plant / greenhouse foliage. */
export function Plant({ position, scale = 1, color = "#7cbc68", pot = true, bloom }: Placed & { color?: string; pot?: boolean; bloom?: string }) {
  return (
    <group position={position} scale={scale}>
      {pot && <Cyl rt={0.18} rb={0.13} h={0.26} seg={7} position={[0, 0.13, 0]} color="#cf8a6d" />}
      <Ball r={0.26} ws={6} hs={4} position={[0, 0.42, 0]} color={color} />
      <Ball r={0.18} ws={5} hs={4} position={[0.14, 0.58, 0.05]} color={color} />
      {bloom && <Ball r={0.07} ws={5} hs={3} position={[-0.08, 0.66, 0.1]} color={bloom} cast={false} />}
    </group>
  );
}

/** Stacked crates. */
export function Crate({ position, rotation = 0, size = 0.45 }: Placed & { size?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Box size={[size, size, size]} position={[0, size / 2, 0]} color="#c89c70" />
      <Box size={[size + 0.02, 0.05, size + 0.02]} position={[0, size - 0.04, 0]} color={ARCH.woodDark} />
      <Box size={[size + 0.02, 0.05, size + 0.02]} position={[0, 0.04, 0]} color={ARCH.woodDark} />
    </group>
  );
}

export function Barrel({ position }: Placed) {
  return (
    <group position={position}>
      <Cyl rt={0.2} rb={0.2} h={0.5} seg={8} position={[0, 0.25, 0]} color="#b07c55" />
      <Cyl rt={0.215} h={0.04} seg={8} position={[0, 0.12, 0]} color={ARCH.metal} />
      <Cyl rt={0.215} h={0.04} seg={8} position={[0, 0.38, 0]} color={ARCH.metal} />
    </group>
  );
}

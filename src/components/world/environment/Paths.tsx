import { useMemo } from "react";
import * as THREE from "three";
import { PLAZA } from "@/lib/world/layout";
import { mulberry32 } from "@/lib/world/noise";
import { pickBySeed } from "@/lib/world/seasons";
import { PATH_POLYLINES, terrainHeight } from "@/lib/world/terrain";
import { jitter } from "../core/geometry";
import { SeasonalInstanced, type SeasonalItem, type SeasonLook } from "../seasons/SeasonalInstanced";
import { mat } from "../core/materials";

const stoneGeo = jitter(new THREE.CylinderGeometry(0.5, 0.55, 0.12, 7).toNonIndexed(), 0.05, 4);

const stoneLook: SeasonLook<SeasonalItem> = (p, it) => ({ color: pickBySeed(p.stone, it.seed) });

/** Instanced flagstones along every path plus a paved plaza. */
export function Paths() {
  const items = useMemo(() => {
    const rand = mulberry32(2024);
    const out: SeasonalItem[] = [];

    const place = (x: number, z: number, s: number) => {
      out.push({
        position: [x, terrainHeight(x, z) + 0.03, z],
        rotation: [0, rand() * Math.PI, 0],
        scale: [s, 1, s * (0.8 + rand() * 0.3)],
        seed: rand(),
      });
    };

    // paths: walk each polyline at fixed spacing, two staggered stones abreast
    for (const { points } of PATH_POLYLINES) {
      let carry = 0;
      for (let i = 0; i < points.length - 1; i++) {
        const [ax, az] = points[i];
        const [bx, bz] = points[i + 1];
        const len = Math.hypot(bx - ax, bz - az);
        const nx = -(bz - az) / len;
        const nz = (bx - ax) / len;
        let t = carry;
        while (t < len) {
          const k = t / len;
          const x = ax + (bx - ax) * k;
          const z = az + (bz - az) * k;
          // staggered stepping stones, alternating sides of the centre-line
          const side = (Math.floor(t / 0.36) % 2 === 0 ? 1 : -1) * (0.17 + rand() * 0.07);
          place(x + nx * side, z + nz * side, 0.34 + rand() * 0.1);
          if (rand() < 0.25) place(x - nx * side * 1.6, z - nz * side * 1.6, 0.2 + rand() * 0.06);
          t += 0.36;
        }
        carry = t - len;
      }
    }

    // plaza: concentric rings of flagstones
    const [cx, cz] = PLAZA.center;
    for (let ring = 1.3; ring <= PLAZA.radius + 0.1; ring += 0.42) {
      const count = Math.round((Math.PI * 2 * ring) / 0.45);
      const phase = rand() * Math.PI;
      for (let i = 0; i < count; i++) {
        const a = phase + (i / count) * Math.PI * 2;
        place(cx + Math.cos(a) * ring, cz + Math.sin(a) * ring, 0.38 + rand() * 0.06);
      }
    }
    return out;
  }, []);

  return (
    <SeasonalInstanced geometry={stoneGeo} material={mat("#ffffff", { roughness: 0.9 })} items={items} look={stoneLook} castShadow={false} />
  );
}

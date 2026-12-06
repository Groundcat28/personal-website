import * as THREE from "three";
import { jitter, mergeParts } from "../core/geometry";

/**
 * Shared low-poly vegetation geometry. Each is built once and drawn through
 * instancing, so 1000 trees cost only a few draw calls.
 */
const ico = (r: number) => new THREE.IcosahedronGeometry(r, 0);

export const TRUNK = (() => {
  const g = new THREE.CylinderGeometry(0.09, 0.15, 1.1, 5).toNonIndexed();
  g.translate(0, 0.55, 0);
  g.computeVertexNormals();
  return g;
})();

export const ROUND_CROWN = jitter(
  mergeParts([
    { geo: ico(0.78), at: [0, 1.55, 0] },
    { geo: ico(0.52), at: [0.42, 1.25, 0.2] },
    { geo: ico(0.48), at: [-0.36, 1.3, -0.18] },
  ]),
  0.1,
  11,
);

export const BLOSSOM_CROWN = jitter(
  mergeParts([
    { geo: ico(0.7), at: [0, 1.6, 0], scale: [1.15, 0.85, 1.1] },
    { geo: ico(0.55), at: [0.55, 1.4, 0.15] },
    { geo: ico(0.5), at: [-0.5, 1.45, 0.2] },
    { geo: ico(0.46), at: [0.05, 1.35, -0.5] },
  ]),
  0.1,
  12,
);

export const PINE_CROWN = jitter(
  mergeParts([
    { geo: new THREE.ConeGeometry(0.78, 1.1, 6), at: [0, 1.05, 0] },
    { geo: new THREE.ConeGeometry(0.6, 0.95, 6), at: [0, 1.65, 0] },
    { geo: new THREE.ConeGeometry(0.4, 0.85, 6), at: [0, 2.2, 0] },
  ]),
  0.06,
  13,
);

export const BUSH = jitter(
  mergeParts([
    { geo: ico(0.42), at: [0, 0.28, 0] },
    { geo: ico(0.32), at: [0.34, 0.2, 0.1] },
    { geo: ico(0.3), at: [-0.3, 0.2, -0.08] },
  ]),
  0.06,
  14,
);

export const ROCK = (() => {
  const g = new THREE.DodecahedronGeometry(0.5, 0);
  g.scale(1, 0.62, 0.9);
  return jitter(g, 0.14, 15);
})();

export const FLOWER = (() => {
  const g = new THREE.OctahedronGeometry(0.075, 0);
  g.scale(1, 0.7, 1);
  g.computeVertexNormals();
  return g;
})();

export const REED = (() => {
  const g = mergeParts([
    { geo: new THREE.ConeGeometry(0.03, 0.7, 3), at: [0, 0.35, 0] },
    { geo: new THREE.ConeGeometry(0.03, 0.55, 3), at: [0.08, 0.27, 0.05] },
    { geo: new THREE.ConeGeometry(0.03, 0.6, 3), at: [-0.07, 0.3, -0.04] },
  ]);
  return g;
})();

/** Winter silhouette for deciduous trees: leader + angled branches + twigs. */
export const BARE_BRANCHES = (() => {
  const parts: THREE.BufferGeometry[] = [];
  const limb = (len: number, r: number, tilt: number, yaw: number, baseY: number, out = 0) => {
    const g = new THREE.CylinderGeometry(r * 0.45, r, len, 4).toNonIndexed();
    g.translate(0, len / 2, 0);
    g.rotateZ(tilt);
    g.rotateY(yaw);
    g.translate(Math.cos(yaw) * out, baseY, -Math.sin(yaw) * out);
    parts.push(g);
  };
  limb(0.9, 0.07, 0, 0, 1.0); // leader
  const yaws = [0.3, 1.5, 2.6, 3.8, 5.0];
  yaws.forEach((yaw, i) => {
    const base = 0.85 + (i % 3) * 0.18;
    limb(0.85 + (i % 2) * 0.2, 0.05, -0.75 - (i % 2) * 0.2, yaw, base);
    // a twig near the end of each branch
    limb(0.38, 0.025, -0.35, yaw + 0.5, base + 0.55, 0.45);
  });
  const merged = mergeParts(parts.map((geo) => ({ geo })));
  return merged;
})();

/** Snow caps sitting on the upper part of each pine tier. */
export const PINE_SNOW = (() => {
  const tiers: [number, number, number][] = [
    [0.78, 1.1, 1.05],
    [0.6, 0.95, 1.65],
    [0.4, 0.85, 2.2],
  ];
  return jitter(
    mergeParts(
      tiers.map(([r, h, y]) => {
        const capH = h * 0.55;
        const apex = y + h / 2;
        return { geo: new THREE.ConeGeometry(r * 0.6, capH, 6), at: [0, apex - capH / 2 + 0.03, 0] as [number, number, number] };
      }),
    ),
    0.03,
    16,
  );
})();

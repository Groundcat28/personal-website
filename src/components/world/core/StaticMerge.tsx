import { useLayoutEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Draw-call batching for hand-built models.
 *
 * The buildings and props are composed from dozens of small primitives so
 * they stay easy to edit, but every primitive is its own draw call (twice,
 * counting the shadow pass). After mount, this wrapper bakes all static
 * meshes beneath it into one merged mesh per material (+ shadow flags), and
 * hides the originals. Materials are shared, so seasonal / night updates
 * that mutate materials keep working on the merged result.
 *
 * Mark animated sub-trees with `userData={{ dynamic: true }}` to skip them.
 * Children must not change after mount (the procedural models don't).
 */
export function StaticMerge({ children }: { children: ReactNode }) {
  const root = useRef<THREE.Group>(null);

  useLayoutEffect(() => {
    const group = root.current;
    if (!group) return;
    group.updateWorldMatrix(true, true);
    const toLocal = new THREE.Matrix4().copy(group.matrixWorld).invert();

    // collect static meshes, grouped by everything that affects how they draw
    const buckets = new Map<string, { material: THREE.Material; cast: boolean; receive: boolean; order: number; meshes: THREE.Mesh[] }>();
    const visit = (o: THREE.Object3D) => {
      if (o.userData.dynamic || !o.visible) return;
      const m = o as THREE.Mesh;
      if (m.isMesh && !(o as THREE.InstancedMesh).isInstancedMesh && !Array.isArray(m.material)) {
        const key = `${m.material.uuid}|${m.castShadow}|${m.receiveShadow}|${m.renderOrder}`;
        let b = buckets.get(key);
        if (!b) buckets.set(key, (b = { material: m.material, cast: m.castShadow, receive: m.receiveShadow, order: m.renderOrder, meshes: [] }));
        b.meshes.push(m);
      }
      o.children.forEach(visit);
    };
    group.children.forEach(visit);

    const merged: THREE.Mesh[] = [];
    const hidden: THREE.Mesh[] = [];
    const rel = new THREE.Matrix4();
    for (const b of buckets.values()) {
      if (b.meshes.length < 2) continue;
      const needsUv = "map" in b.material && !!(b.material as THREE.MeshStandardMaterial).map;
      const withColor = b.material.vertexColors;
      const geos: THREE.BufferGeometry[] = [];
      let ok = true;
      for (const mesh of b.meshes) {
        let g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        // keep only the attributes the material uses, so every part is compatible
        const keep = ["position", "normal", ...(needsUv ? ["uv"] : []), ...(withColor ? ["color"] : [])];
        for (const name of Object.keys(g.attributes)) if (!keep.includes(name)) g.deleteAttribute(name);
        if (keep.some((k) => !g.getAttribute(k))) {
          ok = false;
          break;
        }
        g.morphAttributes = {};
        g.clearGroups();
        rel.multiplyMatrices(toLocal, mesh.matrixWorld);
        g = g.applyMatrix4(rel);
        geos.push(g);
      }
      const geometry = ok ? mergeGeometries(geos, false) : null;
      geos.forEach((g) => g.dispose());
      if (!geometry) continue;
      geometry.computeBoundingSphere();
      const mesh = new THREE.Mesh(geometry, b.material);
      mesh.castShadow = b.cast;
      mesh.receiveShadow = b.receive;
      mesh.renderOrder = b.order;
      mesh.matrixAutoUpdate = false;
      mesh.name = "merged";
      group.add(mesh);
      merged.push(mesh);
      for (const m of b.meshes) {
        m.visible = false;
        hidden.push(m);
      }
    }

    return () => {
      for (const m of merged) {
        group.remove(m);
        m.geometry.dispose();
      }
      for (const m of hidden) m.visible = true;
    };
  }, []);

  return <group ref={root}>{children}</group>;
}

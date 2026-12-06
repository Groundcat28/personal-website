import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { LOCATIONS, type LocationId } from "@/lib/world/layout";
import { mulberry32 } from "@/lib/world/noise";
import { PATH_POLYLINES, terrainHeight } from "@/lib/world/terrain";
import { WORLD_TARGET } from "../environment/CameraRig";
import { nightLive } from "./director";
import { nightMats, radial } from "./nightMaterials";

/* ------------------------------------------------------------------ */
/* Stars + moon                                                        */
/* ------------------------------------------------------------------ */

/**
 * The overview camera looks down at the valley; the "sky" it sees is the band
 * beyond the far hills. Stars and the moon are placed on a distant shell
 * along those view directions so they appear above the ridge line.
 */
const NOMINAL_CAMERA = (() => {
  const el = THREE.MathUtils.degToRad(27);
  const az = THREE.MathUtils.degToRad(8);
  const d = 47;
  const h = Math.cos(el) * d;
  return new THREE.Vector3(WORLD_TARGET[0] + Math.sin(az) * h, Math.sin(el) * d, WORLD_TARGET[2] + Math.cos(az) * h);
})();
const VIEW_YAW = Math.PI + THREE.MathUtils.degToRad(8); // looking toward -z

function skyPoint(yawDeg: number, pitchDeg: number, dist: number) {
  const yaw = VIEW_YAW + THREE.MathUtils.degToRad(yawDeg);
  const pitch = THREE.MathUtils.degToRad(pitchDeg);
  return new THREE.Vector3(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(yaw) * Math.cos(pitch),
  )
    .multiplyScalar(dist)
    .add(NOMINAL_CAMERA);
}

function Stars() {
  const { geometries, materials } = useMemo(() => {
    const r = mulberry32(42);
    const make = (n: number) => {
      const pts = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const p = skyPoint(-50 + r() * 100, -16 + Math.pow(r(), 0.8) * 9, 165 + r() * 10);
        pts.set([p.x, p.y, p.z], i * 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pts, 3));
      return g;
    };
    const mat = (size: number) =>
      new THREE.PointsMaterial({ color: "#fdf8ec", size, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false });
    return { geometries: [make(420), make(160)], materials: [mat(1.6), mat(2.6)] };
  }, []);

  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const n = nightLive.value;
    if (group.current) group.current.visible = n > 0.01;
    const t = clock.elapsedTime;
    materials[0].opacity = n * (0.75 + Math.sin(t * 1.7) * 0.15);
    materials[1].opacity = n * (0.7 + Math.sin(t * 1.1 + 2) * 0.3);
  });

  return (
    <group ref={group} visible={false}>
      {geometries.map((g, i) => (
        <points key={i} geometry={g} material={materials[i]} renderOrder={-1} />
      ))}
    </group>
  );
}

function Moon() {
  const group = useRef<THREE.Group>(null);
  const { disc, halo, position } = useMemo(
    () => ({
      disc: new THREE.MeshBasicMaterial({ color: "#fff6dc", transparent: true, opacity: 0, fog: false }),
      halo: new THREE.MeshBasicMaterial({
        color: "#cfdcff",
        map: radial(),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
      position: skyPoint(26, -9.9, 150),
    }),
    [],
  );
  useFrame(({ camera }) => {
    const g = group.current;
    if (!g) return;
    const n = nightLive.value;
    g.visible = n > 0.01;
    g.lookAt(camera.position);
    disc.opacity = n;
    halo.opacity = n * 0.6;
  });
  return (
    <group ref={group} position={position} visible={false}>
      <mesh material={halo} renderOrder={-1}>
        <planeGeometry args={[16, 16]} />
      </mesh>
      <mesh material={disc} renderOrder={0}>
        <circleGeometry args={[1.9, 28]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Building lights                                                     */
/* ------------------------------------------------------------------ */

/** Warm interior / porch light per location, in the building's local space. */
const LIGHTS: Record<LocationId, { at: [number, number, number]; intensity: number; color?: string }> = {
  origins: { at: [0, 1.4, 0], intensity: 9 },
  lab: { at: [0, 1.6, 2.0], intensity: 7 },
  workshop: { at: [-0.4, 1.4, 2.0], intensity: 7 },
  rink: { at: [0, 2.0, 0], intensity: 9, color: "#ffe2b8" },
  library: { at: [0, 1.7, 0], intensity: 7 },
  gallery: { at: [0, 1.6, 2.2], intensity: 7 },
};

function BuildingLights() {
  const refs = useRef<(THREE.PointLight | null)[]>([]);
  const lights = useMemo(
    () =>
      LOCATIONS.map((l) => {
        const cfg = LIGHTS[l.id];
        const c = Math.cos(l.rotation);
        const s = Math.sin(l.rotation);
        const [lx, ly, lz] = cfg.at;
        const x = l.position[0] + lx * c + lz * s;
        const z = l.position[1] - lx * s + lz * c;
        return { id: l.id, pos: [x, terrainHeight(l.position[0], l.position[1]) + ly, z] as [number, number, number], ...cfg };
      }),
    [],
  );
  useFrame(() => {
    const n = nightLive.value;
    lights.forEach((l, i) => {
      const light = refs.current[i];
      if (light) light.intensity = n * l.intensity;
    });
  });
  return (
    <>
      {lights.map((l, i) => (
        <pointLight
          key={l.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={l.pos}
          color={l.color ?? "#ffbd6b"}
          intensity={0}
          distance={9}
          decay={1.6}
        />
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Path markers                                                        */
/* ------------------------------------------------------------------ */

/**
 * Small solar-style markers along the paths: pale pebbles by day,
 * a trail of warm dots by night.
 */
function PathMarkers() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { geometry, matrices } = useMemo(() => {
    const geometry = new THREE.CylinderGeometry(0.05, 0.065, 0.14, 6);
    const list: THREE.Matrix4[] = [];
    const SPACING = 2.4;
    PATH_POLYLINES.forEach(({ points }, pi) => {
      let carry = SPACING * 0.5;
      let side = pi % 2 ? 1 : -1;
      for (let i = 0; i < points.length - 1; i++) {
        const [ax, az] = points[i];
        const [bx, bz] = points[i + 1];
        const len = Math.hypot(bx - ax, bz - az);
        const nx = -(bz - az) / len;
        const nz = (bx - ax) / len;
        let t = carry;
        while (t < len) {
          const k = t / len;
          const x = ax + (bx - ax) * k + nx * 0.62 * side;
          const z = az + (bz - az) * k + nz * 0.62 * side;
          list.push(new THREE.Matrix4().makeTranslation(x, terrainHeight(x, z) + 0.07, z));
          side *= -1;
          t += SPACING;
        }
        carry = t - len;
      }
    });
    return { geometry, matrices: list };
  }, []);

  const material = useMemo(() => nightMats().marker, []);
  return (
    <instancedMesh
      ref={(mesh) => {
        if (!mesh) return;
        ref.current = mesh;
        matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
      }}
      args={[geometry, material, matrices.length]}
    />
  );
}

/** Everything that only matters after dark. */
export function NightScenery() {
  return (
    <group name="night">
      <Stars />
      <Moon />
      <BuildingLights />
      <PathMarkers />
    </group>
  );
}

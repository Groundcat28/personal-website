/**
 * World layout — the single source of truth for where things are.
 *
 * Coordinate system (world units ≈ metres at miniature scale):
 *   +x → screen right, +z → toward the camera, +y → up.
 *
 * This file has no Three.js dependency so the UI layer (navigation, panels)
 * can import location metadata without pulling in the 3D bundle.
 */
import type { Vec2 } from "./noise";

export type LocationId =
  | "origins"
  | "lab"
  | "workshop"
  | "rink"
  | "library"
  | "gallery";

export interface WorldLocation {
  id: LocationId;
  /** Display name (navigation labels are added in Phase 2). */
  label: string;
  /** What stands there in the world. */
  structure: string;
  position: Vec2;
  /** Y-rotation in radians. The building's front faces local +z. */
  rotation: number;
  /** Radius of flattened ground around the structure. */
  padRadius: number;
  /** Height of the floating label above the ground. */
  labelHeight: number;
  /**
   * Invisible click/hover volume (cylinder). `offset` is in the building's
   * local space; `scale` stretches it into an ellipse (x, z).
   */
  hit: { radius: number; height: number; offset?: Vec2; scale?: Vec2 };
  /**
   * Optional Blender GLB that replaces the procedural model,
   * e.g. "/models/greenhouse.glb". Leave undefined to use the procedural one.
   */
  modelUrl?: string;
}

export const LOCATIONS: WorldLocation[] = [
  {
    id: "origins", label: "Origins", structure: "Greenhouse",
    position: [0, -1], rotation: 0, padRadius: 3.8,
    labelHeight: 4.2, hit: { radius: 2.9, height: 4.8 },
  },
  {
    id: "lab", label: "The Lab", structure: "Research building",
    position: [-6.5, -8], rotation: 0.35, padRadius: 3.4,
    labelHeight: 4.6, hit: { radius: 2.9, height: 4.2, offset: [0.6, 0] },
  },
  {
    id: "workshop", label: "The Workshop", structure: "Workshop",
    position: [9, -6], rotation: -0.45, padRadius: 3.4,
    labelHeight: 4.4, hit: { radius: 2.7, height: 3.8 },
  },
  {
    id: "rink", label: "The Rink", structure: "Skating rink",
    position: [10, 5], rotation: -0.25, padRadius: 4,
    labelHeight: 2.9, hit: { radius: 1, height: 1.6, offset: [0, -0.4], scale: [3.5, 2.9] },
  },
  {
    id: "library", label: "The Library", structure: "Reading pavilion",
    position: [-14.5, 2.5], rotation: 0.9, padRadius: 2.8,
    labelHeight: 4.8, hit: { radius: 2.3, height: 4.4 },
  },
  {
    id: "gallery", label: "The Gallery", structure: "Gallery pavilion",
    position: [1.5, -11.5], rotation: 0, padRadius: 3.2,
    labelHeight: 3.9, hit: { radius: 2.3, height: 3.6, offset: [0, 0.5] },
  },
];

export const getLocation = (id: LocationId) =>
  LOCATIONS.find((l) => l.id === id)!;

/** Lake: rotated ellipse. */
export const LAKE = {
  center: [-7, 7.2] as Vec2,
  radius: [4.6, 3.2] as Vec2,
  rotation: 0.2,
};

/** River centre-line, flowing from the back-left hills into the lake. */
export const RIVER: Vec2[] = [
  [-21, -60],
  [-20, -44],
  [-21, -32],
  [-19, -20],
  [-15.5, -10],
  [-12, -4],
  [-8.4, 4.6],
];

/** Wooden bridge carrying the library path across the river. */
export const BRIDGE = {
  center: [-10.3, 0] as Vec2,
  rotation: 0.4,
  length: 4.2,
  width: 1.1,
};

/** Paved plaza in front of the greenhouse. */
export const PLAZA = { center: [0, 3.4] as Vec2, radius: 2.3 };

/** Flower garden in front of the plaza. */
export const GARDEN = {
  center: [1.4, 8.6] as Vec2,
  halfSize: [3.6, 3] as Vec2,
  beds: [
    { position: [-1.3, 7.2] as Vec2, size: [1.1, 2.2] as Vec2, rotation: 0 },
    { position: [2.0, 6.9] as Vec2, size: [1.3, 2.2] as Vec2, rotation: 0 },
    { position: [3.8, 7.5] as Vec2, size: [1.3, 2.2] as Vec2, rotation: 0.08 },
    { position: [2.9, 10.2] as Vec2, size: [2.4, 1.2] as Vec2, rotation: -0.05 },
    { position: [-1.0, 10.3] as Vec2, size: [1.2, 1.7] as Vec2, rotation: 0.1 },
  ],
  arch: { position: [0.35, 8.6] as Vec2, rotation: 0.05 },
};

/** Stone path control points (smoothed with Catmull-Rom). */
export const PATHS: Vec2[][] = [
  // plaza → lab
  [[-1.6, 2.0], [-3.8, 0.4], [-5.2, -2.6], [-5.9, -5.6]],
  // plaza → workshop
  [[1.6, 2.0], [4.4, 1.0], [7.0, -1.4], [8.1, -3.7]],
  // workshop path → gallery
  [[4.6, 0.9], [4.3, -3.0], [3.2, -6.8], [1.7, -9.1]],
  // plaza → rink
  [[2.2, 3.9], [4.6, 4.7], [6.7, 5.0]],
  // plaza → bridge
  [[-2.2, 3.7], [-4.8, 2.6], [-7.0, 0.1], [-8.3, -0.7]],
  // bridge → library
  [[-12.3, 0.85], [-13.0, 1.4], [-13.4, 1.7]],
  // garden path (toward the viewer)
  [[0, 5.5], [0.3, 7.6], [0.7, 10.4], [1.4, 13.2]],
];

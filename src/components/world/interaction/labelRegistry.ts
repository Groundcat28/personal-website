import type { LocationId } from "@/lib/world/layout";

/**
 * Floating labels are ordinary DOM buttons in an overlay above the canvas
 * (accessible, crisp, and stacked correctly under the content panel).
 * LabelLayer registers each label element here; LabelProjector (inside the
 * canvas) moves them every frame to sit above their building. This avoids
 * one React root per label (drei <Html>), which is fragile under React 19
 * strict mode.
 */
export const labelElements = new Map<LocationId, HTMLElement>();

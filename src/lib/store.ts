import { create } from "zustand";
import type { LocationId } from "./world/layout";

/**
 * App-wide UI state shared by the 3D scene and the HTML interface.
 * (Season and day/night state will join this store in later phases.)
 */
interface WorldState {
  /** Location whose panel is open (camera focused on it), or null for overview. */
  active: LocationId | null;
  /** Location currently hovered — in 3D, via its label, or via the nav bar. */
  hovered: LocationId | null;
  select: (id: LocationId | null) => void;
  setHovered: (id: LocationId | null) => void;
  /** Clear hover only if it still belongs to `id` (avoids races between sources). */
  unhover: (id: LocationId) => void;
}

export const useWorld = create<WorldState>((set, get) => ({
  active: null,
  hovered: null,
  select: (id) => set({ active: id, hovered: null }),
  setHovered: (id) => set({ hovered: id }),
  unhover: (id) => {
    if (get().hovered === id) set({ hovered: null });
  },
}));

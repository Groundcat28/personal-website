import { create } from "zustand";
import type { LocationId } from "./world/layout";
import type { Season } from "./world/seasons";

/**
 * App-wide UI state shared by the 3D scene and the HTML interface.
 * Season and day/night are independent and combine freely.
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
  season: Season;
  setSeason: (season: Season) => void;
  night: boolean;
  setNight: (night: boolean) => void;
  /** Contact card in the footer. */
  contactOpen: boolean;
  setContactOpen: (open: boolean) => void;
  /** True once the 3D scene has rendered its first frame. */
  ready: boolean;
  setReady: () => void;
}

export const useWorld = create<WorldState>((set, get) => ({
  active: null,
  hovered: null,
  select: (id) => set({ active: id, hovered: null, contactOpen: false }),
  setHovered: (id) => set({ hovered: id }),
  unhover: (id) => {
    if (get().hovered === id) set({ hovered: null });
  },
  season: "spring",
  setSeason: (season) => set({ season }),
  night: false,
  setNight: (night) => set({ night }),
  contactOpen: false,
  setContactOpen: (contactOpen) => set({ contactOpen }),
  ready: false,
  setReady: () => set({ ready: true }),
}));

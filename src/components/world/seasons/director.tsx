import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { useWorld } from "@/lib/store";
import { SEASON_PALETTES, type Season, type SeasonPalette } from "@/lib/world/seasons";

/** Seconds for a full season change. */
const DURATION = 2.4;

/**
 * Shared, mutable transition state (outside React so per-frame reads are free).
 *  - `epoch` increments when a new transition starts → consumers snapshot what
 *    they currently show as the "from" state (no pops if switching mid-way).
 *  - `t` is the eased 0→1 progress; `version` increments whenever `t` changes.
 */
export const seasonLive = {
  target: "spring" as Season,
  epoch: 0,
  version: 0,
  progress: 1,
  t: 1,
  changing: false,
};

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** Mount once inside <Canvas>, before any consumer. */
export function SeasonDirector() {
  const season = useWorld((s) => s.season);
  const first = useRef(true);

  useEffect(() => {
    const live = seasonLive;
    if (first.current) {
      first.current = false;
      live.target = season;
      live.epoch++;
      live.version++;
      return;
    }
    if (season === live.target && !live.changing) return;
    live.target = season;
    live.epoch++;
    live.progress = 0;
    live.t = 0;
    live.changing = true;
    live.version++;
  }, [season]);

  useFrame((_, dt) => {
    const live = seasonLive;
    if (!live.changing) return;
    live.progress = Math.min(1, live.progress + Math.min(dt, 0.05) / DURATION);
    live.t = ease(live.progress);
    live.version++;
    if (live.progress >= 1) live.changing = false;
  });

  return null;
}

/**
 * Drive anything seasonal. `capture` returns what is currently displayed,
 * `target` what the palette wants, `apply` writes the blend.
 * Runs only while a transition is in progress (and once on mount).
 */
export function useSeasonBlend<S>(
  capture: () => S,
  target: (palette: SeasonPalette, season: Season) => S,
  apply: (from: S, to: S, t: number) => void,
) {
  const state = useRef<{ epoch: number; version: number; from: S | null; to: S | null }>({
    epoch: -1,
    version: -1,
    from: null,
    to: null,
  });
  useFrame(() => {
    const live = seasonLive;
    const s = state.current;
    if (s.epoch !== live.epoch) {
      const to = target(SEASON_PALETTES[live.target], live.target);
      // first run: start already at the target (no transition on load)
      s.from = s.epoch === -1 ? to : capture();
      s.to = to;
      s.epoch = live.epoch;
      s.version = -1;
    }
    if (s.version !== live.version && s.from !== null && s.to !== null) {
      apply(s.from, s.to, s.epoch === live.epoch && live.changing ? live.t : 1);
      s.version = live.version;
    }
  });
}

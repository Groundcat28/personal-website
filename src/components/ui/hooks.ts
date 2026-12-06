"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useWorld } from "@/lib/store";
import { LOCATIONS, type LocationId } from "@/lib/world/layout";

const isLocationId = (v: string): v is LocationId => LOCATIONS.some((l) => l.id === v);

export function useMediaQuery(query: string, serverDefault = true) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => serverDefault,
  );
}

/**
 * Keeps the open location in the URL hash (#lab, #gallery…) so sections are
 * linkable, and the browser Back button returns to the overview.
 */
export function useHashSync() {
  const active = useWorld((s) => s.active);
  const select = useWorld((s) => s.select);
  const prev = useRef<LocationId | null>(null);

  useEffect(() => {
    const read = () => {
      const id = window.location.hash.slice(1);
      select(isLocationId(id) ? id : null);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [select]);

  useEffect(() => {
    const current = window.location.hash.slice(1) || null;
    if (current === active) {
      prev.current = active;
      return;
    }
    const url = active ? `#${active}` : window.location.pathname + window.location.search;
    if (active && !prev.current) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
    prev.current = active;
  }, [active]);
}

export function useEscapeToClose() {
  const select = useWorld((s) => s.select);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const { contactOpen, setContactOpen, active } = useWorld.getState();
      // close the innermost layer first: contact card, then the location panel
      if (contactOpen) setContactOpen(false);
      else if (active) select(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select]);
}

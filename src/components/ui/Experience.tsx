"use client";

import { WorldCanvas } from "../world/WorldCanvas";
import { BottomNav } from "./BottomNav";
import { DayNightToggle } from "./DayNightToggle";
import { useEscapeToClose, useHashSync } from "./hooks";
import { LocationPanel } from "./LocationPanel";
import { SeasonSelector } from "./SeasonSelector";

/** The whole interactive page: 3D world + interface layered on top. */
export function Experience() {
  useHashSync();
  useEscapeToClose();
  return (
    <>
      <WorldCanvas />
      <SeasonSelector />
      <DayNightToggle />
      <LocationPanel />
      <BottomNav />
    </>
  );
}

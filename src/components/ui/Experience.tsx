"use client";

import { WorldCanvas } from "../world/WorldCanvas";
import { BottomNav } from "./BottomNav";
import { useEscapeToClose, useHashSync } from "./hooks";
import { LocationPanel } from "./LocationPanel";

/** The whole interactive page: 3D world + interface layered on top. */
export function Experience() {
  useHashSync();
  useEscapeToClose();
  return (
    <>
      <WorldCanvas />
      <LocationPanel />
      <BottomNav />
    </>
  );
}

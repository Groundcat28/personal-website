"use client";

import { WorldCanvas } from "../world/WorldCanvas";
import { DayNightToggle } from "./DayNightToggle";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { useEscapeToClose, useHashSync } from "./hooks";
import { Loader } from "./Loader";
import { LocationPanel } from "./LocationPanel";
import { SeasonSelector } from "./SeasonSelector";

/** The whole interactive page: 3D world + interface layered on top. */
export function Experience() {
  useHashSync();
  useEscapeToClose();
  return (
    <>
      <WorldCanvas />
      <Header />
      <SeasonSelector />
      <DayNightToggle />
      <LocationPanel />
      <Footer />
      <Loader />
    </>
  );
}

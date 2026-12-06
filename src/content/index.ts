import type { LocationId } from "@/lib/world/layout";
import { gallery } from "./locations/gallery";
import { lab } from "./locations/lab";
import { library } from "./locations/library";
import { origins } from "./locations/origins";
import { rink } from "./locations/rink";
import { workshop } from "./locations/workshop";
import type { LocationContent } from "./types";

export const CONTENT: Record<LocationId, LocationContent> = {
  origins,
  lab,
  workshop,
  rink,
  library,
  gallery,
};

export type { LocationContent } from "./types";

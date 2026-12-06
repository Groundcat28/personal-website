import type { LocationId } from "@/lib/world/layout";

/**
 * Content schema for the location panels.
 * Edit the files in `src/content/locations/` — no 3D code needs to change.
 */

export interface ImageRef {
  /** Path under /public, e.g. "/images/gallery/lake.jpg". Omit to show a placeholder frame. */
  src?: string;
  alt: string;
  caption?: string;
}

export interface LinkItem {
  label: string;
  href: string;
}

export interface Card {
  title: string;
  subtitle?: string;
  description: string;
  tags?: string[];
  image?: ImageRef;
  links?: LinkItem[];
}

export type ContentSection =
  | { type: "text"; heading: string; paragraphs: string[] }
  | { type: "cards"; heading: string; cards: Card[] }
  | { type: "list"; heading: string; items: { label: string; detail?: string }[] }
  | { type: "gallery"; heading: string; images: ImageRef[] }
  | { type: "links"; heading: string; links: LinkItem[] };

export interface LocationContent {
  id: LocationId;
  /** Small uppercase line above the title. */
  eyebrow: string;
  title: string;
  /** One-line italic subtitle. */
  tagline: string;
  intro: string;
  hero?: ImageRef;
  sections: ContentSection[];
}

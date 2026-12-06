import type { LinkItem } from "./types";

/**
 * Site-wide copy: the header title and the contact card.
 * Everything here is a placeholder — replace it with your own details.
 */
export interface SiteContent {
  title: string;
  subtitle: string;
  contact: { heading: string; note: string; email: string; links: LinkItem[] };
}

export const SITE: SiteContent = {
  /** Large serif title in the top-left corner (displayed uppercase). */
  title: "Your Name",
  /** Small line under the title. */
  subtitle: "A miniature world",
  contact: {
    heading: "Say hello",
    /** Short sentence shown in the contact card. */
    note: "[Placeholder] A line inviting people to get in touch.",
    /** e.g. "you@example.com" — shown as a mailto link when set. */
    email: "",
    /** e.g. { label: "GitHub", href: "https://github.com/…" } */
    links: [],
  },
};

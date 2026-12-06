import type { LocationContent } from "../types";

// Placeholder copy: replace every bracketed line with your own words.
// Put photos in /public/images/gallery/ and set `src`, e.g. "/images/gallery/lake.jpg".
export const gallery: LocationContent = {
  id: "gallery",
  eyebrow: "Photographs · Memories",
  title: "The Gallery",
  tagline: "Places and moments worth keeping.",
  intro: "[Placeholder] A few words about the photographs, memories and experiences collected here.",
  sections: [
    {
      type: "gallery",
      heading: "Photographs",
      images: [
        { alt: "Photograph 1", caption: "[Caption]" },
        { alt: "Photograph 2", caption: "[Caption]" },
        { alt: "Photograph 3", caption: "[Caption]" },
        { alt: "Photograph 4", caption: "[Caption]" },
      ],
    },
    {
      type: "list",
      heading: "Memories & experiences",
      items: [{ label: "[Memory]", detail: "[Placeholder] Where, when, and why it matters." }],
    },
  ],
};

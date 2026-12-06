import type { LocationContent } from "../types";

// Placeholder copy: replace every bracketed line with your own words.
export const rink: LocationContent = {
  id: "rink",
  eyebrow: "Sport · Interests",
  title: "The Rink",
  tagline: "Balance, rhythm and practice.",
  intro: "[Placeholder] What figure skating, tennis and your other interests mean to you.",
  sections: [
    {
      type: "text",
      heading: "Figure skating",
      paragraphs: ["[Placeholder] How you started, what you practise, what you love about it."],
    },
    {
      type: "text",
      heading: "Tennis",
      paragraphs: ["[Placeholder] Your experience with tennis."],
    },
    {
      type: "list",
      heading: "Other interests",
      items: [{ label: "[Interest]", detail: "[Placeholder] A sentence about it." }],
    },
    {
      type: "gallery",
      heading: "Moments",
      images: [
        { alt: "Figure skating photo", caption: "[Add a photo]" },
        { alt: "Tennis photo", caption: "[Add a photo]" },
      ],
    },
  ],
};

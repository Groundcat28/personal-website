import type { LocationContent } from "../types";

// Placeholder copy: replace every bracketed line with your own words.
export const origins: LocationContent = {
  id: "origins",
  eyebrow: "Background · Education",
  title: "Origins",
  tagline: "Where the story begins.",
  intro:
    "[Placeholder] A short, warm introduction: who you are, where you are now, and what you care about.",
  hero: { alt: "Portrait or a place that feels like home", caption: "[Add a photo]" },
  sections: [
    {
      type: "text",
      heading: "Personal background",
      paragraphs: [
        "[Placeholder] Where you grew up, the people and places that shaped you.",
        "[Placeholder] What you were curious about early on.",
      ],
    },
    {
      type: "cards",
      heading: "Education",
      cards: [
        {
          title: "[School name]",
          subtitle: "[Years]",
          description: "[Placeholder] Focus areas, favourite subjects, or programmes.",
        },
      ],
    },
    {
      type: "list",
      heading: "Experiences that shaped me",
      items: [
        { label: "[Experience]", detail: "[Placeholder] Why it mattered." },
        { label: "[Experience]", detail: "[Placeholder] What you learned." },
      ],
    },
  ],
};

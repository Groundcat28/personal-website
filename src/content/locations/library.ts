import type { LocationContent } from "../types";

// Placeholder copy: replace every bracketed line with your own words.
export const library: LocationContent = {
  id: "library",
  eyebrow: "Writing · Reading",
  title: "The Library",
  tagline: "Poems, pages and quiet thoughts.",
  intro: "[Placeholder] An introduction to your poetry, writing, favourite books and reflections.",
  sections: [
    {
      type: "cards",
      heading: "Poetry & writing",
      cards: [
        {
          title: "[Poem or essay title]",
          subtitle: "[Year · Publication, if any]",
          description: "[Placeholder] An excerpt or a short note about the piece.",
        },
      ],
    },
    {
      type: "list",
      heading: "Books on my shelf",
      items: [
        { label: "[Book title] — [Author]", detail: "[Placeholder] Why it stayed with you." },
      ],
    },
    {
      type: "text",
      heading: "Reflections",
      paragraphs: ["[Placeholder] A personal reflection."],
    },
  ],
};

import type { LocationContent } from "../types";

// Placeholder copy: replace every bracketed line with your own words.
export const lab: LocationContent = {
  id: "lab",
  eyebrow: "Research",
  title: "The Lab",
  tagline: "Questions at the edge of biology and engineering.",
  intro:
    "[Placeholder] An overview of your research interests in biomedical science, neurotechnology and biomaterials.",
  sections: [
    {
      type: "cards",
      heading: "Research",
      cards: [
        {
          title: "[Project title — Biomedical research]",
          subtitle: "[Lab / mentor · Dates]",
          description: "[Placeholder] The question, your role, and what you found or built.",
          tags: ["Biomedical"],
        },
        {
          title: "[Project title — Neurotechnology / EEG]",
          subtitle: "[Lab / mentor · Dates]",
          description: "[Placeholder] Methods, data, and outcomes.",
          tags: ["Neurotechnology", "EEG"],
        },
        {
          title: "[Project title — Biomaterials]",
          subtitle: "[Lab / mentor · Dates]",
          description: "[Placeholder] What you investigated.",
          tags: ["Biomaterials"],
        },
      ],
    },
    {
      type: "links",
      heading: "Papers & posters",
      links: [{ label: "[Add a link to a paper, poster or abstract]", href: "#" }],
    },
  ],
};

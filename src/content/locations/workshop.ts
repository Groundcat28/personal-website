import type { LocationContent } from "../types";

// Placeholder copy: replace every bracketed line with your own words.
export const workshop: LocationContent = {
  id: "workshop",
  eyebrow: "Engineering · Code",
  title: "The Workshop",
  tagline: "Things built by hand and by code.",
  intro:
    "[Placeholder] What you like to build: software, machine-learning models, robots and other engineering projects.",
  sections: [
    {
      type: "cards",
      heading: "Projects",
      cards: [
        {
          title: "[Programming project]",
          subtitle: "[Year]",
          description: "[Placeholder] What it does and how you built it.",
          tags: ["Programming"],
          links: [{ label: "Code", href: "#" }],
        },
        {
          title: "[Machine-learning project]",
          subtitle: "[Year]",
          description: "[Placeholder] The data, the model, the result.",
          tags: ["Machine learning"],
        },
        {
          title: "[VEX robotics]",
          subtitle: "[Team · Seasons]",
          description: "[Placeholder] Your role on the team and the robot you designed.",
          tags: ["VEX robotics"],
        },
        {
          title: "[Engineering project]",
          subtitle: "[Year]",
          description: "[Placeholder] The problem and your solution.",
          tags: ["Engineering"],
        },
      ],
    },
    {
      type: "list",
      heading: "Tools I use",
      items: [{ label: "[Languages, frameworks, hardware]" }],
    },
  ],
};

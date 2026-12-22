import type { Episode } from "../types";

// Ep048, classic/Twins mix (Western-known round 1), cast (referee), CTA, no timely slot:
// IS->SE, HU->NL, HN->NI, CL->PR
// reveal colours: blue, red, blue, red
export const ep048: Episode = {
  id: "ep048",
  music: "claudio-the-worm",
  layout: "low-child",
  cast: { who: "referee", line: "Nine out of ten.", after: 2 },
  take: "One colour swap makes a whole new country.",
  cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" },
  rounds: [
    {
      parents: "is",
      child: "se",
      punchline: "I swapped red for yellow.",
      childColor: "#005293",
      parentReaction: "confused",
      childReaction: "innocent",
    },
    {
      parents: "hu",
      child: "nl",
      punchline: "My green turned blue.",
      childColor: "#ae1c28",
      parentReaction: "shocked",
      childReaction: "smug",
    },
    {
      parents: "hn",
      child: "ni",
      punchline: "I traded stars for a triangle.",
      childColor: "#0067c6",
      parentReaction: "disappointed",
      childReaction: "defiant",
      childEyes: "up",
    },
    {
      parents: "cl",
      child: "pr",
      punchline: "My square became a triangle.",
      childColor: "#ed0000",
      parentReaction: "squint",
      childReaction: "proud",
    },
  ],
};

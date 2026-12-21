import type { Episode } from "../types";

// Ep046, classic (Western-known round 1), no cast, CTA, no timely slot:
// GR->HN, PL->SG, BE->CM, CN->MA
// reveal colours: light blue, red, green, red
export const ep046: Episode = {
  id: "ep046",
  music: "at-the-fair",
  layout: "low-child",
  cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" },
  rounds: [
    {
      parents: "gr",
      child: "hn",
      punchline: "I traded my cross for stars.",
      childColor: "#18c3df",
      parentReaction: "shocked",
      childReaction: "smug",
      childEyes: "up",
    },
    {
      parents: "pl",
      child: "sg",
      punchline: "I flipped and got a moon.",
      childColor: "#df0000",
      parentReaction: "squint",
      childReaction: "proud",
    },
    {
      parents: "be",
      child: "cm",
      punchline: "I turned green, got a star.",
      childColor: "#007a5e",
      parentReaction: "confused",
      childReaction: "innocent",
    },
    {
      parents: "cn",
      child: "ma",
      punchline: "One green star in the middle.",
      childColor: "#c1272d",
      parentReaction: "disappointed",
      childReaction: "defiant",
      childEyes: "up",
    },
  ],
};

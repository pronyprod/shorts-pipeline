import type { Episode } from "../types";

// Ep054, classic (Western-known round 1), no cast, CTA, no timely slot:
// PT->BR, ES->CO, DK->GL, FI->EE
// reveal colours: green, yellow, red, blue
export const ep054: Episode = {
  id: "ep054",
  music: "bubble-bath",
  layout: "low-child",
  cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" },
  rounds: [
    {
      parents: "pt",
      child: "br",
      punchline: "I grew a diamond.",
      childColor: "#229e45",
      parentEyes: "up",
      childEyes: "up",
      parentReaction: "shocked",
      childReaction: "proud",
    },
    {
      parents: "es",
      child: "co",
      punchline: "Yellow took the top.",
      childColor: "#ffe800",
      parentEyes: "up",
      parentReaction: "squint",
      childReaction: "smug",
    },
    {
      parents: "dk",
      child: "gl",
      punchline: "I flipped and got a sun.",
      childColor: "#d00c33",
      childEyes: "up",
      parentReaction: "confused",
      childReaction: "defiant",
    },
    {
      parents: "fi",
      child: "ee",
      punchline: "I traded my cross for stripes.",
      childColor: "#1791ff",
      parentReaction: "disappointed",
      childReaction: "innocent",
    },
  ],
};

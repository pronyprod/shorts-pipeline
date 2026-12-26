import type { Episode } from "../types";

// Ep052, classic (Western-known round 1), cast (referee), CTA, no timely slot:
// RU->CZ, IT->BG, GB-ENG->CH, TR->DZ
// reveal colours: blue, green, red, green
export const ep052: Episode = {
  id: "ep052",
  music: "at-the-fair",
  layout: "low-child",
  cast: { who: "referee", line: "Bulgaria. Seven points.", after: 2 },
  take: "Czechia's blue triangle steals the show.",
  cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" },
  rounds: [
    {
      parents: "ru",
      child: "cz",
      punchline: "My blue became a wedge.",
      childColor: "#11457e",
      parentReaction: "squint",
      childReaction: "proud",
    },
    {
      parents: "it",
      child: "bg",
      punchline: "I lay down, white first.",
      childColor: "#00966e",
      parentReaction: "confused",
      childReaction: "smug",
    },
    {
      parents: "gb-eng",
      child: "ch",
      punchline: "Red and white swapped.",
      childColor: "#d52b1e",
      parentEyes: "up",
      childEyes: "up",
      parentReaction: "shocked",
      childReaction: "defiant",
    },
    {
      parents: "tr",
      child: "dz",
      punchline: "Half green, red moon.",
      childColor: "#006233",
      childEyes: "up",
      parentReaction: "disappointed",
      childReaction: "innocent",
    },
  ],
};

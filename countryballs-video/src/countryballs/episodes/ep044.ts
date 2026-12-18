import type { Episode } from "../types";

// Ep044, classic (Western-known round 1), cast (minimalist), CTA:
// SE->NO, GB->CK, AT->ID, FR->TD
// reveal colours: red, blue, red, yellow
export const ep044: Episode = {
  id: "ep044",
  music: "ukulele-beach",
  layout: "low-child",
  cast: { who: "minimalist", line: "Fifteen stars? Too busy.", after: 2 },
  take: "Indonesia proves two stripes are enough.",
  cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" },
  rounds: [
    {
      parents: "se",
      child: "no",
      punchline: "I swapped blue for red.",
      childColor: "#ed2939",
      parentReaction: "squint",
      childReaction: "proud",
    },
    {
      parents: "gb",
      child: "ck",
      punchline: "I got a ring of stars.",
      childColor: "#000066",
      parentReaction: "proud",
      childReaction: "smug",
    },
    {
      parents: "at",
      child: "id",
      punchline: "I lost my bottom stripe.",
      childColor: "#e70011",
      parentReaction: "shocked",
      childReaction: "defiant",
    },
    {
      parents: "fr",
      child: "td",
      punchline: "My white turned gold.",
      childColor: "#fecb00",
      parentReaction: "confused",
      childReaction: "innocent",
    },
  ],
};

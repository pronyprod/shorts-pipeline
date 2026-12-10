import type { Episode } from "../types";

// Ep036, classic (Western-known round 1), cast + CTA: IE->IN, RU->NL, gb-sct->JM, US->GR
// reveal colours: saffron, red, green, blue
export const ep036: Episode = {
  id: "ep036",
  music: "claudio-the-worm",
  layout: "low-child",
  cast: { who: "oddone", line: "Rectangles. How boring.", after: 2 },
  take: "Lying down suits flags surprisingly well.",
  cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" },
  rounds: [
    {
      parents: "ie",
      child: "in",
      punchline: "I lay down, got a wheel.",
      childColor: "#ff9933",
      parentReaction: "shocked",
      childReaction: "proud",
      childEyes: "up",
    },
    {
      parents: "ru",
      child: "nl",
      punchline: "I flipped over.",
      childColor: "#ae1c28",
      parentReaction: "squint",
      childReaction: "smug",
    },
    {
      parents: "gb-sct",
      child: "jm",
      punchline: "My X turned gold.",
      childColor: "#009900",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
    {
      parents: "us",
      child: "gr",
      punchline: "My stripes went blue.",
      childColor: "#0d5eaf",
      parentReaction: "confused",
      childReaction: "innocent",
    },
  ],
};

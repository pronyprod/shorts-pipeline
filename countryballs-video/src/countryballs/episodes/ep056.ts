import type { Episode } from "../types";

// Ep056, classic (Western-known round 1), cast (hypefan), CTA, no timely slot:
// US->PH, DK->FO, AR->SV, RU->CL
// reveal colours: blue, red, blue, red
export const ep056: Episode = {
  id: "ep056",
  music: "sand-castle",
  layout: "low-child",
  cast: { who: "hypefan", line: "Faroes! Love that red cross!", after: 2 },
  take: "Chile's lone star beats fifty.",
  cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" },
  rounds: [
    {
      parents: "us",
      child: "ph",
      punchline: "Stars out, triangle in.",
      childColor: "#0038a8",
      childEyes: "up",
      parentReaction: "confused",
      childReaction: "innocent",
    },
    {
      parents: "dk",
      child: "fo",
      punchline: "I painted the walls white.",
      childColor: "#d72828",
      parentReaction: "squint",
      childReaction: "proud",
    },
    {
      parents: "ar",
      child: "sv",
      punchline: "I swapped my sun for a crest.",
      childColor: "#0f47af",
      parentEyes: "up",
      childEyes: "up",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
    {
      parents: "ru",
      child: "cl",
      punchline: "My blue became a square.",
      childColor: "#d52b1e",
      parentReaction: "shocked",
      childReaction: "smug",
    },
  ],
};

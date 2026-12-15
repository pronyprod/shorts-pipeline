import type { Episode } from "../types";

// Ep041, classic (Western-known round 1):
// SE->FI, FR->PY, AR->UY, IT->HU
// reveal colours: blue, red, blue, green
export const ep041: Episode = {
  id: "ep041",
  music: "rainy-day-games",
  layout: "low-child",
  rounds: [
    {
      parents: "se",
      child: "fi",
      punchline: "I made my cross blue.",
      childColor: "#002f6c",
      parentReaction: "confused",
      childReaction: "proud",
    },
    {
      parents: "fr",
      child: "py",
      punchline: "I lay down, got a seal.",
      childColor: "#d52b1e",
      parentReaction: "shocked",
      childReaction: "smug",
    },
    {
      parents: "ar",
      child: "uy",
      punchline: "I moved my sun.",
      childColor: "#0038a8",
      parentReaction: "squint",
      childReaction: "defiant",
      childEyes: "down", // the sun sits in the top-left canton
    },
    {
      parents: "it",
      child: "hu",
      punchline: "I lay down and flipped.",
      childColor: "#388d00",
      parentReaction: "disappointed",
      childReaction: "innocent",
    },
  ],
};

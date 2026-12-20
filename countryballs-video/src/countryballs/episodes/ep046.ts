import type { Episode } from "../types";

// Ep046, classic (Western-known round 1), no cast, no CTA, no series:
// DE->UG, RU->HR, IT->MX, CH->TO
// reveal colours: yellow, blue, green, red
export const ep046: Episode = {
  id: "ep046",
  music: "at-the-fair",
  layout: "low-child",
  rounds: [
    {
      parents: "de",
      child: "ug",
      punchline: "I doubled stripes, got a bird.",
      childColor: "#ffe700",
      parentReaction: "shocked",
      childReaction: "proud",
    },
    {
      parents: "ru",
      child: "hr",
      punchline: "I flipped and got a chessboard.",
      childColor: "#171796",
      parentReaction: "squint",
      childReaction: "smug",
    },
    {
      parents: "it",
      child: "mx",
      punchline: "I adopted an eagle.",
      childColor: "#006847",
      parentReaction: "confused",
      childReaction: "innocent",
    },
    {
      parents: "ch",
      child: "to",
      punchline: "My cross turned red.",
      childColor: "#c10000",
      parentReaction: "disappointed",
      childReaction: "defiant",
      childEyes: "down",
    },
  ],
};

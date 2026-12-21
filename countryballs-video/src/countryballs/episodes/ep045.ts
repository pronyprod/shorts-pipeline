import type { Episode } from "../types";

// Ep045, classic (Western-known round 1), no cast, no CTA, no timely topic found:
// DE->UG, AU->TV, RU->HR, IT->IR
// reveal colours: yellow, light blue, red, green
export const ep045: Episode = {
  id: "ep045",
  music: "sand-castle",
  layout: "low-child",
  rounds: [
    {
      parents: "de",
      child: "ug",
      punchline: "I doubled my stripes, got a bird.",
      childColor: "#ffe700",
      parentReaction: "shocked",
      childReaction: "proud",
    },
    {
      parents: "au",
      child: "tv",
      punchline: "I went sky blue, kept the Jack.",
      childColor: "#009fca",
      parentReaction: "disappointed",
      childReaction: "smug",
    },
    {
      parents: "ru",
      child: "hr",
      punchline: "I flipped and got a chessboard.",
      childColor: "#ff0000",
      parentReaction: "squint",
      childReaction: "defiant",
    },
    {
      parents: "it",
      child: "ir",
      punchline: "I lay down and got a logo.",
      childColor: "#239f40",
      parentReaction: "confused",
      childReaction: "proud",
    },
  ],
};

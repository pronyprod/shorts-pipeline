import type { Episode } from "../types";

// Ep045, classic (Western-known round 1), no cast, no CTA, no timely topic found:
// AU->TV, PL->SG, GR->HN, IT->IR
// reveal colours: light blue, red, light blue, red
export const ep045: Episode = {
  id: "ep045",
  music: "sand-castle",
  layout: "low-child",
  rounds: [
    {
      parents: "au",
      child: "tv",
      punchline: "I lightened up, kept the Jack.",
      childColor: "#009fca",
      parentReaction: "disappointed",
      childReaction: "proud",
    },
    {
      parents: "pl",
      child: "sg",
      punchline: "I flipped and got a moon.",
      childColor: "#df0000",
      parentReaction: "squint",
      childReaction: "defiant",
    },
    {
      parents: "gr",
      child: "hn",
      punchline: "I traded my cross for stars.",
      childColor: "#18c3df",
      parentReaction: "shocked",
      childReaction: "smug",
    },
    {
      parents: "it",
      child: "ir",
      punchline: "I lay down, got a logo.",
      childColor: "#da0000",
      parentReaction: "confused",
      childReaction: "innocent",
      childEyes: "up",
    },
  ],
};

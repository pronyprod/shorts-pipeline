import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep029, twins: #62 HN->SV, #63 HU->IR, #64 CI->NE, #65 MD->AD (reveal colours: blue, green, orange, yellow)
export const ep029: Episode = {
  id: "ep029",
  music: "rainy-day-games",
  layout: "low-child",
  rounds: [
    {
      parents: "hn",
      child: "sv",
      punchline: "I swapped stars for a badge.",
      childColor: "#0f47af",
      parentReaction: "confused",
      childReaction: "innocent",
      childEyes: "up",
    },
    {
      parents: "hu",
      child: "ir",
      punchline: "I flipped and got a logo.",
      childColor: "#239f40",
      parentReaction: "shocked",
      childReaction: "proud",
      childEyes: "up",
    },
    {
      parents: "ci",
      child: "ne",
      punchline: "I lay down and grew a dot.",
      childColor: "#e05206",
      parentReaction: "squint",
      childReaction: "smug",
    },
    {
      parents: "md",
      child: "ad",
      punchline: "My eagle became a shield.",
      childColor: "#fedf00",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
  ],
};

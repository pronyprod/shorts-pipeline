import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep033, twins: #84 FM->SO, #85 IS->FO, #76 RU->LU, #86 TR->AZ
// reveal colours: blue, red, light blue, red
export const ep033: Episode = {
  id: "ep033",
  music: "sand-castle",
  layout: "low-child",
  rounds: [
    {
      parents: "fm",
      child: "so",
      punchline: "Four stars, now just one.",
      childColor: "#40a6ff",
      parentReaction: "confused",
      childReaction: "smug",
      childEyes: "up",
    },
    {
      parents: "is",
      child: "fo",
      punchline: "I painted my sky white.",
      childColor: "#d72828",
      parentReaction: "shocked",
      childReaction: "proud",
    },
    {
      parents: "ru",
      child: "lu",
      punchline: "I flipped and my blue faded.",
      childColor: "#00a1de",
      parentReaction: "disappointed",
      childReaction: "innocent",
    },
    {
      parents: "tr",
      child: "az",
      punchline: "I grew stripes and points.",
      childColor: "#ed2939",
      parentReaction: "squint",
      childReaction: "defiant",
      childEyes: "up",
    },
  ],
};

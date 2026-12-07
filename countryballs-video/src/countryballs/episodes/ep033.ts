import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep033, classic: #88 NZ->TV, #75 IR->TJ, #74 FR->LU, #77 LV->PE
// reveal colours: light blue, red, light blue, red
export const ep033: Episode = {
  id: "ep033",
  music: "sand-castle",
  layout: "low-child",
  rounds: [
    {
      parents: "nz",
      child: "tv",
      punchline: "I got nine yellow stars.",
      childColor: "#009fca",
      parentReaction: "proud",
      childReaction: "innocent",
    },
    {
      parents: "ir",
      child: "tj",
      punchline: "I flipped and got a crown.",
      childColor: "#cc0000",
      parentReaction: "squint",
      childReaction: "proud",
    },
    {
      parents: "fr",
      child: "lu",
      punchline: "I lay down and got lighter.",
      childColor: "#00a1de",
      parentReaction: "confused",
      childReaction: "smug",
    },
    {
      parents: "lv",
      child: "pe",
      punchline: "I stood up and turned red.",
      childColor: "#d91023",
      parentReaction: "shocked",
      childReaction: "defiant",
    },
  ],
  cast: { who: "minimalist", line: "Too busy. Needs one circle.", after: 2 },
  take: "Luxembourg's lie-down looked the smoothest.",
};

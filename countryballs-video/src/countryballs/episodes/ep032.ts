import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep032, classic: #75 IR->TJ, #88 NZ->TV, #77 LV->PE, #85 JP->KR
// reveal colours: red, light blue, red-pink (Peru), blue
export const ep032: Episode = {
  id: "ep032",
  music: "ukulele-beach",
  layout: "low-child",
  rounds: [
    {
      parents: "ir",
      child: "tj",
      punchline: "I flipped and got a crown.",
      childColor: "#cc0000",
      parentReaction: "squint",
      childReaction: "proud",
      parentEyes: "up",
      childEyes: "up",
    },
    {
      parents: "nz",
      child: "tv",
      punchline: "I got nine yellow stars.",
      childColor: "#009fca",
      parentReaction: "proud",
      childReaction: "innocent",
    },
    {
      parents: "lv",
      child: "pe",
      punchline: "I stood up and got brighter.",
      childColor: "#d91023",
      parentReaction: "shocked",
      childReaction: "defiant",
    },
    {
      parents: "jp",
      child: "kr",
      punchline: "I added four symbols.",
      childColor: "#0047a0",
      parentReaction: "confused",
      childReaction: "smug",
      childEyes: "up",
    },
  ],
};

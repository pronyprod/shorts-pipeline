import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep032, classic: #75 IR->TJ, #74 FR->LU, #31 CM->SN, #77 LV->PE
// reveal colours: red, light blue, yellow, red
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
      parents: "cm",
      child: "sn",
      punchline: "My star turned green.",
      childColor: "#f5e000",
      parentReaction: "disappointed",
      childReaction: "innocent",
    },
    {
      parents: "lv",
      child: "pe",
      punchline: "I stood up and got redder.",
      childColor: "#d91023",
      parentReaction: "shocked",
      childReaction: "defiant",
    },
  ],
};

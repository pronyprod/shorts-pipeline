import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep034, classic: #85 JP->KR, #84 DK->SE, #87 CU->PR, #88 NZ->TV
// reveal colours: red, blue, red, light blue
export const ep034: Episode = {
  id: "ep034",
  music: "at-the-fair",
  layout: "low-child",
  rounds: [
    {
      parents: "jp",
      child: "kr",
      punchline: "I added four symbols.",
      childColor: "#cd2e3a",
      parentReaction: "confused",
      childReaction: "proud",
      childEyes: "up",
    },
    {
      parents: "dk",
      child: "se",
      punchline: "I swapped my colors.",
      childColor: "#005293",
      parentReaction: "shocked",
      childReaction: "innocent",
    },
    {
      parents: "cu",
      child: "pr",
      punchline: "I swapped red and blue.",
      childColor: "#ed0000",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
    {
      parents: "nz",
      child: "tv",
      punchline: "I moved north and got lighter.",
      childColor: "#009fca",
      parentReaction: "proud",
      childReaction: "innocent",
      childEyes: "up",
    },
  ],
};

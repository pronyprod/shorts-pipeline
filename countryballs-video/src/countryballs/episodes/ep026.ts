import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep026, classic Flag Family: #42 MX->IT, #43 CH->TO, #38 BE->RO, #44 PE->AT (reveal colours: green, red, blue, red)
export const ep026: Episode = {
  id: "ep026",
  music: "ukulele-beach",
  layout: "low-child",
  rounds: [
    {
      parents: "mx",
      child: "it",
      punchline: "I dropped the eagle.",
      childColor: "#009246",
      parentReaction: "shocked",
      childReaction: "innocent",
    },
    {
      parents: "ch",
      child: "to",
      punchline: "My cross turned red.",
      childColor: "#c10000",
      parentReaction: "squint",
      childReaction: "proud",
    },
    {
      parents: "be",
      child: "ro",
      punchline: "I swapped black for blue.",
      childColor: "#00319c",
      parentReaction: "confused",
      childReaction: "smug",
    },
    {
      parents: "pe",
      child: "at",
      punchline: "I took a nap.",
      childColor: "#c8102e",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
  ],
};

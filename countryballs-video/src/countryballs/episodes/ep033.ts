import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep033, twins: #74 FR->LU, #87 CU->PR, #32 TD->AD, #86 RU->NL
// reveal colours: light blue, red, blue, red
export const ep033: Episode = {
  id: "ep033",
  music: "sand-castle",
  layout: "low-child",
  rounds: [
    {
      parents: "fr",
      child: "lu",
      punchline: "I lay down and got lighter.",
      childColor: "#00a1de",
      parentReaction: "confused",
      childReaction: "smug",
    },
    {
      parents: "cu",
      child: "pr",
      punchline: "My triangle went blue.",
      childColor: "#ed0000",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
    {
      parents: "td",
      child: "ad",
      punchline: "I got a shield too.",
      childColor: "#0018a8",
      parentReaction: "proud",
      childReaction: "smug",
      childEyes: "up",
    },
    {
      parents: "ru",
      child: "nl",
      punchline: "I shuffled my stripes.",
      childColor: "#ae1c28",
      parentReaction: "squint",
      childReaction: "innocent",
    },
  ],
};

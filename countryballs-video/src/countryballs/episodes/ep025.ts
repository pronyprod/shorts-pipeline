import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep025, timely slot (Finland Independence Day, 6 Dec), classic Flag Family: GR->FI, #39 TR->PK, #41 AT->PL, #40 FR->IT (reveal colours: blue, green, red, green)
export const ep025: Episode = {
  id: "ep025",
  music: "bubble-bath",
  layout: "low-child",
  rounds: [
    {
      parents: "gr",
      child: "fi",
      punchline: "I dropped the stripes.",
      childColor: "#002f6c",
      parentReaction: "proud",
      childReaction: "smug",
    },
    {
      parents: "tr",
      child: "pk",
      punchline: "I went green.",
      childColor: "#0c590b",
      childEyes: "up",
      parentReaction: "confused",
      childReaction: "proud",
    },
    {
      parents: "at",
      child: "pl",
      punchline: "I lost a stripe.",
      childColor: "#dc143c",
      parentReaction: "shocked",
      childReaction: "defiant",
    },
    {
      parents: "fr",
      child: "it",
      punchline: "I traded blue for green.",
      childColor: "#009246",
      parentReaction: "disappointed",
      childReaction: "innocent",
    },
  ],
};

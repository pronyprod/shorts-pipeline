import type { Episode } from "../types";

// Ep043, twins (Western-known round 1), cast (referee), no CTA:
// US->UY, NO->DK, CU->CZ, GH->BF
// reveal colours: blue, red, blue, green
export const ep043: Episode = {
  id: "ep043",
  music: "bubble-bath",
  layout: "low-child",
  cast: { who: "referee", line: "Denmark. Seven points.", after: 2 },
  take: "Uruguay's sun beats fifty stars.",
  rounds: [
    {
      parents: "us",
      child: "uy",
      punchline: "I swapped my stars for the sun.",
      childColor: "#0038a8",
      parentReaction: "squint",
      childReaction: "proud",
    },
    {
      parents: "no",
      child: "dk",
      punchline: "I lost my blue.",
      childColor: "#c8102e",
      parentReaction: "disappointed",
      childReaction: "smug",
    },
    {
      parents: "cu",
      child: "cz",
      punchline: "My triangle turned blue.",
      childColor: "#11457e",
      parentReaction: "confused",
      childReaction: "proud",
    },
    {
      parents: "gh",
      child: "bf",
      punchline: "Lost a stripe, gold star.",
      childColor: "#35a100",
      parentReaction: "shocked",
      childReaction: "innocent",
      childEyes: "up", // the gold star sits in the middle
      parentEyes: "up", // the black star sits in the middle
    },
  ],
};

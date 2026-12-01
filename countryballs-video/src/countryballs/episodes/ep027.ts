import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep027, classic Flag Family: #46 ML->BO, #49 LT->GA, #47 IT->NG, #48 CL->CZ (reveal colours: red, blue, green, blue)
export const ep027: Episode = {
  id: "ep027",
  music: "sand-castle",
  layout: "low-child",
  rounds: [
    {
      parents: "cl",
      child: "cz",
      punchline: "My square became a triangle.",
      childColor: "#11457e",
      parentReaction: "proud",
      childReaction: "smug",
    },
    {
      parents: "it",
      child: "ng",
      punchline: "I swapped red for green.",
      childColor: "#008753",
      parentReaction: "disappointed",
      childReaction: "innocent",
    },
    {
      parents: "ml",
      child: "bo",
      punchline: "I lay down and got fancy.",
      childColor: "#d52b1e",
      parentReaction: "confused",
      childReaction: "smug",
      childEyes: "up",
    },
    {
      parents: "lt",
      child: "ga",
      punchline: "I went to the sea.",
      childColor: "#006dbc",
      parentReaction: "squint",
      childReaction: "proud",
    },
  ],
};

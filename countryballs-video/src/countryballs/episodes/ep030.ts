import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep030, classic, timely round (Kenya Jamhuri Day 12 Dec): #66 DK->CH, #67 GR->UY, #68 MW->KE, #69 TH->CR
// reveal colours: red, blue, green, red
export const ep030: Episode = {
  id: "ep030",
  music: "claudio-the-worm",
  layout: "low-child",
  rounds: [
    {
      parents: "dk",
      child: "ch",
      punchline: "I centered my cross.",
      childColor: "#d52b1e",
      parentReaction: "squint",
      childReaction: "proud",
    },
    {
      parents: "gr",
      child: "uy",
      punchline: "I swapped my cross for a sun.",
      childColor: "#0038a8",
      parentReaction: "confused",
      childReaction: "smug",
      childEyes: "down",
    },
    {
      parents: "mw",
      child: "ke",
      punchline: "I swapped my sun for a shield.",
      childColor: "#006600",
      parentReaction: "shocked",
      parentEyes: "down",
      childReaction: "innocent",
      childEyes: "up",
    },
    {
      parents: "th",
      child: "cr",
      punchline: "I swapped red and blue.",
      childColor: "#d90000",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
  ],
};

import type { Episode } from "../types";

// Ep042, classic (Western-known round 1), CTA, no cast:
// CA->AT, CO->VE, US->LR, DK->IS
// reveal colours: red, yellow, red, blue
export const ep042: Episode = {
  id: "ep042",
  music: "claudio-the-worm",
  layout: "low-child",
  cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" },
  rounds: [
    {
      parents: "ca",
      child: "at",
      punchline: "I lay down, lost my leaf.",
      childColor: "#c8102e",
      parentReaction: "shocked",
      childReaction: "innocent",
    },
    {
      parents: "co",
      child: "ve",
      punchline: "Eight stars moved in.",
      childColor: "#ffcc00",
      parentReaction: "disappointed",
      childReaction: "proud",
    },
    {
      parents: "us",
      child: "lr",
      punchline: "Fewer stripes, one star.",
      childColor: "#cc0000",
      parentReaction: "shocked",
      childReaction: "smug",
      childEyes: "down", // the star sits in the top-left canton
    },
    {
      parents: "dk",
      child: "is",
      punchline: "I went blue, added red.",
      childColor: "#003897",
      parentReaction: "squint",
      childReaction: "defiant",
    },
  ],
};

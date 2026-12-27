import type { Episode } from "../types";

// Ep053, Twins mix (Western-known round 1), no cast, no CTA, no timely slot:
// NL->LU, IT->IE, CZ->PL, IE->NG
// reveal colours: blue, green, red, green
export const ep053: Episode = {
  id: "ep053",
  music: "rainy-day-games",
  layout: "low-child",
  rounds: [
    {
      parents: "nl",
      child: "lu",
      punchline: "My blue is much lighter.",
      childColor: "#00a1de",
      parentReaction: "confused",
      childReaction: "innocent",
    },
    {
      parents: "it",
      child: "ie",
      punchline: "Orange replaced my red.",
      childColor: "#009a49",
      parentReaction: "squint",
      childReaction: "defiant",
    },
    {
      parents: "cz",
      child: "pl",
      punchline: "I lost my blue triangle.",
      childColor: "#dc143c",
      parentReaction: "shocked",
      childReaction: "proud",
    },
    {
      parents: "ie",
      child: "ng",
      punchline: "I lost my orange.",
      childColor: "#008753",
      parentReaction: "disappointed",
      childReaction: "smug",
    },
  ],
};

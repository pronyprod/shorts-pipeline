import type { Episode } from "../types";

// Ep055, classic (Western-known round 1), no cast, no CTA, timely round 4 (Haiti Independence Day, 1 Jan):
// BE->DE, FR->CR, HU->MX, PH->HT
// reveal colours: gold, red, green, blue
export const ep055: Episode = {
  id: "ep055",
  music: "bubble-bath",
  layout: "low-child",
  rounds: [
    {
      parents: "be",
      child: "de",
      punchline: "My red slid to the middle.",
      childColor: "#ffcc00",
      parentReaction: "confused",
      childReaction: "innocent",
    },
    {
      parents: "fr",
      child: "cr",
      punchline: "I lay down, grew stripes.",
      childColor: "#d90000",
      parentReaction: "shocked",
      childReaction: "smug",
    },
    {
      parents: "hu",
      child: "mx",
      punchline: "I stood up, got an eagle.",
      childColor: "#006847",
      childEyes: "up",
      parentReaction: "squint",
      childReaction: "proud",
    },
    {
      parents: "ph",
      child: "ht",
      punchline: "My sun became a badge.",
      childColor: "#00209f",
      childEyes: "up",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
  ],
};

import type { Episode } from "../types";

// Ep047, classic (Western-known round 1), cast (oddone), no CTA, no timely slot:
// IT->IE, NL->LU, IT->MG, NL->HT
// reveal colours: orange, light blue, red, blue
export const ep047: Episode = {
  id: "ep047",
  music: "rainy-day-games",
  layout: "low-child",
  cast: { who: "oddone", line: "All rectangles. How boring.", after: 2 },
  take: "Luxembourg proves one shade changes everything.",
  rounds: [
    {
      parents: "it",
      child: "ie",
      punchline: "My red turned orange.",
      childColor: "#ff7900",
      parentReaction: "squint",
      childReaction: "defiant",
    },
    {
      parents: "nl",
      child: "lu",
      punchline: "I'm the light blue one.",
      childColor: "#00a1de",
      parentReaction: "confused",
      childReaction: "innocent",
    },
    {
      parents: "it",
      child: "mg",
      punchline: "I moved my white to the front.",
      childColor: "#fc3d32",
      parentReaction: "shocked",
      childReaction: "smug",
    },
    {
      parents: "nl",
      child: "ht",
      punchline: "I lost my stripe, got a badge.",
      childColor: "#00209f",
      parentReaction: "disappointed",
      childReaction: "proud",
      childEyes: "up",
    },
  ],
};

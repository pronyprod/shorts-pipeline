import type { Episode } from "../types";

// Ep054, classic (Western-known round 1), no cast, no CTA, no timely slot:
// ES->PT, DK->FI, BG->IR, CZ->SK
// reveal colours: green, blue, green, red
export const ep054: Episode = {
  id: "ep054",
  music: "claudio-the-worm",
  layout: "low-child",
  rounds: [
    {
      parents: "es",
      child: "pt",
      punchline: "I stood up and went green.",
      childColor: "#006600",
      parentEyes: "up",
      childEyes: "up",
      parentReaction: "shocked",
      childReaction: "proud",
    },
    {
      parents: "dk",
      child: "fi",
      punchline: "My red turned snow white.",
      childColor: "#002f6c",
      parentReaction: "confused",
      childReaction: "innocent",
    },
    {
      parents: "bg",
      child: "ir",
      punchline: "I moved white, got a logo.",
      childColor: "#239f40",
      childEyes: "up",
      parentReaction: "squint",
      childReaction: "defiant",
    },
    {
      parents: "cz",
      child: "sk",
      punchline: "My wedge became a shield.",
      childColor: "#ee1c25",
      childEyes: "up",
      parentReaction: "disappointed",
      childReaction: "smug",
    },
  ],
};

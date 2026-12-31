import type { Episode } from "../types";

// Ep057, classic (Western-known round 1), no cast, no CTA, no timely slot:
// AT->DK, FI->gb-sct, NL->YE, FR->SK
// reveal colours: red, blue, red, blue
export const ep057: Episode = {
  id: "ep057",
  music: "at-the-fair",
  layout: "low-child",
  rounds: [
    {
      parents: "at",
      child: "dk",
      punchline: "My white became a cross.",
      childColor: "#c8102e",
      parentReaction: "confused",
      childReaction: "proud",
    },
    {
      parents: "fi",
      child: "gb-sct",
      punchline: "Blue and white swapped. Tilted.",
      childColor: "#0065bd",
      parentReaction: "squint",
      childReaction: "defiant",
    },
    {
      parents: "nl",
      child: "ye",
      punchline: "My blue turned black.",
      childColor: "#f10600",
      parentReaction: "shocked",
      childReaction: "smug",
    },
    {
      parents: "fr",
      child: "sk",
      punchline: "I lay down, got a shield.",
      childColor: "#0b4ea2",
      childEyes: "up",
      parentReaction: "disappointed",
      childReaction: "innocent",
    },
  ],
};

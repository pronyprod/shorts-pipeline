import type { Episode } from "../types";

// Ep055, classic (Western-known round 1), cast (minimalist), no CTA, no timely slot:
// ES->PE, HU->MX, DE->GH, BG->IR
// reveal colours: red, green, yellow, green
export const ep055: Episode = {
  id: "ep055",
  music: "ukulele-beach",
  layout: "low-child",
  cast: { who: "minimalist", line: "Mexico's eagle? Too busy.", after: 2 },
  take: "Ghana's black star beats any crest.",
  rounds: [
    {
      parents: "es",
      child: "pe",
      punchline: "Stood up. Yellow turned white.",
      childColor: "#d91023",
      parentEyes: "up",
      parentReaction: "shocked",
      childReaction: "smug",
    },
    {
      parents: "hu",
      child: "mx",
      punchline: "I stood up, got an eagle.",
      childColor: "#006847",
      parentReaction: "confused",
      childReaction: "proud",
    },
    {
      parents: "de",
      child: "gh",
      punchline: "My black became a star.",
      childColor: "#fcd116",
      childEyes: "up",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
    {
      parents: "bg",
      child: "ir",
      punchline: "White moved. I got a logo.",
      childColor: "#239f40",
      childEyes: "up",
      parentReaction: "squint",
      childReaction: "innocent",
    },
  ],
};

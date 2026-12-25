import type { Episode } from "../types";

// Ep051, classic (Western-known round 1), cast (hypefan), no CTA, no timely slot:
// NL->TH, ML->PT, RU->PY, CH->TO
// reveal colours: red, green, blue, red
export const ep051: Episode = {
  id: "ep051",
  music: "sand-castle",
  layout: "low-child",
  cast: { who: "hypefan", line: "Portugal! Love that crest!", after: 2 },
  take: "Portugal proves a crest beats a stripe.",
  rounds: [
    {
      parents: "nl",
      child: "th",
      punchline: "Blue sits in the middle now.",
      childColor: "#a51931",
      parentReaction: "shocked",
      childReaction: "smug",
    },
    {
      parents: "ml",
      child: "pt",
      punchline: "I lost my yellow, got a crest.",
      childColor: "#006600",
      childEyes: "up",
      parentReaction: "disappointed",
      childReaction: "proud",
    },
    {
      parents: "ru",
      child: "py",
      punchline: "I flipped and got a seal.",
      childColor: "#0038a8",
      childEyes: "up",
      parentReaction: "squint",
      childReaction: "defiant",
    },
    {
      parents: "ch",
      child: "to",
      punchline: "My cross moved to the corner.",
      childColor: "#c10000",
      parentReaction: "confused",
      childReaction: "innocent",
    },
  ],
};

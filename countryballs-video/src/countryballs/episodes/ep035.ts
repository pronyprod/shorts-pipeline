import type { Episode } from "../types";

// Ep035, classic, timely slot (Malta Republic Day 13 Dec 2026): CZ->PH, PL->MT, PK->DZ, England->GE
// reveal colours: blue, red, green, red
export const ep035: Episode = {
  id: "ep035",
  music: "rainy-day-games",
  layout: "low-child",
  cast: { who: "referee", line: "Malta. Eight out of ten.", after: 2 },
  take: "Malta's medal beats every crest.",
  rounds: [
    {
      parents: "cz",
      child: "ph",
      punchline: "I flipped and got a sun.",
      childColor: "#0038a8",
      parentReaction: "confused",
      childReaction: "proud",
      childEyes: "up",
    },
    {
      parents: "pl",
      child: "mt",
      punchline: "I stood up and got a medal.",
      childColor: "#cf142b",
      parentReaction: "shocked",
      childReaction: "innocent",
    },
    {
      parents: "pk",
      child: "dz",
      punchline: "My moon turned red.",
      childColor: "#006233",
      parentReaction: "disappointed",
      childReaction: "smug",
      childEyes: "up",
    },
    {
      parents: "gb-eng",
      child: "ge",
      punchline: "I added four tiny crosses.",
      childColor: "#ff0000",
      parentReaction: "squint",
      childReaction: "defiant",
      childEyes: "up",
    },
  ],
};

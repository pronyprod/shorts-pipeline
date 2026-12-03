import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep028, classic Flag Family: #54 CO->AM, #55 RU->BG, #52 EG->IQ, #53 RU->RS (reveal colours: red, green, red, blue)
export const ep028: Episode = {
  id: "ep028",
  music: "at-the-fair",
  layout: "low-child",
  rounds: [
    {
      parents: "co",
      child: "am",
      punchline: "My yellow turned red.",
      childColor: "#d90012",
      parentReaction: "confused",
      childReaction: "innocent",
    },
    {
      parents: "ru",
      child: "bg",
      punchline: "I swapped blue for green.",
      childColor: "#00966e",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
    {
      parents: "eg",
      child: "iq",
      punchline: "I swapped my eagle for writing.",
      childColor: "#ce1126",
      parentReaction: "shocked",
      childReaction: "proud",
      childEyes: "up",
    },
    {
      parents: "ru",
      child: "rs",
      punchline: "I flipped and got a crest.",
      childColor: "#0c4076",
      parentReaction: "squint",
      childReaction: "smug",
      childEyes: "down",
    },
  ],
};

import type { FormatEpisodeData } from "../formats/types";

// FLAG_PAIR_BANK.md Ep024, reverse quiz: GN->BJ, CN->VN, US->CU, KW->JO (reveal colours: yellow, red, blue, green)
export const ep024: FormatEpisodeData = {
  id: "ep024",
  music: "claudio-the-worm",
  rounds: [
    {
      format: "reverse",
      parents: "gn",
      child: "bj",
      punchline: "I stacked two stripes.",
      color: "#fcd116",
      parentReaction: "confused",
      childReaction: "smug",
    },
    {
      format: "reverse",
      parents: "cn",
      child: "vn",
      punchline: "My stars merged into one.",
      color: "#ee1c25",
      parentReaction: "shocked",
      childReaction: "proud",
      parentEyes: "up",
      childEyes: "up",
    },
    {
      format: "reverse",
      parents: "us",
      child: "cu",
      punchline: "My stars hid in a triangle.",
      color: "#192f5d",
      parentReaction: "squint",
      childReaction: "innocent",
    },
    {
      format: "reverse",
      parents: "kw",
      child: "jo",
      punchline: "My black wedge turned red.",
      color: "#007a3d",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
  ],
};

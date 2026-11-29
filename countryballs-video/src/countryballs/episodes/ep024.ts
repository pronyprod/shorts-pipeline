import type { FormatEpisodeData } from "../formats/types";

// FLAG_PAIR_BANK.md Ep024, reverse quiz (reveal colours: blue, red, green, yellow)
export const ep024: FormatEpisodeData = {
  id: "ep024",
  music: "claudio-the-worm",
  rounds: [
    {
      format: "reverse",
      parents: "us",
      child: "cl",
      punchline: "I kept just one star.",
      color: "#192f5d",
      parentReaction: "shocked",
      childReaction: "proud",
    },
    {
      format: "reverse",
      parents: "ch",
      child: "to",
      punchline: "My cross moved house.",
      color: "#d52b1e",
      parentReaction: "confused",
      parentEyes: "up",
      childReaction: "smug",
    },
    {
      format: "reverse",
      parents: "bg",
      child: "mg",
      punchline: "My white stripe stood up.",
      color: "#00966e",
      parentReaction: "squint",
      childReaction: "innocent",
    },
    {
      format: "reverse",
      parents: "sn",
      child: "gw",
      punchline: "My star turned black.",
      color: "#ffee00",
      parentReaction: "disappointed",
      childReaction: "defiant",
      parentEyes: "up",
    },
  ],
};

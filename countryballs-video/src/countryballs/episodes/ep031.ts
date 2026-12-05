import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep031, classic: #70 FR->RU, #71 BE->TD, #72 HR->SI, #73 YE->SD
// reveal colours: blue, yellow, red, green
export const ep031: Episode = {
  id: "ep031",
  music: "bubble-bath",
  layout: "low-child",
  rounds: [
    {
      parents: "fr",
      child: "ru",
      punchline: "I lay down and shuffled.",
      childColor: "#0039a6",
      parentReaction: "confused",
      childReaction: "smug",
    },
    {
      parents: "be",
      child: "td",
      punchline: "I swapped black for blue.",
      childColor: "#fecb00",
      parentReaction: "disappointed",
      childReaction: "innocent",
    },
    {
      parents: "hr",
      child: "si",
      punchline: "I flipped and got mountains.",
      childColor: "#d50000",
      parentReaction: "shocked",
      parentEyes: "down",
      childReaction: "proud",
    },
    {
      parents: "ye",
      child: "sd",
      punchline: "I got a green triangle.",
      childColor: "#009a00",
      parentReaction: "squint",
      childReaction: "defiant",
    },
  ],
};

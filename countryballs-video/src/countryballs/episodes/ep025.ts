import type { Episode } from "../types";

// Ep025, classic Flag Family, timely slot (UAE National Day 2 Dec): AE->KW, EG->IQ, CO->VE, RU->LU (reveal colours: green, red, yellow, blue)
export const ep025: Episode = {
  id: "ep025",
  music: "bubble-bath",
  layout: "low-child",
  rounds: [
    {
      parents: "ae",
      child: "kw",
      punchline: "My red bar lay down.",
      childColor: "#00d941",
      parentReaction: "shocked",
      childReaction: "proud",
    },
    {
      parents: "eg",
      child: "iq",
      punchline: "Eagle out, writing in.",
      childColor: "#ce1126",
      childEyes: "up",
      parentReaction: "confused",
      childReaction: "defiant",
    },
    {
      parents: "co",
      child: "ve",
      punchline: "I added eight stars.",
      childColor: "#ffcc00",
      childEyes: "up",
      parentReaction: "squint",
      childReaction: "smug",
    },
    {
      parents: "ru",
      child: "lu",
      punchline: "I put red on top.",
      childColor: "#00a1de",
      parentReaction: "disappointed",
      childReaction: "innocent",
    },
  ],
};

import type { Episode } from "../types";

// Ep037, classic (Western-known round 1), no cast, no CTA: DE->BE, US->CL, MX->IE, GB->gb-sct
// reveal colours: yellow, red, orange, blue
export const ep037: Episode = {
  id: "ep037",
  music: "bubble-bath",
  layout: "low-child",
  rounds: [
    {
      parents: "de",
      child: "be",
      punchline: "I stood up.",
      childColor: "#fdda24",
      parentReaction: "shocked",
      childReaction: "proud",
    },
    {
      parents: "us",
      child: "cl",
      punchline: "I kept one big star.",
      childColor: "#d52b1e",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
    {
      parents: "mx",
      child: "ie",
      punchline: "Eagle gone. Now orange.",
      childColor: "#ff883e",
      parentReaction: "shocked",
      childReaction: "innocent",
    },
    {
      parents: "gb",
      child: "gb-sct",
      punchline: "I kept only the X.",
      childColor: "#0065bd",
      parentReaction: "squint",
      childReaction: "smug",
    },
  ],
};

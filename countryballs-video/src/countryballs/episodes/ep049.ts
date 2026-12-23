import type { Episode } from "../types";

// Ep049, classic (Western-known round 1), no cast, no CTA, no timely slot:
// CN->TR, AD->BE, FR->MX, AT->EG
// reveal colours: red, yellow, green, red
export const ep049: Episode = {
  id: "ep049",
  music: "bubble-bath",
  layout: "low-child",
  rounds: [
    {
      parents: "cn",
      child: "tr",
      punchline: "I traded stars for a moon.",
      childColor: "#e30a17",
      parentReaction: "squint",
      childReaction: "smug",
    },
    {
      parents: "ad",
      child: "be",
      punchline: "I swapped blue for black.",
      childColor: "#ffd90c",
      parentReaction: "confused",
      childReaction: "innocent",
    },
    {
      parents: "fr",
      child: "mx",
      punchline: "I went green, got an eagle.",
      childColor: "#006847",
      parentReaction: "squint",
      childReaction: "smug",
    },
    {
      parents: "at",
      child: "eg",
      punchline: "I went black, got an eagle.",
      childColor: "#ce1126",
      parentReaction: "shocked",
      childReaction: "defiant",
    },
  ],
};

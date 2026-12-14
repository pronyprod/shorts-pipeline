import type { Episode } from "../types";

// Ep040, classic (Western-known round 1), timely round 4 (Qatar National Day 18 Dec), cast (hypefan), CTA:
// FR->IT, NL->ID, GB->FJ, BH->QA
// reveal colours: green, red, blue, maroon
export const ep040: Episode = {
  id: "ep040",
  music: "at-the-fair",
  layout: "low-child",
  cast: { who: "hypefan", line: "Indonesia! Love that red!", after: 2 },
  take: "Italy proves one stripe changes everything.",
  cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" },
  rounds: [
    {
      parents: "fr",
      child: "it",
      punchline: "I went green.",
      childColor: "#009246",
      parentReaction: "squint",
      childReaction: "smug",
    },
    {
      parents: "nl",
      child: "id",
      punchline: "I lost my blue stripe.",
      childColor: "#e70011",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
    {
      parents: "gb",
      child: "fj",
      punchline: "I went sky blue.",
      childColor: "#68bfe5",
      parentReaction: "proud",
      childReaction: "smug",
    },
    {
      parents: "bh",
      child: "qa",
      punchline: "Nine points, now maroon.",
      childColor: "#8d1b3d",
      parentReaction: "shocked",
      childReaction: "proud",
    },
  ],
};

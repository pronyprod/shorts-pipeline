import type { Episode } from "../types";

// Ep039, classic (Western-known round 1), cast (minimalist), no CTA: US->PR, PH->CU, CA->LB, US->TG
// reveal colours: red, blue, red, green
export const ep039: Episode = {
  id: "ep039",
  music: "sand-castle",
  layout: "low-child",
  cast: { who: "minimalist", line: "Cuba. Still too busy.", after: 2 },
  take: "Puerto Rico kept one star, nailed it.",
  rounds: [
    {
      parents: "us",
      child: "pr",
      punchline: "Fifty stars became one.",
      childColor: "#ed0000",
      parentReaction: "shocked",
      childReaction: "smug",
    },
    {
      parents: "ph",
      child: "cu",
      punchline: "Stripes in, sun out.",
      childColor: "#002a8f",
      parentReaction: "confused",
      childReaction: "proud",
    },
    {
      parents: "ca",
      child: "lb",
      punchline: "I lay down, grew a tree.",
      childColor: "#ee161f",
      parentReaction: "squint",
      childReaction: "innocent",
    },
    {
      parents: "us",
      child: "tg",
      punchline: "I went green and yellow.",
      childColor: "#118600",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
  ],
};

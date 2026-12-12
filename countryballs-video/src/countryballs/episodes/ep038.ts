import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep038, twins: #88 GB->NZ, #87 SG->MC, #89 PY->HR, #90 MG->BG
// reveal colours: blue, red, blue, green
export const ep038: Episode = {
  id: "ep038",
  music: "ukulele-beach",
  layout: "low-child",
  rounds: [
    {
      parents: "gb",
      child: "nz",
      punchline: "I went south, got stars.",
      childColor: "#00247d",
      parentReaction: "proud",
      childReaction: "smug",
    },
    {
      parents: "sg",
      child: "mc",
      punchline: "I lost my moon.",
      childColor: "#f31830",
      parentReaction: "shocked",
      childReaction: "innocent",
    },
    {
      parents: "py",
      child: "hr",
      punchline: "My seal grew a crown.",
      childColor: "#171796",
      parentReaction: "confused",
      childReaction: "proud",
    },
    {
      parents: "mg",
      child: "bg",
      punchline: "I lay down and reshuffled.",
      childColor: "#00966e",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
  ],
  cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" },
};

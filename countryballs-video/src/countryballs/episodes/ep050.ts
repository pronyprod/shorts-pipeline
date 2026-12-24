import type { Episode } from "../types";

// Ep050, classic (Western-known round 1), no cast, CTA, timely slot (round 3: FI->IS, Finland Independence Day 6 Dec):
// GR->CU, CA->LV, FI->IS, HU->IN
// reveal colours: blue, dark red, blue, orange
export const ep050: Episode = {
  id: "ep050",
  music: "ukulele-beach",
  layout: "low-child",
  cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" },
  rounds: [
    {
      parents: "gr",
      child: "cu",
      punchline: "I traded my cross for a star.",
      childColor: "#002a8f",
      parentReaction: "shocked",
      childReaction: "smug",
    },
    {
      parents: "ca",
      child: "lv",
      punchline: "I'm sideways now. No leaf.",
      childColor: "#981e32",
      parentReaction: "squint",
      childReaction: "proud",
    },
    {
      parents: "fi",
      child: "is",
      punchline: "I flipped blue, added red.",
      childColor: "#003897",
      parentReaction: "confused",
      childReaction: "innocent",
    },
    {
      parents: "hu",
      child: "in",
      punchline: "I got a wheel, went orange.",
      childColor: "#ff9933",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
  ],
};

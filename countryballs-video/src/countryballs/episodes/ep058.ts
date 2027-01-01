import type { Episode } from "../types";

// Ep058, Twins mix (Western-known round 1), no cast, CTA, no timely slot:
// SE->UA, CH->GE, GB-WLS->BT, MA->VN
// reveal colours: blue, red, orange, red
export const ep058: Episode = {
  id: "ep058",
  music: "rainy-day-games",
  layout: "low-child",
  cta: { say: "Follow for more!", show: "NEW FLAG FAMILY EVERY DAY" },
  rounds: [
    {
      parents: "se",
      child: "ua",
      punchline: "I ditched the cross.",
      childColor: "#0057b8",
      parentReaction: "confused",
      childReaction: "smug",
    },
    {
      parents: "ch",
      child: "ge",
      punchline: "I grew four baby crosses.",
      childColor: "#ff0000",
      parentEyes: "up",
      parentReaction: "shocked",
      childReaction: "proud",
    },
    {
      parents: "gb-wls",
      child: "bt",
      punchline: "My dragon turned white.",
      childColor: "#ff4e12",
      parentEyes: "up",
      childEyes: "up",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
    {
      parents: "ma",
      child: "vn",
      punchline: "My green star went gold.",
      childColor: "#da251d",
      parentEyes: "up",
      childEyes: "up",
      parentReaction: "squint",
      childReaction: "innocent",
    },
  ],
};

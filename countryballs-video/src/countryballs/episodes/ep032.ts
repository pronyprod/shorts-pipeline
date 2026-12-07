import type { Episode } from "../types";

// FLAG_PAIR_BANK.md Ep032, classic: #86 RU->NL, #84 DK->SE, #85 JP->KR, #87 CU->PR
// reveal colours: red, blue, red, blue
export const ep032: Episode = {
  id: "ep032",
  music: "ukulele-beach",
  layout: "low-child",
  rounds: [
    {
      parents: "ru",
      child: "nl",
      punchline: "I moved red to the top.",
      childColor: "#ae1c28",
      parentReaction: "squint",
      childReaction: "smug",
    },
    {
      parents: "dk",
      child: "se",
      punchline: "I went blue and yellow.",
      childColor: "#005293",
      parentReaction: "shocked",
      childReaction: "innocent",
    },
    {
      parents: "jp",
      child: "kr",
      punchline: "I added four symbols.",
      childColor: "#cd2e3a",
      parentReaction: "confused",
      childReaction: "proud",
    },
    {
      parents: "cu",
      child: "pr",
      punchline: "My triangle turned blue.",
      childColor: "#0050f0",
      parentReaction: "disappointed",
      childReaction: "defiant",
    },
  ],
  cast: { who: "referee", line: "Sweden. Eight out of ten.", after: 2 },
  take: "Sweden pulled off the cleanest swap.",
};

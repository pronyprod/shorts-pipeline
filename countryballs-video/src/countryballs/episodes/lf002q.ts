import type { Episode } from "../types";

// Long-form lf002 "Flag Family explained: the Nordic cross family" (owner 28 Dec 2026, OWNER_RULES L1-L5): the act-3
// quiz, our own countryballs, no music of its own (the long-form's track runs under it).
// DK->NO, NO->IS, SE->AX, DK->FO
export const lf002q: Episode = {
  id: "lf002q",
  layout: "low-child",
  rounds: [
    { parents: "dk", child: "no", punchline: "I added a blue cross.", childColor: "#ba0c2f", parentReaction: "confused", childReaction: "proud" },
    { parents: "no", child: "is", punchline: "I swapped red and blue.", childColor: "#02529c", parentReaction: "shocked", childReaction: "smug" },
    { parents: "se", child: "ax", punchline: "A red cross for Finland.", childColor: "#0064ad", parentReaction: "squint", childReaction: "innocent" },
    { parents: "dk", child: "fo", punchline: "I turned your red white.", childColor: "#005eb8", parentReaction: "disappointed", childReaction: "defiant" },
  ],
};

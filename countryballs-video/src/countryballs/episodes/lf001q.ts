import type { Episode } from "../types";

// Long-form lf001 "Flag Family explained: the red-white-blue family" (owner 28 Dec 2026, OWNER_RULES L1-L5): the
// act-3 quiz, our own countryballs, no music of its own (the long-form's track runs under it).
// NL->LU, RU->SI, RU->SK, RU->RS
export const lf001q: Episode = {
  id: "lf001q",
  layout: "low-child",
  rounds: [
    { parents: "nl", child: "lu", punchline: "Same stripes, but sky blue.", childColor: "#00a1de", parentReaction: "squint", childReaction: "smug" },
    { parents: "ru", child: "si", punchline: "I brought my own mountain.", childColor: "#005ce5", parentReaction: "shocked", childReaction: "proud" },
    { parents: "ru", child: "sk", punchline: "Double cross on three hills.", childColor: "#0b4ea2", parentReaction: "confused", childReaction: "defiant" },
    { parents: "ru", child: "rs", punchline: "I flipped you upside down.", childColor: "#c6363c", parentReaction: "disappointed", childReaction: "laughing" },
  ],
};

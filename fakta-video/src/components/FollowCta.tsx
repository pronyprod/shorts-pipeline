// End CTA (P-1209-b, owner 9 Dec 2026: subscribers). Only in episodes that `node ci/grow.mjs plan` gives the CTA:
// the LAST script segment is { id: "follow", part: "cta", say: <the plan's line> } (in the same Gemini take, no extra
// request), and the episode puts <FollowCta from={S.follow} to={END} show={<the plan's show>} /> on top of its last
// scene. 1-2 s, after the question and "Tulis di komentar", before the end: never before the payoff, never at the start.
// The scene below stays visible (dimmed), so the loop back to the hook is not broken by a hard cut.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";
import { Headline, Pill } from "./ui";

export const FollowCta: React.FC<{ from: number; to: number; show: string }> = ({ from, to, show }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < from - 0.05 || t >= to) return null;
  const dim = interpolate(t, [from - 0.05, from + 0.15], [0, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tap = interpolate(t, [from + 0.5, from + 0.6, from + 0.75], [1, 0.88, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: C.angkasa, opacity: dim }} />
      <Headline x={540} y={760} from={from} to={to + 1} size={84}>
        {show}
      </Headline>
      <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", transform: `scale(${tap})`, transformOrigin: "540px 1010px" }}>
        <Pill x={540} y={1010} from={from + 0.1} to={to + 1} size={84} bg={C.koral} fg={C.putih}>
          FOLLOW
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

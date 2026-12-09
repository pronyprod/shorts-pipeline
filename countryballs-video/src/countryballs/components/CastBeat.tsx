import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CAST, CAST_LEAD, CTA_LEAD, type CastId } from "../cast";
import { labelStyle } from "../theme";
import { Background } from "./Background";
import { Caption } from "./Caption";
import { CountryBall } from "./CountryBall";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// One recurring-cast beat (cast.ts): the cast ball pops in, its name tag on top, says its line (caption below).
export const CastBeat: React.FC<{ who: CastId; line: string; episodeId: string }> = ({ who, line, episodeId }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = CAST[who];
  const pop = interpolate(frame, [0, Math.round(0.3 * fps)], [0, 1], { ...clamp, easing: Easing.spring({ damping: 11 }) });
  const bob = Math.sin(frame / 9) * 6;
  const talk = (frame - Math.round(CAST_LEAD * fps)) / fps;
  return (
    <AbsoluteFill>
      <Background color="#7F8887" />
      <div style={{ ...labelStyle, position: "absolute", top: 300, width: "100%", textAlign: "center", fontSize: 76, opacity: pop }}>
        {c.name}
      </div>
      <CountryBall flag={c.flag} size={520} expression="half" reaction={c.reaction} reactionTime={talk} side={0} style={{ left: 540, top: 900 + bob, transform: `scale(${pop})` }} />
      {talk >= 0 ? <Caption text={line} bottom={1536} pill big /> : null}
      <Audio src={staticFile(`voices/${episodeId}/cast.wav`)} from={Math.round(CAST_LEAD * fps)} />
    </AbsoluteFill>
  );
};

// "Our take" card before the loop fade: one short opinion line.
export const TakeCard: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = interpolate(frame, [0, Math.round(0.25 * fps)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Background color="#3A3F48" />
      <div style={{ ...labelStyle, position: "absolute", top: 380, width: "100%", textAlign: "center", fontSize: 72, opacity: pop }}>
        OUR TAKE:
      </div>
      <Caption text={text} bottom={1100} pill big />
    </AbsoluteFill>
  );
};

// End CTA (P-1209-b, owner 9 Dec 2026): the last round's kid pops back in and asks for a follow, 1-1.5 s, after the
// payoff and before the loop fade (never at the start). A red FOLLOW button gets "tapped" once.
// With an "our take" card the CTA rides on that card (button + the kid's line, no extra length: a cast episode has no
// room for another 1-1.5 s under the 24.7 s limit); the take text stays the main text.
export const CtaCard: React.FC<{ show: string; child: string; episodeId: string; take?: string }> = ({ show, child, episodeId, take }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = interpolate(frame, [0, Math.round(0.2 * fps)], [0, 1], { ...clamp, easing: Easing.spring({ damping: 12 }) });
  const tapAt = take ? 0.75 : 0.45;
  const tap = interpolate(frame, [Math.round(tapAt * fps), Math.round((tapAt + 0.1) * fps), Math.round((tapAt + 0.25) * fps)], [1, 0.88, 1], clamp);
  const bob = Math.sin(frame / 6) * 8;
  return (
    <AbsoluteFill>
      <Background color={take ? "#3A3F48" : "#2E3440"} />
      {take ? (
        <>
          <div style={{ ...labelStyle, position: "absolute", top: 380, width: "100%", textAlign: "center", fontSize: 72, opacity: pop }}>OUR TAKE:</div>
          <Caption text={take} bottom={1100} pill big />
        </>
      ) : (
        <CountryBall flag={child} size={460} expression="open" reaction="proud" reactionTime={frame / fps} side={0} style={{ left: 540, top: 780 + bob, transform: `scale(${pop})` }} />
      )}
      <div
        style={{
          ...labelStyle,
          position: "absolute",
          left: "50%",
          top: take ? 1250 : 1140,
          transform: `translateX(-50%) scale(${pop * tap})`,
          background: "#E53935",
          borderRadius: 60,
          padding: "22px 64px",
          fontSize: 84,
          textShadow: "none",
        }}
      >
        FOLLOW
      </div>
      {take ? null : <Caption text={show} bottom={440} pill big />}
      <Audio src={staticFile(`voices/${episodeId}/cta.wav`)} from={Math.round((take ? 0.2 : CTA_LEAD) * fps)} />
    </AbsoluteFill>
  );
};

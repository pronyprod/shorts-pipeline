import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CAST, CAST_LEAD, type CastId } from "../cast";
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

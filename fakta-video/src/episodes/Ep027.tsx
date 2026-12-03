// Episode 27 (Kenapa): why the sink pipe is a U-bend. Locked template (from Ep022), captions v2 + SfxLayer2 + v2 mix.
// Infographic only: a sink, a U-shaped pipe, a water plug, counters, pills.
import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Counter, Headline, Pill, Stamp, useT } from "../components/ui";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep027-captions.json";
import timing from "./ep027-timing.json";
import { KEYS, type SegmentId } from "./ep027-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 2.8; // voice is 37.5 s and the run had no requests left to lengthen it: 40.3 s total
export const EP027_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP027_TRACK = pickTrack(27, EP027_SECONDS);

const TXT = 54;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};



const QEND = EP027_SECONDS + 1;

// the pipe: a U-bend; the water plug sits in the bottom, dries up in the twist, refills at the tap
const PIPE_L = 340, PIPE_W = 400, PIPE_T = 640, PIPE_H = 330, BORDER = 56;
const U: React.CSSProperties = { position: "absolute", boxSizing: "border-box", width: PIPE_W, height: PIPE_H, border: `${BORDER}px solid`, borderTop: "none", borderRadius: "0 0 200px 200px" };
const Pipe: React.FC = () => {
  const t = useT();
  const FULL = 150;
  const dry0 = at("twist", "menguap"), dry1 = at("twist", "habis");
  const fill0 = at("fix", "nyalakan"), fill1 = at("fix", "terisi");
  let h = FULL;
  if (t > dry0) h = FULL * (1 - Math.max(0, Math.min(1, (t - dry0) / Math.max(0.4, dry1 - dry0))));
  if (t > fill0) h = FULL * Math.max(0, Math.min(1, (t - fill0) / Math.max(0.4, fill1 - fill0)));
  const tapOn = t > fill0 && t < fill1 + 0.6;
  return (
    <>
      <div style={{ position: "absolute", left: 220, top: 500, width: 640, height: 130, borderRadius: "30px 30px 160px 160px", background: "#d9d2c4", border: `10px solid ${C.tinta}` }} />
      {tapOn && <div style={{ position: "absolute", left: PIPE_L + 20, top: 400, width: 24, height: 110, background: C.toska, opacity: 0.85 }} />}
      <div style={{ ...U, left: PIPE_L, top: PIPE_T, borderColor: "#8a8fa0" }} />
      <div style={{ position: "absolute", left: PIPE_L, top: PIPE_T + PIPE_H - h, width: PIPE_W, height: h, overflow: "hidden" }}>
        <div style={{ ...U, left: 0, top: -(PIPE_H - h), borderColor: C.toska }} />
      </div>
      <div style={{ position: "absolute", left: PIPE_L + PIPE_W - BORDER, top: PIPE_T, width: BORDER, height: 20, background: "#8a8fa0" }} />
    </>
  );
};

const Overlays: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,20,60,1) 0%, rgba(27,16,40,1) 55%, rgba(7,6,13,1) 100%)" }} />
    <Pipe />

    {/* HOOK */}
    <Headline x={W / 2} y={230} from={0} to={S.why} size={96} color={C.kunyit}>Pipa wastafel</Headline>
    <Pill x={W / 2} y={380} from={at("hook", "melengkung")} to={S.why} size={TXT} bg={C.toska}>Kenapa melengkung?</Pill>
    <Stamp x={W / 2} y={1200} from={at("hook", "leher")} to={S.why} color={C.koral} size={72}>Leher angsa</Stamp>

    {/* WHY */}
    <Pill x={W / 2} y={170} from={S.why} to={S.twist} size={TXT} bg={C.toska}>Air tertinggal = sumbat</Pill>
    <Pill x={W / 2} y={1060} from={at("why", "bau")} to={S.twist} size={TXT}>Bau selokan tertahan</Pill>
    <Stamp x={W / 2} y={1200} from={at("why", "nggak")} to={S.twist} color={C.koral} size={72}>Pipa lurus = bau naik</Stamp>

    {/* TWIST */}
    <Headline x={W / 2} y={170} from={S.twist} to={at("twist", "menguap")} size={96} color={C.koral}>Tapi tunggu…</Headline>
    <Pill x={W / 2} y={170} from={at("twist", "menguap")} to={S.fix} size={TXT}>Rumah lama ditinggal</Pill>
    <Headline x={W / 2} y={380} from={at("twist", "menguap")} to={S.fix} size={110} color={C.kunyit}>AIR MENGUAP</Headline>
    <Stamp x={W / 2} y={1200} from={at("twist", "langsung")} to={S.fix} color={C.koral} size={72}>Bau masuk!</Stamp>

    {/* FIX */}
    <Pill x={W / 2} y={170} from={S.fix} to={S.tebak} size={TXT} bg={C.kunyit}>Obatnya gampang</Pill>
    <Headline x={W / 2} y={300} from={at("fix", "nyalakan")} to={S.tebak} size={100} color={C.kunyit}>NYALAKAN KERAN</Headline>
    <Pill x={W / 2} y={1200} from={at("fix", "terisi")} to={S.tebak} size={TXT} bg={C.toska}>Sumbat terisi lagi</Pill>

    {/* TEBAK DULU */}
    <Pill x={W / 2} y={170} from={at("tebak", "Tebak")} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Tebak")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1200} from={at("tebak", "berapa")} to={S.reveal} size={TXT} bg={C.koral} fg={C.putih}>Tebal sumbat air?</Pill>

    {/* REVEAL */}
    <Pill x={W / 2} y={170} from={S.reveal} to={S.question} size={TXT}>Tebal sumbat air</Pill>
    <Counter x={W / 2} y={380} from={S.reveal} to={S.question} a={0} b={5} t0={S.reveal} t1={at("reveal", "lima")} unit=" cm" size={170} color={C.kunyit} />
    <Stamp x={W / 2} y={1200} from={at("reveal", "sentimeter!")} to={S.question} color={C.koral} size={72}>Minimal 5 cm (2 inci)</Stamp>

    {/* IDENTITY QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={96}>
      Wastafelmu <span style={{ color: C.kunyit }}>di mana?</span>
    </Headline>
    <Pill x={330} y={1200} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Dapur</Pill>
    <Pill x={760} y={1200} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Kamar mandi</Pill>
    <Pill x={W / 2} y={1310} from={at("question", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Tulis di komentar ↓</Pill>
  </>
);

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal" || s.id === "twist").map((s) => [s.start, s.end] as [number, number]);
const SFX_EXTRA = [
  { at: at("reveal", "lima"), name: "impact" as const },
  { at: at("twist", "menguap"), name: "pop" as const },
];

export const Ep027: React.FC = () => {
  useT();
  const plan = useMemo(() => planCaptions2(captions, segments, KEYS, BOUNCE), []);
  const icons = [at("hook", "melengkung"), at("why", "bau"), at("twist", "menguap"), at("fix", "nyalakan"), at("fix", "terisi"), S.question + 0.25];
  const counts: [number, number][] = [
    [S.reveal, at("reveal", "lima")],
  ];
  const lands = [at("reveal", "sentimeter!"), at("twist", "langsung")];
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={plan}>
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={plan} />
      <Soundtrack voice="voice/ep027.wav" voiceLufs={-16.2} words={captions} track={EP027_TRACK} seconds={EP027_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP027_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(plan), zooms: [], icons, counts, lands }} />
    </AbsoluteFill>
  );
};

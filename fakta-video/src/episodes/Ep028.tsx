// Episode 26 (geography): "Pulau Jawa 7% luas, 56% penduduk". Built on Ep027 (captions v2 + SfxLayer2 + v2 mix).
// Infographic only: two bars TO SCALE (7% of land vs 56% of people).
import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { captionMoments2, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp, useT } from "../components/ui";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep028-captions.json";
import timing from "./ep028-timing.json";
import { KEYS, type SegmentId } from "./ep028-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 1.5;
export const EP028_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP028_TRACK = pickTrack(28, EP028_SECONDS);

const TXT = 54;
const QEND = EP028_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};


// bars to scale: full track = 100% of Indonesia
const TRACK_X = 100;
const TRACK_W = 880;
const Bar: React.FC<{ y: number; pct: number; from: number; grow: number; to: number; color: string; label: string }> = ({ y, pct, from, grow, to, color, label }) => {
  const t = useT();
  if (t < from || t > to) return null;
  const k = interpolate(t, [grow, grow + 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const enter = interpolate(t, [from, from + 0.3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: TRACK_X, top: y, width: TRACK_W, opacity: enter }}>
      <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: TXT, color: C.putih, marginBottom: 14, textTransform: "uppercase", textShadow: `0 4px 0 ${C.tinta}` }}>{label}</div>
      <div style={{ width: TRACK_W, height: 110, borderRadius: 24, background: "rgba(255,255,255,0.12)", border: `6px solid ${C.krim}`, boxSizing: "border-box", overflow: "hidden" }}>
        <div style={{ width: (TRACK_W * pct * k) / 100, height: "100%", background: color }} />
      </div>
    </div>
  );
};

const Overlays: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,16,50,1) 0%, rgba(27,16,40,1) 55%, rgba(7,6,13,1) 100%)" }} />

    {/* bars: land stays from the land line; people appears with the population line */}
    <Bar y={560} pct={7} from={at("land", "Luas")} grow={at("land", "tujuh")} to={S.question} color={C.toska} label="Luas Indonesia" />
    <Bar y={800} pct={56.1} from={S.people} grow={S.reveal} to={S.question} color={C.kunyit} label="Penduduk Indonesia" />

    {/* HOOK */}
    <Headline x={W / 2} y={230} from={0} to={S.land} size={120} color={C.kunyit}>Pulau Jawa</Headline>
    <Pill x={W / 2} y={430} from={at("hook", "kecil")} to={S.land} size={TXT} bg={C.toska}>Kecil banget…</Pill>
    <Stamp x={W / 2} y={1000} from={at("hook", "berapa")} to={S.land} color={C.koral} size={72}>Isinya berapa?</Stamp>

    {/* LAND */}
    <Pill x={W / 2} y={170} from={S.land} to={S.people} size={TXT} bg={C.toska}>Luas Jawa</Pill>
    <Headline x={W / 2} y={380} from={at("land", "tujuh")} to={S.people} size={180} color={C.kunyit}>±7%</Headline>
    <Pill x={W / 2} y={1130} from={at("land", "Sisanya")} to={S.people} size={TXT}>Sumatra · Kalimantan · Papua</Pill>

    {/* PEOPLE */}
    <Pill x={W / 2} y={170} from={S.people} to={S.twist} size={TXT} bg={C.krim}>Penduduk Indonesia</Pill>
    <Headline x={W / 2} y={380} from={at("people", "dua")} to={S.twist} size={150} color={C.kunyit}>±270 juta</Headline>

    {/* TWIST */}
    <Headline x={W / 2} y={170} from={S.twist} to={S.tebak} size={96} color={C.koral}>Tapi tunggu…</Headline>
    <Headline x={W / 2} y={380} from={at("twist", "seratus")} to={S.tebak} size={150} color={C.kunyit}>151 juta</Headline>
    <Pill x={W / 2} y={1130} from={at("twist", "Padat")} to={S.tebak} size={TXT} bg={C.koral} fg={C.putih}>Tinggal di Jawa</Pill>

    {/* TEBAK DULU */}
    <Pill x={W / 2} y={170} from={at("tebak", "Tebak")} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Tebak")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1120} from={at("tebak", "berapa")} to={S.reveal} size={TXT} bg={C.koral} fg={C.putih}>% penduduk di Jawa</Pill>

    {/* REVEAL */}
    <Pill x={W / 2} y={170} from={S.reveal} to={S.question} size={TXT}>Penduduk di Jawa</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "Lima")} to={S.question} size={190} color={C.kunyit}>56%</Headline>
    <Stamp x={W / 2} y={1120} from={at("reveal", "separuh!")} to={S.question} color={C.koral} size={72}>Lebih dari separuh</Stamp>

    {/* IDENTITY QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={96}>
      Kamu tinggal di <span style={{ color: C.kunyit }}>pulau apa?</span>
    </Headline>
    <Pill x={290} y={1000} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Jawa</Pill>
    <Pill x={790} y={1000} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Sumatra</Pill>
    <Pill x={290} y={1110} from={S.question + 0.41} to={QEND} size={TXT} bg={C.kunyit}>Sulawesi</Pill>
    <Pill x={790} y={1110} from={S.question + 0.49} to={QEND} size={TXT} bg={C.kunyit}>Lainnya</Pill>
  </>
);

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal" || s.id === "twist").map((s) => [s.start, s.end] as [number, number]);
const SFX_EXTRA = [
  { at: at("reveal", "Lima"), name: "impact" as const },
  { at: at("hook", "berapa"), name: "pop" as const },
];

export const Ep028: React.FC = () => {
  useT();
  const plan = useMemo(() => planCaptions2(captions, segments, KEYS, BOUNCE), []);
  const icons = [at("hook", "kecil"), at("land", "Sisanya"), at("twist", "Padat"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Lima"), at("hook", "berapa")];
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={plan}>
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={plan} />
      <Soundtrack voice="voice/ep028.wav" voiceLufs={-16.3} words={captions} track={EP028_TRACK} seconds={EP028_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP028_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(plan), zooms: [], icons, counts, lands }} />
    </AbsoluteFill>
  );
};

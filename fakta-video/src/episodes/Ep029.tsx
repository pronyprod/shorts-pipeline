// Episode 29 (vs dunia): "Pulau Papua hampir sama luas dengan Turki". Built on Ep024 (captions v2 + SfxLayer2 + v2 mix).
// Infographic only: squares TO SCALE (side proportional to sqrt(area)).
import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp, usePop, useT } from "../components/ui";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep029-captions.json";
import timing from "./ep029-timing.json";
import { KEYS, NUM, type SegmentId } from "./ep029-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 3.2; // take is 37.1 s: the last question holds a little longer so the episode reaches 40 s
export const EP029_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP029_TRACK = pickTrack(29, EP029_SECONDS);

const TXT = 54;
const QEND = EP029_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// slow decoration: drifting sea ripples
const Wave: React.FC<{ i: number }> = ({ i }) => {
  const t = useT();
  const x = ((t * (40 + i * 9) + i * 211) % 1400) - 160;
  return <div style={{ position: "absolute", left: x, top: 1180 + i * 40, width: 220, height: 8, borderRadius: 8, background: "rgba(255,255,255,0.14)" }} />;
};

// squares to scale: side = K * sqrt(km2)
const K = 640 / Math.sqrt(NUM.newGuineaKm2);
const side = (km2: number) => K * Math.sqrt(km2);
const CX = W / 2;
const CY = 800;

const Square: React.FC<{ km2: number; from: number; to: number; color: string; fill?: boolean }> = ({ km2, from, to, color, fill = true }) => {
  const k = usePop(from);
  const t = useT();
  if (t < from || t > to) return null;
  const s = side(km2);
  return (
    <div style={{ position: "absolute", left: CX - s / 2, top: CY - s / 2, width: s, height: s, boxSizing: "border-box", borderRadius: 14, border: `8px solid ${color}`, background: fill ? `${color}66` : "transparent", transform: `scale(${k})`, transformOrigin: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }} />
  );
};

// the western half of the island square: Indonesia
const HalfWest: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const k = usePop(from);
  const t = useT();
  if (t < from || t > to) return null;
  const s = side(NUM.newGuineaKm2);
  return (
    <>
      <div style={{ position: "absolute", left: CX - s / 2, top: CY - s / 2, width: s / 2, height: s, boxSizing: "border-box", borderRadius: "14px 0 0 14px", background: `${C.koral}aa`, transform: `scaleX(${k})`, transformOrigin: "left center" }} />
      <div style={{ position: "absolute", left: CX - 3, top: CY - s / 2 - 20, width: 6, height: s + 40, background: C.krim }} />
    </>
  );
};

const Overlays: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,40,70,1) 0%, rgba(8,28,56,1) 55%, rgba(5,10,24,1) 100%)" }} />
    {Array.from({ length: 6 }, (_, i) => <Wave key={i} i={i} />)}

    {/* squares: island from the papua line, Turkey from the turki line */}
    <Square km2={NUM.newGuineaKm2} from={S.papua} to={S.question} color={C.toska} />
    <Square km2={NUM.turkeyKm2} from={at("turki", "Turki")} to={S.question} color={C.kunyit} fill={false} />
    <HalfWest from={at("twist", "separuh")} to={S.tebak} />

    {/* HOOK */}
    <Headline x={W / 2} y={230} from={0} to={S.papua} size={110} color={C.kunyit}>Satu pulau</Headline>
    <Pill x={W / 2} y={420} from={at("hook", "hampir")} to={S.papua} size={TXT} bg={C.toska}>Hampir sama luas dengan…</Pill>
    <Stamp x={W / 2} y={1000} from={at("hook", "Pulau", 1)} to={S.papua} color={C.koral} size={72}>Pulau apa?</Stamp>

    {/* PAPUA */}
    <Pill x={W / 2} y={170} from={S.papua} to={S.turki} size={TXT} bg={C.toska}>Pulau Papua (Nugini)</Pill>
    <Headline x={W / 2} y={330} from={at("papua", "tujuh")} to={S.turki} size={120} color={C.kunyit}>±780.000 km²</Headline>

    {/* TURKI */}
    <Pill x={W / 2} y={170} from={S.turki} to={S.twist} size={TXT} bg={C.kunyit}>Turki</Pill>
    <Headline x={W / 2} y={330} from={at("turki", "tujuh")} to={S.twist} size={120} color={C.kunyit}>±780.000 km²</Headline>
    <Stamp x={W / 2} y={1170} from={at("turki", "Turki")} to={S.twist} color={C.koral} size={72}>Hampir sama!</Stamp>

    {/* TWIST */}
    <Headline x={W / 2} y={170} from={S.twist} to={S.tebak} size={96} color={C.koral}>Tapi tunggu…</Headline>
    <Pill x={W / 2} y={330} from={at("twist", "separuh")} to={S.tebak} size={TXT} bg={C.koral} fg={C.putih}>½ pulau = Indonesia</Pill>
    <Pill x={W / 2 - 230} y={1170} from={at("twist", "barat")} to={S.tebak} size={TXT} bg={C.krim}>Barat</Pill>
    <Pill x={W / 2 + 230} y={1170} from={at("twist", "barat")} to={S.tebak} size={TXT} bg={C.krim}>Timur</Pill>

    {/* TEBAK DULU */}
    <Pill x={W / 2} y={170} from={at("tebak", "Tebak")} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={330} from={at("tebak", "Tebak")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1230} from={at("tebak", "nomor")} to={S.reveal} size={TXT} bg={C.koral} fg={C.putih}>Pulau terbesar ke…</Pill>

    {/* REVEAL */}
    <Pill x={W / 2} y={170} from={S.reveal} to={S.question} size={TXT}>Pulau terbesar dunia</Pill>
    <Headline x={W / 2} y={330} from={at("reveal", "Nomor")} to={S.question} size={150} color={C.kunyit}>Nomor 2</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "Greenland")} to={S.question} color={C.koral} size={72}>Setelah Greenland</Stamp>

    {/* IDENTITY QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={96}>
      Kamu pernah ke <span style={{ color: C.kunyit }}>Papua?</span>
    </Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sudah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("question", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Tulis di komentar ↓</Pill>
  </>
);

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal" || s.id === "twist").map((s) => [s.start, s.end] as [number, number]);
const SFX_EXTRA = [
  { at: at("reveal", "Nomor"), name: "impact" as const },
  { at: at("hook", "Pulau", 1), name: "pop" as const },
];

export const Ep029: React.FC = () => {
  useT();
  const plan = useMemo(() => planCaptions2(captions, segments, KEYS, BOUNCE), []);
  const icons = [at("hook", "hampir"), at("papua", "tujuh"), at("turki", "Turki"), at("twist", "separuh"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Nomor"), at("hook", "Pulau", 1)];
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={plan}>
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={plan} />
      <Soundtrack voice="voice/ep029.wav" voiceLufs={-16.2} words={captions} track={EP029_TRACK} seconds={EP029_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP029_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(plan), zooms: [], icons, counts, lands }} />
    </AbsoluteFill>
  );
};

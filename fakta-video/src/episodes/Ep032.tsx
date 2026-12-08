// Episode 32 (geography, numbers, OLD format = control group): Danau Matano, dasarnya di bawah permukaan laut.
// Infographic cross-section, vertical scale 0.72 px per metre: ground, sea line, lake dug down, Eiffel on the bottom.
import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp, ramp, useT } from "../components/ui";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep032-captions.json";
import timing from "./ep032-timing.json";
import { KEYS, NUM, type SegmentId } from "./ep032-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
// The take is 37.8 s (under 40 s): the final question holds a little longer (old format needs 40-60 s).
const END_HOLD = 2.7;
export const EP032_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP032_TRACK = pickTrack(32, EP032_SECONDS);

const TXT = 54;
const QEND = EP032_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// geometry: 0.72 px per metre, sea level at SEA_Y
const K = 0.72;
const SEA_Y = 880;
const TOP_Y = SEA_Y - NUM.surface * K; // lake surface (605)
const BOT_Y = TOP_Y + NUM.depth * K; // lake bottom (1030)
const LAKE_L = 400;
const LAKE_R = 720;
const GROUND = "#6B4A33";
const WATER = "#1F8FD6";

const Fish: React.FC<{ x: number; y: number; color: string; phase: number; from: number; size?: number }> = ({ x, y, color, phase, from, size = 70 }) => {
  const t = useT();
  const k = ramp(t, from, from + 0.4);
  const dx = Math.sin(t * 1.4 + phase) * 55;
  const dir = Math.cos(t * 1.4 + phase) > 0 ? 1 : -1;
  return (
    <div style={{ position: "absolute", left: x + dx, top: y + Math.sin(t * 2.1 + phase) * 8, width: size * 1.6, height: size, opacity: k, transform: `scale(${dir * k}, ${k})` }}>
      <div style={{ position: "absolute", left: 0, top: size * 0.1, width: size * 1.1, height: size * 0.8, borderRadius: "50%", background: color, border: `4px solid ${C.tinta}` }} />
      <div style={{ position: "absolute", left: size * 0.95, top: size * 0.12, width: 0, height: 0, borderTop: `${size * 0.38}px solid transparent`, borderBottom: `${size * 0.38}px solid transparent`, borderLeft: `${size * 0.6}px solid ${color}` }} />
      <div style={{ position: "absolute", left: size * 0.2, top: size * 0.3, width: size * 0.14, height: size * 0.14, borderRadius: "50%", background: C.tinta }} />
    </div>
  );
};

const Bracket: React.FC<{ x: number; y0: number; y1: number; from: number; to: number; color: string }> = ({ x, y0, y1, from, to, color }) => {
  const t = useT();
  if (t < from || t > to) return null;
  const k = ramp(t, from, from + 0.6);
  const h = (y1 - y0) * k;
  return (
    <>
      <div style={{ position: "absolute", left: x - 7, top: y0, width: 14, height: h, borderRadius: 7, background: color, boxShadow: "0 4px 0 rgba(27,16,40,0.8)" }} />
      <div style={{ position: "absolute", left: x - 32, top: y0 - 5, width: 64, height: 10, background: color, borderRadius: 5 }} />
      <div style={{ position: "absolute", left: x - 32, top: y0 + h - 5, width: 64, height: 10, background: color, borderRadius: 5, opacity: k }} />
    </>
  );
};

const Scene: React.FC = () => {
  const t = useT();
  const rise = ramp(t, 0, 0.8); // ground rises in the very first frames
  const shallow = ramp(t, S.nama, S.nama + 0.7);
  const dig = ramp(t, at("dalam", "lima") - 0.2, at("dalam", "lima") + 1.5);
  const waterH = 60 * shallow + (BOT_Y - TOP_Y - 60) * dig;
  const dim = 1 - 0.65 * ramp(t, S.question - 0.2, S.question + 0.4);
  const tower = ramp(t, at("eiffel", "Menara") - 0.2, at("eiffel", "Menara") + 0.7);
  return (
    <AbsoluteFill style={{ opacity: dim }}>
      {/* sky */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #14264F 0%, #2A4A86 38%, #6FA3D8 62%, #6FA3D8 100%)" }} />
      {/* ground, rising from below */}
      <div style={{ position: "absolute", left: 0, top: TOP_Y, width: W, height: 1920 - TOP_Y, background: `linear-gradient(180deg, #7C5A3F 0%, ${GROUND} 35%, #3E2A1C 100%)`, transform: `translateY(${(1 - rise) * 700}px)`, borderTop: "10px solid #4C8A3A" }} />
      {/* lake water, dug into the ground */}
      <div style={{ position: "absolute", left: LAKE_L, top: TOP_Y, width: LAKE_R - LAKE_L, height: waterH, overflow: "hidden", background: `linear-gradient(180deg, #35B0F0 0%, ${WATER} 55%, #0D4A86 100%)`, borderRadius: "0 0 40px 40px", border: `8px solid ${C.tinta}`, borderTop: "none", boxSizing: "border-box" }}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: ((t * (50 + i * 11) + i * 97) % 440) - 60, top: 30 + i * 85, width: 150, height: 8, borderRadius: 8, background: "rgba(255,255,255,0.22)" }} />
        ))}
      </div>
      {/* Eiffel Tower standing on the lake bottom, true to the same scale (330 m) */}
      <div style={{ position: "absolute", left: (LAKE_L + LAKE_R) / 2 - 60, top: BOT_Y - 8 - NUM.eiffel * K * tower, width: 120, height: NUM.eiffel * K * tower, background: C.kunyit, clipPath: "polygon(50% 0, 58% 22%, 68% 58%, 100% 100%, 80% 100%, 50% 62%, 20% 100%, 0 100%, 32% 58%, 42% 22%)" }} />
      {/* sea level */}
      <div style={{ position: "absolute", left: 0, top: SEA_Y - 5, width: W * ramp(t, 0.1, 0.9), height: 10, background: `repeating-linear-gradient(90deg, ${C.putih} 0 36px, transparent 36px 62px)`, opacity: 0.95 }} />
      <Fish x={LAKE_L + 40} y={BOT_Y - 150} color={C.krim} phase={0} from={at("ikan", "ikan")} />
      <Fish x={LAKE_L + 130} y={BOT_Y - 300} color={C.koral} phase={2} from={at("ikan", "udang")} size={58} />
      <Fish x={LAKE_L + 60} y={BOT_Y - 420} color={C.toska} phase={4} from={at("ikan", "udang") + 0.25} size={52} />
      {/* measuring brackets: 380 m above the sea (left), about 200 m below it (left), 590 m deep (right) */}
      <Bracket x={350} y0={TOP_Y} y1={SEA_Y} from={at("atas", "tiga")} to={S.ikan} color={C.kunyit} />
      <Bracket x={350} y0={SEA_Y} y1={BOT_Y} from={S.reveal} to={S.ikan} color={C.koral} />
      <Bracket x={770} y0={TOP_Y} y1={BOT_Y} from={at("dalam", "lima")} to={S.ikan} color={C.toska} />
    </AbsoluteFill>
  );
};

const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={230} from={0} to={S.nama} size={110} color={C.kunyit}>Danau Matano</Headline>
    <Pill x={W / 2} y={420} from={at("hook", "dasarnya")} to={S.nama} size={TXT} bg={C.toska}>Dasar di bawah laut?!</Pill>
    <Pill x={905} y={SEA_Y + 60} from={0.5} to={S.question} size={40} bg={C.putih}>Laut 0 m</Pill>

    {/* NAMA */}
    <Pill x={W / 2} y={170} from={S.nama} to={S.atas} size={TXT} bg={C.kunyit}>Rekor Indonesia</Pill>
    <Stamp x={W / 2} y={1200} from={at("nama", "paling")} to={S.atas} color={C.toska} size={64}>Terdalam!</Stamp>

    {/* ATAS: surface above the sea */}
    <Pill x={W / 2} y={170} from={S.atas} to={S.dalam} size={TXT} bg={C.toska}>Permukaan air</Pill>
    <Headline x={W / 2} y={330} from={at("atas", "tiga")} to={S.dalam} size={120} color={C.kunyit}>±380 m</Headline>
    <Pill x={215} y={(TOP_Y + SEA_Y) / 2} from={at("atas", "tiga") + 0.5} to={S.ikan} size={44} bg={C.kunyit}>Tinggi</Pill>

    {/* DALAM */}
    <Pill x={W / 2} y={170} from={S.dalam} to={S.eiffel} size={TXT} bg={C.kunyit}>Kedalaman maksimum</Pill>
    <Headline x={W / 2} y={330} from={at("dalam", "lima")} to={S.eiffel} size={150} color={C.toska}>590 m</Headline>
    <Pill x={915} y={(TOP_Y + BOT_Y) / 2} from={at("dalam", "lima") + 0.6} to={S.ikan} size={44} bg={C.toska}>Dalam</Pill>

    {/* EIFFEL */}
    <Pill x={W / 2} y={170} from={S.eiffel} to={S.tebak} size={TXT} bg={C.kunyit}>Menara setinggi 330 m</Pill>
    <Stamp x={W / 2} y={1200} from={at("eiffel", "kali")} to={S.tebak} color={C.koral} size={72}>Kalah dalam!</Stamp>

    {/* TEBAK DULU */}
    <Pill x={W / 2} y={170} from={at("tebak", "Coba")} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={330} from={at("tebak", "Coba")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1200} from={at("tebak", "dasarnya")} to={S.reveal} size={TXT} bg={C.koral} fg={C.putih}>Dasar danau: berapa?</Pill>

    {/* REVEAL */}
    <Pill x={W / 2} y={170} from={S.reveal} to={S.ikan} size={TXT} bg={C.koral} fg={C.putih}>Dasar danau</Pill>
    <Headline x={W / 2} y={330} from={at("reveal", "dua")} to={S.ikan} size={150} color={C.koral}>±200 m</Headline>
    <Pill x={215} y={(SEA_Y + BOT_Y) / 2 + 20} from={at("reveal", "dua") + 0.4} to={S.ikan} size={40} bg={C.koral} fg={C.putih}>Rendah</Pill>
    <Stamp x={W / 2} y={1200} from={at("reveal", "permukaan")} to={S.ikan} color={C.kunyit} size={72}>Dasar &lt; laut</Stamp>

    {/* IKAN */}
    <Pill x={W / 2} y={170} from={S.ikan} to={S.wah} size={TXT} bg={C.toska}>Hewan endemik</Pill>
    <Pill x={W / 2} y={1200} from={at("ikan", "udang")} to={S.wah} size={TXT}>Ikan &amp; udang</Pill>

    {/* WAH */}
    <Stamp x={W / 2} y={560} from={S.wah} to={S.question} color={C.kunyit} size={96}>Wow!</Stamp>

    {/* IDENTITY QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={96}>
      Pernah <span style={{ color: C.kunyit }}>ke sini?</span>
    </Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sudah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
const SFX_EXTRA = [
  { at: at("reveal", "dua"), name: "impact" as const },
  { at: at("dalam", "Tapi"), name: "pop" as const },
];

export const Ep032: React.FC = () => {
  // numbers shown as labels: hide the caption pages that would show the same number at the same time
  const plan = useMemo(
    () =>
      hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
        [at("atas", "tiga") - 0.05, E.atas],
        [at("dalam", "lima") - 0.05, E.dalam],
        [at("reveal", "dua") - 0.05, at("reveal", "di") - 0.05],
      ]),
    [],
  );
  const icons = [at("hook", "dasarnya"), at("atas", "tiga") + 0.5, at("dalam", "lima") + 0.6, at("reveal", "dua") + 0.4, at("ikan", "ikan"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "dua"), at("dalam", "Tapi")];
  const zooms = [S.nama, at("dalam", "lima"), at("eiffel", "Menara")];
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={plan}>
        <Scene />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={plan} />
      <Soundtrack voice="voice/ep032.wav" voiceLufs={-16.2} words={captions} track={EP032_TRACK} seconds={EP032_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP032_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(plan), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

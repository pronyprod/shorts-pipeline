// Episode 23 (records): "Emas di puncak Monas beratnya berapa kilogram?". Built on the locked template (from Ep019),
// captions v2 + SfxLayer2 + v2 mix. Infographic only: a schematic Monas (heights to scale) and a 10x5 grid of 1 kg bars.
import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Counter, Headline, Pill, Stamp, useLife, usePop, useT } from "../components/ui";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep023-captions.json";
import timing from "./ep023-timing.json";
import { KEYS, type SegmentId } from "./ep023-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.3;
export const EP023_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP023_TRACK = pickTrack(23, EP023_SECONDS);

const TXT = 54;
const QEND = EP023_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// --- schematic Monas, heights to scale: 132 m total = 560 px; pedestal 0-17 m, shaft to 117.7 m, flame 117.7-132 m ---
const PX = 560 / 132;
const BASE_Y = 1130, CX = W / 2;
const yAt = (m: number) => BASE_Y - m * PX;
const Monas: React.FC<{ from: number; to: number; flameOnly?: boolean }> = ({ from, to }) => {
  const k = useLife(from, to);
  const t = useT();
  if (k <= 0.001) return null;
  const glow = 0.6 + 0.4 * Math.sin(t * 5);
  return (
    <svg width={W} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
      <polygon points={`${CX - 150},${yAt(0)} ${CX + 150},${yAt(0)} ${CX + 120},${yAt(17)} ${CX - 120},${yAt(17)}`} fill={C.krim} stroke={C.tinta} strokeWidth={5} />
      <polygon points={`${CX - 42},${yAt(17)} ${CX + 42},${yAt(17)} ${CX + 20},${yAt(117.7)} ${CX - 20},${yAt(117.7)}`} fill={C.krim} stroke={C.tinta} strokeWidth={5} />
      <rect x={CX - 62} y={yAt(117.7) - 0} width={124} height={16} fill={C.toska} stroke={C.tinta} strokeWidth={4} />
      <path d={`M ${CX - 17} ${yAt(117.7)} Q ${CX - 30} ${yAt(124)} ${CX} ${yAt(132)} Q ${CX + 30} ${yAt(124)} ${CX + 17} ${yAt(117.7)} Z`} fill={C.kunyit} stroke={C.tinta} strokeWidth={5} style={{ filter: `drop-shadow(0 0 ${18 * glow}px ${C.kunyit})` }} />
    </svg>
  );
};

// --- 50 bars of 1 kg: the first 35 are the original gold, the next 15 (turmeric -> koral) the 1995 addition ---
const COLS = 10, GAPX = 100, GAPY = 105, GX0 = (W - (COLS - 1) * GAPX) / 2, GY0 = 640;
const Bar: React.FC<{ i: number }> = ({ i }) => {
  const added = i >= 35;
  const t0 = added ? at("reveal", "Lima") + (i - 35) * 0.07 : S.first + 0.3 + i * 0.03;
  const k = usePop(t0);
  const gridOn = useLife(S.first, S.cube - 0.1);
  const col = i % COLS, row = Math.floor(i / COLS);
  if (gridOn <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: GX0 + col * GAPX - 38, top: GY0 + row * GAPY - 24, width: 76, height: 48, borderRadius: 8, background: added ? C.koral : C.kunyit, border: `5px solid ${C.tinta}`, boxSizing: "border-box", transform: `scale(${k * gridOn})` }} />
  );
};

// a gold cube, 13.7 cm side (drawn flat with a top face)
const Cube: React.FC = () => {
  const k = useLife(S.cube, S.flame);
  if (k <= 0.001) return null;
  const s = 340, d = 70, x0 = W / 2 - (s + d) / 2, y0 = 620;
  const st = { stroke: C.tinta, strokeWidth: 7, strokeLinejoin: "round" as const };
  return (
    <svg width={W} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.4) }}>
      <polygon points={`${x0},${y0 + d} ${x0 + s},${y0 + d} ${x0 + s},${y0 + d + s} ${x0},${y0 + d + s}`} fill={C.kunyit} {...st} />
      <polygon points={`${x0},${y0 + d} ${x0 + d},${y0} ${x0 + s + d},${y0} ${x0 + s},${y0 + d}`} fill="#FFD060" {...st} />
      <polygon points={`${x0 + s},${y0 + d} ${x0 + s + d},${y0} ${x0 + s + d},${y0 + s} ${x0 + s},${y0 + d + s}`} fill="#C98A00" {...st} />
    </svg>
  );
};

const Overlays: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(60,40,90,1) 0%, rgba(27,16,40,1) 55%, rgba(7,6,13,1) 100%)" }} />

    {/* HOOK + HEIGHT: Monas to scale */}
    <Monas from={0} to={S.first} />
    <Headline x={W / 2} y={190} from={0} to={S.height} size={110} color={C.kunyit}>EMAS DI MONAS</Headline>
    <Pill x={W / 2} y={350} from={0.3} to={S.height} size={TXT}>Berapa kilogram?</Pill>
    <Pill x={W / 2} y={380} from={at("height", "seratus")} to={S.first} size={TXT} bg={C.toska}>132 m</Pill>
    <Pill x={W / 2} y={1235} from={at("height", "lidah")} to={S.first} size={TXT} bg={C.kunyit}>Lidah api: emas</Pill>

    {/* FIRST */}
    <Pill x={W / 2} y={170} from={S.first} to={S.tebak} size={TXT} bg={C.toska}>Waktu dibangun</Pill>
    <Counter x={W / 2} y={380} from={S.first} to={S.tebak} a={0} b={35} t0={S.first + 0.4} t1={at("first", "kilogram")} unit="KG" size={170} color={C.kunyit} />
    {Array.from({ length: 50 }, (_, i) => <Bar key={i} i={i} />)}

    {/* TEBAK DULU */}
    <Pill x={W / 2} y={170} from={at("tebak", "Tebak")} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={400} from={at("tebak", "Tebak")} to={S.reveal} size={190} color={C.kunyit}>??? KG</Headline>
    <Pill x={W / 2} y={1235} from={at("tebak", "sekarang")} to={S.reveal} size={TXT} bg={C.koral} fg={C.putih}>Sekarang berapa?</Pill>

    {/* REVEAL */}
    <Counter x={W / 2} y={400} from={S.reveal} to={S.cube} a={35} b={50} t0={at("reveal", "Lima")} t1={at("reveal", "kilogram")} unit="KG" size={170} color={C.kunyit} />
    <Pill x={W / 2} y={170} from={S.reveal} to={S.cube} size={TXT}>Emas di lidah api</Pill>
    <Stamp x={W / 2} y={1160} from={at("reveal", "lima", 1)} to={S.cube} color={C.koral} size={72}>+15 kg</Stamp>
    <Pill x={W / 2} y={1285} from={at("reveal", "berulang")} to={S.cube} size={TXT} bg={C.toska}>HUT ke-50 RI, 1995</Pill>

    {/* CUBE */}
    <Cube />
    <Headline x={W / 2} y={200} from={S.cube} to={S.flame} size={104} color={C.kunyit}>50 kg jadi kubus</Headline>
    <Pill x={W / 2} y={1170} from={at("cube", "empat")} to={S.flame} size={TXT} bg={C.kunyit}>Sisi ±14 cm</Pill>
    <Pill x={W / 2} y={1270} from={at("cube", "ransel")} to={S.flame} size={TXT} bg={C.toska}>Muat di ransel!</Pill>

    {/* FLAME */}
    <Monas from={S.flame} to={S.question} />
    <Headline x={W / 2} y={200} from={S.flame} to={S.question} size={104}>Lidah api <span style={{ color: C.kunyit }}>14 m</span></Headline>
    <Stamp x={W / 2} y={1150} from={at("flame", "tinggi")} to={S.question} color={C.koral} size={72}>Perunggu + emas</Stamp>

    {/* IDENTITY QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={100}>
      Kamu pernah <span style={{ color: C.kunyit }}>naik ke Monas?</span>
    </Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sudah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("question", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Tulis di komentar ↓</Pill>
  </>
);

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
const SFX_EXTRA = [
  { at: at("reveal", "Lima"), name: "impact" as const },
  { at: at("cube", "ransel"), name: "pop" as const },
];

export const Ep023: React.FC = () => {
  useT();
  const plan = useMemo(() => planCaptions2(captions, segments, KEYS, BOUNCE), []);
  const icons = [at("height", "seratus"), at("height", "lidah"), at("reveal", "berulang"), at("cube", "empat"), at("cube", "ransel"), S.question + 0.25];
  const counts: [number, number][] = [
    [S.first + 0.4, at("first", "kilogram")],
    [at("reveal", "Lima"), at("reveal", "kilogram")],
  ];
  const lands = [at("reveal", "kilogram"), at("flame", "tinggi")];
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={plan}>
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={plan} />
      <Soundtrack voice="voice/ep023.wav" voiceLufs={-16.1} words={captions} track={EP023_TRACK} seconds={EP023_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP023_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(plan), zooms: [], icons, counts, lands }} />
    </AbsoluteFill>
  );
};

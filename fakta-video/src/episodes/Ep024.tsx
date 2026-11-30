// Episode 23 (records): "Emas di puncak Monas beratnya berapa kilogram?". Built on the locked template (from Ep019),
// captions v2 + SfxLayer2 + v2 mix. Infographic only: four name cards (Sunda Kelapa, Jayakarta, Batavia, Jakarta) and a schematic pinisi.
import type { Caption } from "@remotion/captions";
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp, useLife, useT } from "../components/ui";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep024-captions.json";
import timing from "./ep024-timing.json";
import { KEYS, type SegmentId } from "./ep024-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.3;
export const EP024_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP024_TRACK = pickTrack(24, EP024_SECONDS);

const TXT = 54;
const QEND = EP024_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// schematic pinisi: wooden hull, two masts, three sails
const Pinisi: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const k = useLife(from, to);
  const t = useT();
  if (k <= 0.001) return null;
  const bob = Math.sin(t * 2.2) * 8;
  const cx = W / 2, y = 620 + bob;
  const st = { stroke: C.tinta, strokeWidth: 6, strokeLinejoin: "round" as const };
  return (
    <svg width={W} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.5) }}>
      <polygon points={`${cx - 300},${y + 330} ${cx + 300},${y + 330} ${cx + 230},${y + 440} ${cx - 220},${y + 440}`} fill={C.kunyit} {...st} />
      <rect x={cx - 120 - 6} y={y} width={12} height={330} fill={C.tinta} />
      <rect x={cx + 110 - 6} y={y + 60} width={12} height={270} fill={C.tinta} />
      <polygon points={`${cx - 114},${y + 10} ${cx - 114},${y + 300} ${cx - 280},${y + 300}`} fill={C.krim} {...st} />
      <polygon points={`${cx - 126},${y + 30} ${cx - 126},${y + 300} ${cx + 100},${y + 300}`} fill={C.krim} {...st} />
      <polygon points={`${cx + 116},${y + 70} ${cx + 116},${y + 300} ${cx + 290},${y + 300}`} fill={C.krim} {...st} />
      <path d={`M ${cx - 420} ${y + 470} Q ${cx - 210} ${y + 430} ${cx} ${y + 470} T ${cx + 420} ${y + 470}`} fill="none" stroke={C.toska} strokeWidth={10} />
    </svg>
  );
};

const CX = W / 2;
const Overlays: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(60,40,90,1) 0%, rgba(27,16,40,1) 55%, rgba(7,6,13,1) 100%)" }} />

    {/* HOOK + OLD */}
    <Headline x={CX} y={190} from={0} to={S.tebak} size={110} color={C.kunyit}>4 NAMA JAKARTA</Headline>
    <Pill x={CX} y={350} from={0.3} to={S.old} size={TXT}>Yang pertama?</Pill>
    <Pill x={CX} y={640} from={at("hook", "Sunda")} to={S.pinisi} size={TXT} bg={C.toska}>SUNDA KELAPA</Pill>
    <Pill x={CX} y={350} from={at("old", "abad")} to={S.tebak} size={TXT} bg={C.kunyit}>Abad ke-13 sampai 16</Pill>
    <Pill x={CX} y={1235} from={at("old", "pelabuhan")} to={S.tebak} size={TXT} bg={C.krim}>Pelabuhan utama Sunda</Pill>

    {/* TEBAK DULU */}
    <Pill x={CX} y={170} from={at("tebak", "Tebak")} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={CX} y={400} from={at("tebak", "Tebak")} to={S.reveal} size={120} color={C.kunyit}>JAYAKARTA: ????</Headline>

    {/* REVEAL */}
    <Headline x={CX} y={400} from={at("reveal", "Seribu")} to={S.next} size={190} color={C.kunyit}>1527</Headline>
    <Pill x={CX} y={780} from={at("reveal", "Seribu")} to={S.pinisi} size={TXT} bg={C.koral} fg={C.putih}>1527 JAYAKARTA</Pill>
    <Stamp x={CX} y={1160} from={at("reveal", "dua", 1)} to={S.next} color={C.koral} size={72}>22 JUNI</Stamp>

    {/* NEXT */}
    <Headline x={CX} y={400} from={S.next} to={S.batavia} size={150} color={C.kunyit}>1527 + 500</Headline>
    <Pill x={CX} y={170} from={S.next} to={S.batavia} size={TXT}>Tahun depan!</Pill>
    <Stamp x={CX} y={1160} from={at("next", "lima")} to={S.batavia} color={C.koral} size={72}>2027 = 500 TAHUN</Stamp>

    {/* BATAVIA */}
    <Pill x={CX} y={920} from={at("batavia", "Batavia")} to={S.pinisi} size={TXT} bg={C.kunyit}>1621 BATAVIA</Pill>
    <Pill x={CX} y={1060} from={at("batavia", "Jakarta")} to={S.pinisi} size={TXT} bg={C.koral} fg={C.putih}>1942 JAKARTA</Pill>
    <Headline x={CX} y={300} from={S.batavia} to={S.pinisi} size={104}>Nama kota <span style={{ color: C.kunyit }}>berganti</span></Headline>

    {/* PINISI + SHIP */}
    <Pinisi from={S.pinisi} to={S.question} />
    <Headline x={CX} y={200} from={S.pinisi} to={S.question} size={104} color={C.kunyit}>KAPAL PINISI</Headline>
    <Pill x={CX} y={400} from={at("pinisi", "pelabuhan")} to={S.ship} size={TXT} bg={C.toska}>Masih berlabuh!</Pill>
    <Pill x={CX} y={400} from={S.ship} to={S.question} size={TXT} bg={C.krim}>Kapal kayu, 2 tiang</Pill>
    <Pill x={CX} y={1235} from={at("ship", "barang")} to={S.question} size={TXT} bg={C.kunyit}>Barang antar pulau</Pill>

    {/* IDENTITY QUESTION */}
    <Headline x={CX} y={250} from={S.question + 0.15} to={QEND} size={100}>
      Kamu tinggal di <span style={{ color: C.kunyit }}>kota mana?</span>
    </Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Jakarta</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Kota lain</Pill>
    <Pill x={CX} y={1260} from={at("question", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Tulis di komentar ↓</Pill>
  </>
);

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
const SFX_EXTRA = [
  { at: at("reveal", "Seribu"), name: "impact" as const },
  { at: at("pinisi", "pinisi"), name: "pop" as const },
];

export const Ep024: React.FC = () => {
  useT();
  const plan = useMemo(() => planCaptions2(captions, segments, KEYS, BOUNCE), []);
  const icons = [at("hook", "Sunda"), at("reveal", "Seribu"), at("reveal", "ulang"), at("batavia", "Batavia"), at("batavia", "Jakarta"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Seribu"), at("next", "lima")];
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={plan}>
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={plan} />
      <Soundtrack voice="voice/ep024.wav" voiceLufs={-16.1} words={captions} track={EP024_TRACK} seconds={EP024_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP024_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(plan), zooms: [], icons, counts, lands }} />
    </AbsoluteFill>
  );
};

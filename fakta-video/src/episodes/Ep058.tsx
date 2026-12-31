// Episode 58 (sejarah, bank S11): Homo floresiensis, manusia purba mungil dari Liang Bua, Flores.
// Scenes: map zoom Flores (hook) > cave with a skull (context, tim) > adult figure + ruler (biasa) > small figure pops
// next to it (tebak, reveal) > brain bars (otak) > time axis (hidup, today) > paper sea at dusk (question).
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { CaveWall, Grade, Layer, MapZoomScene, NumbersScene, PaperScene, Shot, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep058-captions.json";
import timing from "./ep058-timing.json";
import { KEYS, type SegmentId } from "./ep058-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP058_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP058_TRACK = pickTrack(58, EP058_SECONDS);

const TXT = 54;
const QEND = EP058_SECONDS + 1;
const FONT = "Plus Jakarta Sans, sans-serif";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.context - 0.3, S.biasa - 0.3, S.tebak - 0.3, S.otak - 0.3, S.hidup - 0.3, S.question - 0.3, QEND];
const LIANG_BUA: [number, number] = [120.44, -8.53];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- a skull in the cave: dome, brow, eye sockets, nose, jaw with teeth, dust in the torch light
const CaveSkull: React.FC = () => {
  const { t } = useShot();
  const bob = Math.sin(t * 1.3) * 6;
  return (
    <>
      <CaveWall seed={7} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
        <ellipse cx={540} cy={1080} rx={300} ry={34} fill="rgba(10,5,3,0.55)" />
        <ellipse cx={540} cy={850} rx={330} ry={300} fill="rgba(255,190,110,0.16)" />
        <g transform={`translate(540,${830 + bob})`}>
          <path d="M -190 20 C -200 -170 -110 -250 0 -250 C 110 -250 200 -170 190 20 C 190 90 150 120 120 140 L 110 210 L -110 210 L -120 140 C -150 120 -190 90 -190 20 Z" fill="#E9DCC0" stroke={C.tinta} strokeWidth={8} />
          <path d="M -170 -60 Q 0 -130 170 -60" stroke="rgba(120,90,50,0.45)" strokeWidth={10} fill="none" />
          <path d="M -150 -150 Q -60 -230 40 -225" stroke="rgba(255,255,255,0.45)" strokeWidth={14} fill="none" strokeLinecap="round" />
          <ellipse cx={-85} cy={30} rx={58} ry={52} fill="#2A1A12" stroke={C.tinta} strokeWidth={7} />
          <ellipse cx={85} cy={30} rx={58} ry={52} fill="#2A1A12" stroke={C.tinta} strokeWidth={7} />
          <path d="M 0 80 L -26 135 L 26 135 Z" fill="#2A1A12" stroke={C.tinta} strokeWidth={6} />
          <rect x={-95} y={160} width={190} height={50} rx={8} fill="#F4EBD3" stroke={C.tinta} strokeWidth={6} />
          {[-60, -30, 0, 30, 60].map((x) => <path key={x} d={`M ${x} 160 L ${x} 210`} stroke={C.tinta} strokeWidth={4} />)}
        </g>
        {Array.from({ length: 26 }, (_, i) => {
          const x = (rnd(i) * W + t * (6 + rnd(i + 3) * 10)) % W;
          const y = 520 + rnd(i + 9) * 600 - ((t * (10 + rnd(i + 2) * 14)) % 80);
          return <circle key={i} cx={x} cy={y} r={2 + rnd(i + 4) * 4} fill="rgba(255,225,170,0.55)" />;
        })}
      </svg>
      <Grade tint="rgba(255,150,60,0.10)" />
    </>
  );
};

// ---- a person: head, body, arms, legs; `h` is the height in pixels
const Person: React.FC<{ x: number; floor: number; h: number; fill: string; stocky?: boolean }> = ({ x, floor, h, fill, stocky }) => {
  const r = h * (stocky ? 0.105 : 0.075);
  const bw = h * (stocky ? 0.3 : 0.22);
  const top = floor - h;
  const bodyTop = top + 2 * r + 4;
  const legTop = floor - h * 0.42;
  return (
    <g stroke={C.tinta} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={x} cy={floor + 8} rx={bw * 1.2} ry={14} fill="rgba(10,6,20,0.35)" stroke="none" />
      <rect x={x - bw * 0.42} y={legTop} width={bw * 0.36} height={floor - legTop} rx={bw * 0.12} fill={fill} />
      <rect x={x + bw * 0.06} y={legTop} width={bw * 0.36} height={floor - legTop} rx={bw * 0.12} fill={fill} />
      <rect x={x - bw / 2} y={bodyTop} width={bw} height={legTop - bodyTop + 10} rx={bw * 0.3} fill={fill} />
      <path d={`M ${x - bw / 2} ${bodyTop + 14} L ${x - bw * 0.95} ${legTop - 10}`} fill="none" strokeWidth={bw * 0.22} />
      <path d={`M ${x + bw / 2} ${bodyTop + 14} L ${x + bw * 0.95} ${legTop - 10}`} fill="none" strokeWidth={bw * 0.22} />
      <circle cx={x} cy={top + r} r={r} fill={fill} />
    </g>
  );
};

// ---- measuring wall: ruler at the left, a dashed line at 106 cm, the adult (165 cm) and, after `popAt`, the small one
const FLOOR = 1100;
const PX = 2.6;
const Heights: React.FC<{ popAt?: number }> = ({ popAt }) => {
  const { t } = useShot();
  const k = popAt === undefined ? 0 : Math.min(1, Math.max(0, (t - popAt) / 0.45));
  const spring = k < 1 ? 1 - Math.pow(1 - k, 3) * Math.cos(k * 9) : 1;
  return (
    <>
      <Layer depth={0.4}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2D2A55 0%, #5B4C86 60%, #1E1A38 100%)" }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
        <rect x={50} y={560} width={W - 100} height={600} rx={30} fill="#3D3470" stroke="#FDF8EE" strokeWidth={6} />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={50 + i * 86} y={560} width={43} height={600} fill="rgba(255,255,255,0.04)" />)}
        <rect x={50} y={FLOOR} width={W - 100} height={60} fill="#241E4A" />
        {/* ruler */}
        <rect x={130} y={FLOOR - 180 * PX} width={46} height={180 * PX} fill="#FFF4E0" stroke={C.tinta} strokeWidth={6} />
        {Array.from({ length: 19 }, (_, i) => <path key={i} d={`M 176 ${FLOOR - i * 10 * PX} l ${i % 5 === 0 ? -34 : -18} 0`} stroke={C.tinta} strokeWidth={4} />)}
        {[0, 50, 100, 150].map((cm) => <text key={cm} x={206} y={FLOOR - cm * PX + 18} fontSize={TXT - 14} fontWeight={800} fill="#FFF4E0" fontFamily={FONT} stroke={C.tinta} strokeWidth={8} paintOrder="stroke">{cm}</text>)}
        {/* adult */}
        <Person x={420} floor={FLOOR} h={165 * PX} fill="#3DDBD9" />
        {/* height line of the small one */}
        {k > 0 && <path d={`M 190 ${FLOOR - 106 * PX} L 940 ${FLOOR - 106 * PX}`} stroke={C.kunyit} strokeWidth={6} strokeDasharray="22 14" opacity={k} />}
        {k > 0 && (
          <g transform={`translate(0,${(1 - spring) * 260})`} opacity={Math.min(1, k * 3)}>
            <Person x={720} floor={FLOOR} h={106 * PX} fill="#FFB000" stocky />
          </g>
        )}
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={rnd(i) * W} cy={600 + ((rnd(i + 2) * 500 + t * 20) % 500)} r={3} fill="rgba(255,255,255,0.25)" />)}
      </svg>
      <Grade tint="rgba(255,176,0,0.07)" />
    </>
  );
};

// ---- time axis: modern humans appear (300.000 years ago), the last floresiensis bones (60.000 years ago), today
const TimeAxis: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const { t } = useShot();
  const x0 = 170, x1 = 880, y = 860;
  const xm = x0, xf = x0 + (x1 - x0) * (1 - 60 / 300);
  const pa = Math.min(1, Math.max(0, (t - a) / 0.5));
  const pb = Math.min(1, Math.max(0, (t - b) / 0.5));
  const plate = (cx: number, cy: number, text: string, bg: string, p: number) => (
    <g opacity={p} transform={`translate(${cx},${cy - (1 - p) * 30})`}>
      <rect x={-250} y={-52} width={500} height={90} rx={45} fill={bg} stroke={C.tinta} strokeWidth={6} />
      <text x={0} y={14} textAnchor="middle" fontSize={TXT - 8} fontWeight={800} fill={C.tinta} fontFamily={FONT}>{text}</text>
    </g>
  );
  return (
    <>
      <Layer depth={0.4}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #101A3A 0%, #2A3A6E 65%, #0B0F24 100%)" }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(i) * W} cy={580 + rnd(i + 1) * 520} r={2 + rnd(i + 5) * 3} fill={`rgba(255,244,224,${0.3 + 0.4 * Math.abs(Math.sin(t * 1.5 + i))})`} />)}
        <path d="M -100 1180 C 150 1040 320 1120 540 1060 C 760 1000 900 1100 1180 1030 L 1180 1500 L -100 1500 Z" fill="rgba(8,12,30,0.75)" />
        <path d="M -100 1260 C 200 1170 420 1250 640 1190 C 860 1130 980 1210 1180 1170 L 1180 1500 L -100 1500 Z" fill="rgba(4,6,18,0.85)" />
        <ellipse cx={540} cy={y} rx={470} ry={230} fill="rgba(255,244,224,0.05)" />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${x0 + (i * (x1 - x0)) / 15} ${y - 26} L ${x0 + (i * (x1 - x0)) / 15} ${y + 26}`} stroke="rgba(255,244,224,0.5)" strokeWidth={5} strokeLinecap="round" />)}
        {[0, 1, 2].map((i) => <path key={i} d={`M 0 ${540 + i * 90} Q 540 ${480 + i * 90 + Math.sin(t + i) * 20} 1080 ${540 + i * 90}`} stroke="rgba(255,255,255,0.07)" strokeWidth={30} fill="none" />)}
        <path d={`M ${x0} ${y} L ${x1} ${y}`} stroke="#FFF4E0" strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${x0} ${y} L ${x0 + (xf - x0) * pa} ${y}`} stroke={C.toska} strokeWidth={14} strokeLinecap="round" />
        {pb > 0 && <path d={`M ${xf} ${y} L ${xf + (x1 - xf) * pb} ${y}`} stroke={C.kunyit} strokeWidth={14} strokeLinecap="round" />}
        <circle cx={xm} cy={y} r={30} fill={C.toska} stroke={C.tinta} strokeWidth={7} opacity={pa} />
        <circle cx={xf} cy={y} r={30} fill={C.kunyit} stroke={C.tinta} strokeWidth={7} opacity={pb} />
        <circle cx={x1} cy={y} r={22} fill="#FFF4E0" stroke={C.tinta} strokeWidth={6} />
        {plate(Math.max(400, xm + 170), y - 130, "300.000 tahun lalu", C.toska, pa)}
        {plate(Math.min(760, xf), y + 150, "60.000 tahun lalu", C.kunyit, pb)}
        <text x={x1} y={y - 50} textAnchor="middle" fontSize={TXT - 8} fontWeight={800} fill="#FFF4E0" fontFamily={FONT} stroke={C.tinta} strokeWidth={8} paintOrder="stroke">sekarang</text>
      </svg>
      <Grade tint="rgba(100,140,255,0.08)" />
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={LIANG_BUA} startKm={22000} endKm={420} zoomShare={0.85} pins={[{ at: LIANG_BUA, text: "Liang Bua", from: 2.6, dy: -110 }]} />
    <Shot from={B[1]} to={B[2]} look="relief" enter="zoom" move="push" amount={0.5} bg="linear-gradient(180deg, #3A2418 0%, #150C08 100%)" cuts={[at("tim", "Penelitinya")]}>
      <CaveSkull />
    </Shot>
    <Shot from={B[2]} to={B[3]} look="numbers" enter="wipe" move="pull" amount={0.4} bg="linear-gradient(180deg, #2D2A55 0%, #1E1A38 100%)" cuts={[at("biasa", "satu")]}>
      <Heights />
    </Shot>
    <Shot from={B[3]} to={B[4]} look="title" enter="iris" move="push" amount={0.4} bg="linear-gradient(180deg, #2D2A55 0%, #1E1A38 100%)" cuts={[at("tebak", "setinggi"), at("reveal", "Cuma")]}>
      <Heights popAt={at("reveal", "Cuma")} />
    </Shot>
    <NumbersScene from={B[4]} to={B[5]} bars={[{ text: "Manusia modern", value: 1350, unit: "cm³", color: C.toska }, { text: "Floresiensis", value: 380, unit: "cm³", color: C.kunyit }]} enter="slide" move="drift" bg="linear-gradient(180deg, #4A2A5E 0%, #1B1030 60%, #0B0A16 100%)" />
    <Shot from={B[5]} to={B[6]} look="timeline" enter="rise" move="panL" amount={0.15} bg="linear-gradient(180deg, #101A3A 0%, #0B0F24 100%)">
      <TimeAxis a={at("today", "modern") - 0.2} b={at("hidup", "enam")} />
    </Shot>
    <PaperScene from={B[6]} to={B[7]} kind="sea" light={["dusk", "night"]} enter="fade" move="drift" ships={1} />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "peta zoom ke Flores, pin di Liang Bua tempat manusia purba mungil ditemukan" },
  { line: ["context", "tim"], shows: "gua Liang Bua dengan tengkorak manusia purba, Homo floresiensis ketemu tahun dua ribu tiga, penelitinya tim Indonesia dan Australia" },
  { line: ["biasa"], shows: "orang dewasa berdiri di samping penggaris, tinggi lebih dari satu setengah meter" },
  { line: ["tebak", "reveal"], shows: "sosok kecil muncul di samping orang dewasa, setinggi sekitar satu meter, garis putus-putus di tinggi satu meter" },
  { line: ["otak"], shows: "batang otak kita lalu otak floresiensis, kurang dari sepertiga otak kita" },
  { line: ["hidup", "today"], shows: "garis waktu: manusia modern sudah ada sejak lama, floresiensis masih hidup enam puluh ribu tahun lalu" },
  { line: ["question", "tulis"], shows: "laut di senja dengan perahu, kamu pernah ke Flores, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels show other words than the caption at the same time: hide the pages that would repeat them
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("biasa", "satu") - 0.05, E.biasa],
  [at("reveal", "satu") - 0.05, E.reveal],
  [S.question - 0.05, E.question],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Cuma"), name: "impact" as const },
  { at: at("otak", "Otaknya"), name: "hit" as const },
  { at: at("hidup", "enam"), name: "whoosh" as const },
  { at: at("context", "Homo"), name: "pop" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={260} from={0.05} to={S.context} size={100} color={C.kunyit}>Manusia mungil</Headline>
    <Stamp x={W / 2} y={1180} from={at("hook", "mungil")} to={B[1]} color={C.koral} size={72}>Serius?!</Stamp>

    {/* CONTEXT */}
    <Pill x={W / 2} y={190} from={S.context + 0.1} to={B[2]} size={TXT} bg={C.krim}>Gua di pulau</Pill>
    <Headline x={W / 2} y={380} from={at("context", "dua")} to={S.tim} size={170} color={C.kunyit}>2003</Headline>
    <Pill x={W / 2} y={1150} from={at("context", "Homo")} to={S.tim} size={TXT} bg={C.toska}>Homo floresiensis</Pill>
    <Pill x={W / 2} y={190} from={S.tim + 0.1} to={B[2]} size={TXT} bg={C.toska}>Dua negara</Pill>
    <Stamp x={W / 2} y={1200} from={at("tim", "Australia")} to={B[2]} color={C.koral} size={68}>Kerja bareng!</Stamp>

    {/* BIASA (the contrast) */}
    <Pill x={W / 2} y={190} from={S.biasa + 0.1} to={B[3]} size={TXT} bg={C.toska}>Dewasa: 150+ cm</Pill>
    <Stamp x={W / 2} y={1220} from={at("biasa", "biasanya")} to={B[3]} color={C.kunyit} size={64}>Ukuran normal</Stamp>

    {/* TEBAK + REVEAL */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.tebak + 1.5} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1250} from={at("tebak", "setinggi")} to={S.reveal} color={C.kunyit} size={64}>Ayo jawab!</Stamp>
    <Headline x={W / 2} y={380} from={at("reveal", "Cuma")} to={B[4]} size={150} color={C.kunyit}>106 cm</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "meter")} to={B[4]} color={C.kunyit} size={84}>WOW!</Stamp>

    {/* OTAK */}
    <Pill x={W / 2} y={190} from={S.otak + 0.1} to={B[5]} size={TXT} bg={C.krim}>Ukuran otak</Pill>
    <Stamp x={W / 2} y={1200} from={at("otak", "sepertiga")} to={B[5]} color={C.koral} size={72}>Kecil banget</Stamp>

    {/* HIDUP + TODAY */}
    <Pill x={W / 2} y={190} from={S.hidup + 0.1} to={S.question} size={TXT} bg={C.toska}>Garis waktu</Pill>
    <Stamp x={W / 2} y={1250} from={at("hidup", "enam")} to={S.today} color={C.kunyit} size={64}>Belum lama!</Stamp>
    <Stamp x={W / 2} y={1250} from={at("today", "sudah")} to={S.question} color={C.koral} size={64}>Hidup bersama?</Stamp>

    {/* extra beats in the long gaps */}
    <Pill x={W / 2} y={330} from={S.context + 2.6} to={S.tim} size={TXT} bg={C.krim}>Fosil ditemukan</Pill>
    <Pill x={W / 2} y={330} from={S.hidup + 1.5} to={S.hidup + 3.0} size={TXT} bg={C.krim}>Tulang termuda</Pill>
    <Pill x={W / 2} y={330} from={S.hidup + 3.0} to={S.today} size={TXT} bg={C.toska}>Baru banget!</Pill>
    <Pill x={W / 2} y={330} from={S.biasa + 1.4} to={B[3]} size={TXT} bg={C.krim}>Tinggi rata-rata</Pill>
    <Pill x={W / 2} y={190} from={S.tebak + 1.5} to={S.reveal} size={TXT} bg={C.krim}>Berapa cm?</Pill>
    <Pill x={W / 2} y={330} from={S.today + 0.2} to={S.question} size={TXT} bg={C.krim}>Zaman modern</Pill>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={84}>Pernah ke Flores?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Pernah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep058: React.FC = () => {
  const icons = [S.context + 0.1, at("context", "Homo"), S.tim + 0.1, at("biasa", "biasanya"), at("tebak", "Coba"), at("reveal", "Cuma"), at("otak", "sepertiga"), at("hidup", "enam"), at("today", "sudah"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Cuma"), at("otak", "sepertiga")];
  const zooms = B.slice(0, 7);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep058.wav" voiceLufs={-16.3} words={captions} track={EP058_TRACK} seconds={EP058_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP058_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

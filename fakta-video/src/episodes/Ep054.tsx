// Episode 54 (sejarah, bank S3): Prambanan dulu 240 candi; hanya 6 candi kecil dibangun ulang (aturan 75% batu asli).
// Scenes: map zoom to Prambanan > paper candi (day) > tall Candi Siwa with a person for scale > paper candi at dusk (gempa) >
// grid of 240 temples, rubble except a few (tebak, reveal) > stone wall with 75% blocks (aturan) > timeline 856 -> 1953 >
// foundations of the small temples at dusk (today, question). All pictures drawn by us.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { Grade, Layer, MapZoomScene, PaperScene, Shot, TimelineScene, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep054-captions.json";
import timing from "./ep054-timing.json";
import { KEYS, type SegmentId } from "./ep054-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP054_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP054_TRACK = pickTrack(54, EP054_SECONDS);

const TXT = 54;
const QEND = EP054_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.context - 0.3, S.siwa - 0.3, S.gempa - 0.3, S.tebak - 0.3, S.aturan - 0.3, S.selesai - 0.3, S.today - 0.3, QEND];
const PRAMBANAN: [number, number] = [110.4915, -7.752];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- Candi Siwa: a tall stepped tower with spires and a tiny person beside it (scale)
const Tower: React.FC<{ x: number; base: number; s: number }> = ({ x, base, s }) => {
  const tiers = [
    { w: 520, h: 70, c: "#8F8578" },
    { w: 430, h: 80, c: "#9C9184" },
    { w: 350, h: 90, c: "#A89D8F" },
    { w: 280, h: 90, c: "#B4A99A" },
    { w: 215, h: 85, c: "#BFB4A4" },
    { w: 160, h: 80, c: "#C9BEAD" },
  ];
  let y = 0;
  const parts: React.ReactNode[] = [];
  tiers.forEach((t, i) => {
    y -= t.h;
    parts.push(
      <g key={i}>
        <rect x={-t.w / 2} y={y} width={t.w} height={t.h} fill={t.c} stroke={C.tinta} strokeWidth={6} />
        <rect x={-t.w / 2 - 14} y={y + t.h - 14} width={t.w + 28} height={16} fill="#7C7266" stroke={C.tinta} strokeWidth={5} />
        {Array.from({ length: Math.max(2, Math.round(t.w / 90)) }, (_, k) => (
          <rect key={k} x={-t.w / 2 + 22 + (k * (t.w - 44)) / (Math.max(2, Math.round(t.w / 90)) - 1) - 16} y={y + 18} width={32} height={t.h - 40} rx={6} fill="#6C6358" opacity={0.75} />
        ))}
        <rect x={-t.w / 2 + 4} y={y + 4} width={t.w * 0.18} height={t.h - 8} fill="rgba(255,255,255,0.18)" />
      </g>,
    );
  });
  const top = y;
  const spires = [-1, 1].map((d) => (
    <g key={d} transform={`translate(${d * 140},${-240})`}>
      <path d="M -26 0 L -18 -90 L 0 -150 L 18 -90 L 26 0 Z" fill="#B4A99A" stroke={C.tinta} strokeWidth={5} />
    </g>
  ));
  return (
    <g transform={`translate(${x},${base}) scale(${s})`} strokeLinejoin="round">
      <ellipse cx={0} cy={6} rx={360} ry={26} fill="rgba(10,6,20,0.45)" />
      {/* stairs */}
      <path d="M -70 0 L -50 -70 L 50 -70 L 70 0 Z" fill="#7C7266" stroke={C.tinta} strokeWidth={5} />
      {parts}
      {spires}
      {/* ratna finial */}
      <path d={`M -30 ${top} L -22 ${top - 70} L 0 ${top - 130} L 22 ${top - 70} L 30 ${top} Z`} fill="#D6CBB9" stroke={C.tinta} strokeWidth={6} />
      <circle cx={0} cy={top - 140} r={14} fill={C.kunyit} stroke={C.tinta} strokeWidth={5} />
    </g>
  );
};

const Person: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`} stroke={C.tinta} strokeWidth={5} strokeLinecap="round">
    <ellipse cx={0} cy={4} rx={26} ry={7} fill="rgba(10,6,20,0.5)" stroke="none" />
    <path d="M 0 -26 L 0 -70" fill="none" strokeWidth={14} stroke={C.koral} />
    <path d="M -6 0 L -4 -28 M 6 0 L 4 -28" fill="none" strokeWidth={8} />
    <circle cx={0} cy={-84} r={12} fill="#E8B58C" />
  </g>
);

const SiwaScene: React.FC = () => {
  const { t } = useShot();
  const rise = Math.min(1, Math.max(0, (t - B[2]) / 1.2));
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1250, background: "linear-gradient(180deg, #3A2F7A 0%, #FF9A5C 62%, #FFD9A0 100%)" }} />
        <div style={{ position: "absolute", left: 120, top: 520, width: 260, height: 260, borderRadius: 130, background: "radial-gradient(circle, #FFF6C8 0%, rgba(255,230,150,0) 70%)" }} />
      </Layer>
      <Layer depth={0.6}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d="M -50 1000 L 100 880 L 260 960 L 440 840 L 640 970 L 840 860 L 1150 980 L 1150 1120 L -50 1120 Z" fill="#6A4F8C" opacity={0.75} />
          <path d="M -50 1060 Q 300 960 600 1050 T 1150 1030 L 1150 1180 L -50 1180 Z" fill="#4C7A4F" opacity={0.9} />
          {Array.from({ length: 14 }, (_, i) => (
            <g key={i} transform={`translate(${40 + i * 80},${1040 + rnd(i) * 40})`}>
              <rect x={-4} y={0} width={8} height={40} fill="#4A3320" />
              <circle cx={0} cy={-6} r={26 + rnd(i + 3) * 12} fill="#2F6B3C" stroke={C.tinta} strokeWidth={4} />
            </g>
          ))}
        </svg>
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M -100 1120 Q 540 1070 1200 1130 L 1200 1500 L -100 1500 Z" fill="#C9A268" stroke="#FDF8EE" strokeWidth={6} />
        {Array.from({ length: 36 }, (_, i) => <circle key={i} cx={(i * 211) % 1080} cy={1150 + ((i * 97) % 280)} r={3 + (i % 3)} fill="rgba(120,80,40,0.35)" />)}
        <g opacity={rise} transform={`translate(0,${(1 - rise) * 80})`}>
          <Tower x={540} y={0} base={1130} s={0.95} />
          <Person x={150} y={1140} />
        </g>
      </svg>
      <Grade tint="rgba(255,176,0,0.10)" />
    </>
  );
};

// ---- the 240 temples: rubble (stones), 16 standing (rebuilt big ones), 6 gold (small ones, rebuilt)
const COLS = 20;
const ROWS = 12;
const STANDING = [150, 151, 152, 153, 154, 155, 156, 157, 130, 133, 136, 139, 170, 173, 176, 179];
const GOLD = [23, 61, 88, 112, 205, 231];
const Cell: React.FC<{ x: number; y: number; kind: "rubble" | "standing" | "gold" | "found"; k: number; i: number }> = ({ x, y, kind, k, i }) => {
  if (kind === "rubble")
    return (
      <g transform={`translate(${x},${y})`}>
        <ellipse cx={0} cy={14} rx={18} ry={6} fill="rgba(10,6,20,0.4)" />
        {[[-9, 8, 9], [6, 9, 7], [-1, 1, 8]].map(([dx, dy, r], j) => <circle key={j} cx={dx} cy={dy} r={r + rnd(i + j) * 2} fill={j === 2 ? "#A59A8C" : "#8A8074"} stroke={C.tinta} strokeWidth={2.5} />)}
      </g>
    );
  if (kind === "found")
    return (
      <g transform={`translate(${x},${y})`}>
        <rect x={-19} y={-6} width={38} height={24} rx={3} fill="#7C7266" stroke={C.tinta} strokeWidth={3} />
        <rect x={-12} y={-2} width={24} height={14} fill="#4A4339" />
        <path d="M -19 6 L 19 6 M 0 -6 L 0 18" stroke="#A59A8C" strokeWidth={2} opacity={0.6} />
      </g>
    );
  const gold = kind === "gold";
  const sc = gold ? 1.8 * (0.5 + 0.5 * k + 0.25 * Math.sin(Math.PI * Math.min(1, k * 2))) : 1.25;
  const col = gold ? C.kunyit : "#D6CBB9";
  return (
    <g transform={`translate(${x},${y + 14}) scale(${sc})`} style={gold ? { filter: `drop-shadow(0 0 ${8 * k}px ${C.kunyit})` } : undefined}>
      <path d="M -17 0 L -13 -14 L -8 -22 L -4 -34 L 0 -42 L 4 -34 L 8 -22 L 13 -14 L 17 0 Z" fill={col} stroke={C.tinta} strokeWidth={3.5} strokeLinejoin="round" />
      <rect x={-6} y={-12} width={12} height={12} fill={gold ? "#B47A00" : "#6C6358"} />
    </g>
  );
};
const TempleGrid: React.FC<{ from: number; goldAt?: number; found?: boolean; dusk?: boolean }> = ({ from, goldAt, found, dusk }) => {
  const { t } = useShot();
  const kGold = goldAt === undefined ? 0 : Math.min(1, Math.max(0, (t - goldAt) / 0.5));
  const x0 = 78;
  const dx = (W - 2 * x0) / (COLS - 1);
  const y0 = 650;
  const dy = (1120 - 650 - 20) / (ROWS - 1);
  const appear = Math.min(1, Math.max(0, (t - from) / 0.9));
  return (
    <>
      <Layer depth={0.4}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1300, background: dusk ? "linear-gradient(180deg, #2B2060 0%, #B5604F 70%, #FFB38A 100%)" : "linear-gradient(180deg, #46508F 0%, #FF9A5C 75%, #FFD9A0 100%)" }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id={`gr${found ? 1 : 0}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B9A27A" /><stop offset="1" stopColor="#8B7650" /></linearGradient>
        </defs>
        <rect x={20} y={575} width={W - 40} height={575} rx={36} fill={`url(#gr${found ? 1 : 0})`} stroke="#FDF8EE" strokeWidth={6} />
        {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={40 + ((i * 173) % 1000)} cy={590 + ((i * 89) % 540)} r={2 + (i % 3)} fill="rgba(80,55,30,0.28)" />)}
        {Array.from({ length: ROWS * COLS }, (_, i) => {
          const r = Math.floor(i / COLS);
          const c = i % COLS;
          const kind = found ? "found" : GOLD.includes(i) ? "gold" : STANDING.includes(i) ? "standing" : "rubble";
          const a = Math.min(1, Math.max(0, appear * 1.6 - (r * 0.05)));
          return (
            <g key={i} opacity={kind === "gold" && kGold === 0 ? 0 : a}>
              <Cell x={x0 + c * dx} y={y0 + r * dy} kind={kind} k={kGold} i={i} />
            </g>
          );
        })}
      </svg>
      <Grade tint={dusk ? "rgba(255,120,90,0.10)" : "rgba(255,176,0,0.10)"} />
    </>
  );
};

// ---- the rule: a stone wall where 75% of the blocks (42 of 56) are original; the other 14 are missing
const WALL_COLS = 8;
const WALL_ROWS = 7;
const MISSING = [3, 11, 14, 18, 22, 27, 30, 33, 38, 41, 45, 49, 52, 55];
const StoneWall: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const bw = 116;
  const bh = 72;
  const x0 = (W - WALL_COLS * bw) / 2;
  const y0 = 1120 - WALL_ROWS * bh;
  return (
    <>
      <Layer depth={0.4}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1300, background: "linear-gradient(180deg, #0E5A78 0%, #5CC8C0 70%, #D6F5E8 100%)" }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={x0 - 30} y={y0 - 30} width={WALL_COLS * bw + 60} height={WALL_ROWS * bh + 60} rx={18} fill="#0F3D4A" stroke="#FDF8EE" strokeWidth={6} />
        {Array.from({ length: 90 }, (_, i) => <circle key={`g${i}`} cx={x0 - 20 + ((i * 163) % (WALL_COLS * bw + 40))} cy={y0 - 20 + ((i * 71) % (WALL_ROWS * bh + 40))} r={2 + (i % 4)} fill="rgba(255,200,140,0.18)" />)}
        {Array.from({ length: WALL_ROWS * WALL_COLS }, (_, i) => {
          const r = Math.floor(i / WALL_COLS);
          const c = i % WALL_COLS;
          const off = r % 2 ? bw / 2 : 0;
          const x = x0 + c * bw;
          const y = y0 + r * bh;
          const miss = MISSING.includes(i);
          const drop = Math.min(1, Math.max(0, (t - from + 0.45 - (WALL_ROWS - r) * 0.06 - c * 0.015) / 0.3));
          if (miss) return <rect key={i} x={x + 6} y={y + 6} width={bw - 12} height={bh - 12} rx={8} fill="rgba(0,0,0,0.35)" stroke="#FFB300" strokeWidth={4} strokeDasharray="12 9" opacity={drop} />;
          const tone = 150 + Math.floor(rnd(i) * 40);
          return (
            <g key={i} opacity={drop} transform={`translate(0,${(1 - drop) * -120})`}>
              <rect x={x + 4 + off * 0} y={y + 4} width={bw - 8} height={bh - 8} rx={8} fill={`rgb(${tone + 40},${tone - 40},${tone - 80})`} stroke={C.tinta} strokeWidth={5} />
              <rect x={x + 10} y={y + 9} width={bw - 40} height={10} rx={5} fill="rgba(255,255,255,0.22)" />
              {rnd(i + 9) > 0.6 && <path d={`M ${x + 40} ${y + 30} l 10 12 l -6 10`} stroke={C.tinta} strokeWidth={3} fill="none" opacity={0.6} />}
            </g>
          );
        })}
      </svg>
      <Grade tint="rgba(60,200,200,0.10)" />
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={PRAMBANAN} startKm={22000} endKm={420} zoomShare={0.85} pins={[{ at: PRAMBANAN, text: "Jogja", from: at("hook", "Prambanan"), dy: -110 }]} />
    <PaperScene from={B[1]} to={B[2]} kind="candi" light={["day", "day"]} enter="wipe" move="push" />
    <Shot from={B[2]} to={B[3]} look="relief" enter="rise" move="push" amount={0.5} bg="linear-gradient(180deg, #3A2F7A 0%, #FF9A5C 100%)">
      <SiwaScene />
    </Shot>
    <PaperScene from={B[3]} to={B[4]} kind="candi" light={["dusk", "night"]} enter="zoom" move="pull" />
    <Shot from={B[4]} to={B[5]} look="numbers" enter="iris" move="push" amount={0.5} bg="linear-gradient(180deg, #46508F 0%, #FFD9A0 100%)" cuts={[at("reveal", "Cuma")]}>
      <TempleGrid from={B[4]} goldAt={at("reveal", "Cuma")} />
    </Shot>
    <Shot from={B[5]} to={B[6]} look="beforeAfter" enter="wipe" move="pull" amount={0.5} bg="linear-gradient(180deg, #0E5A78 0%, #D6F5E8 100%)" cuts={[at("aturan", "tujuh")]}>
      <StoneWall from={B[5]} />
    </Shot>
    <TimelineScene from={B[6]} to={B[7]} events={[{ year: 856, text: "Diresmikan", at: B[6] + 0.3 }, { year: 1953, text: "Pemugaran usai", at: at("selesai", "seribu") }]} enter="slide" move="panL" />
    <Shot from={B[7]} to={B[8]} look="route" enter="rise" move="drift" amount={0.5} bg="linear-gradient(180deg, #2B2060 0%, #B5604F 100%)">
      <TempleGrid from={B[7]} found dusk />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "peta zoom ke Prambanan, pin Prambanan, kompleks dua ratus empat puluh candi yang hampir semuanya tumpukan batu" },
  { line: ["context"], shows: "candi Hindu Prambanan di desa kertas siang hari, kompleks candi dekat Yogyakarta" },
  { line: ["siwa"], shows: "Candi Siwa menjulang empat puluh tujuh meter dibanding orang kecil, dibangun abad kesembilan" },
  { line: ["gempa"], shows: "candi kertas saat senja menjadi malam, gempa besar meruntuhkan candi di abad keenam belas" },
  { line: ["tebak", "reveal"], shows: "kisi dua ratus empat puluh candi, kebanyakan tumpukan batu, tebak berapa candi kecil yang berdiri, cuma enam menyala emas" },
  { line: ["aturan"], shows: "dinding batu dengan tujuh puluh lima persen batu asli, sisanya kosong, aturan dibangun ulang kalau batu aslinya masih ada" },
  { line: ["selesai"], shows: "garis waktu dari candi Siwa diresmikan sampai selesai dibangun ulang tahun seribu sembilan ratus lima puluh tiga" },
  { line: ["today", "question", "tulis"], shows: "sisanya pondasi batu di tanah saat senja, ajakan tulis di komentar apakah pernah ke Prambanan" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels show other words than the caption at the same time: hide the pages that would repeat them
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("siwa", "empat") - 0.05, at("siwa", "meter") + 0.5],
  [at("aturan", "tujuh") - 0.05, at("aturan", "persen") + 0.5],
  [S.question - 0.05, E.question],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Cuma"), name: "impact" as const },
  { at: at("gempa", "gempa"), name: "hit" as const },
  { at: at("siwa", "empat"), name: "whoosh" as const },
  { at: at("aturan", "tujuh"), name: "pop" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={260} from={0.05} to={S.context} size={100} color={C.kunyit}>Candi raksasa Jawa</Headline>
    <Stamp x={W / 2} y={1180} from={at("hook", "tumpukan")} to={B[1]} color={C.koral} size={72}>Serius?!</Stamp>

    <Pill x={W / 2} y={1150} from={at("hook", "punya")} to={at("hook", "tapi")} size={TXT} bg={C.krim}>Kota candi kuno</Pill>
    <Pill x={W / 2} y={1150} from={at("hook", "tapi")} to={at("hook", "tumpukan")} size={TXT} bg={C.toska}>Sekarang?</Pill>

    {/* CONTEXT */}
    <Pill x={W / 2} y={190} from={S.context + 0.1} to={B[2]} size={TXT} bg={C.krim}>Warisan dunia</Pill>
    <Pill x={W / 2} y={1150} from={at("context", "dekat")} to={B[2]} size={TXT} bg={C.toska}>Dekat Jogja</Pill>

    {/* SIWA */}
    <Headline x={W / 2} y={360} from={S.siwa + 0.1} to={B[3]} size={84} color={C.kunyit}>Candi Siwa: 47 meter</Headline>
    <Pill x={W / 2} y={1150} from={at("siwa", "setinggi")} to={at("siwa", "meter")} size={TXT} bg={C.toska}>Menara batu</Pill>
    <Stamp x={W / 2} y={1200} from={at("siwa", "meter")} to={at("siwa", "abad")} color={C.koral} size={68}>Menjulang!</Stamp>
    <Pill x={W / 2} y={1150} from={at("siwa", "abad")} to={B[3]} size={TXT} bg={C.krim}>Abad ke-9</Pill>

    {/* GEMPA */}
    <Pill x={W / 2} y={190} from={S.gempa + 0.1} to={B[4]} size={TXT} bg={C.kunyit}>Abad ke-16</Pill>
    <Stamp x={W / 2} y={1200} from={at("gempa", "gempa")} to={at("gempa", "hampir")} color={C.koral} size={76}>Runtuh!</Stamp>

    <Pill x={W / 2} y={1150} from={at("gempa", "hampir")} to={at("gempa", "sekitar")} size={TXT} bg={C.krim}>Batu berserakan</Pill>
    <Pill x={W / 2} y={1150} from={at("gempa", "sekitar")} to={B[4]} size={TXT} bg={C.toska}>Jadi puing</Pill>

    {/* TEBAK + REVEAL */}
    <Stamp x={W / 2} y={1230} from={at("tebak", "berapa")} to={S.reveal} color={C.kunyit} size={64}>Ayo jawab!</Stamp>
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={190} from={S.reveal} to={B[5]} size={TXT} bg={C.krim}>Dari 240 candi</Pill>
    <Stamp x={W / 2} y={1230} from={at("reveal", "Cuma")} to={B[5]} color={C.kunyit} size={84}>WOW!</Stamp>

    {/* ATURAN */}
    <Pill x={W / 2} y={190} from={S.aturan + 0.1} to={B[6]} size={TXT} bg={C.toska}>Aturan pemugaran</Pill>
    <Headline x={W / 2} y={360} from={at("aturan", "tujuh")} to={B[6]} size={150} color={C.kunyit}>75%</Headline>
    <Stamp x={W / 2} y={1200} from={at("aturan", "aslinya")} to={B[6]} color={C.koral} size={68}>Batu asli!</Stamp>

    {/* SELESAI */}
    <Pill x={W / 2} y={190} from={S.selesai + 0.1} to={B[7]} size={TXT} bg={C.krim}>Pemugaran</Pill>

    {/* TODAY */}
    <Pill x={W / 2} y={190} from={S.today + 0.1} to={S.question} size={TXT} bg={C.toska}>Candi kecil lainnya</Pill>
    <Stamp x={W / 2} y={1200} from={at("today", "Sisanya")} to={at("today", "pondasi")} color={C.koral} size={68}>Tinggal dasar</Stamp>
    <Pill x={W / 2} y={1150} from={at("today", "pondasi")} to={S.question} size={TXT} bg={C.krim}>Bekas candi</Pill>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={84}>Pernah ke sana?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Pernah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep054: React.FC = () => {
  const icons = [at("hook", "Prambanan"), S.context + 0.1, at("siwa", "empat"), at("gempa", "meruntuhkan"), at("tebak", "Coba"), at("reveal", "Cuma"), at("aturan", "tujuh"), at("selesai", "selesai"), at("today", "Sisanya"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Cuma"), at("gempa", "meruntuhkan")];
  const zooms = B.slice(0, 8);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep054.wav" voiceLufs={-16.3} words={captions} track={EP054_TRACK} seconds={EP054_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP054_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

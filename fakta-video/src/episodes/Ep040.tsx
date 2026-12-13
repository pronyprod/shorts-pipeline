// Episode 40 (sejarah, evergreen): Jan Carstensz 1623 sees a white peak near the equator and is laughed at; it is Puncak Jaya,
// the highest mountain on any island. Scenes: map > ship at sea with the white peak > tropical village > a European country face laughing >
// the two mountain ranges > map of New Guinea (tebak, reveal) > bars to scale > snowfall on the peak at dawn.
// All pictures drawn by us (peaks, ship, snow). Facts: episodes/Ep040.md.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { FaceScene, Grade, Layer, MapZoomScene, NumbersScene, PaperScene, Shot, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep040-captions.json";
import timing from "./ep040-timing.json";
import { KEYS, type SegmentId } from "./ep040-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP040_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP040_TRACK = pickTrack(40, EP040_SECONDS);

const TXT = 54;
const QEND = EP040_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.tahun - 0.3, S.panas - 0.3, S.tawa - 0.3, S.jaya - 0.3, S.tebak - 0.3, S.tinggi - 0.3, S.question - 0.3, QEND];
const JAYA: [number, number] = [137.18, -4.08];

// ---------------------------------------------------------------- drawn pieces
const Sparkles: React.FC<{ cx: number; cy: number; t: number; n?: number }> = ({ cx, cy, t, n = 6 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const k = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7);
      const x = cx + Math.cos(i * 2.1) * (40 + i * 9);
      const y = cy + Math.sin(i * 1.3) * (22 + i * 5);
      const r = 5 + 12 * k;
      return <path key={i} d={`M ${x} ${y - r} L ${x + r * 0.28} ${y - r * 0.28} L ${x + r} ${y} L ${x + r * 0.28} ${y + r * 0.28} L ${x} ${y + r} L ${x - r * 0.28} ${y + r * 0.28} L ${x - r} ${y} L ${x - r * 0.28} ${y - r * 0.28} Z`} fill="#FFFFFF" opacity={0.35 + 0.65 * k} />;
    })}
  </>
);

// a dutch sailing ship (hull, three masts, cream sails, flag)
const Ship: React.FC<{ x: number; y: number; t: number; scale?: number }> = ({ x, y, t, scale = 1 }) => (
  <g transform={`translate(${x} ${y + 8 * Math.sin(t * 1.6)}) rotate(${2.5 * Math.sin(t * 1.3)}) scale(${scale})`}>
    <path d="M -150 0 L 150 0 L 115 70 L -110 70 Z" fill="#7A4A2B" stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-135} y={14} width={270} height={10} fill="#C98E52" />
    {[-85, 0, 85].map((mx, i) => (
      <g key={i}>
        <line x1={mx} y1={0} x2={mx} y2={-230 + i * 20 * (i === 1 ? -1 : 1)} stroke={C.tinta} strokeWidth={7} />
        <path d={`M ${mx - 55} ${-30} Q ${mx} ${-48 + 6 * Math.sin(t * 2 + i)} ${mx + 55} ${-30} L ${mx + 48} ${-150} Q ${mx} ${-165} ${mx - 48} ${-150} Z`} fill={C.krim} stroke={C.tinta} strokeWidth={5} />
      </g>
    ))}
    <path d="M 0 -230 L 54 -214 L 0 -198 Z" fill={C.koral} stroke={C.tinta} strokeWidth={4} />
  </g>
);

// scene 2: the ship at sea, a far coast with one white peak glittering
const Seascape: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const shipX = 180 + 380 * ramp(t, from, from + 6);
  const shine = ramp(t, S.tahun + 2.4, S.tahun + 3.2);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #5FB3E8 0%, #BFE6F7 46%, #F7E7C0 58%, #2B7FA8 58%, #134B6E 100%)" }} />
      <Layer depth={0.5}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[100, 420, 760].map((x, i) => <ellipse key={i} cx={(x + t * 10 * (1 + i * 0.4)) % 1300 - 100} cy={300 + i * 70} rx={130} ry={36} fill="rgba(255,255,255,0.75)" />)}
          <path d="M 440 1010 L 560 860 L 650 930 L 760 700 L 880 880 L 1000 820 L 1100 1010 Z" fill="#3C6B4A" stroke={C.tinta} strokeWidth={5} />
          <path d="M 760 700 L 718 770 L 750 760 L 772 790 L 800 750 L 832 780 L 870 820 L 880 880 Z" fill="none" />
          <path d="M 760 700 L 722 764 L 748 752 L 770 782 L 792 746 L 822 776 L 846 770 Z" fill="#FFFFFF" stroke={C.tinta} strokeWidth={4} opacity={0.25 + 0.75 * shine} />
          <Sparkles cx={760} cy={745} t={t} n={7} />
        </svg>
      </Layer>
      <Layer depth={1.0}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M -40 ${1080 + i * 90} ${Array.from({ length: 9 }, (_, k) => `q 70 ${(k % 2 ? 26 : -26) + 8 * Math.sin(t * 2 + i)} 140 0`).join(" ")}`} fill="none" stroke={`rgba(255,255,255,${0.5 - i * 0.08})`} strokeWidth={7} />
          ))}
          <Ship x={shipX} y={1010} t={t} scale={1.1} />
        </svg>
      </Layer>
    </>
  );
};

// scenes 5 and 8: the Papua peak (rock, jungle foot, white cap, glitter) and the Alps range sliding in; dawn gets snowfall
const Peaks: React.FC<{ alpenAt?: number; snow?: boolean; dawn?: boolean }> = ({ alpenAt, snow, dawn }) => {
  const { t } = useShot();
  const slide = alpenAt === undefined ? 0 : ramp(t, alpenAt, alpenAt + 0.8);
  const sky = dawn ? ["#2A2350", "#F4A261"] : ["#3B7FC4", "#CDEBFA"];
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${sky[0]} 0%, ${sky[1]} 70%)` }} />
      <Layer depth={0.5}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[150, 520, 880].map((x, i) => <ellipse key={i} cx={(x + t * 8 * (1 + i * 0.3)) % 1300 - 100} cy={330 + i * 60} rx={120} ry={32} fill={dawn ? "rgba(255,210,170,0.45)" : "rgba(255,255,255,0.7)"} />)}
        </svg>
      </Layer>
      <Layer depth={0.9}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* the Alps: lower, jagged, white caps, slide in from the right */}
          <g transform={`translate(${(1 - slide) * 700 - 20} 0) translate(800 1080) scale(1.25) translate(-800 -1080)`} opacity={slide}>
            <path d="M 480 1080 L 640 820 L 700 880 L 800 740 L 900 870 L 960 820 L 1120 1080 Z" fill="#8FA3BD" stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 800 740 L 745 818 L 780 806 L 800 840 L 826 804 L 860 818 Z" fill="#FFFFFF" stroke={C.tinta} strokeWidth={4} />
            <path d="M 640 820 L 604 876 L 634 866 L 650 890 L 672 862 Z" fill="#FFFFFF" stroke={C.tinta} strokeWidth={4} />
          </g>
          {/* Puncak Jaya: tall rocky pyramid on a jungle foot */}
          <path d="M 20 1080 L 250 880 L 380 700 L 470 560 L 540 470 L 620 600 L 730 760 L 860 1080 Z" fill="#6E5A55" stroke={C.tinta} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 540 470 L 470 560 L 520 548 L 548 600 L 586 540 L 620 600 L 590 540 Z" fill="#FFFFFF" stroke={C.tinta} strokeWidth={5} />
          <path d="M 540 470 L 620 600 L 730 760 L 860 1080 L 640 1080 Z" fill="rgba(20,16,42,0.28)" />
          <path d="M 380 700 L 330 780 L 420 800 Z" fill="rgba(255,255,255,0.55)" />
          <path d="M 0 1010 Q 200 940 420 1000 T 900 1010 L 900 1100 L 0 1100 Z" fill="#2F6B3F" stroke={C.tinta} strokeWidth={5} />
          <Sparkles cx={540} cy={520} t={t} n={9} />
        </svg>
      </Layer>
      {snow && (
        <Layer depth={1.3}>
          <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
            {Array.from({ length: 70 }, (_, i) => {
              const sp = 90 + (i % 5) * 28;
              const x = ((i * 137) % 1100) + 18 * Math.sin(t * 1.5 + i);
              const y = (((i * 211) % 1700) + t * sp) % 1800 - 60;
              return <circle key={i} cx={x} cy={y} r={4 + (i % 4) * 2} fill="#FFFFFF" opacity={0.85} />;
            })}
          </svg>
        </Layer>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, bottom: 0, background: dawn ? "linear-gradient(180deg, #21402B 0%, #11201A 100%)" : "linear-gradient(180deg, #2F6B3F 0%, #173823 100%)" }} />
      <Layer depth={1.15}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* rock strata and cracks on the peak, far hills, rows of jungle trees and grass tufts on the foot */}
          <defs><clipPath id="jayaClip"><path d="M 20 1080 L 250 880 L 380 700 L 470 560 L 540 470 L 620 600 L 730 760 L 860 1080 Z" /></clipPath></defs>
          <g clipPath="url(#jayaClip)">{[560, 620, 680, 740, 800, 860, 920].map((y, i) => <path key={i} d={`M ${330 - i * 30} ${y} l ${60 + i * 22} -${10 + (i % 3) * 6} l ${70 + i * 10} ${8 + (i % 2) * 8} l ${60 + i * 8} -6`} fill="none" stroke="rgba(27,16,40,0.45)" strokeWidth={4} strokeLinecap="round" />)}</g>
          <path d="M 0 1040 Q 160 960 330 1030 T 700 1020 T 1080 1000 L 1080 1100 L 0 1100 Z" fill={dawn ? "#2E5A3C" : "#3F8250"} opacity={0.9} />
          {Array.from({ length: 22 }, (_, i) => {
            const x = i * 52 + 10 + 6 * Math.sin(t * 0.8 + i);
            const y = 1090 + (i % 3) * 70 + Math.floor(i / 7) * 40;
            const h = 90 + (i % 4) * 22;
            return (
              <g key={i}>
                <rect x={x - 5} y={y} width={10} height={h * 0.35} fill="#4A2F20" />
                <path d={`M ${x - 36} ${y + 6} L ${x} ${y - h} L ${x + 36} ${y + 6} Z`} fill={i % 2 ? "#1F5A33" : "#2A7040"} stroke={C.tinta} strokeWidth={4} strokeLinejoin="round" />
                <path d={`M ${x - 28} ${y - h * 0.35} L ${x} ${y - h * 0.9} L ${x + 28} ${y - h * 0.35} Z`} fill="rgba(255,255,255,0.12)" />
              </g>
            );
          })}
          {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M ${(i * 79) % 1080} ${1300 + ((i * 53) % 200)} l 6 -22 l 6 22 M ${(i * 79) % 1080 + 12} ${1300 + ((i * 53) % 200)} l 4 -16 l 6 16`} fill="none" stroke="rgba(190,235,170,0.55)" strokeWidth={4} strokeLinecap="round" />)}
        </svg>
      </Layer>
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={[137, -5.5]} startKm={22000} endKm={2600} zoomShare={0.85} pins={[{ at: [136.5, -4.8], text: "Nugini", from: at("hook", "Papua"), dy: -110 }]} />
    <Shot from={B[1]} to={B[2]} look="relief" enter="wipe" move="push" amount={0.4} bg="linear-gradient(180deg, #5FB3E8 0%, #134B6E 100%)">
      <Seascape from={B[1]} />
      <Grade tint="rgba(255,176,0,0.06)" strength={0.6} />
    </Shot>
    <PaperScene from={B[2]} to={B[3]} kind="village" light={["day", "day"]} enter="slide" move="drift" />
    <FaceScene from={B[3]} to={B[4]} enter="iris" move="push" shape="DEU" color={C.toska}
      moods={[{ at: B[3], mood: "smug" }, { at: at("tawa", "nggak"), mood: "happy" }, { at: at("tawa", "salju"), mood: "smug" }]}
      says={[{ at: at("tawa", "mana"), text: "Salju? Hahaha!", to: B[4] }]} />
    <Shot from={B[4]} to={B[5]} look="relief" enter="rise" move="pull" amount={0.4} bg="linear-gradient(180deg, #3B7FC4 0%, #CDEBFA 100%)">
      <Peaks alpenAt={S.alpen + 0.1} />
      <Grade tint="rgba(255,255,255,0.05)" strength={0.5} />
    </Shot>
    <MapZoomScene from={B[5]} to={B[6]} enter="zoom" move="push" target={JAYA} startKm={9000} endKm={1500} zoomShare={0.8} pins={[{ at: JAYA, text: "Puncak Jaya", from: at("reveal", "Gunung"), dy: -100 }]} />
    <NumbersScene from={B[6]} to={B[7]} enter="wipe" move="push"
      bars={[{ text: "Puncak Jaya", value: 4884, unit: "m", color: C.kunyit }, { text: "Puncak tertinggi Alpen", value: 4806, unit: "m", color: C.toska }]} />
    <Shot from={B[7]} to={B[8]} look="relief" enter="fade" move="pull" amount={0.4} bg="linear-gradient(180deg, #2A2350 0%, #F4A261 100%)">
      <Peaks dawn snow />
      <Grade tint="rgba(255,176,0,0.12)" />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook", "nama"], shows: "peta zoom dari angkasa ke Papua, pin Papua, pelaut Belanda Jan Carstensz berlayar di pantai Papua" },
  { line: ["tahun"], shows: "kapal layar Belanda di laut, puncak putih berkilau terlihat dari kapalnya di tahun seribu enam ratus dua puluh tiga" },
  { line: ["panas"], shows: "desa kertas tropis siang hari yang panas banget, Papua dekat khatulistiwa" },
  { line: ["tawa"], shows: "wajah bentuk negara Eropa menertawakan, orang Eropa nggak percaya ada salju di sana" },
  { line: ["jaya", "alpen"], shows: "gunung Puncak Jaya dengan puncak putih, lalu Pegunungan Alpen di Eropa yang tinggi dan bersalju muncul di sampingnya" },
  { line: ["tebak", "reveal"], shows: "peta zoom ke pulau Papua, pin Puncak Jaya, tebak rekor dunia gunung itu, gunung tertinggi di dunia yang berdiri di sebuah pulau" },
  { line: ["tinggi"], shows: "dua batang bar to scale: Puncak Jaya empat ribu delapan ratus delapan puluh empat meter di atas puncak Alpen" },
  { line: ["question", "tulis"], shows: "salju turun di puncak gunung saat fajar, kamu pernah main salju, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels that show spoken words: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [S.nama - 0.05, at("nama", "Carstensz") + 0.3],
  [S.tahun - 0.05, at("tahun", "tiga") + 0.3],
  [S.jaya - 0.05, E.jaya],
  [S.alpen - 0.05, E.alpen],
  [S.tinggi - 0.05, at("tinggi", "meter") + 0.3],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Gunung"), name: "impact" as const },
  { at: at("tahun", "puncak"), name: "pop" as const },
  { at: at("tawa", "mana"), name: "boing" as const },
  { at: at("jaya", "Puncak"), name: "whoosh" as const },
  { at: at("tinggi", "empat"), name: "hit" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK + NAMA */}
    <Headline x={W / 2} y={240} from={0.05} to={S.nama} size={104} color={C.kunyit}>Dikira Bohong?!</Headline>
    <Stamp x={W / 2} y={1180} from={at("hook", "gunung")} to={S.nama} color={C.koral} size={68}>Apa yang dia lihat?</Stamp>
    <Pill x={W / 2} y={190} from={S.nama + 0.1} to={B[1]} size={TXT} bg={C.toska}>Penjelajah asal Eropa</Pill>
    <Headline x={W / 2} y={340} from={at("nama", "Namanya")} to={B[1]} size={100} color={C.kunyit}>Jan Carstensz</Headline>
    <Stamp x={W / 2} y={1200} from={at("nama", "berlayar")} to={B[1]} color={C.toska} size={64}>Kapal layar</Stamp>

    <Pill x={W / 2} y={520} from={2.3} to={S.nama} size={TXT} bg={C.krim}>Kisah nyata</Pill>
    <Pill x={W / 2} y={520} from={S.nama + 2.3} to={B[1]} size={TXT} bg={C.krim}>Kapal berlayar jauh</Pill>
    <Pill x={W / 2} y={540} from={S.tahun + 2.6} to={B[2]} size={TXT} bg={C.toska}>Lebih dari 400 tahun lalu</Pill>

    {/* TAHUN */}
    <Pill x={W / 2} y={190} from={S.tahun + 0.1} to={B[2]} size={TXT} bg={C.krim}>Dari atas laut</Pill>
    <Headline x={W / 2} y={360} from={at("tahun", "seribu")} to={B[2]} size={180} color={C.kunyit}>1623</Headline>
    <Stamp x={W / 2} y={1230} from={at("tahun", "putih")} to={B[2]} color={C.kunyit} size={72}>Apa itu?!</Stamp>

    {/* PANAS */}
    <Pill x={W / 2} y={190} from={S.panas + 0.1} to={B[3]} size={TXT} bg={C.koral} fg={C.putih}>4° Lintang Selatan</Pill>
    <Headline x={W / 2} y={340} from={at("panas", "Padahal")} to={B[3]} size={92} color={C.kunyit}>Khatulistiwa</Headline>
    <Stamp x={W / 2} y={1230} from={at("panas", "tempat")} to={B[3]} color={C.koral} size={64}>Mustahil ada salju?</Stamp>

    <Pill x={W / 2} y={540} from={S.panas + 2.4} to={B[3]} size={TXT} bg={C.toska}>Hutan &amp; pantai tropis</Pill>

    {/* TAWA */}
    <Pill x={W / 2} y={160} from={S.tawa + 0.1} to={B[4]} size={TXT} bg={C.krim}>Dianggap bohong</Pill>
    <Headline x={W / 2} y={1250} from={at("tawa", "katanya")} to={B[4]} size={88} color={C.kunyit}>Dikira ngarang!</Headline>

    {/* JAYA + ALPEN */}
    <Pill x={W / 2} y={190} from={S.jaya + 0.1} to={S.alpen} size={TXT} bg={C.toska}>Dulu: Sneebergh</Pill>
    <Headline x={W / 2} y={340} from={at("jaya", "Puncak")} to={S.alpen} size={110} color={C.kunyit}>PUNCAK JAYA</Headline>
    <Pill x={W / 2} y={190} from={S.alpen + 0.05} to={B[5]} size={TXT} bg={C.krim}>{"Alpen: tinggi & bersalju"}</Pill>
    <Stamp x={W / 2} y={1230} from={at("alpen", "Pegunungan")} to={S.tebak - 0.2} color={C.toska} size={64}>Eropa, terkenal!</Stamp>

    <Headline x={W / 2} y={340} from={S.alpen + 1.9} to={B[5]} size={96} color={C.kunyit}>Siapa menang?</Headline>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal - 0.05} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal - 0.05} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1230} from={at("tebak", "apa")} to={S.reveal - 0.05} color={C.kunyit} size={72}>Juara apa ya?</Stamp>

    {/* REVEAL */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[6]} size={TXT} bg={C.toska}>Di antara semua pulau</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "Gunung")} to={B[6]} size={150} color={C.kunyit}>JUARA 1</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "Gunung")} to={B[6]} color={C.kunyit} size={80}>WOW!</Stamp>

    <Pill x={W / 2} y={540} from={S.reveal + 2.2} to={B[6]} size={TXT} bg={C.krim}>Pulau Nugini</Pill>

    {/* TINGGI */}
    <Pill x={W / 2} y={190} from={S.tinggi + 0.1} to={B[7]} size={TXT} bg={C.krim}>Tinggi puncaknya</Pill>
    <Headline x={W / 2} y={340} from={at("tinggi", "empat")} to={B[7]} size={140} color={C.kunyit}>4.884 meter</Headline>
    <Stamp x={W / 2} y={1230} from={at("tinggi", "atas")} to={B[7]} color={C.toska} size={64}>Menang!</Stamp>

    <Pill x={W / 2} y={540} from={S.tinggi + 3.0} to={B[7]} size={TXT} bg={C.krim}>Menang tipis dari Alpen</Pill>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={92}>Kamu tim apa?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.toska}>Tim Dingin</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Tim Panas</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep040: React.FC = () => {
  const icons = [at("hook", "gunung"), S.nama + 0.1, S.tahun + 0.1, at("tahun", "putih"), S.panas + 0.1, S.tawa + 0.1, at("tawa", "mana"), S.jaya + 0.1, S.alpen + 0.1, at("tebak", "Coba"), at("reveal", "Gunung"), S.tinggi + 0.1, at("tinggi", "empat"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Gunung"), at("tinggi", "empat")];
  const zooms = B.slice(0, 8);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep040.wav" voiceLufs={-16.1} words={captions} track={EP040_TRACK} seconds={EP040_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP040_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

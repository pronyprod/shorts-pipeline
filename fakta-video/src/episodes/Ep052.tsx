// Episode 52 (geografi, emergency): Selat Sunda 24 km, lebih sempit dari Selat Dover 33 km; dangkal, dulu daratan.
// Scenes: map zoom to the strait > paper sea (Dover, Inggris/Prancis) > numbers bar Dover 33 km (tebak) > map zoom 24 km (reveal) >
// numbers bar 20 m (dangkal) > before/after cross-section sea vs ice-age land (zaman es, nyambung) > ferry route Merak-Bakauheni >
// paper sea at dusk (question). All pictures drawn by us.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { BeforeAfterScene, Layer, MapZoomScene, NumbersScene, PaperScene, Shot, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, FONT, W } from "../theme";
import captionsJson from "./ep052-captions.json";
import timing from "./ep052-timing.json";
import { KEYS, type SegmentId } from "./ep052-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP052_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP052_TRACK = pickTrack(52, EP052_SECONDS);

const TXT = 54;
const QEND = EP052_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.dover - 0.3, S.lebar - 0.3, S.reveal - 0.3, S.dangkal - 0.3, S.zamanes - 0.3, S.today - 0.3, S.question - 0.3, QEND];

const STRAIT: [number, number] = [105.9, -5.95];
const MERAK: [number, number] = [105.998, -5.93];
const BAKAUHENI: [number, number] = [105.75, -5.87];

// cross-section of the strait: Java on the left, Sumatra on the right, the seabed between. `ice` = no water (ice age).
const StraitView: React.FC<{ ice?: boolean }> = ({ ice }) => {
  const { t } = useShot();
  const sky0 = ice ? "#7FA6D6" : "#FF9A5C";
  const sky1 = ice ? "#EAF2FF" : "#FFD9A0";
  const wave = (k: number, amp: number, yy: number, col: string, op: number) => {
    const ph = t * (0.8 + k * 0.3) + k;
    let d = `M -100 ${yy}`;
    for (let i = 0; i <= 14; i++) d += ` L ${-100 + i * 90} ${yy + Math.sin(ph + i * 0.9) * amp}`;
    d += " L 1200 2000 L -100 2000 Z";
    return <path key={k} d={d} fill={col} opacity={op} />;
  };
  const walkX = 900 - ((t * 60) % 760);
  const tree = (x: number, y: number, s: number, i: number) => (
    <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-8} y={-70} width={16} height={72} fill="#7B5030" stroke={C.tinta} strokeWidth={4} />
      <circle cx={0} cy={-90} r={46} fill="#3E8E5A" stroke={C.tinta} strokeWidth={5} />
      <circle cx={-26} cy={-70} r={30} fill="#4FA66B" stroke={C.tinta} strokeWidth={5} />
      <circle cx={28} cy={-72} r={28} fill="#4FA66B" stroke={C.tinta} strokeWidth={5} />
    </g>
  );
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1100, background: `linear-gradient(180deg, ${sky0} 0%, ${sky1} 100%)` }} />
        <div style={{ position: "absolute", left: 700, top: 400, width: 200, height: 200, borderRadius: 100, background: "radial-gradient(circle, #FFF6C8 0%, rgba(255,230,150,0) 70%)", transform: `translateY(${Math.sin(t) * 6}px)` }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* distant mountains, clouds */}
        <path d="M -50 760 L 90 560 L 200 650 L 330 520 L 470 700 L 620 600 L 760 690 L 900 540 L 1150 720 L 1150 800 L -50 800 Z" fill={ice ? "#9DB5D6" : "#C98A6B"} opacity={0.75} />
        <path d="M -50 760 L 150 640 L 300 720 L 520 610 L 700 730 L 880 630 L 1150 740 L 1150 800 L -50 800 Z" fill={ice ? "#7C97BE" : "#A96A5A"} opacity={0.9} />
        {[0, 1, 2].map((i) => <ellipse key={i} cx={(200 + i * 380 + t * (14 + i * 4)) % 1300 - 100} cy={300 + i * 90} rx={110} ry={34} fill="#FFFFFF" opacity={0.7} stroke={C.tinta} strokeWidth={4} />)}
        {/* seabed / land in the middle, Java and Sumatra cliffs */}
        <path d="M -50 760 L 260 760 Q 330 800 380 1000 Q 540 1080 700 1000 Q 750 800 820 760 L 1150 760 L 1150 2000 L -50 2000 Z" fill={ice ? "#8C7A55" : "#6B5A47"} stroke={C.tinta} strokeWidth={7} />
        <path d="M -50 760 L 260 760 Q 300 770 330 800" fill="none" stroke="#3E8E5A" strokeWidth={22} />
        <path d="M 820 760 L 1150 760 M 770 800 Q 790 770 820 760" fill="none" stroke="#3E8E5A" strokeWidth={22} />
        {ice && <path d="M 340 1000 Q 540 1085 690 1000" fill="none" stroke="#3E8E5A" strokeWidth={26} />}
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 197) % 1080} cy={1120 + ((i * 89) % 760)} r={4 + (i % 3)} fill="rgba(30,20,10,0.35)" />)}
        {tree(120, 760, 1.2, 0)}
        {tree(930, 760, 1.2, 1)}
        {ice && [[420,1040,26],[560,1058,20],[650,1030,18],[360,1020,14]].map(([x,y,rr],k)=><ellipse key={`s${k}`} cx={x} cy={y} rx={rr*1.4} ry={rr} fill="#A8987A" stroke={C.tinta} strokeWidth={4} />)}
        {Array.from({ length: 9 }, (_, i) => <path key={`l${i}`} d={`M -50 ${800 + i * 55} Q 250 ${790 + i * 55 + (i % 2) * 18} 540 ${815 + i * 55} T 1150 ${800 + i * 55}`} fill="none" stroke="rgba(27,16,40,0.18)" strokeWidth={5} />)}
        {ice && [0, 1, 2, 3].map((i) => <path key={`bd${i}`} d={`M ${120 + i * 280 + Math.sin(t * 0.7 + i) * 40} ${380 + i * 25} q 14 -14 28 0 q 14 -14 28 0`} stroke={C.tinta} strokeWidth={5} fill="none" />)}
        {ice && [[300, 790, 0.8], [800, 790, 0.8], [60, 790, 0.7], [1010, 790, 0.7], [430, 985, 0.55], [690, 990, 0.55]].map(([x, y, sc], i) => tree(x, y, sc, 20 + i))}
        {ice && tree(470, 1010, 0.9, 2)}
        {ice && tree(610, 1018, 0.8, 3)}
        {ice && tree(400, 1000, 0.7, 4)}
        {!ice && (
          <>
            {wave(1, 14, 880, "#2A8FB8", 0.82)}
            {wave(2, 12, 960, "#1F7BA8", 0.7)}
            {wave(3, 10, 1120, "#14608C", 0.55)}
            {[0, 1, 2, 3, 4].map((i) => <path key={`r${i}`} d={`M ${200 + i * 170} 880 L ${120 + i * 190 + Math.sin(t + i) * 30} 1500`} stroke="rgba(255,255,255,0.12)" strokeWidth={34} />)}
            {Array.from({ length: 16 }, (_, i) => <circle key={`b${i}`} cx={120 + ((i * 131) % 840)} cy={1700 - ((t * (40 + (i % 4) * 14) + i * 97) % 800)} r={5 + (i % 3) * 3} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={3} />)}
            {[0, 1, 2].map((i) => {
              const fx = ((t * (50 + i * 20) + i * 330) % 1300) - 110;
              return (
                <g key={`f${i}`} transform={`translate(${fx},${1180 + i * 170 + Math.sin(t * 2 + i) * 10})`}>
                  <ellipse cx={0} cy={0} rx={34} ry={17} fill={i % 2 ? C.kunyit : C.koral} stroke={C.tinta} strokeWidth={4} />
                  <path d="M -30 0 L -52 -14 L -52 14 Z" fill={i % 2 ? C.kunyit : C.koral} stroke={C.tinta} strokeWidth={4} />
                  <circle cx={14} cy={-4} r={3} fill={C.tinta} />
                </g>
              );
            })}
            {/* a small ferry on the water */}
            <g transform={`translate(${300 + ((t * 40) % 480)},${868 + Math.sin(t * 2) * 5})`}>
              <path d="M -90 0 L 90 0 L 65 44 L -65 44 Z" fill="#FFF4E0" stroke={C.tinta} strokeWidth={6} />
              <rect x={-40} y={-44} width={70} height={44} fill={C.koral} stroke={C.tinta} strokeWidth={6} />
              <rect x={-20} y={-30} width={22} height={18} fill="#FFF4E0" stroke={C.tinta} strokeWidth={4} />
            </g>
          </>
        )}
        {ice && (
          <g transform={`translate(${walkX},${1004 + Math.abs(Math.sin(t * 6)) * -6})`}>
            <circle cx={0} cy={-84} r={16} fill="#E8B48A" stroke={C.tinta} strokeWidth={5} />
            <path d="M 0 -68 L 0 -22 M 0 -58 L -22 -34 M 0 -58 L 24 -38 M 0 -22 L -16 8 M 0 -22 L 18 8" stroke={C.tinta} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d="M 0 -68 L 0 -22" stroke={C.koral} strokeWidth={5} />
          </g>
        )}
      </svg>
    </>
  );
};

// schematic map of the strait drawn by us: Sumatra top-left, Java bottom-right, the ferry riding the dashed route
const FerryDiagram: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useShot();
  const A = { x: 330, y: 846 }, Bk = { x: 790, y: 1004 };
  const k = Math.min(1, Math.max(0, (t - from) / (to - from)));
  const fx = A.x + (Bk.x - A.x) * (1 - k), fy = A.y + (Bk.y - A.y) * (1 - k) + Math.sin(t * 3) * 4;
  const wave = (yy: number, k2: number) => {
    let d = `M -50 ${yy}`;
    for (let i = 0; i <= 12; i++) d += ` L ${-50 + i * 100} ${yy + Math.sin(t * 0.9 + i * 0.8 + k2) * 9}`;
    return <path key={yy} d={d} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={5} />;
  };
  const tag = (x: number, y: number, text: string) => (
    <foreignObject x={x - 200} y={y - 40} width={400} height={80}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "6px 26px", borderRadius: 999, background: C.krim, border: `5px solid ${C.tinta}`, fontFamily: FONT, fontSize: 48, fontWeight: 800, color: C.tinta, textTransform: "uppercase", whiteSpace: "nowrap" }}>{text}</div>
      </div>
    </foreignObject>
  );
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #1F7BA8 0%, #14608C 55%, #0B3A5E 100%)" }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[600, 680, 760, 840, 920, 1000, 1080, 1160, 1240].map((y, i) => wave(y, i))}
        <path d="M -50 400 L 1150 400 L 1150 640 Q 700 700 520 790 Q 420 850 330 846 Q 150 880 -50 900 Z" fill="#5E9A55" stroke="#FDF8EE" strokeWidth={8} />
        <path d="M 1150 1400 L -50 1400 L -50 1180 Q 400 1170 650 1090 Q 760 1030 790 1004 Q 900 990 1150 940 Z" fill="#4E8A4C" stroke="#FDF8EE" strokeWidth={8} />
        {Array.from({ length: 36 }, (_, i) => <circle key={i} cx={(i * 173) % 1080} cy={i % 2 ? 450 + ((i * 61) % 180) : 1230 + ((i * 53) % 150)} r={6 + (i % 3) * 2} fill="rgba(20,60,30,0.35)" />)}
        <path d={`M ${A.x} ${A.y} L ${Bk.x} ${Bk.y}`} stroke={C.kunyit} strokeWidth={10} strokeDasharray="6 22" strokeLinecap="round" opacity={0.95} />
        <circle cx={A.x} cy={A.y} r={16} fill={C.kunyit} stroke={C.tinta} strokeWidth={5} />
        <circle cx={Bk.x} cy={Bk.y} r={16} fill={C.kunyit} stroke={C.tinta} strokeWidth={5} />
        {tag(A.x, A.y - 70, "Bakauheni")}
        {tag(Bk.x, Bk.y + 70, "Merak")}
        <g transform={`translate(${fx},${fy}) rotate(22)`}>
          <path d="M -80 0 L 80 0 L 58 40 L -58 40 Z" fill="#FFF4E0" stroke={C.tinta} strokeWidth={6} />
          <rect x={-36} y={-40} width={64} height={40} fill={C.koral} stroke={C.tinta} strokeWidth={6} />
          <rect x={-18} y={-27} width={20} height={16} fill="#FFF4E0" stroke={C.tinta} strokeWidth={4} />
        </g>
      </svg>
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={STRAIT} startKm={22000} endKm={420} zoomShare={0.85} pins={[
      { at: [105.45, -5.5], text: "Sumatra", from: at("hook", "Sumatra"), dy: -175 },
      { at: [106.35, -6.4], text: "Jawa", from: at("hook", "Jawa"), dy: -80 },
    ]} />
    <PaperScene from={B[1]} to={B[2]} kind="sea" light={["day", "day"]} ships={2} enter="wipe" move="push" />
    <NumbersScene from={B[2]} to={B[3]} bars={[{ text: "Selat Dover", value: 33, unit: "km", color: C.toska }]} enter="slide" move="drift" bg="linear-gradient(180deg, #4FA3C7 0%, #1B5A82 55%, #0B2438 100%)" />
    <MapZoomScene from={B[3]} to={B[4]} target={STRAIT} startKm={1200} endKm={260} zoomShare={0.8} startAt={[105.5, -5.5]} pins={[
      { at: [105.8, -5.9], text: "Selat Sunda", from: at("reveal", "Cuma"), dy: -100 },
    ]} enter="zoom" move="push" />
    <NumbersScene from={B[4]} to={B[5]} bars={[{ text: "Dasar Selat Sunda", value: 20, unit: "m", color: C.kunyit }]} enter="iris" move="push" bg="linear-gradient(180deg, #4FA3C7 0%, #1B5A82 55%, #0B2438 100%)" />
    <BeforeAfterScene from={B[5]} to={B[6]} at={at("zamanes", "turun")} before={<StraitView />} after={<StraitView ice />} beforeText="Sekarang" afterText="Zaman es" enter="wipe" move="pull" />
    <Shot from={B[6]} to={B[7]} look="route" enter="slide" move="push" amount={0.4} bg="linear-gradient(180deg, #1F7BA8 0%, #0B3A5E 100%)">
      <FerryDiagram from={S.today + 0.5} to={E.today - 0.3} />
    </Shot>
    <PaperScene from={B[7]} to={B[8]} kind="sea" light={["dusk", "night"]} ships={1} enter="rise" move="pull" />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "peta zoom dari angkasa ke selat antara Jawa dan Sumatra, pin Sumatra dan Jawa, selat lebih sempit dari Selat Dover" },
  { line: ["dover"], shows: "laut kertas dengan kapal, selat Dover penyeberangan laut terkenal antara Inggris dan Prancis" },
  { line: ["lebar", "tebak"], shows: "batang selat Dover paling sempit sekitar tiga puluh tiga kilometer, tebak selat kita selebar berapa" },
  { line: ["reveal"], shows: "peta dekat selat Sunda antara Jawa dan Sumatra, cuma dua puluh empat kilometer, lebih pendek" },
  { line: ["dangkal"], shows: "batang dasar laut dangkal, di bagian tertentu cuma dua puluh meter" },
  { line: ["zamanes", "nyambung"], shows: "potongan samping selat: laut dengan feri lalu zaman es permukaan laut turun seratus dua puluh meter, dasar jadi daratan dengan pohon, Jawa dan Sumatra nyambung lewat daratan, orang berjalan" },
  { line: ["today"], shows: "peta rute feri dari Bakauheni di Sumatra ke Merak di Jawa, butuh dua sampai tiga jam" },
  { line: ["question", "tulis"], shows: "laut kertas saat senja dengan kapal, ajakan tulis di komentar kamu pernah nyeberang Selat Sunda" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels show other words than the caption at the same time: hide the pages that would repeat them
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("hook", "Jawa") - 0.05, at("hook", "Sumatra") + 0.9],
  [at("dover", "Inggris") - 0.05, E.dover],
  [at("today", "feri") - 0.05, at("today", "Bakauheni") + 0.9],
  [at("lebar", "tiga") - 0.05, E.lebar],
  [at("reveal", "dua") - 0.05, at("reveal", "kilometer") + 0.6],
  [at("dangkal", "dua") - 0.05, E.dangkal],
  [at("zamanes", "sekitar") - 0.05, E.zamanes],
  [S.question - 0.05, E.question],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "dua"), name: "impact" as const },
  { at: at("hook", "sempit"), name: "whoosh" as const },
  { at: at("zamanes", "turun"), name: "whoosh" as const },
  { at: at("nyambung", "daratan"), name: "hit" as const },
  { at: at("tebak", "Coba"), name: "pop" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={230} from={0.05} to={S.dover} size={104} color={C.kunyit}>Kalah sempit?!</Headline>
    <Stamp x={W / 2} y={1210} from={at("hook", "ternyata")} to={B[1]} color={C.koral} size={72}>Serius?!</Stamp>

    {/* DOVER */}
    <Pill x={W / 2} y={190} from={S.dover + 0.1} to={B[2]} size={TXT} bg={C.krim}>Di Eropa</Pill>
    <Pill x={290} y={1150} from={at("dover", "Inggris")} to={B[2]} size={TXT} bg={C.toska}>Inggris</Pill>
    <Pill x={790} y={1150} from={at("dover", "Inggris") + 0.1} to={B[2]} size={TXT} bg={C.toska}>Prancis</Pill>

    {/* LEBAR + TEBAK */}
    <Pill x={W / 2} y={190} from={S.lebar + 0.1} to={S.tebak} size={TXT} bg={C.krim}>Dover: 33 km</Pill>
    <Stamp x={W / 2} y={1210} from={at("lebar", "paling")} to={at("lebar", "sekitar")} color={C.kunyit} size={64}>Terkenal sempit</Stamp>
    <Pill x={W / 2} y={1200} from={at("lebar", "sekitar")} to={S.tebak} size={TXT} bg={C.krim}>Titik tersempit</Pill>
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={B[3] + 0.6} size={190} color={C.kunyit}>???</Headline>

    {/* REVEAL */}
    <Stamp x={W / 2} y={1230} from={at("reveal", "Cuma")} to={at("reveal", "lebih")} color={C.kunyit} size={80}>WOW!</Stamp>
    <Headline x={W / 2} y={330} from={at("reveal", "dua")} to={B[4]} size={170} color={C.kunyit}>24 km</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "lebih")} to={B[4]} color={C.koral} size={64}>Dover kalah!</Stamp>

    {/* DANGKAL */}
    <Pill x={W / 2} y={190} from={S.dangkal + 0.1} to={B[5]} size={TXT} bg={C.toska}>Selat Sunda</Pill>
    <Headline x={W / 2} y={340} from={at("dangkal", "dangkal")} to={B[5]} size={110} color={C.kunyit}>Cetek banget!</Headline>
    <Pill x={W / 2} y={1150} from={at("dangkal", "dua")} to={B[5]} size={TXT} bg={C.krim}>Titik cetek: 20 meter</Pill>

    {/* ZAMAN ES + NYAMBUNG (the before/after tag sits on the top row) */}
    <Pill x={W / 2} y={1150} from={at("zamanes", "seratus")} to={at("nyambung", "Jadi")} size={TXT} bg={C.krim}>Laut turun 120 meter</Pill>
    <Stamp x={W / 2} y={1230} from={at("nyambung", "nyambung")} to={B[6]} color={C.koral} size={68}>Bisa jalan kaki!</Stamp>

    <Pill x={W / 2} y={1260} from={at("nyambung", "dulu")} to={at("nyambung", "nyambung")} size={TXT} bg={C.toska}>Tanpa air sama sekali</Pill>

    {/* TODAY */}
    <Pill x={W / 2} y={190} from={S.today + 0.1} to={B[7]} size={TXT} bg={C.krim}>Sekarang: lewat laut</Pill>
    <Stamp x={W / 2} y={1230} from={at("today", "butuh")} to={B[7]} color={C.kunyit} size={64}>Feri tiap hari</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={80}>Pernah nyeberang?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Pernah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep052: React.FC = () => {
  const icons = [at("hook", "Sumatra"), S.dover + 0.1, S.lebar + 0.1, at("tebak", "Coba"), at("reveal", "dua"), at("dangkal", "dangkal"), at("zamanes", "seratus"), at("nyambung", "daratan"), S.today + 0.3, S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "dua"), at("nyambung", "daratan")];
  const zooms = B.slice(0, 8);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep052.wav" voiceLufs={-16.4} words={captions} track={EP052_TRACK} seconds={EP052_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP052_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

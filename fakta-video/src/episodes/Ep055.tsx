// Episode 55 (Kenapa/flag-history, bank V27 variant): Hotel Yamato, Surabaya, 19 September 1945: the blue of a Dutch flag
// was torn off and the rest raised as Merah Putih; the hotel is now the Hotel Majapahit.
// Scenes: two flags > map zoom Surabaya > calendar Aug-Sep 1945 > hotel with Dutch flag on the roof > Dutch flag close up >
// the blue strip tears off (tebak, reveal) > hotel facade, sign changes > paper city at dusk. All pictures drawn by us.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { CalendarScene, Grade, Layer, MapZoomScene, PaperScene, Shot, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep055-captions.json";
import timing from "./ep055-timing.json";
import { KEYS, type SegmentId } from "./ep055-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP055_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP055_TRACK = pickTrack(55, EP055_SECONDS);

const TXT = 54;
const QEND = EP055_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.context - 0.3, S.baru - 0.3, S.atap - 0.3, S.tiga - 0.3, S.tebak - 0.3, S.ganti - 0.3, S.question - 0.3, QEND];
const SURABAYA: [number, number] = [112.7508, -7.2575];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const NL = ["#AE1C28", "#FFFFFF", "#21468B"];
const ID = ["#CE1126", "#FFFFFF"];

// ---- a waving flag drawn as vertical slices; `bands` = horizontal colour bands, top to bottom
const Flag: React.FC<{ x: number; y: number; w: number; h: number; bands: string[]; t: number; amp?: number; skipLast?: number }> = ({ x, y, w, h, bands, t, amp = 10, skipLast = 0 }) => {
  const N = 28;
  const sw = w / N;
  const bh = h / bands.length;
  return (
    <g transform={`translate(${x},${y})`}>
      {Array.from({ length: N }, (_, i) => {
        const ph = i * 0.38 - t * 3.2;
        const dy = Math.sin(ph) * amp * (0.2 + i / N);
        const shade = Math.cos(ph) * 0.13;
        return (
          <g key={i} transform={`translate(${i * sw},${dy})`}>
            {bands.map((c, b) => (b >= bands.length - skipLast ? null : <rect key={b} x={0} y={b * bh} width={sw + 1.2} height={bh + 0.5} fill={c} />))}
            <rect x={0} y={0} width={sw + 1.2} height={h - skipLast * bh} fill={shade > 0 ? `rgba(255,255,255,${shade})` : `rgba(0,0,0,${-shade})`} />
          </g>
        );
      })}
      <rect x={0} y={0} width={w} height={h - skipLast * bh} fill="none" stroke="rgba(0,0,0,0)" />
    </g>
  );
};

const Pole: React.FC<{ x: number; top: number; bottom: number }> = ({ x, top, bottom }) => (
  <g>
    <rect x={x - 9} y={top} width={18} height={bottom - top} rx={9} fill="#C9B88A" stroke={C.tinta} strokeWidth={5} />
    <rect x={x - 4} y={top} width={5} height={bottom - top} fill="rgba(255,255,255,0.45)" />
    <circle cx={x} cy={top - 8} r={16} fill={C.kunyit} stroke={C.tinta} strokeWidth={5} />
  </g>
);

// textured sky + far skyline used behind every flag picture
const Sky: React.FC<{ a: string; b: string; skyline?: boolean; sun?: boolean }> = ({ a, b, skyline = true, sun = true }) => (
  <>
    <Layer depth={0.3}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1400, background: `linear-gradient(180deg, ${a} 0%, ${b} 100%)` }} />
      {sun && <div style={{ position: "absolute", left: 640, top: 520, width: 340, height: 340, borderRadius: 170, background: "radial-gradient(circle, rgba(255,246,200,0.95) 0%, rgba(255,220,140,0) 70%)" }} />}
    </Layer>
    <Layer depth={0.6}>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((k) => (
          <ellipse key={k} cx={180 + k * 380} cy={640 + (k % 2) * 90} rx={170} ry={36} fill="rgba(255,255,255,0.22)" />
        ))}
        {skyline && (
          <g fill="rgba(35,25,70,0.55)">
            {Array.from({ length: 16 }, (_, i) => (
              <rect key={i} x={i * 72 - 20} y={1000 - rnd(i) * 160} width={60} height={400} />
            ))}
          </g>
        )}
        <path d="M -50 1100 Q 300 1030 600 1090 T 1150 1070 L 1150 1400 L -50 1400 Z" fill="#3E6B4A" opacity={0.85} />
      </svg>
    </Layer>
  </>
);

// ---- hook: the Dutch flag and the Merah Putih side by side
const FlagDuo: React.FC = () => {
  const { t } = useShot();
  return (
    <>
      <Sky a="#2A2468" b="#FF9A5C" />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={1110} width={W} height={400} fill="#6A5A3C" />
        {Array.from({ length: 50 }, (_, i) => <circle key={i} cx={(i * 211) % W} cy={1130 + ((i * 97) % 300)} r={3 + (i % 3)} fill="rgba(255,230,170,0.25)" />)}
        <Pole x={120} top={640} bottom={1120} />
        <Pole x={600} top={640} bottom={1120} />
        <g style={{ filter: "drop-shadow(10px 14px 0 rgba(0,0,0,0.35))" }}>
          <Flag x={129} y={668} w={420} h={290} bands={NL} t={t} />
          <Flag x={609} y={668} w={420} h={290} bands={ID} t={t} />
        </g>
        <text x={575} y={830} fontSize={90} fontWeight={800} fill={C.kunyit} stroke={C.tinta} strokeWidth={8} paintOrder="stroke" textAnchor="middle" opacity={0}>→</text>
      </svg>
      <Grade tint="rgba(255,176,0,0.10)" />
    </>
  );
};

// ---- the hotel: colonial facade with columns, windows, a tiled roof and a flagpole on top
const Hotel: React.FC<{ x: number; base: number; s: number; flag: "nl" | "id" | "none"; t: number; lit?: boolean; signCol?: string }> = ({ x, base, s, flag, t, lit, signCol }) => (
  <g transform={`translate(${x},${base}) scale(${s})`} strokeLinejoin="round">
    <ellipse cx={0} cy={8} rx={470} ry={28} fill="rgba(10,6,20,0.45)" />
    {/* wings */}
    <rect x={-440} y={-300} width={880} height={300} fill="#F2E8D2" stroke={C.tinta} strokeWidth={6} />
    <rect x={-440} y={-300} width={880} height={26} fill="#D8C9A6" stroke={C.tinta} strokeWidth={5} />
    {[-1, 1].map((d) => (
      <path key={d} d={`M ${d * 470} -300 L ${d * 360} -390 L ${d * 80} -390 L ${d * 80} -300 Z`} fill="#B5503A" stroke={C.tinta} strokeWidth={6} />
    ))}
    {/* centre block */}
    <rect x={-170} y={-420} width={340} height={420} fill="#FBF3DF" stroke={C.tinta} strokeWidth={6} />
    <path d="M -210 -420 L 0 -540 L 210 -420 Z" fill="#B5503A" stroke={C.tinta} strokeWidth={6} />
    <path d="M -150 -432 L 0 -515 L 150 -432" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={6} />
    {/* windows */}
    {[-390, -300, -210, 210, 300, 390].map((wx, i) => (
      <g key={i}>
        {[-240, -120].map((wy) => (
          <rect key={wy} x={wx - 28} y={wy} width={56} height={84} rx={6} fill={lit ? "#FFD36A" : "#5A7C96"} stroke={C.tinta} strokeWidth={5} />
        ))}
      </g>
    ))}
    {[-100, 0, 100].map((wx) => (
      <rect key={wx} x={wx - 26} y={-380} width={52} height={80} rx={6} fill={lit ? "#FFD36A" : "#5A7C96"} stroke={C.tinta} strokeWidth={5} />
    ))}
    {/* columns + entrance */}
    {[-130, -65, 65, 130].map((cx) => <rect key={cx} x={cx - 12} y={-250} width={24} height={250} fill="#FFFDF4" stroke={C.tinta} strokeWidth={5} />)}
    <rect x={-45} y={-210} width={90} height={210} rx={8} fill={lit ? "#FFB84A" : "#6B4A2B"} stroke={C.tinta} strokeWidth={5} />
    <rect x={-150} y={-262} width={300} height={26} fill={signCol ?? "#E8D9B0"} stroke={C.tinta} strokeWidth={6} />
    <rect x={-190} y={-12} width={380} height={16} fill="#B9A988" stroke={C.tinta} strokeWidth={5} />
    {/* flagpole on the roof */}
    <Pole x={0} top={-760} bottom={-538} />
    {flag !== "none" && <Flag x={9} y={-745} w={190} h={128} bands={flag === "nl" ? NL : ID} t={t} amp={6} />}
  </g>
);

const HotelScene: React.FC<{ flag: "nl" | "id"; dusk?: boolean; close?: boolean; signAt?: number }> = ({ flag, dusk, close, signAt }) => {
  const { t } = useShot();
  const sign = signAt !== undefined && t > signAt ? C.kunyit : "#E8D9B0";
  return (
    <>
      <Sky a={dusk ? "#3A2F7A" : "#4FA3D8"} b={dusk ? "#FF9A5C" : "#FFE2B0"} skyline={!close} sun={!dusk} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={-50} y={1110} width={W + 100} height={420} fill={dusk ? "#5A4636" : "#8A7658"} />
        <path d="M -50 1125 L 1130 1125" stroke="rgba(255,255,255,0.45)" strokeWidth={5} strokeDasharray="40 30" />
        {Array.from({ length: 50 }, (_, i) => <circle key={i} cx={(i * 197) % W} cy={1140 + ((i * 83) % 290)} r={3 + (i % 3)} fill="rgba(60,40,20,0.3)" />)}
        {[-1, 1].map((d) => (
          <g key={d} transform={`translate(${540 + d * (close ? 520 : 470)},1110)`}>
            <rect x={-8} y={-190} width={16} height={190} fill="#5A3A22" stroke={C.tinta} strokeWidth={4} />
            <circle cx={0} cy={-210} r={70} fill="#2F7A44" stroke={C.tinta} strokeWidth={5} />
            <circle cx={-26} cy={-180} r={46} fill="#3E9456" />
          </g>
        ))}
        <Hotel x={540} base={1115} s={close ? 1.18 : 0.98} flag={flag} t={t} lit={dusk} signCol={sign} />
      </svg>
      <Grade tint={dusk ? "rgba(255,120,90,0.10)" : "rgba(255,176,0,0.08)"} />
    </>
  );
};

// ---- close up of the Dutch flag: the three bands light up one by one
const FlagClose: React.FC = () => {
  const { t } = useShot();
  const k = (a: number) => Math.min(1, Math.max(0, (t - a) / 0.4));
  const marks = [at("tiga", "merah"), at("tiga", "putih"), at("tiga", "biru")];
  return (
    <>
      <Sky a="#1C2A66" b="#6C8CD0" skyline={false} sun={false} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={-50} y={1130} width={W + 100} height={380} fill="#2D3A5C" />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 223) % W} cy={1150 + ((i * 79) % 300)} r={3 + (i % 3)} fill="rgba(255,255,255,0.12)" />)}
        <Pole x={110} top={640} bottom={1130} />
        <g style={{ filter: "drop-shadow(12px 16px 0 rgba(0,0,0,0.35))" }}>
          <Flag x={119} y={700} w={860} h={360} bands={NL} t={t} amp={14} />
        </g>
        {marks.map((m, i) => {
          const a = k(m) * (1 - k(m + 1.0) * 0.6);
          return <rect key={i} x={119} y={700 + i * 120} width={860} height={120} fill="none" stroke={C.kunyit} strokeWidth={10} opacity={a} />;
        })}
      </svg>
      <Grade tint="rgba(60,100,200,0.10)" />
    </>
  );
};

// ---- the tear: the blue band rips off and falls; what stays is red over white
const TearScene: React.FC<{ tearAt: number }> = ({ tearAt }) => {
  const { t } = useShot();
  const k = Math.min(1, Math.max(0, (t - tearAt) / 1.1));
  const fall = k * k;
  const bw = 860;
  const bh = 120;
  return (
    <>
      <Sky a="#0E5A78" b="#A8E6D6" />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={-50} y={1130} width={W + 100} height={380} fill="#2F5A58" />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 223) % W} cy={1150 + ((i * 79) % 300)} r={3 + (i % 3)} fill="rgba(255,230,170,0.2)" />)}
        <Pole x={110} top={640} bottom={1130} />
        <g style={{ filter: "drop-shadow(12px 16px 0 rgba(0,0,0,0.35))" }}>
          <Flag x={119} y={700} w={bw} h={360} bands={NL} t={t} amp={14} skipLast={k > 0 ? 1 : 0} />
        </g>
        {k > 0 && (
          <path d={`M 119 ${700 + 240} ${Array.from({ length: 15 }, (_, i) => `L ${119 + (i + 1) * (bw / 15)} ${700 + 240 + (i % 2 ? 12 : -6)}`).join(" ")}`} fill="none" stroke="#F4EEDC" strokeWidth={5} />
        )}
        {k > 0 && (
          <g transform={`translate(${119 + k * 300},${940 + 0 + fall * 420}) rotate(${k * 38})`} opacity={1 - Math.max(0, k - 0.7) / 0.3}>
            <Flag x={0} y={0} w={bw} h={bh} bands={[NL[2]]} t={t} amp={8} />
          </g>
        )}
        {k > 0 && k < 1 && Array.from({ length: 10 }, (_, i) => (
          <circle key={i} cx={200 + rnd(i) * 760} cy={940 + rnd(i + 5) * 40} r={4 + rnd(i + 2) * 6} fill="#F4EEDC" opacity={1 - k} />
        ))}
      </svg>
      <Grade tint="rgba(60,200,200,0.06)" />
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <Shot from={B[0]} to={B[1]} look="split" first enter="zoom" move="push" amount={0.5} bg="linear-gradient(180deg, #2A2468 0%, #FF9A5C 100%)">
      <FlagDuo />
    </Shot>
    <MapZoomScene from={B[1]} to={B[2]} target={SURABAYA} startKm={22000} endKm={420} zoomShare={0.85} pins={[{ at: SURABAYA, text: "Jawa Timur", from: at("context", "Surabaya"), dy: -110 }]} />
    <CalendarScene from={B[2]} to={B[3]} start={[8, 1945]} end={[9, 1945]} flip={[at("baru", "lewat"), at("baru", "sebulan") + 0.4]} />
    <Shot from={B[3]} to={B[4]} look="relief" enter="rise" move="push" amount={0.5} bg="linear-gradient(180deg, #4FA3D8 0%, #FFE2B0 100%)">
      <HotelScene flag="nl" />
    </Shot>
    <Shot from={B[4]} to={B[5]} look="numbers" enter="iris" move="pull" amount={0.5} bg="linear-gradient(180deg, #1C2A66 0%, #6C8CD0 100%)">
      <FlagClose />
    </Shot>
    <Shot from={B[5]} to={B[6]} look="beforeAfter" enter="wipe" move="push" amount={0.5} bg="linear-gradient(180deg, #0E5A78 0%, #A8E6D6 100%)" cuts={[at("reveal", "Mereka") - 0.6, at("reveal", "Mereka")]}>
      <TearScene tearAt={at("reveal", "sobek")} />
    </Shot>
    <Shot from={B[6]} to={B[7]} look="relief" enter="slide" move="pull" amount={0.5} bg="linear-gradient(180deg, #3A2F7A 0%, #FF9A5C 100%)" cuts={[at("today", "Sekarang")]}>
      <HotelScene flag="id" dusk close signAt={at("today", "Sekarang")} />
    </Shot>
    <PaperScene from={B[7]} to={B[8]} kind="city" light={["dusk", "night"]} enter="fade" move="drift" />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "dua bendera berkibar berdampingan: bendera Belanda tiga warna dan bendera Merah Putih" },
  { line: ["context"], shows: "peta zoom ke Surabaya di Jawa Timur, hotel di Surabaya bulan September" },
  { line: ["baru"], shows: "kalender membalik dari Agustus ke September tahun seribu sembilan ratus empat puluh lima, Indonesia baru sebulan merdeka" },
  { line: ["atap"], shows: "hotel kolonial di atasnya bendera Belanda masih berkibar di atap hotel itu" },
  { line: ["tiga"], shows: "bendera Belanda dari dekat, tiga warna merah, putih dan biru menyala satu per satu" },
  { line: ["tebak", "reveal"], shows: "bendera Belanda, tebak apa yang dilakukan para pemuda, mereka sobek warna biru, tinggal Merah Putih" },
  { line: ["ganti", "today"], shows: "hotelnya dengan papan nama yang berganti, diganti nama jadi Hotel Merdeka, sekarang Hotel Majapahit" },
  { line: ["question", "tulis"], shows: "kota Surabaya kertas saat senja, ajakan tulis di komentar apakah pernah ke Surabaya" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels show other words than the caption at the same time: hide the pages that would repeat them
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("context", "Surabaya") - 0.05, at("context", "Surabaya") + 0.8],
  [S.tiga - 0.05, E.tiga],
  [S.ganti - 0.05, E.ganti],
  [S.today - 0.05, E.today],
  [S.question - 0.05, E.question],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "sobek"), name: "impact" as const },
  { at: at("atap", "berkibar"), name: "hit" as const },
  { at: at("tiga", "biru"), name: "pop" as const },
  { at: at("today", "Sekarang"), name: "whoosh" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={260} from={0.05} to={S.context} size={100} color={C.kunyit}>Dua bendera</Headline>
    <Pill x={290} y={1150} from={0.4} to={at("hook", "dibuat")} size={TXT} bg={C.krim}>Tiga warna</Pill>
    <Pill x={790} y={1150} from={0.4} to={at("hook", "dibuat")} size={TXT} bg={C.koral} fg={C.putih}>Dua warna</Pill>
    <Stamp x={W / 2} y={1215} from={at("hook", "dibuat")} to={B[1]} color={C.koral} size={72}>Serius?!</Stamp>

    {/* CONTEXT */}
    <Pill x={W / 2} y={190} from={S.context + 0.1} to={at("context", "bulan")} size={TXT} bg={C.krim}>Hotel lama</Pill>
    <Pill x={W / 2} y={190} from={at("context", "bulan")} to={B[2]} size={TXT} bg={C.kunyit}>Awal kemerdekaan</Pill>
    <Pill x={W / 2} y={1150} from={at("context", "hotel")} to={at("context", "tahun")} size={TXT} bg={C.toska}>Kota pelabuhan</Pill>
    <Pill x={W / 2} y={1150} from={at("context", "tahun")} to={B[2]} size={TXT} bg={C.krim}>Tahun bersejarah</Pill>

    {/* BARU */}
    <Headline x={W / 2} y={330} from={S.baru + 0.1} to={B[3]} size={92} color={C.kunyit}>Merdeka 17 Agustus</Headline>
    <Stamp x={W / 2} y={1255} from={at("baru", "lewat")} to={B[3]} color={C.koral} size={68}>Masih baru!</Stamp>

    {/* ATAP */}
    <Pill x={W / 2} y={190} from={S.atap + 0.1} to={B[4]} size={TXT} bg={C.kunyit}>19 September 1945</Pill>
    <Pill x={W / 2} y={1150} from={at("atap", "hotel")} to={at("atap", "berkibar")} size={TXT} bg={C.krim}>Puncak atap</Pill>
    <Stamp x={W / 2} y={1200} from={at("atap", "berkibar")} to={B[4]} color={C.koral} size={72}>Tegang!</Stamp>

    {/* TIGA */}
    <Headline x={W / 2} y={360} from={S.tiga + 0.1} to={B[5]} size={72} color={C.kunyit}>Belanda: merah putih biru</Headline>
    <Pill x={W / 2} y={1150} from={at("tiga", "merah")} to={at("tiga", "putih")} size={TXT} bg={C.krim}>Satu: merah</Pill>
    <Pill x={W / 2} y={1150} from={at("tiga", "putih")} to={at("tiga", "biru")} size={TXT} bg={C.krim}>Dua: putih</Pill>
    <Stamp x={W / 2} y={1200} from={at("tiga", "biru")} to={B[5]} color={C.kunyit} size={68}>Ingat biru!</Stamp>
    <Pill x={W / 2} y={190} from={at("tiga", "punya")} to={B[5]} size={TXT} bg={C.toska}>Bendera Belanda</Pill>

    {/* TEBAK + REVEAL */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1150} from={at("tebak", "dilakukan")} to={at("tebak", "para")} size={TXT} bg={C.krim}>Anak muda</Pill>
    <Stamp x={W / 2} y={1230} from={at("tebak", "para")} to={S.reveal} color={C.kunyit} size={64}>Ayo jawab!</Stamp>
    <Pill x={W / 2} y={190} from={S.reveal} to={B[6]} size={TXT} bg={C.krim}>Hotel Yamato, 1945</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "sobek") + 0.4} to={B[6]} size={120} color={C.kunyit}>Bendera baru!</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "sobek")} to={at("reveal", "jadi")} color={C.kunyit} size={84}>WOW!</Stamp>
    <Pill x={W / 2} y={1150} from={at("reveal", "jadi")} to={B[6]} size={TXT} bg={C.krim}>Tersisa dua warna</Pill>

    {/* GANTI + TODAY */}
    <Pill x={W / 2} y={190} from={S.ganti + 0.1} to={at("today", "Sekarang")} size={TXT} bg={C.krim}>Hotel Merdeka</Pill>
    <Pill x={W / 2} y={190} from={at("today", "Sekarang")} to={B[7]} size={TXT} bg={C.kunyit}>Hotel Majapahit</Pill>
    <Pill x={W / 2} y={1150} from={at("ganti", "diganti")} to={at("ganti", "Merdeka")} size={TXT} bg={C.toska}>Nama baru</Pill>
    <Stamp x={W / 2} y={1210} from={at("ganti", "Merdeka")} to={at("today", "Sekarang")} color={C.koral} size={68}>Merdeka!</Stamp>
    <Stamp x={W / 2} y={1210} from={at("today", "namanya")} to={B[7]} color={C.koral} size={68}>Sampai kini</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={84}>Pernah ke sana?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Pernah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep055: React.FC = () => {
  const icons = [at("hook", "dibuat"), S.context + 0.1, at("baru", "lewat"), at("atap", "berkibar"), at("tiga", "biru"), at("reveal", "sobek"), at("ganti", "diganti"), at("today", "Sekarang"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "sobek"), at("atap", "berkibar")];
  const zooms = B.slice(0, 8);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep055.wav" voiceLufs={-16.4} words={captions} track={EP055_TRACK} seconds={EP055_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP055_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

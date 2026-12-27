// Episode 56 (mitos, bank M5): kamar 308 Hotel Samudra Beach dikhususkan buat Nyi Roro Kidul; Sukarno ikut memilih lokasinya.
// Scenes: map zoom Pelabuhan Ratu > paper harbour (hotel) > paper sea at night (legend) > green room 308 > grid of hotel
// doors (all full, one green) > coast with a pin dropping (reveal) > painting in a gold frame > paper harbour at dusk.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { Grade, Layer, MapZoomScene, PaperScene, Shot, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep056-captions.json";
import timing from "./ep056-timing.json";
import { KEYS, type SegmentId } from "./ep056-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP056_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP056_TRACK = pickTrack(56, EP056_SECONDS);

const TXT = 54;
const QEND = EP056_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.context - 0.3, S.legenda - 0.3, S.kamar - 0.3, S.biasa - 0.3, S.tebak - 0.3, S.lukisan - 0.3, S.today - 0.3, QEND];
const RATU: [number, number] = [106.5436, -7.0];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- the green room 308: wall, bed, lamp, door plate, curtains (all green)
const RoomScene: React.FC = () => {
  const { t } = useShot();
  const glow = 0.5 + 0.5 * Math.sin(t * 2.2);
  return (
    <>
      <Layer depth={0.4}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0F4A3A 0%, #1E8B67 70%, #0B3A2E 100%)" }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
        {/* wall with stripes */}
        <rect x={60} y={560} width={W - 120} height={600} fill="#2FA37A" stroke="#FDF8EE" strokeWidth={6} />
        {Array.from({ length: 11 }, (_, i) => <rect key={i} x={60 + i * 96} y={560} width={48} height={600} fill="rgba(0,60,40,0.18)" />)}
        {/* curtains */}
        <path d="M 60 560 L 300 560 L 270 900 Q 190 960 100 900 L 60 900 Z" fill="#157A57" stroke={C.tinta} strokeWidth={6} />
        <path d="M 1020 560 L 780 560 L 810 900 Q 890 960 980 900 L 1020 900 Z" fill="#157A57" stroke={C.tinta} strokeWidth={6} />
        {/* window light */}
        <rect x={380} y={620} width={320} height={260} rx={14} fill="#BFF0E0" stroke={C.tinta} strokeWidth={6} />
        <path d="M 380 750 L 700 750 M 540 620 L 540 880" stroke={C.tinta} strokeWidth={6} />
        {/* bed */}
        <rect x={150} y={940} width={780} height={150} rx={22} fill="#0E5E44" stroke={C.tinta} strokeWidth={6} />
        <rect x={190} y={880} width={700} height={100} rx={26} fill="#7ED8B2" stroke={C.tinta} strokeWidth={6} />
        <rect x={210} y={890} width={200} height={70} rx={24} fill="#E8FFF4" stroke={C.tinta} strokeWidth={5} />
        <rect x={670} y={890} width={200} height={70} rx={24} fill="#E8FFF4" stroke={C.tinta} strokeWidth={5} />
        <rect x={150} y={1090} width={40} height={60} fill={C.tinta} />
        <rect x={890} y={1090} width={40} height={60} fill={C.tinta} />
        {/* lamp */}
        <ellipse cx={540} cy={1155} rx={420} ry={34} fill="rgba(5,30,20,0.5)" />
        <circle cx={940} cy={760} r={60 + glow * 14} fill="rgba(255,240,170,0.35)" />
        <path d="M 910 780 L 970 780 L 955 720 L 925 720 Z" fill={C.kunyit} stroke={C.tinta} strokeWidth={5} />
        <rect x={935} y={780} width={10} height={80} fill={C.tinta} />
        {/* door plate */}
        <rect x={380} y={1190} width={320} height={150} rx={20} fill={C.kunyit} stroke={C.tinta} strokeWidth={8} />
        <text x={540} y={1300} textAnchor="middle" fontSize={110} fontWeight={800} fill={C.tinta} fontFamily="Plus Jakarta Sans, sans-serif">308</text>
      </svg>
      <Grade tint="rgba(60,255,160,0.10)" />
    </>
  );
};

// ---- a floor of hotel doors: every room taken (gold), and one green one that stays empty
const DoorGrid: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const cols = 6;
  const rows = 5;
  const x0 = 110;
  const dx = (W - 2 * x0) / (cols - 1);
  return (
    <>
      <Layer depth={0.4}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2B2060 0%, #6A3F8C 70%, #2B2060 100%)" }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
        <rect x={40} y={560} width={W - 80} height={640} rx={30} fill="#3A2A5E" stroke="#FDF8EE" strokeWidth={6} />
        {Array.from({ length: rows * cols }, (_, i) => {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const x = x0 + c * dx;
          const y = 620 + r * 116;
          const special = i === 14;
          const a = Math.min(1, Math.max(0, (t - from - (r * cols + c) * 0.025) / 0.3));
          return (
            <g key={i} opacity={a} transform={`translate(${x},${y + (1 - a) * -40})`}>
              <rect x={-52} y={0} width={104} height={96} rx={10} fill={special ? "#2FA37A" : "#FFB000"} stroke={C.tinta} strokeWidth={5} />
              <rect x={-36} y={12} width={72} height={72} rx={6} fill={special ? "#157A57" : "#E09300"} />
              <circle cx={24} cy={52} r={6} fill={C.tinta} />
              {!special && <path d="M -22 40 L -4 60 L 24 26" stroke="#FFF4E0" strokeWidth={9} fill="none" strokeLinecap="round" />}
            </g>
          );
        })}
      </svg>
      <Grade tint="rgba(255,176,0,0.08)" />
    </>
  );
};

// ---- the south coast with a pin dropping onto the spot of the hotel
const CoastPin: React.FC<{ drop: number }> = ({ drop }) => {
  const { t } = useShot();
  const k = Math.min(1, Math.max(0, (t - drop) / 0.5));
  const bounce = k < 1 ? -(1 - k) * 700 : -Math.abs(Math.sin((t - drop - 0.5) * 5)) * 14 * Math.exp(-(t - drop - 0.5) * 2);
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1300, background: "linear-gradient(180deg, #46508F 0%, #FF9A5C 70%, #FFD9A0 100%)" }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
        <path d="M -50 880 Q 300 840 600 880 T 1150 860 L 1150 1180 L -50 1180 Z" fill="#1E7FA3" stroke="#FDF8EE" strokeWidth={6} />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${40 + i * 125} ${930 + (i % 3) * 50} q 30 -20 60 0 t 60 0`} stroke="rgba(255,255,255,0.55)" strokeWidth={5} fill="none" />)}
        <path d="M -50 1040 Q 300 1000 700 1060 T 1150 1030 L 1150 1300 L -50 1300 Z" fill="#E7C68A" stroke="#FDF8EE" strokeWidth={6} />
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 97) % 1080} cy={1080 + ((i * 53) % 200)} r={3 + (i % 3)} fill="rgba(120,80,40,0.35)" />)}
        {/* palms */}
        {[130, 930].map((x, i) => (
          <g key={x} transform={`translate(${x},1060)`}>
            <path d="M 0 0 Q 14 -90 0 -180" stroke="#6B4A2A" strokeWidth={16} fill="none" strokeLinecap="round" />
            {[-70, -30, 20, 70].map((a, j) => <path key={j} d={`M 0 -180 q ${a} -60 ${a * 1.7} ${20 + j * 4}`} stroke="#2F6B3C" strokeWidth={14} fill="none" strokeLinecap="round" />)}
            {i === 99 && null}
          </g>
        ))}
        {/* hotel block */}
        <g transform="translate(540,1070)">
          <rect x={-170} y={-210} width={340} height={210} fill="#FFF4E0" stroke={C.tinta} strokeWidth={6} />
          {Array.from({ length: 3 }, (_, r) => Array.from({ length: 5 }, (_, c) => <rect key={`${r}${c}`} x={-146 + c * 60} y={-190 + r * 58} width={36} height={34} fill={r === 2 && c === 2 ? "#2FA37A" : "#7FB8D8"} stroke={C.tinta} strokeWidth={3} />))}
          <rect x={-190} y={-224} width={380} height={26} fill="#C0392B" stroke={C.tinta} strokeWidth={6} />
        </g>
        {/* the pin */}
        <g opacity={t >= drop - 0.02 ? 1 : 0} transform={`translate(540,${760 + bounce})`}>
          <ellipse cx={0} cy={140 - bounce * 0} rx={26} ry={8} fill="rgba(10,6,20,0.4)" transform={`translate(0,${-bounce})`} />
          <path d="M 0 130 C -70 50 -70 -30 0 -50 C 70 -30 70 50 0 130 Z" fill={C.koral} stroke={C.tinta} strokeWidth={7} />
          <circle cx={0} cy={22} r={26} fill={C.krim} stroke={C.tinta} strokeWidth={5} />
        </g>
      </svg>
      <Grade tint="rgba(255,176,0,0.10)" />
    </>
  );
};

// ---- a painting in a gold frame, a queen in green with waves; sparkles
const Painting: React.FC = () => {
  const { t } = useShot();
  const sw = Math.sin(t * 1.4);
  return (
    <>
      <Layer depth={0.4}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #3A1F4F 0%, #7B3F6B 70%, #2B1830 100%)" }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
        <ellipse cx={540} cy={1230} rx={320} ry={24} fill="rgba(10,6,20,0.45)" />
        <rect x={200} y={560} width={680} height={650} rx={14} fill="#E3A21A" stroke={C.tinta} strokeWidth={8} />
        <rect x={240} y={600} width={600} height={570} fill="#0E3C5A" stroke={C.tinta} strokeWidth={6} />
        {/* sea + moon */}
        <circle cx={700} cy={700} r={46} fill="#FFF6C8" />
        <path d="M 240 1000 Q 340 960 440 1000 T 640 1000 T 840 1000 L 840 1170 L 240 1170 Z" fill="#1E7FA3" />
        <path d="M 240 1070 Q 340 1030 440 1070 T 640 1070 T 840 1070 L 840 1170 L 240 1170 Z" fill="#17658A" />
        {/* the queen */}
        <g transform={`translate(540,${960 + sw * 6})`}>
          <path d="M -90 120 Q -110 -10 -50 -70 L 50 -70 Q 110 -10 90 120 Z" fill="#2FA37A" stroke={C.tinta} strokeWidth={6} />
          <circle cx={0} cy={-110} r={42} fill="#E8B58C" stroke={C.tinta} strokeWidth={5} />
          <path d="M -48 -130 Q 0 -190 48 -130 L 40 -110 Q 0 -150 -40 -110 Z" fill="#157A57" stroke={C.tinta} strokeWidth={5} />
          <path d="M -34 -178 L -18 -150 L 0 -186 L 18 -150 L 34 -178 L 40 -140 L -40 -140 Z" fill={C.kunyit} stroke={C.tinta} strokeWidth={5} />
        </g>
        {Array.from({ length: 8 }, (_, i) => {
          const a = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.9);
          return <path key={i} d={`M ${300 + rnd(i) * 480} ${640 + rnd(i + 5) * 300} l 8 18 l 18 8 l -18 8 l -8 18 l -8 -18 l -18 -8 l 18 -8 z`} fill="#FFF6C8" opacity={a} />;
        })}
      </svg>
      <Grade tint="rgba(255,150,220,0.08)" />
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={RATU} startKm={22000} endKm={300} zoomShare={0.85} pins={[{ at: RATU, text: "Jawa Barat", from: 5.0, dy: -110 }]} />
    <PaperScene from={B[1]} to={B[2]} kind="harbour" light={["day", "day"]} enter="wipe" move="push" />
    <PaperScene from={B[2]} to={B[3]} kind="sea" light={["dusk", "night"]} enter="zoom" move="pull" ships={1} />
    <Shot from={B[3]} to={B[4]} look="relief" enter="rise" move="push" amount={0.5} bg="linear-gradient(180deg, #0F4A3A 0%, #1E8B67 100%)" cuts={[at("kamar", "dihias")]}>
      <RoomScene />
    </Shot>
    <Shot from={B[4]} to={B[5]} look="numbers" enter="iris" move="push" amount={0.5} bg="linear-gradient(180deg, #2B2060 0%, #6A3F8C 100%)">
      <DoorGrid from={B[4]} />
    </Shot>
    <Shot from={B[5]} to={B[6]} look="title" enter="wipe" move="pull" amount={0.5} bg="linear-gradient(180deg, #46508F 0%, #FFD9A0 100%)" cuts={[at("reveal", "Presiden")]}>
      <CoastPin drop={at("reveal", "Presiden")} />
    </Shot>
    <Shot from={B[6]} to={B[7]} look="face" enter="fade" move="drift" amount={0.5} bg="linear-gradient(180deg, #3A1F4F 0%, #2B1830 100%)">
      <Painting />
    </Shot>
    <PaperScene from={B[7]} to={B[8]} kind="harbour" light={["dusk", "night"]} enter="rise" move="drift" ships={1} />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "peta zoom ke Pelabuhan Ratu di Jawa Barat, hotel dengan satu kamar khusus buat Nyi Roro Kidul" },
  { line: ["context"], shows: "pelabuhan kertas siang hari dengan Hotel Samudra Beach di Pelabuhan Ratu" },
  { line: ["legenda"], shows: "laut selatan Jawa di senja menjadi malam, sang ratu konon menguasai laut dan suka warna hijau" },
  { line: ["kamar"], shows: "kamar nomor tiga ratus delapan dihias serba hijau, ranjang hijau dan pelat pintu 308" },
  { line: ["biasa"], shows: "deretan pintu kamar hotel yang semuanya laku disewa, satu pintu hijau tetap kosong" },
  { line: ["tebak", "reveal"], shows: "pantai selatan dengan hotel, pin jatuh di lokasi hotel, Presiden Sukarno ikut memilih lokasinya" },
  { line: ["lukisan"], shows: "lukisan sang ratu berbingkai emas karya Basuki Abdullah di kamar" },
  { line: ["today", "question", "tulis"], shows: "pelabuhan kertas saat senja, pengunjung pantai selatan jangan pakai baju hijau, berani nginap, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels show other words than the caption at the same time: hide the pages that would repeat them
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [S.kamar - 0.05, at("kamar", "delapan") + 0.6],
  [S.lukisan - 0.05, at("lukisan", "karya") - 0.05],
  [at("reveal", "Presiden") - 0.05, E.reveal],
  [S.question - 0.05, E.question],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Presiden"), name: "impact" as const },
  { at: at("kamar", "dihias"), name: "hit" as const },
  { at: at("legenda", "hijau"), name: "whoosh" as const },
  { at: at("today", "jangan"), name: "pop" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={260} from={0.05} to={S.context} size={100} color={C.kunyit}>Kamar untuk sang ratu</Headline>
    <Stamp x={W / 2} y={1180} from={at("hook", "khusus")} to={B[1]} color={C.koral} size={72}>Serius?!</Stamp>
    <Pill x={W / 2} y={1150} from={at("hook", "hotel")} to={at("hook", "khusus")} size={TXT} bg={C.krim}>Hotel di pantai</Pill>

    {/* CONTEXT */}
    <Pill x={W / 2} y={190} from={S.context + 0.1} to={B[2]} size={TXT} bg={C.krim}>Samudra Beach</Pill>
    <Pill x={W / 2} y={1150} from={at("context", "Jawa")} to={B[2]} size={TXT} bg={C.toska}>Pantai selatan</Pill>

    {/* LEGENDA */}
    <Pill x={W / 2} y={190} from={S.legenda + 0.1} to={B[3]} size={TXT} bg={C.kunyit}>Menurut legenda</Pill>
    <Stamp x={W / 2} y={1200} from={at("legenda", "hijau")} to={B[3]} color={C.koral} size={72}>Konon!</Stamp>
    <Pill x={W / 2} y={1150} from={at("legenda", "menguasai")} to={at("legenda", "hijau")} size={TXT} bg={C.toska}>Ratu laut selatan</Pill>

    {/* KAMAR */}
    <Headline x={W / 2} y={380} from={at("kamar", "tiga")} to={B[4]} size={170} color={C.kunyit}>308</Headline>
    <Pill x={W / 2} y={190} from={S.kamar + 0.1} to={B[4]} size={TXT} bg={C.krim}>Kamar khusus</Pill>
    <Stamp x={W / 2} y={1130} from={at("kamar", "khusus")} to={B[4]} color={C.koral} size={68}>Serba hijau</Stamp>

    {/* BIASA (the contrast) */}
    <Pill x={W / 2} y={190} from={S.biasa + 0.1} to={B[5]} size={TXT} bg={C.toska}>Semua kamar harus laku</Pill>
    <Stamp x={W / 2} y={1200} from={at("biasa", "pasti")} to={B[5]} color={C.kunyit} size={64}>Yang ini kosong</Stamp>

    {/* TEBAK + REVEAL */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1250} from={at("tebak", "siapa")} to={S.reveal} color={C.kunyit} size={64}>Ayo jawab!</Stamp>
    <Headline x={W / 2} y={360} from={at("reveal", "Presiden")} to={B[6]} size={110} color={C.kunyit}>SUKARNO</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "sendiri")} to={B[6]} color={C.kunyit} size={84}>WOW!</Stamp>

    {/* LUKISAN */}
    <Pill x={W / 2} y={190} from={S.lukisan + 0.1} to={B[7]} size={TXT} bg={C.krim}>Lukisan sang ratu</Pill>
    <Stamp x={W / 2} y={1230} from={at("lukisan", "karya")} to={B[7]} color={C.koral} size={64}>Pelukis ternama</Stamp>

    {/* TODAY */}
    <Pill x={W / 2} y={190} from={S.today + 0.1} to={S.question} size={TXT} bg={C.toska}>Pantangan pantai</Pill>
    <Stamp x={W / 2} y={1200} from={at("today", "jangan")} to={S.question} color={C.koral} size={72}>No hijau!</Stamp>

    {/* extra beats in the long gaps */}
    <Pill x={W / 2} y={330} from={S.context + 1.7} to={B[2]} size={TXT} bg={C.kunyit}>Hotel tepi laut</Pill>
    <Pill x={W / 2} y={330} from={S.legenda + 2.7} to={B[3]} size={TXT} bg={C.toska}>Cerita rakyat</Pill>
    <Pill x={W / 2} y={330} from={S.biasa + 2.0} to={B[5]} size={TXT} bg={C.krim}>Penuh = untung</Pill>
    <Pill x={W / 2} y={1130} from={S.tebak + 2.2} to={S.reveal} size={TXT} bg={C.krim}>Tokoh terkenal</Pill>
    <Pill x={W / 2} y={330} from={S.today + 1.9} to={S.question} size={TXT} bg={C.krim}>Kepercayaan lokal</Pill>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={84}>Berani atau tidak?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Berani</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Takut</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep056: React.FC = () => {
  const icons = [at("hook", "hotel"), S.context + 0.1, at("legenda", "menguasai"), at("kamar", "tiga"), at("biasa", "pasti"), at("tebak", "Coba"), at("reveal", "Presiden"), at("lukisan", "karya"), at("today", "jangan"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Presiden"), at("kamar", "dihias")];
  const zooms = B.slice(0, 8);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep056.wav" voiceLufs={-16.3} words={captions} track={EP056_TRACK} seconds={EP056_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP056_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

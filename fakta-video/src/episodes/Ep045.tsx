// Episode 45 (geografi, evergreen emergency, old-format control): Cina selebar Indonesia, tapi cuma satu zona waktu; di ujung barat
// matahari baru terbit jam sepuluh pagi. Scenes: map of China > split Indonesia/China to scale > map with WIB/WITA/WIT > face of China >
// map Beijing to the far west > clock + sunrise (tebak, reveal) > paper city at dawn > two bars (10.00 vs 08.00) > paper village at dawn.
// All pictures drawn by us (clock, mountains, sun). Facts: episodes/Ep045.md.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { geoAzimuthalEqualArea, geoCentroid, geoPath } from "d3-geo";
import { FaceScene, Grade, Layer, MapZoomScene, NumbersScene, PaperScene, Shot, ramp, shapeOf, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep045-captions.json";
import timing from "./ep045-timing.json";
import { KEYS, type SegmentId } from "./ep045-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP045_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP045_TRACK = pickTrack(45, EP045_SECONDS);

const TXT = 54;
const QEND = EP045_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.cina - 0.3, S.tiga - 0.3, S.satu - 0.3, S.jauh - 0.3, S.tebak - 0.3, S.toko - 0.3, S.jam - 0.3, S.question - 0.3, QEND];

// ---------------------------------------------------------------- Indonesia slides onto China, same scale (equal-area, each rotated on its own centre)
const outline = (iso: string, scale: number) => {
  const f = shapeOf(iso);
  const c = geoCentroid(f);
  return geoPath(geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).scale(scale).translate([0, 0]))(f) ?? "";
};
const TrueSize: React.FC<{ slideAt: number }> = ({ slideAt }) => {
  const { t } = useShot();
  const chn = React.useMemo(() => {
    const f = shapeOf("CHN");
    const c = geoCentroid(f);
    const b = geoPath(geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).scale(1000).translate([0, 0])).bounds(f);
    const sc = (1000 * 940) / (b[1][0] - b[0][0]);
    return { d: outline("CHN", sc), sc };
  }, []);
  const idn = React.useMemo(() => outline("IDN", chn.sc), [chn.sc]);
  const slide = ramp(t, slideAt, slideAt + 1.2);
  const pop = ramp(t, B[1], B[1] + 0.7);
  const iy = 1010 - 160 * slide;
  return (
    <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(540 ${760 + 10 * Math.sin(t * 1.3)}) scale(${pop})`}>
        <path d={chn.d} fill={`${C.kunyit}cc`} stroke={C.tinta} strokeWidth={7} strokeLinejoin="round" />
        <path d={chn.d} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.6} />
      </g>
      <g transform={`translate(540 ${iy}) scale(${pop})`} opacity={0.92}>
        <path d={idn} fill={`${C.koral}dd`} stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
        <path d={idn} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.7} />
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- drawn piece: sunrise over the far-west mountains with a big clock
const Clock: React.FC<{ cx: number; cy: number; r: number; hourDeg: number; minDeg: number }> = ({ cx, cy, r, hourDeg, minDeg }) => (
  <g transform={`translate(${cx} ${cy})`}>
    <circle r={r + 14} fill={C.tinta} />
    <circle r={r} fill={C.krim} stroke={C.kunyit} strokeWidth={10} />
    {Array.from({ length: 12 }, (_, i) => (
      <line key={i} x1={0} y1={-r + 14} x2={0} y2={-r + (i % 3 === 0 ? 46 : 30)} stroke={C.tinta} strokeWidth={i % 3 === 0 ? 10 : 6} strokeLinecap="round" transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={14} x2={0} y2={-r * 0.5} stroke={C.tinta} strokeWidth={16} strokeLinecap="round" transform={`rotate(${hourDeg})`} />
    <line x1={0} y1={18} x2={0} y2={-r * 0.78} stroke={C.koral} strokeWidth={10} strokeLinecap="round" transform={`rotate(${minDeg})`} />
    <circle r={14} fill={C.tinta} />
  </g>
);

const Sunrise: React.FC<{ guessAt: number; revealAt: number }> = ({ guessAt, revealAt }) => {
  const { t } = useShot();
  const k = ramp(t, revealAt - 0.2, revealAt + 1.6);
  const settle = ramp(t, revealAt - 0.1, revealAt + 0.8);
  const hourDeg = 180 + 120 * settle + 12 * Math.sin(t * 3) * (1 - settle);
  const minDeg = (1 - settle) * ((t - guessAt) * 260);
  const sunY = 1010 - 270 * k;
  const stars = Array.from({ length: 36 }, (_, i) => ({ x: (i * 211) % 1080, y: 60 + ((i * 97) % 520), r: 2 + (i % 3) }));
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${k < 0.5 ? "#0A0B24" : "#2A2350"} 0%, ${k < 0.5 ? "#1B2550" : "#F4A261"} 78%)`, opacity: 1 }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2A2350 0%, #F4A261 78%)", opacity: k }} />
      <Layer depth={0.4}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFFFFF" opacity={(0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))) * (1 - k)} />)}
          <circle cx={780} cy={sunY} r={120 + 20 * k} fill={C.kunyit} opacity={0.35 * k} />
          <circle cx={780} cy={sunY} r={78} fill="#FFE08A" stroke={C.tinta} strokeWidth={6} opacity={0.15 + 0.85 * k} />
        </svg>
      </Layer>
      <Layer depth={0.8}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d="M -40 1180 L 120 930 L 210 1010 L 380 800 L 520 960 L 640 880 L 820 1060 L 960 940 L 1120 1180 Z" fill="#59487A" stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 380 800 L 330 880 L 372 868 L 392 900 L 420 862 L 450 884 Z" fill="#FFFFFF" stroke={C.tinta} strokeWidth={4} />
          <path d="M 120 930 L 84 990 L 120 982 L 140 1004 L 160 976 Z" fill="#FFFFFF" stroke={C.tinta} strokeWidth={4} />
        </svg>
      </Layer>
      <Layer depth={1.1}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d="M -40 1130 Q 300 1040 620 1110 T 1120 1090 L 1120 1300 L -40 1300 Z" fill="#2B2342" stroke={C.tinta} strokeWidth={6} />
          {[110, 270, 450, 640, 820, 960].map((x, i) => (
            <g key={i}>
              <rect x={x - 46} y={1120 + (i % 2) * 22} width={92} height={72} fill={i % 2 ? "#6D4C8F" : "#8A5FA6"} stroke={C.tinta} strokeWidth={5} />
              <path d={`M ${x - 58} ${1120 + (i % 2) * 22} L ${x} ${1070 + (i % 2) * 22} L ${x + 58} ${1120 + (i % 2) * 22} Z`} fill="#3A2B5A" stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" />
              <rect x={x - 12} y={1146 + (i % 2) * 22} width={24} height={26} fill={k > 0.6 ? "#FFD27A" : "#FFB000"} opacity={0.55 + 0.45 * Math.sin(t * 2 + i)} />
            </g>
          ))}
        </svg>
      </Layer>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1190, bottom: 0, background: "linear-gradient(180deg, #2B2342 0%, #120E22 100%)" }} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Clock cx={W / 2} cy={830} r={210} hourDeg={hourDeg} minDeg={minDeg} />
      </svg>
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={[104, 35]} startKm={22000} endKm={6600} zoomShare={0.85} highlight={["CHN"]} color={C.kunyit}
      pins={[{ at: [104, 36], text: "Cina?", from: at("hook", "negara"), dy: -110 }]} />
    <Shot from={B[1]} to={B[2]} look="split" enter="wipe" move="push" amount={0.4} bg="linear-gradient(180deg, #1A1033 0%, #0B0A16 100%)">
      <Layer depth={0.8}><TrueSize slideAt={at("cina", "hampir")} /></Layer>
      <Grade tint="rgba(255,93,115,0.10)" />
    </Shot>
    <MapZoomScene from={B[2]} to={B[3]} enter="zoom" move="push" target={[119, -2.5]} startKm={12000} endKm={6600} zoomShare={0.7} highlight={["IDN"]} color={C.koral}
      pins={[
        { at: [106.8, -6.2], text: "WIB", from: at("tiga", "Sabang"), dy: -90 },
        { at: [119.4, -5.1], text: "WITA", from: at("tiga", "Merauke"), dy: 95 },
        { at: [140.7, -2.5], text: "WIT", from: at("tiga", "punya"), dy: -90 },
      ]} />
    <FaceScene from={B[3]} to={B[4]} enter="iris" move="push" shape="CHN" color={C.kunyit}
      moods={[{ at: B[3], mood: "smug" }, { at: at("satu", "pakai"), mood: "happy" }, { at: at("satu", "sama"), mood: "smug" }]}
      says={[{ at: at("satu", "seluruh"), text: "Satu aja cukup!", to: B[4] }]} />
    <MapZoomScene from={B[4]} to={B[5]} enter="slide" move="drift" target={[95, 38]} startKm={9000} endKm={5600} zoomShare={0.6} highlight={["CHN"]} color={C.kunyit}
      pins={[
        { at: [116.4, 39.9], text: "Beijing", from: at("jauh", "ikut"), dy: -95 },
        { at: [75.5, 39.5], text: "Xinjiang", from: at("jauh", "ujung"), dy: 100 },
      ]} />
    <Shot from={B[5]} to={B[6]} look="relief" enter="fade" move="pull" amount={0.4} bg="linear-gradient(180deg, #0A0B24 0%, #1B2550 100%)">
      <Sunrise guessAt={S.tebak} revealAt={S.reveal} />
      <Grade tint="rgba(255,176,0,0.08)" strength={0.5} />
    </Shot>
    <PaperScene from={B[6]} to={B[7]} kind="city" light={["dawn", "dawn"]} enter="rise" move="drift" />
    <NumbersScene from={B[7]} to={B[8]} enter="wipe" move="push"
      bars={[{ text: "Toko buka, waktu Beijing", value: 10, unit: "pagi", color: C.kunyit }, { text: "Toko buka, waktu lokal", value: 8, unit: "pagi", color: C.toska }]} />
    <PaperScene from={B[8]} to={B[9]} kind="village" light={["dawn", "day"]} enter="fade" move="pull" />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook", "cina"], shows: "peta zoom dari angkasa ke Cina yang menyala, pin Cina, negara selebar Indonesia, lebarnya hampir lima ribu kilometer" },
  { line: ["cina"], shows: "bentuk Indonesia dan bentuk Cina berdampingan, lalu Cina digeser ke atas Indonesia sama lebar hampir lima ribu kilometer" },
  { line: ["tiga"], shows: "peta Indonesia dari Sabang sampai Merauke dengan tiga pin WIB, WITA, WIT: tiga zona waktu" },
  { line: ["satu"], shows: "wajah bentuk negara Cina yang puas: seluruh Cina cuma pakai satu jam yang sama" },
  { line: ["jauh"], shows: "peta Cina dengan pin Beijing dan pin ujung barat, ikut jam yang sama ribuan kilometer dari ibu kotanya" },
  { line: ["tebak", "reveal"], shows: "jam besar di langit malam di atas gunung dan kota kecil, tebak matahari terbitnya jam berapa, matahari terbit dan jarum menunjuk jam sepuluh pagi di musim dingin" },
  { line: ["toko"], shows: "kota kertas saat fajar, toko di sana baru buka sekitar jam sepuluh" },
  { line: ["jam"], shows: "dua bar: toko buka jam sepuluh pagi menurut jam Beijing dan jam delapan pagi menurut jam sendiri, warga pakai jam sendiri lebih lambat dua jam" },
  { line: ["question", "tulis"], shows: "desa kertas saat pagi, kamu biasa bangun jam berapa, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels that show spoken words: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [S.cina - 0.05, at("cina", "kilometer.") + 0.3],
  [S.tiga - 0.05, at("tiga", "waktu.") + 0.3],
  [S.reveal - 0.05, at("reveal", "pagi,") + 0.4],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Jam"), name: "impact" as const },
  { at: at("tiga", "tiga"), name: "pop" as const },
  { at: at("satu", "satu"), name: "boing" as const },
  { at: at("reveal", "sepuluh"), name: "hit" as const },
  { at: at("jam", "sendiri,"), name: "whoosh" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK + CINA */}
    <Headline x={W / 2} y={400} from={0.05} to={S.cina} size={100} color={C.kunyit}>Satu negara, satu waktu?!</Headline>
    <Pill x={W / 2} y={190} from={0.9} to={S.cina} size={TXT} bg={C.toska}>Tebak negaranya</Pill>
    <Pill x={W / 2} y={575} from={3.4} to={S.cina} size={TXT} bg={C.krim}>Negara raksasa</Pill>
    <Stamp x={W / 2} y={1200} from={at("hook", "satu")} to={S.cina} color={C.koral} size={68}>Serius?!</Stamp>
    <Pill x={W / 2} y={150} from={S.cina + 0.1} to={B[2]} size={TXT} bg={C.toska}>Selebar Indonesia</Pill>
    <Headline x={W / 2} y={470} from={at("cina", "lebarnya")} to={B[2]} size={140} color={C.kunyit}>±4.900 km</Headline>
    <Pill x={270} y={1190} from={S.cina + 0.6} to={B[2]} size={TXT} bg={C.koral} fg={C.putih}>Indonesia</Pill>
    <Pill x={810} y={1190} from={S.cina + 0.6} to={B[2]} size={TXT} bg={C.kunyit}>Cina</Pill>
    <Stamp x={W / 2} y={1290} from={at("cina", "hampir")} to={B[2]} color={C.toska} size={64}>Hampir sama!</Stamp>

    {/* TIGA */}
    <Pill x={W / 2} y={190} from={S.tiga + 0.1} to={B[3]} size={TXT} bg={C.krim}>Indonesia: 3 zona waktu</Pill>
    <Headline x={W / 2} y={340} from={at("tiga", "punya")} to={B[3]} size={120} color={C.kunyit}>3 JAM BEDA</Headline>

    {/* SATU */}
    <Pill x={W / 2} y={190} from={S.satu + 0.1} to={B[4]} size={TXT} bg={C.krim}>Cina: 1 zona waktu</Pill>
    <Headline x={W / 2} y={1270} from={at("satu", "cuma")} to={B[4]} size={96} color={C.kunyit}>CUMA 1!</Headline>

    {/* JAUH */}
    <Pill x={W / 2} y={190} from={S.jauh + 0.1} to={B[5]} size={TXT} bg={C.toska}>Waktu seragam</Pill>
    <Headline x={W / 2} y={340} from={at("jauh", "ribuan")} to={B[5]} size={110} color={C.kunyit}>Jauh banget!</Headline>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal - 0.05} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={340} from={at("tebak", "Coba")} to={S.reveal - 0.05} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1230} from={at("tebak", "matahari")} to={S.reveal - 0.05} color={C.kunyit} size={72}>Tebakanmu?</Stamp>

    <Pill x={W / 2} y={540} from={at("tebak", "terbitnya")} to={S.reveal - 0.05} size={TXT} bg={C.krim}>Langit masih gelap...</Pill>
    {/* REVEAL */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[6]} size={TXT} bg={C.toska}>Xinjiang, 1 Januari</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "Jam")} to={B[6]} size={150} color={C.kunyit}>10.00 PAGI</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "sepuluh")} to={B[6]} color={C.kunyit} size={80}>WOW!</Stamp>

    <Pill x={W / 2} y={540} from={S.reveal + 1.9} to={B[6]} size={TXT} bg={C.krim}>Matahari baru muncul</Pill>
    {/* TOKO */}
    <Pill x={W / 2} y={190} from={S.toko + 0.1} to={B[7]} size={TXT} bg={C.krim}>Matahari terbit jam 10</Pill>
    <Headline x={W / 2} y={340} from={at("toko", "baru")} to={B[7]} size={110} color={C.kunyit}>TOKO BUKA</Headline>
    <Stamp x={W / 2} y={1230} from={at("toko", "buka")} to={B[7]} color={C.koral} size={64}>Pagi masih sepi!</Stamp>

    {/* JAM */}
    <Pill x={W / 2} y={190} from={S.jam + 0.1} to={B[8]} size={TXT} bg={C.toska}>Waktu lokal: UTC+6</Pill>
    <Stamp x={W / 2} y={1230} from={at("jam", "lebih")} to={B[8]} color={C.toska} size={64}>Di sana baru 08.00</Stamp>

    <Pill x={W / 2} y={540} from={at("jam", "sendiri,")} to={B[8]} size={TXT} bg={C.krim}>Toko lebih pagi</Pill>
    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={92}>Rajin atau santai?</Headline>
    <Pill x={230} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.toska}>Jam 5</Pill>
    <Pill x={540} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Jam 6</Pill>
    <Pill x={850} y={1150} from={S.question + 0.41} to={QEND} size={TXT} bg={C.krim}>Jam 7</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep045: React.FC = () => {
  const icons = [S.cina + 0.1, S.tiga + 0.1, at("tiga", "Merauke"), S.satu + 0.1, S.jauh + 0.1, at("jauh", "ujung"), at("tebak", "Coba"), at("reveal", "Jam"), S.toko + 0.1, S.jam + 0.1, S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "sepuluh"), at("satu", "satu")];
  const zooms = B.slice(0, 9);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep045.wav" voiceLufs={-16.5} words={captions} track={EP045_TRACK} seconds={EP045_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP045_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

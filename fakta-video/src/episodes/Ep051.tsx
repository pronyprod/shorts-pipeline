// Episode 51 (mitos, bank M1): legenda Malin Kundang vs batu di Pantai Air Manis yang dipahat dua seniman tahun 1980-an.
// Scenes: map zoom to Padang > paper village (kisah anak miskin) > paper harbour dusk (pulang) > paper storm (badai) >
// stone beach drawn by us (batu bersujud, tebak) > timeline 1980 -> 2026 (reveal) > stone beach with chisel at dawn (dipahat) >
// map of Padang / Malaysia / Brunei (cerita mirip) > paper village at dusk (question). All pictures drawn by us.
// The legend is always told as "konon".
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
import captionsJson from "./ep051-captions.json";
import timing from "./ep051-timing.json";
import { KEYS, type SegmentId } from "./ep051-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP051_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP051_TRACK = pickTrack(51, EP051_SECONDS);

const TXT = 54;
const QEND = EP051_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.legenda - 0.3, S.pulang - 0.3, S.badai - 0.3, S.batu - 0.3, S.tebak - 0.3, S.pahat - 0.3, S.mirip - 0.3, S.question - 0.3, QEND];

const PADANG: [number, number] = [100.3543, -0.9492];
const BATU_CAVES: [number, number] = [101.684, 3.2379];
const BRUNEI: [number, number] = [114.94, 4.89];

// a kneeling stone figure (bowed head, arms on the ground) drawn as a layered paper/rock cut-out
const PARTS: { d: string; w: number }[] = [
  { d: "M -225 -28 L -20 -28", w: 56 }, // folded lower legs on the ground
  { d: "M -140 -40 Q -105 -120 -85 -185", w: 110 }, // thigh up to the raised hip
  { d: "M -90 -195 Q 10 -200 115 -125", w: 120 }, // back sloping down to the shoulders
  { d: "M 120 -105 Q 190 -75 245 -34", w: 46 }, // arms stretched forward on the ground
];
const Figure: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <ellipse cx={10} cy={16} rx={310} ry={30} fill="rgba(10,6,20,0.45)" stroke="none" />
    {PARTS.map((p, i) => <path key={`o${i}`} d={p.d} stroke={C.tinta} strokeWidth={p.w + 14} />)}
    <circle cx={178} cy={-92} r={62} fill={C.tinta} stroke="none" />
    <ellipse cx={268} cy={-26} rx={42} ry={26} fill={C.tinta} stroke="none" />
    {PARTS.map((p, i) => <path key={`s${i}`} d={p.d} stroke="#9D988F" strokeWidth={p.w} />)}
    <circle cx={178} cy={-92} r={55} fill="#A8A39A" stroke="none" />
    <ellipse cx={268} cy={-26} rx={35} ry={20} fill="#9D988F" stroke="none" />
    {/* light on top, shade underneath */}
    <path d="M -95 -232 Q 10 -240 112 -165" stroke="#D2CEC6" strokeWidth={22} opacity={0.85} />
    <path d="M 160 -135 Q 190 -150 215 -125" stroke="#D2CEC6" strokeWidth={14} opacity={0.85} />
    <path d="M -165 -100 Q -135 -160 -118 -205" stroke="#C4BFB6" strokeWidth={18} opacity={0.7} />
    <path d="M -230 -6 L -20 -6" stroke="#6E6A66" strokeWidth={16} opacity={0.8} />
    <path d="M -70 -150 Q 20 -150 110 -90" stroke="#6E6A66" strokeWidth={16} opacity={0.45} />
    <path d="M 140 -65 Q 200 -50 250 -14" stroke="#6E6A66" strokeWidth={12} opacity={0.5} />
    {/* cracks and moss */}
    <path d="M 0 -190 L -10 -160 L 12 -140" stroke={C.tinta} strokeWidth={5} opacity={0.65} />
    <path d="M -125 -130 L -105 -105" stroke={C.tinta} strokeWidth={4} opacity={0.6} />
    {[[-120, -30], [30, -185], [-95, -190], [200, -110]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={8 + (i % 2) * 4} fill="rgba(60,110,70,0.7)" stroke="none" />)}
  </g>
);

// scene: the stone beach. `chisel` = a hammer and chisel tap on the figure (dawn light, sculptors at work)
const StoneBeach: React.FC<{ from: number; chisel?: boolean }> = ({ from, chisel }) => {
  const { t } = useShot();
  const dawn = !!chisel;
  const top = dawn ? "#5B4B9A" : "#FF9A5C";
  const mid = dawn ? "#FFB38A" : "#FFD9A0";
  const tap = chisel ? Math.max(0, Math.sin((t - from) * 11)) : 0;
  const wave = (k: number, amp: number, yy: number, col: string, op: number) => {
    const ph = t * (0.8 + k * 0.3) + k;
    let d = `M -100 ${yy}`;
    for (let i = 0; i <= 14; i++) d += ` L ${-100 + i * 90} ${yy + Math.sin(ph + i * 0.9) * amp}`;
    d += " L 1200 1500 L -100 1500 Z";
    return <path key={k} d={d} fill={col} opacity={op} />;
  };
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1000, background: `linear-gradient(180deg, ${top} 0%, ${mid} 100%)` }} />
        <div style={{ position: "absolute", left: 640, top: 520, width: 220, height: 220, borderRadius: 110, background: "radial-gradient(circle, #FFF6C8 0%, rgba(255,230,150,0.0) 70%)", transform: `translateY(${Math.sin(t) * 6}px)` }} />
      </Layer>
      <Layer depth={0.6}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d="M -50 880 L 130 780 L 260 850 L 420 740 L 600 860 L 1150 800 L 1150 960 L -50 960 Z" fill={dawn ? "#46508F" : "#B5604F"} opacity={0.7} />
          {wave(1, 14, 880, dawn ? "#3C6FB0" : "#2A8FB8", 1)}
          {wave(2, 12, 940, dawn ? "#2F5F9E" : "#1F7BA8", 1)}
        </svg>
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="rock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B7B2AA" /><stop offset="1" stopColor="#6F6B68" /></linearGradient>
          <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2D49B" /><stop offset="1" stopColor="#C9A268" /></linearGradient>
        </defs>
        <path d="M -100 1000 Q 540 950 1200 1010 L 1200 1500 L -100 1500 Z" fill="url(#sand)" stroke="#FDF8EE" strokeWidth={6} />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 211) % 1080} cy={1030 + ((i * 97) % 300)} r={3 + (i % 3)} fill="rgba(120,80,40,0.35)" />)}
        {/* wreck pieces: planks and a barrel */}
        <g transform="translate(250,1050) rotate(-14)"><rect x={-120} y={-14} width={240} height={28} rx={6} fill="#8B5A33" stroke={C.tinta} strokeWidth={5} /><rect x={-60} y={-40} width={170} height={26} rx={6} fill="#A06A3E" stroke={C.tinta} strokeWidth={5} /></g>
        <g transform="translate(850,1080)"><ellipse cx={0} cy={0} rx={52} ry={62} fill="#9B6B3F" stroke={C.tinta} strokeWidth={5} /><path d="M -50 -22 Q 0 -8 50 -22 M -52 18 Q 0 32 52 18" stroke={C.tinta} strokeWidth={5} fill="none" /></g>
        <Figure x={500} y={1090} s={1.3} />
        {chisel && (
          <g transform={`translate(${380 + tap * -14},${760 + tap * 8}) rotate(${-35 + tap * 12})`}>
            <rect x={0} y={-8} width={150} height={16} rx={4} fill="#9AA3AD" stroke={C.tinta} strokeWidth={5} />
            <rect x={120} y={-44} width={80} height={88} rx={10} fill="#7B5030" stroke={C.tinta} strokeWidth={6} />
            {tap > 0.8 && [0, 1, 2].map((i) => <circle key={i} cx={-18 - i * 12} cy={-14 + i * 14} r={5} fill={C.kunyit} />)}
          </g>
        )}
        {wave(3, 10, 1180, "#FFFFFF", 0.5)}
      </svg>
      <Grade tint={dawn ? "rgba(255,160,120,0.08)" : "rgba(255,176,0,0.10)"} />
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={PADANG} startKm={22000} endKm={500} zoomShare={0.85} pins={[{ at: PADANG, text: "Padang", from: at("hook", "batu"), dy: -110 }]} />
    <PaperScene from={B[1]} to={B[2]} kind="village" light={["day", "day"]} enter="wipe" move="push" />
    <PaperScene from={B[2]} to={B[3]} kind="harbour" light={["day", "dusk"]} ships={2} enter="slide" move="drift" />
    <PaperScene from={B[3]} to={B[4]} kind="storm" flashes={[at("badai", "badai") + 0.3, at("badai", "berubah")]} crew={[{ at: B[3], mood: "scared" }, { at: at("badai", "berubah"), mood: "shocked" }]} enter="zoom" move="push" />
    <Shot from={B[4]} to={B[5]} look="relief" enter="iris" move="push" amount={0.5} bg="linear-gradient(180deg, #FF9A5C 0%, #FFD9A0 100%)">
      <StoneBeach from={B[4]} />
    </Shot>
    <TimelineScene from={B[5]} to={B[6]} events={[{ year: 1980, text: "Dipahat seniman", at: B[5] + 0.3 }, { year: 2026, text: "Objek wisata", at: at("reveal", "delapan") }]} enter="slide" move="panL" />
    <Shot from={B[6]} to={B[7]} look="relief" enter="wipe" move="pull" amount={0.5} bg="linear-gradient(180deg, #5B4B9A 0%, #FFB38A 100%)">
      <StoneBeach from={B[6]} chisel />
    </Shot>
    <MapZoomScene from={B[7]} to={B[8]} target={[107.5, 2.2]} startKm={3200} endKm={2300} zoomShare={0.6} startAt={[104, 1]} pins={[
      { at: PADANG, text: "Padang", from: at("mirip", "Cerita"), dy: 85 },
      { at: BATU_CAVES, text: "Malaysia", from: at("mirip", "Malaysia"), dy: -85 },
      { at: BRUNEI, text: "Brunei", from: at("mirip", "Brunei"), dy: -85 },
    ]} enter="slide" move="drift" />
    <PaperScene from={B[8]} to={B[9]} kind="village" light={["dusk", "night"]} enter="rise" move="pull" />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "peta zoom dari angkasa ke kota Padang, pin Padang, batu Malin Kundang yang katanya kutukan" },
  { line: ["legenda"], shows: "desa kertas siang hari, rumah panggung, Malin Kundang anak miskin dari Padang yang merantau dan jadi kaya" },
  { line: ["pulang"], shows: "pelabuhan kertas saat senja, kapal Malin pulang, dia malu mengakui ibunya yang sudah tua" },
  { line: ["badai"], shows: "badai di laut, petir, kapal terombang-ambing, awak kapal ketakutan, sang ibu murka dan Malin berubah jadi batu" },
  { line: ["batu", "tebak"], shows: "pantai dengan batu berbentuk orang bersujud buatan kami, papan kayu kapal, ombak, Pantai Air Manis dianggap Malin Kundang, tebak siapa yang bikin batu itu" },
  { line: ["reveal"], shows: "garis waktu dari tahun 1980 dipahat dua seniman ke sekarang objek wisata, dua seniman tahun seribu sembilan ratus delapan puluhan" },
  { line: ["pahat"], shows: "pantai saat fajar, palu dan pahat mengetuk batu bersujud, batunya dipahat manusia bukan hasil kutukan" },
  { line: ["mirip"], shows: "peta Asia Tenggara dengan pin Padang, Malaysia dan Brunei, cerita mirip ada juga di sana" },
  { line: ["question", "tulis"], shows: "desa kertas saat senja, ajakan tulis di komentar kamu percaya legenda ini" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels show other words than the caption at the same time: hide the pages that would repeat them
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("batu", "Pantai") - 0.05, at("batu", "Pantai") + 0.9],
  [S.question - 0.05, E.question],
  [at("mirip", "Malaysia") - 0.05, E.mirip],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Dua"), name: "impact" as const },
  { at: at("badai", "badai"), name: "whoosh" as const },
  { at: at("pahat", "dipahat"), name: "hit" as const },
  { at: at("batu", "batu"), name: "pop" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={230} from={0.05} to={S.legenda} size={104} color={C.kunyit}>Batu Kutukan?!</Headline>
    <Stamp x={W / 2} y={1180} from={at("hook", "bukan")} to={B[1]} color={C.koral} size={72}>Bukan biasa!</Stamp>

    {/* LEGENDA */}
    <Pill x={W / 2} y={190} from={S.legenda + 0.1} to={B[2]} size={TXT} bg={C.krim}>Legenda Minang</Pill>
    <Headline x={W / 2} y={340} from={at("legenda", "kaya")} to={B[2]} size={92} color={C.kunyit}>Miskin lalu kaya</Headline>

    {/* PULANG */}
    <Pill x={W / 2} y={190} from={S.pulang + 0.1} to={B[3]} size={TXT} bg={C.toska}>Konon, Malin pulang</Pill>
    <Stamp x={W / 2} y={1200} from={at("pulang", "malu")} to={B[3]} color={C.koral} size={68}>Tak diakui!</Stamp>

    {/* BADAI */}
    <Pill x={W / 2} y={190} from={S.badai + 0.1} to={B[4]} size={TXT} bg={C.kunyit}>Konon, badai</Pill>
    <Stamp x={W / 2} y={1200} from={at("badai", "berubah")} to={B[4]} color={C.koral} size={72}>Membatu!</Stamp>

    {/* BATU + TEBAK */}
    <Pill x={W / 2} y={190} from={S.batu + 0.1} to={S.tebak} size={TXT} bg={C.krim}>Padang, Sumatra Barat</Pill>
    <Headline x={W / 2} y={340} from={at("batu", "Pantai") + 0.2} to={S.tebak} size={104} color={C.kunyit}>Batu kutukan?</Headline>
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={B[5] + 0.6} size={190} color={C.kunyit}>???</Headline>

    {/* REVEAL */}
    <Stamp x={W / 2} y={1230} from={at("reveal", "Dua")} to={at("reveal", "delapan")} color={C.kunyit} size={80}>WOW!</Stamp>
    <Stamp x={W / 2} y={1230} from={at("reveal", "delapan")} to={B[6]} color={C.koral} size={64}>Buatan manusia</Stamp>

    {/* PAHAT */}
    <Pill x={W / 2} y={190} from={S.pahat + 0.1} to={B[7]} size={TXT} bg={C.toska}>Dipahat, bukan dikutuk</Pill>
    <Stamp x={W / 2} y={1200} from={at("pahat", "dipahat")} to={B[7]} color={C.kunyit} size={68}>Tuk! Tuk!</Stamp>

    {/* MIRIP */}
    <Pill x={W / 2} y={190} from={S.mirip + 0.1} to={B[8]} size={TXT} bg={C.krim}>Legenda yang sama</Pill>
    <Stamp x={W / 2} y={1200} from={at("mirip", "Brunei")} to={B[8]} color={C.koral} size={64}>Ada di 3 negara</Stamp>

    {/* extra visual beats: a new idea every 2-3 s */}
    <Pill x={W / 2} y={1150} from={at("hook", "katanya")} to={at("hook", "bukan")} size={TXT} bg={C.krim}>Cerita rakyat</Pill>
    <Pill x={W / 2} y={1150} from={at("legenda", "anak")} to={at("legenda", "merantau")} size={TXT} bg={C.krim}>Hidup susah</Pill>
    <Pill x={W / 2} y={1150} from={at("legenda", "merantau")} to={B[2]} size={TXT} bg={C.toska}>Pergi berlayar</Pill>
    <Pill x={W / 2} y={1150} from={at("batu", "dianggap")} to={S.tebak} size={TXT} bg={C.krim}>Batu bersujud</Pill>
    <Stamp x={W / 2} y={1230} from={at("tebak", "bikin")} to={at("reveal", "Dua") - 0.1} color={C.kunyit} size={64}>Ayo jawab!</Stamp>
    <Pill x={W / 2} y={1150} from={at("pahat", "bukan")} to={B[7]} size={TXT} bg={C.krim}>Bukan kutukan</Pill>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={80}>Percaya legenda ini?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Percaya</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Nggak</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep051: React.FC = () => {
  const icons = [at("hook", "batu"), S.legenda + 0.1, S.pulang + 0.1, at("badai", "berubah"), at("batu", "Pantai"), at("tebak", "Coba"), at("reveal", "Dua"), at("pahat", "dipahat"), at("mirip", "Malaysia"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Dua"), at("badai", "berubah")];
  const zooms = B.slice(0, 9);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep051.wav" voiceLufs={-16.3} words={captions} track={EP051_TRACK} seconds={EP051_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP051_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

// Episode 46 (vs dunia, bank D5): Borobudur is about three centuries older than Angkor Wat. Scenes: map (both) > paper spires (Angkor) >
// paper terraces (Borobudur) > numbers (statues, reliefs) > two temple silhouettes (tebak) > timeline (reveal) > map zoom Magelang > temple at dusk.
// All drawings ours. Facts: episodes/Ep046.md.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { Grade, Layer, MapZoomScene, NumbersScene, PaperScene, Shot, TimelineScene, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep046-captions.json";
import timing from "./ep046-timing.json";
import { KEYS, type SegmentId } from "./ep046-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP046_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP046_TRACK = pickTrack(46, EP046_SECONDS);

const TXT = 54;
const QEND = EP046_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.angkor - 0.3, S.kita - 0.3, S.isi - 0.3, S.tebak - 0.3, S.reveal - 0.3, S.today - 0.3, S.question - 0.3, QEND];
const BOROBUDUR: [number, number] = [110.2, -7.61];
const ANGKOR: [number, number] = [103.87, 13.41];
const MAGELANG: [number, number] = [110.22, -7.48];


// ---------------------------------------------------------------- our own temple drawings (stylised, ink outline)
const INK = C.tinta;
/** Borobudur: five square terraces, three round ones with bell stupas, the big stupa on top */
const BoroSil: React.FC<{ w: number }> = ({ w }) => {
  const h = (w * 3) / 4;
  const tiers = [
    { x1: 20, x2: 380, y: 232, hh: 40, c: "#8F8A93" },
    { x1: 50, x2: 350, y: 192, hh: 40, c: "#A7A1A8" },
    { x1: 80, x2: 320, y: 154, hh: 38, c: "#8F8A93" },
    { x1: 108, x2: 292, y: 120, hh: 34, c: "#A7A1A8" },
    { x1: 132, x2: 268, y: 90, hh: 30, c: "#8F8A93" },
  ];
  return (
    <svg width={w} height={h} viewBox="0 0 400 300" style={{ display: "block", overflow: "visible" }}>
      <ellipse cx={200} cy={282} rx={190} ry={14} fill="rgba(0,0,0,0.35)" />
      {tiers.map((t, i) => (
        <g key={i}>
          <path d={`M ${t.x1} ${t.y + t.hh} L ${t.x1 + 10} ${t.y} L ${t.x2 - 10} ${t.y} L ${t.x2} ${t.y + t.hh} Z`} fill={t.c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {Array.from({ length: 5 + (4 - i) }, (_, k) => {
            const n = 5 + (4 - i);
            const cx = t.x1 + 22 + ((t.x2 - t.x1 - 44) * k) / (n - 1);
            return <rect key={k} x={cx - 7} y={t.y + 10} width={14} height={t.hh - 20} rx={6} fill="#4A4552" stroke={INK} strokeWidth={2} />;
          })}
          <rect x={t.x1 + 10} y={t.y} width={t.x2 - t.x1 - 20} height={5} fill="rgba(255,255,255,0.35)" />
        </g>
      ))}
      {[{ y: 72, rx: 78, n: 6 }, { y: 56, rx: 58, n: 5 }, { y: 42, rx: 40, n: 4 }].map((r, i) => (
        <g key={i}>
          <ellipse cx={200} cy={r.y + 6} rx={r.rx} ry={11} fill={i % 2 ? "#A7A1A8" : "#8F8A93"} stroke={INK} strokeWidth={4} />
          {Array.from({ length: r.n }, (_, k) => {
            const cx = 200 - r.rx + 18 + ((2 * r.rx - 36) * k) / (r.n - 1);
            return (
              <g key={k}>
                <path d={`M ${cx - 11} ${r.y + 2} Q ${cx} ${r.y - 22} ${cx + 11} ${r.y + 2} Z`} fill="#C3BDC4" stroke={INK} strokeWidth={3} />
                <line x1={cx - 5} y1={r.y - 6} x2={cx + 5} y2={r.y - 6} stroke={INK} strokeWidth={2} />
              </g>
            );
          })}
        </g>
      ))}
      <path d="M 178 40 Q 200 -10 222 40 Z" fill="#D6D0D6" stroke={INK} strokeWidth={4} />
      <path d="M 200 4 L 200 -20" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};
/** Angkor Wat: five lotus-bud towers on a stepped base, moat in front */
const AngkorSil: React.FC<{ w: number }> = ({ w }) => {
  const h = (w * 3) / 4;
  const tower = (cx: number, base: number, tw: number, th: number, k: number) => (
    <g key={k}>
      <rect x={cx - tw / 2} y={base - th * 0.55} width={tw} height={th * 0.55} fill="#C99B6A" stroke={INK} strokeWidth={4} />
      <rect x={cx - tw * 0.38} y={base - th * 0.8} width={tw * 0.76} height={th * 0.25} fill="#D8AC7C" stroke={INK} strokeWidth={4} />
      <path d={`M ${cx - tw * 0.3} ${base - th * 0.8} Q ${cx - tw * 0.36} ${base - th * 1.0} ${cx} ${base - th * 1.22} Q ${cx + tw * 0.36} ${base - th * 1.0} ${cx + tw * 0.3} ${base - th * 0.8} Z`} fill="#E3BB8C" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={cx - tw * 0.12} y={base - th * 0.5} width={tw * 0.24} height={th * 0.28} rx={tw * 0.1} fill="#5A3A28" stroke={INK} strokeWidth={2} />
    </g>
  );
  return (
    <svg width={w} height={h} viewBox="0 0 400 300" style={{ display: "block", overflow: "visible" }}>
      <ellipse cx={200} cy={286} rx={196} ry={12} fill="rgba(0,0,0,0.35)" />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${12 + i * 18} ${216 + i * 0} L ${388 - i * 18} 216 L ${388 - i * 18 - 6} ${216 - 1} Z`} fill="none" />)}
      <rect x={14} y={206} width={372} height={34} fill="#B98A5C" stroke={INK} strokeWidth={4} />
      <rect x={44} y={176} width={312} height={30} fill="#C99B6A" stroke={INK} strokeWidth={4} />
      <rect x={74} y={150} width={252} height={26} fill="#B98A5C" stroke={INK} strokeWidth={4} />
      {[30, 56, 82, 108, 134, 160, 186, 212, 238, 264, 290, 316, 342].map((x, i) => <rect key={i} x={x} y={214} width={12} height={18} rx={5} fill="#5A3A28" />)}
      {tower(110, 150, 40, 80, 0)}
      {tower(290, 150, 40, 80, 1)}
      {tower(150, 150, 46, 110, 2)}
      {tower(250, 150, 46, 110, 3)}
      {tower(200, 150, 62, 148, 4)}
      <path d="M 0 262 Q 25 250 50 262 T 100 262 T 150 262 T 200 262 T 250 262 T 300 262 T 350 262 T 400 262 L 400 296 L 0 296 Z" fill="#3DB6D6" opacity={0.85} stroke={INK} strokeWidth={4} />
    </svg>
  );
};

const star = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.4 : r;
    return `${i ? "L" : "M"} ${cx + rr * Math.cos(a)} ${cy + rr * Math.sin(a)}`;
  }).join(" ") + " Z";
// rich texture floor: sunburst rays, halftone dots, drifting stars (quality gate Q4)
const Texture: React.FC<{ ray: string; dot: string; t: number }> = ({ ray, dot, t }) => (
  <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
    <g transform={`translate(540 880) rotate(${t * 2})`}>
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI * 2) / 24, b = ((i + 0.5) * Math.PI * 2) / 24;
        return <path key={i} d={`M 0 0 L ${Math.cos(a) * 1800} ${Math.sin(a) * 1800} L ${Math.cos(b) * 1800} ${Math.sin(b) * 1800} Z`} fill={ray} />;
      })}
    </g>
    {Array.from({ length: 11 }, (_, r) => Array.from({ length: 9 }, (_, c) => <circle key={`${r}-${c}`} cx={c * 135 + (r % 2) * 67} cy={r * 175 + 40} r={10 + 6 * Math.sin(t + r + c)} fill={dot} />))}
    {Array.from({ length: 16 }, (_, i) => <path key={`s${i}`} d={star(((i * 331) % 1080), (((i * 457) + t * 40) % 1800) + 60, 22 + (i % 3) * 8)} fill={dot} transform={`rotate(${i * 20 + t * 30} ${(i * 331) % 1080} ${(((i * 457) + t * 40) % 1800) + 60})`} />)}
  </svg>
);

// scene 5 (tebak): both temples side by side on pedestals, question marks bobbing between them
const TebakScene: React.FC = () => {
  const { t } = useShot();
  const a = ramp(t, S.tebak - 0.1, S.tebak + 0.5);
  const b = ramp(t, S.tebak + 0.25, S.tebak + 0.85);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2A1E5C 0%, #FF7A4D 70%, #5A2A3A 100%)" }} />
      <Layer depth={0.5}><Texture ray="rgba(255,200,140,0.16)" dot="rgba(255,244,224,0.28)" t={t} /></Layer>
      <Layer depth={1.0}>
        <div style={{ position: "absolute", left: 90, top: 700 + (1 - a) * 200 + 8 * Math.sin(t * 2), opacity: a, filter: "drop-shadow(0 18px 0 rgba(27,16,40,0.5))" }}><BoroSil w={420} /></div>
        <div style={{ position: "absolute", left: 570, top: 700 + (1 - b) * 200 + 8 * Math.sin(t * 2 + 1), opacity: b, filter: "drop-shadow(0 18px 0 rgba(27,16,40,0.5))" }}><AngkorSil w={420} /></div>
        {[0, 1].map((i) => (
          <div key={i} style={{ position: "absolute", left: 250 + i * 480, top: 560 + 14 * Math.sin(t * 3 + i), fontFamily: "sans-serif", fontWeight: 800, fontSize: 150, color: C.kunyit, textShadow: `0 7px 0 ${C.tinta}`, opacity: ramp(t, S.tebak + 0.9, S.tebak + 1.3) }}>?</div>
        ))}
      </Layer>
    </>
  );
};

// scene 2: Angkor Wat in the sun: sky, clouds, palms, the temple big in the picture band
const AngkorScene: React.FC = () => {
  const { t } = useShot();
  const k = ramp(t, S.angkor - 0.3, S.angkor + 0.8);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #4FA9E8 0%, #BDE6F8 50%, #F9E7BE 66%, #3E8E4A 66%, #1F5A33 100%)" }} />
      <Layer depth={0.4}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={820} cy={520} r={110} fill="#FFF1B8" opacity={0.9} />
          {[60, 400, 760].map((x, i) => <ellipse key={i} cx={((x + t * 16 * (1 + i * 0.4)) % 1300) - 100} cy={400 + i * 90} rx={150} ry={40} fill="rgba(255,255,255,0.85)" />)}
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${i * 100 - 30} 1250 Q ${i * 100 + 20} ${1130 - ((i * 37) % 60)} ${i * 100 + 70} 1250 Z`} fill="#2F7A48" stroke={C.tinta} strokeWidth={4} />)}
        </svg>
      </Layer>
      <Layer depth={1.0}>
        <div style={{ position: "absolute", left: 50, top: 540 + (1 - k) * 160 + 8 * Math.sin(t * 1.5), width: 980, opacity: k, filter: "drop-shadow(0 22px 0 rgba(27,16,40,0.45))" }}><AngkorSil w={980} /></div>
      </Layer>
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first enter="zoom" move="push" target={[107, 3]} startKm={16000} endKm={4600} zoomShare={0.8} highlight={["IDN", "KHM"]} color={C.toska}
      pins={[
        { at: ANGKOR, text: "Angkor Wat", from: at("hook", "Angkor"), dy: -100 },
        { at: BOROBUDUR, text: "Candi kita?", from: 0.6, dy: -90 },
      ]} />
    <Shot from={B[1]} to={B[2]} look="title" enter="wipe" move="push" amount={0.4} bg="linear-gradient(180deg, #4FA9E8 0%, #3E8E4A 100%)">
      <AngkorScene />
      <Grade tint="rgba(255,176,0,0.08)" strength={0.6} />
    </Shot>
    <PaperScene from={B[2]} to={B[3]} kind="temple" light={["dawn", "day"]} enter="rise" move="drift" />
    <NumbersScene from={B[3]} to={B[4]} enter="slide" move="pull"
      bars={[{ text: "Arca Buddha", value: 504, color: C.kunyit }, { text: "Ukiran dinding", value: 2672, color: C.toska }]} />
    <Shot from={B[4]} to={B[5]} look="split" enter="iris" move="push" amount={0.5} bg="linear-gradient(180deg, #2A1E5C 0%, #FF7A4D 100%)">
      <TebakScene />
      <Grade tint="rgba(255,176,0,0.08)" strength={0.6} />
    </Shot>
    <TimelineScene from={B[5]} to={B[6]} enter="wipe" move="panL"
      events={[{ year: 825, text: "Candi Jawa", at: S.reveal + 0.1 }, { year: 1122, text: "Candi Kamboja", at: at("reveal", "tiga") }]} />
    <MapZoomScene from={B[6]} to={B[7]} enter="zoom" move="push" target={MAGELANG} startKm={5200} endKm={1100} zoomShare={0.85} highlight={["IDN"]} color={C.koral}
      pins={[{ at: MAGELANG, text: "Borobudur", from: at("today", "Magelang"), dy: -100 }]} />
    <PaperScene from={B[7]} to={B[8]} kind="temple" light={["dusk", "night"]} enter="fade" move="drift" />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "peta Asia Tenggara, pin Angkor Wat di Kamboja dan pin candi kita di Indonesia, candi di Indonesia yang lebih tua dari Angkor Wat" },
  { line: ["angkor"], shows: "candi Angkor Wat di Kamboja dengan menara-menara runcing, terkenal banget, kompleks keagamaan terbesar di dunia" },
  { line: ["kita"], shows: "Candi Borobudur kita dengan teras bertingkat dan stupa, candi Buddha terbesar di dunia" },
  { line: ["isi"], shows: "batang angka: lima ratus empat patung Buddha dan lebih dari dua ribu panel relief" },
  { line: ["tebak"], shows: "dua candi berdampingan, Borobudur dan Angkor Wat, tanda tanya, coba tebak mana yang dibangun duluan" },
  { line: ["reveal"], shows: "garis waktu: Borobudur lebih dulu, sekitar tiga abad sebelum Angkor Wat" },
  { line: ["today"], shows: "peta zoom ke Magelang, Jawa Tengah, tempat candi senior itu" },
  { line: ["question", "tulis"], shows: "Borobudur saat senja, kamu udah pernah ke Borobudur, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels that show spoken words: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("hook", "Angkor") - 0.05, E.hook],
  [at("angkor", "terbesar") - 0.05, E.angkor],
  [at("today", "Magelang") - 0.05, E.today],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "BOROBUDUR"), name: "impact" as const },
  { at: at("reveal", "tiga"), name: "hit" as const },
  { at: at("angkor", "terbesar"), name: "pop" as const },
  { at: at("kita", "raksasa"), name: "boing" as const },
  { at: at("isi", "lima"), name: "pop" as const },
  { at: at("tebak", "Coba"), name: "whoosh" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Pill x={W / 2} y={190} from={0.2} to={B[1]} size={TXT} bg={C.toska}>Dua candi raksasa</Pill>
    <Headline x={W / 2} y={340} from={0.05} to={B[1]} size={120} color={C.kunyit}>Adu candi!</Headline>
    <Stamp x={W / 2} y={1200} from={at("hook", "candi")} to={B[1]} color={C.koral} size={64}>Siapa duluan?</Stamp>

    {/* ANGKOR */}
    <Pill x={W / 2} y={190} from={S.angkor + 0.1} to={B[2]} size={TXT} bg={C.krim}>Candi terkenal</Pill>
    <Pill x={W / 2} y={340} from={at("angkor", "terkenal")} to={B[2]} size={TXT} bg={C.kunyit}>Angkor Wat: terbesar</Pill>

    <Stamp x={W / 2} y={1230} from={at("angkor", "kompleks")} to={B[2]} color={C.koral} size={64}>162 hektare</Stamp>

    {/* KITA */}
    <Pill x={W / 2} y={190} from={S.kita + 0.1} to={B[3]} size={TXT} bg={C.toska}>Giliran Indonesia</Pill>
    <Headline x={W / 2} y={340} from={at("kita", "raksasa")} to={B[3]} size={150} color={C.kunyit}>NO. 1!</Headline>
    <Stamp x={W / 2} y={1230} from={at("kita", "Buddha")} to={B[3]} color={C.kunyit} size={64}>Terbesar di dunia</Stamp>

    {/* ISI */}
    <Pill x={W / 2} y={190} from={S.isi + 0.1} to={B[4]} size={TXT} bg={C.krim}>Isi Borobudur</Pill>
    <Headline x={W / 2} y={340} from={at("isi", "dua")} to={B[4]} size={110} color={C.kunyit}>Padat banget!</Headline>

    <Stamp x={W / 2} y={1230} from={at("isi", "lebih")} to={B[4]} color={C.koral} size={64}>Ribuan ukiran!</Stamp>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={B[5]} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={B[5]} size={190} color={C.kunyit}>???</Headline>
    <Pill x={290} y={1140} from={at("tebak", "mana")} to={B[5]} size={TXT} bg={C.krim}>Borobudur</Pill>
    <Pill x={790} y={1140} from={at("tebak", "mana")} to={B[5]} size={TXT} bg={C.krim}>Angkor Wat</Pill>
    <Stamp x={W / 2} y={1270} from={at("tebak", "duluan")} to={B[5]} color={C.kunyit} size={72}>Ayo jawab!</Stamp>

    {/* REVEAL */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[6]} size={TXT} bg={C.toska}>Jawabannya</Pill>
    <Pill x={290} y={1140} from={at("reveal", "BOROBUDUR")} to={B[6]} size={TXT} bg={C.krim}>Abad 9</Pill>
    <Pill x={790} y={1140} from={at("reveal", "tiga")} to={B[6]} size={TXT} bg={C.krim}>Abad 12</Pill>
    <Pill x={W / 2} y={540} from={at("reveal", "dulu")} to={B[6]} size={TXT} bg={C.kunyit}>Jauh banget!</Pill>
    <Stamp x={W / 2} y={1250} from={at("reveal", "tiga")} to={B[6]} color={C.kunyit} size={72}>~300 tahun!</Stamp>

    {/* TODAY */}
    <Pill x={W / 2} y={190} from={S.today + 0.1} to={B[7]} size={TXT} bg={C.krim}>Alamatnya</Pill>
    <Stamp x={W / 2} y={1230} from={at("today", "candi")} to={B[7]} color={C.koral} size={72}>Punya kita!</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={96}>Sudah ke sana?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.toska}>Sudah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep046: React.FC = () => {
  const icons = [S.angkor + 0.1, at("angkor", "terkenal"), S.kita + 0.1, at("kita", "raksasa"), at("kita", "Buddha"), S.isi + 0.1, at("isi", "dua"), at("tebak", "Coba"), at("tebak", "mana"), at("reveal", "BOROBUDUR"), at("reveal", "tiga"), S.today + 0.1, at("today", "candi"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "BOROBUDUR"), at("kita", "raksasa")];
  const zooms = B.slice(0, 8);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep046.wav" voiceLufs={-16.2} words={captions} track={EP046_TRACK} seconds={EP046_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP046_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

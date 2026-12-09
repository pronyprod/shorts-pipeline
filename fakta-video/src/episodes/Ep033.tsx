// Episode 33 (sejarah, bank S16): cap tangan tertua di dunia, gua Pulau Muna. Scene-library format.
// Scenes: map (Muna) > cave wall (hand stencil, laser dating) > bars to scale (67.800 vs 20.000 years) > dot grid (x3-4)
// > before/after hands (round vs pointed fingertips) > wall of hands (question). All pictures drawn by us.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { BeforeAfterScene, Grade, Layer, MapZoomScene, NumbersScene, Shot, lerp, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep033-captions.json";
import timing from "./ep033-timing.json";
import { KEYS, NUM, type SegmentId } from "./ep033-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.3;
export const EP033_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP033_TRACK = pickTrack(33, EP033_SECONDS);

const TXT = 54;
const QEND = EP033_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.tangan - 0.3, S.umur - 0.3, S.tebak - 0.3, S.jari - 0.3, S.question - 0.3, QEND];
const MUNA: [number, number] = [122.7, -4.9];
const OCHRE = "#C4472E";
const SKIN = "#E9B98E";

// ---------------------------------------------------------------- our own hand drawing (paper cut-out look)
const FINGERS = [
  { x: 60, a: -10, l: 100, w: 21 },
  { x: 83, a: -3, l: 122, w: 21 },
  { x: 106, a: 4, l: 112, w: 21 },
  { x: 128, a: 12, l: 88, w: 19 },
];
const HandShape: React.FC<{ pointed?: boolean }> = ({ pointed }) => (
  <g>
    <rect x={45} y={125} width={112} height={125} rx={38} />
    {FINGERS.map((f, i) => (
      <g key={i} transform={`translate(${f.x},138) rotate(${f.a})`}>
        {pointed ? <polygon points={`${-f.w / 2},0 ${f.w / 2},0 0,${-f.l - 26}`} /> : <rect x={-f.w / 2} y={-f.l} width={f.w} height={f.l} rx={f.w / 2} />}
      </g>
    ))}
    <g transform="translate(52,205) rotate(-58)">
      {pointed ? <polygon points="-13,0 13,0 0,-100" /> : <rect x={-13} y={-76} width={26} height={76} rx={13} />}
    </g>
  </g>
);
const Hand: React.FC<{ x: number; y: number; h: number; fill: string; pointed?: boolean; rot?: number; opacity?: number; stroke?: string }> = ({ x, y, h, fill, pointed, rot = 0, opacity = 1, stroke }) => {
  const k = h / 270;
  return (
    <g transform={`translate(${x - 100 * k},${y - 135 * k}) rotate(${rot} ${100 * k} ${135 * k}) scale(${k})`} fill={fill} stroke={stroke} strokeWidth={stroke ? 6 / k : 0} opacity={opacity} strokeLinejoin="round">
      <HandShape pointed={pointed} />
    </g>
  );
};

// cave wall: dark rock, speckles on a slow parallax layer
const Wall: React.FC<{ tone?: string }> = ({ tone = "#4A3224" }) => (
  <>
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 42%, ${tone} 0%, #2A1B14 62%, #140D0A 100%)` }} />
    <Layer depth={0.6}>
      {Array.from({ length: 46 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 211) % 1100, top: (i * 337) % 1900, width: 30 + ((i * 53) % 90), height: 14 + ((i * 29) % 40), borderRadius: 40, background: i % 3 ? "rgba(0,0,0,0.18)" : "rgba(255,230,190,0.07)", transform: `rotate(${(i * 37) % 180}deg)` }} />
      ))}
    </Layer>
  </>
);
const rnd = (i: number, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

// scene 2: a hand pressed on the wall, pigment blown around it, the hand lifts away, a laser reads the crust on top
const CaveInner: React.FC = () => {
  const { t } = useShot();
  const blowAt = at("tangan", "meniup");
  const liftAt = at("tangan", "dinding") + 0.7;
  const crustAt = at("laser", "kerak");
  const laserAt = at("laser", "pakai");
  const hx = 540, hy = 830, hh = 640;
  const handIn = ramp(t, B[1] + 0.2, B[1] + 0.8);
  const handOut = ramp(t, liftAt, liftAt + 0.7);
  const crust = ramp(t, crustAt, crustAt + 0.9);
  const sweep = ramp(t, laserAt, laserAt + 2.4);
  const sx = lerp(330, 760, sweep), sy = lerp(640, 1010, 0.5 + 0.5 * Math.sin(sweep * 7));
  return (
    <>
      <Wall />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <mask id="stencil" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={1920}>
            <rect width={W} height={1920} fill="white" />
            <Hand x={hx} y={hy} h={hh} fill="black" />
          </mask>
          <radialGradient id="puff"><stop offset="0%" stopColor={OCHRE} stopOpacity={0.95} /><stop offset="100%" stopColor={OCHRE} stopOpacity={0} /></radialGradient>
        </defs>
        {/* pigment spray around the hand (masked: the hand area stays clean) */}
        <g mask="url(#stencil)">
          {Array.from({ length: 260 }, (_, i) => {
            const ang = rnd(i, 3) * Math.PI * 2;
            const rad = Math.sqrt(rnd(i, 5)) * 430;
            const on = ramp(t, blowAt + rnd(i, 7) * 1.6, blowAt + 0.4 + rnd(i, 7) * 1.6);
            return <circle key={i} cx={hx + Math.cos(ang) * rad * 0.95} cy={hy + Math.sin(ang) * rad * 1.05} r={34 + rnd(i, 11) * 34} fill="url(#puff)" opacity={on * 0.9} />;
          })}
        </g>
        {/* the real hand, pressed on the wall, lifts away */}
        <Hand x={hx} y={hy} h={hh} fill={SKIN} stroke={C.tinta} opacity={handIn * (1 - handOut)} rot={Math.sin(t * 1.5) * 1.2} />
        {/* breath of pigment: streaks coming from the lower right while blowing */}
        {t > blowAt - 0.1 && t < liftAt &&
          Array.from({ length: 12 }, (_, i) => {
            const p = ((t * 1.4 + i * 0.37) % 1);
            return <circle key={i} cx={lerp(980, hx + 150, p)} cy={lerp(1380, hy + 120, p) + Math.sin(p * 9 + i) * 28} r={10 + 14 * p} fill={OCHRE} opacity={0.8 * (1 - p)} />;
          })}
        {/* calcite crust forming on top of the paint */}
        <rect x={40} y={430} width={1000} height={820} rx={60} fill="rgba(240,232,214,0.30)" opacity={crust} />
        {Array.from({ length: 40 }, (_, i) => (
          <circle key={i} cx={90 + rnd(i, 13) * 900} cy={470 + rnd(i, 17) * 740} r={4 + rnd(i, 19) * 9} fill="rgba(255,250,235,0.55)" opacity={crust} />
        ))}
        {/* laser: a thin bright beam from the upper right, with sparks where it touches the crust */}
        {t > laserAt && t < B[2] + 0.2 && (
          <g>
            <line x1={1040} y1={260} x2={sx} y2={sy} stroke={C.toska} strokeWidth={9} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${C.toska})` }} />
            <circle cx={sx} cy={sy} r={20 + 6 * Math.sin(t * 30)} fill="#FFFFFF" style={{ filter: `drop-shadow(0 0 18px ${C.toska})` }} />
            {Array.from({ length: 8 }, (_, i) => {
              const p = (t * 3 + i * 0.13) % 1;
              return <circle key={i} cx={sx + Math.cos(i * 2.4) * 80 * p} cy={sy + Math.sin(i * 2.4) * 80 * p} r={7 * (1 - p)} fill={C.kunyit} opacity={1 - p} />;
            })}
          </g>
        )}
      </svg>
      <Grade tint="rgba(255,150,60,0.12)" />
    </>
  );
};

// scene 3: two bars TO SCALE (years), growing when the voice names them
const BARS_BASE = 1230;
const BAR_MAX = 720;
const BarsInner: React.FC = () => {
  const { t } = useShot();
  const kM = ramp(t, at("umur", "enam"), at("umur", "enam") + 1.4);
  const kL = ramp(t, at("prancis", "Lascaux"), at("prancis", "Lascaux") + 1.0);
  const hM = BAR_MAX * kM, hL = BAR_MAX * (NUM.lascauxYears / NUM.stencilYears) * kL;
  const bar = (x: number, h: number, color: string, k: number) => (
    <div style={{ position: "absolute", left: x, top: BARS_BASE - h, width: 300, height: h, background: color, border: `6px solid ${C.tinta}`, borderRadius: "22px 22px 0 0", boxShadow: "0 10px 24px rgba(0,0,0,0.45)", opacity: k > 0 ? 1 : 0, boxSizing: "border-box" }} />
  );
  return (
    <>
      <Layer depth={0.4}>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 160 * i + ((t * 30) % 160), height: 2, background: "rgba(255,244,224,0.06)" }} />
        ))}
      </Layer>
      <div style={{ position: "absolute", left: 60, right: 60, top: BARS_BASE, height: 8, borderRadius: 4, background: "rgba(255,244,224,0.55)" }} />
      {bar(150, hM, OCHRE, kM)}
      {bar(630, hL, C.toska, kL)}
      <Grade />
    </>
  );
};

// scene 5 pictures: a stencil with round fingertips, then one with pointed ones
const HandWall: React.FC<{ pointed?: boolean }> = ({ pointed }) => {
  const { t } = useShot();
  return (
    <>
      <Wall />
      {/* pale sandstone panel: a different look from the dark cave walls before and after */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, #F3DDB4 0%, #D9B07A 62%, #9A6B3F 100%)" }} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Hand x={540} y={880} h={760} fill={OCHRE} pointed={pointed} rot={Math.sin(t * 1.2) * 1.5} stroke={C.tinta} />
      </svg>
    </>
  );
};

// scene 6: a wall of hands popping in (the question)
const HandsQ: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const spots = [[250, 560, 360, -14], [820, 520, 330, 12], [540, 820, 380, 3], [220, 1060, 330, 10], [850, 1080, 350, -10], [540, 1240, 300, -4]];
  return (
    <>
      <Wall tone="#3C2A20" />
      {/* the light changes twice so the picture never holds still: torch glow, then daylight at the cave mouth */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, #F2A24A 0%, #B8561F 70%, #5A2410 100%)", opacity: ramp(t, from + 3.2, from + 3.9) * (1 - ramp(t, from + 6.6, from + 7.3)) }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%, #CFEFEA 0%, #5FB7B5 65%, #1F5F66 100%)", opacity: ramp(t, from + 6.6, from + 7.3) }} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {spots.map(([x, y, h, r], i) => {
          const k = ramp(t, from + 0.15 + i * 0.5, from + 0.55 + i * 0.5);
          const lit = ramp(t, from + 3.2, from + 3.9);
          return <Hand key={i} x={x} y={y + Math.sin(t * 1.4 + i) * 8} h={h * (0.7 + 0.3 * k)} fill={lit > 0.5 ? (i % 2 ? "#3A1608" : "#6A2A10") : i % 2 ? OCHRE : "#E07A3E"} rot={r} opacity={k * 0.92} pointed={i === 2} />;
        })}
      </svg>
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={MUNA} startKm={22000} endKm={2600} zoomShare={0.8} pins={[{ at: MUNA, text: "Pulau Muna", from: at("muna", "Pulau"), dy: -95 }]} />
    <Shot from={B[1]} to={B[2]} look="relief" enter="rise" move="push">
      <CaveInner />
    </Shot>
    <Shot from={B[2]} to={B[3]} look="split" enter="wipe" move="pull" bg="linear-gradient(180deg, #1A1033 0%, #0B0A16 100%)">
      <BarsInner />
    </Shot>
    <NumbersScene from={B[3]} to={B[4]} grid={{ total: 34, mark: 34, at: at("reveal", "Tiga"), y0: 620, gap: 100, r: 36, step: 0.07, color: C.kunyit }} enter="zoom" />
    <BeforeAfterScene from={B[4]} to={B[5]} at={at("jari", "runcing")} before={<HandWall />} after={<HandWall pointed />} beforeText="Tangan biasa" afterText="Gaya khas" enter="slide" move="push" />
    <Shot from={B[5]} to={B[6]} look="title" enter="iris" move="pull">
      <HandsQ from={B[5]} />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook", "muna"], shows: "peta zoom dari angkasa ke Pulau Muna dekat Sulawesi, satu pin di pulau itu, lukisan gua tertua di Indonesia" },
  { line: ["tangan", "laser"], shows: "dinding gua, sebuah tangan menempel, cat ditiup jadi cap tangan, lalu kerak batu menutupi dan sinar laser menembak kerak itu" },
  { line: ["umur", "prancis"], shows: "dua batang dari umur: batang tinggi enam puluh tujuh ribu tahun cap tangan, batang pendek sekitar dua puluh ribu tahun gua Lascaux di Prancis" },
  { line: ["tebak", "reveal"], shows: "tiga puluh empat titik menyala satu per satu, tebak berapa kali lebih tua, tiga sampai empat kali" },
  { line: ["jari", "wah"], shows: "cap tangan dengan ujung jari bulat lalu garis menyapu jadi ujung jari runcing, gaya yang ditemukan di Sulawesi" },
  { line: ["question", "tulis"], shows: "dinding gua penuh cap tangan, ajakan tulis di komentar apakah kamu pernah masuk gua" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// numbers and place names are labels here: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("muna", "Pulau") - 0.05, E.muna],
  [at("umur", "minimal") - 0.05, E.umur],
  [at("prancis", "Gua") - 0.05, at("prancis", "Prancis") - 0.05],
  [at("prancis", "sekitar") - 0.05, E.prancis],
  [at("reveal", "Tiga") - 0.05, E.reveal],
]);
const SFX_EXTRA = [
  { at: at("umur", "enam"), name: "impact" as const },
  { at: at("reveal", "Tiga"), name: "impact" as const },
  { at: at("tangan", "meniup"), name: "whoosh" as const },
];

export const Overlays: React.FC = () => (
  <>
    {/* HOOK + MUNA: map */}
    <Headline x={W / 2} y={230} from={0.05} to={S.muna} size={110} color={C.kunyit}>Rekor dunia?!</Headline>
    <Stamp x={W / 2} y={1180} from={2.0} to={at("hook", "ternyata")} color={C.kunyit} size={72}>Serius?!</Stamp>
    <Pill x={W / 2} y={400} from={at("hook", "ternyata")} to={S.muna} size={TXT} bg={C.toska}>Bukan di Eropa</Pill>
    <Pill x={W / 2} y={330} from={S.muna + 0.1} to={at("muna", "dekat")} size={TXT} bg={C.kunyit}>Titik di peta</Pill>
    <Stamp x={W / 2} y={1180} from={at("muna", "dekat")} to={B[1]} color={C.koral} size={72}>Di Indonesia!</Stamp>

    {/* TANGAN: stencil */}
    <Pill x={W / 2} y={200} from={S.tangan + 0.2} to={at("tangan", "meniup")} size={TXT} bg={C.kunyit}>Seni cadas kuno</Pill>
    <Pill x={W / 2} y={200} from={at("tangan", "meniup")} to={at("tangan", "menempel")} size={TXT} bg={C.toska}>Cat disemprot</Pill>
    <Stamp x={W / 2} y={1250} from={at("tangan", "menempel")} to={B[2] - 4.4} color={C.koral} size={72}>Cetakan!</Stamp>

    {/* LASER */}
    <Pill x={W / 2} y={200} from={S.laser + 0.1} to={B[2]} size={TXT} bg={C.toska}>Uji uranium-torium</Pill>
    <Stamp x={W / 2} y={1210} from={at("laser", "pakai") + 0.6} to={B[2]} color={C.kunyit} size={64}>Super teliti</Stamp>

    {/* UMUR + PRANCIS: bars */}
    <Headline x={W / 2} y={260} from={at("umur", "enam")} to={S.prancis} size={120} color={C.kunyit}>67.800 tahun</Headline>
    <Pill x={300} y={1300} from={at("umur", "enam") + 0.4} to={S.tebak} size={40} bg={C.krim}>Cap tangan</Pill>
    <Headline x={W / 2} y={260} from={at("prancis", "dua")} to={S.tebak} size={120} color={C.toska}>20.000 tahun</Headline>
    <Pill x={780} y={1300} from={at("prancis", "Lascaux")} to={S.tebak} size={40} bg={C.toska}>Lascaux</Pill>
    <Stamp x={W / 2} y={560} from={at("prancis", "cuma") + 0.4} to={S.tebak} color={C.koral} size={64}>Jauh lebih muda</Stamp>

    {/* TEBAK + REVEAL */}
    <Pill x={W / 2} y={170} from={at("tebak", "Coba")} to={B[4]} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={330} from={at("tebak", "Coba")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1230} from={at("tebak", "berapa")} to={S.reveal} size={TXT} bg={C.koral} fg={C.putih}>Muna : Lascaux = ?</Pill>
    <Headline x={W / 2} y={330} from={at("reveal", "Tiga")} to={B[4]} size={170} color={C.kunyit}>3-4×</Headline>
    <Pill x={W / 2} y={1230} from={at("reveal", "Tiga") + 0.4} to={B[4]} size={44} bg={C.krim}>1 titik = 2.000 tahun</Pill>

    {/* JARI */}
    <Stamp x={W / 2} y={1260} from={at("jari", "cuma")} to={B[5]} color={C.koral} size={64}>Unik banget!</Stamp>
    <Stamp x={W / 2} y={560} from={S.wah} to={B[5]} color={C.kunyit} size={96}>Wow!</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={92}>Jejak purba</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sudah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep033: React.FC = () => {
  const icons = [at("hook", "ternyata"), at("muna", "dekat"), at("tangan", "meniup"), at("laser", "pakai"), at("umur", "enam"), at("prancis", "Lascaux"), at("tebak", "Coba"), at("jari", "cuma"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("umur", "enam"), at("reveal", "Tiga")];
  const zooms = B.slice(0, 6);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep033.wav" voiceLufs={-16.3} words={captions} track={EP033_TRACK} seconds={EP033_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP033_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

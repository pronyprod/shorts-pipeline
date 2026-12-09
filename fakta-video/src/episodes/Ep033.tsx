// Episode 33 (sejarah, bank S16): cap tangan tertua di dunia, gua Pulau Muna. Scene-library format.
// Scenes (quality-gate redo, 9 Dec): map (Muna) > cave wall (hand stencil blown, laser dating) > stencil + 67.800 > before/after
// hands (round vs pointed fingertips) > map (tebak) > cave wall with the Leang Karampuang scene (reveal) > wall of hands.
// Hands are src/scenes/cave.tsx (HandStencil / CaveWall / StencilWall). All pictures drawn by us.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { BeforeAfterScene, CaveWall, Grade, HandShape, HandStencil, MapZoomScene, Shot, StencilWall, lerp, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep033-captions.json";
import timing from "./ep033-timing.json";
import { KEYS, type SegmentId } from "./ep033-script";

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
const B = [0, S.tangan - 0.3, S.umur - 0.3, S.jari - 0.3, S.tebak - 0.3, S.reveal - 0.3, S.question - 0.3, QEND];
const MUNA: [number, number] = [122.7, -4.9];
const MAROS: [number, number] = [119.7, -4.9];
const SKIN = "#E9B98E";

const OCHRE = "#A63E1C";
const rnd = (i: number, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

// scene 2: a real hand pressed on the wall, pigment blown around it (HandStencil spray 0..1), the hand lifts away,
// calcite crust forms on top and a laser reads it
const CaveInner: React.FC = () => {
  const { t } = useShot();
  const blowAt = at("tangan", "meniup");
  const liftAt = at("tangan", "dinding") + 0.7;
  const crustAt = at("laser", "kerak");
  const laserAt = at("laser", "pakai");
  const handIn = ramp(t, B[1] + 0.2, B[1] + 0.8);
  const handOut = ramp(t, liftAt, liftAt + 0.7);
  const spray = ramp(t, blowAt, liftAt);
  const crust = ramp(t, crustAt, crustAt + 0.9);
  const sweep = ramp(t, laserAt, laserAt + 2.4);
  const sx = lerp(330, 760, sweep), sy = lerp(700, 1000, 0.5 + 0.5 * Math.sin(sweep * 7));
  const k = 640 / 600;
  return (
    <>
      <CaveWall seed={5} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <HandStencil id="blow" x={540} y={870} h={640} rot={-4} spray={spray} />
        <g transform={`translate(${540 - 200 * k},${870 - 300 * k}) scale(${k})`} opacity={handIn * (1 - handOut)} fill={SKIN} stroke={C.tinta} strokeWidth={5} strokeLinejoin="round">
          <HandShape />
        </g>
        {t > blowAt - 0.1 && t < liftAt &&
          Array.from({ length: 12 }, (_, i) => {
            const p = ((t * 1.4 + i * 0.37) % 1);
            return <circle key={i} cx={lerp(980, 700, p)} cy={lerp(1380, 990, p) + Math.sin(p * 9 + i) * 28} r={10 + 14 * p} fill={OCHRE} opacity={0.8 * (1 - p)} />;
          })}
        {/* calcite crust forming on top of the paint: mineral veil with grains, no flat panel */}
        <ellipse cx={540} cy={820} rx={470} ry={560} fill="rgba(240,232,214,0.20)" opacity={crust} />
        {Array.from({ length: 46 }, (_, i) => (
          <circle key={i} cx={110 + rnd(i, 13) * 860} cy={420 + rnd(i, 17) * 800} r={4 + rnd(i, 19) * 9} fill="rgba(255,250,235,0.55)" opacity={crust} />
        ))}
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
      <Grade tint="rgba(255,150,60,0.10)" />
    </>
  );
};

// the Leang Karampuang scene: a wild pig and three human-like figures, in sprayed-looking ochre on rock
const Figure: React.FC<{ x: number; y: number; s: number; flip?: boolean; arms: number }> = ({ x, y, s, flip, arms }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <circle cx={0} cy={-170} r={26} />
    <path d="M -22 -138 Q 0 -150 22 -138 L 30 -40 L -30 -40 Z" />
    <path d={`M -20 -130 L ${-70 - arms} ${-170 - arms} M 20 -130 L ${72 + arms} ${-120 - arms * 2}`} stroke={OCHRE} strokeWidth={16} strokeLinecap="round" fill="none" />
    <path d="M -16 -44 L -34 40 M 16 -44 L 36 40" stroke={OCHRE} strokeWidth={20} strokeLinecap="round" fill="none" />
  </g>
);
const Pig: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={125} ry={62} />
    <path d="M 100 -40 Q 170 -55 205 -5 Q 215 25 190 38 Q 150 45 105 40 Z" />
    <path d="M 205 -2 L 235 6 L 233 28 L 200 30 Z" />
    <path d="M 128 -48 L 150 -92 L 168 -52 Z" />
    <path d="M 100 -58 L 62 -88 L 40 -52 L 20 -86 L -10 -50 L -40 -84 L -70 -50 L -100 -66 L -112 -30 Z" />
    <path d="M -122 -20 Q -170 -50 -160 -80" stroke={OCHRE} strokeWidth={9} strokeLinecap="round" fill="none" />
    {[-85, -50, 55, 92].map((lx) => <rect key={lx} x={lx - 11} y={40} width={22} height={74} rx={10} />)}
  </g>
);
const NarrativeInner: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const kFig = ramp(t, at("reveal", "Tiga"), at("reveal", "Tiga") + 1.0);
  const kPig = ramp(t, at("reveal", "babi"), at("reveal", "babi") + 0.9);
  const kTitle = ramp(t, at("tua", "umurnya"), at("tua", "umurnya") + 0.8);
  return (
    <>
      <CaveWall seed={7} torch={1.2} hue={t < at("tua", "tertua") ? 215 : 290} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="paint" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="9" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="12" result="d" />
            <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" result="f" />
            <feColorMatrix in="f" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.7" result="h" />
            <feComposite in="d" in2="h" operator="in" />
          </filter>
        </defs>
        <g transform={`translate(0,${Math.sin((t - from) * 0.5) * 6})`} fill={OCHRE} stroke={OCHRE} strokeWidth={3} filter="url(#paint)">
          <g opacity={kFig}>
            <Figure x={160} y={900} s={1.25} arms={0} />
            <Figure x={820} y={880} s={1.3} flip arms={14} />
            <Figure x={950} y={1060} s={0.9} flip arms={4} />
          </g>
          <g opacity={kPig}><Pig x={470} y={930} s={1.35} /></g>
        </g>
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(255,236,200,0.10) 0%, rgba(0,0,0,0) 60%)", opacity: kTitle }} />
      <Grade tint="rgba(255,150,60,0.10)" />
    </>
  );
};

// scene 7: a wall of hand stencils popping in (the question)
const HandsQ: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const spots: [number, number, number, number, boolean][] = [[250, 780, 330, -14, false], [830, 740, 310, 12, false], [540, 960, 380, 3, true], [210, 1160, 300, 10, false], [860, 1150, 320, -10, false], [540, 640, 240, -4, false]];
  return (
    <>
      <CaveWall seed={9} tone="#8A5A3C" torch={1.4} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, #F2A24A 0%, #B8561F 70%, #5A2410 100%)", mixBlendMode: "soft-light", opacity: ramp(t, from + 3.2, from + 3.9) * (1 - ramp(t, from + 6.6, from + 7.3)) }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%, #CFEFEA 0%, #5FB7B5 65%, #1F5F66 100%)", mixBlendMode: "soft-light", opacity: ramp(t, from + 6.6, from + 7.3) }} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {spots.map(([x, y, h, r, pt], i) => {
          const k = ramp(t, from + 0.15 + i * 0.5, from + 0.9 + i * 0.5);
          return <HandStencil key={i} id={`q${i}`} x={x} y={y + Math.sin(t * 1.4 + i) * 6} h={h} rot={r} spray={k} pointed={pt} color={i % 2 ? "#8E3A1C" : "#B04A22"} age={0.2} />;
        })}
      </svg>
    </>
  );
};

// quality gate (9 Dec 2026): a light and dark pattern over the dim satellite map lifts its contrast (overlay blend)
const Contrast: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, #FFFFFF 0%, #8A8A8A 45%, #000000 100%)", mixBlendMode: "overlay", opacity: ramp(t, from, from + 0.05) * (1 - ramp(t, to - 0.5, to - 0.1)) }} />;
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={MUNA} startKm={22000} endKm={2600} zoomShare={0.8} pins={[{ at: MUNA, text: "Pulau Muna", from: at("muna", "Pulau"), dy: -95 }]} />
    <Shot from={B[1]} to={B[2]} look="relief" enter="rise" move="push">
      <CaveInner />
    </Shot>
    <Shot from={B[2]} to={B[3]} look="split" enter="wipe" move="pull">
      <StencilWall seed={11} hue={185} />
    </Shot>
    <BeforeAfterScene from={B[3]} to={B[4]} at={at("jari", "runcing")} before={<StencilWall seed={3} extra={false} />} after={<StencilWall seed={4} pointed extra={false} />} beforeText="Tangan biasa" afterText="Gaya khas" enter="slide" move="push" />
    <MapZoomScene from={B[4]} to={B[5]} target={MAROS} startKm={5200} endKm={1500} startAt={[122.7, -4.9]} zoomShare={0.7} enter="zoom" pins={[{ at: MAROS, text: "Gua lain", from: at("tebak", "Coba") + 0.3, dy: -95 }]} />
    <Contrast from={B[4]} to={B[5]} />
    <Shot from={B[5]} to={B[6]} look="relief" enter="iris" move="push">
      <NarrativeInner from={B[5]} />
    </Shot>
    <Shot from={B[6]} to={B[7]} look="title" enter="iris" move="pull">
      <HandsQ from={B[6]} />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook", "muna"], shows: "peta zoom dari angkasa ke Pulau Muna dekat Sulawesi, satu pin di pulau itu, lukisan gua tertua di Indonesia" },
  { line: ["tangan", "laser"], shows: "dinding gua, sebuah tangan menempel, cat ditiup jadi cap tangan, lalu kerak batu menutupi dan sinar laser menembak kerak itu" },
  { line: ["umur"], shows: "cap tangan besar di dinding gua dengan angka enam puluh tujuh ribu delapan ratus tahun" },
  { line: ["jari"], shows: "cap tangan dengan ujung jari bulat lalu garis menyapu jadi ujung jari runcing, gaya yang ditemukan di Sulawesi" },
  { line: ["tebak"], shows: "peta zoom ke gua lain di Sulawesi dengan pin, tanda tanya, tebak lukisan apa" },
  { line: ["reveal", "tua", "wah"], shows: "dinding gua dengan tiga sosok mirip manusia dan seekor babi hutan dari cat oker, cerita bergambar tertua, lima puluh satu ribu dua ratus tahun" },
  { line: ["question", "tulis"], shows: "dinding gua penuh cap tangan, ajakan tulis di komentar apakah kamu pernah masuk gua" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// numbers and place names are labels here: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("muna", "Pulau") - 0.05, E.muna],
  [at("umur", "minimal") - 0.05, E.umur],
  [at("tua", "umurnya") - 0.05, E.tua],
]);
const SFX_EXTRA = [
  { at: at("umur", "enam"), name: "impact" as const },
  { at: at("reveal", "Tiga"), name: "impact" as const },
  { at: at("tangan", "meniup"), name: "whoosh" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600 (label / headline / stamp), lower row y 1120-1320,
// everything centred or a mirrored pair; the picture band 600-1120 is the subject's
export const Overlays: React.FC = () => (
  <>
    {/* HOOK + MUNA: map */}
    <Headline x={W / 2} y={230} from={0.05} to={S.muna} size={110} color={C.kunyit}>Rekor dunia?!</Headline>
    <Stamp x={W / 2} y={1180} from={1.4} to={at("hook", "ternyata")} color={C.kunyit} size={72}>Serius?!</Stamp>
    <Pill x={W / 2} y={420} from={at("hook", "ternyata")} to={S.muna} size={TXT} bg={C.toska}>Bukan di Eropa</Pill>
    <Pill x={W / 2} y={330} from={S.muna + 0.1} to={at("muna", "dekat")} size={TXT} bg={C.kunyit}>Titik di peta</Pill>
    <Stamp x={W / 2} y={1180} from={at("muna", "dekat")} to={B[1]} color={C.koral} size={72}>Di Indonesia!</Stamp>

    {/* TANGAN + LASER: cave */}
    <Pill x={W / 2} y={200} from={S.tangan + 0.2} to={at("tangan", "meniup")} size={TXT} bg={C.kunyit}>Seni cadas kuno</Pill>
    <Pill x={W / 2} y={200} from={at("tangan", "meniup")} to={at("tangan", "menempel")} size={TXT} bg={C.toska}>Cat disemprot</Pill>
    <Stamp x={W / 2} y={1250} from={at("tangan", "menempel")} to={S.laser} color={C.koral} size={72}>Cetakan!</Stamp>
    <Pill x={W / 2} y={200} from={S.laser + 0.1} to={B[2]} size={TXT} bg={C.toska}>Uji uranium-torium</Pill>
    <Stamp x={W / 2} y={1250} from={at("laser", "pakai") + 0.6} to={B[2]} color={C.kunyit} size={64}>Super teliti</Stamp>

    <Pill x={W / 2} y={330} from={at("laser", "kerak")} to={B[2]} size={TXT} bg={C.krim}>Lapisan kalsit</Pill>

    {/* UMUR */}
    <Pill x={W / 2} y={300} from={at("umur", "umur")} to={at("umur", "enam")} size={TXT} bg={C.toska}>Temuan Januari 2026</Pill>
    <Headline x={W / 2} y={280} from={at("umur", "enam")} to={B[3]} size={120} color={C.kunyit}>67.800 tahun</Headline>
    <Pill x={W / 2} y={1230} from={at("umur", "enam") + 0.4} to={B[3]} size={TXT} bg={C.krim}>Seni cadas tertua</Pill>

    {/* JARI: the before/after tag sits on the top row by itself */}
    <Stamp x={W / 2} y={1260} from={at("jari", "cuma")} to={B[4]} color={C.koral} size={64}>Unik banget!</Stamp>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={at("tebak", "Coba")} to={B[5]} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={B[5]} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1230} from={at("tebak", "gua")} to={at("tebak", "lainnya")} size={TXT} bg={C.koral} fg={C.putih}>Apa isinya?</Pill>
    <Stamp x={W / 2} y={1230} from={at("tebak", "lainnya")} to={B[5]} color={C.kunyit} size={72}>Ayo jawab!</Stamp>

    {/* REVEAL + TUA + WAH */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[6]} size={TXT} bg={C.toska}>Leang Karampuang</Pill>
    <Pill x={W / 2} y={330} from={at("reveal", "dan")} to={at("reveal", "babi")} size={TXT} bg={C.kunyit}>Lukisan cat oker</Pill>
    <Pill x={W / 2} y={330} from={at("reveal", "babi")} to={at("tua", "cerita")} size={TXT} bg={C.krim}>Manusia + hewan</Pill>
    <Pill x={W / 2} y={330} from={at("tua", "cerita")} to={at("tua", "umurnya")} size={TXT} bg={C.toska}>Kisah purba</Pill>
    <Pill x={W / 2} y={330} from={at("tua", "umurnya")} to={at("tua", "lima")} size={TXT} bg={C.kunyit}>Umur terbaru</Pill>
    <Headline x={W / 2} y={360} from={at("tua", "lima")} to={B[6]} size={120} color={C.kunyit}>51.200 tahun</Headline>
    <Stamp x={W / 2} y={1230} from={at("tua", "tertua")} to={S.wah} color={C.koral} size={72}>Rekor dunia!</Stamp>
    <Stamp x={W / 2} y={1230} from={S.wah} to={B[6]} color={C.kunyit} size={96}>Wow!</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={92}>Jejak purba</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sudah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep033: React.FC = () => {
  const icons = [at("hook", "ternyata"), at("muna", "dekat"), at("tangan", "meniup"), at("laser", "pakai"), at("umur", "enam"), at("tebak", "Coba"), at("reveal", "babi"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("umur", "enam"), at("reveal", "Tiga")];
  const zooms = B.slice(0, 7);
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

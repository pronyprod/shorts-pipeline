// Episode 60 (Kenapa/flag, bank V28): the Dutch flag was orange-white-blue (Prinsenvlag) before red replaced the orange.
// Scenes: the flag over a Dutch polder (hook) > map zoom Netherlands > the flag today with a windmill > an old parchment
// sketch (1575) > tebak on a "?" stripe, reveal wipes to orange > the top stripe fades orange to red > the decree scroll
// (1937) > Indonesia and the Netherlands side by side > the polder at dusk. All pictures drawn by us.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { BeforeAfterScene, Grade, Layer, MapZoomScene, Shot, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep060-captions.json";
import timing from "./ep060-timing.json";
import { KEYS, type SegmentId } from "./ep060-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP060_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP060_TRACK = pickTrack(60, EP060_SECONDS);

const TXT = 54;
const QEND = EP060_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.context - 0.3, S.warna - 0.3, S.awal - 0.3, S.tebak - 0.3, S.ganti - 0.3, S.resmi - 0.3, S.today - 0.3, S.question - 0.3, QEND];
const NETHERLANDS: [number, number] = [5.3, 52.1];

const WHITE = "#FFFFFF";
const NL_RED = "#AE1C28";
const NL_BLUE = "#21468B";
const NL_ORANGE = "#FF6C00";
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;

// ---- flag designs, drawn in a w x h box
type Draw = (w: number, h: number) => React.ReactNode;
const indonesia: Draw = (w, h) => (
  <>
    <rect x={0} y={0} width={w} height={h / 2 + 0.5} fill="#CE1126" />
    <rect x={0} y={h / 2} width={w} height={h / 2} fill={WHITE} />
  </>
);

// a waving flag: vertical slices of the same drawing, each moved up and down a little
const WaveFlag: React.FC<{ id: string; x: number; y: number; w: number; h: number; t: number; draw: Draw; amp?: number }> = ({ id, x, y, w, h, t, draw, amp = 10 }) => {
  const N = 24;
  const sw = w / N;
  return (
    <g transform={`translate(${x},${y})`}>
      {Array.from({ length: N }, (_, i) => {
        const ph = i * 0.4 - t * 3.2;
        const dy = Math.sin(ph) * amp * (0.2 + i / N);
        const shade = Math.cos(ph) * 0.12;
        return (
          <g key={i} transform={`translate(${i * sw},${dy})`}>
            <clipPath id={`${id}-${i}`}>
              <rect x={0} y={0} width={sw + 1} height={h} />
            </clipPath>
            <g clipPath={`url(#${id}-${i})`}>
              <g transform={`translate(${-i * sw},0)`}>{draw(w, h)}</g>
              <rect x={0} y={0} width={sw + 1} height={h} fill={shade > 0 ? `rgba(255,255,255,${shade})` : `rgba(0,0,0,${-shade})`} />
            </g>
          </g>
        );
      })}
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


// flag of the Netherlands with a chosen top stripe (and bottom blue)
const nl = (top: string): Draw => (w, h) => (
  <>
    <rect x={0} y={0} width={w} height={h / 3 + 0.5} fill={top} />
    <rect x={0} y={h / 3} width={w} height={h / 3 + 0.5} fill={WHITE} />
    <rect x={0} y={(2 * h) / 3} width={w} height={h / 3} fill={NL_BLUE} />
  </>
);
const nlNow = nl(NL_RED);
const nlOld = nl(NL_ORANGE);
// the top stripe hidden behind a question mark
const nlMystery: Draw = (w, h) => (
  <>
    <rect x={0} y={0} width={w} height={h / 3 + 0.5} fill="#3A3F52" />
    <text x={w / 2} y={h / 3 - 22} textAnchor="middle" fontSize={h / 3} fontWeight={800} fill="#FFF4E0" fontFamily="Plus Jakarta Sans, sans-serif">?</text>
    <rect x={0} y={h / 3} width={w} height={h / 3 + 0.5} fill={WHITE} />
    <rect x={0} y={(2 * h) / 3} width={w} height={h / 3} fill={NL_BLUE} />
  </>
);

// a Dutch polder: sky, far clouds, green fields with tulip rows, a canal and a windmill with turning sails
const Polder: React.FC<{ t: number; dusk?: boolean; mill?: boolean }> = ({ t, dusk, mill = true }) => {
  const sky = dusk ? ["#3A2F7A", "#FF9A5C"] : ["#4FA3E0", "#FFF1CF"];
  const grass = dusk ? ["#2F5A3E", "#1E3A34"] : ["#6DBE55", "#3F8F3F"];
  const canal = dusk ? "#2B3F78" : "#3A95D0";
  const ang = t * 28;
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1500, background: `linear-gradient(180deg, ${sky[0]} 0%, ${sky[1]} 100%)` }} />
        <div style={{ position: "absolute", left: 650, top: 460, width: 340, height: 340, borderRadius: 170, background: `radial-gradient(circle, ${dusk ? "rgba(255,150,90,0.9)" : "rgba(255,246,200,0.95)"} 0%, rgba(255,220,140,0) 70%)` }} />
      </Layer>
      <Layer depth={0.6}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
          {[0, 1, 2, 3].map((k) => (
            <g key={k} transform={`translate(${((k * 330 + t * (8 + k * 3)) % 1300) - 150},${540 + (k % 2) * 90})`} opacity={0.75}>
              <ellipse cx={0} cy={0} rx={110} ry={34} fill={dusk ? "rgba(255,200,170,0.5)" : "#FFFFFF"} />
              <ellipse cx={-60} cy={12} rx={70} ry={26} fill={dusk ? "rgba(255,200,170,0.5)" : "#FFFFFF"} />
              <ellipse cx={70} cy={14} rx={80} ry={26} fill={dusk ? "rgba(255,200,170,0.5)" : "#FFFFFF"} />
            </g>
          ))}
          <path d="M -50 930 Q 300 880 620 925 T 1130 910 L 1130 1060 L -50 1060 Z" fill={grass[1]} />
          <rect x={-50} y={1000} width={W + 100} height={520} fill={grass[0]} />
          {/* tulip rows in perspective */}
          {[0, 1, 2].map((r) => (
            <g key={r}>
              {Array.from({ length: 16 }, (_, i) => {
                const y = 1300 + r * 70;
                const x = ((i * 90 + r * 37) % 1140) - 30;
                const colr = [C.koral, C.kunyit, "#FFF4E0", "#C43FA0"][(i + r) % 4];
                return (
                  <g key={i}>
                    <path d={`M ${x} ${y + 26} L ${x} ${y}`} stroke="#2E6B35" strokeWidth={5} />
                    <path d={`M ${x - 12} ${y - 2} Q ${x} ${y - 30} ${x + 12} ${y - 2} Z`} fill={colr} stroke={C.tinta} strokeWidth={2} />
                  </g>
                );
              })}
            </g>
          ))}
          {/* canal */}
          <path d="M -50 1150 Q 300 1120 620 1150 T 1130 1140 L 1130 1250 Q 700 1270 500 1245 T -50 1255 Z" fill={canal} stroke={C.tinta} strokeWidth={4} />
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d={`M ${(i * 131) % W} ${1170 + ((i * 29) % 70)} q 25 -8 50 0 t 50 0`} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={4} />
          ))}
          {mill && (
            <g transform="translate(895,1000) scale(0.8)">
              <ellipse cx={0} cy={6} rx={120} ry={16} fill="rgba(10,30,10,0.35)" />
              <path d="M -70 0 L -44 -250 L 44 -250 L 70 0 Z" fill="#D9B98A" stroke={C.tinta} strokeWidth={7} />
              <path d="M -44 -250 L 0 -330 L 44 -250 Z" fill="#8A3B2C" stroke={C.tinta} strokeWidth={7} />
              <rect x={-20} y={-80} width={40} height={80} rx={8} fill="#5A3826" stroke={C.tinta} strokeWidth={5} />
              <rect x={-14} y={-200} width={28} height={36} rx={6} fill="#FFD36A" stroke={C.tinta} strokeWidth={4} />
              <g transform={`translate(0,-240) rotate(${ang})`}>
                {[0, 90, 180, 270].map((a) => (
                  <g key={a} transform={`rotate(${a})`}>
                    <rect x={-6} y={-230} width={12} height={230} fill="#7A5A3A" stroke={C.tinta} strokeWidth={4} />
                    <rect x={6} y={-222} width={52} height={130} fill="#FFF4E0" stroke={C.tinta} strokeWidth={5} opacity={0.95} />
                    {[0, 1, 2].map((q) => <path key={q} d={`M 6 ${-200 + q * 40} L 58 ${-200 + q * 40}`} stroke={C.tinta} strokeWidth={3} />)}
                  </g>
                ))}
                <circle r={16} fill="#8A3B2C" stroke={C.tinta} strokeWidth={5} />
              </g>
            </g>
          )}
        </svg>
      </Layer>
    </>
  );
};

// ---- hook: the flag over the polder; `flag` chooses the design
const PolderFlag: React.FC<{ flag: Draw; dusk?: boolean; id: string; big?: boolean }> = ({ flag, dusk, id, big }) => {
  const { t } = useShot();
  const w = big ? 600 : 500;
  const h = big ? 400 : 333;
  return (
    <>
      <Polder t={t} dusk={dusk} mill={!big} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Pole x={170} top={640} bottom={1130} />
        <g style={{ filter: "drop-shadow(10px 14px 0 rgba(10,30,60,0.35))" }}>
          <WaveFlag id={id} x={179} y={680} w={w} h={h} t={t} draw={flag} amp={14} />
        </g>
      </svg>
      <Grade tint={dusk ? "rgba(255,120,90,0.10)" : "rgba(255,200,120,0.06)"} />
    </>
  );
};

// ---- an old parchment with a hatched sketch of a three-stripe flag (no colours yet) and a candle glow
const Parchment: React.FC = () => {
  const { t } = useShot();
  const flick = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2A1A10 0%, #120A06 100%)" }} />
        <div style={{ position: "absolute", left: 140, top: 520, width: 800, height: 700, borderRadius: 400, background: `radial-gradient(circle, rgba(255,190,100,${0.35 * flick}) 0%, rgba(255,160,60,0) 70%)` }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
        <rect x={110} y={620} width={860} height={500} rx={24} fill="#E8D3A2" stroke={C.tinta} strokeWidth={8} />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M ${130 + i * 60} 636 Q ${150 + i * 60} 870 ${128 + i * 60} 1104`} stroke="rgba(120,80,30,0.12)" strokeWidth={14} fill="none" />)}
        <path d="M 110 650 Q 90 870 110 1090" stroke="rgba(90,50,20,0.5)" strokeWidth={10} fill="none" />
        <path d="M 970 650 Q 990 870 970 1090" stroke="rgba(90,50,20,0.5)" strokeWidth={10} fill="none" />
        {/* the sketch: three stripes, hatched, a pole */}
        <rect x={250} y={690} width={14} height={380} rx={7} fill="#6B4A2A" stroke={C.tinta} strokeWidth={4} />
        {[0, 1, 2].map((s) => (
          <g key={s}>
            <rect x={270} y={700 + s * 100} width={560} height={100} fill="#F3E6C2" stroke={C.tinta} strokeWidth={6} />
            {Array.from({ length: s === 1 ? 0 : 22 }, (_, i) => (
              <path key={i} d={`M ${280 + i * 25} ${706 + s * 100} l 40 88`} stroke={s === 0 ? "#8A6A3A" : "#4A4A7A"} strokeWidth={3} opacity={0.7} />
            ))}
          </g>
        ))}
        <path d="M 270 700 L 830 700 L 830 1000 L 270 1000 Z" fill="none" stroke={C.tinta} strokeWidth={8} />
        {/* quill */}
        <g transform="translate(860,1130) rotate(-35)">
          <path d="M 0 0 L 180 -20 L 190 -10 L 0 16 Z" fill="#F4EBD3" stroke={C.tinta} strokeWidth={5} />
          <path d="M 0 0 L -26 22 L 6 10 Z" fill={C.tinta} />
        </g>
        {/* candle */}
        <g transform="translate(110,1130)">
          <rect x={-18} y={-110} width={36} height={110} rx={6} fill="#FFF4E0" stroke={C.tinta} strokeWidth={5} />
          <ellipse cx={0} cy={-142} rx={10 * flick} ry={26 * flick} fill="#FFB000" stroke={C.tinta} strokeWidth={4} />
        </g>
      </svg>
      <Grade tint="rgba(255,150,60,0.10)" />
    </>
  );
};

// ---- tebak: the flag with a "?" stripe; the reveal wipes to the orange one
const TebakReveal: React.FC<{ revealAt: number }> = ({ revealAt }) => {
  const { t } = useShot();
  const k = ramp(t, revealAt, revealAt + 0.6);
  return (
    <>
      <PolderFlag flag={nlMystery} id="tq" big />
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>
        <PolderFlag flag={nlOld} id="to" big />
      </div>
    </>
  );
};

// before / after of the top stripe (DULU orange, SEKARANG red), as constants for the BeforeAfterScene
const OLD_FLAG = (
  <Shot from={0} to={99} first look="route" bg="linear-gradient(180deg, #4FA3E0 0%, #FFF1CF 100%)">
    <PolderFlag flag={nlOld} id="bo" big />
  </Shot>
);
const NEW_FLAG = (
  <Shot from={0} to={99} first look="route" bg="linear-gradient(180deg, #4FA3E0 0%, #FFF1CF 100%)">
    <PolderFlag flag={nlNow} id="bn" big />
  </Shot>
);

// ---- the decree: a scroll with lines of text, a flag on top and a red wax seal
const Decree: React.FC<{ sealAt: number }> = ({ sealAt }) => {
  const { t } = useShot();
  const k = ramp(t, sealAt, sealAt + 0.35);
  const sp = k < 1 ? 1 - Math.pow(1 - k, 3) * Math.cos(k * 9) : 1;
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #1F2A5A 0%, #0E1230 100%)" }} />
        <div style={{ position: "absolute", left: 100, top: 560, width: 880, height: 620, borderRadius: 440, background: "radial-gradient(circle, rgba(255,214,140,0.3) 0%, rgba(255,214,140,0) 70%)" }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 197) % W} cy={560 + ((i * 113) % 560)} r={2 + (i % 3)} fill={`rgba(255,244,224,${0.2 + 0.3 * Math.abs(Math.sin(t * 1.6 + i))})`} />)}
        <rect x={140} y={620} width={800} height={500} rx={20} fill="#EFDDB0" stroke={C.tinta} strokeWidth={8} />
        <rect x={110} y={600} width={860} height={44} rx={22} fill="#C9A566" stroke={C.tinta} strokeWidth={7} />
        <rect x={110} y={1100} width={860} height={44} rx={22} fill="#C9A566" stroke={C.tinta} strokeWidth={7} />
        <g transform="translate(365,680)" style={{ filter: "drop-shadow(6px 8px 0 rgba(0,0,0,0.3))" }}>
          <WaveFlag id="dc" x={0} y={0} w={350} h={233} t={t} draw={nlNow} amp={7} />
        </g>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={230} y={950 + i * 32} width={i === 3 ? 380 : 620} height={12} rx={6} fill="rgba(60,40,20,0.55)" />)}
        <g transform={`translate(790,1060) scale(${sp})`} opacity={Math.min(1, k * 3)}>
          <path d="M -30 20 L -50 90 L -20 70 L 0 100 L 10 30 Z" fill={NL_BLUE} stroke={C.tinta} strokeWidth={4} />
          <circle r={52} fill={NL_RED} stroke={C.tinta} strokeWidth={6} />
          <circle r={34} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={5} />
        </g>
      </svg>
      <Grade tint="rgba(255,190,90,0.06)" />
    </>
  );
};

// ---- Indonesia and the Netherlands side by side in the polder
const FlagPair: React.FC = () => {
  const { t } = useShot();
  return (
    <>
      <Polder t={t} mill={false} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Pole x={60} top={640} bottom={1130} />
        <Pole x={580} top={640} bottom={1130} />
        <g style={{ filter: "drop-shadow(10px 14px 0 rgba(10,30,60,0.35))" }}>
          <WaveFlag id="pl" x={69} y={690} w={440} h={293} t={t} draw={indonesia} amp={10} />
          <WaveFlag id="pr" x={589} y={690} w={440} h={293} t={t} draw={nlNow} amp={10} />
        </g>
      </svg>
      <Grade tint="rgba(255,200,120,0.05)" />
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <Shot from={B[0]} to={B[1]} look="relief" first enter="zoom" move="push" amount={0.5} bg="linear-gradient(180deg, #4FA3E0 0%, #FFF1CF 100%)">
      <PolderFlag flag={nlNow} id="hk" />
    </Shot>
    <MapZoomScene from={B[1]} to={B[2]} target={NETHERLANDS} startKm={22000} endKm={900} zoomShare={0.85} highlight={["NLD"]} pins={[{ at: NETHERLANDS, text: "Belanda", from: at("context", "Bendera") + 0.3, dy: -110 }]} />
    <Shot from={B[2]} to={B[3]} look="title" enter="slide" move="pull" amount={0.5} bg="linear-gradient(180deg, #4FA3E0 0%, #FFF1CF 100%)">
      <PolderFlag flag={nlNow} id="wr" big />
    </Shot>
    <Shot from={B[3]} to={B[4]} look="timeline" enter="fade" move="push" amount={0.4} bg="linear-gradient(180deg, #2A1A10 0%, #120A06 100%)" cuts={[at("awal", "pertamanya") - 0.1]}>
      <Parchment />
    </Shot>
    <Shot from={B[4]} to={B[5]} look="numbers" enter="wipe" move="push" amount={0.5} bg="linear-gradient(180deg, #4FA3E0 0%, #FFF1CF 100%)">
      <TebakReveal revealAt={at("reveal", "Oranye")} />
    </Shot>
    <BeforeAfterScene from={B[5]} to={B[6]} enter="iris" move="drift" at={at("ganti", "menggantikan") - 0.3} before={OLD_FLAG} after={NEW_FLAG} />
    <Shot from={B[6]} to={B[7]} look="title" enter="rise" move="pull" amount={0.4} bg="linear-gradient(180deg, #1F2A5A 0%, #0E1230 100%)">
      <Decree sealAt={at("resmi", "ditetapkan")} />
    </Shot>
    <Shot from={B[7]} to={B[8]} look="split" enter="slide" move="pull" amount={0.5} bg="linear-gradient(180deg, #4FA3E0 0%, #FFF1CF 100%)">
      <FlagPair />
    </Shot>
    <Shot from={B[8]} to={B[9]} look="relief" enter="fade" move="drift" amount={0.5} bg="linear-gradient(180deg, #3A2F7A 0%, #FF9A5C 100%)" cuts={[at("question", "Bendera")]}>
      <PolderFlag flag={nlNow} id="qd" dusk />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "bendera Belanda berkibar di atas ladang tulip dan kincir angin" },
  { line: ["context"], shows: "peta zoom ke negara Belanda, bendera tiga warna tertua" },
  { line: ["warna"], shows: "bendera merah putih biru berkibar dekat kincir, warnanya sekarang" },
  { line: ["awal"], shows: "perkamen tua dengan sketsa bendera tiga strip tanpa warna, tahun seribu lima ratus tujuh puluh lima" },
  { line: ["tebak", "reveal"], shows: "bendera dengan tanda tanya di strip atasnya, tebak warnanya, lalu strip atas menjadi oranye" },
  { line: ["ganti"], shows: "strip atas bendera pelan-pelan berubah dari oranye menjadi merah, menggantikan oranye" },
  { line: ["resmi"], shows: "gulungan dekret dengan bendera merah putih biru dan segel merah, tahun seribu sembilan ratus tiga puluh tujuh ditetapkan resmi" },
  { line: ["today"], shows: "bendera kita merah dan putih berdampingan dengan bendera Belanda, sama kayak bendera kita" },
  { line: ["question", "tulis"], shows: "bendera Belanda di ladang saat senja, bendera negara mana favoritmu, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels show other words than the caption at the same time: hide the pages that would repeat them
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [S.warna - 0.05, E.warna],
  [S.awal - 0.05, E.awal],
  [at("ganti", "sekitar") - 0.05, E.ganti],
  [at("resmi", "Baru") - 0.05, E.resmi],
  [S.question - 0.05, E.question],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Oranye"), name: "impact" as const },
  { at: at("resmi", "ditetapkan"), name: "hit" as const },
  { at: at("ganti", "merahnya"), name: "whoosh" as const },
  { at: at("awal", "pertamanya"), name: "pop" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={260} from={0.05} to={S.context} size={100} color={C.kunyit}>Warna aslinya?</Headline>
    <Stamp x={W / 2} y={1200} from={at("hook", "nggak")} to={B[1]} color={C.koral} size={72}>Serius?!</Stamp>

    {/* CONTEXT */}
    <Pill x={W / 2} y={190} from={S.context + 0.1} to={B[2]} size={TXT} bg={C.krim}>Tiga warna</Pill>
    <Stamp x={W / 2} y={1200} from={at("context", "tertua")} to={B[2]} color={C.kunyit} size={68}>Rekor dunia!</Stamp>

    {/* WARNA (the contrast) */}
    <Pill x={W / 2} y={190} from={S.warna + 0.1} to={B[3]} size={TXT} bg={C.toska}>Sekarang: merah-putih-biru</Pill>
    <Stamp x={W / 2} y={1220} from={at("warna", "putih")} to={B[3]} color={C.kunyit} size={64}>Yang kita kenal</Stamp>

    {/* AWAL */}
    <Headline x={W / 2} y={380} from={at("awal", "seribu")} to={B[4]} size={170} color={C.kunyit}>1575</Headline>
    <Pill x={W / 2} y={190} from={S.awal + 0.1} to={B[4]} size={TXT} bg={C.krim}>Gambar tertua</Pill>
    <Pill x={W / 2} y={1150} from={S.awal + 2.2} to={B[4]} size={TXT} bg={C.toska}>Belum ada warna?</Pill>

    {/* TEBAK + REVEAL */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.tebak + 1.5} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1250} from={at("tebak", "warna")} to={S.reveal} color={C.kunyit} size={64}>Ayo jawab!</Stamp>
    <Headline x={W / 2} y={380} from={at("reveal", "Oranye")} to={B[5]} size={130} color={C.kunyit}>Prinsenvlag</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "bukan")} to={B[5]} color={C.kunyit} size={84}>WOW!</Stamp>

    {/* GANTI */}
    <Headline x={W / 2} y={380} from={at("ganti", "sekitar")} to={B[6]} size={170} color={C.kunyit}>1630</Headline>
    <Stamp x={W / 2} y={1230} from={at("ganti", "menggantikan")} to={B[6]} color={C.koral} size={68}>Berubah!</Stamp>

    {/* RESMI */}
    <Headline x={W / 2} y={380} from={at("resmi", "Baru")} to={B[7]} size={170} color={C.kunyit}>1937</Headline>
    <Pill x={W / 2} y={190} from={S.resmi + 0.1} to={B[7]} size={TXT} bg={C.toska}>Dekret Ratu</Pill>
    <Stamp x={W / 2} y={1250} from={at("resmi", "ditetapkan")} to={B[7]} color={C.koral} size={68}>Resmi!</Stamp>

    {/* TODAY */}
    <Pill x={W / 2} y={190} from={S.today + 0.1} to={B[8]} size={TXT} bg={C.krim}>Dua negara</Pill>
    <Stamp x={W / 2} y={1250} from={at("today", "merah")} to={B[8]} color={C.kunyit} size={64}>Mirip sedikit</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={84}>Bendera favoritmu?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Merah Putih</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Lainnya</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep060: React.FC = () => {
  const icons = [S.context + 0.1, at("context", "tertua"), at("awal", "pertamanya"), at("warna", "putih"), at("tebak", "Coba"), at("reveal", "Oranye"), at("ganti", "merahnya"), at("resmi", "Baru"), at("today", "merah"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Oranye"), at("resmi", "ditetapkan")];
  const zooms = B.slice(0, 9);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep060.wav" voiceLufs={-16.3} words={captions} track={EP060_TRACK} seconds={EP060_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP060_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

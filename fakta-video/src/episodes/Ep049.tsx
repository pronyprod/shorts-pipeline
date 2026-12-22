// Episode 49 (Kenapa/flag, evergreen emergency): only two national flags are perfectly square, Swiss and Vatikan.
// Scenes: Swiss flag in a drawn square frame (sky) > bunting of rectangle flags > the law scroll + Merah Putih 2:3 > Merah Putih
// beside Monaco at one height > stage with a question > Swiss + Vatikan squares > Swiss pikemen with their banner > Nepal's two
// triangles before the Himalaya > five flags at true ratio. All flags and props drawn by us. Facts: episodes/Ep049.md.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp, useT } from "../components/ui";
import { Grade, Layer, Shot, SplitScene, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep049-captions.json";
import timing from "./ep049-timing.json";
import { KEYS, type SegmentId } from "./ep049-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP049_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP049_TRACK = pickTrack(49, EP049_SECONDS);

const TXT = 54;
const QEND = EP049_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.umum - 0.3, S.kita - 0.3, S.monako - 0.3, S.tebak - 0.3, S.reveal - 0.3, S.swiss - 0.3, S.nepal - 0.3, S.question - 0.3, QEND];

// ---------------------------------------------------------------- flags (drawn by us, true ratios, colours in the right order)
type Kind = "id" | "mc" | "ch" | "va" | "np";
const RATIO: Record<Kind, number> = { id: 1.5, mc: 1.25, ch: 1, va: 1, np: 1 / 1.2185 };
const flagW = (k: Kind, h: number) => h * RATIO[k];
const INK = C.tinta;

const Flag: React.FC<{ kind: Kind; x: number; y: number; h: number; t: number; wave?: number }> = ({ kind, x, y, h, t, wave = 1 }) => {
  const w = flagW(kind, h);
  const s = h / 32;
  const sk = 2.2 * wave * Math.sin(t * 2.1);
  return (
    <g transform={`translate(${x} ${y}) skewY(${sk})`}>
      {kind === "id" && (<><rect width={w} height={h / 2} fill="#E70011" /><rect y={h / 2} width={w} height={h / 2} fill="#FFFFFF" /></>)}
      {kind === "mc" && (<><rect width={w} height={h / 2} fill="#CE1126" /><rect y={h / 2} width={w} height={h / 2} fill="#FFFFFF" /></>)}
      {kind === "ch" && (
        <>
          <rect width={w} height={h} fill="#DA291C" />
          <rect x={13 * s} y={6 * s} width={6 * s} height={20 * s} fill="#FFFFFF" />
          <rect x={6 * s} y={13 * s} width={20 * s} height={6 * s} fill="#FFFFFF" />
        </>
      )}
      {kind === "va" && (
        <>
          <rect width={w / 2} height={h} fill="#FFE000" />
          <rect x={w / 2} width={w / 2} height={h} fill="#FFFFFF" />
          <g transform={`translate(${w * 0.75} ${h * 0.52}) scale(${h / 210})`}>
            <path d="M -26 30 L 20 -26" stroke="#D9A400" strokeWidth={9} strokeLinecap="round" />
            <path d="M 26 30 L -20 -26" stroke="#9AA0A6" strokeWidth={9} strokeLinecap="round" />
            <circle cx={-27} cy={32} r={9} fill="none" stroke="#D9A400" strokeWidth={6} />
            <circle cx={27} cy={32} r={9} fill="none" stroke="#9AA0A6" strokeWidth={6} />
            <path d="M -22 -6 Q -22 -44 0 -48 Q 22 -44 22 -6 Z" fill="#E8E2D0" stroke={INK} strokeWidth={3} />
            <rect x={-24} y={-22} width={48} height={5} fill="#D9A400" />
            <rect x={-23} y={-10} width={46} height={5} fill="#D9A400" />
            <rect x={-2} y={-58} width={4} height={12} fill="#D9A400" />
          </g>
        </>
      )}
      {kind === "np" && (
        <g transform={`scale(${h})`}>
          <path d="M 0 0 L 0.8 0.6 L 0.4 0.6 L 0.8 1.2185 L 0 1.2185 Z" transform="scale(1 1)" fill="#DC143C" stroke="#003893" strokeWidth={0.045} strokeLinejoin="miter" transform-origin="0 0" />
        </g>
      )}
      {kind !== "np" && <rect width={w} height={h} fill="none" stroke={INK} strokeWidth={Math.max(4, h * 0.02)} />}
      {kind !== "np" && <rect width={w} height={h} fill="url(#sheen)" opacity={0.28} />}
    </g>
  );
};
const NepalArt: React.FC<{ x: number; y: number; h: number; t: number }> = ({ x, y, h, t }) => {
  // true shape: two stacked triangular pennants, crimson with a blue border, moon (upper) and sun (lower) in white
  const u = h / 1.2185;
  const P = (a: number, b: number) => `${a * u},${b * u}`;
  const sk = 2.2 * Math.sin(t * 2.1);
  return (
    <g transform={`translate(${x} ${y}) skewY(${sk})`}>
      <polygon points={[P(0, 0), P(0.82, 0.62), P(0.4, 0.62), P(0.82, 1.2185), P(0, 1.2185)].join(" ")} fill="#DC143C" stroke="#003893" strokeWidth={0.05 * u} strokeLinejoin="miter" />
      <polygon points={[P(0, 0), P(0.82, 0.62), P(0.4, 0.62), P(0.82, 1.2185), P(0, 1.2185)].join(" ")} fill="none" stroke={INK} strokeWidth={0.012 * u} />
      <path d={`M ${0.1 * u} ${0.2 * u} A ${0.15 * u} ${0.15 * u} 0 1 0 ${0.28 * u} ${0.42 * u} A ${0.11 * u} ${0.11 * u} 0 1 1 ${0.1 * u} ${0.2 * u} Z`} fill="#FFFFFF" />
      <g transform={`translate(${0.17 * u} ${0.92 * u})`}>
        {Array.from({ length: 12 }, (_, i) => <polygon key={i} points={`0,${-0.2 * u} ${0.035 * u},${-0.1 * u} ${-0.035 * u},${-0.1 * u}`} fill="#FFFFFF" transform={`rotate(${i * 30})`} />)}
        <circle r={0.1 * u} fill="#FFFFFF" />
      </g>
    </g>
  );
};
const Defs: React.FC = () => (
  <defs>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.9} />
      <stop offset="0.4" stopColor="#FFFFFF" stopOpacity={0} />
      <stop offset="1" stopColor="#000000" stopOpacity={0.7} />
    </linearGradient>
  </defs>
);
const Pole: React.FC<{ x: number; y0: number; y1: number }> = ({ x, y0, y1 }) => (
  <g>
    <rect x={x - 7} y={y0} width={14} height={y1 - y0} fill="#CBB98A" stroke={INK} strokeWidth={4} />
    <circle cx={x} cy={y0 - 6} r={14} fill={C.kunyit} stroke={INK} strokeWidth={4} />
  </g>
);

// ---------------------------------------------------------------- backdrops (each its own world, drawn with light and layers)
const Sky: React.FC<{ rays?: boolean; peaks?: boolean; warm?: boolean }> = ({ rays = true, peaks = false, warm = false }) => {
  const { t } = useShot();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: warm ? "linear-gradient(180deg, #2A2350 0%, #C2527A 45%, #F4A261 70%, #2B3A67 100%)" : "linear-gradient(180deg, #2E86C9 0%, #7CC4EC 40%, #DFF4FF 66%, #1D6FA3 100%)" }} />
      <Layer depth={0.3}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {rays && Array.from({ length: 12 }, (_, i) => <polygon key={i} points="540,860 -300,-200 100,-200" fill="#FFFFFF" opacity={0.07} transform={`rotate(${i * 30 + t * 4} 540 860)`} />)}
          {[[220, 560, 1], [860, 640, 0.7], [140, 1180, 0.6], [930, 1220, 0.9]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${(x as number) + 24 * Math.sin(t * 0.25 + i)} ${y}) scale(${s})`} fill="#FFFFFF" stroke={INK} strokeWidth={5} opacity={0.92}>
              <ellipse cx={0} cy={0} rx={120} ry={36} /><ellipse cx={-50} cy={-26} rx={58} ry={40} /><ellipse cx={30} cy={-38} rx={66} ry={46} />
            </g>
          ))}
        </svg>
      </Layer>
      {peaks && (
        <Layer depth={0.6}>
          <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
            <polygon points="-40,1130 160,820 260,930 430,700 590,930 700,800 860,960 1000,840 1120,1130" fill="#6C7FA6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <polygon points="430,700 380,790 430,770 470,810 500,760 540,820 590,930 430,700" fill="#F4F8FF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <polygon points="160,820 120,880 170,870 200,900 260,930" fill="#F4F8FF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <polygon points="-40,1130 120,1000 300,1080 470,980 640,1090 820,990 1000,1080 1120,1130 1120,1300 -40,1300" fill="#3F6B54" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          </svg>
        </Layer>
      )}
    </>
  );
};

// the hook: the Swiss flag, a perfect square, with a drawn square frame and corner ticks
const HookFlag: React.FC = () => {
  const { t } = useShot();
  const grow = ramp(t, 0.1, 0.9);
  const frame = ramp(t, 0.9, 2.0);
  const h = 470 * (0.4 + 0.6 * grow);
  const x = 540 - h / 2 + 40;
  const y = 860 - h / 2;
  return (
    <Layer depth={1.0}>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <ellipse cx={540} cy={1120} rx={300} ry={26} fill="#0A2A4A" opacity={0.35} />
        <Pole x={x - 8} y0={y - 60} y1={1110} />
        <Flag kind="ch" x={x} y={y} h={h} t={t} wave={0.8} />
        <rect x={x - 22} y={y - 22} width={h + 44} height={h + 44} fill="none" stroke={C.kunyit} strokeWidth={8} strokeDasharray={`${(h + 44) * 4 * frame} 99999`} />
        {[[x - 22, y - 22], [x + h + 22, y - 22], [x - 22, y + h + 22], [x + h + 22, y + h + 22]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={13 * frame} fill={C.kunyit} stroke={INK} strokeWidth={4} />)}
      </svg>
    </Layer>
  );
};

// bunting: a rope with generic rectangular flags (wider than tall), a height-and-width marker
const Bunting: React.FC = () => {
  const { t } = useShot();
  const cols = ["#E8A33D", "#2E9E9A", "#D9534F", "#5B6FD6", "#7CB342", "#F0C419", "#8E5BB5"];
  const drop = ramp(t, S.umum, S.umum + 0.8);
  const mark = ramp(t, at("umum", "lebih") - 0.1, at("umum", "lebih") + 0.8);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #17324D 0%, #1F4E6B 55%, #0F2237 100%)" }} />
      <Layer depth={0.4}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={(i * 197) % 1080} cy={640 + ((i * 131) % 600)} r={70 + (i % 3) * 24} fill="#FFFFFF" opacity={0.05} />)}
        </svg>
      </Layer>
      <Layer depth={1.0}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[0, 1].map((row) => {
            const y0 = 690 + row * 290;
            return (
              <g key={row}>
                <path d={`M -20 ${y0 - 30} Q 540 ${y0 + 40} 1100 ${y0 - 30}`} stroke="#D8C9A3" strokeWidth={6} fill="none" />
                {Array.from({ length: 3 }, (_, i) => {
                  const px = 90 + i * 330 + (row ? 70 : 0);
                  const sag = 30 * Math.sin((px / 1080) * Math.PI);
                  const sw = 6 * Math.sin(t * 1.7 + i + row);
                  return (
                    <g key={i} transform={`translate(${px} ${y0 - 18 + sag}) rotate(${sw} 0 0)`}>
                      <rect x={0} y={0} width={240 * drop} height={160 * drop} fill={cols[(i + row * 3) % cols.length]} stroke={INK} strokeWidth={5} />
                      <rect x={0} y={0} width={240 * drop} height={160 * drop} fill="url(#sheen)" opacity={0.2} />
                    </g>
                  );
                })}
              </g>
            );
          })}
          <Defs />
          {/* width arrow and height arrow on the first flag */}
          <g opacity={mark} stroke={C.kunyit} strokeWidth={7} strokeLinecap="round" fill={C.kunyit}>
            <line x1={90} y1={1000} x2={90 + 240 * mark} y2={1000} />
            <polygon points={`${90 + 240 * mark},988 ${112 + 240 * mark},1000 ${90 + 240 * mark},1012`} stroke="none" />
            <line x1={360} y1={820 + 0 * mark} x2={360} y2={820 + 160 * mark} opacity={0} />
          </g>
          <rect x={470} y={1060} width={0} height={0} />
        </svg>
      </Layer>
    </>
  );
};

// the law: a scroll with a ribbon, Merah Putih 2:3 hanging beside it with its width and height marked
const LawScroll: React.FC = () => {
  const { t } = useShot();
  const open = ramp(t, S.kita + 0.2, S.kita + 1.2);
  const brace = ramp(t, at("kita", "dua") - 0.1, at("kita", "dua") + 0.9);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%, #6C2A2E 0%, #2D1216 75%)" }} />
      <Layer depth={0.45}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 16 }, (_, i) => <line key={i} x1={-50} y1={560 + i * 52} x2={1130} y2={540 + i * 52} stroke="#FFFFFF" strokeWidth={2} opacity={0.06} />)}
        </svg>
      </Layer>
      <Layer depth={1.0}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Defs />
          <Pole x={110} y0={650} y1={1120} />
          <Flag kind="id" x={116} y={684} h={250} t={t} wave={1} />
          {/* width 3 / height 2 markers */}
          <g stroke={C.kunyit} strokeWidth={7} opacity={brace} strokeLinecap="round">
            <line x1={116} y1={974} x2={116 + 375 * brace} y2={974} />
            <line x1={116 + 375 + 26} y1={684} x2={116 + 375 + 26} y2={684 + 250 * brace} />
          </g>
          {/* scroll */}
          <g transform={`translate(810 ${900 + 6 * Math.sin(t * 1.2)}) scale(0.8) rotate(${-3 + 2 * Math.sin(t)})`} opacity={open}>
            <rect x={-170} y={-210} width={340} height={420 * open} rx={14} fill="#F2E3BE" stroke={INK} strokeWidth={6} />
            <rect x={-190} y={-232} width={380} height={44} rx={22} fill="#C98B52" stroke={INK} strokeWidth={6} />
            <rect x={-190} y={188 * open} width={380} height={44} rx={22} fill="#C98B52" stroke={INK} strokeWidth={6} />
            {[-130, -90, -50, 0, 40, 80].map((y, i) => <rect key={i} x={-130} y={y} width={i === 0 ? 150 : 250 - (i % 2) * 60} height={14} rx={7} fill="#8A6A3B" opacity={0.6} />)}
            <circle cx={90} cy={140} r={36} fill="#D9534F" stroke={INK} strokeWidth={5} />
            <text x={0} y={-146} textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight={800} fontSize={44} fill={INK}>UU 24/2009</text>
          </g>
        </svg>
      </Layer>
    </>
  );
};

// the tebak: a dark stage, spotlight, flags on a rail as grey silhouettes shuffling, one of them square
const Stage: React.FC = () => {
  const { t } = useShot();
  const shuffle = Math.sin(t * 1.4);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 44%, #5B3FA0 0%, #251A52 55%, #0E0A24 100%)" }} />
      <Layer depth={0.4}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <polygon points="540,300 120,1300 960,1300" fill="#FFF3C4" opacity={0.1 + 0.05 * Math.sin(t * 2)} />
          {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(i * 211) % 1080} cy={60 + ((i * 131) % 1400)} r={2 + (i % 3)} fill="#FFFFFF" opacity={0.2 + 0.35 * Math.abs(Math.sin(t * 1.3 + i))} />)}
          {Array.from({ length: 22 }, (_, i) => <rect key={`f${i}`} x={0} y={0} width={70 + (i % 3) * 20} height={46 + (i % 3) * 12} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.14} transform={`translate(${(i * 163 + t * 18) % 1180 - 50} ${620 + ((i * 97) % 640)}) rotate(${(i * 23 + t * 14) % 360})`} />)}
        </svg>
      </Layer>
      <Layer depth={1.0}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={60} y={720} width={960} height={12} rx={6} fill="#D8C9A3" stroke={INK} strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => {
            const sq = i === 1;
            const w = sq ? 170 : 220, hh = sq ? 170 : 140;
            const px = 140 + i * 230 + shuffle * 14 * (i % 2 ? 1 : -1);
            return (
              <g key={i} transform={`translate(${px} ${732 + 6 * Math.sin(t * 2 + i)})`}>
                <line x1={0} y1={0} x2={0} y2={-12} stroke="#D8C9A3" strokeWidth={5} />
                <rect x={0} y={0} width={w} height={hh} fill={sq ? "#8E7BC9" : "#6B6A86"} stroke={INK} strokeWidth={5} />
                <rect x={0} y={0} width={w} height={hh} fill="#0E0A24" opacity={0.35} />
              </g>
            );
          })}
          <g transform={`translate(540 1030)`}>
            <circle r={120} fill={C.kunyit} stroke={INK} strokeWidth={8} opacity={0.95} />
            <text x={0} y={52} textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight={800} fontSize={170} fill={INK}>?</text>
          </g>
        </svg>
      </Layer>
    </>
  );
};

// the reveal: Swiss and Vatikan, two perfect squares side by side under spotlights, 1:1 frames, confetti
const Squares: React.FC<{ revealAt: number }> = ({ revealAt }) => {
  const { t } = useShot();
  const pop = ramp(t, revealAt - 0.8, revealAt + 0.3);
  const pop2 = ramp(t, at("reveal", "Vatikan") - 0.1, at("reveal", "Vatikan") + 0.6);
  const h = 370;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 46%, #3FA58F 0%, #1B5A58 55%, #0B2A33 100%)" }} />
      <Layer depth={0.45}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 34 }, (_, i) => <rect key={i} x={(i * 97) % 1080} y={((i * 53 + t * (40 + (i % 5) * 14)) % 900) + 560} width={14} height={14} fill={[C.kunyit, C.toska, C.koral, "#FFFFFF"][i % 4]} opacity={0.75 * pop} transform={`rotate(${i * 37 + t * 120} ${(i * 97) % 1080} ${560})`} />)}
          <polygon points="270,300 120,1200 420,1200" fill="#FFF3C4" opacity={0.1} />
          <polygon points="810,300 660,1200 960,1200" fill="#FFF3C4" opacity={0.1} />
        </svg>
      </Layer>
      <Layer depth={1.0}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Defs />
          <ellipse cx={540} cy={1150} rx={460} ry={30} fill="#000000" opacity={0.35} />
          <g transform={`translate(${100 + h / 2} ${810}) scale(${0.3 + 0.7 * pop}) translate(${-h / 2} ${-h / 2})`} opacity={pop}>
            <Flag kind="ch" x={0} y={0} h={h} t={t} wave={0.6} />
            <rect x={-18} y={-18} width={h + 36} height={h + 36} fill="none" stroke={C.kunyit} strokeWidth={7} strokeDasharray="20 12" />
          </g>
          <g transform={`translate(${600 + h / 2} ${810}) scale(${0.3 + 0.7 * pop2}) translate(${-h / 2} ${-h / 2})`} opacity={pop2}>
            <Flag kind="va" x={0} y={0} h={h} t={t + 0.7} wave={0.6} />
            <rect x={-18} y={-18} width={h + 36} height={h + 36} fill="none" stroke={C.kunyit} strokeWidth={7} strokeDasharray="20 12" />
          </g>
        </svg>
      </Layer>
    </>
  );
};

// Swiss infantry of old: pikemen as paper silhouettes with a square banner, rolling hills at dusk
const Pikemen: React.FC = () => {
  const { t } = useShot();
  const march = ramp(t, S.swiss, S.swiss + 1.2);
  const man = (x: number, y: number, s: number, i: number, banner: boolean) => (
    <g key={i} transform={`translate(${x + (1 - march) * -200} ${y + 5 * Math.abs(Math.sin(t * 3 + i))}) scale(${s})`}>
      <rect x={34} y={-420} width={9} height={470} fill="#8A6A3B" stroke={INK} strokeWidth={3} />
      {banner ? (
        <g transform="translate(43 -418)"><Flag kind="ch" x={0} y={0} h={110} t={t + i} wave={1.2} /></g>
      ) : (
        <polygon points="34,-420 38.5,-460 43,-420" fill="#CFD6DE" stroke={INK} strokeWidth={3} />
      )}
      <circle cx={0} cy={-120} r={30} fill="#E6B88A" stroke={INK} strokeWidth={5} />
      <path d="M -34 -128 Q 0 -190 34 -128 Z" fill="#7A8794" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -44 -84 L 44 -84 L 38 40 L -38 40 Z" fill="#B0443A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-34} y={40} width={26} height={90} fill="#3A3F58" stroke={INK} strokeWidth={5} />
      <rect x={8} y={40} width={26} height={90} fill="#3A3F58" stroke={INK} strokeWidth={5} />
    </g>
  );
  return (
    <>
      <Sky rays={false} warm />
      <Layer depth={0.7}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d="M -40 1000 Q 200 880 420 960 Q 660 1040 880 930 Q 1020 880 1120 940 L 1120 1300 L -40 1300 Z" fill="#4A5D7A" stroke={INK} strokeWidth={5} />
        </svg>
      </Layer>
      <Layer depth={1.0}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Defs />
          <path d="M -40 1080 Q 300 1000 540 1060 Q 800 1120 1120 1040 L 1120 1320 L -40 1320 Z" fill="#2F4A3E" stroke={INK} strokeWidth={5} />
          {man(250, 1030, 0.85, 0, false)}
          {man(540, 1070, 1.0, 1, true)}
          {man(830, 1030, 0.85, 2, false)}
        </svg>
      </Layer>
    </>
  );
};

// Nepal: the Himalaya behind, the flag big, its two triangles lit one after the other
const NepalScene: React.FC = () => {
  const { t } = useShot();
  const h = 500;
  const a = ramp(t, S.nepal, S.nepal + 0.9);
  const lit1 = ramp(t, at("nepal", "dua") - 0.1, at("nepal", "dua") + 0.3);
  const lit2 = ramp(t, at("nepal", "segitiga") - 0.1, at("nepal", "segitiga") + 0.3);
  const u = h / 1.2185;
  const x = 340, y = 640 + (1 - a) * 60;
  return (
    <>
      <Sky rays={false} peaks />
      <Layer depth={1.0}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <ellipse cx={540} cy={1180} rx={300} ry={24} fill="#000000" opacity={0.3} />
          <Pole x={x - 9} y0={y - 50} y1={1150} />
          <g opacity={a}>
            <NepalArt x={x} y={y} h={h} t={t} />
            <polygon points={[[0, 0], [0.82, 0.62], [0, 0.62]].map(([p, q]) => `${x + p * u},${y + q * u}`).join(" ")} fill={C.kunyit} opacity={0.35 * lit1} />
            <polygon points={[[0.4, 0.62], [0.82, 1.2185], [0, 1.2185], [0, 0.62]].map(([p, q]) => `${x + p * u},${y + q * u}`).join(" ")} fill={C.toska} opacity={0.4 * lit2} />
            <text x={x + 0.22 * u} y={y + 0.27 * u} textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight={800} fontSize={70} fill="#FFFFFF" stroke={INK} strokeWidth={5} paintOrder="stroke" opacity={lit1}>1</text>
            <text x={x + 0.22 * u} y={y + 0.98 * u} textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight={800} fontSize={70} fill="#FFFFFF" stroke={INK} strokeWidth={5} paintOrder="stroke" opacity={lit2}>2</text>
          </g>
        </svg>
      </Layer>
    </>
  );
};

// the ending: the five flags at one height, true ratios, on a shelf
const Shelf: React.FC = () => {
  const { t } = useShot();
  const kinds: Kind[] = ["id", "mc", "ch", "va", "np"];
  const h = 130;
  const gap = 30;
  const ws = kinds.map((k) => flagW(k, h));
  const total = ws.reduce((a, b) => a + b, 0) + gap * 4;
  let cx = 540 - total / 2;
  return (
    <>
      <Sky rays />
      <Layer depth={1.0}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Defs />
          <rect x={30} y={880 + h + 20} width={1020} height={26} rx={10} fill="#A66F37" stroke={INK} strokeWidth={5} />
          {kinds.map((k, i) => {
            const px = cx;
            cx += ws[i] + gap;
            const pop = ramp(t, S.question + 0.1 + i * 0.12, S.question + 0.7 + i * 0.12);
            return (
              <g key={k} transform={`translate(0 ${(1 - pop) * -80})`} opacity={pop}>
                <line x1={px + ws[i] / 2} y1={880 - 50} x2={px + ws[i] / 2} y2={880} stroke="#D8C9A3" strokeWidth={5} />
                {k === "np" ? <NepalArt x={px} y={880} h={h} t={t + i} /> : <Flag kind={k} x={px} y={880} h={h} t={t + i} wave={0.7} />}
              </g>
            );
          })}
        </svg>
      </Layer>
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <Shot from={B[0]} to={B[1]} look="title" first move="push" amount={0.5} bg="linear-gradient(180deg, #2E86C9 0%, #DFF4FF 100%)">
      <Sky />
      <HookFlag />
      <Grade tint="rgba(255,213,79,0.10)" strength={0.5} />
    </Shot>
    <Shot from={B[1]} to={B[2]} look="paper" enter="slide" move="panL" amount={0.5} bg="linear-gradient(180deg, #17324D 0%, #0F2237 100%)">
      <Bunting />
      <Grade tint="rgba(255,213,79,0.08)" strength={0.5} />
    </Shot>
    <Shot from={B[2]} to={B[3]} look="relief" enter="rise" move="drift" amount={0.5} bg="linear-gradient(180deg, #6C2A2E 0%, #2D1216 100%)">
      <LawScroll />
      <Grade tint="rgba(255,176,0,0.10)" strength={0.5} />
    </Shot>
    <SplitScene from={B[3]} to={B[4]} enter="wipe" move="push"
      left={{ title: "Indonesia", flag: "id", color: C.koral, value: 67, unit: "%", bar: 67 }}
      right={{ title: "Monako", flag: "mc", color: C.kunyit, value: 80, unit: "%", bar: 80 }} countAt={S.monako + 0.9} />
    <Shot from={B[4]} to={B[5]} look="numbers" enter="iris" move="pull" amount={0.4} bg="linear-gradient(180deg, #251A52 0%, #0E0A24 100%)">
      <Stage />
      <Grade tint="rgba(255,176,0,0.08)" strength={0.5} />
    </Shot>
    <Shot from={B[5]} to={B[6]} look="beforeAfter" enter="zoom" move="push" amount={0.5} bg="linear-gradient(180deg, #123B3C 0%, #081B22 100%)">
      <Squares revealAt={S.reveal} />
      <Grade tint="rgba(255,213,79,0.10)" strength={0.5} />
    </Shot>
    <Shot from={B[6]} to={B[7]} look="paper" enter="fade" move="pull" amount={0.5} bg="linear-gradient(180deg, #2A2350 0%, #2B3A67 100%)" cuts={[at("swiss", "panji") - 0.1]}>
      <Pikemen />
      <Grade tint="rgba(255,138,76,0.10)" strength={0.5} />
    </Shot>
    <Shot from={B[7]} to={B[8]} look="map" enter="slide" move="rise" amount={0.5} bg="linear-gradient(180deg, #2E86C9 0%, #DFF4FF 100%)" cuts={[at("nepal", "bentuknya") - 0.1]}>
      <NepalScene />
      <Grade tint="rgba(255,213,79,0.08)" strength={0.5} />
    </Shot>
    <Shot from={B[8]} to={B[9]} look="split" enter="fade" move="drift" amount={0.5} bg="linear-gradient(180deg, #2E86C9 0%, #DFF4FF 100%)">
      <Shelf />
      <Grade tint="rgba(255,213,79,0.10)" strength={0.5} />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "bendera Swiss berkibar di tiang, bentuknya persegi sempurna, bingkai kotak digambar di sekelilingnya" },
  { line: ["umum"], shows: "deretan bendera persegi panjang bergantung di tali, hampir semua bendera di dunia lebih lebar daripada tinggi" },
  { line: ["kita"], shows: "bendera Merah Putih kita dua banding tiga di tiang, gulungan undang-undang Pasal 4 di sampingnya" },
  { line: ["monako"], shows: "layar terbelah: bendera Monako dan Merah Putih kita, batang tinggi bendera dibanding lebarnya, ukurannya hampir kotak" },
  { line: ["tebak"], shows: "panggung gelap, bendera bergantung di rel, tanda tanya besar, negara mana benderanya kotak" },
  { line: ["reveal"], shows: "bendera Swiss dan Vatikan sama-sama persegi dalam bingkai, cuma dua di seluruh dunia" },
  { line: ["swiss"], shows: "pasukan Swiss zaman dulu membawa panji kotak, kotaknya berasal dari panji pasukan mereka" },
  { line: ["nepal"], shows: "bendera Nepal di depan pegunungan, bentuknya dua segitiga, bukan persegi panjang" },
  { line: ["question", "tulis"], shows: "lima bendera berjajar di rak, kamu paling hafal bendera negara mana, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels that show spoken words: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [S.kita - 0.05, at("kita", "tiga,") + 0.35],
  [S.monako - 0.05, at("monako", "mirip") + 0.1],
  [S.reveal - 0.05, E.reveal + 0.1],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Swiss"), name: "impact" as const },
  { at: at("reveal", "Vatikan"), name: "hit" as const },
  { at: at("monako", "hampir"), name: "pop" as const },
  { at: at("nepal", "segitiga"), name: "boing" as const },
  { at: at("kita", "dua"), name: "pop" as const },
  { at: at("tebak", "kotak?"), name: "whoosh" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
const FloatFlags: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const t = useT();
  if (t < from || t > to) return null;
  return (
    <svg width={W} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 18 }, (_, i) => <rect key={i} x={0} y={0} width={60 + (i % 3) * 18} height={40 + (i % 3) * 12} fill={i % 2 ? "#FFE9A8" : "#FFFFFF"} opacity={0.18} stroke="#FFFFFF" strokeWidth={2} transform={`translate(${(i * 149 + t * 22) % 1180 - 60} ${620 + ((i * 89 + t * 10) % 520)}) rotate(${(i * 31 + t * 16) % 360})`} />)}
    </svg>
  );
};
export const Overlays: React.FC = () => (
  <>
    <FloatFlags from={B[3]} to={B[4]} />
    {/* HOOK */}
    <Headline x={W / 2} y={400} from={0.05} to={B[1]} size={100} color={C.kunyit}>Bendera kotak?!</Headline>
    <Pill x={W / 2} y={190} from={0.9} to={B[1]} size={TXT} bg={C.toska}>Bentuk bendera</Pill>
    <Pill x={W / 2} y={1140} from={at("hook", "bentuknya")} to={B[1]} size={TXT} bg={C.krim}>Sisi sama panjang</Pill>
    <Stamp x={W / 2} y={1260} from={at("hook", "sempurna?!")} to={B[1]} color={C.koral} size={68}>Serius?!</Stamp>

    {/* UMUM */}
    <Pill x={W / 2} y={190} from={S.umum + 0.1} to={B[2]} size={TXT} bg={C.krim}>Bentuk bendera umumnya</Pill>
    <Headline x={W / 2} y={400} from={at("umum", "lebih")} to={B[2]} size={100} color={C.kunyit}>Lebar &gt; tinggi</Headline>
    <Stamp x={W / 2} y={1230} from={at("umum", "tinggi.")} to={B[2]} color={C.toska} size={64}>Biasa banget</Stamp>

    {/* KITA */}
    <Pill x={W / 2} y={190} from={S.kita + 0.1} to={B[3]} size={TXT} bg={C.toska}>Merah Putih kita</Pill>
    <Headline x={W / 2} y={400} from={at("kita", "dua")} to={B[3]} size={150} color={C.kunyit}>2 : 3</Headline>
    <Stamp x={W / 2} y={1260} from={at("kita", "diatur")} to={B[3]} color={C.koral} size={64}>Diatur hukum</Stamp>

    {/* MONAKO */}
    <Pill x={W / 2} y={190} from={S.monako + 0.1} to={at("monako", "mirip")} size={TXT} bg={C.krim}>Tinggi dibanding lebar</Pill>
    <Pill x={W / 2} y={190} from={at("monako", "mirip")} to={at("monako", "hampir")} size={TXT} bg={C.toska}>Sama-sama merah putih</Pill>
    <Pill x={W / 2} y={540} from={at("monako", "ukurannya")} to={at("monako", "hampir")} size={TXT} bg={C.kunyit}>Beda ukuran!</Pill>
    <Pill x={W / 2} y={190} from={at("monako", "hampir")} to={B[4]} size={TXT} bg={C.koral} fg={C.putih}>Nyaris kotak!</Pill>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal - 0.05} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={400} from={at("tebak", "Coba")} to={S.reveal - 0.05} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1260} from={at("tebak", "mana")} to={S.reveal - 0.05} color={C.kunyit} size={72}>Tebakanmu?</Stamp>

    {/* REVEAL */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[6]} size={TXT} bg={C.toska}>Bentuk 1 : 1</Pill>
    <Headline x={W / 2} y={400} from={at("reveal", "Cuma")} to={B[6]} size={150} color={C.kunyit}>CUMA DUA!</Headline>
    <Stamp x={W / 2} y={1260} from={at("reveal", "seluruh")} to={B[6]} color={C.kunyit} size={80}>WOW!</Stamp>

    {/* SWISS */}
    <Pill x={W / 2} y={190} from={S.swiss + 0.1} to={B[7]} size={TXT} bg={C.krim}>Asal bentuknya</Pill>
    <Headline x={W / 2} y={400} from={at("swiss", "berasal")} to={B[7]} size={100} color={C.kunyit}>Dari panji perang</Headline>
    <Pill x={W / 2} y={1150} from={at("swiss", "pasukan")} to={B[7]} size={TXT} bg={C.toska}>Pasukan tombak</Pill>
    <Stamp x={W / 2} y={1270} from={at("swiss", "zaman")} to={B[7]} color={C.koral} size={64}>Tradisi lama!</Stamp>

    {/* NEPAL */}
    <Pill x={W / 2} y={190} from={S.nepal + 0.1} to={B[8]} size={TXT} bg={C.toska}>Bentuk paling beda</Pill>
    <Pill x={W / 2} y={1150} from={at("nepal", "bukan")} to={B[8]} size={TXT} bg={C.krim}>Satu-satunya di dunia</Pill>
    <Headline x={W / 2} y={400} from={at("nepal", "bentuknya")} to={B[8]} size={120} color={C.kunyit}>NEPAL</Headline>
    <Stamp x={W / 2} y={1260} from={at("nepal", "segitiga!")} to={B[8]} color={C.koral} size={72}>Unik banget!</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={380} from={S.question + 0.15} to={QEND} size={96}>Hafal bendera?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.toska}>Hafal semua</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Baru belajar</Pill>
    <Pill x={W / 2} y={1270} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep049: React.FC = () => {
  const icons = [S.umum + 0.1, S.kita + 0.1, at("kita", "dua"), S.monako + 0.1, at("monako", "empat"), at("tebak", "Coba"), at("reveal", "Cuma"), S.swiss + 0.1, S.nepal + 0.1, S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "seluruh"), at("monako", "hampir"), at("nepal", "segitiga!")];
  const zooms = B.slice(0, 9);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep049.wav" voiceLufs={-16.3} words={captions} track={EP049_TRACK} seconds={EP049_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP049_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

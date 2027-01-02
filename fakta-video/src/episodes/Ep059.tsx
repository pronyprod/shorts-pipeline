// Episode 59 (geography, bank V19): Pulau Sebatik, one island split between Indonesia and Malaysia, no fence, only concrete markers.
// Scenes: the island with a glowing line and two flags (hook) > map zoom to Sebatik > an old map with the 1891 line drawn >
// a normal border with fence, booth and barrier > the island with a "?" on the line, reveal wipes to a concrete marker >
// the marker and a crossed-out booth > a village with people (57.000) > the island at dusk with two flags > the marker at dusk.
// All pictures drawn by us.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { Grade, Layer, MapZoomScene, Shot, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep059-captions.json";
import timing from "./ep059-timing.json";
import { KEYS, type SegmentId } from "./ep059-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP059_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP059_TRACK = pickTrack(59, EP059_SECONDS);

const TXT = 54;
const QEND = EP059_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.context - 0.3, S.garis - 0.3, S.biasa - 0.3, S.tebak - 0.3, S.tugu - 0.3, S.warga - 0.3, S.today - 0.3, S.question - 0.3, QEND];
const SEBATIK: [number, number] = [117.78, 4.07];

const WHITE = "#FFFFFF";
const MY_RED = "#CC0001";
const MY_BLUE = "#010066";
const MY_YELLOW = "#FFCC00";
const ID_RED = "#CE1126";

// ---- flag designs, drawn in a w x h box
type Draw = (w: number, h: number) => React.ReactNode;
const indonesia: Draw = (w, h) => (
  <>
    <rect x={0} y={0} width={w} height={h / 2 + 0.5} fill={ID_RED} />
    <rect x={0} y={h / 2} width={w} height={h / 2} fill={WHITE} />
  </>
);
const star14 = (cx: number, cy: number, r1: number, r2: number) =>
  Array.from({ length: 28 }, (_, i) => {
    const a = (i * Math.PI) / 14 - Math.PI / 2;
    const r = i % 2 === 0 ? r1 : r2;
    return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
// Malaysia: 14 red and white stripes (red on top), blue canton over the top 8 stripes, yellow crescent and 14-point star
const malaysia: Draw = (w, h) => {
  const sh = h / 14;
  const cw = w / 2;
  const ch = sh * 8;
  const cx = cw * 0.4;
  const cy = ch / 2;
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={0} y={i * sh} width={w} height={sh + 0.5} fill={i % 2 === 0 ? MY_RED : WHITE} />)}
      <rect x={0} y={0} width={cw} height={ch} fill={MY_BLUE} />
      <circle cx={cx} cy={cy} r={ch * 0.3} fill={MY_YELLOW} />
      <circle cx={cx + ch * 0.09} cy={cy} r={ch * 0.24} fill={MY_BLUE} />
      <polygon points={star14(cx + ch * 0.36, cy, ch * 0.2, ch * 0.09)} fill={MY_YELLOW} />
    </>
  );
};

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
    <rect x={x - 7} y={top} width={14} height={bottom - top} rx={7} fill="#C9B88A" stroke={C.tinta} strokeWidth={4} />
    <circle cx={x} cy={top - 6} r={12} fill={C.kunyit} stroke={C.tinta} strokeWidth={4} />
  </g>
);

const ISLAND = "M 170 880 C 190 760 350 690 520 715 C 660 690 830 730 890 820 C 950 905 850 1010 700 1020 C 560 1050 400 1030 280 985 C 205 955 160 925 170 880 Z";
const LINE_Y = 868;

// ---- the sea with ripples and light, seen from above
const Sea: React.FC<{ t: number; dusk?: boolean }> = ({ t, dusk }) => {
  const a = dusk ? ["#1B2A5E", "#4B3A86"] : ["#0E6E9E", "#3DC2C9"];
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${a[0]} 0%, ${a[1]} 100%)` }} />
        <div style={{ position: "absolute", left: 120, top: 520, width: 840, height: 700, borderRadius: 420, background: `radial-gradient(circle, ${dusk ? "rgba(255,150,100,0.35)" : "rgba(255,255,255,0.30)"} 0%, rgba(255,255,255,0) 70%)` }} />
      </Layer>
      <Layer depth={0.6}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 26 }, (_, i) => {
            const x = ((i * 157 + t * (10 + (i % 4) * 5)) % 1300) - 120;
            const y = 330 + ((i * 97) % 1150);
            return <path key={i} d={`M ${x} ${y} q 30 -12 60 0 t 60 0`} fill="none" stroke={`rgba(255,255,255,${dusk ? 0.22 : 0.4})`} strokeWidth={5} strokeLinecap="round" />;
          })}
        </svg>
      </Layer>
    </>
  );
};

// ---- the island from above: green land, sandy rim, a glowing border line, two flags (north Malaysia, south Indonesia)
const Island: React.FC<{ dusk?: boolean; line?: boolean; mystery?: boolean; flags?: boolean; id: string }> = ({ dusk, line = true, mystery, flags = true, id }) => {
  const { t } = useShot();
  const pulse = 0.6 + 0.4 * Math.sin(t * 4);
  return (
    <>
      <Sea t={t} dusk={dusk} />
      <Layer depth={0.9}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
          <g transform="translate(540,870) scale(1.2) translate(-540,-870)">
          <path d={ISLAND} fill="none" stroke={dusk ? "rgba(120,110,200,0.35)" : "rgba(150,240,225,0.45)"} strokeWidth={120} />
          <path d={ISLAND} fill="none" stroke={dusk ? "rgba(140,130,220,0.35)" : "rgba(190,250,235,0.55)"} strokeWidth={60} />
          {[[120, 1110, 1], [880, 690, -1], [930, 1090, 1]].map(([bx, by, d], i) => (
            <g key={i} transform={`translate(${bx},${by + Math.sin(t * 2 + i) * 5}) scale(${d},1)`}>
              <path d="M -46 0 L 46 0 L 32 22 L -32 22 Z" fill={["#C2452D", "#F4EBD3", "#3E7CB1"][i]} stroke={C.tinta} strokeWidth={5} />
              <path d="M 0 0 L 0 -50 L 26 -6 Z" fill="#FFF4E0" stroke={C.tinta} strokeWidth={4} />
              <path d="M -60 28 q 30 -10 60 0 t 60 0" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={4} />
            </g>
          ))}
          <clipPath id={`isl-${id}`}>
            <path d={ISLAND} />
          </clipPath>
          <path d={ISLAND} transform="translate(0,14)" fill="rgba(0,20,40,0.35)" />
          <path d={ISLAND} fill="#EBD9A0" stroke={C.tinta} strokeWidth={8} />
          <path d={ISLAND} fill="none" stroke="#EBD9A0" strokeWidth={6} transform="translate(540,870) scale(0.93) translate(-540,-870)" />
          <g clipPath={`url(#isl-${id})`}>
            <g transform="translate(540,870) scale(0.93) translate(-540,-870)">
              <path d={ISLAND} fill={dusk ? "#2F6A43" : "#4FA34B"} />
              {Array.from({ length: 18 }, (_, i) => (
                <g key={i}>
                  <circle cx={230 + ((i * 131) % 620)} cy={730 + ((i * 89) % 260)} r={38 + (i % 3) * 8} fill={dusk ? "#214F34" : "#3B8C3F"} />
                  <circle cx={226 + ((i * 131) % 620)} cy={722 + ((i * 89) % 260)} r={24 + (i % 3) * 6} fill={dusk ? "#2C6A43" : "#5DB85A"} />
                </g>
              ))}
            </g>
            <rect x={0} y={600} width={W} height={LINE_Y - 600} fill="rgba(1,0,102,0.20)" />
            <rect x={0} y={LINE_Y} width={W} height={500} fill="rgba(206,17,38,0.20)" />
          </g>
          {line && (
            <g>
              <path d={`M 120 ${LINE_Y} L 960 ${LINE_Y}`} stroke={C.kunyit} strokeWidth={16} strokeLinecap="round" opacity={0.25 + 0.35 * pulse} />
              <path d={`M 120 ${LINE_Y} L 960 ${LINE_Y}`} stroke={C.krim} strokeWidth={7} strokeDasharray="26 18" strokeLinecap="round" />
            </g>
          )}
          {mystery && (
            <g transform={`translate(540,${LINE_Y}) scale(${1 + 0.06 * Math.sin(t * 5)})`}>
              <circle r={64} fill="#3A3F52" stroke={C.kunyit} strokeWidth={8} />
              <text y={36} textAnchor="middle" fontSize={100} fontWeight={800} fill="#FFF4E0" fontFamily="Plus Jakarta Sans, sans-serif">?</text>
            </g>
          )}
          {flags && (
            <g style={{ filter: "drop-shadow(6px 8px 0 rgba(10,30,60,0.35))" }}>
              <Pole x={330} top={690} bottom={860} />
              <WaveFlag id={`fm-${id}`} x={337} y={700} w={170} h={113} t={t} draw={malaysia} amp={6} />
              <Pole x={610} top={905} bottom={1040} />
              <WaveFlag id={`fi-${id}`} x={617} y={915} w={170} h={113} t={t} draw={indonesia} amp={6} />
            </g>
          )}
          </g>
        </svg>
      </Layer>
      <Grade tint={dusk ? "rgba(255,120,90,0.10)" : "rgba(255,230,160,0.06)"} />
    </>
  );
};

// ---- the concrete marker (tugu): a stout pillar in the grass with a plate on it
const Marker: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={130} ry={20} fill="rgba(10,30,10,0.4)" />
    <path d="M -70 0 L -58 -330 L 58 -330 L 70 0 Z" fill="#B9B6AE" stroke={C.tinta} strokeWidth={8} />
    <path d="M -58 -330 L -22 -330 L -30 0 L -70 0 Z" fill="rgba(255,255,255,0.35)" />
    <path d="M 22 -330 L 58 -330 L 70 0 L 34 0 Z" fill="rgba(0,0,0,0.18)" />
    <rect x={-76} y={-372} width={152} height={48} rx={8} fill="#CFCCC4" stroke={C.tinta} strokeWidth={8} />
    <rect x={-34} y={-250} width={68} height={86} rx={6} fill="#6E6A60" stroke={C.tinta} strokeWidth={5} />
    <rect x={-22} y={-236} width={44} height={14} rx={3} fill="rgba(255,255,255,0.5)" />
    <rect x={-22} y={-212} width={44} height={14} rx={3} fill="rgba(255,255,255,0.35)" />
    <path d="M -58 -330 L -70 0" stroke="rgba(0,0,0,0.0)" />
  </g>
);

// jungle edge with palms, used behind the marker and the village
const PalmRow: React.FC<{ t: number; dusk?: boolean }> = ({ t, dusk }) => (
  <>
    {[60, 250, 840, 1010].map((x, i) => (
      <g key={x} transform={`translate(${x},${1000 + (i % 2) * 20}) rotate(${Math.sin(t * 1.2 + i) * 1.5})`}>
        <path d="M -10 0 Q 10 -170 0 -330" stroke="#6B4A2A" strokeWidth={26} fill="none" strokeLinecap="round" />
        {[-70, -35, 0, 35, 70].map((a) => (
          <path key={a} transform={`translate(0,-330) rotate(${a})`} d="M 0 0 Q 30 -90 0 -160 Q -30 -90 0 0 Z" fill={dusk ? "#21603A" : "#3FA14A"} stroke={C.tinta} strokeWidth={5} />
        ))}
      </g>
    ))}
  </>
);

// ---- the marker at the border, with a flag on each side; `dusk` for the ending
const MarkerScene: React.FC<{ dusk?: boolean; cross?: boolean; id: string }> = ({ dusk, cross, id }) => {
  const { t } = useShot();
  const sky = dusk ? ["#3A2F7A", "#FF9A5C"] : ["#4FA3E0", "#FFF1CF"];
  const grass = dusk ? ["#2F5A3E", "#1E3A34"] : ["#6DBE55", "#3F8F3F"];
  const k = ramp(t, 0.5, 1.0);
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1500, background: `linear-gradient(180deg, ${sky[0]} 0%, ${sky[1]} 100%)` }} />
        <div style={{ position: "absolute", left: 600, top: 470, width: 380, height: 380, borderRadius: 190, background: `radial-gradient(circle, ${dusk ? "rgba(255,150,90,0.9)" : "rgba(255,246,200,0.95)"} 0%, rgba(255,220,140,0) 70%)` }} />
      </Layer>
      <Layer depth={0.7}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
          <path d="M -50 900 Q 200 820 420 880 T 800 850 T 1130 880 L 1130 1100 L -50 1100 Z" fill={dusk ? "#1E3A34" : "#3B7F4B"} />
          <rect x={-50} y={1000} width={W + 100} height={520} fill={grass[0]} />
          <path d="M -50 1250 Q 500 1130 1130 1250 L 1130 1330 Q 500 1220 -50 1330 Z" fill={dusk ? "#3B3A4E" : "#CDBE94"} opacity={0.85} />
          <PalmRow t={t} dusk={dusk} />
          {!cross && <g style={{ filter: "drop-shadow(8px 10px 0 rgba(10,30,60,0.3))" }}>
            <Pole x={150} top={700} bottom={1140} />
            <WaveFlag id={`mm-${id}`} x={157} y={730} w={260} h={173} t={t} draw={malaysia} amp={9} />
            <Pole x={930} top={700} bottom={1140} />
            <WaveFlag id={`mi-${id}`} x={673} y={730} w={257} h={171} t={t} draw={indonesia} amp={9} />
          </g>}
          <Marker x={cross ? 780 : 540} y={1130} s={cross ? 0.95 : 1.1} />
          {cross && (
            <g transform={`translate(330,930) scale(${1.1 + 0.4 * k})`} opacity={k}>
              <rect x={-110} y={-80} width={220} height={150} rx={18} fill="#F4EBD3" stroke={C.tinta} strokeWidth={7} />
              <rect x={-80} y={-50} width={70} height={54} rx={6} fill="#7FB8D8" stroke={C.tinta} strokeWidth={5} />
              <path d="M 10 -40 L 80 -40 M 10 -16 L 80 -16 M -80 30 L 80 30" stroke={C.tinta} strokeWidth={8} strokeLinecap="round" />
              <path d="M -130 -100 L 130 90 M 130 -100 L -130 90" stroke={C.koral} strokeWidth={22} strokeLinecap="round" />
            </g>
          )}
        </svg>
      </Layer>
      <Grade tint={dusk ? "rgba(255,120,90,0.10)" : "rgba(255,200,120,0.06)"} />
    </>
  );
};

// ---- an old map on parchment: the island and a ruler-straight line drawn across it (1891)
const OldMap: React.FC<{ drawAt: number }> = ({ drawAt }) => {
  const { t } = useShot();
  const k = ramp(t, drawAt, drawAt + 0.9);
  const flick = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2A1A10 0%, #120A06 100%)" }} />
        <div style={{ position: "absolute", left: 140, top: 500, width: 800, height: 720, borderRadius: 400, background: `radial-gradient(circle, rgba(255,190,100,${0.35 * flick}) 0%, rgba(255,160,60,0) 70%)` }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
        <rect x={100} y={610} width={880} height={520} rx={24} fill="#E8D3A2" stroke={C.tinta} strokeWidth={8} />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M ${120 + i * 62} 626 Q ${140 + i * 62} 870 ${118 + i * 62} 1114`} stroke="rgba(120,80,30,0.12)" strokeWidth={14} fill="none" />)}
        {/* sea hatching */}
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${130 + (i % 4) * 215} ${650 + Math.floor(i / 4) * 160} q 30 -10 60 0 t 60 0`} stroke="rgba(60,90,130,0.5)" strokeWidth={4} fill="none" />)}
        {/* the island, inked */}
        <g transform="translate(-10,-10)">
          <path d={ISLAND} fill="#CDB57A" stroke="#4A3320" strokeWidth={6} />
          {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M ${250 + ((i * 53) % 560)} ${760 + ((i * 37) % 220)} l 14 -18 l 14 18`} stroke="#6B4A2A" strokeWidth={4} fill="none" />)}
        </g>
        {/* latitude line being drawn with a ruler */}
        <path d={`M 120 ${LINE_Y - 10} L ${120 + 840 * k} ${LINE_Y - 10}`} stroke="#B3261E" strokeWidth={9} strokeLinecap="round" />
        <g transform={`translate(${120 + 840 * k},${LINE_Y - 10}) rotate(-35)`}>
          <path d="M 0 0 L 160 -18 L 170 -8 L 0 14 Z" fill="#F4EBD3" stroke={C.tinta} strokeWidth={5} />
          <path d="M 0 0 L -24 20 L 6 8 Z" fill={C.tinta} />
        </g>
        {/* compass rose */}
        <g transform="translate(850,720)">
          <circle r={50} fill="none" stroke="#4A3320" strokeWidth={5} />
          <path d="M 0 -64 L 12 0 L 0 64 L -12 0 Z M -64 0 L 0 12 L 64 0 L 0 -12 Z" fill="#8A6A3A" stroke="#4A3320" strokeWidth={4} />
        </g>
        <g transform="translate(120,1130)">
          <rect x={-18} y={-110} width={36} height={110} rx={6} fill="#FFF4E0" stroke={C.tinta} strokeWidth={5} />
          <ellipse cx={0} cy={-142} rx={10 * flick} ry={26 * flick} fill="#FFB000" stroke={C.tinta} strokeWidth={4} />
        </g>
      </svg>
      <Grade tint="rgba(255,150,60,0.10)" />
    </>
  );
};

// ---- a normal border crossing: road, red-white barrier that lifts, a booth, fences on both sides
const NormalBorder: React.FC = () => {
  const { t } = useShot();
  const lift = -70 * (0.5 + 0.5 * Math.sin(t * 1.6));
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1500, background: "linear-gradient(180deg, #6C8FB8 0%, #F2E3C6 100%)" }} />
        <div style={{ position: "absolute", left: 120, top: 460, width: 840, height: 520, borderRadius: 420, background: "radial-gradient(circle, rgba(255,246,200,0.7) 0%, rgba(255,220,140,0) 70%)" }} />
      </Layer>
      <Layer depth={0.7}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
          <rect x={-50} y={980} width={W + 100} height={540} fill="#7D8A6A" />
          <path d="M 380 1000 L 700 1000 L 930 1400 L 150 1400 Z" fill="#54565F" stroke={C.tinta} strokeWidth={6} />
          <path d="M 540 1020 L 540 1380" stroke="#F4EBD3" strokeWidth={8} strokeDasharray="34 26" />
          {/* mesh fences */}
          {[0, 1].map((side) => (
            <g key={side} transform={side ? "translate(1080,0) scale(-1,1)" : ""}>
              <rect x={0} y={760} width={360} height={260} fill="rgba(40,50,60,0.25)" stroke={C.tinta} strokeWidth={6} />
              {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M ${i * 40} 760 L ${i * 40 + 40} 1020 M ${i * 40 + 40} 760 L ${i * 40} 1020`} stroke="rgba(27,16,40,0.55)" strokeWidth={3} />)}
              {[0, 180, 360].map((x) => <rect key={x} x={x - 8} y={730} width={16} height={300} rx={6} fill="#8A8F99" stroke={C.tinta} strokeWidth={5} />)}
            </g>
          ))}
          {/* booth */}
          <g transform="translate(780,1080)">
            <rect x={-110} y={-230} width={220} height={230} rx={14} fill="#F4EBD3" stroke={C.tinta} strokeWidth={7} />
            <rect x={-130} y={-262} width={260} height={44} rx={10} fill="#B3261E" stroke={C.tinta} strokeWidth={7} />
            <rect x={-80} y={-180} width={160} height={84} rx={8} fill="#7FB8D8" stroke={C.tinta} strokeWidth={6} />
            <circle cx={0} cy={-138} r={22} fill="#E8B48A" stroke={C.tinta} strokeWidth={4} />
            <path d="M -30 -116 Q 0 -150 30 -116 L 30 -96 L -30 -96 Z" fill="#3E5C8A" stroke={C.tinta} strokeWidth={4} />
          </g>
          {/* barrier arm */}
          <g transform="translate(400,1130)">
            <rect x={-26} y={-110} width={52} height={110} rx={10} fill="#8A8F99" stroke={C.tinta} strokeWidth={6} />
            <g transform={`rotate(${lift / 3},0,-80)`}>
              {Array.from({ length: 7 }, (_, i) => <rect key={i} x={i * 60} y={-98} width={60} height={34} fill={i % 2 ? WHITE : "#B3261E"} stroke={C.tinta} strokeWidth={4} />)}
            </g>
          </g>
        </svg>
      </Layer>
      <Grade tint="rgba(255,200,120,0.05)" />
    </>
  );
};

// ---- the island's people: stilt houses, palms, a few villagers on the beach, warm light
const Village: React.FC = () => {
  const { t } = useShot();
  const folks = [170, 300, 430, 560, 690, 820, 930];
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1500, background: "linear-gradient(180deg, #55B4E6 0%, #FFE9B8 100%)" }} />
        <div style={{ position: "absolute", left: 620, top: 470, width: 380, height: 380, borderRadius: 190, background: "radial-gradient(circle, rgba(255,246,200,0.95) 0%, rgba(255,220,140,0) 70%)" }} />
      </Layer>
      <Layer depth={0.7}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
          {[0, 1, 2, 3].map((k) => (
            <g key={k} transform={`translate(${((k * 330 + t * (8 + k * 3)) % 1300) - 150},${560 + (k % 2) * 110})`} opacity={0.8}>
              <ellipse cx={0} cy={0} rx={110} ry={34} fill="#FFFFFF" />
              <ellipse cx={-60} cy={12} rx={70} ry={26} fill="#FFFFFF" />
              <ellipse cx={70} cy={14} rx={80} ry={26} fill="#FFFFFF" />
            </g>
          ))}
          <path d="M -50 820 Q 200 700 430 790 T 800 760 T 1130 800 L 1130 1100 L -50 1100 Z" fill="#5E9E78" />
          <path d="M -50 880 Q 300 820 620 870 T 1130 850 L 1130 1100 L -50 1100 Z" fill="#3B8C4B" />
          <rect x={-50} y={1040} width={W + 100} height={150} fill="#EBD9A0" />
          <rect x={-50} y={1190} width={W + 100} height={330} fill="#2E9BC4" />
          {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${(i * 170 + t * 20) % 1200 - 60} ${1240 + (i % 3) * 50} q 30 -10 60 0 t 60 0`} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={5} />)}
          <PalmRow t={t} />
          {[220, 520, 820].map((x, i) => (
            <g key={x} transform={`translate(${x},${1010 + (i % 2) * 20})`}>
              <rect x={-70} y={-60} width={12} height={70} fill="#6B4A2A" />
              <rect x={58} y={-60} width={12} height={70} fill="#6B4A2A" />
              <rect x={-90} y={-130} width={180} height={76} rx={6} fill={["#E8C48A", "#D98B6A", "#9FC9A4"][i]} stroke={C.tinta} strokeWidth={6} />
              <path d="M -110 -130 L 0 -210 L 110 -130 Z" fill="#8A3B2C" stroke={C.tinta} strokeWidth={6} />
              <rect x={-20} y={-112} width={40} height={50} rx={5} fill="#5A3826" />
            </g>
          ))}
          {folks.map((x, i) => {
            const bob = Math.sin(t * 3 + i) * 4;
            return (
              <g key={x} transform={`translate(${x},${1140 + (i % 2) * 24 + bob})`}>
                <ellipse cx={0} cy={50} rx={26} ry={7} fill="rgba(0,0,0,0.2)" />
                <rect x={-14} y={-4} width={28} height={50} rx={12} fill={[C.koral, C.toska, C.kunyit][i % 3]} stroke={C.tinta} strokeWidth={4} />
                <circle cx={0} cy={-22} r={16} fill={["#E8B48A", "#C98B5E", "#F0C9A0"][i % 3]} stroke={C.tinta} strokeWidth={4} />
              </g>
            );
          })}
        </svg>
      </Layer>
      <Grade tint="rgba(255,200,120,0.07)" />
    </>
  );
};

// ---- tebak: the island with a "?" on the line; the reveal wipes to the concrete marker
const TebakReveal: React.FC<{ revealAt: number }> = ({ revealAt }) => {
  const { t } = useShot();
  const k = ramp(t, revealAt, revealAt + 0.6);
  return (
    <>
      <Island id="tq" mystery flags={false} />
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>
        <MarkerScene id="tr" />
      </div>
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <Shot from={B[0]} to={B[1]} look="relief" first enter="zoom" move="push" amount={0.5} bg="linear-gradient(180deg, #0E6E9E 0%, #3DC2C9 100%)">
      <Island id="hk" />
    </Shot>
    <MapZoomScene from={B[1]} to={B[2]} target={SEBATIK} startKm={22000} endKm={420} zoomShare={0.85} highlight={["IDN", "MYS"]} pins={[{ at: SEBATIK, text: "Di sini", from: at("context", "Sebatik") + 0.2, dy: -110 }]} />
    <Shot from={B[2]} to={B[3]} look="timeline" enter="fade" move="push" amount={0.4} bg="linear-gradient(180deg, #2A1A10 0%, #120A06 100%)">
      <OldMap drawAt={at("garis", "ditarik")} />
    </Shot>
    <Shot from={B[3]} to={B[4]} look="split" enter="slide" move="pull" amount={0.5} bg="linear-gradient(180deg, #6C8FB8 0%, #F2E3C6 100%)">
      <NormalBorder />
    </Shot>
    <Shot from={B[4]} to={B[5]} look="numbers" enter="wipe" move="push" amount={0.5} bg="linear-gradient(180deg, #0E6E9E 0%, #3DC2C9 100%)" cuts={[at("reveal", "Cuma") - 0.1]}>
      <TebakReveal revealAt={at("reveal", "Cuma")} />
    </Shot>
    <Shot from={B[5]} to={B[6]} look="title" enter="rise" move="pull" amount={0.4} bg="linear-gradient(180deg, #4FA3E0 0%, #FFF1CF 100%)">
      <MarkerScene id="tg" cross />
    </Shot>
    <Shot from={B[6]} to={B[7]} look="relief" enter="slide" move="drift" amount={0.5} bg="linear-gradient(180deg, #55B4E6 0%, #FFE9B8 100%)">
      <Village />
    </Shot>
    <Shot from={B[7]} to={B[8]} look="split" enter="iris" move="pull" amount={0.5} bg="linear-gradient(180deg, #1B2A5E 0%, #4B3A86 100%)">
      <Island id="td" dusk />
    </Shot>
    <Shot from={B[8]} to={B[9]} look="timeline" enter="fade" move="drift" amount={0.5} bg="linear-gradient(180deg, #3A2F7A 0%, #FF9A5C 100%)" cuts={[at("tulis", "Tulis")]}>
      <MarkerScene id="qd" dusk />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "pulau dari atas dengan garis putus-putus bercahaya di tengah, bendera Malaysia di utara dan bendera Indonesia di selatan, satu pulau dibagi dua negara" },
  { line: ["context"], shows: "peta zoom ke Pulau Sebatik di Kalimantan Utara dekat Tawau, Indonesia dan Malaysia menyala" },
  { line: ["garis"], shows: "peta tua di perkamen dengan garis lurus ditarik melintasi pulau, tahun seribu delapan ratus sembilan puluh satu" },
  { line: ["biasa"], shows: "pos perbatasan biasa dengan pagar kawat, palang merah putih, dan kantor jaga, dijaga pagar dan kantor imigrasi" },
  { line: ["tebak", "reveal"], shows: "pulau dengan tanda tanya di garis, tebak apa yang jaga garisnya, lalu tugu beton tanpa pagar" },
  { line: ["tugu"], shows: "tugu beton di antara dua bendera dengan papan kantor imigrasi dicoret, tidak ada kantor imigrasi" },
  { line: ["warga"], shows: "desa pesisir dengan rumah panggung dan warga, lima puluh tujuh ribu warga di sisi Indonesia" },
  { line: ["today"], shows: "pulau saat senja dengan dua bendera, satu pulau kecil dua negara" },
  { line: ["question", "tulis"], shows: "tugu beton di antara dua bendera saat senja, pernah ke perbatasan, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels show other words than the caption at the same time: hide the pages that would repeat them
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("garis", "seribu") - 0.05, E.garis],
  [at("warga", "sekitar") - 0.05, E.warga],
  [S.question - 0.05, E.question],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Cuma"), name: "impact" as const },
  { at: at("garis", "ditarik"), name: "whoosh" as const },
  { at: at("tugu", "nggak"), name: "hit" as const },
  { at: at("warga", "sekitar"), name: "pop" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={260} from={0.05} to={S.context} size={100} color={C.kunyit}>Perbatasan aneh</Headline>
    <Stamp x={W / 2} y={1200} from={at("hook", "pulau")} to={B[1]} color={C.koral} size={72}>Serius?!</Stamp>

    {/* CONTEXT */}
    <Pill x={W / 2} y={190} from={S.context + 0.1} to={B[2]} size={TXT} bg={C.krim}>Dekat Malaysia</Pill>
    <Stamp x={W / 2} y={1200} from={at("context", "ujung")} to={at("context", "Tawau")} color={C.koral} size={68}>Pojok Borneo</Stamp>
    <Stamp x={W / 2} y={1200} from={at("context", "Tawau")} to={B[2]} color={C.kunyit} size={68}>Pulau mungil</Stamp>

    {/* GARIS */}
    <Headline x={W / 2} y={380} from={at("garis", "seribu")} to={B[3]} size={170} color={C.kunyit}>1891</Headline>
    <Pill x={W / 2} y={190} from={S.garis + 0.1} to={B[3]} size={TXT} bg={C.toska}>Garis 4°10′ LU</Pill>
    <Stamp x={W / 2} y={1230} from={at("garis", "Belanda")} to={B[3]} color={C.koral} size={64}>Lurus di peta</Stamp>

    {/* BIASA (the contrast) */}
    <Pill x={W / 2} y={190} from={S.biasa + 0.1} to={B[4]} size={TXT} bg={C.krim}>Biasanya: pagar + imigrasi</Pill>
    <Stamp x={W / 2} y={1230} from={at("biasa", "dijaga")} to={B[4]} color={C.koral} size={68}>Ketat!</Stamp>

    {/* TEBAK + REVEAL */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.tebak + 1.5} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1250} from={at("tebak", "jaga")} to={S.reveal} color={C.kunyit} size={64}>Ayo jawab!</Stamp>
    <Headline x={W / 2} y={380} from={at("reveal", "Cuma")} to={B[5]} size={130} color={C.kunyit}>Pilar penanda</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "tanpa")} to={B[5]} color={C.kunyit} size={84}>WOW!</Stamp>

    {/* TUGU */}
    <Pill x={W / 2} y={190} from={S.tugu + 0.1} to={B[6]} size={TXT} bg={C.toska}>Di garis itu</Pill>
    <Stamp x={W / 2} y={1230} from={at("tugu", "nggak")} to={B[6]} color={C.koral} size={68}>Tidak ada!</Stamp>

    {/* WARGA */}
    <Headline x={W / 2} y={380} from={at("warga", "sekitar")} to={B[7]} size={170} color={C.kunyit}>57.000</Headline>
    <Pill x={W / 2} y={190} from={S.warga + 0.1} to={B[7]} size={TXT} bg={C.krim}>Perkiraan 2025</Pill>

    {/* TODAY */}
    <Pill x={W / 2} y={190} from={S.today + 0.1} to={B[8]} size={TXT} bg={C.krim}>Dua bendera</Pill>
    <Stamp x={W / 2} y={1250} from={at("today", "kecil")} to={B[8]} color={C.kunyit} size={64}>Berbagi pulau</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={84}>Perbatasan mana?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Pernah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep059: React.FC = () => {
  const icons = [S.context + 0.1, at("context", "Tawau"), at("garis", "seribu"), at("biasa", "dijaga"), at("tebak", "Coba"), at("reveal", "Cuma"), at("tugu", "nggak"), at("warga", "sekitar"), at("today", "kecil"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Cuma"), at("tugu", "nggak")];
  const zooms = B.slice(0, 9);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep059.wav" voiceLufs={-16.3} words={captions} track={EP059_TRACK} seconds={EP059_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP059_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

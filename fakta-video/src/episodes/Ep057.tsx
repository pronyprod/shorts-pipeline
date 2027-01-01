// Episode 57 (Kenapa/flag, bank V26 variant): the flag of Greenland is the same motif as the flag of a small Danish
// rowing club (HEI Rosport). Scenes: Greenland flag over the ice > map zoom Greenland > Indonesia and Greenland flags >
// ice sheet over the island (81%) > four different flags (flags are unique) > tebak on the flag, reveal wipes to a rowing
// boat > two identical flags > rowing club at dusk. All pictures drawn by us.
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
import captionsJson from "./ep057-captions.json";
import timing from "./ep057-timing.json";
import { KEYS, type SegmentId } from "./ep057-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP057_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP057_TRACK = pickTrack(57, EP057_SECONDS);

const TXT = 54;
const QEND = EP057_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.context - 0.3, S.warna - 0.3, S.arti - 0.3, S.unik - 0.3, S.tebak - 0.3, S.today - 0.3, S.izin - 0.3, QEND];
const GREENLAND: [number, number] = [-42, 72];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const RED = "#D00C33";
const WHITE = "#FFFFFF";

// ---- flag designs, drawn in a w x h box
type Draw = (w: number, h: number) => React.ReactNode;
const greenland: Draw = (w, h) => {
  const cx = (w * 7) / 18;
  const cy = h / 2;
  const r = (w * 4) / 18;
  return (
    <>
      <rect x={0} y={0} width={w} height={h / 2 + 0.5} fill={WHITE} />
      <rect x={0} y={h / 2} width={w} height={h / 2} fill={RED} />
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z`} fill={RED} />
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy} Z`} fill={WHITE} />
    </>
  );
};
const indonesia: Draw = (w, h) => (
  <>
    <rect x={0} y={0} width={w} height={h / 2 + 0.5} fill="#CE1126" />
    <rect x={0} y={h / 2} width={w} height={h / 2} fill={WHITE} />
  </>
);
const japan: Draw = (w, h) => (
  <>
    <rect x={0} y={0} width={w} height={h} fill={WHITE} />
    <circle cx={w / 2} cy={h / 2} r={h * 0.3} fill="#BC002D" />
  </>
);
const france: Draw = (w, h) => (
  <>
    <rect x={0} y={0} width={w / 3 + 0.5} height={h} fill="#0055A4" />
    <rect x={w / 3} y={0} width={w / 3 + 0.5} height={h} fill={WHITE} />
    <rect x={(2 * w) / 3} y={0} width={w / 3} height={h} fill="#EF4135" />
  </>
);
const germany: Draw = (w, h) => (
  <>
    <rect x={0} y={0} width={w} height={h / 3 + 0.5} fill="#111111" />
    <rect x={0} y={h / 3} width={w} height={h / 3 + 0.5} fill="#DD0000" />
    <rect x={0} y={(2 * h) / 3} width={w} height={h / 3} fill="#FFCE00" />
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

// ---- ice and sea: sky, far ice cliffs, icebergs, floating ice
const IceWorld: React.FC<{ a: string; b: string; sea: string; sun?: boolean; t: number }> = ({ a, b, sea, sun = true, t }) => (
  <>
    <Layer depth={0.3}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1500, background: `linear-gradient(180deg, ${a} 0%, ${b} 100%)` }} />
      {sun && <div style={{ position: "absolute", left: 620, top: 470, width: 360, height: 360, borderRadius: 180, background: "radial-gradient(circle, rgba(255,246,210,0.95) 0%, rgba(255,230,170,0) 70%)" }} />}
    </Layer>
    <Layer depth={0.6}>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((k) => (
          <ellipse key={k} cx={200 + k * 380 + Math.sin(t * 0.3 + k) * 20} cy={560 + (k % 2) * 80} rx={180} ry={34} fill="rgba(255,255,255,0.3)" />
        ))}
        <path d="M -50 1010 L 120 880 L 230 950 L 420 800 L 560 930 L 720 840 L 900 960 L 1130 870 L 1130 1100 L -50 1100 Z" fill="#E8F3FA" stroke="#9FC3DA" strokeWidth={4} />
        <path d="M 420 800 L 480 870 L 380 900 Z M 720 840 L 770 900 L 690 915 Z" fill="#CFE5F2" />
        <rect x={-50} y={1060} width={W + 100} height={460} fill={sea} />
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} d={`M ${(i * 163) % W} ${1100 + ((i * 71) % 360)} q 30 -12 60 0 t 60 0`} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={4} />
        ))}
        {[0, 1, 2].map((k) => {
          const x = 130 + k * 400 + Math.sin(t * 0.5 + k * 2) * 14;
          const y = 1180 + k * 70;
          return (
            <g key={k} transform={`translate(${x},${y})`}>
              <path d="M -90 0 L -50 -90 L -10 -50 L 30 -120 L 90 0 Z" fill="#F4FBFF" stroke="#8DB6D0" strokeWidth={5} />
              <path d="M -90 0 L 90 0 L 60 40 L -60 40 Z" fill="#9CD3E8" opacity={0.8} />
            </g>
          );
        })}
      </svg>
    </Layer>
  </>
);

// ---- hook: the Greenland flag flying over the ice
const IceFlag: React.FC = () => {
  const { t } = useShot();
  return (
    <>
      <IceWorld a="#7FB6DE" b="#EAF6FF" sea="#2A6F9E" t={t} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={1300} width={W} height={300} fill="#F4FBFF" />
        <Pole x={170} top={640} bottom={1110} />
        <g style={{ filter: "drop-shadow(10px 14px 0 rgba(10,30,60,0.35))" }}>
          <WaveFlag id="hk" x={179} y={690} w={630} h={420} t={t} draw={greenland} amp={14} />
          
        </g>
      </svg>
      <Grade tint="rgba(120,190,255,0.08)" />
    </>
  );
};

// ---- Indonesia and Greenland side by side
const FlagPair: React.FC<{ left: Draw; right: Draw; idp: string; wob?: number }> = ({ left, right, idp }) => {
  const { t } = useShot();
  return (
    <>
      <IceWorld a="#3F6CA8" b="#BFE0F4" sea="#245E8C" sun={false} t={t} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={1180} width={W} height={400} fill="#EAF6FF" />
        <Pole x={60} top={640} bottom={1120} />
        <Pole x={580} top={640} bottom={1120} />
        <g style={{ filter: "drop-shadow(10px 14px 0 rgba(10,30,60,0.35))" }}>
          <WaveFlag id={`${idp}l`} x={69} y={690} w={440} h={293} t={t} draw={left} amp={10} />
          <WaveFlag id={`${idp}r`} x={589} y={690} w={440} h={293} t={t} draw={right} amp={10} />
        </g>
      </svg>
      <Grade tint="rgba(120,190,255,0.06)" />
    </>
  );
};

// ---- the ice sheet grows over the island (top view): ~81% of it is ice
const IceSheet: React.FC<{ growAt: number }> = ({ growAt }) => {
  const { t } = useShot();
  const k = ramp(t, growAt, growAt + 2.2);
  const island = "M 300 760 L 420 700 L 560 720 L 700 680 L 820 760 L 800 880 L 740 980 L 660 1090 L 580 1110 L 500 1020 L 400 940 L 320 860 Z";
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1500, background: "linear-gradient(180deg, #3A7BC0 0%, #9ADCF2 100%)" }} />
      </Layer>
      <Layer depth={0.8}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 26 }, (_, i) => (
            <path key={i} d={`M ${(i * 211) % W} ${620 + ((i * 97) % 560)} q 30 -12 60 0 t 60 0`} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={4} />
          ))}
          <path d={island} transform="translate(40,20) scale(0.96)" fill="rgba(5,20,40,0.35)" />
          <path d={island} fill="#8A6B4A" stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
          <g transform={`translate(560,900) scale(${0.55 + 0.45 * k}) translate(-560,-900)`}>
            <path d={island} transform="translate(560,900) scale(0.88) translate(-560,-900)" fill="#F4FBFF" stroke="#BFD9EA" strokeWidth={5} strokeLinejoin="round" />
          </g>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M ${430 + i * 90} ${790 + (i % 2) * 70} q 40 -26 80 0`} fill="none" stroke="#CFE5F2" strokeWidth={5} opacity={k} />
          ))}
        </svg>
      </Layer>
      <Grade tint="rgba(120,190,255,0.06)" />
    </>
  );
};

// ---- four different flags pop in one by one
const FlagGrid: React.FC<{ starts: number[] }> = ({ starts }) => {
  const { t } = useShot();
  const items: { draw: Draw; x: number; y: number }[] = [
    { draw: japan, x: 190, y: 640 },
    { draw: france, x: 560, y: 640 },
    { draw: germany, x: 190, y: 890 },
    { draw: indonesia, x: 560, y: 890 },
  ];
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1500, background: "linear-gradient(180deg, #2B1F5C 0%, #6E4FA8 100%)" }} />
      </Layer>
      <Layer depth={0.7}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 30 }, (_, i) => (
            <circle key={i} cx={(i * 211) % W} cy={620 + ((i * 131) % 560)} r={3 + (i % 4)} fill="rgba(255,244,224,0.25)" />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={`b${i}`} d={`M -50 ${1160 - i * 95} Q 270 ${1100 - i * 95} 540 ${1150 - i * 95} T 1130 ${1130 - i * 95} L 1130 ${1300 - i * 95} L -50 ${1300 - i * 95} Z`} fill={`rgba(255,${180 + i * 10},${120 + i * 15},${0.07 + (i % 2) * 0.05})`} />
          ))}
          <rect x={120} y={600} width={840} height={540} rx={30} fill="rgba(255,244,224,0.12)" stroke="rgba(255,244,224,0.3)" strokeWidth={4} />
          {items.map((it, i) => {
            const k = ramp(t, starts[i], starts[i] + 0.45);
            return (
              <g key={i} transform={`translate(${it.x + 165},${it.y + 105}) scale(${0.4 + 0.6 * k}) translate(-165,-105)`} opacity={k}>
                <g style={{ filter: "drop-shadow(8px 10px 0 rgba(0,0,0,0.35))" }}>
                  <WaveFlag id={`fg${i}`} x={0} y={0} w={330} h={220} t={t} draw={it.draw} amp={6} />
                </g>
              </g>
            );
          })}
        </svg>
      </Layer>
      <Grade tint="rgba(255,176,0,0.06)" />
    </>
  );
};

// ---- rowing: a lake, mountains, a racing boat with four rowers and the flag on a pole
const RowScene: React.FC<{ dusk?: boolean; house?: boolean; poleFlag?: boolean }> = ({ dusk, house, poleFlag }) => {
  const { t } = useShot();
  const sky = dusk ? ["#3A2F7A", "#FF9A5C"] : ["#5FB0E6", "#FFEFC8"];
  const lake = dusk ? "#2B3F78" : "#2E86B8";
  const bx = 60 + Math.sin(t * 0.7) * 30;
  const stroke = Math.sin(t * 3.0);
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1500, background: `linear-gradient(180deg, ${sky[0]} 0%, ${sky[1]} 100%)` }} />
        <div style={{ position: "absolute", left: 620, top: 520, width: 340, height: 340, borderRadius: 170, background: `radial-gradient(circle, ${dusk ? "rgba(255,150,90,0.9)" : "rgba(255,246,200,0.95)"} 0%, rgba(255,220,140,0) 70%)` }} />
      </Layer>
      <Layer depth={0.6}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d="M -50 1000 L 130 800 L 260 900 L 450 740 L 620 910 L 800 780 L 1000 920 L 1130 840 L 1130 1020 L -50 1020 Z" fill={dusk ? "#3A2E66" : "#6E8FB5"} />
          <path d="M -50 960 Q 200 900 420 950 T 860 940 T 1130 950 L 1130 1010 L -50 1010 Z" fill={dusk ? "#1F3A44" : "#3E7A4A"} />
          <rect x={-50} y={960} width={W + 100} height={560} fill={lake} />
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M ${(i * 157) % W} ${1100 + ((i * 67) % 380)} q 30 -10 60 0 t 60 0`} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={4} />
          ))}
          {house && (
            <g transform="translate(790,975)" strokeLinejoin="round">
              <rect x={-170} y={-190} width={340} height={190} fill="#C65B4A" stroke={C.tinta} strokeWidth={6} />
              <path d="M -200 -190 L 0 -290 L 200 -190 Z" fill="#7A3A30" stroke={C.tinta} strokeWidth={6} />
              <rect x={-110} y={-130} width={90} height={130} fill="#3A2218" stroke={C.tinta} strokeWidth={5} />
              <rect x={30} y={-140} width={90} height={70} fill={dusk ? "#FFD36A" : "#BFE3F5"} stroke={C.tinta} strokeWidth={5} />
              <rect x={-200} y={-4} width={400} height={16} fill="#B9A988" stroke={C.tinta} strokeWidth={5} />
            </g>
          )}
          {poleFlag && (
            <>
              <Pole x={120} top={650} bottom={1000} />
              <g style={{ filter: "drop-shadow(8px 10px 0 rgba(0,0,0,0.3))" }}>
                <WaveFlag id="rowp" x={129} y={672} w={330} h={220} t={t} draw={greenland} amp={8} />
              </g>
            </>
          )}
          {/* the boat */}
          <g transform={`translate(${bx},1030) scale(1.05)`} strokeLinejoin="round" strokeLinecap="round">
            <ellipse cx={330} cy={44} rx={340} ry={14} fill="rgba(0,0,0,0.25)" />
            {[0, 1, 2, 3].map((i) => {
              const px = 130 + i * 110;
              const lean = stroke * 14;
              return (
                <g key={i}>
                  <line x1={px} y1={-6} x2={px + 90 - stroke * 40} y2={-70 - i} stroke="#F2E4C0" strokeWidth={9} />
                  <line x1={px} y1={-6} x2={px - 120 + stroke * 40} y2={42} stroke="#F2E4C0" strokeWidth={9} />
                  <rect x={px - 16 + lean * 0.5} y={-86} width={34} height={72} rx={14} fill={i % 2 ? C.kunyit : C.toska} stroke={C.tinta} strokeWidth={4} />
                  <circle cx={px + lean} cy={-104} r={20} fill="#E8B58A" stroke={C.tinta} strokeWidth={4} />
                </g>
              );
            })}
            <path d="M -20 6 Q 330 -2 680 6 Q 640 40 330 42 Q 20 40 -20 6 Z" fill="#F7EBD0" stroke={C.tinta} strokeWidth={6} />
            <path d="M 20 14 Q 330 8 640 14" fill="none" stroke={RED} strokeWidth={8} />
            <line x1={620} y1={4} x2={620} y2={-120} stroke="#C9B88A" strokeWidth={7} />
            <g transform="translate(623,-118)">
              <WaveFlag id="boatf" x={0} y={0} w={110} h={73} t={t} draw={greenland} amp={4} />
            </g>
          </g>
        </svg>
      </Layer>
      <Grade tint={dusk ? "rgba(255,120,90,0.10)" : "rgba(255,176,0,0.06)"} />
    </>
  );
};

// ---- tebak: the Greenland flag with a question mark; the reveal wipes to the rowing boat
const TebakReveal: React.FC<{ revealAt: number }> = ({ revealAt }) => {
  const { t } = useShot();
  const k = ramp(t, revealAt, revealAt + 0.6);
  return (
    <>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1500, background: "linear-gradient(180deg, #14234F 0%, #3B6BB0 100%)" }} />
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((a) => (
          <path key={a} d={`M -50 ${660 + a * 70} Q 250 ${560 + a * 70 + Math.sin(t * 0.8 + a) * 40} 540 ${680 + a * 70} T 1130 ${640 + a * 70} L 1130 ${760 + a * 70} Q 700 ${820 + a * 70} 540 ${770 + a * 70} T -50 ${780 + a * 70} Z`} fill={["rgba(90,255,190,0.28)", "rgba(110,200,255,0.25)", "rgba(190,140,255,0.22)"][a]} />
        ))}
        {Array.from({ length: 60 }, (_, i) => (
          <circle key={i} cx={(i * 197) % W} cy={560 + ((i * 113) % 600)} r={2 + (i % 4)} fill={`rgba(255,255,255,${0.25 + 0.3 * Math.abs(Math.sin(t * 2 + i))})`} />
        ))}
        <path d="M -50 1120 L 100 1000 L 260 1080 L 450 960 L 640 1070 L 860 980 L 1130 1090 L 1130 1200 L -50 1200 Z" fill="#DCEBF7" stroke="#9FC3DA" strokeWidth={4} />
        <path d="M 450 960 L 510 1030 L 410 1050 Z M 860 980 L 920 1040 L 820 1055 Z" fill="#B7D3E6" />
        <Pole x={110} top={640} bottom={1140} />
        <g style={{ filter: "drop-shadow(10px 14px 0 rgba(0,0,0,0.35))" }}>
          <WaveFlag id="tb" x={119} y={680} w={690} h={460} t={t} draw={greenland} amp={14} />
        </g>
      </svg>
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>
        <RowScene />
      </div>
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <Shot from={B[0]} to={B[1]} look="relief" first enter="zoom" move="push" amount={0.5} bg="linear-gradient(180deg, #7FB6DE 0%, #EAF6FF 100%)">
      <IceFlag />
    </Shot>
    <MapZoomScene from={B[1]} to={B[2]} target={GREENLAND} startKm={22000} endKm={3800} zoomShare={0.85} highlight={["GRL"]} pins={[{ at: GREENLAND, text: "Es abadi", from: at("context", "es"), dy: -110 }]} />
    <Shot from={B[2]} to={B[3]} look="split" enter="slide" move="pull" amount={0.5} bg="linear-gradient(180deg, #3F6CA8 0%, #BFE0F4 100%)">
      <FlagPair left={indonesia} right={greenland} idp="pr" />
    </Shot>
    <Shot from={B[3]} to={B[4]} look="numbers" enter="iris" move="push" amount={0.5} bg="linear-gradient(180deg, #3A7BC0 0%, #9ADCF2 100%)">
      <IceSheet growAt={at("arti", "menutupi") - 0.2} />
    </Shot>
    <Shot from={B[4]} to={B[5]} look="route" enter="fade" move="drift" amount={0.5} bg="linear-gradient(180deg, #2B1F5C 0%, #6E4FA8 100%)">
      <FlagGrid starts={[B[4] - 0.3, B[4] - 0.2, B[4] - 0.1, B[4]]} />
    </Shot>
    <Shot from={B[5]} to={B[6]} look="beforeAfter" enter="wipe" move="push" amount={0.5} bg="linear-gradient(180deg, #14234F 0%, #3B6BB0 100%)" cuts={[at("reveal", "Sebuah") - 0.2]}>
      <TebakReveal revealAt={at("reveal", "Sebuah")} />
    </Shot>
    <Shot from={B[6]} to={B[7]} look="split" enter="slide" move="pull" amount={0.5} bg="linear-gradient(180deg, #3F6CA8 0%, #BFE0F4 100%)" >
      <FlagPair left={greenland} right={greenland} idp="tw" />
    </Shot>
    <Shot from={B[7]} to={B[8]} look="relief" enter="fade" move="drift" amount={0.5} bg="linear-gradient(180deg, #3A2F7A 0%, #FF9A5C 100%)" cuts={[at("question", "Bendera")]}>
      <RowScene dusk house poleFlag />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "bendera pulau terbesar berkibar di atas es dan laut, putih di atas merah dengan lingkaran" },
  { line: ["context"], shows: "peta zoom ke pulau Greenland, pulau es raksasa di dekat Kutub Utara" },
  { line: ["warna"], shows: "dua bendera berdampingan: merah putih kita dan bendera Greenland dengan putihnya di atas" },
  { line: ["arti"], shows: "pulau dari atas, putihnya es menutupi lebih dari delapan puluh persen pulau" },
  { line: ["unik"], shows: "empat bendera berbeda muncul satu per satu, bendera sebuah negeri biasanya unik" },
  { line: ["tebak", "reveal"], shows: "bendera Greenland dengan tanda tanya, tebak kembarannya, lalu perahu klub dayung kecil di danau dengan bendera yang sama" },
  { line: ["today"], shows: "dua bendera yang sama persis berdampingan, tahun seribu sembilan ratus delapan puluh lima baru ketahuan" },
  { line: ["izin", "question", "tulis"], shows: "klub dayung di tepi danau saat senja, benderanya dipakai dengan izin, ajakan tulis di komentar bendera mana yang paling kamu suka" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels show other words than the caption at the same time: hide the pages that would repeat them
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [S.arti - 0.05, E.arti],
  [S.unik - 0.05, E.unik],
  [S.izin - 0.05, E.izin],
  [S.question - 0.05, E.question],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "klub"), name: "impact" as const },
  { at: at("today", "sama"), name: "hit" as const },
  { at: at("unik", "kembar"), name: "boing" as const },
  { at: at("izin", "izin"), name: "pop" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={260} from={0.05} to={2.7} size={100} color={C.kunyit}>Bendera es</Headline>
    <Headline x={W / 2} y={330} from={2.7} to={S.context} size={100} color={C.kunyit}>Mirip siapa?</Headline>
    <Pill x={290} y={1150} from={0.4} to={2.7} size={TXT} bg={C.krim}>Nomor satu</Pill>
    <Pill x={790} y={1150} from={0.4} to={2.7} size={TXT} bg={C.toska}>Pulau es</Pill>
    <Pill x={270} y={1150} from={2.7} to={at("hook", "kembar")} size={TXT} bg={C.krim}>Putih atas</Pill>
    <Pill x={810} y={1150} from={2.7} to={at("hook", "kembar")} size={TXT} bg={C.koral} fg={C.putih}>Merah bawah</Pill>
    <Pill x={W / 2} y={190} from={2.7} to={4.4} size={TXT} bg={C.kunyit}>Bendera aneh</Pill>
    <Stamp x={W / 2} y={1215} from={at("hook", "kembar")} to={B[1]} color={C.koral} size={72}>Serius?!</Stamp>

    {/* CONTEXT */}
    <Pill x={W / 2} y={190} from={S.context + 0.1} to={B[2]} size={TXT} bg={C.krim}>Dunia beku</Pill>
    <Pill x={W / 2} y={1150} from={at("context", "raksasa")} to={B[2]} size={TXT} bg={C.kunyit}>Pulau terbesar dunia</Pill>

    {/* WARNA */}
    <Pill x={290} y={1150} from={at("warna", "Benderanya")} to={B[3]} size={TXT} bg={C.krim}>Merah di atas</Pill>
    <Pill x={790} y={1150} from={at("warna", "putihnya")} to={B[3]} size={TXT} bg={C.toska}>Putih di atas</Pill>
    <Headline x={W / 2} y={330} from={S.warna + 0.1} to={B[3]} size={92} color={C.kunyit}>Warna sama!</Headline>

    {/* ARTI */}
    <Headline x={W / 2} y={330} from={S.arti + 0.1} to={at("arti", "delapan")} size={110} color={C.kunyit}>Pulau putih</Headline>
    <Headline x={W / 2} y={330} from={at("arti", "delapan")} to={B[4]} size={110} color={C.kunyit}>Es: 81%</Headline>
    <Pill x={W / 2} y={1150} from={at("arti", "menutupi")} to={at("arti", "delapan")} size={TXT} bg={C.krim}>Selimut es</Pill>
    <Pill x={W / 2} y={190} from={S.arti + 0.1} to={B[4]} size={TXT} bg={C.krim}>Putih = es</Pill>
    <Stamp x={W / 2} y={1230} from={at("arti", "delapan")} to={B[4]} color={C.kunyit} size={68}>Hampir semua!</Stamp>

    {/* UNIK (the contrast: flags are normally unique) */}
    <Pill x={W / 2} y={190} from={S.unik + 0.1} to={B[5]} size={TXT} bg={C.kunyit}>Bendera = unik</Pill>
    <Headline x={W / 2} y={360} from={at("unik", "biasanya")} to={B[5]} size={96} color={C.krim}>Tak ada kembaran</Headline>
    <Stamp x={W / 2} y={1230} from={at("unik", "nggak")} to={B[5]} color={C.koral} size={68}>Satu-satunya!</Stamp>

    {/* TEBAK + REVEAL */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1230} from={at("tebak", "milik")} to={S.reveal} color={C.kunyit} size={64}>Ayo jawab!</Stamp>
    <Pill x={W / 2} y={190} from={S.reveal} to={B[6]} size={TXT} bg={C.krim}>Negeri Eropa</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "dayung")} to={B[6]} size={120} color={C.kunyit}>Perahu kecil!</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "klub")} to={at("reveal", "kecil")} color={C.kunyit} size={84}>WOW!</Stamp>
    <Pill x={W / 2} y={1150} from={at("reveal", "kecil")} to={B[6]} size={TXT} bg={C.krim}>Bukan negara</Pill>

    {/* TODAY */}
    <Headline x={W / 2} y={330} from={S.today + 0.1} to={B[7]} size={150} color={C.kunyit}>1985</Headline>
    <Pill x={W / 2} y={190} from={S.today + 0.1} to={at("today", "baru")} size={TXT} bg={C.krim}>Bendera resmi</Pill>
    <Pill x={W / 2} y={190} from={at("today", "baru")} to={B[7]} size={TXT} bg={C.toska}>Terungkap</Pill>
    <Pill x={290} y={1150} from={S.today + 0.3} to={at("today", "baru")} size={TXT} bg={C.toska}>Pulau es</Pill>
    <Pill x={790} y={1150} from={S.today + 0.3} to={at("today", "baru")} size={TXT} bg={C.krim}>Klub dayung</Pill>
    <Stamp x={W / 2} y={1275} from={at("today", "baru")} to={at("today", "persis")} color={C.kunyit} size={72}>Terbongkar!</Stamp>
    <Pill x={290} y={1150} from={at("today", "baru")} to={B[7]} size={TXT} bg={C.toska}>Identik</Pill>
    <Pill x={790} y={1150} from={at("today", "baru")} to={B[7]} size={TXT} bg={C.krim}>Identik</Pill>
    <Stamp x={W / 2} y={1275} from={at("today", "persis")} to={B[7]} color={C.koral} size={72}>Kembar!</Stamp>

    {/* IZIN + QUESTION */}
    <Pill x={W / 2} y={190} from={S.izin + 0.1} to={S.question} size={TXT} bg={C.krim}>Klub santai</Pill>
    <Stamp x={W / 2} y={1210} from={at("izin", "izin")} to={S.question} color={C.kunyit} size={72}>Boleh dipakai!</Stamp>
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={84}>Bendera favoritmu?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Greenland</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Merah Putih</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep057: React.FC = () => {
  const icons = [at("hook", "kembar"), S.context + 0.1, S.warna + 0.1, at("arti", "menutupi"), at("unik", "negeri"), at("reveal", "klub"), S.today + 0.3, at("izin", "izin"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "klub"), at("today", "persis")];
  const zooms = B.slice(0, 8);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep057.wav" voiceLufs={-16.4} words={captions} track={EP057_TRACK} seconds={EP057_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP057_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

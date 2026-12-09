// Cave art pieces (owner 9 Dec 2026, quality gate Q3/Q4, after Ep033's blocky spiky hands on a flat sandstone panel):
//   <CaveWall>      a rich rock wall: layered rock tones, grain, strata, cracks, a flickering torch light, dark rock
//                   edges in front (parallax depth) and the <Backdrop> floor. Use it inside a <Shot>.
//   <HandStencil>   a real hand stencil: an open hand silhouette (palm, four fingers, thumb, wrist) left as bare rock,
//                   with ochre SPRAYED around it (dense near the edge, a soft speckled halo further out). `spray` 0..1
//                   animates the blowing; `pointed` = the narrowed, pointed fingertips only found in Sulawesi stencils.
// Our own drawing (SVG), palette-matched; see STYLE_GUIDE.md section 5.
import React from "react";
import { H, W } from "../theme";
import { Backdrop, Layer, useShot } from "./shot";

export const OCHRE = "#A63E1C";
export const OCHRE_LIGHT = "#C9582A";

const rnd = (i: number, k = 1) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export const CaveWall: React.FC<{ tone?: string; torch?: number; seed?: number; hue?: number }> = ({ tone = "#6B4630", torch = 1, seed = 3, hue }) => {
  const { t } = useShot();
  const flick = 0.85 + 0.1 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 23.7);
  return (
    <div style={{ position: "absolute", inset: 0, filter: hue === undefined ? undefined : `hue-rotate(${hue}deg) brightness(1.15)` }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 46% 40%, ${tone} 0%, #3A2418 55%, #150C08 100%)` }} />
      <Backdrop seed={seed} tint="#FFB36B" accent="#8A4A2A" texture={0.42} />
      <Layer depth={0.8}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id={`soft${seed}`} filterUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
              <feGaussianBlur stdDeviation="26" />
            </filter>
          </defs>
          {/* rock strata: broad soft bands of lighter and darker stone */}
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M -100 ${180 + i * 270 + rnd(i, seed) * 80} C 300 ${120 + i * 270}, 700 ${260 + i * 270 + rnd(i + 3, seed) * 90}, 1200 ${190 + i * 270}`} stroke={i % 2 ? "rgba(255,214,170,0.10)" : "rgba(0,0,0,0.28)"} strokeWidth={60 + rnd(i, seed + 1) * 50} opacity={0.8} fill="none" filter={`url(#soft${seed})`} />
          ))}
          {/* cracks with a lit upper lip */}
          {Array.from({ length: 4 }, (_, i) => {
            const x0 = rnd(i, seed + 2) * W, y0 = 150 + rnd(i, seed + 3) * 1600;
            const pts = Array.from({ length: 6 }, (_, j) => `${(x0 + j * (40 + rnd(i * 9 + j, seed) * 50) * (i % 2 ? 1 : -1)).toFixed(0)},${(y0 + j * (22 + rnd(i * 7 + j, seed) * 40)).toFixed(0)}`).join(" ");
            return (
              <g key={i}>
                <polyline points={pts} fill="none" stroke="rgba(10,5,3,0.55)" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
                <polyline points={pts} fill="none" stroke="rgba(255,220,180,0.14)" strokeWidth={2} transform="translate(0,-4)" />
              </g>
            );
          })}
          {/* small pits and mineral spots */}
          {Array.from({ length: 70 }, (_, i) => (
            <ellipse key={i} cx={rnd(i, seed + 5) * W} cy={rnd(i, seed + 6) * H} rx={3 + rnd(i, seed + 7) * 10} ry={2 + rnd(i, seed + 8) * 6} fill={i % 4 ? "rgba(0,0,0,0.22)" : "rgba(255,236,200,0.12)"} />
          ))}
        </svg>
      </Layer>
      {/* torch light from the upper left, flickering; the edges fall off into darkness */}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 30% 30%, rgba(255,170,80,${0.32 * torch * flick}) 0%, rgba(255,120,40,${0.1 * torch * flick}) 35%, rgba(0,0,0,0) 65%)`, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 45%, rgba(8,4,2,0.72) 100%)" }} />
      {/* dark rock edges in front (near plane): the cave frames the wall */}
      <Layer depth={1.35}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d={`M -60 -60 L 230 -60 L 190 90 L 205 180 L 140 330 L 150 430 L 95 560 L 100 680 L 40 820 L 45 960 L -60 1100 Z`} fill="#0D0705" opacity={0.9} strokeLinejoin="round" />
          <path d={`M ${W + 60} 900 C ${W - 60} 1150, ${W - 120} 1500, ${W - 40} ${H + 60} L ${W + 60} ${H + 60} Z`} fill="#0D0705" opacity={0.92} />
          <path d={`M -60 ${H - 220} C 300 ${H - 300}, 700 ${H - 180}, ${W + 60} ${H - 260} L ${W + 60} ${H + 60} L -60 ${H + 60} Z`} fill="#0D0705" opacity={0.75} />
        </svg>
      </Layer>
    </div>
  );
};

// the hand, in a 400 x 600 box, wrist at the bottom centre (x 200, y 600)
const FINGERS = [
  { b: [146, 318], tip: [112, 108], w: 46 }, // index
  { b: [196, 306], tip: [196, 72], w: 48 }, // middle
  { b: [246, 314], tip: [276, 98], w: 46 }, // ring
  { b: [290, 340], tip: [344, 172], w: 38 }, // little
];
const THUMB = { b: [134, 430], tip: [28, 300], w: 54 };
const fingerPath = (b: number[], tip: number[], w: number, pointed: boolean) => {
  // a tapered finger: wide at the knuckle, round tip; pointed = longer and narrowing to a point-ish round tip
  const dx = tip[0] - b[0], dy = tip[1] - b[1];
  const len = Math.hypot(dx, dy) * (pointed ? 1.14 : 1);
  const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
  const px = -uy, py = ux;
  const tw = pointed ? w * 0.14 : w * 0.42;
  const e = [b[0] + ux * len, b[1] + uy * len];
  const p = (o: number[], s: number) => `${(o[0] + px * s).toFixed(1)} ${(o[1] + py * s).toFixed(1)}`;
  const mid = [b[0] + ux * len * 0.55, b[1] + uy * len * 0.55];
  return `M ${p(b, w / 2)} Q ${p(mid, w * 0.5)} ${p([e[0] - ux * tw, e[1] - uy * tw], tw)} A ${tw} ${tw} 0 0 0 ${p([e[0] - ux * tw, e[1] - uy * tw], -tw)} Q ${p(mid, -w * 0.5)} ${p(b, -w / 2)} Z`;
};
export const HandShape: React.FC<{ pointed?: boolean }> = ({ pointed = false }) => (
  <>
    <path d="M 118 330 C 112 400, 122 470, 146 520 L 152 610 L 256 610 L 262 520 C 300 470, 318 400, 312 336 C 300 300, 140 296, 118 330 Z" />
    {FINGERS.map((f, i) => <path key={i} d={fingerPath(f.b, f.tip, f.w, pointed)} />)}
    <path d={fingerPath(THUMB.b, THUMB.tip, THUMB.w, pointed)} />
    <circle cx={150} cy={430} r={52} />
  </>
);

export const HandStencil: React.FC<{ id: string; x: number; y: number; h: number; rot?: number; color?: string; spray?: number; pointed?: boolean; age?: number }> = ({ id, x, y, h, rot = 0, color = OCHRE, spray = 1, pointed = false, age = 0.15 }) => {
  const k = h / 600;
  const s = Math.max(0, Math.min(1, spray));
  return (
    <g transform={`translate(${x - 200 * k},${y - 300 * k}) rotate(${rot} ${200 * k} ${300 * k}) scale(${k})`}>
      <defs>
        <mask id={`hole-${id}`} maskUnits="userSpaceOnUse" x={-400} y={-400} width={1200} height={1400}>
          <rect x={-400} y={-400} width={1200} height={1400} fill="white" />
          <g fill="black" filter={`url(#edge-${id})`}>
            <HandShape pointed={pointed} />
          </g>
        </mask>
        <filter id={`edge-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <filter id={`ring-${id}`} x="-60%" y="-60%" width="220%" height="220%">
          <feMorphology operator="dilate" radius="28" />
          <feGaussianBlur stdDeviation="20" />
        </filter>
        <filter id={`halo-${id}`} x="-80%" y="-80%" width="260%" height="260%">
          <feMorphology operator="dilate" radius="60" />
          <feGaussianBlur stdDeviation="55" />
        </filter>
        {/* blown paint: an irregular edge (displacement) and a grainy, uneven coverage (noise as alpha) */}
        <filter id={`spray-${id}`} x="-80%" y="-80%" width="260%" height="260%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="11" result="big" />
          <feDisplacementMap in="SourceGraphic" in2="big" scale="45" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="5" result="fine" />
          <feColorMatrix in="fine" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.55" result="holes" />
          <feComposite in="d" in2="holes" operator="in" />
        </filter>
        <filter id={`grain-${id}`} x="-80%" y="-80%" width="260%" height="260%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="t" />
          <feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.35" result="a" />
          <feComposite in="SourceGraphic" in2="a" operator="in" />
        </filter>
      </defs>
      <g mask={`url(#hole-${id})`} opacity={1 - age * 0.45}>
       <g filter={`url(#spray-${id})`}>
        {/* wide soft halo */}
        <g fill={color} opacity={0.75 * s} filter={`url(#halo-${id})`}>
          <HandShape pointed={pointed} />
        </g>
        {/* dense spray right at the edge */}
        <g fill={color} opacity={1 * s} filter={`url(#ring-${id})`}>
          <HandShape pointed={pointed} />
        </g>
        {/* speckles of blown paint */}
        <g filter={`url(#grain-${id})`} opacity={0.7 * s}>
          <g fill={OCHRE_LIGHT} filter={`url(#ring-${id})`}>
            <HandShape pointed={pointed} />
          </g>
        </g>
        {Array.from({ length: 60 }, (_, i) => {
          const a = rnd(i, 4) * Math.PI * 2;
          const r = 230 + rnd(i, 5) * 170;
          return <circle key={i} cx={200 + Math.cos(a) * r * 0.8} cy={330 + Math.sin(a) * r} r={1.5 + rnd(i, 6) * 4} fill={color} opacity={(0.25 + rnd(i, 7) * 0.45) * (s > rnd(i, 8) ? 1 : 0)} />;
        })}
       </g>
      </g>
      {/* the bare rock inside the hand catches a little more light */}
      <g fill="#FFDEB8" opacity={0.1} filter={`url(#edge-${id})`}>
        <HandShape pointed={pointed} />
      </g>
    </g>
  );
};

/** a full-frame hand stencil shot body: rock wall + one big stencil (use inside a <Shot>) */
export const StencilWall: React.FC<{ spray?: number; pointed?: boolean; extra?: boolean; seed?: number; hue?: number }> = ({ spray = 1, pointed = false, extra = true, seed = 3, hue }) => {
  const { t } = useShot();
  return (
    <>
      <CaveWall seed={seed} hue={hue} />
      <Layer depth={1}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {extra && <HandStencil id={`s1-${seed}`} x={190} y={1120} h={360} rot={-24} color="#8E3A1C" age={0.6} />}
          {extra && <HandStencil id={`s2-${seed}`} x={900} y={560} h={320} rot={18} color="#9C4420" age={0.7} />}
          <HandStencil id={`main-${seed}`} x={540} y={870} h={640} rot={-4 + Math.sin(t * 0.6) * 0.6} spray={spray} pointed={pointed} />
        </svg>
      </Layer>
    </>
  );
};

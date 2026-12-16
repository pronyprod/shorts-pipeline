// Coral reef (Ep044, Raja Ampat; owner rules Q3/Q4: a recognisable prop, a rich on-topic background).
//   <ReefWall>  underwater scene: deep-to-turquoise water, moving light rays, far hills, sand floor, many coral kinds
//               (staghorn branches, brain corals, table corals, sea fans, tube sponges), swaying, fish schools, bubbles.
//               `density` 0..1 = how many corals stand (the reveal fills the reef), `fishAt` = when fish appear.
// Our own SVG drawing in the palette, no outside art.
import React from "react";
import { H, W } from "../theme";
import { Backdrop, Layer, ramp, useShot } from "./shot";

const rnd = (i: number, k = 1) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const PINK = "#FF5D73", GOLD = "#FFB000", TEAL = "#3DDBD9", VIOLET = "#B86BFF", CORAL2 = "#FF8A5C", INK = "#1B1028";
const COLS = [PINK, GOLD, TEAL, VIOLET, CORAL2];

// a staghorn branch: recursive forks
const branch = (x: number, y: number, ang: number, len: number, depth: number, k: number, out: string[]) => {
  if (depth === 0 || len < 8) return;
  const x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len;
  out.push(`M ${x.toFixed(1)} ${y.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  branch(x2, y2, ang - 0.45 - rnd(depth, k) * 0.2, len * 0.74, depth - 1, k + 1, out);
  branch(x2, y2, ang + 0.4 + rnd(depth + 5, k) * 0.2, len * 0.72, depth - 1, k + 2, out);
};

const Staghorn: React.FC<{ x: number; y: number; s: number; c: string; sway: number; k: number }> = ({ x, y, s, c, sway, k }) => {
  const segs: string[] = [];
  branch(0, 0, 0, 90, 5, k, segs);
  const d = segs.join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
      <path d={d} stroke={INK} strokeWidth={30} strokeLinecap="round" fill="none" />
      <path d={d} stroke={c} strokeWidth={20} strokeLinecap="round" fill="none" />
      <path d={d} stroke="rgba(255,255,255,0.35)" strokeWidth={5} strokeLinecap="round" fill="none" transform="translate(-4,-3)" />
    </g>
  );
};
const Brain: React.FC<{ x: number; y: number; s: number; c: string; k: number }> = ({ x, y, s, c, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={96} ry={72} fill={c} stroke={INK} strokeWidth={9} />
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} d={`M ${-70 + i * 4} ${-34 + i * 14} q 18 -16 36 0 t 36 0 t 36 0 t 30 -4`} stroke="rgba(27,16,40,0.45)" strokeWidth={6} fill="none" strokeLinecap="round" />
    ))}
    <ellipse cx={-26} cy={-34} rx={46} ry={16} fill="rgba(255,255,255,0.28)" />
    <rect x={-40} y={60} width={80} height={30} rx={10} fill={c} stroke={INK} strokeWidth={8} />
  </g>
);
const Table: React.FC<{ x: number; y: number; s: number; c: string }> = ({ x, y, s, c }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -22 0 L -14 -90 L 14 -90 L 22 0 Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={0} cy={-100} rx={140} ry={36} fill={c} stroke={INK} strokeWidth={9} />
    <ellipse cx={0} cy={-106} rx={110} ry={24} fill="rgba(255,255,255,0.25)" />
    {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={-100 + i * 33} cy={-100 + (i % 2) * 8} r={5} fill="rgba(27,16,40,0.4)" />)}
  </g>
);
const Fan: React.FC<{ x: number; y: number; s: number; c: string; sway: number }> = ({ x, y, s, c, sway }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
    <path d="M 0 0 L 0 -50" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    {Array.from({ length: 13 }, (_, i) => {
      const a = (-70 + i * 11.7) * (Math.PI / 180);
      return <path key={i} d={`M 0 -50 L ${(Math.sin(a) * 150).toFixed(0)} ${(-50 - Math.cos(a) * 150).toFixed(0)}`} stroke={c} strokeWidth={7} strokeLinecap="round" />;
    })}
    {[60, 100, 140].map((r, i) => <path key={i} d={`M ${-Math.sin(1.22) * r} ${-50 - Math.cos(1.22) * r} A ${r} ${r} 0 0 1 ${Math.sin(1.22) * r} ${-50 - Math.cos(1.22) * r}`} stroke={c} strokeWidth={4} fill="none" opacity={0.8} />)}
  </g>
);
const Tube: React.FC<{ x: number; y: number; s: number; c: string; k: number }> = ({ x, y, s, c, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((i) => {
      const h = 90 + rnd(i, k) * 70;
      return (
        <g key={i} transform={`translate(${(i - 1) * 34} 0)`}>
          <path d={`M -15 0 L -12 ${-h} L 12 ${-h} L 15 0 Z`} fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <ellipse cx={0} cy={-h} rx={12} ry={6} fill={INK} />
        </g>
      );
    })}
  </g>
);

const Fish: React.FC<{ x: number; y: number; s: number; c: string; dir: number; wag: number }> = ({ x, y, s, c, dir, wag }) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
    <path d={`M -34 0 L -62 ${-18 + wag} L -62 ${18 + wag} Z`} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={0} cy={0} rx={42} ry={24} fill={c} stroke={INK} strokeWidth={6} />
    <path d="M -6 -22 Q 6 0 -6 22" stroke="rgba(255,255,255,0.8)" strokeWidth={8} fill="none" />
    <path d="M -8 -22 L 6 -38 L 14 -22" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={24} cy={-5} r={6} fill="#fff" stroke={INK} strokeWidth={3} />
    <circle cx={26} cy={-5} r={3} fill={INK} />
  </g>
);

export const ReefWall: React.FC<{ density?: number; fishAt?: number; seed?: number; deep?: number }> = ({ density = 1, fishAt = 0, seed = 1, deep = 0 }) => {
  const { t } = useShot();
  const floorY = 960;
  const spots = Array.from({ length: 20 }, (_, i) => ({ x: 40 + ((i * 53 + rnd(i, seed) * 40) % 1000), y: floorY + 20 + rnd(i, seed + 2) * 300, s: 0.9 + rnd(i, seed + 3) * 0.6, kind: i % 5, c: COLS[(i + seed) % COLS.length], k: i + seed }));
  const shown = Math.round(spots.length * density);
  const vis = spots.slice(0, shown).sort((a, b) => a.y - b.y);
  const fk = ramp(t, fishAt, fishAt + 0.8);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #46E0D0 0%, #1AA6B8 28%, #0F5C86 62%, ${deep ? "#071A3A" : "#0B2F5E"} 100%)` }} />
      <Backdrop seed={seed + 4} tint="#BFFFF0" accent="#3DDBD9" texture={0.2} />
      {/* light rays from the surface */}
      <Layer depth={0.6}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
          {Array.from({ length: 7 }, (_, i) => {
            const x = 80 + i * 160 + 40 * Math.sin(t * 0.4 + i);
            return <polygon key={i} points={`${x},0 ${x + 90},0 ${x + 330},1300 ${x + 140},1300`} fill={`rgba(220,255,250,${0.07 + 0.04 * Math.sin(t * 0.8 + i * 1.7)})`} />;
          })}
        </svg>
      </Layer>
      {/* far reef hills */}
      <Layer depth={0.8}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d={`M -50 ${floorY - 20} Q 150 ${floorY - 230} 330 ${floorY - 60} T 700 ${floorY - 90} T 1130 ${floorY - 190} L 1130 ${H} L -50 ${H} Z`} fill="#0D4A78" opacity={0.85} />
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={60 + i * 125} cy={floorY - 90 - rnd(i, seed + 7) * 90} r={34 + rnd(i, seed + 8) * 26} fill={i % 2 ? "#16658F" : "#127C9A"} />)}
        </svg>
      </Layer>
      {/* sand floor */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={`M -50 ${floorY + 40} Q 300 ${floorY - 10} 600 ${floorY + 30} T 1130 ${floorY + 10} L 1130 ${H} L -50 ${H} Z`} fill="#E6C98C" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(i, 4) * W} cy={floorY + 60 + rnd(i, 5) * 600} r={2 + rnd(i, 6) * 5} fill="rgba(120,80,40,0.35)" />)}
      </svg>
      {/* corals, back to front */}
      <Layer depth={1.1}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {vis.map((p, i) => {
            const grow = ramp(t, 0.1 + i * 0.05, 0.7 + i * 0.05) * 0.4 + 0.6;
            const sw = 3 * Math.sin(t * 1.3 + i * 1.9);
            const s = p.s * grow;
            if (p.kind === 0) return <Staghorn key={i} x={p.x} y={p.y} s={s * 1.5} c={p.c} sway={sw} k={p.k} />;
            if (p.kind === 1) return <Brain key={i} x={p.x} y={p.y - 40} s={s} c={p.c} k={p.k} />;
            if (p.kind === 2) return <Table key={i} x={p.x} y={p.y} s={s} c={p.c} />;
            if (p.kind === 3) return <Fan key={i} x={p.x} y={p.y} s={s * 1.2} c={p.c} sway={sw * 1.5} />;
            return <Tube key={i} x={p.x} y={p.y} s={s * 1.2} c={p.c} k={p.k} />;
          })}
        </svg>
      </Layer>
      {/* fish schools swimming across the picture band */}
      <Layer depth={1.25}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }} opacity={fk}>
          {Array.from({ length: 9 }, (_, i) => {
            const dir = i % 3 === 0 ? -1 : 1;
            const sp = 60 + (i % 4) * 22;
            const x = (((t * sp * dir + i * 230) % 1500) + 1500) % 1500 - 210;
            return <Fish key={i} x={x} y={640 + (i % 5) * 70 + 14 * Math.sin(t * 2 + i)} s={0.7 + (i % 3) * 0.2} c={COLS[(i + 1) % COLS.length]} dir={dir} wag={8 * Math.sin(t * 9 + i)} />;
          })}
        </svg>
      </Layer>
      {/* bubbles */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 16 }, (_, i) => {
          const y = H - ((t * (70 + (i % 5) * 25) + i * 190) % (H + 100));
          return <circle key={i} cx={(rnd(i, 9) * W + 18 * Math.sin(t * 1.5 + i)) % W} cy={y} r={5 + (i % 4) * 4} fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.6)" strokeWidth={2} />;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(2,12,34,0.55) 100%)" }} />
    </div>
  );
};

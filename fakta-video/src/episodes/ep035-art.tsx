// Ep035 art (Bendera Pusaka): our own paper-style drawings: a waving flag, cloth + needle, satchel bags, a glass case.
// Palette from ../theme; everything is SVG/CSS, no external pictures. Used inside <Shot> (needs useShot for the time).
import React from "react";
import { Backdrop, Layer, lerp, ramp, useShot } from "../scenes";
import { C, H, W } from "../theme";

const RED = "#D9202F";
const WHITE = "#FBF4E6";
const INK = C.tinta;

const rnd = (i: number, k = 1) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** the red-over-white flag as a waving cloth: x,y = top-left of the cloth; worn 0..1 = faded and frayed */
export const Cloth: React.FC<{ x: number; y: number; w: number; h: number; t: number; wave?: number; worn?: number; id: string; seam?: number }> = ({ x, y, w, h, t, wave = 1, worn = 0, id, seam = 0 }) => {
  const N = 16;
  const top = (i: number) => y + Math.sin(i * 0.6 - t * 3.2) * 16 * wave * (i / N);
  const pts = (yy: number) => Array.from({ length: N + 1 }, (_, i) => `${(x + (w * i) / N).toFixed(1)},${(top(i) + yy).toFixed(1)}`);
  const band = (y0: number, y1: number) => `M ${pts(y0).join(" L ")} L ${pts(y1).reverse().join(" L ")} Z`;
  const red = worn ? "#B8545A" : RED;
  const white = worn ? "#E3D5B8" : WHITE;
  return (
    <g>
      <path d={band(0, h / 2)} fill={red} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={band(h / 2, h)} fill={white} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* folds: soft shade bands that travel with the wave */}
      {Array.from({ length: 5 }, (_, k) => {
        const i = 2 + k * 3;
        const px = x + (w * i) / N;
        return <path key={k} d={`M ${px} ${top(i)} L ${px + w / 40} ${top(i + 1) + h} L ${px + w / 18} ${top(i + 1) + h} L ${px + w / 40} ${top(i)} Z`} fill="rgba(20,10,30,0.13)" />;
      })}
      {seam > 0 && <line x1={x} x2={x + w * seam} y1={top(0) + h / 2} y2={top(Math.round(N * seam)) + h / 2} stroke={C.kunyit} strokeWidth={5} strokeDasharray="14 10" />}
      {worn > 0 &&
        Array.from({ length: 22 }, (_, i) => {
          const px = x + 20 + rnd(i, 3) * (w - 40);
          const py = top(Math.round((px - x) / (w / N))) + 12 + rnd(i, 5) * (h - 24);
          return <ellipse key={i} cx={px} cy={py} rx={4 + rnd(i, 7) * 9} ry={3 + rnd(i, 9) * 6} fill="rgba(90,60,30,0.32)" opacity={worn} />;
        })}
      {worn > 0 && Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${x + w} ${top(N) + 20 + i * (h / 6)} l ${12 + rnd(i, 2) * 16} ${rnd(i, 4) * 10 - 5}`} stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={worn} />)}
      <text x={x} y={y} style={{ display: "none" }}>{id}</text>
    </g>
  );
};

const Pole: React.FC<{ x: number; y0: number; y1: number }> = ({ x, y0, y1 }) => (
  <g>
    <rect x={x - 11} y={y0} width={22} height={y1 - y0} rx={8} fill="#7A4B2A" stroke={INK} strokeWidth={5} />
    <circle cx={x} cy={y0 - 6} r={17} fill={C.kunyit} stroke={INK} strokeWidth={5} />
  </g>
);

/** HOOK scene: a flag is hoisted up the pole at dawn, light rays, small crowd of paper silhouettes */
export const HoistScene: React.FC<{ from: number; ghostAt: number }> = ({ from, ghostAt }) => {
  const { t } = useShot();
  const up = ramp(t, from + 0.2, from + 3.4);
  const ghost = ramp(t, ghostAt, ghostAt + 0.8);
  const poleX = 330;
  const flagY = lerp(1000, 520, up);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2B1E5A 0%, #C9566B 48%, #FFB070 78%, #3A2A3A 100%)" }} />
      <Backdrop seed={4} tint="#FFC48A" accent="#C9566B" texture={0.3} />
      <Layer depth={0.3}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <circle cx={780} cy={1010} r={170} fill="#FFE2A8" opacity={0.9} />
          <circle cx={780} cy={1010} r={290} fill="#FFE2A8" opacity={0.18} />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M 780 1010 L ${780 + Math.cos(i * 0.7 + t * 0.1) * 1500} ${1010 + Math.sin(i * 0.7 + t * 0.1) * 1500} L ${780 + Math.cos(i * 0.7 + 0.18 + t * 0.1) * 1500} ${1010 + Math.sin(i * 0.7 + 0.18 + t * 0.1) * 1500} Z`} fill="rgba(255,236,190,0.07)" />)}
        </svg>
      </Layer>
      <Layer depth={0.8}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d="M -50 1120 Q 250 1010 520 1090 T 1130 1060 L 1130 1200 L -50 1200 Z" fill="#3E2A44" />
          <Pole x={poleX} y0={430} y1={1160} />
          <g opacity={1 - ghost * 0.55}>
            <Cloth x={poleX + 11} y={flagY} w={430} h={290} t={t} id="hoist" />
          </g>
          {/* the ghost flag: a second flag slides out of the first, "same but not the same" */}
          <g opacity={ghost * 0.9} transform={`translate(${ghost * 190},${ghost * 120})`}>
            <Cloth x={poleX + 11} y={flagY} w={430} h={290} t={t + 0.7} id="ghost" worn={0} />
          </g>
        </svg>
      </Layer>
      <Layer depth={1.2}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d="M -50 1140 L 1130 1140 L 1130 1330 L -50 1330 Z" fill="#241830" />
          {Array.from({ length: 11 }, (_, i) => {
            const cx = 60 + i * 100 + (i % 2) * 18;
            const bob = Math.sin(t * 2 + i) * 4;
            return (
              <g key={i} transform={`translate(${cx},${1150 + bob})`} fill="#160E22">
                <circle cx={0} cy={-34} r={20} />
                <path d="M -24 70 L -18 -8 Q 0 -18 18 -8 L 24 70 Z" />
              </g>
            );
          })}
        </svg>
      </Layer>
    </>
  );
};

/** JAHIT scene: warm lamp, two cloths come together on a table, a needle stitches the seam (progress via `stitch`) */
export const SewScene: React.FC<{ from: number; sewAt: number; doneAt: number; liftAt: number }> = ({ sewAt, doneAt, liftAt }) => {
  const { t } = useShot();
  const join = ramp(t, sewAt - 1.2, sewAt);
  const stitch = ramp(t, sewAt, doneAt);
  const lift = ramp(t, liftAt, liftAt + 1.4);
  const cx = 540;
  const w = 600, h = 220;
  const seamY = 900;
  const nx = lerp(cx - w / 2, cx + w / 2, stitch);
  const ny = seamY - 70 + Math.sin(stitch * 60) * 46;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 38%, #8C5A32 0%, #4A2C1A 50%, #1B0F0A 100%)" }} />
      <Backdrop seed={8} tint="#FFC27A" accent="#8A4A2A" texture={0.4} />
      <Layer depth={0.9}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* wood table planks */}
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-20} y={720 + i * 120} width={W + 40} height={110} fill={i % 2 ? "#6B4226" : "#7A4B2A"} stroke="rgba(0,0,0,0.35)" strokeWidth={4} />)}
          {/* lamp glow */}
          <circle cx={170} cy={560} r={46} fill="#FFE0A0" />
          <circle cx={170} cy={560} r={300} fill="#FFD48A" opacity={0.18} />
          <path d="M 170 606 L 170 760" stroke="#3A2414" strokeWidth={10} />
          <g opacity={1 - lift}>
            <g transform={`translate(${(1 - join) * -140},0)`}>
              <rect x={cx - w / 2} y={seamY - h} width={w} height={h} fill={RED} stroke={INK} strokeWidth={6} />
              <rect x={cx - w / 2 + 20} y={seamY - h + 20} width={w - 40} height={h - 40} fill="rgba(255,255,255,0.07)" />
            </g>
            <g transform={`translate(${(1 - join) * 140},0)`}>
              <rect x={cx - w / 2} y={seamY} width={w} height={h} fill={WHITE} stroke={INK} strokeWidth={6} />
              <rect x={cx - w / 2 + 20} y={seamY + 20} width={w - 40} height={h - 40} fill="rgba(80,50,20,0.06)" />
            </g>
            {/* stitches */}
            {Array.from({ length: 30 }, (_, i) => {
              const px = cx - w / 2 + 12 + (i * (w - 24)) / 29;
              const on = (px - (cx - w / 2)) / w <= stitch;
              return on ? <path key={i} d={`M ${px - 11} ${seamY - 12} L ${px + 11} ${seamY + 12}`} stroke="#2A1A10" strokeWidth={5} strokeLinecap="round" /> : null;
            })}
            {/* needle + thread */}
            {stitch > 0 && stitch < 1 && (
              <g>
                <path d={`M ${nx} ${ny + 10} Q ${nx - 90} ${ny - 120} ${nx - 240} ${ny - 320}`} stroke={C.kunyit} strokeWidth={4} fill="none" />
                <g transform={`translate(${nx},${ny}) rotate(-62)`}>
                  <rect x={-8} y={-110} width={16} height={130} rx={8} fill="#E9EEF2" stroke={INK} strokeWidth={4} />
                  <ellipse cx={0} cy={-90} rx={4} ry={14} fill={INK} />
                  <path d="M -8 20 L 0 56 L 8 20 Z" fill="#E9EEF2" stroke={INK} strokeWidth={4} />
                </g>
              </g>
            )}
          </g>
          {/* the finished flag lifts, waving, with sparks */}
          <g opacity={lift} transform={`translate(0,${(1 - lift) * 160})`}>
            <Cloth x={cx - w / 2 - 20} y={seamY - h - 40} w={w + 40} h={h * 2 + 20} t={t} id="sewn" wave={0.8} />
            {lift > 0.3 && Array.from({ length: 14 }, (_, i) => {
              const p = ((t - liftAt) * 0.9 + i * 0.13) % 1;
              return <circle key={i} cx={cx + Math.cos(i * 2.1) * (260 + 160 * p)} cy={seamY - 60 + Math.sin(i * 2.1) * (240 + 160 * p) - 160 * p} r={9 * (1 - p)} fill={C.kunyit} opacity={1 - p} />;
            })}
          </g>
        </svg>
      </Layer>
    </>
  );
};

const Satchel: React.FC<{ x: number; y: number; s: number; flip?: boolean; open: number }> = ({ x, y, s, flip, open }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <path d="M -130 -40 Q 0 -250 130 -40" fill="none" stroke="#3A2414" strokeWidth={16} strokeLinecap="round" />
    <path d="M -150 -30 L 150 -30 L 130 170 Q 0 200 -130 170 Z" fill="#9B6636" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d={`M -150 -30 Q 0 ${-120 + open * -70} 150 -30 L 140 ${-30 + 70} Q 0 ${40 - open * 40} -140 ${-30 + 70} Z`} fill="#B27A44" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <circle cx={0} cy={60 - open * 30} r={16} fill={C.kunyit} stroke={INK} strokeWidth={5} />
  </g>
);

/** TEBAK + REVEAL + SAMBUNG: a whole flag, a "?"; at the reveal it is split, red goes into one satchel, white into the other;
 *  later both come back out and are stitched together again */
export const SplitBagsScene: React.FC<{ tebakAt: number; splitAt: number; backAt: number; stitchAt: number }> = ({ tebakAt, splitAt, backAt, stitchAt }) => {
  const { t } = useShot();
  const q = ramp(t, tebakAt, tebakAt + 0.6);
  const split = ramp(t, splitAt, splitAt + 1.0);
  const into = ramp(t, splitAt + 0.9, splitAt + 2.0);
  const back = ramp(t, backAt, backAt + 1.2);
  const sew = ramp(t, stitchAt, stitchAt + 1.6);
  const fw = 560, fh = 340;
  // positions of the two halves: together (540, 760) -> apart -> into bags (270 / 810, 1020) -> back to the middle
  const redX = lerp(lerp(540 - fw / 2, 60, split), 160, into);
  const whiteX = lerp(lerp(540 - fw / 2, 480, split), 700, into);
  const hy = lerp(lerp(660, 600, split), 960, into);
  const hideBags = into > 0.7 ? 1 - back : 0;
  const mid = 540 - fw / 2;
  const rX = lerp(redX, mid, back), wX = lerp(whiteX, mid, back);
  const hyW = hy + (fh / 2) * (1 - split); // before the split the white half sits under the red one (a whole flag)
  const rY = lerp(hy, 700, back), wY = lerp(hyW, 700 + fh / 2, back);
  const wobble = Math.sin(t * 3) * 6;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #14213D 0%, #2B2D5A 55%, #1B1030 100%)" }} />
      <Backdrop seed={12} tint="#7FB6FF" accent="#C9566B" texture={0.3} />
      <Layer depth={0.9}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* night street: moon, far houses */}
          <circle cx={880} cy={330} r={74} fill="#FFF0C4" opacity={0.95} />
          <circle cx={880} cy={330} r={170} fill="#FFF0C4" opacity={0.12} />
          {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${i * 150 - 20} 1180 L ${i * 150 - 20} ${1030 + rnd(i, 3) * 90} L ${i * 150 + 55} ${980 + rnd(i, 3) * 90} L ${i * 150 + 130} ${1030 + rnd(i, 3) * 90} L ${i * 150 + 130} 1180 Z`} fill={i % 2 ? "#1B1A3A" : "#241F46"} />)}
          {Array.from({ length: 8 }, (_, i) => <rect key={`w${i}`} x={i * 150 + 36} y={1090} width={26} height={34} fill="#FFD48A" opacity={0.5 + 0.4 * Math.sin(t * 2 + i)} />)}
          {/* satchels (appear when halves go in) */}
          <g opacity={ramp(t, splitAt + 0.5, splitAt + 1.0) * (1 - back)}>
            <Satchel x={270} y={1010 + wobble} s={1.05} open={1 - into} />
            <Satchel x={810} y={1010 - wobble} s={1.05} flip open={1 - into} />
          </g>
          {/* the cloth halves */}
          <g opacity={into > 0.7 && back < 0.05 ? 0 : 1}>
            <svg x={rX} y={rY} overflow="visible"><rect x={0} y={0} width={fw} height={fh / 2} fill={RED} stroke={INK} strokeWidth={6} rx={4} /></svg>
            <svg x={wX} y={wY} overflow="visible"><rect x={0} y={0} width={fw} height={fh / 2} fill={WHITE} stroke={INK} strokeWidth={6} rx={4} /></svg>
          </g>
          {back > 0.95 && sew > 0 && (
            <g>
              <line x1={mid} x2={mid + fw * sew} y1={700 + fh / 2} y2={700 + fh / 2} stroke={C.kunyit} strokeWidth={7} strokeDasharray="16 10" style={{ filter: `drop-shadow(0 0 10px ${C.kunyit})` }} />
              <circle cx={mid + fw * sew} cy={700 + fh / 2} r={16 + 6 * Math.sin(t * 20)} fill="#FFFFFF" style={{ filter: `drop-shadow(0 0 16px ${C.kunyit})` }} />
            </g>
          )}
          {/* the question mark over the whole flag */}
          {q > 0 && split < 0.3 && <text x={540} y={640} textAnchor="middle" opacity={q} style={{ fontFamily: "inherit", fontWeight: 800, fontSize: 200, fill: C.kunyit, stroke: INK, strokeWidth: 10, paintOrder: "stroke" }}>?</text>}
        </svg>
      </Layer>
    </>
  );
};

/** worn original, framed under glass (for the BeforeAfter "before") */
export const WornOriginal: React.FC<{ glow?: number }> = ({ glow = 1 }) => {
  const { t } = useShot();
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%, #6A5A44 0%, #2E2418 60%, #120C08 100%)" }} />
      <Backdrop seed={15} tint="#E9C98A" accent="#7A5A3A" texture={0.4} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={540} cy={870} rx={470} ry={380} fill="#FFE9B8" opacity={0.1 * glow} />
        <Cloth x={160} y={650} w={760} h={440} t={t} wave={0.25} worn={1} id="worn" />
        {/* dust motes */}
        {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={(rnd(i, 4) * W + t * 12 * (1 + rnd(i, 6))) % W} cy={500 + ((rnd(i, 8) * 800 - t * 14) % 800 + 800) % 800} r={2 + rnd(i, 2) * 4} fill="#FFF2D0" opacity={0.5} />)}
      </svg>
    </div>
  );
};

/** fresh replica waving at a ceremony (the BeforeAfter "after") */
export const FreshReplica: React.FC = () => {
  const { t } = useShot();
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2E7BD6 0%, #8FD0FF 55%, #E9F6FF 100%)" }} />
      <Backdrop seed={16} tint="#FFFFFF" accent="#3DDBD9" texture={0.2} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 4 }, (_, i) => {
          const x = ((i * 380 + t * (20 + i * 7)) % 1500) - 250;
          return <path key={i} d={`M ${x} ${300 + i * 90} a 60 50 0 0 1 100 -30 a 70 60 0 0 1 120 10 a 50 45 0 0 1 60 60 z`} fill="#FFFFFF" opacity={0.85} />;
        })}
        <Pole x={170} y0={420} y1={1180} />
        <Cloth x={181} y={470} w={760} h={440} t={t} id="fresh" wave={1.2} />
        <path d="M -50 1180 Q 300 1100 600 1170 T 1130 1150 L 1130 1330 L -50 1330 Z" fill="#2F8F5B" />
      </svg>
    </div>
  );
};

/** TODAY + QUESTION: the original lies safe in a glass case under a spotlight; guards' shadows, sparkle */
export const GlassCase: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const glint = ramp(t, from + 0.4, from + 1.6);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 30%, #3A3F6B 0%, #1A1633 55%, #0A0814 100%)" }} />
      <Backdrop seed={21} tint="#9FB4FF" accent="#C9566B" texture={0.3} />
      <Layer depth={0.8}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d="M 340 -20 L 740 -20 L 1020 1250 L 60 1250 Z" fill="rgba(255,244,214,0.10)" />
          <path d="M 440 -20 L 640 -20 L 800 1250 L 280 1250 Z" fill="rgba(255,244,214,0.10)" />
          {/* museum floor */}
          <path d="M -50 1150 L 1130 1150 L 1130 1400 L -50 1400 Z" fill="#17122B" />
          {Array.from({ length: 6 }, (_, i) => <line key={i} x1={i * 220 - 50} x2={540 + (i - 2.5) * 520} y1={1150} y2={1400} stroke="rgba(255,255,255,0.08)" strokeWidth={3} />)}
        </svg>
      </Layer>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {/* pedestal */}
        <rect x={190} y={1060} width={700} height={150} rx={10} fill="#3B3358" stroke={INK} strokeWidth={6} />
        <Cloth x={260} y={690} w={560} h={330} t={t} wave={0.1} worn={0.8} id="case" />
        {/* glass: border, reflection streaks */}
        <rect x={230} y={640} width={620} height={420} rx={14} fill="rgba(180,220,255,0.10)" stroke="rgba(200,230,255,0.85)" strokeWidth={8} />
        <path d="M 270 650 L 380 650 L 300 1050 L 250 1050 Z" fill="rgba(255,255,255,0.18)" />
        <path d="M 420 650 L 450 650 L 380 1050 L 355 1050 Z" fill="rgba(255,255,255,0.12)" />
        <g opacity={glint} transform={`translate(${lerp(240, 840, glint)},${700})`}>
          <path d="M 0 -24 L 6 -6 L 24 0 L 6 6 L 0 24 L -6 6 L -24 0 L -6 -6 Z" fill="#FFFFFF" />
        </g>
        {/* a lock */}
        <g transform="translate(540,1130)">
          <rect x={-28} y={-6} width={56} height={44} rx={8} fill={C.kunyit} stroke={INK} strokeWidth={5} />
          <path d="M -16 -6 L -16 -26 a 16 16 0 0 1 32 0 L 16 -6" fill="none" stroke={INK} strokeWidth={7} />
        </g>
      </svg>
    </>
  );
};

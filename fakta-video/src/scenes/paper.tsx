// 2.5D paper cut-out places (owner, 3 Dec 2026), in the paper look of PomProds' style D: every shape is a card with a
// white cut edge and a real offset shadow, shaded on the side away from the light, on parallax planes, with light that
// changes over the shot (dawn / day / dusk / night). Drawn as SVG (no 3D engine, so renders stay fast).
//   <PaperScene kind="sea" ships={2} light={["day", "dusk"]} from to />
//   kinds: sea (pinisi ships sailing), harbour, temple (stupa terraces) or candi (tall spires), volcano (erupt={t}),
//          city (lit windows at night, moving cars), village (rumah panggung, palms, rice terraces),
//          garden (owner 6 Dec 2026, Bogor redo: a tree-lined garden avenue with huge old trees and flowering beds),
//          greenhouse (a glass house full of potted plants and a botanist holding a plant)
//          storm (owner 4 Dec 2026: dark sky, rain, lightning at `flashes`, big waves, one ship rocking hard)
//   crew={[{ at, mood }]}: three little sailors on the (hero) ship whose faces react over time
//          (happy, scared, shocked, cheer, neutral); with crew the first ship stays in the middle of the frame
import React from "react";
import { C, W } from "../theme";
import { Grade, Layer, Shot, clamp01, lerp, ramp, useShot, type Enter, type Move } from "./shot";

export type TimeOfDay = "dawn" | "day" | "dusk" | "night";
export type PaperKind = "sea" | "harbour" | "temple" | "candi" | "volcano" | "city" | "village" | "storm" | "garden" | "greenhouse";
export type CrewMood = "happy" | "scared" | "shocked" | "cheer" | "neutral";
type Crew = { at: number; mood: CrewMood }[];
const SKY: Record<TimeOfDay, { top: string; bottom: string; sun: string; ambient: string; dark: number }> = {
  dawn: { top: "#5B4B9A", bottom: "#FFB38A", sun: "#FFD08A", ambient: "#FFC7AE", dark: 0.1 },
  day: { top: "#3FA9F5", bottom: "#BFE8FF", sun: "#FFF1B8", ambient: "#FFFFFF", dark: 0 },
  dusk: { top: "#2A1E5C", bottom: "#FF7A4D", sun: "#FFB000", ambient: "#FF9A6B", dark: 0.25 },
  night: { top: "#07061A", bottom: "#1B2550", sun: "#F4F1E0", ambient: "#6C7BD9", dark: 0.6 },
};
// "#RRGGBB" or "rgb(r,g,b)" (mix returns rgb(), and colours are mixed twice: light, then eruption)
const hex = (h: string) => (h.startsWith("rgb") ? (h.match(/\d+/g) ?? ["0", "0", "0"]).slice(0, 3).map(Number) : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const mix = (a: string, b: string, k: number) => `rgb(${hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], k))).join(",")})`;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const EDGE = "#FDF8EE";
const HORIZON = 1060;

/** a paper card: shadow copy, the shape with a white cut edge, and an optional shade overlay */
const Card: React.FC<{ d: string; fill: string; shade?: string; edge?: number; sh?: number }> = ({ d, fill, shade, edge = 6, sh = 1 }) => (
  <>
    <path d={d} fill="rgba(10,6,20,0.38)" transform={`translate(${10 * sh},${14 * sh})`} />
    <path d={d} fill={fill} stroke={EDGE} strokeWidth={edge} strokeLinejoin="round" />
    {shade && <path d={shade} fill="rgba(10,6,30,0.28)" />}
  </>
);

export const PaperScene: React.FC<{
  from: number;
  to: number;
  kind: PaperKind;
  light?: [TimeOfDay, TimeOfDay];
  erupt?: number; // volcano: time of the eruption
  ships?: number; // sea / harbour: how many ships sail by
  crew?: Crew; // sailors on the first ship, with their mood over time
  flashes?: number[]; // storm: lightning times
  enter?: Enter;
  move?: Move;
  first?: boolean;
  children?: React.ReactNode; // extra layers (e.g. a pin or a label in the scene)
}> = ({ from, to, kind, light = ["day", "day"], erupt, ships = 2, crew, flashes, enter = "zoom", move = "panR", first, children }) => (
  <Shot from={from} to={to} look="paper" enter={enter} move={move} first={first} amount={1.2}>
    <PaperInner kind={kind} light={kind === "storm" ? ["night", "night"] : light} erupt={erupt} ships={kind === "storm" ? 1 : ships} crew={crew} flashes={flashes} />
    {children}
    <Grade tint="rgba(255,176,0,0.12)" strength={0.8} />
  </Shot>
);

const PaperInner: React.FC<{ kind: PaperKind; light: [TimeOfDay, TimeOfDay]; erupt?: number; ships: number; crew?: Crew; flashes?: number[] }> = ({ kind, light, erupt, ships, crew, flashes }) => {
  const { t, p, from } = useShot();
  const storm = kind === "storm";
  const flash = storm ? Math.max(0, ...(flashes ?? [0.8, 3.1, 5.4].map((x) => x + from)).map((f) => (t >= f && t < f + 0.45 ? (1 - (t - f) / 0.45) * (0.6 + 0.4 * Math.sin((t - f) * 60)) : 0))) : 0;
  const k = ramp(p, 0.15, 0.85);
  const a = SKY[light[0]];
  const b = SKY[light[1]];
  const boom = erupt !== undefined ? ramp(t, erupt, erupt + 1.2) : 0;
  const top = mix(mix(a.top, b.top, k), "#3A0D12", boom * 0.6);
  const bottom = mix(mix(a.bottom, b.bottom, k), "#FF5A1F", boom * 0.5);
  const dark = lerp(a.dark, b.dark, k);
  const sunY = lerp(560, 1000, light[1] === "night" || light[1] === "dusk" ? k : 0) - (light[0] === "dawn" ? 300 * k : 0);
  const night = clamp01((dark - 0.2) / 0.4);
  const water = kind === "sea" || kind === "harbour" || storm;
  const hero = storm || !!crew;
  return (
    <>
      {/* sky */}
      <div style={{ position: "absolute", inset: 0, background: storm ? "linear-gradient(180deg, #0B0F1E 0%, #27304A 58%, #27304A 100%)" : `linear-gradient(180deg, ${top} 0%, ${bottom} 58%, ${bottom} 100%)` }} />
      <Layer depth={0.15}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 60 }, (_, i) => (
            <circle key={i} cx={rnd(i) * W} cy={rnd(i + 99) * 900} r={2 + rnd(i + 7) * 3} fill="#FFF" opacity={night * (0.5 + 0.5 * Math.sin(t * 2 + i))} />
          ))}
          {!storm && <circle cx={760} cy={sunY} r={110} fill={mix(a.sun, b.sun, k)} opacity={0.95} />}
          {!storm && <circle cx={760} cy={sunY} r={190} fill={mix(a.sun, b.sun, k)} opacity={0.18} />}
          {storm && flash > 0.3 && <path d="M 700 120 L 640 380 L 700 380 L 610 700 L 760 330 L 690 330 L 760 120 Z" fill="#FFF6C8" opacity={flash} style={{ filter: "drop-shadow(0 0 30px #FFF6C8)" }} />}
        </svg>
      </Layer>
      {/* clouds */}
      <Layer depth={0.3}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[0, 1, 2].map((i) => {
            const x = ((i * 430 + t * (18 + i * 6)) % 1500) - 250;
            const y = 260 + i * 150;
            return <Card key={i} sh={0.5} d={`M ${x} ${y} a 60 50 0 0 1 100 -30 a 70 60 0 0 1 120 10 a 50 45 0 0 1 60 60 z`} fill={storm ? "#3A4260" : mix("#FFFFFF", "#5A6290", dark)} />;
          })}
          {storm && [0, 1, 2, 3].map((i) => {
            const x = ((i * 380 + t * 60) % 1700) - 400;
            return <Card key={`s${i}`} sh={0.4} d={`M ${x} ${120 + (i % 2) * 120} a 120 90 0 0 1 200 -40 a 140 110 0 0 1 240 30 a 100 90 0 0 1 100 110 z`} fill="#2A3150" />;
          })}
        </svg>
      </Layer>
      {/* far hills */}
      <Layer depth={0.45}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <Card d={`M -200 ${HORIZON} L 80 ${HORIZON - 260} L 300 ${HORIZON - 150} L 520 ${HORIZON - 330} L 800 ${HORIZON - 170} L 1050 ${HORIZON - 290} L 1300 ${HORIZON} Z`} fill={mix("#4E8A6A", "#1E2A44", dark)} shade={`M 520 ${HORIZON - 330} L 800 ${HORIZON - 170} L 800 ${HORIZON} L 560 ${HORIZON} Z`} />
        </svg>
      </Layer>
      {/* the place */}
      <Layer depth={0.8}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g transform={`translate(540,${HORIZON}) scale(1.22) translate(-540,${-HORIZON})`}>
          {kind === "volcano" && <Volcano t={t} boom={boom} dark={dark} />}
          {(kind === "temple" || kind === "candi") && <Temple candi={kind === "candi"} dark={dark} />}
          {kind === "city" && <City t={t} night={night} dark={dark} />}
          {kind === "village" && <Village t={t} dark={dark} />}
          {kind === "garden" && <Garden t={t} dark={dark} />}
          {kind === "greenhouse" && <Greenhouse t={t} dark={dark} />}
          {kind === "harbour" && <Harbour dark={dark} night={night} />}
          {water && <Water t={t} dark={dark} big={storm} />}
          {water && Array.from({ length: ships }, (_, i) => <Ship key={i} t={t} i={i} dark={dark} hero={hero && i === 0} rock={storm ? 3 : 1} crew={i === 0 ? crew : undefined} />)}
          </g>
          {!water && (
            <>
              <Card sh={0.6} d={`M -200 ${HORIZON + 60} Q 540 ${HORIZON + 10} 1300 ${HORIZON + 60} L 1300 2000 L -200 2000 Z`} fill={mix(kind === "volcano" ? "#5C4A3D" : "#5FA35A", "#16202E", dark)} />
              {/* field strips and a path, so the ground has depth */}
              {[0, 1, 2, 3].map((i) => (
                <path key={i} d={`M -200 ${HORIZON + 150 + i * 95} Q 540 ${HORIZON + 95 + i * 105} 1300 ${HORIZON + 160 + i * 95}`} stroke={mix(kind === "volcano" ? "#4A3B31" : "#4C8C48", "#10161F", dark)} strokeWidth={34 + i * 10} fill="none" opacity={0.75} />
              ))}
              <path d={`M 470 ${HORIZON + 70} Q 520 ${HORIZON + 300} 380 2000 L 700 2000 Q 600 ${HORIZON + 300} 610 ${HORIZON + 70} Z`} fill={mix("#D9B98A", "#2A2630", dark)} stroke={EDGE} strokeWidth={4} />
            </>
          )}
        </svg>
      </Layer>
      {/* near foreground */}
      <Layer depth={1.3}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {water ? (
            <Card d={`M -200 1560 Q 200 1500 540 1540 T 1300 1530 L 1300 2100 L -200 2100 Z`} fill={mix("#1C6E8C", "#0B1A2E", dark)} />
          ) : (
            <>
              {kind === "garden" ? (
                <>
                  <BigTree x={-20} y={1640} s={1.5} t={t} dark={dark} />
                  <BigTree x={1100} y={1660} s={1.35} t={t + 1} dark={dark} flip />
                </>
              ) : (
                <>
                  <Palm x={-30} y={1600} s={1.3} t={t} dark={dark} />
                  <Palm x={1080} y={1640} s={1.1} t={t + 1} dark={dark} flip />
                </>
              )}
              <Card d={`M -200 1580 Q 540 1500 1300 1600 L 1300 2100 L -200 2100 Z`} fill={mix("#3E7D44", "#0E1A20", dark)} />
            </>
          )}
        </svg>
      </Layer>
      {/* light: ambient tint over everything (multiply) + glow from the eruption */}
      <div style={{ position: "absolute", inset: 0, background: mix(a.ambient, b.ambient, k), mixBlendMode: "multiply", opacity: 0.35 }} />
      {storm && (
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 70 }, (_, i) => {
            const x = (rnd(i) * 1300 + t * 260) % 1300 - 100;
            const y = (rnd(i + 50) * 1920 + t * 1500) % 1920;
            return <path key={i} d={`M ${x} ${y} l -26 70`} stroke="#B8C6E8" strokeWidth={4} opacity={0.45} strokeLinecap="round" />;
          })}
        </svg>
      )}
      {flash > 0 && <div style={{ position: "absolute", inset: 0, background: "#EAF0FF", opacity: flash * 0.55, mixBlendMode: "screen" }} />}
      {boom > 0 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 50%, rgba(255,120,30,${0.45 * boom}) 0%, rgba(0,0,0,0) 60%)` }} />}
    </>
  );
};

const Water: React.FC<{ t: number; dark: number; big?: boolean }> = ({ t, dark, big }) => (
  <>
    {[0, 1, 2].map((i) => {
      const y = HORIZON + 40 + i * 120 + (big ? 30 * Math.sin(t * 1.6 + i) : 0);
      const off = ((t * (30 + i * 25) * (big ? 2.2 : 1) * (i % 2 ? -1 : 1)) % 160) - 160;
      let d = `M ${-200 + off} ${y}`;
      for (let x = -200; x < 1400; x += 80) d += big ? ` q 40 -70 80 0` : ` q 40 -26 80 0`;
      d += ` L 1500 2000 L -200 2000 Z`;
      return <Card key={i} sh={0.5} d={d} fill={mix(["#3FB4D6", "#2A93BD", "#1F78A3"][i], "#0C1C36", dark)} />;
    })}
  </>
);

const SKIN = "#C68A5E";
const Sailor: React.FC<{ x: number; shirt: string; mood: CrewMood; pop: number; t: number; i: number }> = ({ x, shirt, mood, pop, t, i }) => {
  const up = mood === "cheer";
  const jump = (up ? Math.abs(Math.sin(t * 7 + i)) * 18 : 0) + 14 * Math.sin(pop * Math.PI);
  const shake = mood === "scared" ? 3 * Math.sin(t * 40 + i) : 0;
  const mouth: Record<CrewMood, string> = {
    happy: "M -9 6 Q 0 15 9 6",
    cheer: "M -10 4 Q 0 20 10 4 Z",
    scared: "M -9 10 q 4.5 -5 9 0 q 4.5 5 9 0",
    shocked: "M -6 8 a 6 8 0 1 0 12 0 a 6 8 0 1 0 -12 0",
    neutral: "M -8 9 L 8 9",
  };
  return (
    <g transform={`translate(${x + shake},${-jump})`}>
      <path d={up ? "M -18 -34 L -34 -76 M 18 -34 L 34 -76" : mood === "scared" ? "M -18 -34 L -26 -60 M 18 -34 L 26 -60" : "M -18 -34 L -26 -4 M 18 -34 L 26 -4"} stroke={SKIN} strokeWidth={9} strokeLinecap="round" />
      <path d="M -22 0 L -18 -42 Q 0 -50 18 -42 L 22 0 Z" fill={shirt} stroke={EDGE} strokeWidth={4} />
      <circle cy={-66} r={22} fill={SKIN} stroke={EDGE} strokeWidth={4} />
      <path d="M -22 -74 Q 0 -96 22 -74 Z" fill={C.koral} />
      <circle cx={-8} cy={-70} r={mood === "shocked" || mood === "scared" ? 4.5 : 3.2} fill={C.tinta} />
      <circle cx={8} cy={-70} r={mood === "shocked" || mood === "scared" ? 4.5 : 3.2} fill={C.tinta} />
      <path d={mouth[mood]} transform="translate(0,-62)" fill={mood === "shocked" || mood === "cheer" ? C.tinta : "none"} stroke={C.tinta} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
};
const Ship: React.FC<{ t: number; i: number; dark: number; hero?: boolean; rock?: number; crew?: Crew }> = ({ t, i, dark, hero, rock = 1, crew }) => {
  const dir = hero ? 1 : i % 2 ? -1 : 1;
  const x = hero ? 540 + 60 * Math.sin(t * 0.35) : dir > 0 ? ((t * 45 + i * 520) % 1600) - 300 : 1300 - ((t * 38 + i * 520) % 1600);
  const y = hero ? HORIZON + 150 + 14 * rock * Math.sin(t * 1.6) : HORIZON + 70 + (i % 2) * 150 + 8 * Math.sin(t * 2 + i);
  const s = hero ? 1.45 : 0.9 + (i % 2) * 0.35;
  const hull = "M -150 0 L 150 0 Q 130 50 90 60 L -100 60 Q -140 40 -150 0 Z";
  const cur = crew?.length ? [...crew].filter((c) => c.at <= t).pop() ?? crew[0] : undefined;
  const pop = cur ? clamp01((t - cur.at) / 0.4) : 0;
  return (
    <g transform={`translate(${x},${y}) rotate(${2.5 * rock * Math.sin(t * 1.7 + i)}) scale(${s * dir},${s})`}>
      <Card d={hull} fill={mix("#8B4A2B", "#2A1A20", dark)} shade="M -100 40 L 110 40 L 90 60 L -100 60 Z" />
      <path d="M -20 0 L -20 -230 M 60 0 L 60 -190" stroke={mix("#5A3420", "#1A1018", dark)} strokeWidth={8} />
      {/* pinisi-style sails: several triangles */}
      <Card d="M -16 -220 L -16 -30 L -120 -30 Z" fill={mix(C.krim, "#7A7A9A", dark)} shade="M -16 -220 L -16 -30 L -60 -30 Z" />
      <Card d="M -16 -220 L -16 -60 L 50 -60 Z" fill={mix(C.krim, "#7A7A9A", dark)} />
      <Card d="M 64 -180 L 64 -30 L 150 -30 Z" fill={mix(C.krim, "#7A7A9A", dark)} shade="M 64 -180 L 64 -30 L 100 -30 Z" />
      <path d={`M -20 -230 l 50 ${10 + 8 * Math.sin(t * 6 + i)} l -50 14 z`} fill={C.koral} />
      {cur && [-95, 10, 108].map((sx, j) => <Sailor key={j} x={sx} shirt={[C.toska, C.kunyit, C.koral][j]} mood={cur.mood} pop={pop} t={t} i={j} />)}
    </g>
  );
};

const Harbour: React.FC<{ dark: number; night: number }> = ({ dark, night }) => (
  <>
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <Card d={`M ${40 + i * 170} ${HORIZON - 150 - i * 20} h 150 v ${190 + i * 20} h -150 Z`} fill={mix(["#C8553D", "#E0A458", "#5B8E7D"][i], "#1B2033", dark)} shade={`M ${130 + i * 170} ${HORIZON - 150 - i * 20} h 60 v ${190 + i * 20} h -60 Z`} />
        <rect x={70 + i * 170} y={HORIZON - 100} width={40} height={30} fill={night > 0.3 ? "#FFD27A" : "rgba(10,10,30,0.4)"} />
      </g>
    ))}
    <path d={`M 700 ${HORIZON + 30} L 700 ${HORIZON - 330} L 960 ${HORIZON - 330} M 700 ${HORIZON - 260} L 880 ${HORIZON - 330} M 930 ${HORIZON - 330} L 930 ${HORIZON - 180}`} stroke={mix("#F2B134", "#3A3040", dark)} strokeWidth={14} fill="none" strokeLinecap="round" />
    <Card d={`M -100 ${HORIZON + 10} h 760 v 34 h -760 Z`} fill={mix("#9C6B43", "#2A1E22", dark)} />
    {Array.from({ length: 9 }, (_, i) => (
      <rect key={i} x={-60 + i * 85} y={HORIZON + 40} width={16} height={90} fill={mix("#6B4426", "#1A1218", dark)} />
    ))}
  </>
);

const Temple: React.FC<{ candi: boolean; dark: number }> = ({ candi, dark }) => {
  const stone = mix("#9A9384", "#2B2C3A", dark);
  const cx = 540;
  if (candi) {
    // tall spires (Prambanan-like silhouette, generic)
    const spire = (x: number, h: number, w: number, key: number) => (
      <g key={key}>
        <Card d={`M ${x - w} ${HORIZON + 20} L ${x - w * 0.8} ${HORIZON - h * 0.45} L ${x - w * 0.45} ${HORIZON - h * 0.8} L ${x} ${HORIZON - h} L ${x + w * 0.45} ${HORIZON - h * 0.8} L ${x + w * 0.8} ${HORIZON - h * 0.45} L ${x + w} ${HORIZON + 20} Z`} fill={stone} shade={`M ${x} ${HORIZON - h} L ${x + w * 0.45} ${HORIZON - h * 0.8} L ${x + w * 0.8} ${HORIZON - h * 0.45} L ${x + w} ${HORIZON + 20} L ${x} ${HORIZON + 20} Z`} />
        {[0.25, 0.5, 0.7].map((f) => (
          <path key={f} d={`M ${x - w * (0.9 - f * 0.5)} ${HORIZON - h * f} h ${w * 2 * (0.9 - f * 0.5)}`} stroke={EDGE} strokeWidth={4} opacity={0.6} />
        ))}
      </g>
    );
    return <>{[spire(260, 380, 110, 0), spire(820, 380, 110, 1), spire(cx, 560, 160, 2)]}</>;
  }
  // stupa terraces (Borobudur-like silhouette, generic)
  const levels = [460, 400, 340, 270, 200];
  return (
    <>
      {levels.map((w, i) => {
        const y = HORIZON - 40 - i * 62;
        return <Card key={i} d={`M ${cx - w} ${y + 62} L ${cx - w + 14} ${y} L ${cx + w - 14} ${y} L ${cx + w} ${y + 62} Z`} fill={stone} shade={`M ${cx + w * 0.35} ${y} L ${cx + w - 14} ${y} L ${cx + w} ${y + 62} L ${cx + w * 0.35} ${y + 62} Z`} />;
      })}
      {[2, 3, 4].map((lv) => {
        const w = levels[lv];
        const y = HORIZON - 40 - lv * 62;
        const n = 7 - (lv - 2) * 2;
        return Array.from({ length: n }, (_, j) => {
          const x = cx - w + 40 + (j * (2 * w - 80)) / (n - 1);
          return <Card key={`${lv}-${j}`} sh={0.5} edge={4} d={`M ${x - 26} ${y} a 26 30 0 0 1 52 0 Z M ${x - 4} ${y - 30} l 4 -22 l 4 22 Z`} fill={stone} />;
        });
      })}
      <Card d={`M ${cx - 80} ${HORIZON - 350} a 80 90 0 0 1 160 0 Z M ${cx - 8} ${HORIZON - 440} l 8 -70 l 8 70 Z`} fill={stone} shade={`M ${cx} ${HORIZON - 440} a 80 90 0 0 1 80 90 L ${cx} ${HORIZON - 350} Z`} />
    </>
  );
};

const Volcano: React.FC<{ t: number; boom: number; dark: number }> = ({ t, boom, dark }) => {
  const rock = mix("#6E5A4E", "#221C26", dark);
  return (
    <>
      {/* smoke / ash */}
      {Array.from({ length: 10 }, (_, i) => {
        const life = ((t * 0.35 + i / 10) % 1);
        const big = 1 + boom * 2.2;
        return <circle key={i} cx={540 + 60 * Math.sin(i * 2.1 + t * 0.3) * life * big} cy={HORIZON - 520 - life * 520 * big} r={(40 + life * 110) * big} fill={mix("#D8D2CC", "#3A3036", Math.min(1, dark + boom * 0.6))} opacity={(1 - life) * 0.85} />;
      })}
      <Card d={`M 120 ${HORIZON + 40} L 450 ${HORIZON - 500} L 630 ${HORIZON - 500} L 980 ${HORIZON + 40} Z`} fill={rock} shade={`M 540 ${HORIZON - 500} L 630 ${HORIZON - 500} L 980 ${HORIZON + 40} L 600 ${HORIZON + 40} Z`} />
      <path d={`M 450 ${HORIZON - 500} Q 540 ${HORIZON - 470} 630 ${HORIZON - 500}`} stroke={boom > 0 ? "#FF7A1A" : EDGE} strokeWidth={10} fill="none" />
      {boom > 0 &&
        [-1, 1, 0].map((s, i) => (
          <path key={i} d={`M ${540 + s * 50} ${HORIZON - 495} Q ${540 + s * 140} ${HORIZON - 300} ${540 + s * 260 + i * 20} ${HORIZON - 500 + 540 * boom}`} stroke="#FF6A00" strokeWidth={22} fill="none" strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - boom)} style={{ filter: "drop-shadow(0 0 14px #FFB000)" }} />
        ))}
      {boom > 0 &&
        Array.from({ length: 8 }, (_, i) => {
          const q = (t * 0.8 + i * 0.13) % 1;
          return <circle key={i} cx={540 + (rnd(i) - 0.5) * 700 * q} cy={HORIZON - 520 - 400 * Math.sin(q * Math.PI)} r={12} fill="#FFB000" opacity={boom} />;
        })}
    </>
  );
};

const City: React.FC<{ t: number; night: number; dark: number }> = ({ t, night, dark }) => {
  const blocks = Array.from({ length: 11 }, (_, i) => ({ x: -40 + i * 105, w: 90 + rnd(i) * 30, h: 180 + rnd(i + 5) * 380 }));
  return (
    <>
      {blocks.map((b, i) => (
        <g key={i}>
          <Card d={`M ${b.x} ${HORIZON + 20} v ${-b.h} h ${b.w} v ${b.h} Z`} fill={mix(["#5B7DB1", "#7A6FB0", "#4F9DA6"][i % 3], "#141A2E", dark)} shade={`M ${b.x + b.w * 0.65} ${HORIZON + 20} v ${-b.h} h ${b.w * 0.35} v ${b.h} Z`} edge={5} />
          {Array.from({ length: Math.floor(b.h / 60) * 2 }, (_, j) => {
            const on = rnd(i * 31 + j) < 0.55;
            return <rect key={j} x={b.x + 14 + (j % 2) * (b.w / 2 - 6)} y={HORIZON - b.h + 30 + Math.floor(j / 2) * 60} width={b.w / 2 - 26} height={26} fill={on && night > 0.2 ? "#FFD27A" : "rgba(255,255,255,0.18)"} opacity={on ? 0.4 + 0.6 * night : 1} />;
          })}
        </g>
      ))}
      <Card d={`M -200 ${HORIZON + 20} h 1500 v 60 h -1500 Z`} fill={mix("#3A3A48", "#111118", dark)} />
      {Array.from({ length: 6 }, (_, i) => {
        const x = ((t * (90 + i * 20) + i * 300) % 1500) - 200;
        return <rect key={i} x={i % 2 ? 1080 - x : x} y={HORIZON + 32 + (i % 2) * 24} width={56} height={20} rx={8} fill={["#FF5D73", "#FFB000", "#3DDBD9"][i % 3]} />;
      })}
    </>
  );
};

const Palm: React.FC<{ x: number; y: number; s: number; t: number; dark: number; flip?: boolean }> = ({ x, y, s, t, dark, flip }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <path d="M 0 0 Q 40 -200 90 -380" stroke={mix("#8A5A3B", "#1E1418", dark)} strokeWidth={26} fill="none" />
    {[0, 1, 2, 3, 4].map((i) => (
      <Card key={i} sh={0.5} edge={4} d={`M 90 -380 q ${60 + i * 10} ${-60 + i * 35 + 6 * Math.sin(t * 2 + i)} ${150 - i * 70} ${40 + i * 30} q -60 -40 ${-150 + i * 70} ${-40 - i * 30} Z`} fill={mix("#3C9A4E", "#10221A", dark)} />
    ))}
  </g>
);

const Village: React.FC<{ t: number; dark: number }> = ({ t, dark }) => (
  <>
    {/* rice terraces */}
    {[0, 1, 2, 3].map((i) => (
      <Card key={i} sh={0.4} d={`M -200 ${HORIZON - 60 + i * 50} Q 540 ${HORIZON - 110 + i * 50} 1300 ${HORIZON - 60 + i * 50} L 1300 ${HORIZON + 20 + i * 50} L -200 ${HORIZON + 20 + i * 50} Z`} fill={mix(["#9BC53D", "#7FB13A", "#6AA034", "#5A9030"][i], "#14201A", dark)} />
    ))}
    {[250, 700].map((x, i) => (
      <g key={i} transform={`translate(${x},${HORIZON - 40})`}>
        {[-90, -30, 30, 90].map((px) => (
          <rect key={px} x={px - 6} y={-60} width={12} height={90} fill={mix("#6B4426", "#1A1218", dark)} />
        ))}
        <Card d="M -120 -60 h 240 v -120 h -240 Z" fill={mix("#C98B4F", "#2A1E1C", dark)} shade="M 40 -60 h 80 v -120 h -80 Z" />
        <Card d="M -170 -170 L 0 -330 L 170 -170 Z" fill={mix("#7A3B2E", "#1E1014", dark)} shade="M 0 -330 L 170 -170 L 0 -170 Z" />
      </g>
    ))}
    <Palm x={470} y={HORIZON + 20} s={0.8} t={t} dark={dark} />
  </>
);

// ---------------------------------------------------------------- garden + greenhouse (Bogor redo, owner 6 Dec 2026)
/** a huge old tree: buttress roots, a thick trunk and a canopy of stacked paper circles (sways gently) */
const BigTree: React.FC<{ x: number; y: number; s: number; t: number; dark: number; flip?: boolean }> = ({ x, y, s, t, dark, flip }) => {
  const trunk = mix("#7A5538", "#1E1418", dark);
  const sway = 5 * Math.sin(t * 0.8 + x);
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <Card sh={0.6} edge={5} d="M -70 0 Q -40 -30 -34 -150 L -30 -420 L 30 -420 L 36 -150 Q 44 -30 80 0 Z" fill={trunk} shade="M 6 -420 L 30 -420 L 36 -150 Q 44 -30 80 0 L 10 0 Z" />
      <g transform={`translate(${sway},0)`}>
        {[[-150, -520, 150], [140, -540, 140], [-10, -660, 190], [-210, -640, 110], [220, -650, 110]].map(([cx, cy, r], i) => (
          <g key={i}>
            <circle cx={cx + 10} cy={cy + 14} r={r} fill="rgba(10,6,20,0.35)" />
            <circle cx={cx} cy={cy} r={r} fill={mix(["#2F7D3E", "#3C9A4E", "#2A6E3A", "#4AAE5A", "#378A47"][i], "#0E1F18", dark)} stroke={EDGE} strokeWidth={5} />
          </g>
        ))}
      </g>
    </g>
  );
};
const Bush: React.FC<{ x: number; y: number; r: number; dark: number; flower?: string }> = ({ x, y, r, dark, flower }) => (
  <g transform={`translate(${x},${y})`}>
    <Card sh={0.5} edge={4} d={`M ${-r} 0 a ${r} ${r * 0.8} 0 0 1 ${2 * r} 0 Z`} fill={mix("#3C9A4E", "#10221A", dark)} />
    {flower && [-0.5, 0, 0.45].map((f, i) => <circle key={i} cx={f * r} cy={-r * (0.25 + 0.15 * i)} r={r * 0.13} fill={flower} stroke={EDGE} strokeWidth={2} />)}
  </g>
);
/** a tree-lined avenue: big old trees on both sides getting smaller toward the horizon, flowering beds, a lamp */
const Garden: React.FC<{ t: number; dark: number }> = ({ t, dark }) => (
  <>
    {[[330, 0.5], [750, 0.5], [190, 0.78], [890, 0.78]].map(([x, sc], i) => (
      <BigTree key={i} x={x} y={HORIZON + 40 + (sc > 0.6 ? 40 : 0)} s={sc} t={t + i} dark={dark} flip={x > 540} />
    ))}
    <Bush x={420} y={HORIZON + 36} r={60} dark={dark} flower="#FF5D73" />
    <Bush x={680} y={HORIZON + 36} r={60} dark={dark} flower="#FFB000" />
    <Bush x={90} y={HORIZON + 120} r={90} dark={dark} flower="#FF5D73" />
    <Bush x={990} y={HORIZON + 120} r={90} dark={dark} flower="#FFF4E0" />
    <path d={`M 540 ${HORIZON + 60} L 540 ${HORIZON - 120}`} stroke={mix("#3A3040", "#0E0A14", dark)} strokeWidth={10} />
    <circle cx={540} cy={HORIZON - 130} r={20} fill={mix("#FFE9A8", "#7A6A50", dark)} stroke={EDGE} strokeWidth={4} />
  </>
);
const Pot: React.FC<{ x: number; y: number; k: number; dark: number; leaf: string }> = ({ x, y, k, dark, leaf }) => (
  <g transform={`translate(${x},${y})`}>
    {[-1, 0, 1].map((d) => (
      <Card key={d} sh={0.4} edge={3} d={`M 0 -10 q ${d * 38} -${60 * k + 30} ${d * 18} -${90 * k + 60} q ${14 + d * 6} ${50 * k + 20} -${d * 18 - 12} ${90 * k + 60} Z`} fill={mix(leaf, "#10221A", dark)} />
    ))}
    <Card sh={0.4} edge={4} d="M -34 0 L 34 0 L 26 56 L -26 56 Z" fill={mix("#C8663D", "#2A1A20", dark)} />
  </g>
);
/** a glass house (barrel roof, panes, shelves of potted plants) with a botanist holding up a plant */
const Greenhouse: React.FC<{ t: number; dark: number }> = ({ t, dark }) => {
  const glass = mix("#BFE8F2", "#1E3A4E", dark);
  const frame = mix("#F4F1E8", "#3A3A48", dark);
  const L = 150, R = 930, top = HORIZON - 470;
  const grow = 0.75 + 0.25 * Math.sin(t * 0.9);
  const arm = 12 * Math.sin(t * 2.4);
  return (
    <>
      <path d={`M ${L} ${HORIZON + 40} L ${L} ${top + 150} Q ${L} ${top} 540 ${top} Q ${R} ${top} ${R} ${top + 150} L ${R} ${HORIZON + 40} Z`} fill="rgba(10,6,20,0.38)" transform="translate(12,16)" />
      <path d={`M ${L} ${HORIZON + 40} L ${L} ${top + 150} Q ${L} ${top} 540 ${top} Q ${R} ${top} ${R} ${top + 150} L ${R} ${HORIZON + 40} Z`} fill={glass} opacity={0.85} stroke={frame} strokeWidth={10} strokeLinejoin="round" />
      {[240, 345, 450, 540, 630, 735, 840].map((x) => <path key={x} d={`M ${x} ${HORIZON + 40} L ${x} ${top + 8 + Math.abs(x - 540) * 0.26}`} stroke={frame} strokeWidth={6} opacity={0.9} />)}
      <path d={`M ${L} ${top + 230} H ${R} M ${L} ${HORIZON - 120} H ${R}`} stroke={frame} strokeWidth={6} opacity={0.9} />
      <path d={`M ${L + 20} ${HORIZON - 70} H ${R - 20}`} stroke={mix("#9C6B43", "#2A1E22", dark)} strokeWidth={16} />
      {[220, 330, 440, 650, 760, 860].map((x, i) => <Pot key={x} x={x} y={HORIZON - 126} k={grow * (0.8 + 0.1 * (i % 3))} dark={dark} leaf={["#3C9A4E", "#4AAE5A", "#2F7D3E"][i % 3]} />)}
      {[240, 560, 820].map((x, i) => <Pot key={`l${x}`} x={x} y={HORIZON + 6} k={0.9 + 0.1 * Math.sin(t + i)} dark={dark} leaf={["#2F7D3E", "#3C9A4E", "#4AAE5A"][i]} />)}
      {/* the botanist: round hat, white coat, holds a plant up and looks at it */}
      <g transform={`translate(470,${HORIZON + 150}) scale(1.7)`}>
        <path d="M -26 0 L -22 -66 Q 0 -78 22 -66 L 26 0 Z" fill={mix("#F4F1E8", "#3A3A48", dark)} stroke={EDGE} strokeWidth={4} />
        <path d="M 20 -62 L 52 -92 L 60 -118" stroke={SKIN} strokeWidth={10} strokeLinecap="round" fill="none" transform={`rotate(${arm * 0.5} 20 -62)`} />
        <g transform={`translate(60,-118) rotate(${arm * 0.8})`}>
          <path d="M 0 0 L 0 -26" stroke="#4A8A3A" strokeWidth={6} />
          <Card sh={0.3} edge={3} d="M 0 -26 q -34 -14 -40 -44 q 34 4 40 44 Z" fill="#4AAE5A" />
          <Card sh={0.3} edge={3} d="M 0 -26 q 34 -14 40 -44 q -34 4 -40 44 Z" fill="#3C9A4E" />
        </g>
        <path d="M -20 -62 L -34 -22" stroke={SKIN} strokeWidth={10} strokeLinecap="round" />
        <circle cy={-92} r={26} fill={SKIN} stroke={EDGE} strokeWidth={4} />
        <path d="M -34 -100 Q 0 -140 34 -100 Z M -44 -100 H 44" fill="#D8B268" stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={-9} cy={-90} r={3.5} fill={C.tinta} />
        <circle cx={9} cy={-90} r={3.5} fill={C.tinta} />
        <path d="M -8 -78 Q 0 -72 8 -78" stroke={C.tinta} strokeWidth={3} fill="none" strokeLinecap="round" />
        <circle cx={-34} cy={-30} r={16} fill="none" stroke={C.tinta} strokeWidth={5} />
        <path d="M -45 -19 L -58 -4" stroke={C.tinta} strokeWidth={6} strokeLinecap="round" />
      </g>
    </>
  );
};

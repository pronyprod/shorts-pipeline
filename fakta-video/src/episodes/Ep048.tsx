// Episode 48 (geografi, evergreen emergency, old-format control): Pulau Miangas lebih dekat ke Filipina daripada ke Manado, tapi milik kita
// sejak putusan arbitrase 1928: dekat doang nggak cukup. Scenes: map zoom > paper-cut island > distance bars > island at dusk with the Dutch
// flag and a visiting boat > US face > court + gavel > scales (tebak, reveal) > timeline > map > island with our flag.
// All pictures drawn by us (island, palms, flags, court, scales). Facts: episodes/Ep048.md.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { FaceScene, Grade, Layer, MapZoomScene, NumbersScene, Shot, TimelineScene, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep048-captions.json";
import timing from "./ep048-timing.json";
import { KEYS, type SegmentId } from "./ep048-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP048_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP048_TRACK = pickTrack(48, EP048_SECONDS);

const TXT = 54;
const QEND = EP048_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.miangas - 0.3, S.manado - 0.3, S.bendera - 0.3, S.klaim - 0.3, S.haag - 0.3, S.tebak - 0.3, S.bukti - 0.3, S.sekarang - 0.3, S.question - 0.3, QEND];

// ---------------------------------------------------------------- flags (drawn by us; colours in the right order)
const Flag: React.FC<{ kind: "nl" | "id" | "us"; x: number; y: number; w: number; t: number }> = ({ kind, x, y, w, t }) => {
  const h = w * 0.68;
  const cols = 14;
  const slices = Array.from({ length: cols }, (_, i) => i);
  const sw = w / cols;
  const stripe = (u: number): string => {
    if (kind === "nl") return u < 1 / 3 ? "#AE1C28" : u < 2 / 3 ? "#FFFFFF" : "#21468B";
    if (kind === "id") return u < 0.5 ? "#E70011" : "#FFFFFF";
    return Math.floor(u * 13) % 2 === 0 ? "#B22234" : "#FFFFFF";
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      {slices.map((i) => {
        const dy = 7 * Math.sin(t * 5 - i * 0.55) * (i / cols);
        const rows = kind === "us" ? 13 : kind === "nl" ? 3 : 2;
        return (
          <g key={i} transform={`translate(${i * sw} ${dy})`}>
            {Array.from({ length: rows }, (_, r) => (
              <rect key={r} x={0} y={(r * h) / rows} width={sw + 1} height={h / rows + 0.5} fill={stripe((r + 0.5) / rows)} />
            ))}
            {kind === "us" && i < 6 && <rect x={0} y={0} width={sw + 1} height={(h * 7) / 13} fill="#3C3B6E" />}
          </g>
        );
      })}
      {kind === "us" && Array.from({ length: 12 }, (_, i) => <circle key={i} cx={8 + (i % 4) * (w * 0.1)} cy={10 + Math.floor(i / 4) * (h * 0.17)} r={3.2} fill="#FFFFFF" />)}
      <rect x={0} y={0} width={w} height={h} fill="none" stroke={C.tinta} strokeWidth={5} />
    </g>
  );
};

// ---------------------------------------------------------------- the island: sky, sea, palms, hut, flagpole (paper cut-out look)
const Palm: React.FC<{ x: number; y: number; s: number; sway: number }> = ({ x, y, s, sway }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M 0 0 Q ${20 + sway} -90 ${8 + sway * 1.6} -190`} stroke="#6B4423" strokeWidth={20} fill="none" strokeLinecap="round" />
    <path d={`M 0 0 Q ${20 + sway} -90 ${8 + sway * 1.6} -190`} stroke={C.tinta} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} transform="translate(9 0)" />
    <g transform={`translate(${8 + sway * 1.6} -190)`}>
      {[-150, -110, -70, -30, 20, 60, 100, 140].map((a, i) => (
        <path key={i} d="M 0 0 Q 50 -46 120 -8 Q 60 -22 0 6 Z" fill={i % 2 ? "#2E9E4F" : "#3FBF63"} stroke={C.tinta} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${a + sway * 0.6 * (i % 2 ? 1 : -1)})`} />
      ))}
      <circle cx={-10} cy={14} r={11} fill="#8A5A2B" stroke={C.tinta} strokeWidth={3} />
      <circle cx={12} cy={16} r={11} fill="#8A5A2B" stroke={C.tinta} strokeWidth={3} />
    </g>
  </g>
);
const Cloud: React.FC<{ x: number; y: number; s: number; dusk: boolean }> = ({ x, y, s, dusk }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={dusk ? "#F7C6A3" : "#FFFFFF"} stroke={C.tinta} strokeWidth={5} opacity={0.95}>
    <ellipse cx={0} cy={0} rx={120} ry={36} />
    <ellipse cx={-50} cy={-26} rx={58} ry={40} />
    <ellipse cx={30} cy={-38} rx={66} ry={46} />
  </g>
);
const Island: React.FC<{ dusk?: boolean; flag: "nl" | "id"; boatAt?: number; dutchAt?: number }> = ({ dusk = false, flag, boatAt, dutchAt }) => {
  const { t } = useShot();
  const sway = 5 * Math.sin(t * 1.2);
  const sky = dusk ? ["#2A2350", "#8C4F7A", "#F4A261"] : ["#4FB4EA", "#9ADCF6", "#E3F7FF"];
  const sea = dusk ? ["#35467E", "#1B2250"] : ["#1FA3C9", "#0C4A73"];
  const boatK = boatAt === undefined ? 0 : ramp(t, boatAt, boatAt + 3.2);
  const flagUp = dutchAt === undefined ? 1 : ramp(t, dutchAt, dutchAt + 0.6);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${sky[0]} 0%, ${sky[1]} 28%, ${sky[2]} 42%, ${sea[0]} 42.2%, ${sea[1]} 100%)` }} />
      <Layer depth={0.35}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={820} cy={dusk ? 640 : 500} r={150} fill={dusk ? "#FFB36B" : "#FFE9A8"} opacity={0.4} />
          <circle cx={820} cy={dusk ? 660 : 500} r={86} fill={dusk ? "#FF8A4C" : "#FFD54F"} stroke={C.tinta} strokeWidth={6} />
          <Cloud x={220 + 20 * Math.sin(t * 0.2)} y={600} s={1.0} dusk={dusk} />
          <Cloud x={880 + 30 * Math.cos(t * 0.17)} y={660} s={0.65} dusk={dusk} />
          <Cloud x={130} y={420} s={0.5} dusk={dusk} />
        </svg>
      </Layer>
      <Layer depth={0.7}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => (
            <path key={k} d={`M -40 ${810 + k * 52} ${Array.from({ length: 12 }, (_, i) => `Q ${i * 100 + 50 - 40} ${810 + k * 52 - 16 + 10 * Math.sin(t * 1.5 + i + k)} ${i * 100 + 60} ${810 + k * 52}`).join(" ")} L 1200 ${860 + k * 52} L -40 ${860 + k * 52} Z`} fill={dusk ? ["#3B4D8C", "#34457F", "#2D3C72", "#26345F", "#1F2B50", "#3B4D8C", "#34457F", "#2D3C72", "#26345F", "#1F2B50", "#2D3C72", "#26345F"][k] : ["#2AB4D6", "#1F9FC6", "#198AB4", "#1375A0", "#0F6188", "#2AB4D6", "#1F9FC6", "#198AB4", "#1375A0", "#0F6188", "#198AB4", "#1375A0"][k]} stroke={C.tinta} strokeWidth={3} opacity={0.95} />
          ))}
        </svg>
      </Layer>
      <Layer depth={1.0}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <ellipse cx={540} cy={972} rx={400} ry={46} fill={dusk ? "#141C3E" : "#0A4C73"} opacity={0.55} />
          <path d="M 190 940 Q 330 760 540 740 Q 760 760 890 940 Q 540 1010 190 940 Z" fill="#E9C98A" stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 270 905 Q 360 780 540 770 Q 730 785 810 905 Q 540 950 270 905 Z" fill="#3FA85A" stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 330 880 Q 420 810 520 806 Q 470 850 330 880 Z" fill="#62C77A" opacity={0.8} />
          <path d="M 560 800 Q 700 800 770 890 Q 650 880 560 800 Z" fill="#2E8B4A" opacity={0.7} />
          <rect x={560} y={820} width={110} height={80} fill="#C98B52" stroke={C.tinta} strokeWidth={5} />
          <path d="M 545 822 L 615 765 L 685 822 Z" fill="#8A3B2E" stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" />
          <rect x={598} y={850} width={34} height={50} fill={dusk ? "#FFD27A" : "#6B4423"} stroke={C.tinta} strokeWidth={4} />
          <Palm x={380} y={880} s={1.15} sway={sway} />
          <Palm x={470} y={900} s={0.85} sway={-sway} />
          <Palm x={720} y={900} s={0.95} sway={sway * 0.8} />
          <rect x={462} y={560} width={9} height={250} fill="#5B4A3A" stroke={C.tinta} strokeWidth={3} />
          <rect x={462} y={800} width={9} height={0} />
          <Flag kind={flag} x={471} y={566 + (1 - flagUp) * 170} w={200} t={t} />
          <ellipse cx={540} cy={1010} rx={420} ry={34} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.65} strokeDasharray="60 40" strokeDashoffset={-t * 30} />
        </svg>
      </Layer>
      {boatAt !== undefined && (
        <Layer depth={1.2}>
          <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(${-260 + 480 * boatK} ${1085 + 8 * Math.sin(t * 2.2)}) rotate(${3 * Math.sin(t * 2)})`} opacity={ramp(t, boatAt, boatAt + 0.5)}>
              <path d="M 0 0 L 220 0 L 190 56 L 30 56 Z" fill="#8A3B2E" stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
              <rect x={108} y={-190} width={8} height={190} fill="#5B4A3A" stroke={C.tinta} strokeWidth={3} />
              <path d="M 120 -186 L 120 -12 L 206 -12 Z" fill="#FFF4E0" stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" />
              <Flag kind="us" x={116} y={-200} w={90} t={t} />
            </g>
          </svg>
        </Layer>
      )}
    </>
  );
};

// ---------------------------------------------------------------- the court in Den Haag: building, flags, a gavel that falls
const Court: React.FC<{ hitAt: number }> = ({ hitAt }) => {
  const { t } = useShot();
  const fall = ramp(t, hitAt - 0.35, hitAt);
  const rebound = ramp(t, hitAt, hitAt + 0.25);
  const ang = -40 + 40 * fall - 10 * rebound;
  const shock = ramp(t, hitAt, hitAt + 0.5);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #20336B 0%, #4B64B5 38%, #C9B8E8 62%, #6B5B8F 100%)" }} />
      <Layer depth={0.4}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 173) % 1080} cy={70 + ((i * 89) % 460)} r={2 + (i % 3)} fill="#FFFFFF" opacity={0.35 + 0.4 * Math.abs(Math.sin(t * 1.6 + i))} />)}
          <circle cx={170} cy={300} r={70} fill="#FFF4C2" opacity={0.9} stroke={C.tinta} strokeWidth={5} />
        </svg>
      </Layer>
      <Layer depth={0.9}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={0} y={1010} width={1080} height={300} fill="#3D3563" />
          <path d="M 150 1010 L 150 740 L 930 740 L 930 1010 Z" fill="#E9DDC6" stroke={C.tinta} strokeWidth={6} />
          <path d="M 110 740 L 540 560 L 970 740 Z" fill="#CDBE9E" stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 220 735 L 540 606 L 860 735 Z" fill="#E9DDC6" stroke={C.tinta} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={540} cy={690} r={30} fill={C.kunyit} stroke={C.tinta} strokeWidth={5} />
          <rect x={120} y={730} width={840} height={36} fill="#BFB08C" stroke={C.tinta} strokeWidth={5} />
          {[200, 330, 460, 590, 720, 850].map((x, i) => (
            <g key={i}>
              <rect x={x - 28} y={770} width={56} height={226} fill="#F6EEDC" stroke={C.tinta} strokeWidth={5} />
              <rect x={x - 38} y={766} width={76} height={20} fill="#D8CBA8" stroke={C.tinta} strokeWidth={4} />
              <rect x={x - 38} y={990} width={76} height={22} fill="#D8CBA8" stroke={C.tinta} strokeWidth={4} />
              <rect x={x + 32} y={790} width={60} height={160} fill="#FFD27A" opacity={0.35 + 0.25 * Math.sin(t * 2 + i)} />
            </g>
          ))}
          <rect x={90} y={1010} width={900} height={34} fill="#CDBE9E" stroke={C.tinta} strokeWidth={5} />
          <rect x={60} y={1044} width={960} height={34} fill="#BFB08C" stroke={C.tinta} strokeWidth={5} />
          <rect x={30} y={1078} width={1020} height={40} fill="#AFA07C" stroke={C.tinta} strokeWidth={5} />
          <rect x={72} y={380} width={9} height={360} fill="#5B4A3A" />
          <rect x={999} y={380} width={9} height={360} fill="#5B4A3A" />
          <Flag kind="nl" x={81} y={386} w={150} t={t} />
          <Flag kind="nl" x={849} y={386} w={150} t={t} />
        </svg>
      </Layer>
      <Layer depth={1.15}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={300} y={1210} width={480} height={60} rx={14} fill="#8A5A2B" stroke={C.tinta} strokeWidth={6} />
          <rect x={330} y={1160} width={420} height={56} rx={12} fill="#A66F37" stroke={C.tinta} strokeWidth={6} />
          <g transform={`translate(560 1150) rotate(${ang})`}>
            <rect x={-12} y={-250} width={24} height={250} rx={10} fill="#C98B52" stroke={C.tinta} strokeWidth={5} />
            <rect x={-80} y={-300} width={160} height={74} rx={16} fill="#8A5A2B" stroke={C.tinta} strokeWidth={6} />
            <rect x={-80} y={-282} width={160} height={14} fill={C.kunyit} stroke={C.tinta} strokeWidth={3} />
          </g>
          <g opacity={shock * (1 - shock)} stroke={C.kunyit} strokeWidth={8} strokeLinecap="round">
            {[-60, -30, 0, 30, 60].map((a, i) => <line key={i} x1={540} y1={1140} x2={540 + Math.sin((a * Math.PI) / 180) * (60 + 140 * shock)} y2={1140 - Math.cos((a * Math.PI) / 180) * (60 + 140 * shock)} />)}
          </g>
        </svg>
      </Layer>
    </>
  );
};

// ---------------------------------------------------------------- the scales: distance vs real rule (tebak, reveal)
const Scales: React.FC<{ revealAt: number }> = ({ revealAt }) => {
  const { t } = useShot();
  const settle = ramp(t, revealAt - 0.05, revealAt + 1.0);
  const ang = (1 - settle) * 0.1 * Math.sin(t * 2.4) + settle * 0.26; // right (real rule) goes down
  const cx = 540, cy = 780, L = 250;
  const l = { x: cx - L * Math.cos(ang), y: cy - L * Math.sin(ang) };
  const r = { x: cx + L * Math.cos(ang), y: cy + L * Math.sin(ang) };
  const pan = (p: { x: number; y: number }, color: string) => (
    <g>
      <line x1={p.x} y1={p.y} x2={p.x - 95} y2={p.y + 170} stroke="#F2E6C8" strokeWidth={6} />
      <line x1={p.x} y1={p.y} x2={p.x + 95} y2={p.y + 170} stroke="#F2E6C8" strokeWidth={6} />
      <path d={`M ${p.x - 130} ${p.y + 170} L ${p.x + 130} ${p.y + 170} Q ${p.x + 120} ${p.y + 240} ${p.x} ${p.y + 246} Q ${p.x - 120} ${p.y + 240} ${p.x - 130} ${p.y + 170} Z`} fill={color} stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 38%, #4B3A86 0%, #231A47 55%, #0E0A24 100%)" }} />
      <Layer depth={0.5}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(i * 211) % 1080} cy={60 + ((i * 131) % 1400)} r={2 + (i % 3)} fill="#FFFFFF" opacity={0.2 + 0.35 * Math.abs(Math.sin(t * 1.3 + i))} />)}
        </svg>
      </Layer>
      <Layer depth={0.95}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={cx - 22} y={cy} width={44} height={400} fill="#D9B45A" stroke={C.tinta} strokeWidth={6} />
          <path d={`M ${cx - 190} 1190 L ${cx + 190} 1190 L ${cx + 140} 1150 L ${cx - 140} 1150 Z`} fill="#B8923D" stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
          <g transform={`rotate(${(ang * 180) / Math.PI} ${cx} ${cy})`}>
            <rect x={cx - L - 16} y={cy - 16} width={2 * L + 32} height={32} rx={14} fill="#E8C468" stroke={C.tinta} strokeWidth={6} />
          </g>
          <circle cx={cx} cy={cy} r={34} fill={C.kunyit} stroke={C.tinta} strokeWidth={6} />
          {pan(l, "#7DD3E8")}
          {pan(r, "#FF8A9B")}
          {/* left pan: a ruler and a map pin (distance) */}
          <g transform={`translate(${l.x} ${l.y + 170})`}>
            <rect x={-120} y={-30} width={240} height={34} rx={6} fill={C.krim} stroke={C.tinta} strokeWidth={5} />
            {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-100 + i * 25} y1={-30} x2={-100 + i * 25} y2={i % 2 ? -14 : -4} stroke={C.tinta} strokeWidth={4} />)}
            <path d="M 0 -50 Q -32 -92 0 -134 Q 32 -92 0 -50 Z" fill={C.koral} stroke={C.tinta} strokeWidth={5} transform="translate(0 -20)" />
            <circle cx={0} cy={-120} r={9} fill={C.putih} />
          </g>
          {/* right pan: a hut, a flagpole and a flag (real authority) */}
          <g transform={`translate(${r.x} ${r.y + 170})`}>
            <rect x={-70} y={-86} width={96} height={64} fill="#C98B52" stroke={C.tinta} strokeWidth={5} />
            <path d="M -86 -86 L -22 -140 L 42 -86 Z" fill="#8A3B2E" stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" />
            <rect x={60} y={-190} width={8} height={170} fill="#5B4A3A" stroke={C.tinta} strokeWidth={3} />
            <Flag kind="nl" x={68} y={-192} w={96} t={t} />
          </g>
          {/* plates under the pans */}
          <g transform={`translate(${l.x} ${l.y + 300})`}>
            <rect x={-130} y={-34} width={260} height={64} rx={32} fill={C.tinta} stroke={C.toska} strokeWidth={5} />
            <text x={0} y={12} textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight={800} fontSize={40} fill={C.putih}>JARAK</text>
          </g>
          <g transform={`translate(${r.x} ${r.y + 300})`}>
            <rect x={-170} y={-34} width={340} height={64} rx={32} fill={C.tinta} stroke={C.kunyit} strokeWidth={5} />
            <text x={0} y={12} textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight={800} fontSize={40} fill={C.putih}>KUASA NYATA</text>
          </g>
        </svg>
      </Layer>
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={[125.9, 4.2]} startKm={22000} endKm={1150} zoomShare={0.8} highlight={["IDN"]} color={C.koral}
      pins={[
        { at: [126.59, 5.56], text: "Miangas", from: at("hook", "pulau"), dy: 0 },
        { at: [125.4, 7.2], text: "Mindanao", from: at("hook", "Filipina"), dy: -90 },
        { at: [124.85, 1.5], text: "Sulawesi", from: at("hook", "Manado?!"), dy: 90 },
      ]} />
    <Shot from={B[1]} to={B[2]} look="paper" enter="rise" move="drift" amount={0.5} bg="linear-gradient(180deg, #4FB4EA 0%, #1FA3C9 100%)">
      <Island flag="id" />
      <Grade tint="rgba(255,213,79,0.10)" strength={0.5} />
    </Shot>
    <NumbersScene from={B[2]} to={B[3]} enter="wipe" move="push" bg="linear-gradient(180deg, #102A43 0%, #0B0A16 100%)"
      bars={[{ text: "Sulawesi Utara", value: 500, unit: "km", color: C.kunyit }, { text: "Mindanao", value: 92, unit: "km", color: C.toska }]} />
    <Shot from={B[3]} to={B[4]} look="paper" enter="fade" move="pull" amount={0.5} bg="linear-gradient(180deg, #2A2350 0%, #1B2250 100%)">
      <Island dusk flag="nl" boatAt={S.bendera + 1.2} dutchAt={at("bendera", "bendera") - 1.2} />
      <Grade tint="rgba(255,138,76,0.10)" strength={0.5} />
    </Shot>
    <FaceScene from={B[4]} to={B[5]} enter="iris" move="push" shape="USA48" color={C.toska}
      moods={[{ at: B[4], mood: "smug" }, { at: at("klaim", "milik"), mood: "happy" }, { at: at("klaim", "lebih"), mood: "smug" }]}
      says={[{ at: at("klaim", "bilang"), text: "Kami lebih deket!", to: B[5] }]} />
    <Shot from={B[5]} to={B[6]} look="relief" enter="rise" move="pull" amount={0.4} bg="linear-gradient(180deg, #20336B 0%, #6B5B8F 100%)">
      <Court hitAt={at("haag", "arbitrase")} />
      <Grade tint="rgba(255,176,0,0.08)" strength={0.5} />
    </Shot>
    <Shot from={B[6]} to={B[7]} look="title" enter="fade" move="push" amount={0.4} bg="linear-gradient(180deg, #231A47 0%, #0E0A24 100%)" cuts={[at("reveal", "Dekat") - 0.1]}>
      <Scales revealAt={S.reveal} />
      <Grade tint="rgba(255,176,0,0.08)" strength={0.5} />
    </Shot>
    <TimelineScene from={B[7]} to={B[8]} enter="slide" move="panL" color={C.kunyit}
      events={[{ year: 1677, text: "Klaim VOC", at: B[7] + 0.4 }, { year: 1906, text: "Bendera berkibar", at: S.bukti + 1.4 }, { year: 1928, text: "Putusan Den Haag", at: S.bukti + 2.6 }]} />
    <MapZoomScene from={B[8]} to={B[9]} enter="zoom" move="push" target={[126.59, 5.56]} startKm={4200} endKm={620} zoomShare={0.75} highlight={["IDN"]} color={C.koral}
      pins={[{ at: [126.59, 5.56], text: "Wilayah RI", from: at("sekarang", "tetap"), dy: -90 }]} />
    <Shot from={B[9]} to={B[10]} look="paper" enter="fade" move="drift" amount={0.5} bg="linear-gradient(180deg, #4FB4EA 0%, #1FA3C9 100%)">
      <Island flag="id" />
      <Grade tint="rgba(255,213,79,0.10)" strength={0.5} />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "peta zoom dari angkasa ke laut utara Sulawesi, pin pulau kita dekat pin Filipina dan pin Manado, pulau lebih dekat ke Filipina daripada ke Manado" },
  { line: ["miangas"], shows: "pulau kecil Miangas di tengah laut, pohon kelapa, rumah, bendera merah putih, pulau kecil di ujung utara" },
  { line: ["manado", "filipina"], shows: "dua bar jarak sesuai skala: ke Manado sekitar lima ratus kilometer, ke Filipina kurang dari seratus kilometer" },
  { line: ["bendera"], shows: "pulau saat senja dengan bendera Belanda, perahu Amerika datang membawa bendera Amerika, tahun seribu sembilan ratus enam" },
  { line: ["klaim"], shows: "wajah bentuk negara Amerika yang puas bilang pulau itu milik mereka karena lebih dekat" },
  { line: ["haag"], shows: "gedung pengadilan arbitrase di Den Haag dengan bendera Belanda dan palu hakim yang diketok" },
  { line: ["tebak", "reveal"], shows: "timbangan keadilan: jarak lawan kuasa nyata, tebak apa kata hakimnya, dekat doang nggak cukup buat jadi milik, timbangan condong ke kuasa nyata" },
  { line: ["bukti"], shows: "garis waktu klaim VOC tahun seribu enam ratus tujuh puluh tujuh sampai putusan, Belanda ngurus pulau itu ratusan tahun" },
  { line: ["sekarang"], shows: "peta zoom ke Miangas dengan pin wilayah Indonesia, sampai sekarang Miangas tetap bagian dari Indonesia" },
  { line: ["question", "tulis"], shows: "pulau dengan bendera merah putih di siang hari, kamu pernah ke pulau terluar, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels that show spoken words: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [S.manado - 0.05, at("manado", "kilometer.") + 0.3],
  [S.filipina - 0.05, at("filipina", "kilometer!") + 0.3],
  [S.bendera - 0.05, at("bendera", "enam,") + 0.3],
  [S.klaim - 0.05, at("klaim", "dekat.") + 0.3],
  [S.reveal - 0.05, at("reveal", "milik,") + 0.4],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Dekat"), name: "impact" as const },
  { at: at("filipina", "kurang"), name: "pop" as const },
  { at: at("haag", "arbitrase"), name: "hit" as const },
  { at: at("klaim", "bilang"), name: "boing" as const },
  { at: at("reveal", "nggak"), name: "hit" as const },
  { at: at("sekarang", "tetap"), name: "whoosh" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={400} from={0.05} to={B[1]} size={110} color={C.kunyit}>Jauh dari rumah?!</Headline>
    <Pill x={W / 2} y={190} from={0.9} to={B[1]} size={TXT} bg={C.toska}>Dekat negara lain</Pill>
    <Stamp x={W / 2} y={1200} from={at("hook", "Manado?!")} to={B[1]} color={C.koral} size={68}>Serius?!</Stamp>

    {/* MIANGAS */}
    <Pill x={W / 2} y={190} from={S.miangas + 0.1} to={B[2]} size={TXT} bg={C.krim}>Pulau mungil</Pill>
    <Headline x={W / 2} y={380} from={at("miangas", "pulau")} to={B[2]} size={140} color={C.kunyit}>±3 km²</Headline>
    <Stamp x={W / 2} y={1230} from={at("miangas", "kita.")} to={B[2]} color={C.toska} size={64}>Merah putih!</Stamp>

    {/* MANADO + FILIPINA */}
    <Pill x={W / 2} y={190} from={S.manado + 0.1} to={B[3]} size={TXT} bg={C.krim}>Jarak lurus ke pulau</Pill>
    <Headline x={W / 2} y={380} from={at("manado", "jaraknya")} to={at("filipina", "Tapi") - 0.05} size={130} color={C.kunyit}>±500 km</Headline>
    <Headline x={W / 2} y={380} from={at("filipina", "Tapi")} to={B[3]} size={130} color={C.toska}>&lt; 100 km</Headline>
    <Stamp x={W / 2} y={1230} from={at("filipina", "kurang")} to={B[3]} color={C.koral} size={72}>Jauh banget!</Stamp>

    {/* BENDERA */}
    <Pill x={W / 2} y={190} from={S.bendera + 0.1} to={B[4]} size={TXT} bg={C.toska}>Siapa pemilik pulau?</Pill>
    <Headline x={W / 2} y={380} from={at("bendera", "Tahun")} to={B[4]} size={150} color={C.kunyit}>1906</Headline>
    <Pill x={W / 2} y={1130} from={at("bendera", "Amerika")} to={B[4]} size={TXT} bg={C.krim}>Tamu tak diundang</Pill>
    <Stamp x={W / 2} y={1255} from={at("bendera", "nemuin")} to={B[4]} color={C.kunyit} size={64}>Kejutan!</Stamp>

    {/* KLAIM */}
    <Pill x={W / 2} y={190} from={S.klaim + 0.1} to={B[5]} size={TXT} bg={C.toska}>Klaim Amerika</Pill>
    <Headline x={W / 2} y={400} from={at("klaim", "karena")} to={B[5]} size={96} color={C.kunyit}>Lebih dekat = milik?</Headline>

    {/* HAAG */}
    <Pill x={W / 2} y={190} from={S.haag + 0.1} to={B[6]} size={TXT} bg={C.krim}>Negeri Belanda</Pill>
    <Headline x={W / 2} y={400} from={at("haag", "Den")} to={B[6]} size={130} color={C.kunyit}>SIDANG!</Headline>
    <Stamp x={W / 2} y={1260} from={at("haag", "arbitrase")} to={B[6]} color={C.koral} size={68}>Palu diketok!</Stamp>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal - 0.05} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal - 0.05} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1260} from={at("tebak", "apa")} to={S.reveal - 0.05} color={C.kunyit} size={72}>Tebakanmu?</Stamp>
    {/* REVEAL */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[7]} size={TXT} bg={C.toska}>Putusan 4 April 1928</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "Dekat")} to={B[7]} size={110} color={C.kunyit}>JARAK ≠ MILIK</Headline>
    <Pill x={W / 2} y={560} from={at("reveal", "buat")} to={B[7]} size={TXT} bg={C.krim}>Yang dihitung: kuasa</Pill>
    <Stamp x={W / 2} y={1290} from={at("reveal", "nggak")} to={B[7]} color={C.kunyit} size={80}>WOW!</Stamp>
    <Pill x={W / 2} y={1170} from={at("reveal", "kata") + 0.1} to={B[7]} size={TXT} bg={C.toska}>Arbiter: Max Huber</Pill>

    {/* BUKTI */}
    <Pill x={W / 2} y={190} from={S.bukti + 0.1} to={B[8]} size={TXT} bg={C.krim}>Yang menang: kuasa nyata</Pill>
    {/* SEKARANG */}
    <Pill x={W / 2} y={190} from={S.sekarang + 0.1} to={B[9]} size={TXT} bg={C.toska}>Sampai kini</Pill>
    <Stamp x={W / 2} y={1230} from={at("sekarang", "Miangas")} to={B[9]} color={C.koral} size={64}>Merah putih!</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={92}>Petualang sejati?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.toska}>Sudah!</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum nih</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep048: React.FC = () => {
  const icons = [S.miangas + 0.1, S.manado + 0.1, at("manado", "jaraknya"), at("filipina", "kurang"), S.bendera + 0.1, at("bendera", "Tahun"), S.klaim + 0.1, S.haag + 0.1, at("tebak", "Coba"), at("reveal", "Dekat"), S.bukti + 0.1, S.sekarang + 0.1, S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "nggak"), at("haag", "arbitrase"), at("filipina", "kurang")];
  const zooms = B.slice(0, 10);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep048.wav" voiceLufs={-16.1} words={captions} track={EP048_TRACK} seconds={EP048_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP048_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

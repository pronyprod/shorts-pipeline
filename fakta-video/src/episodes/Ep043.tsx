// Episode 43 (Kenapa/flag, bank V23): the Singapore flag. Its designer, Toh Chin Chye, rejected a plain red-and-white flag as too
// much like Indonesia's and Poland's. Scenes: waving flag > map zoom to Singapore > flag close-up (crescent, stars) > before/after
// (now vs plain, rejected) > face (tebak) > the three flags (reveal) > same size 2:3 > city at dusk.
// All flags drawn by us. Facts: episodes/Ep043.md.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { BeforeAfterScene, Grade, Layer, MapZoomScene, PaperScene, Shot, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep043-captions.json";
import timing from "./ep043-timing.json";
import { KEYS, type SegmentId } from "./ep043-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP043_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP043_TRACK = pickTrack(43, EP043_SECONDS);

const TXT = 54;
const QEND = EP043_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.nama - 0.3, S.kira - 0.3, S.tolak - 0.3, S.tebak - 0.3, S.ukuran - 0.3, S.question - 0.3, QEND];
const SINGAPORE: [number, number] = [103.82, 1.35];

// ---------------------------------------------------------------- our own flag drawings (true ratio 2:3, height : width)
const RED = "#E2141F";
const star = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.4 : r;
    return `${i ? "L" : "M"} ${cx + rr * Math.cos(a)} ${cy + rr * Math.sin(a)}`;
  }).join(" ") + " Z";
/** Singapore: red over white, white crescent and five stars in the top-left of the red band */
const SgFlag: React.FC<{ w: number; stars?: number; crescent?: number }> = ({ w, stars = 1, crescent = 1 }) => {
  const h = (w * 2) / 3;
  const cx = w * 0.17, cy = h * 0.25, R = h * 0.17;
  const ring = h * 0.105;
  const sx = w * 0.3, sy = h * 0.25;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
      <rect x={0} y={0} width={w} height={h / 2} fill={RED} />
      <rect x={0} y={h / 2} width={w} height={h / 2} fill="#FFFFFF" />
      <g opacity={crescent}>
        <circle cx={cx} cy={cy} r={R} fill="#FFFFFF" />
        <circle cx={cx + R * 0.42} cy={cy} r={R * 0.84} fill={RED} />
      </g>
      {Array.from({ length: 5 }, (_, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        const k = Math.min(1, Math.max(0, stars * 6 - i));
        return <path key={i} d={star(sx + ring * Math.cos(a), sy + ring * Math.sin(a), h * 0.045 * (0.3 + 0.7 * k))} fill="#FFFFFF" opacity={k} />;
      })}
      <rect x={0} y={0} width={w} height={h} fill="none" stroke={C.tinta} strokeWidth={8} />
    </svg>
  );
};
const PlainFlag: React.FC<{ w: number; top?: string; bottom?: string }> = ({ w, top = RED, bottom = "#FFFFFF" }) => {
  const h = (w * 2) / 3;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
      <rect x={0} y={0} width={w} height={h / 2} fill={top} />
      <rect x={0} y={h / 2} width={w} height={h / 2} fill={bottom} />
      <rect x={0} y={0} width={w} height={h} fill="none" stroke={C.tinta} strokeWidth={8} />
    </svg>
  );
};
const Pole: React.FC<{ x: number; top: number; bottom: number }> = ({ x, top, bottom }) => (
  <>
    <div style={{ position: "absolute", left: x - 9, top, width: 18, height: bottom - top, background: "linear-gradient(90deg,#8E8E9A,#E9E9F2,#8E8E9A)", border: `4px solid ${C.tinta}`, borderRadius: 9 }} />
    <div style={{ position: "absolute", left: x - 22, top: top - 22, width: 44, height: 44, borderRadius: 22, background: C.kunyit, border: `5px solid ${C.tinta}` }} />
  </>
);
/** a flag that waves: sliced into strips with a sine offset */
const Waving: React.FC<{ x: number; y: number; w: number; t: number; amp?: number; children: (w: number) => React.ReactNode }> = ({ x, y, w, t, amp = 14, children }) => {
  const strips = 12;
  const sw = w / strips;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: (w * 2) / 3, filter: "drop-shadow(0 18px 0 rgba(27,16,40,0.55))" }}>
      {Array.from({ length: strips }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: i * sw, width: sw + 1, height: "100%", overflow: "hidden", transform: `translateY(${amp * Math.sin(t * 3.2 - i * 0.55) * (i / strips)}px)` }}>
          <div style={{ position: "absolute", left: -i * sw }}>{children(w)}</div>
        </div>
      ))}
    </div>
  );
};

// rich texture floor: sunburst rays, halftone dots, drifting confetti stars (quality gate Q4)
const Texture: React.FC<{ ray: string; dot: string; t: number }> = ({ ray, dot, t }) => (
  <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
    <g transform={`translate(540 880) rotate(${t * 2})`}>
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI * 2) / 24, b = ((i + 0.5) * Math.PI * 2) / 24;
        return <path key={i} d={`M 0 0 L ${Math.cos(a) * 1800} ${Math.sin(a) * 1800} L ${Math.cos(b) * 1800} ${Math.sin(b) * 1800} Z`} fill={ray} />;
      })}
    </g>
    {Array.from({ length: 11 }, (_, r) => Array.from({ length: 9 }, (_, c) => <circle key={`${r}-${c}`} cx={c * 135 + (r % 2) * 67} cy={r * 175 + 40} r={10 + 6 * Math.sin(t + r + c)} fill={dot} />))}
    {Array.from({ length: 16 }, (_, i) => <path key={`s${i}`} d={star(((i * 331) % 1080), (((i * 457) + t * 40) % 1800) + 60, 22 + (i % 3) * 8)} fill={dot} transform={`rotate(${i * 20 + t * 30} ${(i * 331) % 1080} ${(((i * 457) + t * 40) % 1800) + 60})`} />)}
  </svg>
);

// scene 1: a Singapore flag waving over a sunny city skyline
const HookScene: React.FC = () => {
  const { t } = useShot();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #4FA9E8 0%, #BDE6F8 55%, #F9E7BE 78%, #2B5A7A 78%, #16354A 100%)" }} />
      <Layer depth={0.5}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[80, 420, 780].map((x, i) => <ellipse key={i} cx={((x + t * 14 * (1 + i * 0.4)) % 1300) - 100} cy={330 + i * 70} rx={140} ry={38} fill="rgba(255,255,255,0.8)" />)}
          {Array.from({ length: 14 }, (_, i) => {
            const h = 190 + ((i * 97) % 240);
            return <rect key={i} x={i * 84 - 20} y={1250 - h} width={74} height={h} fill={i % 2 ? "#5B7FA6" : "#7A98BC"} stroke={C.tinta} strokeWidth={5} />;
          })}
        </svg>
      </Layer>
      <Layer depth={1.0}>
        <Pole x={170} top={560} bottom={1330} />
        <Waving x={180} y={640} w={660} t={t}>{(w) => <SgFlag w={w} />}</Waving>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: 790 + (i % 2) * 120, top: 760 + i * 150 + 10 * Math.sin(t * 2 + i), fontFamily: "sans-serif", fontWeight: 800, fontSize: 120, color: C.kunyit, textShadow: `0 6px 0 ${C.tinta}`, opacity: ramp(t, S.hook + 3.4 + i * 0.4, S.hook + 3.8 + i * 0.4) }}>?</div>
        ))}
      </Layer>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1250, bottom: 0, background: "linear-gradient(180deg, #2B5A7A 0%, #16354A 100%)" }} />
    </>
  );
};

// scene 3: the flag close up, the crescent and the five stars pop in
const DetailScene: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const cres = ramp(t, at("kira", "bulan") - 0.2, at("kira", "bulan") + 0.3);
  const st = ramp(t, at("kira", "lima") - 0.1, at("kira", "lima") + 1.0);
  const sc = 0.76 + 0.16 * ramp(t, from, from + 4);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 46%, #8E1B2B 0%, #3A0F1E 70%, #1B0710 100%)" }} />
      <Layer depth={0.6}><Texture ray="rgba(255,150,150,0.26)" dot="rgba(255,244,224,0.35)" t={t} /></Layer>
      <Layer depth={1.0}>
        <div style={{ position: "absolute", left: W / 2 - 480 * sc, top: 870 - 320 * sc, width: 960, transformOrigin: "0 0", transform: `scale(${sc})`, filter: "drop-shadow(0 20px 0 rgba(0,0,0,0.4))" }}>
          <SgFlag w={960} stars={st} crescent={cres} />
          <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 640, background: "repeating-linear-gradient(90deg, rgba(0,0,0,0.10) 0px, rgba(255,255,255,0.10) 40px, rgba(0,0,0,0.10) 80px), repeating-linear-gradient(0deg, rgba(27,16,40,0.07) 0px, rgba(27,16,40,0.07) 3px, rgba(0,0,0,0) 3px, rgba(0,0,0,0) 12px)" }} />
        </div>
      </Layer>
    </>
  );
};

// scene 4 pieces: the plain red-and-white flag with a big cross-out
const Rejected: React.FC = () => {
  const { t } = useShot();
  const k = ramp(t, S.tolak + 3.0, S.tolak + 3.5);
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#1E3A5F,#0E1A2E)" }}>
      <div style={{ position: "absolute", left: 120, top: 640, width: 840 }}><PlainFlag w={840} /></div>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g stroke={C.koral} strokeWidth={46} strokeLinecap="round" opacity={k} style={{ filter: "drop-shadow(0 8px 0 rgba(27,16,40,0.9))" }}>
          <line x1={300} y1={700} x2={780} y2={1180 * k + 700 * (1 - k)} />
          <line x1={780} y1={700} x2={300} y2={1180 * k + 700 * (1 - k)} />
        </g>
      </svg>
    </div>
  );
};
const NowFlag: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#5E1B2E,#240812)" }}>
    <div style={{ position: "absolute", left: 120, top: 640, width: 840 }}><SgFlag w={840} /></div>
  </div>
);

// scene 6: the plain flag in the middle, the flags of Indonesia (red over white) and Poland (white over red) slide in
const TrioScene: React.FC = () => {
  const { t } = useShot();
  const a = ramp(t, at("reveal", "Indonesia") - 0.3, at("reveal", "Indonesia") + 0.4);
  const p = ramp(t, at("reveal", "Polandia") - 0.3, at("reveal", "Polandia") + 0.4);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #1F6F78 0%, #0E3D46 100%)" }} />
      <Layer depth={0.5}><Texture ray="rgba(120,255,240,0.14)" dot="rgba(255,244,224,0.2)" t={t} /></Layer>
      <Layer depth={1.0}>
        <div style={{ position: "absolute", left: 270, top: 640 + 8 * Math.sin(t * 2), width: 540, opacity: 0.9 - 0.25 * Math.max(a, p) }}><PlainFlag w={540} /></div>
        <div style={{ position: "absolute", left: 60 - (1 - a) * 700, top: 880, width: 470, transform: `rotate(${-3 + 3 * a}deg)` }}>
          <Img src={staticFile("flags/id.svg")} style={{ width: 470, height: 313, objectFit: "cover", border: `8px solid ${C.tinta}`, borderRadius: 10, boxShadow: "0 16px 0 rgba(27,16,40,0.85)" }} />
        </div>
        <div style={{ position: "absolute", left: 550 + (1 - p) * 700, top: 880, width: 470, transform: `rotate(${3 - 3 * p}deg)` }}>
          <Img src={staticFile("flags/pl.svg")} style={{ width: 470, height: 313, objectFit: "cover", border: `8px solid ${C.tinta}`, borderRadius: 10, boxShadow: "0 16px 0 rgba(27,16,40,0.85)" }} />
        </div>
      </Layer>
      <Grade tint="rgba(255,176,0,0.08)" strength={0.6} />
    </>
  );
};

// scene 7: both flags at exactly the same size, with the 2 : 3 measure lines
const SameSize: React.FC = () => {
  const { t } = useShot();
  const k = ramp(t, S.ukuran + 0.4, S.ukuran + 1.4);
  const x = 150, w = 780, h = 520;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #20284F 0%, #0B0F26 100%)" }} />
      <Layer depth={0.5}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 14 }, (_, i) => <line key={`h${i}`} x1={0} x2={W} y1={i * 140} y2={i * 140} stroke="rgba(255,244,224,0.07)" strokeWidth={3} />)}
          {Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} y1={0} y2={1920} x1={i * 140} x2={i * 140} stroke="rgba(255,244,224,0.07)" strokeWidth={3} />)}
        </svg>
      </Layer>
      <Layer depth={1.0}>
        <div style={{ position: "absolute", left: x, top: 640 + 6 * Math.sin(t * 1.6), width: w }}>
          <Img src={staticFile("flags/id.svg")} style={{ width: w, height: h, objectFit: "cover", display: "block", border: `8px solid ${C.tinta}`, borderRadius: 6 }} />
          <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, opacity: k }}><SgFlag w={w} /></div>
        </div>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g stroke={C.kunyit} strokeWidth={8} opacity={k} strokeLinecap="round">
            <line x1={x} y1={1230} x2={x + w} y2={1230} />
            <line x1={x} y1={1210} x2={x} y2={1250} />
            <line x1={x + w} y1={1210} x2={x + w} y2={1250} />
            <line x1={x - 50} y1={640} x2={x - 50} y2={640 + h} />
            <line x1={x - 70} y1={640} x2={x - 30} y2={640} />
            <line x1={x - 70} y1={640 + h} x2={x - 30} y2={640 + h} />
          </g>
        </svg>
      </Layer>
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <Shot from={B[0]} to={B[1]} first look="relief" enter="zoom" move="push" amount={0.5} bg="linear-gradient(180deg, #4FA9E8 0%, #16354A 100%)">
      <HookScene />
      <Grade tint="rgba(255,176,0,0.08)" strength={0.6} />
    </Shot>
    <MapZoomScene from={B[1]} to={B[2]} enter="wipe" move="push" target={SINGAPORE} startKm={20000} endKm={520} zoomShare={0.85} highlight={["MYS", "IDN"]} color={C.toska}
      pins={[{ at: SINGAPORE, text: "Singapura", from: S.nama + 3.0, dy: -100 }]} />
    <Shot from={B[2]} to={B[3]} look="title" enter="rise" move="drift" amount={0.4} bg="linear-gradient(180deg, #8E1B2B 0%, #1B0710 100%)">
      <DetailScene from={B[2]} />
      <Grade tint="rgba(255,244,224,0.08)" strength={0.6} />
    </Shot>
    <BeforeAfterScene from={B[3]} to={B[4]} at={at("tolak", "nolak")} before={<NowFlag />} after={<Rejected />} beforeText="Bendera sekarang" afterText="Versi polos" enter="slide" move="pull" />
    <Shot from={B[4]} to={B[5]} look="split" enter="wipe" move="push" amount={0.5} bg="linear-gradient(180deg, #1F6F78 0%, #0E3D46 100%)">
      <TrioScene />
    </Shot>
    <Shot from={B[5]} to={B[6]} look="numbers" enter="slide" move="pull" amount={0.4} bg="linear-gradient(180deg, #20284F 0%, #0B0F26 100%)">
      <SameSize />
      <Grade />
    </Shot>
    <PaperScene from={B[6]} to={B[7]} kind="city" light={["dusk", "night"]} enter="fade" move="drift" />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "bendera Singapura berkibar di atas kota, tanda tanya, bendera negara lain" },
  { line: ["nama"], shows: "peta zoom ke Singapura yang baru dapat pemerintahan sendiri dan butuh bendera di tahun seribu sembilan ratus lima puluh sembilan" },
  { line: ["kira"], shows: "bendera Singapura merah putih dekat, bulan sabit dan lima bintang muncul satu per satu" },
  { line: ["tolak"], shows: "bendera sekarang lalu bendera merah putih polos yang dicoret, ditolak oleh pembuatnya Toh Chin Chye" },
  { line: ["tebak", "reveal"], shows: "bendera merah putih polos, tebak kenapa ditolak, lalu bendera Indonesia dan bendera Polandia masuk di sampingnya, terlalu mirip" },
  { line: ["ukuran"], shows: "bendera Indonesia dan bendera Singapura persis sama ukuran, dua banding tiga, garis ukur" },
  { line: ["question", "tulis"], shows: "kota Singapura saat senja, kamu hafal bendera tetangga yang mana, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels that show spoken words: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("nama", "Tahun") - 0.05, E.nama],
  [S.kira - 0.05, at("kira", "plus") - 0.05],
  [at("kira", "bulan") - 0.05, E.kira],
  [S.tolak - 0.05, at("tolak", "nolak") - 0.05],
  [at("reveal", "Indonesia") - 0.05, E.reveal],
  [at("ukuran", "dua") - 0.05, E.ukuran],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "terlalu"), name: "impact" as const },
  { at: at("kira", "bintang"), name: "pop" as const },
  { at: at("tolak", "polos"), name: "boing" as const },
  { at: at("reveal", "Polandia"), name: "hit" as const },
  { at: at("ukuran", "persis"), name: "whoosh" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Pill x={W / 2} y={190} from={0.2} to={S.nama} size={TXT} bg={C.toska}>Kisah sebuah bendera</Pill>
    <Headline x={W / 2} y={340} from={0.05} to={S.nama} size={104} color={C.kunyit}>Hampir beda!</Headline>
    <Pill x={W / 2} y={540} from={1.9} to={S.nama} size={TXT} bg={C.krim}>Negara tetangga kita</Pill>
    <Stamp x={W / 2} y={1200} from={at("hook", "gara-gara")} to={S.nama} color={C.koral} size={68}>Gara-gara siapa?</Stamp>

    {/* NAMA */}
    <Pill x={W / 2} y={190} from={S.nama + 0.1} to={B[2]} size={TXT} bg={C.krim}>Negara baru</Pill>
    <Headline x={W / 2} y={340} from={at("nama", "Tahun")} to={B[2]} size={170} color={C.kunyit}>1959</Headline>
    <Stamp x={W / 2} y={1230} from={at("nama", "butuh")} to={B[2]} color={C.kunyit} size={64}>Perlu bendera baru</Stamp>

    {/* KIRA */}
    <Pill x={W / 2} y={190} from={S.kira + 0.05} to={at("kira", "plus")} size={TXT} bg={C.toska}>Singapura: merah putih juga</Pill>
    <Pill x={W / 2} y={190} from={at("kira", "plus")} to={B[3]} size={TXT} bg={C.krim}>Isi pojok kiri atas</Pill>
    <Pill x={290} y={1170} from={at("kira", "bulan")} to={B[3]} size={TXT} bg={C.kunyit}>Lengkung putih</Pill>
    <Pill x={790} y={1170} from={at("kira", "lima")} to={B[3]} size={TXT} bg={C.kunyit}>5 bintang</Pill>

    {/* TOLAK */}
    <Headline x={W / 2} y={340} from={S.tolak + 0.1} to={at("tolak", "nolak")} size={96} color={C.kunyit}>Toh Chin Chye</Headline>
    <Stamp x={W / 2} y={1230} from={at("tolak", "polos")} to={B[4]} color={C.koral} size={76}>DITOLAK!</Stamp>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal - 0.05} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal - 0.05} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1230} from={at("tebak", "kenapa")} to={S.reveal - 0.05} color={C.kunyit} size={72}>Ayo jawab!</Stamp>

    {/* REVEAL */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[5]} size={TXT} bg={C.toska}>Kata pembuatnya</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "terlalu")} to={B[5]} size={130} color={C.kunyit}>KEMBARAN!</Headline>
    <Pill x={290} y={1140} from={at("reveal", "Indonesia")} to={B[5]} size={TXT} bg={C.krim}>Indonesia</Pill>
    <Pill x={790} y={1140} from={at("reveal", "Polandia")} to={B[5]} size={TXT} bg={C.krim}>Polandia</Pill>
    <Stamp x={W / 2} y={1270} from={at("reveal", "terlalu")} to={B[5]} color={C.kunyit} size={80}>WOW!</Stamp>

    {/* UKURAN */}
    <Pill x={W / 2} y={190} from={S.ukuran + 0.1} to={B[6]} size={TXT} bg={C.krim}>Ukuran bendera</Pill>
    <Headline x={W / 2} y={340} from={at("ukuran", "dua")} to={B[6]} size={150} color={C.kunyit}>2 : 3</Headline>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={96}>Hafal berapa?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.toska}>Malaysia</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Filipina</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep043: React.FC = () => {
  const icons = [at("hook", "gara-gara"), S.nama + 0.1, at("nama", "Tahun"), S.kira + 0.05, at("kira", "bulan"), at("kira", "lima"), S.tolak + 0.05, at("tolak", "polos"), at("tebak", "Coba"), at("reveal", "terlalu"), at("reveal", "Indonesia"), at("reveal", "Polandia"), S.ukuran + 0.1, at("ukuran", "dua"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "terlalu"), at("tolak", "polos")];
  const zooms = B.slice(0, 7);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep043.wav" voiceLufs={-16.1} words={captions} track={EP043_TRACK} seconds={EP043_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP043_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

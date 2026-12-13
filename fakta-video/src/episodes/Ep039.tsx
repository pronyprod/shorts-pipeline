// Episode 39 (horor, bank H1): Lawang Sewu, "seribu pintu" tapi pintunya 928; aslinya kantor kereta api.
// Scenes: map zoom to Semarang > drawn colonial facade with a train (kantor) > 1000 door slots filling to 928 (tebak, reveal) >
// timeline 1904 > paper city at night (hantu, konon) > facade at dawn (museum, question).
// All pictures drawn by us. Ghost stories are always told as "konon".
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { Grade, Layer, MapZoomScene, PaperScene, Shot, TimelineScene, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep039-captions.json";
import timing from "./ep039-timing.json";
import { KEYS, type SegmentId } from "./ep039-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP039_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP039_TRACK = pickTrack(39, EP039_SECONDS);

const TXT = 54;
const QEND = EP039_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.kantor - 0.3, S.tebak - 0.3, S.tahun - 0.3, S.hantu - 0.3, S.museum - 0.3, QEND];

const SEMARANG: [number, number] = [110.4107, -6.984];

// quality gate: a light and dark pattern (overlay blend) lifts the contrast of the dim satellite map
const Pop: React.FC<{ a?: number }> = ({ a = 1 }) => <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, #FFFFFF 0%, #8A8A8A 45%, #000000 100%)", mixBlendMode: "overlay", opacity: a }} />;

// ---------------------------------------------------------------- the building (drawn by us, paper look)
// Lawang Sewu: a long two-storey colonial office with a central tower and many tall arched openings.
const arch = (x: number, y: number, w: number, h: number) => `M ${x} ${y + h} L ${x} ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L ${x + w} ${y + h} Z`;
const Facade: React.FC<{ mood: "day" | "dawn"; train?: { from: number; to: number } }> = ({ mood, train }) => {
  const { t } = useShot();
  const sky = mood === "day" ? ["#7FC8F0", "#F6E3B4"] : ["#2A2350", "#F4A261"];
  const wall = mood === "day" ? "#E6B77A" : "#C9936E";
  const roof = "#9E3B2E";
  const glow = mood === "dawn" ? "#FFD27A" : "#8FD3F4";
  const baseY = 1060;
  const bays = [0, 1, 2, 3, 4];
  const wing = (x0: number, key: string) => (
    <g key={key}>
      <rect x={x0} y={700} width={360} height={baseY - 700} fill={wall} stroke={C.tinta} strokeWidth={6} />
      <rect x={x0 - 8} y={690} width={376} height={22} fill={roof} stroke={C.tinta} strokeWidth={5} />
      <rect x={x0} y={880} width={360} height={8} fill="rgba(60,30,20,0.35)" />
      {bays.map((b) => (
        <React.Fragment key={b}>
          <path d={arch(x0 + 16 + b * 68, 730, 44, 130)} fill={glow} stroke={C.tinta} strokeWidth={4} opacity={0.9} />
          <path d={arch(x0 + 16 + b * 68, 910, 44, 150)} fill={C.tinta} stroke={C.tinta} strokeWidth={4} opacity={0.88} />
          <line x1={x0 + 38 + b * 68} y1={910} x2={x0 + 38 + b * 68} y2={baseY} stroke={wall} strokeWidth={4} />
        </React.Fragment>
      ))}
    </g>
  );
  const tx = train ? 1500 * ramp(t, train.from, train.to) - 420 : -600;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${sky[0]} 0%, ${sky[1]} 62%, #5C7A4A 62%, #3E5A34 100%)` }} />
      <Layer depth={0.6}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[120, 330, 700, 930].map((x, i) => (
            <ellipse key={i} cx={(x + t * 14 * (1 + i * 0.3)) % 1300 - 100} cy={420 + i * 40} rx={110} ry={34} fill="rgba(255,255,255,0.7)" />
          ))}
        </svg>
      </Layer>
      <Layer depth={1.1}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {wing(40, "l")}
          {wing(680, "r")}
          {/* central tower */}
          <rect x={420} y={560} width={240} height={baseY - 560} fill={wall} stroke={C.tinta} strokeWidth={6} />
          <path d="M 400 560 L 540 440 L 680 560 Z" fill={roof} stroke={C.tinta} strokeWidth={6} />
          <circle cx={540} cy={425} r={26} fill={C.kunyit} stroke={C.tinta} strokeWidth={5} />
          <path d={arch(480, 600, 120, 200)} fill={glow} stroke={C.tinta} strokeWidth={5} />
          <circle cx={540} cy={640} r={36} fill={C.krim} stroke={C.tinta} strokeWidth={5} />
          <line x1={540} y1={640} x2={540 + 22 * Math.sin(t * 0.6)} y2={640 - 22 * Math.cos(t * 0.6)} stroke={C.tinta} strokeWidth={5} />
          <path d={arch(470, 860, 140, 200)} fill={C.tinta} stroke={C.tinta} strokeWidth={5} opacity={0.9} />
          {/* ground, track and a small locomotive */}
          <rect x={0} y={baseY} width={W} height={26} fill="#6B5B4B" stroke={C.tinta} strokeWidth={4} />
          <rect x={0} y={baseY + 70} width={W} height={10} fill="#4A4A4A" />
          <rect x={0} y={baseY + 120} width={W} height={10} fill="#4A4A4A" />
          {train && (
            <g transform={`translate(${tx} ${baseY + 6})`}>
              <rect x={0} y={20} width={230} height={90} rx={10} fill={C.koral} stroke={C.tinta} strokeWidth={6} />
              <rect x={150} y={-20} width={80} height={50} rx={8} fill={C.toska} stroke={C.tinta} strokeWidth={6} />
              <rect x={-14} y={0} width={34} height={70} rx={8} fill={C.tinta} />
              <circle cx={50} cy={116} r={22} fill={C.tinta} /><circle cx={120} cy={116} r={22} fill={C.tinta} /><circle cx={190} cy={116} r={22} fill={C.tinta} />
              {[0, 1, 2].map((i) => <circle key={i} cx={-4 - ((t * 60 + i * 40) % 120) * 0.5} cy={-20 - ((t * 60 + i * 40) % 120)} r={16 + i * 4} fill="rgba(255,255,255,0.7)" />)}
            </g>
          )}
        </svg>
      </Layer>
    </>
  );
};

// scene 3 (tebak, reveal, kurang): 1000 door slots in rows; 928 fill in, the last 72 stay empty
const COLS = 50;
const DoorGrid: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const fill = ramp(t, at("reveal", "Sembilan"), at("reveal", "delapan") + 0.1);
  const n = Math.round(928 * fill);
  const miss = ramp(t, at("kurang", "Kurang"), at("kurang", "Kurang") + 0.4);
  const pulse = ramp(t, at("tebak", "Coba"), at("tebak", "Coba") + 0.4) * (0.5 + 0.5 * Math.sin(t * 5));
  const x0 = 82;
  const y0 = 640;
  const cells: React.ReactNode[] = [];
  for (let i = 0; i < 1000; i++) {
    const c = i % COLS;
    const r = Math.floor(i / COLS);
    const appear = ramp(t, from + 0.1 + i * 0.0006, from + 0.5 + i * 0.0006);
    const on = i < n;
    const isMiss = i >= 928;
    const fillC = on ? C.kunyit : isMiss && miss > 0 ? C.koral : "rgba(255,244,224,0.10)";
    cells.push(
      <rect key={i} x={x0 + c * 19.2} y={y0 + r * 25} width={13} height={19} rx={5} fill={fillC} stroke={on || (isMiss && miss > 0) ? C.tinta : "rgba(255,244,224,0.45)"} strokeWidth={on ? 2 : 1.5}
        opacity={appear * (isMiss && miss > 0 ? 0.6 + 0.4 * Math.sin(t * 8) : 1) * (on ? 1 : 0.8 + 0.2 * pulse)} />,
    );
  }
  return (
    <>
      <Layer depth={0.5}>
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 150 * i + ((t * 24) % 150), height: 2, background: "rgba(255,244,224,0.07)" }} />)}
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={62} y={620} width={956} height={540} rx={26} fill="rgba(20,16,42,0.55)" stroke="rgba(255,244,224,0.35)" strokeWidth={4} strokeDasharray="18 14" />
        {cells}
      </svg>
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={SEMARANG} startKm={22000} endKm={500} zoomShare={0.85} pins={[{ at: SEMARANG, text: "Jawa Tengah", from: at("hook", "Semarang"), dy: -110 }]} />
    <Shot from={B[1]} to={B[2]} look="relief" enter="wipe" move="push" amount={0.4} bg="linear-gradient(180deg, #7FC8F0 0%, #F6E3B4 100%)">
      <Facade mood="day" train={{ from: S.kantor + 0.3, to: E.kantor }} />
      <Grade tint="rgba(255,176,0,0.08)" strength={0.6} />
    </Shot>
    <Shot from={B[2]} to={B[3]} look="numbers" enter="iris" move="push" amount={0.4} bg="linear-gradient(180deg, #2B4A6E 0%, #1A1E3E 100%)">
      <DoorGrid from={B[2]} />
      <Pop a={0.4} />
      <Grade />
    </Shot>
    <TimelineScene from={B[3]} to={B[4]} enter="slide" move="panL" events={[{ year: 1904, text: "Proyek dimulai", at: S.tahun + 0.3 }, { year: 1907, text: "Gedung utama jadi", at: E.tahun - 0.3 }]} />
    <PaperScene from={B[4]} to={B[5]} kind="city" light={["dusk", "night"]} enter="fade" move="drift" />
    <Shot from={B[5]} to={B[6]} look="relief" enter="rise" move="pull" amount={0.4} bg="linear-gradient(180deg, #2A2350 0%, #F4A261 100%)">
      <Facade mood="dawn" />
      <Grade tint="rgba(255,176,0,0.12)" />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook", "nama"], shows: "peta zoom dari angkasa ke Semarang, pin Semarang, gedung seribu pintu Lawang Sewu yang konon berhantu" },
  { line: ["kantor"], shows: "gedung kantor kereta api zaman Belanda dengan menara dan jendela besar, kereta api lewat di depannya" },
  { line: ["tebak", "reveal", "kurang"], shows: "seribu kotak pintu, tebak pintunya berapa, sembilan ratus dua puluh delapan terisi dan sisanya kosong, kurang dikit dari seribu" },
  { line: ["tahun"], shows: "garis waktu tahun seribu sembilan ratus empat gedung mulai dibangun" },
  { line: ["hantu"], shows: "kota kertas senja menjadi malam, cerita hantu gedung terbengkalai konon ramai" },
  { line: ["museum", "question", "tulis"], shows: "gedung bangunan Lawang Sewu saat fajar sekarang jadi museum, ajakan berani masuk tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// numbers are labels here: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [S.reveal - 0.05, E.reveal],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Sembilan"), name: "impact" as const },
  { at: at("kantor", "kereta"), name: "whoosh" as const },
  { at: at("kurang", "Kurang"), name: "pop" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK + NAMA */}
    <Headline x={W / 2} y={230} from={0.05} to={S.nama} size={110} color={C.kunyit}>Seribu Pintu?!</Headline>
    <Stamp x={W / 2} y={1180} from={at("hook", "nggak")} to={S.nama} color={C.koral} size={72}>Kok kurang?</Stamp>
    <Pill x={W / 2} y={190} from={S.nama + 0.1} to={B[1]} size={TXT} bg={C.toska}>Sewu = seribu</Pill>
    <Headline x={W / 2} y={340} from={at("nama", "Lawang")} to={at("nama", "dan")} size={104} color={C.kunyit}>Gedung Misteri</Headline>
    <Pill x={W / 2} y={500} from={at("nama", "artinya")} to={at("nama", "dan")} size={TXT} bg={C.krim}>1000 pintu?</Pill>
    <Stamp x={W / 2} y={1200} from={at("nama", "berhantu")} to={B[1]} color={C.koral} size={64}>Konon seram</Stamp>

    {/* KANTOR */}
    <Pill x={W / 2} y={190} from={S.kantor + 0.1} to={B[2]} size={TXT} bg={C.krim}>Markas NIS</Pill>
    <Headline x={W / 2} y={330} from={at("kantor", "Padahal")} to={at("kantor", "penuh")} size={96} color={C.kunyit}>Bukan hantu</Headline>
    <Pill x={W / 2} y={500} from={at("kantor", "zaman")} to={at("kantor", "penuh")} size={TXT} bg={C.toska}>Zaman Belanda</Pill>
    <Pill x={W / 2} y={500} from={at("kantor", "jendela")} to={B[2]} size={TXT} bg={C.kunyit}>Kayak pintu semua</Pill>
    <Stamp x={W / 2} y={1230} from={at("kantor", "mirip")} to={B[2]} color={C.kunyit} size={64}>Jendela besar</Stamp>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal - 0.05} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal - 0.05} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1230} from={at("tebak", "berapa")} to={S.reveal - 0.05} color={C.kunyit} size={72}>Ayo jawab!</Stamp>

    {/* REVEAL + KURANG */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[3]} size={TXT} bg={C.toska}>Jumlah pintu asli</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "Sembilan")} to={B[3]} size={190} color={C.kunyit}>928</Headline>
    <Pill x={W / 2} y={540} from={at("reveal", "dua")} to={S.kurang} size={TXT} bg={C.krim}>Bukan 1000!</Pill>
    <Stamp x={W / 2} y={1230} from={at("reveal", "Sembilan")} to={S.kurang} color={C.kunyit} size={80}>WOW!</Stamp>
    <Pill x={W / 2} y={1130} from={at("reveal", "delapan")} to={S.kurang} size={TXT} bg={C.krim}>Hitungan daun pintu</Pill>
    <Stamp x={W / 2} y={1230} from={at("kurang", "Kurang")} to={B[3]} color={C.koral} size={64}>Cuma 72 lagi</Stamp>

    {/* TAHUN */}
    <Pill x={W / 2} y={190} from={S.tahun + 0.1} to={B[4]} size={TXT} bg={C.krim}>Semarang, zaman Belanda</Pill>
    <Stamp x={W / 2} y={1230} from={at("tahun", "dibangun")} to={B[4]} color={C.toska} size={64}>Lebih dari 100 tahun</Stamp>

    {/* HANTU */}
    <Pill x={W / 2} y={190} from={S.hantu + 0.1} to={B[5]} size={TXT} bg={C.kunyit}>Cerita rakyat</Pill>
    <Headline x={W / 2} y={310} from={at("hantu", "ramai")} to={B[5]} size={96} color={C.koral}>Lama kosong</Headline>
    <Stamp x={W / 2} y={1230} from={at("hantu", "terbengkalai")} to={B[5]} color={C.koral} size={64}>Konon!</Stamp>

    {/* MUSEUM + QUESTION */}
    <Pill x={W / 2} y={190} from={S.museum + 0.1} to={S.question} size={TXT} bg={C.toska}>Museum kereta api</Pill>
    <Stamp x={W / 2} y={1230} from={at("museum", "bisa")} to={S.question} color={C.kunyit} size={64}>Buka buat umum</Stamp>
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={92}>Siap uji nyali?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Nekat</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Takut</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep039: React.FC = () => {
  const icons = [at("hook", "nggak"), S.nama + 0.1, S.kantor + 0.1, at("tebak", "Coba"), at("reveal", "Sembilan"), at("reveal", "delapan"), at("kurang", "Kurang"), S.tahun + 0.1, S.hantu + 0.1, S.museum + 0.1, S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Sembilan"), at("kurang", "Kurang")];
  const zooms = B.slice(0, 6);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep039.wav" voiceLufs={-16.1} words={captions} track={EP039_TRACK} seconds={EP039_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP039_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

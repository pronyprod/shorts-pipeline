// Episode 44 (vs dunia, bank D18): Raja Ampat has about 75% of the world's coral species, more than the Great Barrier Reef.
// Scenes: map zoom to Raja Ampat > the reef (paper-cut underwater) > map of the Great Barrier Reef > bars 450 vs 550 >
// the reef fills with coral, 75% > Indonesia face > paper sea at dusk. All pictures drawn by us.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { FaceScene, Grade, MapZoomScene, PaperScene, ReefWall, Shot, Layer, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, FONT, W } from "../theme";
import captionsJson from "./ep044-captions.json";
import timing from "./ep044-timing.json";
import { KEYS, type SegmentId } from "./ep044-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP044_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP044_TRACK = pickTrack(44, EP044_SECONDS);

const TXT = 54;
const QEND = EP044_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.nama - 0.3, S.gbr - 0.3, S.isi - 0.3, S.tebak - 0.3, S.today - 0.3, S.question - 0.3, QEND];

const RAJA: [number, number] = [130.6, -0.6];
const GBR: [number, number] = [147.5, -18.5];

// bars to scale: the Great Barrier Reef (450 kinds) grows on "isi", Raja Ampat (550+) on "ampat"
const Bars: React.FC = () => {
  const { t } = useShot();
  const k1 = ramp(t, at("isi", "empat"), at("isi", "empat") + 1.0);
  const k2 = ramp(t, at("ampat", "lebih"), at("ampat", "lebih") + 1.1);
  const row = (y: number, name: string, color: string, k: number, v: number, big: boolean) => (
    <div style={{ position: "absolute", left: 70, top: y, width: 940, opacity: Math.min(1, k * 3) }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: TXT, color: C.putih, textTransform: "uppercase", textShadow: "0 5px 0 rgba(27,16,40,0.9)" }}>{name}</div>
      <div style={{ marginTop: 8, height: 96, width: (940 * v * k) / 560, background: color, border: `6px solid ${C.tinta}`, borderRadius: 16, boxShadow: "0 10px 24px rgba(0,0,0,0.5)", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 16 }}>
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 58, color: C.tinta }}>{k > 0.35 ? `${Math.round(v * k)}${big ? "+" : ""}` : ""}</span>
      </div>
    </div>
  );
  const sway = (i: number) => 5 * Math.sin(t * 2 + i);
  return (
    <>
      <div style={{ position: "absolute", inset: 0 }}>
        <ReefWall density={0.55} fishAt={0} seed={5} deep={1} />
        <div style={{ position: "absolute", inset: 0, background: "rgba(4,14,40,0.76)" }} />
      </div>
      <Layer depth={0.5}>
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 170 * i + ((t * 26) % 170), height: 2, background: "rgba(255,244,224,0.08)" }} />)}
      </Layer>
      {row(660, "Great Barrier Reef", C.koral, k1, 450, false)}
      {row(860, "Raja Ampat", C.toska, k2, 550, true)}
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={170 + i * 190} cy={1060 + sway(i)} rx={30} ry={14} fill="rgba(61,219,217,0.25)" />)}
      </svg>
    </>
  );
};

// reveal reef: starts sparse for the tebak, fills with coral on the reveal
const FillReef: React.FC = () => {
  const { t } = useShot();
  const d = 0.3 + 0.7 * ramp(t, at("reveal", "Tujuh"), at("reveal", "persen") + 0.8);
  return <ReefWall density={d} fishAt={at("reveal", "Tujuh")} seed={2} deep={1} />;
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={RAJA} startKm={22000} endKm={1700} zoomShare={0.85} pins={[{ at: RAJA, text: "Di sini!", from: at("hook", "Papua"), dy: -110 }]} />
    <Shot from={B[1]} to={B[2]} look="paper" enter="iris" move="push" amount={0.6} bg="linear-gradient(180deg, #1AA6B8 0%, #0B2F5E 100%)">
      <ReefWall density={0.7} fishAt={S.nama} seed={1} />
      <Grade tint="rgba(61,219,217,0.18)" />
    </Shot>
    <MapZoomScene from={B[2]} to={B[3]} target={GBR} startKm={9000} endKm={2300} zoomShare={0.8} enter="wipe" pins={[{ at: GBR, text: "Great Barrier Reef", from: at("gbr", "Australia"), dy: -110 }]} />
    <Shot from={B[3]} to={B[4]} look="numbers" enter="slide" move="drift" amount={0.5} bg="linear-gradient(180deg, #0F3D63 0%, #0B0A16 100%)">
      <Bars />
      <Grade />
    </Shot>
    <Shot from={B[4]} to={B[5]} look="paper" enter="iris" move="push" amount={0.6} bg="linear-gradient(180deg, #1AA6B8 0%, #071A3A 100%)">
      <FillReef />
      <Grade tint="rgba(255,176,0,0.14)" />
    </Shot>
    <FaceScene from={B[5]} to={B[6]} shape="IDN" color={C.koral} enter="zoom" move="push" moods={[{ at: B[5] + 0.2, mood: "happy" }, { at: at("today", "kita"), mood: "smug" }]} says={[{ at: at("today", "Indonesia"), text: "Punya kita!", to: E.today }]} />
    <PaperScene from={B[6]} to={B[7]} kind="sea" light={["day", "dusk"]} enter="rise" move="pull" />
  </>
);

export const SHOWS = [
  { line: ["hook"], shows: "peta zoom dari angkasa ke kepulauan kecil di Papua, pin Papua, karang lebih banyak dari Great Barrier Reef" },
  { line: ["nama"], shows: "terumbu karang bawah laut, ikan dan karang warna-warni, Raja Ampat gugusan pulau di ujung barat Papua" },
  { line: ["gbr"], shows: "peta Great Barrier Reef di Australia, terumbu karang terbesar di dunia" },
  { line: ["isi", "ampat"], shows: "batang jenis karang: Great Barrier Reef empat ratus lima puluh jenis, Raja Ampat lebih dari lima ratus jenis, jauh lebih kecil" },
  { line: ["tebak", "reveal"], shows: "terumbu karang yang terisi penuh, tebak berapa persen karang dunia, tujuh puluh lima persen jenis karang di bumi" },
  { line: ["today"], shows: "peta Indonesia berwajah senang, semuanya laut Indonesia kita sendiri" },
  { line: ["question", "tulis"], shows: "laut dan kapal kertas senja, kamu pengen nyelam di mana, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("nama", "Namanya") - 0.05, at("nama", "gugusan")],
  [at("gbr", "terumbu") - 0.05, E.gbr],
  [S.isi - 0.05, E.isi],
  [S.ampat - 0.05, E.ampat],
  [S.reveal - 0.05, E.reveal],
  [at("today", "Indonesia") - 0.05, E.today],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Tujuh"), name: "impact" as const },
  { at: at("ampat", "lebih"), name: "whoosh" as const },
  { at: at("isi", "empat"), name: "pop" as const },
  { at: at("ampat", "lima"), name: "hit" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Pill x={W / 2} y={190} from={0.2} to={S.nama} size={TXT} bg={C.toska}>Karang dunia</Pill>
    <Headline x={W / 2} y={340} from={0.05} to={S.nama} size={80} color={C.kunyit}>Papua vs Australia</Headline>
    <Stamp x={W / 2} y={1200} from={at("hook", "lebih")} to={S.nama} color={C.koral} size={72}>Siapa menang?</Stamp>

    {/* NAMA */}
    <Pill x={W / 2} y={190} from={S.nama + 0.1} to={B[2]} size={TXT} bg={C.krim}>Kepulauan karang</Pill>
    <Headline x={W / 2} y={360} from={at("nama", "Raja")} to={B[2]} size={130} color={C.toska}>RAJA AMPAT</Headline>
    <Stamp x={W / 2} y={1230} from={at("nama", "gugusan")} to={B[2]} color={C.kunyit} size={64}>Banyak pulau</Stamp>

    {/* GBR */}
    <Pill x={W / 2} y={190} from={S.gbr + 0.1} to={B[3]} size={TXT} bg={C.krim}>Samudra Pasifik</Pill>
    <Headline x={W / 2} y={360} from={at("gbr", "terbesar")} to={B[3]} size={140} color={C.koral}>TERBESAR!</Headline>
    <Stamp x={W / 2} y={1230} from={at("gbr", "dunia")} to={B[3]} color={C.kunyit} size={64}>344.000 km²</Stamp>

    {/* ISI + AMPAT: the contrast, then the wow setup */}
    <Pill x={W / 2} y={190} from={S.isi + 0.05} to={B[4]} size={TXT} bg={C.toska}>Jenis karang keras</Pill>
    <Headline x={W / 2} y={360} from={at("isi", "empat")} to={S.ampat} size={104} color={C.koral}>450 jenis</Headline>
    <Stamp x={W / 2} y={1230} from={at("isi", "jenis")} to={S.ampat} color={C.kunyit} size={60}>GREAT BARRIER REEF 450 JENIS</Stamp>
    <Headline x={W / 2} y={360} from={at("ampat", "lima")} to={B[4]} size={120} color={C.toska}>550+ jenis</Headline>
    <Stamp x={W / 2} y={1230} from={at("ampat", "jauh")} to={B[4]} color={C.koral} size={64}>Jauh lebih kecil!</Stamp>

    <Pill x={W / 2} y={540} from={at("ampat", "tapi")} to={at("ampat", "lima")} size={TXT} bg={C.krim}>Lebih kaya!</Pill>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal - 0.05} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal - 0.05} size={190} color={C.kunyit}>??? %</Headline>
    <Stamp x={W / 2} y={1230} from={at("tebak", "berapa")} to={S.reveal - 0.05} color={C.kunyit} size={72}>Ayo jawab!</Stamp>

    {/* REVEAL */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[5]} size={TXT} bg={C.toska}>Karang dunia di Raja Ampat</Pill>
    <Headline x={W / 2} y={400} from={at("reveal", "Tujuh")} to={B[5]} size={200} color={C.kunyit}>75%</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "Tujuh")} to={B[5]} color={C.kunyit} size={80}>WOW!</Stamp>

    <Pill x={W / 2} y={575} from={at("reveal", "jenis")} to={B[5]} size={TXT} bg={C.krim}>Tiga perempat dunia</Pill>

    {/* TODAY */}
    <Pill x={W / 2} y={190} from={S.today + 0.1} to={B[6]} size={TXT} bg={C.krim}>Kebanggaan kita</Pill>
    <Headline x={W / 2} y={340} from={at("today", "laut")} to={B[6]} size={110} color={C.kunyit}>Laut kita!</Headline>
    <Stamp x={W / 2} y={1230} from={at("today", "semuanya")} to={B[6]} color={C.koral} size={64}>Punya Indonesia</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={100}>Tujuan impian?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Raja Ampat</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Bunaken</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep044: React.FC = () => {
  const icons = [at("hook", "lebih"), S.nama + 0.1, at("nama", "Raja"), S.gbr + 0.1, at("gbr", "terbesar"), at("isi", "empat"), at("ampat", "jauh"), at("ampat", "lima"), at("tebak", "Coba"), at("reveal", "Tujuh"), S.today + 0.1, at("today", "laut"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Tujuh"), at("ampat", "lima")];
  const zooms = B.slice(0, 7);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep044.wav" voiceLufs={-16.6} words={captions} track={EP044_TRACK} seconds={EP044_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP044_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

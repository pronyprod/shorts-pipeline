// Episode 35 (Kenapa/flag, bank V22): Bendera Pusaka asli vs salinan 17 Agustus. Scene-library format.
// Scenes: hoist at dawn (hook) > sewing (pusaka, jahit) > timeline 1945-1948 (proklamasi, belanda) > split into two bags
// (tebak, reveal, sambung) > worn original vs fresh replica (rapuh) > glass case (today, question). Art: ep035-art.tsx.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { BeforeAfterScene, Shot, TimelineScene } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep035-captions.json";
import timing from "./ep035-timing.json";
import { KEYS, type SegmentId } from "./ep035-script";
import { FreshReplica, GlassCase, HoistScene, SewScene, SplitBagsScene, WornOriginal } from "./ep035-art";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.3;
export const EP035_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP035_TRACK = pickTrack(35, EP035_SECONDS);

const TXT = 54;
const QEND = EP035_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.pusaka - 0.3, S.proklamasi - 0.3, S.tebak - 0.3, S.rapuh - 0.3, S.today - 0.3, QEND];

export const Scenes: React.FC = () => (
  <>
    <Shot from={B[0]} to={B[1]} look="title" enter="fade" move="push" first>
      <HoistScene from={B[0]} ghostAt={at("hook", "bukan")} />
    </Shot>
    <Shot from={B[1]} to={B[2]} look="relief" enter="wipe" move="drift">
      <SewScene from={B[1]} sewAt={at("jahit", "dijahit")} doneAt={at("jahit", "tahun")} liftAt={at("jahit", "tahun") + 0.3} />
    </Shot>
    <TimelineScene from={B[2]} to={B[3]} enter="slide" move="panL" events={[{ year: 1945, text: "Proklamasi", at: S.proklamasi }, { year: 1948, text: "Belanda masuk Yogyakarta", at: at("belanda", "Belanda") }]} />
    <Shot from={B[3]} to={B[4]} look="paper" enter="iris" move="push">
      <SplitBagsScene tebakAt={S.tebak} splitAt={S.reveal} backAt={at("sambung", "menjahitnya") - 0.8} stitchAt={at("sambung", "menjahitnya")} />
    </Shot>
    <BeforeAfterScene from={B[4]} to={B[5]} at={at("rapuh", "sekarang")} before={<WornOriginal />} after={<FreshReplica />} beforeText="Asli" afterText="Salinan" enter="zoom" move="pull" />
    <Shot from={B[5]} to={B[6]} look="route" enter="rise" move="push">
      <GlassCase from={B[5]} />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "fajar, bendera merah putih naik ke tiang, lalu bendera kedua muncul di sebelahnya, bukan bendera yang sama, penonton upacara bendera tujuh belas Agustus" },
  { line: ["pusaka", "jahit"], shows: "dua kain katun merah dan putih dijahit tangan di bawah lampu, jarum menjahit, bendera aslinya jadi satu" },
  { line: ["proklamasi", "belanda"], shows: "garis waktu dari proklamasi kemerdekaan tahun 1945 ke Belanda masuk Yogyakarta tahun 1948" },
  { line: ["tebak", "reveal", "sambung"], shows: "bendera utuh dengan tanda tanya, lalu dipisah antara merah dan putih, masing-masing masuk tas berbeda, kemudian dijahit kembali" },
  { line: ["rapuh"], shows: "bendera asli yang rapuh dan pudar, lalu garis menyapu jadi salinan baru yang dikibarkan tiap tahun" },
  { line: ["today", "question", "tulis"], shows: "bendera aslinya dijaga dalam kotak kaca di bawah lampu, ajakan tulis di komentar soal upacara bendera" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("belanda", "Yogyakarta") - 0.05, at("belanda", "Yogyakarta") + 0.6],
]);
const SFX_EXTRA = [
  { at: S.reveal, name: "impact" as const },
  { at: at("rapuh", "sekarang"), name: "whoosh" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={230} from={0.05} to={at("hook", "bukan")} size={110} color={C.kunyit}>Upacara 17-an</Headline>
    <Stamp x={W / 2} y={1260} from={at("hook", "bukan")} to={B[1]} color={C.koral} size={72}>Ternyata beda!</Stamp>

    {/* PUSAKA + JAHIT */}
    <Pill x={W / 2} y={200} from={S.pusaka + 0.2} to={at("jahit", "tahun")} size={TXT} bg={C.toska}>Dijahit sendiri</Pill>
    <Headline x={W / 2} y={330} from={at("jahit", "tahun")} to={B[2]} size={120} color={C.kunyit}>1944</Headline>

    {/* PROKLAMASI + BELANDA */}
    <Pill x={W / 2} y={200} from={S.proklamasi + 0.2} to={at("belanda", "Belanda")} size={TXT} bg={C.kunyit}>Pertama berkibar</Pill>
    <Stamp x={W / 2} y={1260} from={at("belanda", "disembunyikan")} to={B[3]} color={C.koral} size={72}>Harus lolos!</Stamp>

    {/* TEBAK + REVEAL + SAMBUNG */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={S.tebak} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Headline x={W / 2} y={260} from={S.reveal} to={at("sambung", "Setelah")} size={96} color={C.kunyit}>Dua tas berbeda</Headline>
    <Stamp x={W / 2} y={1260} from={S.reveal + 0.5} to={at("sambung", "Setelah")} color={C.koral} size={72}>Wow!</Stamp>
    <Pill x={W / 2} y={200} from={at("sambung", "Setelah")} to={B[4]} size={TXT} bg={C.toska}>Mutahar membawanya</Pill>

    {/* RAPUH */}
    <Stamp x={W / 2} y={1260} from={at("rapuh", "sekarang")} to={B[5]} color={C.kunyit} size={72}>Yang kita lihat</Stamp>

    {/* TODAY + QUESTION */}
    <Pill x={W / 2} y={200} from={S.today + 0.1} to={B[6]} size={TXT} bg={C.toska}>Tersimpan aman</Pill>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Pernah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep035: React.FC = () => {
  const icons = [at("hook", "bukan"), S.proklamasi + 0.2, at("belanda", "disembunyikan"), S.tebak, S.reveal + 0.5, at("rapuh", "sekarang"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("jahit", "tahun"), S.reveal];
  const zooms = B.slice(0, 6);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep035.wav" voiceLufs={-16.4} words={captions} track={EP035_TRACK} seconds={EP035_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP035_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

// Episode 41 (Kenapa/flag, bank V22): Bendera Pusaka, kain dari Jepang, asli vs salinan. Scene-library format.
// Scenes: hoist at dawn (hook) > sewing (pusaka, jahit) > timeline 1945-1948 (proklamasi, belanda) > split into two bags
// (tebak, reveal, sambung) > worn original vs fresh replica (rapuh) > glass case (today, question). Art: ep035-art.tsx.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { BeforeAfterScene, MapZoomScene, Shot, TimelineScene } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep041-captions.json";
import timing from "./ep041-timing.json";
import { KEYS, type SegmentId } from "./ep041-script";
import { FreshReplica, GlassCase, HoistScene, SewScene, SplitBagsScene, WornOriginal } from "./ep035-art";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP041_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP041_TRACK = pickTrack(41, EP041_SECONDS);

const TXT = 54;
const QEND = EP041_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.pusaka - 0.3, S.simbol - 0.3, S.tebak - 0.3, S.janji - 0.3, S.belanda - 0.3, S.rapuh - 0.3, S.question - 0.3, QEND];

export const Scenes: React.FC = () => (
  <>
    <Shot from={B[0]} to={B[1]} look="title" enter="fade" move="push" first>
      <HoistScene from={B[0]} ghostAt={at("hook", "bukan")} />
    </Shot>
    <Shot from={B[1]} to={B[2]} look="relief" enter="wipe" move="drift">
      <SewScene from={B[1]} sewAt={at("pusaka", "dijahit")} doneAt={at("pusaka", "Ibu")} liftAt={at("pusaka", "Ibu") + 0.3} />
    </Shot>
    <Shot from={B[2]} to={B[3]} look="title" enter="rise" move="pull">
      <HoistScene from={B[2]} ghostAt={999} />
    </Shot>
    <MapZoomScene from={B[3]} to={B[4]} enter="iris" move="push" target={[122, 14]} startKm={14000} endKm={6800} zoomShare={0.85}
      pins={[{ at: [106.8, -6.2], text: "Jakarta", from: S.tebak + 0.2, dy: 85 }, { at: [138, 36], text: "Jepang", from: at("reveal", "JEPANG"), dy: 85 }]} />
    <TimelineScene from={B[4]} to={B[5]} enter="slide" move="panL" events={[{ year: 1944, text: "Kain dari Jepang", at: S.janji }, { year: 1945, text: "Proklamasi", at: S.proklamasi }]} />
    <Shot from={B[5]} to={B[6]} look="paper" enter="iris" move="push">
      <SplitBagsScene tebakAt={S.belanda} splitAt={at("belanda", "dipisah")} backAt={at("sambung", "dijahit") - 0.8} stitchAt={at("sambung", "dijahit")} />
    </Shot>
    <BeforeAfterScene from={B[6]} to={B[7]} at={at("rapuh", "sekarang")} before={<WornOriginal />} after={<FreshReplica />} beforeText="Asli" afterText="Salinan" enter="zoom" move="pull" />
    <Shot from={B[7]} to={B[8]} look="route" enter="rise" move="push">
      <GlassCase from={B[7]} />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "fajar, bendera merah putih naik ke tiang, lalu bendera kedua muncul di sebelahnya, bukan bendera yang sama, upacara bendera tujuh belas Agustus" },
  { line: ["pusaka"], shows: "dua kain katun merah dan putih dijahit tangan di bawah lampu, jarum menjahit, Bendera Pusaka aslinya jadi satu" },
  { line: ["simbol"], shows: "bendera merah putih naik ke tiang saat fajar, simbol bangsa kita lepas dari penjajahan" },
  { line: ["tebak", "reveal"], shows: "peta Asia, pin Jakarta lalu pin Jepang, tebak kainnya dikasih siapa, orang Jepang tahun seribu sembilan ratus empat puluh empat" },
  { line: ["janji", "proklamasi"], shows: "garis waktu dari kain dari Jepang tahun 1944 ke proklamasi, Jepang berjanji memberi kemerdekaan, bendera berkibar saat proklamasi" },
  { line: ["belanda", "sambung"], shows: "bendera utuh dipisah jadi dua, merah dan putih masuk dua tas, setelah aman dijahit lagi menjadi bendera yang utuh" },
  { line: ["rapuh"], shows: "bendera asli yang rapuh dan pudar, lalu garis menyapu jadi salinan baru yang dikibarkan sekarang" },
  { line: ["question", "tulis"], shows: "bendera aslinya disimpan dalam kotak kaca di bawah lampu, ajakan tulis di komentar soal upacara bendera" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels that show spoken words: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("pusaka", "Bendera", 1) - 0.05, at("pusaka", "dijahit") - 0.05],
  [at("pusaka", "Ibu") - 0.05, E.pusaka],
  [S.simbol - 0.05, E.simbol],
  [at("reveal", "Orang") - 0.05, E.reveal],
  [at("proklamasi", "proklamasi") - 0.05, E.proklamasi],
  [S.question - 0.05, at("question", "ikut") + 0.2],
  [S.belanda - 0.05, at("belanda", "benderanya") - 0.05],
  [at("belanda", "dua", 1) - 0.05, E.belanda],
  [at("sambung", "dijahit") - 0.05, E.sambung],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Orang"), name: "whoosh" as const },
  { at: at("reveal", "JEPANG"), name: "impact" as const },
  { at: at("belanda", "dipisah"), name: "hit" as const },
  { at: at("rapuh", "sekarang"), name: "whoosh" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={240} from={0.05} to={at("hook", "bukan")} size={110} color={C.kunyit}>Upacara 17-an</Headline>
    <Stamp x={W / 2} y={1260} from={at("hook", "bukan")} to={B[1]} color={C.koral} size={72}>Ternyata beda!</Stamp>
    <Pill x={W / 2} y={540} from={2.3} to={at("hook", "bukan")} size={TXT} bg={C.krim}>Yang kita lihat tiap tahun</Pill>

    {/* PUSAKA */}
    <Pill x={W / 2} y={190} from={S.pusaka + 0.1} to={at("pusaka", "dijahit")} size={TXT} bg={C.toska}>Si bendera asli</Pill>
    <Headline x={W / 2} y={340} from={at("pusaka", "Bendera", 1)} to={at("pusaka", "Ibu")} size={104} color={C.kunyit}>Bendera Pusaka</Headline>
    <Stamp x={W / 2} y={1230} from={at("pusaka", "Ibu")} to={B[2]} color={C.koral} size={68}>Bu Fatmawati</Stamp>
    <Pill x={W / 2} y={540} from={at("pusaka", "dijahit")} to={at("pusaka", "Ibu")} size={TXT} bg={C.krim}>Buatan tangan</Pill>

    {/* SIMBOL */}
    <Headline x={W / 2} y={340} from={S.simbol + 0.1} to={B[3]} size={104} color={C.kunyit}>SIMBOL MERDEKA</Headline>
    <Pill x={W / 2} y={190} from={S.simbol + 0.1} to={B[3]} size={TXT} bg={C.toska}>Bendera kebanggaan</Pill>
    <Stamp x={W / 2} y={1230} from={at("simbol", "lepas")} to={B[3]} color={C.koral} size={68}>Bebas dari jajahan</Stamp>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal - 0.05} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal - 0.05} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1230} from={at("tebak", "kainnya")} to={S.reveal - 0.05} color={C.kunyit} size={68}>Siapa pemberinya?</Stamp>

    {/* REVEAL */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[4]} size={TXT} bg={C.toska}>Pemberi kainnya</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "JEPANG")} to={at("reveal", "tahun")} size={160} color={C.kunyit}>JEPANG</Headline>
    <Headline x={W / 2} y={380} from={at("reveal", "tahun")} to={B[4]} size={160} color={C.kunyit}>1944</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "JEPANG")} to={B[4]} color={C.koral} size={80}>WOW!</Stamp>

    {/* JANJI */}
    <Pill x={W / 2} y={190} from={S.janji + 0.1} to={at("janji", "berjanji")} size={TXT} bg={C.krim}>September 1944</Pill>
    <Stamp x={W / 2} y={1230} from={at("janji", "berjanji")} to={S.proklamasi - 0.2} color={C.kunyit} size={68}>Janji manis</Stamp>

    {/* PROKLAMASI */}
    <Pill x={W / 2} y={190} from={S.proklamasi + 0.1} to={B[5]} size={TXT} bg={C.kunyit}>Pertama berkibar</Pill>
    <Stamp x={W / 2} y={1230} from={at("proklamasi", "berkibar")} to={B[5]} color={C.koral} size={72}>17 Agustus 1945</Stamp>

    {/* BELANDA + SAMBUNG */}
    <Headline x={W / 2} y={340} from={S.belanda + 0.1} to={at("belanda", "dipisah")} size={130} color={C.kunyit}>1948</Headline>
    <Pill x={W / 2} y={190} from={S.belanda + 0.1} to={at("belanda", "dipisah")} size={TXT} bg={C.toska}>Belanda masuk Yogya</Pill>
    <Pill x={W / 2} y={200} from={at("belanda", "dipisah")} to={B[6]} size={TXT} bg={C.toska}>Pak Mutahar membawanya</Pill>
    <Headline x={W / 2} y={340} from={at("belanda", "dipisah")} to={S.sambung} size={110} color={C.kunyit}>Dua tas</Headline>
    <Stamp x={W / 2} y={1230} from={at("belanda", "dua", 1)} to={S.sambung} color={C.koral} size={72}>Biar selamat!</Stamp>
    <Pill x={W / 2} y={540} from={S.sambung + 0.1} to={at("sambung", "dijahit")} size={TXT} bg={C.krim}>Misi sukses</Pill>
    <Stamp x={W / 2} y={1230} from={at("sambung", "dijahit")} to={B[6]} color={C.kunyit} size={72}>Utuh lagi!</Stamp>

    {/* RAPUH */}
    <Pill x={W / 2} y={540} from={S.rapuh + 0.1} to={at("rapuh", "sekarang")} size={TXT} bg={C.krim}>Kainnya sudah lapuk</Pill>
    <Stamp x={W / 2} y={1260} from={at("rapuh", "sekarang")} to={B[7]} color={C.kunyit} size={72}>Yang kita lihat</Stamp>

    {/* QUESTION */}
    <Pill x={W / 2} y={200} from={S.question + 0.1} to={QEND} size={TXT} bg={C.toska}>Yang asli tersimpan aman</Pill>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sudah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep041: React.FC = () => {
  const icons = [at("hook", "bukan"), S.pusaka + 0.1, at("pusaka", "Ibu"), S.simbol + 0.1, S.tebak, at("reveal", "JEPANG"), S.janji + 0.1, S.proklamasi + 0.1, S.belanda + 0.1, at("belanda", "dipisah"), at("sambung", "dijahit"), at("rapuh", "sekarang"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("pusaka", "Ibu"), at("reveal", "JEPANG"), at("belanda", "dipisah")];
  const zooms = B.slice(0, 8);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep041.wav" voiceLufs={-16.5} words={captions} track={EP041_TRACK} seconds={EP041_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP041_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

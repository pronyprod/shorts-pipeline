// Episode 53 (Indonesia vs dunia): Jabodetabek has more people than all of Australia, but is only a little bigger than Bali.
// Scenes: map zoom (hook) > paper city (jabo) > split IDN vs AUS to scale (aus) > bars Australia 28 juta (aupop) >
// paper city dusk 31 juta (jabopop) > map Jabodetabek ??? (tebak) > bars Bali vs Jabodetabek km2 (reveal) >
// face on Australia (seribu) > paper city night (today) > map (question). All pictures drawn by us.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { FaceScene, MapZoomScene, NumbersScene, PaperScene, SplitScene } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep053-captions.json";
import timing from "./ep053-timing.json";
import { KEYS, type SegmentId } from "./ep053-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP053_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP053_TRACK = pickTrack(53, EP053_SECONDS);

const TXT = 54;
const QEND = EP053_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.jabo - 0.3, S.aus - 0.3, S.aupop - 0.3, S.jabopop - 0.3, S.tebak - 0.3, S.reveal - 0.3, S.seribu - 0.3, S.today - 0.3, S.question - 0.3, QEND];

const JAKARTA: [number, number] = [106.85, -6.3];
const JABO: [number, number] = [106.82, -6.32];

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={[106.95, -6.7]} startKm={22000} endKm={450} zoomShare={0.85} startAt={[100, -3]} pins={[
      { at: JAKARTA, text: "Jabodetabek", from: at("hook", "Jabodetabek"), dy: -100 },
    ]} />
    <PaperScene from={B[1]} to={B[2]} kind="city" light={["day", "day"]} enter="wipe" move="push" />
    <SplitScene from={B[2]} to={B[3]} enter="slide" move="push"
      left={{ title: "Indonesia", flag: "id", color: C.koral, value: 1.9, decimals: 1, unit: "juta km²", bar: 1.9, shape: "IDN" }}
      right={{ title: "Australia", color: C.toska, value: 7.7, decimals: 1, unit: "juta km²", bar: 7.7, shape: "AUS" }}
      overlayAt={at("aus", "empat")} countAt={S.aus + 0.8} />
    <NumbersScene from={B[3]} to={B[4]} grid={{ total: 31, mark: 28, color: C.toska, at: S.aupop + 0.3, y0: 700, gap: 100, step: 0.07, r: 36 }} enter="iris" move="drift" />
    <PaperScene from={B[4]} to={B[5]} kind="city" light={["day", "dusk"]} enter="rise" move="pull" />
    <MapZoomScene from={B[5]} to={B[6]} target={[106.95, -6.7]} startKm={3000} endKm={450} zoomShare={0.8} startAt={[105.6, -6.0]} enter="zoom" move="push" pins={[
      { at: JAKARTA, text: "Jakarta", from: at("tebak", "Coba"), dy: -100 },
    ]} />
    <SplitScene from={B[6]} to={B[7]} enter="slide" move="push"
      left={{ title: "Pulau Bali", color: C.toska, value: 5.6, decimals: 1, unit: "ribu km²", bar: 5.583 }}
      right={{ title: "Jabodetabek", color: C.kunyit, value: 6.8, decimals: 1, unit: "ribu km²", bar: 6.822 }} countAt={S.reveal + 0.3} rich />
    <FaceScene from={B[7]} to={B[8]} shape="AUS" color={C.toska} enter="iris" move="push"
      moods={[{ at: B[7], mood: "smug" }, { at: at("seribu", "seribu"), mood: "shocked" }]}
      says={[{ at: at("seribu", "lebih"), text: "Kok kalah rame?", to: B[8] }]} />
    <PaperScene from={B[8]} to={B[9]} kind="city" light={["dusk", "night"]} enter="fade" move="drift" />
    <PaperScene from={B[9]} to={B[10]} kind="harbour" light={["dusk", "night"]} enter="zoom" move="pull" />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "peta zoom dari angkasa ke Jabodetabek, pin Jabodetabek, lebih banyak orang dari seluruh Australia" },
  { line: ["jabo"], shows: "kota kertas Jakarta, Jabodetabek itu Jakarta ditambah Bogor, Depok, Tangerang, dan Bekasi" },
  { line: ["aus"], shows: "bentuk Indonesia dan Australia sama skala, Australia negara sebesar benua kira-kira empat kali Indonesia" },
  { line: ["aupop"], shows: "titik-titik penduduk Australia menyala, sekitar dua puluh delapan juta orang" },
  { line: ["jabopop"], shows: "kota kertas Jabodetabek yang padat, lebih dari tiga puluh juta orang" },
  { line: ["tebak"], shows: "peta Jawa dekat Jakarta dengan tanda tanya, coba tebak seluas apa Jabodetabek" },
  { line: ["reveal"], shows: "batang luas Pulau Bali dan Jabodetabek berdampingan, cuma sedikit lebih luas dari Pulau Bali" },
  { line: ["seribu"], shows: "bentuk Australia dengan wajah kaget, Australia lebih dari seribu kali lebih luas" },
  { line: ["today"], shows: "kota kertas Jakarta saat senja, KRL dan jalanan tiap pagi penuh banget" },
  { line: ["question", "tulis"], shows: "pelabuhan kertas Jakarta saat malam, kamu tinggal di Jabodetabek, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// labels show other words than the caption at the same time: hide the pages that would repeat them
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("hook", "Jabodetabek") - 0.05, at("hook", "Jabodetabek") + 1.0],
  [at("jabo", "Bogor") - 0.05, E.jabo + 0.1],
  [S.aus - 0.05, E.aus + 0.1],
  [at("seribu", "seribu") - 0.05, E.seribu],
  [at("tebak", "seluas") - 0.05, E.tebak],
  [at("aupop", "dua") - 0.05, E.aupop],
  [at("jabopop", "tiga") - 0.05, E.jabopop],
  [at("reveal", "dari") - 0.05, E.reveal],
  [S.question - 0.05, E.question],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Cuma"), name: "impact" as const },
  { at: at("hook", "lebih"), name: "whoosh" as const },
  { at: at("jabopop", "malah"), name: "hit" as const },
  { at: at("seribu", "seribu"), name: "hit" as const },
  { at: at("tebak", "Coba"), name: "pop" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={230} from={0.05} to={S.jabo} size={104} color={C.kunyit}>Lebih ramai dari Australia?!</Headline>
    <Pill x={W / 2} y={1130} from={at("hook", "lebih")} to={B[1]} size={TXT} bg={C.krim}>Jumlah penduduk</Pill>
    <Pill x={W / 2} y={1235} from={at("hook", "seluruh")} to={B[1]} size={TXT} bg={C.toska}>Dari satu negara!</Pill>

    {/* JABO */}
    <Pill x={W / 2} y={190} from={S.jabo + 0.1} to={B[2]} size={TXT} bg={C.krim}>Jabodetabek = 5 kota</Pill>
    <Pill x={290} y={1150} from={at("jabo", "Jakarta")} to={B[2]} size={TXT} bg={C.toska}>Bogor</Pill>
    <Pill x={790} y={1150} from={at("jabo", "Bogor")} to={B[2]} size={TXT} bg={C.toska}>Depok</Pill>
    <Pill x={290} y={1260} from={at("jabo", "Depok")} to={B[2]} size={TXT} bg={C.toska}>Tangerang</Pill>
    <Pill x={790} y={1260} from={at("jabo", "Tangerang")} to={B[2]} size={TXT} bg={C.toska}>Bekasi</Pill>

    {/* AUS (contrast) */}
    <Pill x={W / 2} y={480} from={S.aus + 0.1} to={B[3]} size={TXT} bg={C.krim}>Australia: 4x Indonesia</Pill>

    {/* AUPOP */}
    <Pill x={W / 2} y={190} from={S.aupop + 0.1} to={B[4]} size={TXT} bg={C.krim}>Penduduk Australia</Pill>
    <Pill x={W / 2} y={1150} from={S.aupop + 0.4} to={B[4]} size={TXT} bg={C.krim}>1 titik = 1 juta orang</Pill>
    <Headline x={W / 2} y={380} from={at("aupop", "sekitar")} to={B[4]} size={150} color={C.toska}>28 juta</Headline>

    {/* JABOPOP */}
    <Pill x={W / 2} y={190} from={S.jabopop + 0.1} to={B[5]} size={TXT} bg={C.kunyit}>Penduduk Jabodetabek</Pill>
    <Headline x={W / 2} y={380} from={at("jabopop", "malah")} to={B[5]} size={150} color={C.kunyit}>31 juta+</Headline>
    <Stamp x={W / 2} y={1230} from={at("jabopop", "lebih")} to={at("jabopop", "orang")} color={C.koral} size={68}>Lebih banyak!</Stamp>
    <Pill x={W / 2} y={1230} from={at("jabopop", "orang")} to={B[5]} size={TXT} bg={C.krim}>Cuma 5 kota!</Pill>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={B[6] + 0.6} size={190} color={C.kunyit}>???</Headline>

    {/* REVEAL */}
    <Stamp x={W / 2} y={470} from={at("reveal", "Cuma")} to={at("reveal", "sedikit")} color={C.kunyit} size={80}>WOW!</Stamp>
    <Headline x={W / 2} y={470} from={at("reveal", "sedikit")} to={B[7]} size={110} color={C.kunyit}>Seukuran Bali!</Headline>

    {/* SERIBU */}
    <Pill x={W / 2} y={190} from={S.seribu + 0.1} to={B[8]} size={TXT} bg={C.toska}>Australia vs Jabodetabek</Pill>
    <Stamp x={W / 2} y={1290} from={at("seribu", "seribu")} to={B[8]} color={C.kunyit} size={64}>Seribu kali lipat!</Stamp>

    {/* TODAY */}
    <Pill x={W / 2} y={190} from={S.today + 0.1} to={B[9]} size={TXT} bg={C.krim}>Kota paling padat</Pill>
    <Stamp x={W / 2} y={1230} from={at("today", "penuh")} to={B[9]} color={C.kunyit} size={64}>Penuh sesak</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={80}>Warga Jabodetabek?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Iya</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Bukan</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep053: React.FC = () => {
  const icons = [at("hook", "Jabodetabek"), S.jabo + 0.1, S.aus + 0.1, S.aupop + 0.1, S.jabopop + 0.1, at("tebak", "Coba"), at("reveal", "sedikit"), at("seribu", "seribu"), S.today + 0.3, S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Cuma"), at("seribu", "seribu")];
  const zooms = B.slice(0, 10);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep053.wav" voiceLufs={-16.4} words={captions} track={EP053_TRACK} seconds={EP053_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP053_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

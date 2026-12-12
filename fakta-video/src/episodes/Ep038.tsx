// Episode 38 (sejarah, bank S13): Jalan Raya Pos (Daendels): Batavia ke Surabaya dari 40 hari jadi sekitar seminggu.
// Scenes: map zoom to Java > route Anyer-Panarukan (post cart) > timeline 1808 > paper city (today, 1 day) >
// bars 40 vs 7 days (reveal) > route Jakarta-Surabaya (Pantura, car) > paper village (mudik, question).
// All pictures drawn by us (Blue Marble map, paper cut-outs, route line).
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { Grade, Layer, MapZoomScene, PaperScene, RouteScene, Shot, TimelineScene, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, FONT, W } from "../theme";
import captionsJson from "./ep038-captions.json";
import timing from "./ep038-timing.json";
import { KEYS, type SegmentId } from "./ep038-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP038_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP038_TRACK = pickTrack(38, EP038_SECONDS);

const TXT = 54;
const QEND = EP038_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.nama - 0.3, S.daendels - 0.3, S.sekarang - 0.3, S.reveal - 0.3, S.pantura - 0.3, S.question - 0.3, QEND];

const JAWA: [number, number] = [110.2, -7.3];
// Jalan Raya Pos along the north coast of Java (waypoints over land near the coast)
const POS_ROAD: [number, number][] = [[105.95, -6.05], [106.82, -6.13], [107.3, -6.3], [108.56, -6.71], [109.14, -6.87], [110.42, -6.97], [111.34, -6.71], [112.75, -7.25], [113.22, -7.75], [113.95, -7.72]];
const PANTURA: [number, number][] = POS_ROAD.slice(1, 8);

// quality gate: a light and dark pattern (overlay blend) lifts the contrast of dim backgrounds
const Pop: React.FC<{ a?: number }> = ({ a = 1 }) => <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, #FFFFFF 0%, #8A8A8A 45%, #000000 100%)", mixBlendMode: "overlay", opacity: a }} />;

// scene 5 (reveal + pos): two bars TO SCALE, 40 days before the road and 7 days after, labels beside the bars
const Bars: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const full = 860;
  const k1 = ramp(t, at("reveal", "Empat"), at("reveal", "Empat") + 0.9);
  const k2 = ramp(t, S.pos + 0.3, S.pos + 1.1);
  const bar = (top: number, label: string, w: number, bg: string, txt: string, fg: string, show: number) => (
    <div style={{ position: "absolute", left: 110, top, opacity: Math.min(1, show * 3) }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 54, color: C.krim, textTransform: "uppercase", marginBottom: 10 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: Math.max(4, w), height: 110, background: bg, border: `6px solid ${C.tinta}`, borderRadius: 16, boxSizing: "border-box", boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }} />
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 64, color: fg, whiteSpace: "nowrap" }}>{show > 0.7 ? txt : ""}</span>
      </div>
    </div>
  );
  return (
    <>
      <Layer depth={0.5}>
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 150 * i + ((t * 24) % 150), height: 2, background: "rgba(255,244,224,0.07)" }} />)}
      </Layer>
      {bar(620, "Sebelum jalan", full * 0.8 * k1, C.koral, "40 hari", C.putih, k1)}
      {bar(900, "Sesudah jalan", full * 0.8 * (7 / 40) * k2, C.toska, "7 hari", C.toska, k2)}
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={JAWA} startKm={9000} endKm={1700} zoomShare={0.7} pins={[{ at: [106.82, -6.13], text: "Jakarta", from: at("hook", "jalan"), dy: -100 }, { at: [112.75, -7.25], text: "Surabaya", from: at("hook", "mudik"), dy: 100 }]} />
    <RouteScene from={B[1]} to={B[2]} path={POS_ROAD} draw={[S.nama + 0.5, S.nama + 5.6]} center={[109.9, -7.0]} widthKm={1500} vehicle="cart" enter="wipe" move="drift"
      stops={[{ at: [105.95, -6.05], text: "Banten", dy: -100 }, { at: [110.42, -6.97], text: "Semarang", dy: 100 }, { at: [113.95, -7.72], text: "Panarukan", dy: -100 }]} />
    <TimelineScene from={B[2]} to={B[3]} enter="slide" move="panL" events={[{ year: 1808, text: "Perintah Daendels", at: S.daendels + 0.3 }, { year: 1811, text: "Jalan rampung", at: E.daendels - 0.4 }]} />
    <PaperScene from={B[3]} to={B[4]} kind="city" light={["day", "dusk"]} enter="rise" move="push" />
    <Shot from={B[4]} to={B[5]} look="numbers" enter="iris" move="push" bg="linear-gradient(180deg, #2B4A6E 0%, #1A1E3E 100%)">
      <Bars from={B[4]} />
      <Pop a={0.4} />
      <Grade />
    </Shot>
    <RouteScene from={B[5]} to={B[6]} path={PANTURA} draw={[S.pantura + 0.3, E.pantura - 0.2]} center={[109.9, -7.0]} widthKm={1400} vehicle="car" color={C.toska} enter="slide" move="push"
      stops={[{ at: [106.82, -6.13], text: "Jakarta", dy: -100 }, { at: [112.75, -7.25], text: "Surabaya", dy: 100 }]} />
    <PaperScene from={B[6]} to={B[7]} kind="village" light={["dusk", "night"]} enter="rise" move="pull" />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "peta zoom dari angkasa ke Pulau Jawa, pin Jakarta dan Surabaya, jalan mudik Pantura jalan kuno" },
  { line: ["nama"], shows: "peta Jawa, jalan Jalan Raya Pos tergambar dari Anyer lewat Semarang sampai Panarukan dengan kereta pos, sekitar seribu kilometer" },
  { line: ["daendels"], shows: "garis waktu: tahun seribu delapan ratus delapan, perintah Daendels, jalan rampung tahun 1811" },
  { line: ["sekarang", "tebak"], shows: "kota kertas modern siang menjadi senja, Jakarta sampai Surabaya cukup sehari naik mobil, tanda tanya tebak berapa hari" },
  { line: ["reveal", "pos"], shows: "dua batang bar: empat puluh hari sebelum jalan dan sekitar seminggu sesudah jalan, perjalanan pos" },
  { line: ["pantura"], shows: "peta Jawa, garis Pantura dari Jakarta ke Surabaya dengan mobil, jalan mudik Lebaran" },
  { line: ["wah", "question", "tulis"], shows: "desa kertas senja menjadi malam, wah mudik lewat Pantura, ajakan tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// numbers are labels here: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("hook", "dari") - 0.05, E.hook],
  [S.question + 0.1, E.question],
  [at("nama", "seribu") - 0.05, E.nama],
  [at("daendels", "tahun") - 0.05, E.daendels],
  [S.reveal - 0.05, E.reveal],
]);
export const SFX_EXTRA = [
  { at: at("hook", "dua"), name: "whoosh" as const },
  { at: at("reveal", "Empat"), name: "impact" as const },
  { at: at("pos", "seminggu"), name: "pop" as const },
  { at: at("tebak", "Coba"), name: "whoosh" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={400} from={0.05} to={B[1]} size={120} color={C.kunyit}>Jalan Kuno?!</Headline>
    <Pill x={W / 2} y={190} from={at("hook", "itu")} to={B[1]} size={TXT} bg={C.krim}>Cek umurnya</Pill>
    <Stamp x={W / 2} y={1180} from={at("hook", "dua")} to={B[1]} color={C.koral} size={72}>200+ tahun!</Stamp>

    {/* NAMA */}
    <Pill x={W / 2} y={190} from={S.nama + 0.1} to={B[2]} size={TXT} bg={C.krim}>Jalur pos Jawa</Pill>
    <Headline x={W / 2} y={340} from={at("nama", "seribu")} to={B[2]} size={110} color={C.kunyit}>1.000 km</Headline>

    {/* DAENDELS */}
    <Pill x={W / 2} y={190} from={S.daendels + 0.1} to={B[3]} size={TXT} bg={C.toska}>Zaman Hindia Belanda</Pill>
    <Stamp x={W / 2} y={1220} from={at("daendels", "memerintahkannya")} to={B[3]} color={C.koral} size={72}>Perintah!</Stamp>

    {/* SEKARANG + TEBAK */}
    <Pill x={W / 2} y={190} from={S.sekarang + 0.1} to={S.tebak} size={TXT} bg={C.toska}>Sekarang: 1 hari</Pill>
    <Headline x={W / 2} y={400} from={at("sekarang", "cukup")} to={S.tebak} size={150} color={C.kunyit}>Santai</Headline>
    <Stamp x={W / 2} y={1220} from={at("sekarang", "sampai")} to={S.tebak} color={C.kunyit} size={72}>Gampang!</Stamp>
    <Pill x={W / 2} y={190} from={S.tebak} to={B[4]} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={B[4]} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1230} from={at("tebak", "berapa")} to={B[4]} color={C.kunyit} size={72}>Ayo jawab!</Stamp>

    {/* REVEAL + POS */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[5]} size={TXT} bg={C.toska}>Batavia ke Surabaya</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "Empat")} to={S.pos} size={170} color={C.kunyit}>40 hari!</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "Empat")} to={S.pos} color={C.koral} size={80}>WOW!</Stamp>
    <Pill x={W / 2} y={190} from={S.pos + 0.1} to={B[5]} size={TXT} bg={C.krim}>Sesudah ada jalan</Pill>
    <Headline x={W / 2} y={380} from={at("pos", "cuma")} to={B[5]} size={150} color={C.toska}>Cuma 7 hari</Headline>
    <Stamp x={W / 2} y={1230} from={at("pos", "seminggu")} to={B[5]} color={C.toska} size={64}>Jauh lebih cepat</Stamp>

    {/* PANTURA */}
    <Pill x={W / 2} y={190} from={S.pantura + 0.1} to={B[6]} size={TXT} bg={C.krim}>Arus mudik</Pill>
    <Stamp x={W / 2} y={1220} from={at("pantura", "Sebagian")} to={S.wah} color={C.koral} size={64}>Warisan 1808</Stamp>

    {/* WAH + QUESTION */}
    <Stamp x={W / 2} y={1220} from={S.wah} to={S.question} color={C.kunyit} size={72}>WOW!</Stamp>
    <Headline x={W / 2} y={330} from={S.question + 0.15} to={QEND} size={92}>Mudik lewat Pantura?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sering</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep038: React.FC = () => {
  const icons = [at("hook", "dua"), S.nama + 0.1, at("nama", "seribu"), S.daendels + 0.1, at("sekarang", "cukup"), at("tebak", "Coba"), at("reveal", "Empat"), at("pos", "cuma"), at("pos", "seminggu"), S.pantura + 0.1, S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Empat"), at("daendels", "memerintahkannya")];
  const zooms = B.slice(0, 7);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep038.wav" voiceLufs={-16.6} words={captions} track={EP038_TRACK} seconds={EP038_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP038_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

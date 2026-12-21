// Episode 47 (sejarah, bank S14, evergreen emergency): the clove cargo of the Victoria paid for Magellan's whole expedition.
// Scenes: map zoom to Maluku > paper sea, five ships > before/after spice price > relief ship at Tidore > Spain face >
// paper harbour > timeline 1519-1522 > paper sea at dusk. All pictures drawn by us.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { BeforeAfterScene, Icon, FaceScene, MapZoomScene, PaperScene, ReliefScene, TimelineScene, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep047-captions.json";
import timing from "./ep047-timing.json";
import { KEYS, type SegmentId } from "./ep047-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.4;
export const EP047_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP047_TRACK = pickTrack(47, EP047_SECONDS);

const TXT = 54;
const QEND = EP047_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.kapal - 0.3, S.biasa - 0.3, S.tiba - 0.3, S.tebak - 0.3, S.reveal - 0.3, S.pulang - 0.3, S.question - 0.3, QEND];

const TIDORE: [number, number] = [127.4, 0.7];

// a hand-drawn clove: a stem with a round head and four little petals
const Clove: React.FC<{ x: number; y: number; r: number; size: number; fill: string; edge: string }> = ({ x, y, r, size, fill, edge }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${size})`}>
    <path d="M0 0 L-5 70 L5 70 Z" fill={fill} stroke={edge} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={0} cy={-6} r={15} fill={fill} stroke={edge} strokeWidth={4} />
    {[-1, 1].map((d) => <ellipse key={d} cx={d * 17} cy={-14} rx={9} ry={6} fill={fill} stroke={edge} strokeWidth={4} />)}
    <ellipse cx={0} cy={-26} rx={7} ry={9} fill={fill} stroke={edge} strokeWidth={4} />
  </g>
);
const Plain: React.FC<{ bg: string; fill: string; edge: string; coins?: boolean }> = ({ bg, fill, edge, coins }) => {
  const { t } = useShot();
  return (
    <div style={{ position: "absolute", inset: 0, background: bg }}>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 16 }, (_, i) => <line key={i} x1={-200 + i * 150} y1={0} x2={600 + i * 150} y2={1920} stroke="rgba(255,255,255,0.07)" strokeWidth={36} />)}
        {Array.from({ length: 30 }, (_, i) => {
          const col = i % 5, row = Math.floor(i / 5);
          const x = 110 + col * 215 + (row % 2) * 70, y = 560 + row * 125;
          return <Clove key={i} x={x} y={y + 6 * Math.sin(t * 1.6 + i)} r={-50 + ((i * 37) % 100) + 8 * Math.sin(t + i)} size={1.0 + ((i * 7) % 5) * 0.08} fill={fill} edge={edge} />;
        })}
        {coins && Array.from({ length: 7 }, (_, i) => (
          <g key={i} transform={`translate(${170 + i * 125} ${1290 + 14 * Math.sin(t * 2 + i)})`}>
            <circle r={46} fill="#FFD54A" stroke={edge} strokeWidth={6} />
            <circle r={30} fill="none" stroke="#C98A00" strokeWidth={5} />
          </g>
        ))}
      </svg>
    </div>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={TIDORE} startKm={22000} endKm={2600} zoomShare={0.85} pins={[{ at: TIDORE, text: "Di sini!", from: at("hook", "Maluku"), dy: -110 }]} />
    <PaperScene from={B[1]} to={B[2]} kind="sea" ships={5} light={["day", "day"]} enter="iris" move="push" />
    <BeforeAfterScene from={B[2]} to={B[3]} at={S.mahal} enter="wipe" move="pull" before={<Plain bg="linear-gradient(180deg, #8A5A3C 0%, #1E120C 100%)" fill="#D9A66B" edge="#1B1028" />} after={<Plain bg="linear-gradient(180deg, #FF9F1C 0%, #8C2F0E 100%)" fill="#FFE08A" edge="#1B1028" coins />} beforeText="DAPUR KITA" afterText="NEGERI JAUH" />
    <ReliefScene from={B[3]} to={B[4]} subject="ship" enter="slide" move="push" />
    <FaceScene from={B[4]} to={B[5]} shape="ESP" color={C.kunyit} enter="iris" move="push" moods={[{ at: B[4] + 0.2, mood: "neutral" }, { at: at("tebak", "bayar"), mood: "shocked" }]} />
    <PaperScene from={B[5]} to={B[6]} kind="harbour" ships={2} light={["dusk", "day"]} enter="zoom" move="panR" />
    <TimelineScene from={B[6]} to={B[7]} enter="slide" move="panL" events={[{ year: 1519, text: "Berangkat: lima kapal", at: S.kapal }, { year: 1521, text: "Tiba di Tidore", at: S.tiba }, { year: 1522, text: "Victoria mendarat", at: at("pulang", "Spanyol") }]} />
    <PaperScene from={B[7]} to={B[8]} kind="sea" light={["day", "dusk"]} enter="rise" move="pull" />
  </>
);

export const SHOWS = [
  { line: ["hook"], shows: "peta zoom dari angkasa ke Maluku, pin Maluku, kapal pertama keliling dunia cari rempah" },
  { line: ["kapal"], shows: "laut kertas dengan lima kapal berlayar, lima kapal dari Spanyol tahun 1519" },
  { line: ["biasa", "mahal"], shows: "sebelum-sesudah: cengkih bumbu dapur kita jadi barang mahal banget di Eropa" },
  { line: ["tiba"], shows: "relief kapal Victoria tiba di Tidore dan memborong cengkih sampai penuh" },
  { line: ["tebak"], shows: "wajah Spanyol penasaran lalu kaget, tebak cukup bayar apa" },
  { line: ["reveal"], shows: "pelabuhan kertas senja, ongkos seluruh ekspedisi tertutup" },
  { line: ["pulang"], shows: "garis waktu 1519 berangkat, 1521 Tidore, 1522 Victoria mendarat di Spanyol" },
  { line: ["question", "tulis"], shows: "laut kertas senja, bumbu dapur favoritmu apa, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [S.biasa - 0.05, E.biasa],
  [S.tebak - 0.05, E.tebak],
  [S.reveal - 0.05, E.reveal],
  [at("pulang", "Victoria") - 0.05, at("pulang", "Spanyol")],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Ongkos"), name: "impact" as const },
  { at: S.mahal, name: "whoosh" as const },
  { at: at("tiba", "memborong"), name: "pop" as const },
  { at: at("reveal", "langsung"), name: "hit" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Pill x={W / 2} y={190} from={0.2} to={S.kapal} size={TXT} bg={C.toska}>Pelayaran legendaris</Pill>
    <Headline x={W / 2} y={340} from={0.05} to={S.kapal} size={96} color={C.kunyit}>Bukan emas!</Headline>
    <Stamp x={W / 2} y={1200} from={at("hook", "Maluku")} to={S.kapal} color={C.koral} size={72}>Pulau penghasil</Stamp>

    <Icon kind="map" x={W / 2} y={820} from={2.4} to={4.1} size={170} />
    <Icon kind="wave" x={W / 2} y={820} from={4.2} to={S.kapal} size={170} />

    {/* KAPAL */}
    <Icon kind="compass" x={W / 2} y={820} from={9.1} to={B[2]} size={170} />
    <Pill x={W / 2} y={190} from={S.kapal + 0.1} to={B[2]} size={TXT} bg={C.krim}>Armada Magellan</Pill>
    <Headline x={W / 2} y={360} from={at("kapal", "Lima")} to={B[2]} size={150} color={C.kunyit}>ARMADA</Headline>
    <Stamp x={W / 2} y={1230} from={at("kapal", "seribu")} to={B[2]} color={C.kunyit} size={80}>1519</Stamp>

    {/* BIASA + MAHAL */}
        <Headline x={W / 2} y={360} from={at("biasa", "cengkih")} to={S.mahal} size={72} color={C.kunyit}>Cengkih: bumbu dapur</Headline>
    <Stamp x={W / 2} y={1230} from={at("biasa", "kretek")} to={S.mahal} color={C.krim} size={64}>Campuran kretek</Stamp>
    <Headline x={W / 2} y={360} from={at("mahal", "mahal")} to={B[3]} size={100} color={C.koral}>SUPER LANGKA</Headline>
    <Stamp x={W / 2} y={1230} from={at("mahal", "Maluku")} to={B[3]} color={C.kunyit} size={64}>Barang rebutan</Stamp>

    <Icon kind="star" x={W / 2} y={820} from={13.3} to={S.mahal - 0.2} size={170} />

    {/* TIBA */}
    <Icon kind="ship" x={W / 2} y={820} from={23.6} to={B[4]} size={170} />
    <Pill x={W / 2} y={190} from={S.tiba + 0.1} to={B[4]} size={TXT} bg={C.toska}>Akhirnya sampai</Pill>
    <Headline x={W / 2} y={360} from={at("tiba", "Tidore")} to={B[4]} size={96} color={C.kunyit}>MALUKU UTARA</Headline>
    <Stamp x={W / 2} y={1230} from={at("tiba", "memborong")} to={B[4]} color={C.koral} size={72}>Muatan sesak!</Stamp>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal - 0.05} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={470} from={at("tebak", "Coba")} to={S.reveal - 0.05} size={140} color={C.kunyit}>BAYAR APA?</Headline>
    <Stamp x={W / 2} y={1230} from={at("tebak", "cukup")} to={S.reveal - 0.05} color={C.kunyit} size={72}>Ayo jawab!</Stamp>

    {/* REVEAL */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[6]} size={TXT} bg={C.toska}>Muatan cengkih Victoria</Pill>
    <Headline x={W / 2} y={400} from={at("reveal", "Ongkos")} to={B[6]} size={110} color={C.kunyit}>ONGKOS SEMUA</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "langsung")} to={B[6]} color={C.kunyit} size={80}>LUNAS!</Stamp>

    {/* PULANG */}
    <Pill x={W / 2} y={190} from={S.pulang + 0.1} to={B[7]} size={TXT} bg={C.krim}>Pulang ke Spanyol</Pill>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={100}>Bumbu favoritmu?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Cengkih</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Lada</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep047: React.FC = () => {
  const icons = [2.4, 4.2, 9.1, 13.3, 23.6, S.kapal + 0.1, at("kapal", "Lima"), at("biasa", "cengkih"), at("mahal", "mahal"), S.tiba + 0.1, at("tiba", "Tidore"), at("tebak", "Coba"), at("reveal", "Ongkos"), S.pulang + 0.1, S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "langsung")];
  const zooms = B.slice(0, 8);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep047.wav" voiceLufs={-16.5} words={captions} track={EP047_TRACK} seconds={EP047_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP047_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

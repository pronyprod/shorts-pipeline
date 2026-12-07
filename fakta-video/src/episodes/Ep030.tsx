// Episode 30 (history, D12): Kebun Raya Bogor lebih tua dari kebun raya Singapura. REDO in the scene-library format
// (owner 6 Dec 2026: same script, new picture; rule 4b: every scene shows what its line says). Captions v2 + SfxLayer2 + v2 mix.
// Scenes: map (Bogor + Singapura) > paper garden (avenue of old trees) > paper greenhouse (botanist) > numbers (area as
// football fields) > timeline (1817, 1859) > numbers (42 dots = 42 years) > timeline (1817, 1822) > paper garden (question).
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { MapZoomScene, NumbersScene, PaperScene, TimelineScene } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep030-captions.json";
import timing from "./ep030-timing.json";
import { KEYS, type SegmentId } from "./ep030-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.3;
export const EP030_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP030_TRACK = pickTrack(30, EP030_SECONDS);

const TXT = 54;
const QEND = EP030_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.bogor - 0.04, at("bogor", "oleh") - 0.1, S.size, S.sing, S.tebak, S.twist - 0.3, S.question - 0.3, QEND];
const BOGOR: [number, number] = [106.8, -6.6];
const SINGAPURA: [number, number] = [103.82, 1.35];

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={[105.3, -2.6]} startKm={22000} endKm={2300} zoomShare={0.75}
      pins={[{ at: BOGOR, text: "Jawa Barat", from: 1.5, dy: 95 }, { at: SINGAPURA, text: "Negara-kota", from: 3.2, dy: -95 }]} />
    <PaperScene from={B[1]} to={B[2]} kind="garden" light={["dawn", "day"]} move="push" enter="rise" />
    <PaperScene from={B[2]} to={B[3]} kind="greenhouse" light={["day", "day"]} move="panL" enter="slide" />
    <NumbersScene from={B[3]} to={B[4]} grid={{ total: 120, mark: 120, at: at("size", "lebih") - 1.2, y0: 430, gap: 66, r: 26, step: 0.03 }} enter="iris" />
    <TimelineScene from={B[4]} to={B[5]} enter="wipe" events={[{ year: 1817, text: "Bogor", at: B[4] + 0.2 }, { year: 1859, text: "Singapura", at: at("sing", "seribu") }]} />
    <NumbersScene from={B[5]} to={B[6]} grid={{ total: 42, mark: 42, at: at("reveal", "Empat"), step: 0.05, color: C.toska }} enter="zoom" />
    <TimelineScene from={B[6]} to={B[7]} enter="slide" move="panR" events={[{ year: 1817, text: "Bogor", at: B[6] + 0.3 }, { year: 1822, text: "Raffles", at: at("twist", "seribu") }]} color={C.toska} />
    <PaperScene from={B[7]} to={B[8]} kind="garden" light={["day", "dusk"]} move="pull" enter="iris" />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook", "kok"], shows: "peta zoom dari angkasa ke pulau Jawa dan Singapura, dua pin: Bogor di Jawa Barat dan negara-kota Singapura" },
  { line: "bogor", shows: "kebun raya Bogor gambar kertas: jalan setapak di antara pohon-pohon tua raksasa dan bunga, angka tahun didirikan" },
  { line: "bogor", shows: "rumah kaca penuh tanaman dalam pot, ahli tumbuhan memegang tanaman dan kaca pembesar" },
  { line: "size", shows: "seratus dua puluh titik, satu titik satu lapangan bola, menyala satu per satu: luas kebun dalam hektare" },
  { line: "sing", shows: "garis waktu bergerak dari tahun 1817 Bogor ke tahun 1859 Singapura, kebun raya Singapura baru berdiri" },
  { line: ["tebak", "reveal"], shows: "empat puluh dua titik menyala satu per satu, tebak selisih tahun: 1859 dikurangi 1817" },
  { line: ["tapi", "twist"], shows: "garis waktu 1817 ke 1822: kebun percobaan pertama Singapura, tunggu dulu, selisih lima tahun saja" },
  { line: ["question", "tulis"], shows: "kebun raya Bogor lagi, jalan setapak di antara pohon tua saat senja, pilihan Sudah atau Belum dan ajakan tulis komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal" || s.id === "twist").map((s) => [s.start, s.end] as [number, number]);
// the year is a label here: hide the caption page that would show the same number at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [[at("bogor", "didirikan") - 0.05, at("bogor", "oleh") - 0.1], [at("sing", "tahun") - 0.05, S.tebak - 0.05], [at("twist", "tahun") - 0.05, at("twist", "pun") - 0.05]]);
const SFX_EXTRA = [
  { at: at("reveal", "Empat"), name: "impact" as const },
  { at: at("kok", "Kok"), name: "pop" as const },
];

export const Overlays: React.FC = () => (
  <>
    {/* HOOK + KOK: map of Java and Singapore */}
    <Headline x={W / 2} y={230} from={0.05} to={B[1]} size={96} color={C.kunyit}>Bogor vs Singapura</Headline>
    <Pill x={W / 2} y={400} from={at("hook", "lebih")} to={B[1]} size={TXT} bg={C.toska}>Siapa lebih dulu?</Pill>
    <Stamp x={W / 2} y={880} from={at("kok", "Kok")} to={B[1]} color={C.koral} size={72}>?!</Stamp>

    {/* BOGOR: avenue of old trees, then the greenhouse */}
    <Pill x={W / 2} y={170} from={S.bogor} to={B[2]} size={TXT}>Tahun berdirinya</Pill>
    <Headline x={W / 2} y={330} from={at("bogor", "tahun")} to={B[2]} size={190} color={C.kunyit}>1817</Headline>
    <Pill x={W / 2} y={170} from={B[2]} to={B[3]} size={TXT} bg={C.toska}>Pendiri pertama</Pill>
    <Stamp x={W / 2} y={1170} from={at("bogor", "Reinwardt")} to={B[3]} color={C.koral} size={64}>Caspar Reinwardt</Stamp>

    {/* SIZE: dots = football fields */}
    <Pill x={W / 2} y={170} from={S.size} to={B[4]} size={TXT}>Luas kebun</Pill>
    <Pill x={W / 2} y={310} from={at("size", "lebih")} to={B[4]} size={TXT} bg={C.kunyit}>1 titik = 1 lapangan</Pill>
    <Stamp x={W / 2} y={1230} from={at("size", "seratus")} to={B[4]} color={C.koral} size={72}>Luas banget!</Stamp>

    {/* SING: timeline 1817 -> 1859 */}
    <Pill x={W / 2} y={170} from={S.sing} to={B[5]} size={TXT} bg={C.toska}>Negeri tetangga</Pill>
    <Stamp x={W / 2} y={1230} from={at("sing", "tempatnya")} to={B[5]} color={C.koral} size={60}>Baru belakangan</Stamp>

    {/* TEBAK + REVEAL: 42 dots */}
    <Pill x={W / 2} y={170} from={at("tebak", "Coba")} to={B[6]} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={330} from={at("tebak", "Coba")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1230} from={at("tebak", "selisihnya")} to={S.reveal} size={TXT} bg={C.koral} fg={C.putih}>1859 − 1817 = ?</Pill>
    <Pill x={W / 2} y={330} from={S.reveal} to={B[6]} size={TXT}>1859 − 1817</Pill>
    <Stamp x={W / 2} y={1230} from={at("reveal", "tahun!")} to={B[6]} color={C.koral} size={72}>Bogor menang</Stamp>

    {/* TAPI + TWIST: timeline 1817 -> 1822 */}
    <Stamp x={W / 2} y={200} from={S.tapi} to={at("twist", "kebun")} color={C.koral} size={72}>Eits, tunggu dulu!</Stamp>
    <Pill x={W / 2} y={170} from={at("twist", "kebun")} to={B[7]} size={TXT} bg={C.toska}>Kebun uji coba</Pill>
    <Pill x={W / 2} y={1230} from={at("twist", "seribu")} to={B[7]} size={TXT} bg={C.kunyit}>1822 − 1817</Pill>

    <Stamp x={W / 2} y={1130} from={at("twist", "masih")} to={B[7]} color={C.koral} size={60}>Bogor juara</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={96}>Sudah pernah?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sudah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep030: React.FC = () => {
  const icons = [at("hook", "lebih"), at("bogor", "Reinwardt"), at("size", "lebih"), at("sing", "seribu"), at("twist", "kebun"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Empat"), at("kok", "Kok")];
  const zooms = B.slice(0, 8);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep030.wav" voiceLufs={-16.4} words={captions} track={EP030_TRACK} seconds={EP030_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP030_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

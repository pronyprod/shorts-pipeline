// Episode 31 (Kenapa/flag, V21): bendera Polandia = Merah Putih kita dibalik. Scene-library format.
// Scenes: map (Jakarta + Warsawa) > before/after flags (ours, then Poland's flipped) > timeline (1919, 1945) >
// numbers (26 dots) > before/after flag ratios (2:3 vs 5:8) > flag wall (question).
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { BeforeAfterScene, MapZoomScene, NumbersScene, Shot, TimelineScene, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep031-captions.json";
import timing from "./ep031-timing.json";
import { KEYS, type SegmentId } from "./ep031-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.3;
export const EP031_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP031_TRACK = pickTrack(31, EP031_SECONDS);

const TXT = 54;
const QEND = EP031_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.ina - 0.04, S.sing - 0.3, S.tebak - 0.3, S.rasio - 0.3, S.question - 0.3, QEND];
const JAKARTA: [number, number] = [106.85, -6.2];
const WARSAWA: [number, number] = [21.01, 52.23];

// our own flag drawings, true ratio (width : height)
const FlagBox: React.FC<{ w: number; h: number; top: string; bottom: string; sway?: number }> = ({ w, h, top, bottom, sway = 0 }) => {
  const { t } = useShot();
  return (
    <div style={{ position: "absolute", left: (W - w) / 2, top: 830 - h / 2, width: w, height: h, borderRadius: 10, overflow: "hidden", border: `8px solid ${C.tinta}`, boxShadow: "0 18px 0 rgba(27,16,40,0.85), 0 30px 60px rgba(0,0,0,0.45)", transform: `rotate(${Math.sin(t * 1.3) * sway}deg)` }}>
      <div style={{ height: "50%", background: top }} />
      <div style={{ height: "50%", background: bottom }} />
    </div>
  );
};
const RED = "#E2141F";
const IDN = (sway = 1.2) => <FlagBox w={840} h={560} top={RED} bottom="#FFFFFF" sway={sway} />; // 2:3 as drawn on screen: 3:2 wide
const POL = (sway = 1.2) => <FlagBox w={840} h={525} top="#FFFFFF" bottom="#DC143C" sway={sway} />;

const FlagWallInner: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const codes = ["id", "pl", "fr", "nl", "de", "ru"];
  return (
    <>
      {codes.map((c, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const k = Math.min(1, Math.max(0, (t - from - 0.15 - i * 0.12) / 0.35));
        return (
          <Img key={c} src={staticFile(`flags/${c}.svg`)} style={{ position: "absolute", left: 130 + col * 420, top: 400 + row * 270 + Math.sin(t * 1.6 + i) * 8, width: 360, height: 250, objectFit: "cover", borderRadius: 14, border: `6px solid ${C.tinta}`, boxShadow: "0 12px 0 rgba(27,16,40,0.85)", opacity: k, transform: `scale(${0.6 + 0.4 * k}) rotate(${(i % 2 ? 1 : -1) * 2}deg)` }} />
        );
      })}
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={[64, 28]} startKm={22000} endKm={15500} zoomShare={0.75}
      pins={[{ at: JAKARTA, text: "Jakarta", from: 1.6, dy: -95 }, { at: WARSAWA, text: "Warsawa", from: 2.4, dy: 95 }]} />
    <BeforeAfterScene from={B[1]} to={B[2]} at={S.pol} before={IDN()} after={POL()} beforeText="Indonesia" afterText="Dibalik" enter="rise" move="push" />
    <TimelineScene from={B[2]} to={B[3]} enter="wipe" events={[{ year: 1919, text: "Putih-merah", at: B[2] + 0.2 }, { year: 1945, text: "Merah-putih", at: at("kita", "seribu") }]} />
    <NumbersScene from={B[3]} to={B[4]} grid={{ total: 26, mark: 26, at: at("reveal", "Dua"), y0: 640, gap: 100, r: 36, step: 0.06, color: C.toska }} enter="zoom" />
    <BeforeAfterScene from={B[4]} to={B[5]} at={at("rasio", "lawan")} before={IDN(0.6)} after={POL(0.6)} beforeText="Indonesia" afterText="Lebih panjang" enter="slide" move="pull" />
    <Shot from={B[5]} to={B[6]} look="title" enter="iris" move="pull" bg="linear-gradient(180deg, #1A1033 0%, #0B0A16 100%)">
      <FlagWallInner from={B[5]} />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook", "kok"], shows: "peta zoom dari angkasa, dua pin: Jakarta di Indonesia dan Warsawa di Polandia, dua bendera yang mirip" },
  { line: ["ina", "pol"], shows: "bendera kita merah di atas putih di bawah, lalu garis bercahaya menyapu jadi bendera Polandia putih di atas merah di bawah, dibalik" },
  { line: ["sing", "kita"], shows: "garis waktu dari tahun 1919 bendera Polandia ke tahun 1945 Merah Putih kita dikibarkan" },
  { line: ["tebak", "reveal"], shows: "dua puluh enam titik menyala satu per satu, tebak berapa tahun bedanya: Polandia lebih dulu" },
  { line: "rasio", shows: "bendera kita dua banding tiga lalu garis menyapu jadi bendera Polandia lima banding delapan, ukurannya beda, lebih panjang" },
  { line: ["question", "tulis"], shows: "dinding bendera negara: Indonesia, Polandia, Prancis, Belanda, Jerman, Rusia, ajakan tulis di komentar bendera negara mana yang kamu hafal" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// years and the gap are labels here: hide the caption pages that would show the same number at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("sing", "tahun") - 0.05, E.sing],
  [at("kita", "tahun") - 0.05, E.kita],
  [at("reveal", "Dua") - 0.05, at("reveal", "Polandia") - 0.05],
]);
const SFX_EXTRA = [
  { at: at("reveal", "Dua"), name: "impact" as const },
  { at: at("kok", "Kok"), name: "pop" as const },
  { at: S.pol, name: "whoosh" as const },
];

export const Overlays: React.FC = () => (
  <>
    {/* HOOK + KOK: map */}
    <Headline x={W / 2} y={230} from={0.05} to={B[1]} size={92} color={C.kunyit}>Bendera kembar?</Headline>
    <Pill x={W / 2} y={400} from={at("hook", "itu")} to={B[1]} size={TXT} bg={C.toska}>Dua negara jauh</Pill>
    <Stamp x={W / 2} y={1180} from={at("kok", "Kok")} to={B[1]} color={C.koral} size={72}>?!</Stamp>

    {/* INA + POL: flags */}
    <Pill x={W / 2} y={330} from={S.ina + 0.1} to={S.pol} size={TXT}>Lihat baik-baik</Pill>
    <Stamp x={W / 2} y={1230} from={S.ina + 1.7} to={S.pol} color={C.kunyit} size={64}>Ingat ini</Stamp>
    <Pill x={W / 2} y={330} from={S.pol + 0.3} to={at("pol", "putih") + 0.2} size={TXT} bg={C.toska}>Eropa Tengah</Pill>
    <Stamp x={W / 2} y={1230} from={S.pol + 1.6} to={S.pol + 3.4} color={C.koral} size={72}>Terbalik!</Stamp>
    <Pill x={W / 2} y={330} from={S.pol + 3.0} to={B[2]} size={TXT} bg={C.kunyit}>Mirip banget</Pill>

    {/* SING + KITA: timeline */}
    <Pill x={W / 2} y={170} from={S.sing} to={S.sing + 1.9} size={TXT} bg={C.toska}>Bendera mereka</Pill>
    <Stamp x={W / 2} y={1230} from={S.sing + 1.9} to={S.sing + 3.4} color={C.koral} size={64}>Resmi lebih dulu</Stamp>
    <Pill x={W / 2} y={170} from={S.sing + 3.4} to={S.kita - 0.2} size={TXT} bg={C.toska}>Disahkan parlemen</Pill>
    <Pill x={W / 2} y={170} from={S.kita} to={S.kita + 2} size={TXT} bg={C.kunyit}>Bendera kita</Pill>
    <Stamp x={W / 2} y={1230} from={at("kita", "baru")} to={B[3]} color={C.koral} size={64}>Kita menyusul</Stamp>

    {/* TEBAK + REVEAL: 26 dots */}
    <Pill x={W / 2} y={170} from={at("tebak", "Coba")} to={B[4]} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={330} from={at("tebak", "Coba")} to={S.reveal} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1230} from={at("tebak", "bedanya")} to={S.reveal} size={TXT} bg={C.koral} fg={C.putih}>1945 − 1919 = ?</Pill>
    <Pill x={W / 2} y={330} from={S.reveal} to={B[4]} size={TXT}>1945 − 1919</Pill>
    <Stamp x={W / 2} y={1230} from={at("reveal", "lebih")} to={B[4]} color={C.koral} size={72}>Polandia menang</Stamp>

    {/* RASIO */}
    <Pill x={W / 2} y={330} from={S.rasio} to={B[5]} size={TXT}>Bentuknya juga beda</Pill>
    <Stamp x={W / 2} y={1230} from={at("rasio", "lawan") + 0.3} to={B[5]} color={C.koral} size={64}>Mereka lebih panjang</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={92}>Kamu jago?</Headline>
    <Pill x={W / 2} y={1235} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep031: React.FC = () => {
  const icons = [at("hook", "itu"), S.pol + 0.3, S.kita, at("tebak", "Coba"), S.rasio, S.question + 0.15];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Dua"), at("kok", "Kok")];
  const zooms = B.slice(0, 6);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep031.wav" voiceLufs={-16.4} words={captions} track={EP031_TRACK} seconds={EP031_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP031_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

// Episode 37 (mitos, bank M4): legenda seribu candi Roro Jonggrang vs Candi Sewu yang aslinya 249 bangunan.
// Scenes: map zoom to Prambanan > paper candi at dusk/night (legend, 999 built) > paper village night to dawn (rice pounding, fire) >
// Candi Sewu ground plan drawn by us (sewu, tebak) > bars 1.000 vs 249 (reveal) > paper temple at dawn (Durga, question).
// All pictures drawn by us (Blue Marble map, paper cut-outs). The legend is always told as "konon".
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { Grade, Icon, Layer, MapZoomScene, PaperScene, Shot, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, FONT, W } from "../theme";
import captionsJson from "./ep037-captions.json";
import timing from "./ep037-timing.json";
import { KEYS, type SegmentId } from "./ep037-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP037_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP037_TRACK = pickTrack(37, EP037_SECONDS);

const TXT = 54;
const QEND = EP037_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.legenda - 0.3, S.tipu - 0.3, S.sewu - 0.3, S.reveal - 0.3, S.durga - 0.3, QEND];

const PRAMBANAN: [number, number] = [110.4915, -7.752];

// quality gate: a light and dark pattern (overlay blend) lifts the contrast of the dim satellite map
const Pop: React.FC<{ a?: number }> = ({ a = 1 }) => <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, #FFFFFF 0%, #8A8A8A 45%, #000000 100%)", mixBlendMode: "overlay", opacity: a }} />;

// scene 4 (sewu + tebak): the real ground plan of Candi Sewu drawn by us: 1 main temple, 8 "apit" and 240 "perwara"
// in four square rings (28 + 44 + 80 + 88), appearing from the centre outwards
const RINGS = [{ n: 28, h: 150 }, { n: 44, h: 220 }, { n: 80, h: 295 }, { n: 88, h: 365 }];
const ringPoint = (h: number, n: number, i: number): [number, number] => {
  const per = 8 * h; // perimeter of a square with half-size h
  const d = ((i + 0.5) / n) * per;
  const side = Math.floor(d / (2 * h));
  const u = d - side * 2 * h - h;
  return [[u, -h], [h, u], [-u, h], [-h, -u]][side] as [number, number];
};
const SitePlan: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const cx = 540;
  const cy = 850;
  let idx = 0;
  const pulse = ramp(t, at("tebak", "Coba"), at("tebak", "Coba") + 0.4) * (0.5 + 0.5 * Math.sin(t * 5));
  const dots: React.ReactNode[] = [];
  RINGS.forEach((rg, ri) => {
    for (let i = 0; i < rg.n; i++) {
      const [x, y] = ringPoint(rg.h, rg.n, i);
      const k = ramp(t, from + 0.5 + idx * 0.022, from + 0.8 + idx * 0.022);
      idx++;
      dots.push(<circle key={`${ri}-${i}`} cx={cx + x} cy={cy + y} r={(11 + 3 * pulse) * k} fill={C.kunyit} stroke={C.tinta} strokeWidth={3} />);
    }
  });
  const apit = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    return [Math.cos(a) * 95, Math.sin(a) * 95] as [number, number];
  });
  const main = ramp(t, from + 0.1, from + 0.6);
  return (
    <>
      <Layer depth={0.5}>
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 150 * i + ((t * 24) % 150), height: 2, background: "rgba(255,244,224,0.07)" }} />)}
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={cx - 400} y={cy - 400} width={800} height={800} rx={30} fill="rgba(255,244,224,0.06)" stroke="rgba(255,244,224,0.35)" strokeWidth={4} strokeDasharray="18 14" />
        {dots}
        {apit.map(([x, y], i) => <rect key={i} x={cx + x - 17} y={cy + y - 17} width={34} height={34} rx={6} fill={C.toska} stroke={C.tinta} strokeWidth={4} opacity={ramp(t, from + 0.4 + i * 0.1, from + 0.8 + i * 0.1)} />)}
        <rect x={cx - 42 * main} y={cy - 42 * main} width={84 * main} height={84 * main} rx={10} fill={C.koral} stroke={C.tinta} strokeWidth={6} style={{ filter: `drop-shadow(0 0 ${10 + 6 * Math.sin(t * 4)}px ${C.koral})` }} />
      </svg>
    </>
  );
};

// scene 5 (reveal): two bars to scale, 1.000 (legend) vs 249 (real plan) and a row of dots for the 249 temples
const Bars: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const k1 = 0.3 + 0.7 * ramp(t, from - 0.2, from + 0.9);
  const k2 = ramp(t, at("reveal", "Dua"), at("reveal", "sembilan") + 0.2);
  const full = 860;
  return (
    <>
      <Layer depth={0.5}>
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 150 * i + ((t * 24) % 150), height: 2, background: "rgba(255,244,224,0.07)" }} />)}
      </Layer>
      <div style={{ position: "absolute", left: 110, top: 600 }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 54, color: C.krim, textTransform: "uppercase", marginBottom: 10 }}>Kata legenda</div>
        <div style={{ width: full * k1, height: 100, background: C.koral, border: `6px solid ${C.tinta}`, borderRadius: 16, boxSizing: "border-box", boxShadow: "0 8px 20px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 16 }}>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 60, color: C.putih, whiteSpace: "nowrap" }}>{k1 > 0.7 ? "1.000" : ""}</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 110, top: 900 }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 54, color: C.krim, textTransform: "uppercase", marginBottom: 10, opacity: Math.min(1, k2 * 3) }}>Denah asli</div>
        <div style={{ width: Math.max(2, full * 0.249 * k2), height: 100, background: C.kunyit, border: `6px solid ${C.tinta}`, borderRadius: 16, boxSizing: "border-box", boxShadow: "0 8px 20px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 60, color: C.tinta, whiteSpace: "nowrap" }}>{k2 > 0.7 ? "249" : ""}</span>
        </div>
      </div>
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={PRAMBANAN} startKm={22000} endKm={900} zoomShare={0.85} pins={[{ at: PRAMBANAN, text: "Prambanan", from: at("hook", "seribu"), dy: -110 }]} />
    <PaperScene from={B[1]} to={B[2]} kind="candi" light={["dusk", "night"]} enter="wipe" move="push" />
    <PaperScene from={B[2]} to={B[3]} kind="village" light={["night", "dusk"]} enter="slide" move="drift" />
    <Shot from={B[3]} to={B[4]} look="relief" enter="iris" move="push" amount={0.4} bg="linear-gradient(180deg, #3A2A55 0%, #14102A 100%)">
      <SitePlan from={B[3]} />
      <Pop a={0.5} />
      <Grade tint="rgba(255,176,0,0.10)" />
    </Shot>
    <Shot from={B[4]} to={B[5]} look="numbers" enter="slide" move="push" bg="linear-gradient(180deg, #2B4A6E 0%, #1A1E3E 100%)">
      <Bars from={B[4]} />
      <Pop a={0.4} />
      <Grade />
    </Shot>
    <PaperScene from={B[5]} to={B[6]} kind="temple" light={["dusk", "day"]} enter="rise" move="pull" />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "peta zoom dari angkasa ke Prambanan di Jawa, pin Prambanan, seribu candi satu malam" },
  { line: ["legenda", "bangun"], shows: "candi kertas saat senja menjadi malam, menara candi bermunculan, Roro Jonggrang dan sembilan ratus sembilan puluh sembilan candi" },
  { line: ["tipu"], shows: "desa kertas malam hari menjelang fajar, perempuan menumbuk padi, jerami dibakar, ayam berkokok" },
  { line: ["sewu", "tebak"], shows: "denah Candi Sewu dekat Prambanan: titik candi bermunculan satu per satu, namanya berarti seribu, tanda tanya tebak berapa candi" },
  { line: ["reveal", "kecil"], shows: "dua batang bar: seribu menurut legenda dan dua ratus empat puluh sembilan menurut denah asli, seperempat dari seribu" },
  { line: ["durga", "question", "tulis"], shows: "candi Prambanan kertas saat fajar, patung Durga jadi batu, ajakan tulis di komentar pernah ke Prambanan" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// numbers are labels here: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [S.reveal - 0.05, E.reveal],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Dua"), name: "impact" as const },
  { at: at("tipu", "ayam"), name: "pop" as const },
  { at: at("bangun", "sembilan"), name: "whoosh" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Headline x={W / 2} y={230} from={0.05} to={S.legenda} size={110} color={C.kunyit}>Mukjizat Semalam?!</Headline>
    <Stamp x={W / 2} y={1180} from={at("hook", "satu")} to={B[1]} color={C.koral} size={72}>Dalam semalam!</Stamp>

    {/* LEGENDA + BANGUN */}
    <Pill x={W / 2} y={190} from={S.legenda + 0.1} to={S.bangun} size={TXT} bg={C.krim}>Legenda Jawa</Pill>
    <Headline x={W / 2} y={340} from={at("legenda", "seribu")} to={S.bangun} size={104} color={C.kunyit}>Minta 1000</Headline>
    <Pill x={W / 2} y={190} from={S.bangun + 0.1} to={B[2]} size={TXT} bg={C.toska}>Konon dibantu gaib</Pill>
    <Headline x={W / 2} y={340} from={at("bangun", "sembilan")} to={B[2]} size={130} color={C.koral}>999 jadi!</Headline>

    {/* TIPU */}
    <Pill x={W / 2} y={190} from={S.tipu + 0.1} to={B[3]} size={TXT} bg={C.kunyit}>Trik sang putri</Pill>
    <Stamp x={W / 2} y={1200} from={at("tipu", "ayam")} to={B[3]} color={C.koral} size={72}>Kukuruyuk!</Stamp>

    {/* SEWU + TEBAK */}
    <Pill x={W / 2} y={190} from={S.sewu + 0.1} to={S.tebak} size={TXT} bg={C.toska}>Sewu = seribu</Pill>
    <Pill x={W / 2} y={190} from={S.tebak} to={B[4]} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={B[4]} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1230} from={at("tebak", "berapa")} to={B[4]} color={C.kunyit} size={72}>Ayo jawab!</Stamp>

    {/* REVEAL + KECIL */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[5]} size={TXT} bg={C.toska}>Candi Sewu asli</Pill>
    <Stamp x={W / 2} y={1230} from={at("reveal", "Dua")} to={S.kecil} color={C.kunyit} size={80}>WOW!</Stamp>
    <Stamp x={W / 2} y={1230} from={at("kecil", "seperempat")} to={B[5]} color={C.koral} size={64}>Cuma 25%</Stamp>


    {/* extra visual beats: a new idea every 2-3 s */}
    <Icon kind="people" x={W / 2} y={1200} from={at("legenda", "putri")} to={at("legenda", "sebelum")} size={130} />
    <Icon kind="clock" x={W / 2} y={1200} from={at("legenda", "sebelum")} to={B[1] + 1.0} size={130} />
    <Icon kind="star" x={W / 2} y={1200} from={at("bangun", "membangun")} to={at("bangun", "sembilan") + 0.1} size={130} />
    <Pill x={W / 2} y={500} from={at("bangun", "Bandung")} to={at("bangun", "membangun")} size={TXT} bg={C.krim}>Sang pangeran</Pill>
    <Icon kind="people" x={W / 2} y={1200} from={at("tipu", "perempuan")} to={at("tipu", "membakar")} size={130} />
    <Pill x={W / 2} y={500} from={at("tipu", "membakar")} to={at("tipu", "ayam")} size={TXT} bg={C.kunyit}>Pura-pura pagi</Pill>
    <Icon kind="sun" x={W / 2} y={1200} from={at("tipu", "supaya")} to={at("tipu", "ayam")} size={130} />
    <Pill x={W / 2} y={500} from={at("sewu", "dekat")} to={at("sewu", "yang")} size={TXT} bg={C.krim}>800 meter dari sana</Pill>
    <Icon kind="museum" x={W / 2} y={1200} from={at("sewu", "namanya")} to={S.tebak} size={130} />
    <Pill x={W / 2} y={500} from={at("reveal", "sembilan")} to={B[5]} size={TXT} bg={C.krim}>Induk + pendamping</Pill>
    <Icon kind="star" x={W / 2} y={1200} from={at("durga", "wujud")} to={at("durga", "batu")} size={130} />

    {/* DURGA + QUESTION */}
    <Pill x={W / 2} y={190} from={S.durga + 0.1} to={S.question} size={TXT} bg={C.krim}>Siapa dia?</Pill>
    <Stamp x={W / 2} y={1200} from={at("durga", "batu")} to={S.question} color={C.koral} size={64}>Dikutuk!</Stamp>
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={92}>Pernah ke Prambanan?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sudah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep037: React.FC = () => {
  const icons = [at("hook", "satu"), S.legenda + 0.1, at("bangun", "sembilan"), S.tipu + 0.1, at("tipu", "ayam"), at("sewu", "Candi"), at("tebak", "Coba"), at("reveal", "Dua"), at("kecil", "seperempat"), at("durga", "batu"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Dua"), at("tipu", "ayam")];
  const zooms = B.slice(0, 6);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep037.wav" voiceLufs={-16.1} words={captions} track={EP037_TRACK} seconds={EP037_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP037_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

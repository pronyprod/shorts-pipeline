// Episode 41 (vs dunia, bank D2): Sumatra lebih luas dari Swedia, tapi penduduknya lebih dari lima kali lipat.
// Scenes: map zoom to Sumatra > Sweden as a face (nama) > Sweden laid over Sumatra at the same scale (luas, swedia) >
// people dots 58 vs 10 (tebak, reveal, kali) > route Aceh to Lampung (today) > paper village at dusk (question).
// All pictures drawn by us (Blue Marble map, Natural Earth outlines, paper cut-outs).
import type { Caption } from "@remotion/captions";
import type { Feature, Geometry } from "geojson";
import { geoAzimuthalEqualArea, geoCentroid, geoPath } from "d3-geo";
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { Geo, MapView, type Camera } from "../components/MapView";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { FaceScene, Grade, Layer, MapZoomScene, PaperScene, RouteScene, Shot, lerp, ramp, shapeOf, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, FONT, W } from "../theme";
import indonesiaJson from "../data/indonesia.json";
import captionsJson from "./ep041-captions.json";
import timing from "./ep041-timing.json";
import { KEYS, type SegmentId } from "./ep041-script";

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
const B = [0, S.nama - 0.3, S.luas - 0.3, S.tebak - 0.3, S.today - 0.3, S.question - 0.3, QEND];

// ---------------------------------------------------------------- outlines (Natural Earth)
// Sumatra with its nearby islands (Nias, Mentawai, Riau islands, Bangka, Belitung): the way the 482.000 km² figure counts it
const IDN = indonesiaJson as unknown as Feature<Geometry>;
const SUM: Feature<Geometry> = (() => {
  const g = IDN.geometry as { coordinates: number[][][][] };
  const keep = g.coordinates.filter((p) => {
    const c = geoCentroid({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: p } } as Feature<Geometry>);
    return c[0] > 94 && c[0] < 108.5 && c[1] > -6.5 && c[1] < 6.5 && !(c[0] > 104.5 && c[1] < -5.5) && !(c[0] > 106 && c[1] > 2.5);
  });
  return { type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: keep } as Geometry };
})();
const SUM_C = geoCentroid(SUM) as [number, number];
const SWE = shapeOf("SWE");
const SWE_C = geoCentroid(SWE);
// Sweden moved onto Sumatra at the SAME scale in kilometres (local flat km plane), turned 40 degrees so its long
// axis lies along Sumatra's; `shift` slides it in from the west
const sweAt = (shift: number): Feature<Geometry> => {
  const th = (40 * Math.PI) / 180;
  const kx0 = 111.32 * Math.cos((SWE_C[1] * Math.PI) / 180);
  const kx1 = 111.32 * Math.cos((SUM_C[1] * Math.PI) / 180);
  const mv = ([x, y]: number[]) => {
    const dx = (x - SWE_C[0]) * kx0;
    const dy = (y - SWE_C[1]) * 110.57;
    const rx = dx * Math.cos(th) - dy * Math.sin(th);
    const ry = dx * Math.sin(th) + dy * Math.cos(th);
    return [SUM_C[0] + rx / kx1 + shift, SUM_C[1] + ry / 110.57];
  };
  const g = SWE.geometry as { type: string; coordinates: number[][][][] | number[][][] };
  const polys = (g.type === "Polygon" ? [g.coordinates as number[][][]] : (g.coordinates as number[][][][]));
  return { type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: polys.map((p) => p.map((r) => r.map(mv))) } as Geometry };
};

const fit = (f: Feature<Geometry>, x0: number, y0: number, x1: number, y1: number) => {
  const c = geoCentroid(f);
  return geoPath(geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).fitExtent([[x0, y0], [x1, y1]], f))(f) ?? "";
};

// quality gate: a light and dark pattern (overlay blend) lifts the contrast of the dim satellite map
const Pop: React.FC<{ a?: number }> = ({ a = 1 }) => <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, #FFFFFF 0%, #8A8A8A 45%, #000000 100%)", mixBlendMode: "overlay", opacity: a }} />;

const MapInner: React.FC<{ cam: (t: number) => Camera; children?: React.ReactNode }> = ({ cam, children }) => {
  const { t } = useShot();
  return <MapView cam={cam(t)}>{children}</MapView>;
};

// scene 3: Sumatra glows, then Sweden slides in and lands on it (same scale)
const SumGlow: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const k = ramp(t, from, from + 0.6);
  return <Geo d={SUM} fill={`${C.toska}66`} stroke={C.toska} strokeWidth={6} opacity={k} style={{ filter: `drop-shadow(0 0 ${14 + 8 * Math.sin(t * 4)}px ${C.toska})` }} />;
};
const SweLayer: React.FC<{ slideFrom: number }> = ({ slideFrom }) => {
  const { t } = useShot();
  const k = ramp(t, slideFrom, slideFrom + 1.4);
  const d = useMemo(() => sweAt((1 - k) * -16), [k]);
  return k <= 0 ? null : <Geo d={d} fill={`${C.kunyit}77`} stroke={C.kunyit} strokeWidth={6} style={{ filter: `drop-shadow(0 0 12px ${C.kunyit})` }} />;
};

// scene 4: people dots, one little person = one million. Sweden 10, Sumatra 58 (6 columns, filled by the reveal)
const Person: React.FC<{ x: number; y: number; fill: string; a: number; s?: number }> = ({ x, y, fill, a, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.4 * a)})`} opacity={a}>
    <circle cx={0} cy={-15} r={10} fill={fill} stroke={C.tinta} strokeWidth={4} />
    <path d="M -15 20 L -15 2 Q 0 -6 15 2 L 15 20 Z" fill={fill} stroke={C.tinta} strokeWidth={4} strokeLinejoin="round" />
  </g>
);
const People: React.FC = () => {
  const { t } = useShot();
  const t0 = at("reveal", "Lima");
  const t1 = at("reveal", "orang") + 0.1;
  const fill = ramp(t, t0, t1);
  const n = Math.round(58 * fill);
  const group = ramp(t, at("kali", "lima") - 0.1, at("kali", "lima") + 0.6);
  const pulse = ramp(t, at("tebak", "Coba"), at("tebak", "Coba") + 0.4) * (0.5 + 0.5 * Math.sin(t * 5));
  const dSum = useMemo(() => fit(SUM, 40, 620, 700, 1130), []);
  const dSwe = useMemo(() => fit(SWE, 730, 620, 1010, 1120), []);
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < 58; i++) {
    const c = i % 8;
    const r = Math.floor(i / 8);
    const on = i < n;
    const stripe = Math.floor(i / 10);
    const col = on ? (group > 0.5 ? (stripe % 2 ? C.kunyit : C.toska) : C.toska) : "rgba(255,244,224,0.14)";
    const exists = i < 58;
    if (!exists) continue;
    nodes.push(<Person key={i} x={110 + c * 72} y={680 + r * 62} fill={col} a={on ? 1 : 0.55 + 0.25 * pulse} s={1.3 * (on ? 1 + 0.25 * Math.max(0, 1 - Math.abs(i / 58 - fill) * 14) : 1)} />);
  }
  const sw: React.ReactNode[] = [];
  for (let i = 0; i < 10; i++) sw.push(<Person key={i} x={790 + (i % 2) * 74} y={866 + Math.floor(i / 2) * 62} fill={C.koral} a={1} s={1.3} />);
  return (
    <>
      <Layer depth={0.5}>
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 150 * i + ((t * 24) % 150), height: 2, background: "rgba(255,244,224,0.07)" }} />)}
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={dSum} fill={`${C.toska}22`} stroke={C.toska} strokeWidth={5} strokeLinejoin="round" opacity={0.8} />
        <path d={dSwe} fill={`${C.koral}22`} stroke={C.koral} strokeWidth={5} strokeLinejoin="round" opacity={0.8} />
        <rect x={745} y={820} width={200} height={310} rx={22} fill="rgba(20,16,42,0.35)" stroke={C.koral} strokeWidth={4} strokeDasharray="14 10" opacity={0.5 + 0.5 * group} />
        {nodes}
        {sw}
        <text x={540} y={1140} textAnchor="middle" style={{ fontSize: 46, fontWeight: 800, fill: C.krim, stroke: C.tinta, strokeWidth: 5, paintOrder: "stroke", fontFamily: FONT }} opacity={0.9}>{" "}</text>
      </svg>
    </>
  );
};

const ACEH: [number, number] = [95.32, 5.55];
const ROUTE: [number, number][] = [ACEH, [98.67, 3.59], [100.35, -0.95], [104.75, -2.99], [105.26, -5.43]];

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={SUM_C} startKm={22000} endKm={2700} zoomShare={0.85} pins={[{ at: SUM_C, text: "Di sini!", from: at("hook", "Sumatra"), dy: -110 }]} />
    <FaceScene from={B[1]} to={B[2]} shape="SWE" color={C.kunyit} enter="iris" move="push" moods={[{ at: B[1] + 0.2, mood: "smug" }, { at: at("nama", "besar"), mood: "happy" }]} says={[{ at: at("nama", "Swedia"), text: "Hai!", to: at("nama", "besar") }]} />
    <Shot from={B[2]} to={S.swedia - 0.3} look="split" enter="wipe" move="drift" amount={0.5}>
      <MapInner cam={(t) => ({ lon: SUM_C[0] - 0.4 * ramp(t, B[2], B[3]), lat: SUM_C[1] + 0.3, widthKm: lerp(2700, 2200, ramp(t, B[2], B[3])) })}>
        <SumGlow from={0} />
      </MapInner>
      <Grade tint="rgba(61,219,217,0.10)" />
      <Pop a={0.45} />
    </Shot>
    <Shot from={S.swedia - 0.3} to={B[3]} look="beforeAfter" enter="iris" move="push" amount={0.6} bg="linear-gradient(180deg, #5A2A3E 0%, #1A1030 100%)">
      <MapInner cam={(t) => ({ lon: SUM_C[0] - 0.4 * ramp(t, B[2], B[3]), lat: SUM_C[1] + 0.3, widthKm: lerp(2700, 2200, ramp(t, B[2], B[3])) })}>
        <SumGlow from={0} />
        <SweLayer slideFrom={at("swedia", "Swedia")} />
      </MapInner>
      <Grade tint="rgba(255,120,80,0.35)" />
      <Pop a={0.6} />
    </Shot>
    <Shot from={B[3]} to={S.kali - 0.3} look="numbers" enter="iris" move="push" amount={0.4} bg="linear-gradient(180deg, #2B4A6E 0%, #1A1E3E 100%)">
      <People />
      <Pop a={0.4} />
      <Grade />
    </Shot>
    <Shot from={S.kali - 0.3} to={B[4]} look="split" enter="wipe" move="pull" amount={0.5} bg="linear-gradient(180deg, #6B2D4F 0%, #2A0F2E 100%)">
      <People />
      <Pop a={0.4} />
      <Grade tint="rgba(255,120,80,0.25)" />
    </Shot>
    <RouteScene from={B[4]} to={B[5]} path={ROUTE} draw={[S.today + 0.2, E.today - 0.3]} center={[100.6, -0.7]} widthKm={2300} vehicle="car" color={C.kunyit} enter="slide" move="push"
      stops={[{ at: ACEH, text: "Aceh", dy: -75 }, { at: [105.26, -5.43], text: "Lampung", dy: -135 }]} />
    <PaperScene from={B[5]} to={B[6]} kind="village" light={["day", "dusk"]} enter="rise" move="pull" />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "peta zoom dari angkasa ke Pulau Sumatra, pin Sumatra, lebih luas dari negara Swedia" },
  { line: ["nama"], shows: "peta negara Swedia berwajah, negara besar di Eropa utara, tempat asal IKEA" },
  { line: ["luas"], shows: "peta Sumatra menyala, luasnya hampir lima ratus ribu kilometer persegi" },
  { line: ["swedia"], shows: "bentuk Swedia empat ratus lima puluh ribu menimpa Sumatra, sepuluh juta orang" },
  { line: ["tebak", "reveal"], shows: "ikon orang, tebak penduduk Sumatra berapa juta, lima puluh delapan juta orang terisi" },
  { line: ["kali"], shows: "ikon orang berkelompok, lebih dari lima kali Swedia sepuluh juta" },
  { line: ["today"], shows: "peta rute jalan dari Aceh sampai Lampung, pulaunya ramai banget" },
  { line: ["question", "tulis"], shows: "desa kertas senja, pertanyaan kamu tinggal di pulau mana, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// numbers are labels here: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("swedia", "isinya") - 0.05, E.swedia],
  [S.reveal - 0.05, E.reveal],
  [S.today, at("today", "pulaunya")],
  [at("nama", "tempat") - 0.05, E.nama],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "Lima"), name: "impact" as const },
  { at: at("swedia", "Swedia"), name: "whoosh" as const },
  { at: at("kali", "lima"), name: "pop" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Pill x={W / 2} y={190} from={0.2} to={S.nama} size={TXT} bg={C.toska}>Pulau vs negara</Pill>
    <Headline x={W / 2} y={340} from={0.05} to={S.nama} size={92} color={C.kunyit}>Sumatra vs Swedia</Headline>
    <Stamp x={W / 2} y={1200} from={at("hook", "lebih")} to={S.nama} color={C.koral} size={72}>Siapa menang?</Stamp>

    {/* NAMA */}
    <Pill x={W / 2} y={190} from={S.nama + 0.1} to={B[2]} size={TXT} bg={C.krim}>Skandinavia</Pill>
    <Headline x={W / 2} y={340} from={at("nama", "asal")} to={B[2]} size={150} color={C.koral}>IKEA!</Headline>
    <Stamp x={W / 2} y={1230} from={at("nama", "besar")} to={B[2]} color={C.kunyit} size={64}>Raksasa utara</Stamp>

    {/* LUAS + SWEDIA */}
    <Pill x={W / 2} y={190} from={S.luas + 0.1} to={S.swedia} size={TXT} bg={C.toska}>Luas Sumatra</Pill>
    <Headline x={W / 2} y={360} from={at("luas", "hampir")} to={S.swedia} size={120} color={C.kunyit}>482.000 km²</Headline>
    <Stamp x={W / 2} y={1230} from={at("luas", "persegi")} to={S.swedia} color={C.toska} size={64}>Pulau terbesar ke-6</Stamp>
    <Pill x={W / 2} y={190} from={S.swedia + 0.05} to={B[3]} size={TXT} bg={C.krim}>Bandingkan Swedia</Pill>
    <Headline x={W / 2} y={360} from={at("swedia", "isinya")} to={B[3]} size={120} color={C.koral}>10 juta jiwa</Headline>
    <Stamp x={W / 2} y={1230} from={at("swedia", "Swedia")} to={B[3]} color={C.kunyit} size={64}>SWEDIA 450.000 km²</Stamp>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal - 0.05} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal - 0.05} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={540} from={at("tebak", "Sumatra")} to={S.reveal - 0.05} size={TXT} bg={C.toska}>1 ikon = 1 juta</Pill>
    <Stamp x={W / 2} y={1230} from={at("tebak", "penduduk")} to={S.reveal - 0.05} color={C.kunyit} size={72}>Ayo jawab!</Stamp>

    {/* REVEAL + KALI */}
    <Pill x={W / 2} y={540} from={at("reveal", "delapan")} to={S.kali} size={TXT} bg={C.krim}>Sensus 2020</Pill>
    <Pill x={W / 2} y={190} from={S.reveal} to={S.kali} size={TXT} bg={C.toska}>Penduduk Sumatra</Pill>
    <Headline x={W / 2} y={380} from={at("reveal", "Lima")} to={S.kali} size={170} color={C.kunyit}>58 JUTA</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "Lima")} to={S.kali} color={C.kunyit} size={80}>WOW!</Stamp>
    <Pill x={W / 2} y={190} from={S.kali + 0.1} to={B[4]} size={TXT} bg={C.krim}>Sumatra vs Swedia</Pill>
    <Headline x={W / 2} y={380} from={at("kali", "lima")} to={B[4]} size={190} color={C.koral}>5,5×</Headline>
    <Stamp x={W / 2} y={1230} from={at("kali", "Swedia")} to={B[4]} color={C.koral} size={64}>Swedia cuma 10 juta</Stamp>

    {/* TODAY */}
    <Pill x={W / 2} y={190} from={S.today + 0.1} to={B[5]} size={TXT} bg={C.toska}>Ujung ke ujung</Pill>
    <Headline x={W / 2} y={330} from={at("today", "pulaunya")} to={B[5]} size={96} color={C.kunyit}>Padat penduduk</Headline>
    <Stamp x={W / 2} y={1265} from={at("today", "ramai")} to={B[5]} color={C.koral} size={64}>58 juta orang</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={100}>Pulau kamu?</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sumatra</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Jawa</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep041: React.FC = () => {
  const icons = [at("hook", "lebih"), S.nama + 0.1, at("nama", "asal"), S.luas + 0.1, at("luas", "hampir"), at("swedia", "Swedia"), at("swedia", "isinya"), at("tebak", "Coba"), at("reveal", "Lima"), at("kali", "lima"), S.today + 0.1, at("today", "ramai"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "Lima"), at("swedia", "Swedia") + 1.2];
  const zooms = B.slice(0, 6);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep041.wav" voiceLufs={-16.6} words={captions} track={EP041_TRACK} seconds={EP041_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP041_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

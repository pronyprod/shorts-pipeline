// Episode 36 (geography, bank V20): Sulawesi seluas Kamboja, tapi garis pantainya lebih dari dua belas kali lipat.
// Scenes: map zoom to Sulawesi > Cambodia slides onto it at true scale (same size) > four peninsulas + colliding plates >
// coastline traced (tebak) > the coast "unrolled" into a line (reveal) > bars Sulawesi vs Kamboja > Sabang-Merauke route > outro.
// All pictures drawn by us (Natural Earth outlines, Blue Marble map).
import type { Caption } from "@remotion/captions";
import type { Feature, Geometry } from "geojson";
import { geoAzimuthalEqualArea, geoCentroid, geoPath } from "d3-geo";
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { Geo, MapView, Route, type Camera } from "../components/MapView";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import { Grade, Layer, MapZoomScene, Shot, lerp, ramp, shapeOf, useShot } from "../scenes";
import { MapPin } from "../scenes/scenes";
import { pickTrack } from "../music";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, W } from "../theme";
const useShot2 = () => ({ t: useCurrentFrame() / useVideoConfig().fps });
import sulawesiJson from "../data/sulawesi.json";
import captionsJson from "./ep036-captions.json";
import timing from "./ep036-timing.json";
import { KEYS, type SegmentId } from "./ep036-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP036_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP036_TRACK = pickTrack(36, EP036_SECONDS);

const TXT = 54;
const QEND = EP036_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.luas - 0.3, S.tabrak - 0.3, S.tebak - 0.3, S.reveal - 0.3, S.kamboja - 0.3, S.sabang - 0.3, S.wah - 0.3, QEND];

const SUL = sulawesiJson as unknown as Feature<Geometry>;
const SUL_C: [number, number] = [121.0, -2.0];
const KHM = shapeOf("KHM");
const KHM_C = geoCentroid(KHM);
// Cambodia moved onto Sulawesi at the SAME scale: lon degrees shrink with cos(latitude), so scale them to keep real kilometres
const khmAt = (shift: number): Feature<Geometry> => {
  const kx = Math.cos((KHM_C[1] * Math.PI) / 180) / Math.cos((SUL_C[1] * Math.PI) / 180);
  const mv = ([x, y]: number[]) => [SUL_C[0] + (x - KHM_C[0]) * kx + shift, SUL_C[1] + (y - KHM_C[1])];
  const g = KHM.geometry as { type: string; coordinates: number[][][][] };
  return { type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: g.coordinates.map((p) => p.map((r) => r.map(mv))) } as Geometry };
};

// map content with a camera that follows `cam(t)`; children are drawn inside the map (Geo layers, pins)
const SulMapInner: React.FC<{ cam: (t: number) => Camera; children?: React.ReactNode }> = ({ cam, children }) => {
  const { t } = useShot();
  return <MapView cam={cam(t)}>{children}</MapView>;
};
const expo = (a: number, b: number, k: number) => Math.exp(lerp(Math.log(a), Math.log(b), k));

// Sulawesi's own outline fitted to the picture band (for the tebak, reveal and outro scenes)
const FIT = (x0: number, y0: number, x1: number, y1: number) => {
  const pr = geoAzimuthalEqualArea().rotate([-SUL_C[0], -SUL_C[1]]).fitExtent([[x0, y0], [x1, y1]], SUL);
  return geoPath(pr)(SUL) ?? "";
};

const SulGlow: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  const k = ramp(t, from, from + 0.6);
  return <Geo d={SUL} fill={`${C.koral}66`} stroke={C.koral} strokeWidth={5} opacity={k} style={{ filter: `drop-shadow(0 0 ${14 + 8 * Math.sin(t * 4)}px ${C.koral})` }} />;
};

// scene 2: Cambodia (same scale) slides in from the west and lands on Sulawesi
const KhmLayer: React.FC<{ slideFrom: number }> = ({ slideFrom }) => {
  const { t } = useShot();
  const k = ramp(t, slideFrom, slideFrom + 1.4);
  const d = useMemo(() => khmAt((1 - k) * -14), [k]);
  return k <= 0 ? null : <Geo d={d} fill={`${C.kunyit}77`} stroke={C.kunyit} strokeWidth={6} style={{ filter: `drop-shadow(0 0 12px ${C.kunyit})` }} />;
};

// scene 3: four peninsulas light up; two plates collide
const PEN: { at: [number, number]; text: string; w: string }[] = [
  { at: [124.5, 1.2], text: "Utara", w: "empat" },
  { at: [123.2, -0.8], text: "Timur", w: "semenanjung" },
  { at: [119.7, -5.4], text: "Selatan", w: "semenanjung" },
  { at: [121.9, -4.8], text: "Tenggara", w: "semenanjung" },
];
const Plates: React.FC = () => {
  const { t } = useShot();
  const k = ramp(t, at("tabrak", "bertabrakan") - 0.6, at("tabrak", "bertabrakan") + 0.5);
  const hit = ramp(t, at("tabrak", "bertabrakan") + 0.3, at("tabrak", "bertabrakan") + 0.7);
  return (
    <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }} opacity={ramp(t, at("tabrak", "potongan"), at("tabrak", "potongan") + 0.4) * (1 - ramp(t, at("tabrak", "lalu") - 0.2, at("tabrak", "lalu") + 0.2))}>
      <g transform={`translate(${lerp(-340, 140, k)},860)`}><path d="M 0 -60 L 260 -60 L 340 0 L 260 60 L 0 60 Z" fill={C.toska} stroke={C.tinta} strokeWidth={8} /><text x={30} y={16} style={{ fontSize: 46, fontWeight: 800, fill: C.tinta, fontFamily: FONT }}>ASIA</text></g>
      <g transform={`translate(${lerp(1420, 940, k)},1030) scale(-1,1)`}><path d="M 0 -60 L 260 -60 L 340 0 L 260 60 L 0 60 Z" fill={C.koral} stroke={C.tinta} strokeWidth={8} /></g>
      <text x={lerp(1420, 940, k) - 170} y={1046} textAnchor="middle" style={{ fontSize: 46, fontWeight: 800, fill: C.putih, stroke: C.tinta, strokeWidth: 4, paintOrder: "stroke", fontFamily: FONT }}>AUSTRALIA</text>
      <circle cx={540} cy={945} r={170 * hit} fill="none" stroke={C.kunyit} strokeWidth={14} opacity={1 - hit * 0.6} />
    </svg>
  );
};

// scene 4 (tebak): the coastline traced by a glowing line over the dimmed map
const Trace: React.FC = () => {
  const { t } = useShot();
  const k = ramp(t, B[3] + 0.4, B[4] - 0.3);
  return (
    <>
      <Geo d={SUL} fill="rgba(255,244,224,0.10)" stroke="rgba(255,244,224,0.35)" strokeWidth={4} />
      <Geo d={SUL} fill="none" stroke={C.toska} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} opacity={0.35} />
      <Geo d={SUL} fill="none" stroke={C.kunyit} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} style={{ filter: `drop-shadow(0 0 12px ${C.kunyit})` }} />
    </>
  );
};
// quality gate: a light and dark pattern (overlay blend) lifts the contrast of the dim satellite map
const Pop: React.FC<{ a?: number }> = ({ a = 1 }) => <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, #FFFFFF 0%, #8A8A8A 45%, #000000 100%)", mixBlendMode: "overlay", opacity: a }} />;
const PopT: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useShot2();
  return <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, #FFFFFF 0%, #8A8A8A 45%, #000000 100%)", mixBlendMode: "overlay", opacity: ramp(t, from, from + 0.05) * (1 - ramp(t, to - 0.5, to - 0.1)) }} />;
};
const Dim: React.FC<{ a?: number }> = ({ a = 0.45 }) => <div style={{ position: "absolute", inset: 0, background: `rgba(11,10,22,${a})` }} />;

// scene 5 (reveal): the coast unrolled into one straight line across the frame
const Unroll: React.FC = () => {
  const { t } = useShot();
  const d = useMemo(() => FIT(330, 640, 750, 1000), []);
  const shrink = ramp(t, B[4] + 0.2, B[4] + 1.2);
  // 11 Dec rescue: the line starts as the scene opens (the first second was a dim, almost empty map: gate spread 24 < 28)
  const line = 0.15 + 0.85 * ramp(t, B[4] - 0.1, at("reveal", "kilometer") + 0.2);
  return (
    <>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${lerp(540, 800, shrink)},${lerp(820, 740, shrink)}) scale(${1 - 0.55 * shrink}) translate(-540,-820)`} opacity={1 - 0.2 * shrink}>
          <path d={d} fill={`${C.kunyit}55`} stroke={C.kunyit} strokeWidth={10} style={{ filter: `drop-shadow(0 0 10px ${C.kunyit})` }} />
        </g>
        <line x1={100} y1={900} x2={100 + 850 * line} y2={900} stroke={C.tinta} strokeWidth={34} strokeLinecap="round" />
        <line x1={100} y1={900} x2={100 + 850 * line} y2={900} stroke={C.kunyit} strokeWidth={22} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${C.kunyit})` }} />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} opacity={ramp(t, B[4] + 0.1 + i * 0.15, B[4] + 0.35 + i * 0.15)}>
            <line x1={100 + i * 170} y1={850} x2={100 + i * 170} y2={950} stroke={C.krim} strokeWidth={6} />
            <text x={100 + i * 170} y={1020} textAnchor="middle" style={{ fontSize: 54, fontWeight: 800, fill: C.krim, stroke: C.tinta, strokeWidth: 4, paintOrder: "stroke", fontFamily: FONT }}>{i % 2 === 0 ? (i === 0 ? "0" : `${i}.000`) : ""}</text>
          </g>
        ))}
      </svg>
    </>
  );
};

// scene 8 (outro): the K-shaped island glowing over the dimmed map
const Outro: React.FC = () => {
  const { t } = useShot();
  return (
    <>
      <Geo d={SUL} fill={`${C.toska}33`} stroke={C.toska} strokeWidth={9} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 ${16 + 10 * Math.sin(t * 3)}px ${C.toska})` }} />
    </>
  );
};

// scene 6: two coastline bars to scale, with the shapes as icons; the short bar's value sits beside it
const Bars: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useShot();
  // 11 Dec rescue: the Sulawesi bar is visible from the first frame (the scene opened as an empty dark backdrop: spread 19 < 28)
  const kS = 0.35 + 0.65 * ramp(t, from - 0.25, from + 1.0);
  const kK = ramp(t, at("kamboja", "Padahal"), at("kamboja", "Padahal") + 0.7);
  const dS = useMemo(() => geoPath(geoAzimuthalEqualArea().rotate([-SUL_C[0], -SUL_C[1]]).fitExtent([[80, 600], [280, 800]], SUL))(SUL) ?? "", []);
  const dK = useMemo(() => geoPath(geoAzimuthalEqualArea().rotate([-KHM_C[0], -KHM_C[1]]).fitExtent([[80, 880], [280, 1060]], KHM))(KHM) ?? "", []);
  const full = 700;
  return (
    <>
      <Layer depth={0.5}>
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 150 * i + ((t * 24) % 150), height: 2, background: "rgba(255,244,224,0.07)" }} />)}
      </Layer>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={dS} fill={`${C.toska}55`} stroke={C.toska} strokeWidth={5} strokeLinejoin="round" opacity={kS} />
        <path d={dK} fill={`${C.koral}55`} stroke={C.koral} strokeWidth={5} strokeLinejoin="round" opacity={Math.max(kK, 0.6 * ramp(t, from + 0.2, from + 0.6))} />
      </svg>
      <div style={{ position: "absolute", left: 300, top: 680, width: full * kS, height: 90, background: C.toska, border: `6px solid ${C.tinta}`, borderRadius: 16, boxSizing: "border-box", boxShadow: "0 8px 20px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 16 }}>
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 54, color: C.tinta, whiteSpace: "nowrap" }}>{kS > 0.6 ? "5.478 KM" : ""}</span>
      </div>
      <div style={{ position: "absolute", left: 300, top: 930, width: Math.max(2, (full * 443 / 5478) * kK), height: 90, background: C.koral, border: `6px solid ${C.tinta}`, borderRadius: 12, boxSizing: "border-box", boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }} />
    </>
  );
};

// scene 7: Sabang to Merauke across the whole country, a line drawn along the real path
const SABANG: [number, number] = [95.32, 5.89];
const MERAUKE: [number, number] = [140.4, -8.47];
const RouteLayer: React.FC = () => {
  const { t } = useShot();
  const k = ramp(t, at("sabang", "jarak"), at("sabang", "Merauke"));
  return (
    <>
      <Route from={SABANG} to={MERAUKE} progress={k} color={C.kunyit} width={12} />
      <MapPin at={SABANG} text="Sabang" from={at("sabang", "Sabang")} dy={-110} />
      <MapPin at={MERAUKE} text="Merauke" from={at("sabang", "Merauke")} dy={-110} />
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={SUL_C} startKm={22000} endKm={2300} zoomShare={0.85} pins={[{ at: SUL_C, text: "Di sini!", from: at("hook", "Sulawesi"), dy: -110 }]} />
    <Shot from={B[1]} to={B[2]} look="split" enter="wipe" move="drift" amount={0.5}>
      <SulMapInner cam={(t) => ({ lon: SUL_C[0] - 1.2 * ramp(t, B[1], B[2]), lat: SUL_C[1] - 0.2, widthKm: expo(2300, 1700, ramp(t, B[1], B[2])) })}>
      <SulGlow from={0} />
      <KhmLayer slideFrom={at("luas", "sedikit")} />
    </SulMapInner>
      <Grade tint="rgba(61,219,217,0.10)" />
    </Shot>
    <PopT from={B[0] + 6} to={B[2]} />
    <Shot from={B[2]} to={B[3]} look="relief" enter="slide" move="drift" amount={0.5}>
      <SulMapInner cam={(t) => ({ lon: SUL_C[0], lat: SUL_C[1], widthKm: expo(2700, 1900, ramp(t, B[2], B[3])) })}>
      <SulGlow from={0} />
      {PEN.map((p, i) => <MapPin key={i} at={p.at} text={p.text} from={at("tabrak", "empat") + i * 0.2} dy={[-130, 130, 55, 175][i]} />)}
    </SulMapInner>
      <Plates />
      <Grade tint="rgba(61,219,217,0.10)" />
    </Shot>
    <Shot from={B[3]} to={B[4]} look="title" enter="iris" move="push" amount={0.5}>
      <SulMapInner cam={(t) => ({ lon: SUL_C[0], lat: SUL_C[1], widthKm: expo(2300, 1900, ramp(t, B[3], B[4])) })}>
        <Trace />
      </SulMapInner>
      <Dim a={0.12} />
      <Pop />
      <Grade tint="rgba(61,219,217,0.12)" />
    </Shot>
    <Shot from={B[4]} to={B[5]} look="route" enter="wipe" move="pull" amount={0.5}>
      <SulMapInner cam={() => ({ lon: SUL_C[0], lat: SUL_C[1], widthKm: 2300 })} />
      <Pop />
      <Pop a={0.5} />
      <Unroll />
      <Grade tint="rgba(255,176,0,0.14)" />
    </Shot>
    <Shot from={B[5]} to={B[6]} look="numbers" enter="slide" move="push" bg="linear-gradient(180deg, #2B6A94 0%, #1A2C4E 100%)">
      <Bars from={B[5]} />
      <Pop a={0.4} />
      <Grade />
    </Shot>
    <Shot from={B[6]} to={B[7]} look="map" enter="zoom" move="drift" amount={0.5}>
      <SulMapInner cam={(t) => ({ lon: 118, lat: -1.5, widthKm: expo(9400, 8600, ramp(t, B[6], B[7])) })}>
      <RouteLayer />
    </SulMapInner>
      <Grade tint="rgba(61,219,217,0.10)" />
    </Shot>
    <Shot from={B[7]} to={B[8]} look="title" enter="iris" move="pull" amount={0.5}>
      <SulMapInner cam={(t) => ({ lon: SUL_C[0], lat: SUL_C[1], widthKm: expo(2400, 2000, ramp(t, B[7], B[8])) })}>
        <Outro />
      </SulMapInner>
      <Dim a={0.15} />
      <Pop />
      <Grade tint="rgba(61,219,217,0.12)" />
    </Shot>
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook", "huruf"], shows: "peta zoom dari angkasa ke Pulau Sulawesi, pulau menyala dengan satu pin Sulawesi, bentuk huruf K" },
  { line: ["luas"], shows: "peta Sulawesi, negara Kamboja bergeser masuk dan menutupi pulau dengan skala sama, luasnya hampir sama" },
  { line: ["tabrak"], shows: "peta Sulawesi dengan pin empat semenanjung dan dua lempeng bumi bertabrakan" },
  { line: ["tebak"], shows: "garis pantai Sulawesi ditelusuri satu garis bercahaya, tanda tanya, tebak panjang garis pantai" },
  { line: ["reveal"], shows: "garis pantai Sulawesi dibentangkan jadi satu garis lurus dengan skala kilometer, lima ribu kilometer" },
  { line: ["kamboja"], shows: "dua batang bar panjang garis pantai: Sulawesi sangat panjang, Kamboja pendek empat ratus empat puluh tiga kilometer" },
  { line: ["sabang"], shows: "peta Indonesia dengan garis dari Sabang ke Merauke dan dua pin" },
  { line: ["wah", "question", "tulis"], shows: "pulau Sulawesi bercahaya, wow gila banget, ajakan tulis di komentar apakah kamu pernah ke Sulawesi" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
// numbers and place names are labels here: hide the caption pages that would show the same words at the same time
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [
  [at("luas", "Luasnya") - 0.05, at("luas", "persegi") + 0.5],
  [at("reveal", "Lebih") - 0.05, E.reveal],
  [at("kamboja", "empat") - 0.05, E.kamboja],
  [S.kamboja - 0.05, at("kamboja", "cuma") - 0.05],
]);
export const SFX_EXTRA = [
  { at: at("reveal", "lima"), name: "impact" as const },
  { at: at("luas", "sedikit"), name: "whoosh" as const },
  { at: at("kamboja", "Padahal"), name: "pop" as const },
  { at: at("tabrak", "bertabrakan"), name: "impact" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK + HURUF */}
    <Headline x={W / 2} y={230} from={0.05} to={S.huruf} size={110} color={C.kunyit}>Pulau Raksasa?!</Headline>
    <Stamp x={W / 2} y={1180} from={1.4} to={at("hook", "seluas")} color={C.kunyit} size={72}>Serius?!</Stamp>
    <Pill x={W / 2} y={420} from={at("hook", "negara")} to={S.huruf} size={TXT} bg={C.toska}>Sama seperti negara</Pill>
    <Pill x={W / 2} y={230} from={S.huruf + 0.1} to={at("huruf", "terbesar")} size={TXT} bg={C.kunyit}>Mirip abjad K</Pill>
    <Stamp x={W / 2} y={1200} from={at("huruf", "terbesar")} to={B[1]} color={C.koral} size={64}>Nomor 11 dunia!</Stamp>

    {/* LUAS */}
    <Headline x={W / 2} y={260} from={at("luas", "Luasnya")} to={at("luas", "sedikit")} size={104} color={C.toska}>186.064 km²</Headline>
    <Pill x={W / 2} y={190} from={at("luas", "sedikit")} to={B[2]} size={TXT} bg={C.kunyit}>Sama luas</Pill>
    <Pill x={W / 2} y={330} from={at("luas", "Kamboja")} to={B[2]} size={TXT} bg={C.krim}>Kamboja: 181.035 km²</Pill>
    <Stamp x={W / 2} y={1200} from={at("luas", "Kamboja")} to={B[2]} color={C.kunyit} size={64}>Hampir kembar!</Stamp>

    <Pill x={W / 2} y={420} from={at("luas", "ribu") + 0.3} to={at("luas", "sedikit")} size={TXT} bg={C.toska}>Luas pulau</Pill>
    <Stamp x={W / 2} y={1200} from={at("luas", "persegi") + 0.1} to={at("luas", "negara")} color={C.koral} size={64}>Segede itu!</Stamp>

    {/* TABRAK */}
    <Pill x={W / 2} y={190} from={S.tabrak + 0.1} to={at("tabrak", "lalu")} size={TXT} bg={C.toska}>Pecahan lempeng</Pill>
    <Stamp x={W / 2} y={1200} from={at("tabrak", "bertabrakan")} to={at("tabrak", "lalu")} color={C.koral} size={72}>Tabrakan!</Stamp>
    <Pill x={W / 2} y={190} from={at("tabrak", "lalu")} to={B[3]} size={TXT} bg={C.kunyit}>Empat lengan</Pill>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={at("tebak", "Coba")} to={B[4]} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={B[4]} size={190} color={C.kunyit}>???</Headline>
    <Pill x={W / 2} y={1230} from={at("tebak", "garis")} to={at("tebak", "berapa")} size={TXT} bg={C.koral} fg={C.putih}>Panjang pantai?</Pill>
    <Stamp x={W / 2} y={1230} from={at("tebak", "berapa")} to={B[4]} color={C.kunyit} size={72}>Ayo jawab!</Stamp>

    {/* REVEAL */}
    <Pill x={W / 2} y={190} from={S.reveal} to={at("reveal", "lima")} size={TXT} bg={C.toska}>Garis pantai</Pill>
    <Headline x={W / 2} y={340} from={at("reveal", "lima")} to={B[5]} size={150} color={C.koral}>5.000+ km</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "kilometer")} to={B[5]} color={C.kunyit} size={80}>WOW!</Stamp>

    {/* KAMBOJA */}
    <Pill x={W / 2} y={190} from={S.kamboja + 0.1} to={at("kamboja", "cuma")} size={TXT} bg={C.krim}>Pantai Kamboja</Pill>
    <Headline x={W / 2} y={340} from={at("kamboja", "empat")} to={B[6]} size={120} color={C.koral}>443 km</Headline>
    <Stamp x={W / 2} y={1230} from={at("kamboja", "kilometer")} to={B[6]} color={C.kunyit} size={64}>12x lipat!</Stamp>

    <Stamp x={W / 2} y={1230} from={at("kamboja", "Padahal")} to={at("kamboja", "cuma")} color={C.koral} size={64}>Eits, tunggu!</Stamp>
    <Pill x={W / 2} y={1230} from={at("kamboja", "cuma")} to={at("kamboja", "empat")} size={TXT} bg={C.krim}>Cuma segini</Pill>

    {/* SABANG */}
    <Pill x={W / 2} y={190} from={S.sabang + 0.1} to={B[7]} size={TXT} bg={C.toska}>Jarak Sabang-Merauke</Pill>
    <Headline x={W / 2} y={340} from={at("sabang", "jarak")} to={B[7]} size={110} color={C.kunyit}>±5.247 km</Headline>
    <Stamp x={W / 2} y={1230} from={at("sabang", "lebih")} to={B[7]} color={C.koral} size={64}>Kalah panjang!</Stamp>

    <Pill x={W / 2} y={500} from={at("sabang", "Sabang")} to={at("sabang", "Merauke")} size={TXT} bg={C.krim}>Ujung barat</Pill>
    <Pill x={W / 2} y={500} from={at("sabang", "Merauke")} to={B[7]} size={TXT} bg={C.krim}>Ujung timur</Pill>

    {/* WAH + QUESTION */}
    <Stamp x={W / 2} y={380} from={S.wah} to={S.question} color={C.kunyit} size={96}>Wow!</Stamp>
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={92}>Pulau huruf K</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Sudah</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Belum</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep036: React.FC = () => {
  const icons = [at("hook", "negara"), at("huruf", "terbesar"), at("luas", "sedikit"), at("tabrak", "lalu"), at("tebak", "Coba"), at("reveal", "lima"), at("kamboja", "empat"), at("sabang", "lebih"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("reveal", "lima"), at("luas", "sedikit"), at("tabrak", "bertabrakan")];
  const zooms = B.slice(0, 8);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep036.wav" voiceLufs={-16.3} words={captions} track={EP036_TRACK} seconds={EP036_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP036_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

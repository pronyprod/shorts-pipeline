// Episode 42 (horor, bank H2): Pontianak, kota yang konon namanya dari kuntilanak; peluru meriam jatuh di pertemuan dua sungai.
// Scenes: map zoom to Pontianak > river town turning to night (paper) > ship route up the Kapuas > close map zoom on the
// confluence > dot grid of residents (1 dot = 10 ribu) > village at night (question). All pictures drawn by us.
import type { Caption } from "@remotion/captions";
import React from "react";
import { AbsoluteFill } from "remotion";
import { captionMoments2, hideCaptions, LiveCaptions2, planCaptions2, PunchIn } from "../components/LiveCaptions2";
import { SfxLayer2 } from "../components/SfxLayer2";
import { Soundtrack } from "../components/Soundtrack";
import { Headline, Pill, Stamp } from "../components/ui";
import type { Feature, Geometry } from "geojson";
import { Geo, MapView, useProjection } from "../components/MapView";
import { Backdrop, Grade, MapZoomScene, NumbersScene, PaperScene, Shot, lerp, ramp, useShot } from "../scenes";
import { pickTrack } from "../music";
import { C, W } from "../theme";
import captionsJson from "./ep042-captions.json";
import timing from "./ep042-timing.json";
import { KEYS, type SegmentId } from "./ep042-script";

const captions = captionsJson as Caption[];
const S = Object.fromEntries(timing.map((s) => [s.id, s.start])) as Record<SegmentId, number>;
const E = Object.fromEntries(timing.map((s) => [s.id, s.end])) as Record<SegmentId, number>;
const END_HOLD = 0.9;
export const EP042_SECONDS = timing[timing.length - 1].end + END_HOLD;
export const EP042_TRACK = pickTrack(42, EP042_SECONDS);

const TXT = 54;
const QEND = EP042_SECONDS + 1;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg: SegmentId, w: string, nth = 0) => {
  const hits = captions.filter((c) => c.startMs / 1000 >= S[seg] - 0.01 && c.startMs / 1000 < E[seg] && norm(c.text) === norm(w));
  if (!hits[nth]) throw new Error(`word "${w}" not found in ${seg}`);
  return hits[nth].startMs / 1000;
};

// scene boundaries (each scene's `to` is the next one's `from`)
const B = [0, S.biasa - 0.3, S.cerita - 0.3, S.tebak - 0.3, S.masjid - 0.3, S.question - 0.3, QEND];

const PONTIANAK: [number, number] = [109.33, -0.03];
const KAPUAS: [number, number][] = [[110.35, 0.12], [110.0, 0.02], [109.65, -0.08], [109.4, -0.04]];

// scene 4: the confluence. Two rivers (drawn simply from known river towns), a cannonball falls on the meeting point
const line = (coordinates: number[][]): Feature<Geometry> => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates } });
const KAPUAS_R = line([[110.3, 0.1], [110.0, 0.03], [109.7, -0.03], [109.45, -0.04], [109.33, -0.03], [109.15, -0.05], [109.0, -0.1]]);
const LANDAK_R = line([[109.75, 0.45], [109.6, 0.25], [109.45, 0.1], [109.34, -0.02]]);
// a light and dark pattern (overlay blend) lifts the contrast of the dim satellite map
const Pop: React.FC<{ a?: number }> = ({ a = 1 }) => <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, #FFFFFF 0%, #8A8A8A 45%, #000000 100%)", mixBlendMode: "overlay", opacity: a }} />;
// scene 3: a little ship sails the Kapuas towards Pontianak; at the cannon word a flash bursts at the bow
const Voyage: React.FC<{ from: number; to: number; start: number; end: number; boom: number }> = ({ from, to, start, end, boom }) => {
  const { t } = useShot();
  const cam = { lon: lerp(109.95, 109.6, ramp(t, from, to)), lat: lerp(0.08, 0.0, ramp(t, from, to)), widthKm: lerp(520, 300, ramp(t, from, to)) };
  return (
    <MapView cam={cam}>
      <ShipOnRiver k={ramp(t, start, end)} boom={ramp(t, boom, boom + 0.7)} t={t} />
    </MapView>
  );
};
const ShipOnRiver: React.FC<{ k: number; boom: number; t: number }> = ({ k, boom, t }) => {
  const proj = useProjection();
  const pts = KAPUAS.map((c) => proj(c) ?? [540, 800]);
  const seg = Math.min(pts.length - 2, Math.floor(k * (pts.length - 1)));
  const f = k * (pts.length - 1) - seg;
  const x = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * f;
  const y = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * f + 4 * Math.sin(t * 5);
  const d = pts.map((q, i) => `${i ? "L" : "M"}${q[0]} ${q[1]}`).join(" ");
  return (
    <>
      <path d={d} fill="none" stroke={C.toska} strokeWidth={14} strokeLinecap="round" opacity={0.85} style={{ filter: `drop-shadow(0 0 10px ${C.toska})` }} />
      <g transform={`translate(${x} ${y})`}>
        <path d="M -44 0 L 44 0 L 30 24 L -30 24 Z" fill="#8A5A34" stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 0 -4 L 0 -70 L 34 -10 Z" fill={C.krim} stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -4 -4 L -4 -52 L -34 -10 Z" fill={C.krim} stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
        {boom > 0 && <circle cx={-52} cy={-10} r={20 + 90 * boom} fill={`${C.kunyit}55`} stroke={C.kunyit} strokeWidth={8 * (1 - boom) + 1} opacity={1 - boom * 0.6} />}
      </g>
    </>
  );
};
const Confluence: React.FC<{ from: number; to: number; drop: number }> = ({ from, to, drop }) => {
  const { t } = useShot();
  const cam = { lon: lerp(109.55, 109.33, ramp(t, from, to)), lat: lerp(0.15, -0.03, ramp(t, from, to)), widthKm: lerp(700, 260, ramp(t, from, to)) };
  return (
    <div style={{ position: "absolute", inset: 0, filter: "hue-rotate(-75deg) saturate(1.3) brightness(1.15)" }}>
      <MapView cam={cam}>
        <Rivers drop={drop} />
      </MapView>
    </div>
  );
};
const Rivers: React.FC<{ drop: number }> = ({ drop }) => {
  const { t } = useShot();
  const proj = useProjection();
  const k = ramp(t, drop - 0.9, drop);
  const p = proj(PONTIANAK) ?? [540, 800];
  const y = p[1] - (1 - k * k) * 700;
  const ring = ramp(t, drop, drop + 0.8);
  return (
    <>
      <Geo d={KAPUAS_R} fill="none" stroke={C.toska} strokeWidth={14} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${C.toska})` }} />
      <Geo d={LANDAK_R} fill="none" stroke={C.toska} strokeWidth={10} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${C.toska})` }} />
      {k > 0 && <circle cx={p[0]} cy={y} r={20} fill={C.tinta} stroke={C.kunyit} strokeWidth={5} />}
      {ring > 0 && <circle cx={p[0]} cy={p[1]} r={20 + 110 * ring} fill="none" stroke={C.kunyit} strokeWidth={8 * (1 - ring) + 1} opacity={1 - ring * 0.7} />}
    </>
  );
};

export const Scenes: React.FC = () => (
  <>
    <MapZoomScene from={B[0]} to={B[1]} first target={PONTIANAK} startKm={22000} endKm={2200} zoomShare={0.85} pins={[{ at: PONTIANAK, text: "Pontianak", from: at("hook", "Indonesia"), dy: -110 }]} />
    <PaperScene from={B[1]} to={B[2]} kind="harbour" light={["day", "night"]} enter="wipe" move="panR" ships={2} />
    <Shot from={B[2]} to={B[3]} look="route" enter="slide" move="push" amount={0.5}>
      <Voyage from={B[2]} to={B[3]} start={S.cerita + 0.2} end={at("meriam", "menembakkan")} boom={at("meriam", "menembakkan")} />
      <Backdrop seed={3} texture={0.6} />
      <Pop a={0.5} />
      <Grade tint="rgba(61,219,217,0.10)" />
    </Shot>
    <Shot from={B[3]} to={B[4]} look="map" enter="zoom" move="push" amount={0.5}>
      <Confluence from={B[3]} to={B[4]} drop={at("reveal", "Di") + 0.2} />
      <Backdrop seed={7} texture={0.6} />
      <Pop a={0.95} />
      <Grade tint="rgba(61,219,217,0.10)" />
    </Shot>
    <NumbersScene from={B[4]} to={B[5]} enter="rise" move="push" grid={{ total: 66, mark: 66, color: C.toska, at: at("masjid", "dihuni"), y0: 650, gap: 78, step: 0.045, r: 27 }} />
    <PaperScene from={B[5]} to={B[6]} kind="village" light={["dusk", "night"]} enter="iris" move="pull" />
  </>
);

// what the viewer sees, per scene in the same order (checked against the lines by scripts/scene-check.mjs)
export const SHOWS = [
  { line: ["hook"], shows: "peta zoom dari angkasa ke kota Pontianak di Kalimantan, pin Pontianak, kota yang namanya dari hantu" },
  { line: ["biasa", "nama"], shows: "kota sungai kertas dengan perahu, siang berubah jadi malam seram, kota biasa dinamai dari sungai atau tokoh tapi Pontianak dari kuntilanak" },
  { line: ["cerita", "meriam"], shows: "kapal menyusuri jalur Sungai Kapuas, pendiri diganggu kuntilanak lalu menembakkan meriam" },
  { line: ["tebak", "reveal"], shows: "peta zoom dekat Pontianak, pin di tempat peluru jatuh yaitu pertemuan dua sungai tempat istana dibangun" },
  { line: ["masjid"], shows: "titik-titik penduduk menyala, enam ratus ribu orang lebih tinggal sekarang" },
  { line: ["question", "tulis"], shows: "desa kertas senja jadi malam, pertanyaan berani lewat Sungai Kapuas malam-malam, tulis di komentar" },
];

const segments = timing.map((s) => ({ id: s.id, start: s.start, end: s.end }));
const BOUNCE = timing.filter((s) => s.id === "reveal").map((s) => [s.start, s.end] as [number, number]);
export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), []);
export const SFX_EXTRA = [
  { at: at("meriam", "menembakkan"), name: "impact" as const },
  { at: at("reveal", "Di"), name: "whoosh" as const },
  { at: at("masjid", "dihuni"), name: "pop" as const },
];

// all text on the layout grid (STYLE_GUIDE section 3): top row y 140-600, lower row y 1120-1320, everything centred
export const Overlays: React.FC = () => (
  <>
    {/* HOOK */}
    <Pill x={W / 2} y={190} from={0.2} to={B[1]} size={TXT} bg={C.toska}>Fakta horor</Pill>
    <Headline x={W / 2} y={340} from={0.05} to={B[1]} size={110} color={C.kunyit}>PONTIANAK</Headline>
    <Stamp x={W / 2} y={1230} from={at("hook", "yang")} to={B[1]} color={C.koral} size={72}>Konon...</Stamp>

    {/* BIASA + NAMA */}
    <Pill x={W / 2} y={190} from={S.biasa + 0.1} to={S.nama} size={TXT} bg={C.krim}>Cara biasa</Pill>
    <Headline x={W / 2} y={340} from={at("biasa", "sungai")} to={S.nama} size={100} color={C.toska}>Alam / Tokoh</Headline>
    <Pill x={W / 2} y={190} from={S.nama + 0.05} to={B[2]} size={TXT} bg={C.koral} fg={C.putih}>Tapi di sini...</Pill>
    <Headline x={W / 2} y={340} from={at("nama", "namanya")} to={B[2]} size={130} color={C.koral}>HANTU!</Headline>
    <Stamp x={W / 2} y={1230} from={at("nama", "dari")} to={B[2]} color={C.kunyit} size={64}>Legenda</Stamp>

    {/* CERITA + MERIAM */}
    <Pill x={W / 2} y={190} from={S.cerita + 0.1} to={S.meriam} size={TXT} bg={C.krim}>Sang pendiri</Pill>
    <Headline x={W / 2} y={340} from={at("cerita", "diganggu")} to={S.meriam} size={120} color={C.koral}>Diteror!</Headline>
    <Stamp x={W / 2} y={1230} from={at("cerita", "Sungai")} to={S.meriam} color={C.toska} size={64}>Malam di sungai</Stamp>
    <Pill x={W / 2} y={190} from={S.meriam + 0.05} to={B[3]} size={TXT} bg={C.kunyit}>Senjata</Pill>
    <Headline x={W / 2} y={340} from={at("meriam", "menembakkan")} to={B[3]} size={170} color={C.koral}>DUAR!</Headline>
    <Stamp x={W / 2} y={1230} from={at("meriam", "buat")} to={B[3]} color={C.kunyit} size={64}>Usir hantu</Stamp>

    {/* TEBAK */}
    <Pill x={W / 2} y={190} from={S.tebak} to={S.reveal - 0.05} size={TXT} bg={C.kunyit}>Tebak dulu di komentar</Pill>
    <Headline x={W / 2} y={380} from={at("tebak", "Coba")} to={S.reveal - 0.05} size={190} color={C.kunyit}>???</Headline>
    <Stamp x={W / 2} y={1230} from={at("tebak", "pelurunya")} to={S.reveal - 0.05} color={C.koral} size={72}>Ayo jawab!</Stamp>

    {/* REVEAL */}
    <Pill x={W / 2} y={190} from={S.reveal} to={B[4]} size={TXT} bg={C.toska}>Menurut legenda</Pill>
    <Headline x={W / 2} y={360} from={at("reveal", "pertemuan")} to={B[4]} size={96} color={C.kunyit}>Kapuas + Landak</Headline>
    <Stamp x={W / 2} y={1230} from={at("reveal", "istananya")} to={B[4]} color={C.kunyit} size={80}>WOW!</Stamp>

    {/* MASJID */}
    <Pill x={W / 2} y={190} from={S.masjid + 0.1} to={B[5]} size={TXT} bg={C.toska}>Penduduk 2020</Pill>
    <Headline x={W / 2} y={380} from={at("masjid", "dihuni")} to={B[5]} size={140} color={C.kunyit}>658.685</Headline>
    <Stamp x={W / 2} y={1230} from={at("masjid", "ribu")} to={B[5]} color={C.krim} size={56}>1 titik = 10 ribu orang</Stamp>

    {/* QUESTION */}
    <Headline x={W / 2} y={250} from={S.question + 0.15} to={QEND} size={100}>Uji nyali!</Headline>
    <Pill x={290} y={1150} from={S.question + 0.25} to={QEND} size={TXT} bg={C.kunyit}>Ya</Pill>
    <Pill x={790} y={1150} from={S.question + 0.33} to={QEND} size={TXT} bg={C.kunyit}>Nggak</Pill>
    <Pill x={W / 2} y={1260} from={at("tulis", "Tulis")} to={QEND} size={TXT} bg={C.koral} fg={C.putih}>Jawab di bawah ↓</Pill>
  </>
);

export const Ep042: React.FC = () => {
  const icons = [S.biasa + 0.1, at("nama", "namanya"), S.cerita + 0.1, at("cerita", "diganggu"), at("meriam", "menembakkan"), at("tebak", "Coba"), at("reveal", "pertemuan"), at("masjid", "dihuni"), at("masjid", "ribu"), S.question + 0.25];
  const counts: [number, number][] = [];
  const lands = [at("meriam", "menembakkan"), at("reveal", "istananya")];
  const zooms = B.slice(0, 6);
  return (
    <AbsoluteFill style={{ background: C.angkasa }}>
      <PunchIn plan={PLAN}>
        <Scenes />
        <Overlays />
      </PunchIn>
      <LiveCaptions2 plan={PLAN} />
      <Soundtrack voice="voice/ep042.wav" voiceLufs={-16.3} words={captions} track={EP042_TRACK} seconds={EP042_SECONDS} mix="v2" />
      <SfxLayer2 captions={captions} segments={segments} seconds={EP042_SECONDS} extra={SFX_EXTRA} actions={{ moments: captionMoments2(PLAN), zooms, icons, counts, lands }} />
    </AbsoluteFill>
  );
};

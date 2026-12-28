// Scene library (owner, 3 Dec 2026). Each scene is a <Shot> with its own look and always-moving camera; put text
// (Headline / Pill / Stamp from components/ui) OUTSIDE the shots so it stays readable. All times are episode seconds.
//   <MapZoomScene>   from space down to a place (Blue Marble), optional highlighted countries, pins with labels
//   <SplitScene>     split screen: two sides (country shapes TO SCALE, or bars) with counters; optional overlay move
//   <TimelineScene>  a moving timeline: the camera travels along the years, a big year counter ticks between events
//   <FaceScene>      a map shape with a face (eyes, mouth, moods over time), optional speech bubble
//   <NumbersScene>   animated numbers and diagrams: bars to scale, or a dot grid ("1 dari 10")
//   <BeforeAfterScene> before/after reveal with a glowing wipe line
//   <PaperScene>     (paper.tsx) 2.5D paper cut-out places: sea + ships, harbour, temple, volcano, city, village
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { geoAzimuthalEqualArea, geoCentroid, geoPath } from "d3-geo";
import React, { useMemo } from "react";
import { Img, staticFile } from "remotion";
import { Geo, MapView, useXY, type Camera } from "../components/MapView";
import type { LonLat } from "../lib/geo";
import { C, FONT, SHADOW, W, fmt } from "../theme";
import countriesJson from "../data/countries.json";
import indonesiaJson from "../data/indonesia.json";
import usa48Json from "../data/usa48.json";
import { Backdrop, Grade, Layer, Shot, clamp01, lerp, ramp, useShot, type Enter, type Move } from "./shot";

type Common = { from: number; to: number; enter?: Enter; move?: Move; first?: boolean };
type Feat = Feature<Geometry, { iso?: string; name?: string }>;
const COUNTRIES = (countriesJson as unknown as FeatureCollection<Geometry, { iso: string; name: string }>).features as Feat[];
const INDONESIA = indonesiaJson as unknown as Feat;
/** a country outline by ISO3 code ("IDN" = the detailed Indonesia file, "USA48" = contiguous USA) */
export const shapeOf = (iso: string): Feat => {
  if (iso === "IDN") return INDONESIA;
  if (iso === "USA48") return usa48Json as unknown as Feat; // the 48 contiguous states (cleaner for width comparisons)
  const f = COUNTRIES.find((c) => c.properties?.iso === iso);
  if (!f) throw new Error(`country ${iso} not in countries.json`);
  return f;
};
const label = (size: number, color = C.putih): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 800, fontSize: size, color, textTransform: "uppercase", textShadow: SHADOW, lineHeight: 1.02, textAlign: "center" });

// ---------------------------------------------------------------- map zoom from space
export const MapZoomScene: React.FC<Common & {
  target: LonLat; // where the zoom ends (lon, lat)
  startKm?: number; // frame width at the start (22000 = whole globe)
  endKm?: number; // frame width at the end (Indonesia fills the frame at ~6200)
  startAt?: LonLat; // where the camera looks at the start (default: 40° west of the target, so the globe turns)
  zoomShare?: number; // part of the shot used for the zoom (rest: slow push)
  highlight?: string[]; // ISO3 codes drawn glowing (e.g. ["IDN"])
  color?: string;
  pins?: { at: LonLat; text: string; from: number; dy?: number }[];
}> = ({ from, to, enter, move = "drift", first, target, startKm = 22000, endKm = 6200, startAt, zoomShare = 0.7, highlight = [], color = C.koral, pins = [] }) => (
  <Shot from={from} to={to} look="map" enter={enter} move={move} first={first} amount={0.5}>
    <MapZoomInner from={from} to={to} target={target} startKm={startKm} endKm={endKm} startAt={startAt ?? [target[0] - 40, target[1] + 10]} zoomShare={zoomShare} highlight={highlight} color={color} pins={pins} />
    <Grade tint="rgba(61,219,217,0.10)" />
  </Shot>
);
const MapZoomInner: React.FC<{ from: number; to: number; target: LonLat; startKm: number; endKm: number; startAt: LonLat; zoomShare: number; highlight: string[]; color: string; pins: { at: LonLat; text: string; from: number; dy?: number }[] }> = (p) => {
  const { t } = useShot();
  const k = ramp(t, p.from, p.from + (p.to - p.from) * p.zoomShare);
  const kPos = ramp(t, p.from, p.from + (p.to - p.from) * p.zoomShare * 0.8);
  const post = clamp01((t - (p.from + (p.to - p.from) * p.zoomShare)) / Math.max(0.1, (p.to - p.from) * (1 - p.zoomShare)));
  const cam: Camera = {
    lon: lerp(p.startAt[0], p.target[0], kPos),
    lat: lerp(p.startAt[1], p.target[1], kPos),
    widthKm: Math.exp(lerp(Math.log(p.startKm), Math.log(p.endKm), k)) * (1 - 0.06 * post),
  };
  const feats = useMemo(() => p.highlight.map(shapeOf), [p.highlight]);
  const glow = 0.6 + 0.4 * Math.sin(t * 4);
  return (
    <MapView cam={cam}>
      {feats.map((f, i) => (
        <Geo key={i} d={f} fill={`${p.color}55`} stroke={p.color} strokeWidth={5} style={{ filter: `drop-shadow(0 0 ${10 + 10 * glow}px ${p.color})` }} />
      ))}
      {p.pins.map((pin, i) => (
        <MapPin key={i} {...pin} />
      ))}
    </MapView>
  );
};
export const MapPin: React.FC<{ at: LonLat; text: string; from: number; dy?: number }> = ({ at, text, from, dy = -90 }) => {
  const { t } = useShot();
  const [x, y] = useXY(at);
  const k = ramp(t, from, from + 0.35);
  if (k <= 0) return null;
  const w = text.length * 36 + 60;
  return (
    <g opacity={k} transform={`translate(${x},${y})`}>
      <circle r={14 + 26 * ((t * 1.2) % 1)} fill="none" stroke={C.kunyit} strokeWidth={4} opacity={1 - ((t * 1.2) % 1)} />
      <circle r={14} fill={C.kunyit} stroke={C.tinta} strokeWidth={5} />
      <g transform={`translate(0,${dy * k}) scale(${0.6 + 0.4 * k})`}>
        <rect x={-w / 2} y={-40} width={w} height={80} rx={40} fill={C.krim} stroke={C.tinta} strokeWidth={5} />
        <text textAnchor="middle" y={19} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 54, fill: C.tinta, textTransform: "uppercase" }}>{text}</text>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- split screen
type Side = { title: string; flag?: string; value?: number; unit?: string; decimals?: number; color: string; shape?: string; bar?: number };
export const SplitScene: React.FC<Common & {
  left: Side;
  right: Side;
  countAt?: number; // when the counters start ticking (default from + 0.6)
  overlayAt?: number; // time the right shape slides onto the left one (same scale), for "how big really"
  vertical?: boolean; // top/bottom instead of left/right
  rich?: boolean; // texture, light blobs and contour lines over the colour fields (quality gate Q4; off = old look)
}> = ({ from, to, enter = "wipe", move = "push", first, left, right, countAt, overlayAt, vertical = false, rich = false }) => {
  const sides = [left, right];
  // shapes TO SCALE: both projected with one km scale, chosen so the bigger one fills its half
  const geo = useMemo(() => {
    const feats = sides.map((s) => (s.shape ? shapeOf(s.shape) : null));
    const areaPx = (f: Feat) => {
      const pr = geoAzimuthalEqualArea().rotate([-geoCentroid(f)[0], -geoCentroid(f)[1]]).scale(1000).translate([0, 0]);
      const b = geoPath(pr).bounds(f);
      return Math.max(b[1][0] - b[0][0], (b[1][1] - b[0][1]) * (vertical ? 1.6 : 0.7));
    };
    const box = vertical ? 900 : 470;
    const big = Math.max(...feats.map((f) => (f ? areaPx(f) : 0)));
    const scale = big ? (1000 * box) / big : 0;
    return feats.map((f) => (f ? geoPath(geoAzimuthalEqualArea().rotate([-geoCentroid(f)[0], -geoCentroid(f)[1]]).scale(scale).translate([0, 0]))(f) ?? "" : ""));
  }, [left.shape, right.shape, vertical]);
  const maxBar = Math.max(left.bar ?? 0, right.bar ?? 0) || 1;
  return (
    <Shot from={from} to={to} look="split" enter={enter} move={move} first={first} amount={0.6}>
      <SplitInner sides={sides} geo={geo} maxBar={maxBar} from={from} countAt={countAt ?? from + 0.6} overlayAt={overlayAt} vertical={vertical} rich={rich} />
      <Grade />
    </Shot>
  );
};
const SplitInner: React.FC<{ sides: Side[]; geo: string[]; maxBar: number; from: number; countAt: number; overlayAt?: number; vertical: boolean; rich: boolean }> = ({ sides, geo, maxBar, from, countAt, overlayAt, vertical, rich }) => {
  const { t } = useShot();
  const div = ramp(t, from, from + 0.5);
  const ov = overlayAt ? ramp(t, overlayAt, overlayAt + 1.1) : 0;
  const centre = (i: number): [number, number] => (vertical ? [W / 2, i === 0 ? 640 : 1120] : [i === 0 ? 270 : 810, 900]);
  return (
    <>
      <Layer depth={0.5}>
        {sides.map((s, i) => {
          const [cx, cy] = centre(i);
          return <div key={i} style={{ position: "absolute", left: vertical ? 0 : i * 540, top: vertical ? (i === 0 ? 0 : 880) : 0, width: vertical ? W : 540, height: vertical ? 1040 : 1920, background: `radial-gradient(circle at ${vertical ? 50 : 50}% ${vertical ? 60 : 47}%, ${s.color}55 0%, #0B0A16 70%)`, transformOrigin: `${cx}px ${cy}px` }} />;
        })}
      </Layer>
      {rich && <Backdrop seed={Math.round(from * 7)} texture={0.5} />}
      {/* divider sliding in */}
      <div style={vertical ? { position: "absolute", left: 0, top: 878, height: 8, width: W * div, background: C.krim, boxShadow: "0 0 24px rgba(255,244,224,0.8)" } : { position: "absolute", left: 536, top: 0, width: 8, height: 1920 * div, background: C.krim, boxShadow: "0 0 24px rgba(255,244,224,0.8)" }} />
      <div style={{ position: "absolute", left: W / 2 - 70, top: (vertical ? 882 : 900) - 70, width: 140, height: 140, borderRadius: 70, background: C.tinta, border: `8px solid ${C.krim}`, transform: `scale(${ramp(t, from + 0.3, from + 0.7)})`, ...label(64, C.kunyit), display: "flex", alignItems: "center", justifyContent: "center" }}>VS</div>
      {sides.map((s, i) => {
        const [cx, cy] = centre(i);
        const pop = ramp(t, from + 0.25 + i * 0.3, from + 0.85 + i * 0.3);
        const v = s.value !== undefined ? lerp(0, s.value, ramp(t, countAt + i * 0.25, countAt + 1.4 + i * 0.25)) : null;
        const moveK = i === 1 ? ov : 0;
        const [ox, oy] = centre(0);
        const gx = lerp(cx, ox, moveK);
        const gy = lerp(cy, oy, moveK);
        const titleY = vertical ? (i === 0 ? 300 : 1000) : 300;
        return (
          <React.Fragment key={i}>
            {geo[i] && (
              <svg width={W} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                <g transform={`translate(${gx},${gy + 40 * Math.sin(t * 1.3 + i)}) scale(${pop})`} opacity={i === 1 && ov > 0 ? 0.8 : 1}>
                  <path d={geo[i]} fill={`${s.color}${moveK > 0.5 ? "33" : "cc"}`} stroke={moveK > 0.5 ? s.color : C.tinta} strokeWidth={moveK > 0.5 ? 8 : 6} />
                  <path d={geo[i]} fill="none" stroke={C.putih} strokeWidth={2} opacity={0.6} />
                </g>
              </svg>
            )}
            {s.bar !== undefined && (
              <div style={{ position: "absolute", left: cx - 90, width: 180, bottom: 1920 - (vertical ? cy + 200 : 1250), height: 620 * (s.bar / maxBar) * pop, background: `linear-gradient(180deg, ${s.color}, ${s.color}aa)`, border: `6px solid ${C.tinta}`, borderRadius: 18, boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }} />
            )}
            <div style={{ position: "absolute", left: vertical ? 0 : i * 540, width: vertical ? W : 540, top: titleY - 60, opacity: pop, transform: `translateY(${(1 - pop) * -40}px)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              {s.flag && <Img src={staticFile(`flags/${s.flag}.svg`)} style={{ height: 70, borderRadius: 8, border: `4px solid ${C.tinta}` }} />}
              <div style={label(vertical ? 72 : 58, C.putih)}>{s.title}</div>
            </div>
            {v !== null && (
              <div style={{ position: "absolute", left: vertical ? 0 : i * 540, width: vertical ? W : 540, top: vertical ? titleY + 60 : 1180, opacity: pop, ...label(vertical ? 96 : 80, s.color) }}>
                {fmt(v, s.decimals ?? 0)}
                {s.unit ? <span style={{ fontSize: vertical ? 54 : 48 }}> {s.unit}</span> : null}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- moving timeline
export const TimelineScene: React.FC<Common & { events: { year: number; text: string; at?: number }[]; color?: string; era?: string }> = ({ from, to, enter = "slide", move = "panL", first, events, color = C.kunyit, era = "" }) => (
  <Shot from={from} to={to} look="timeline" enter={enter} move={move} first={first} amount={0.4} bg="linear-gradient(180deg, #1A1033 0%, #0B0A16 100%)">
    <TimelineInner from={from} to={to} events={events} color={color} era={era} />
    <Grade tint="rgba(255,93,115,0.10)" />
  </Shot>
);
const TimelineInner: React.FC<{ from: number; to: number; events: { year: number; text: string; at?: number }[]; color: string; era: string }> = ({ from, to, events, color, era }) => {
  const { t } = useShot();
  const n = events.length;
  const times = events.map((e, i) => e.at ?? from + 0.3 + ((to - from - 0.6) * i) / Math.max(1, n - 1 || 1));
  // which event the camera is at (eased move between events)
  let pos = 0;
  for (let i = 0; i < n - 1; i++) pos += ramp(t, times[i + 1] - 0.7, times[i + 1]);
  const GAP = 520;
  const camX = W / 2 - pos * GAP;
  const i0 = Math.floor(pos);
  const year = Math.round(lerp(events[i0].year, events[Math.min(n - 1, i0 + 1)].year, pos - i0));
  const yearStr = year < 0 ? `${-year} SM` : `${year}${era}`;
  return (
    <>
      {/* far stars / dust for depth */}
      <Layer depth={0.3}>
        {Array.from({ length: 40 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: ((i * 263) % 1300) - 100 + camX * 0.15, top: (i * 397) % 1900, width: 6, height: 6, borderRadius: 3, background: "rgba(255,244,224,0.35)" }} />
        ))}
      </Layer>
      <div style={{ position: "absolute", left: 0, width: W, top: 330, ...label(170, color) }}>{yearStr}</div>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(${camX},0)`}>
          <line x1={-400} x2={(n - 1) * GAP + 400} y1={900} y2={900} stroke="rgba(255,244,224,0.35)" strokeWidth={10} strokeLinecap="round" />
          <line x1={0} x2={pos * GAP} y1={900} y2={900} stroke={color} strokeWidth={12} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${color})` }} />
          {Array.from({ length: (n - 1) * 8 + 9 }, (_, k) => (
            <line key={k} x1={-260 + k * (GAP / 8)} x2={-260 + k * (GAP / 8)} y1={885} y2={915} stroke="rgba(255,244,224,0.3)" strokeWidth={4} />
          ))}
          {events.map((e, i) => {
            const k = ramp(t, times[i] - 0.2, times[i] + 0.3);
            const up = i % 2 === 0;
            return (
              <g key={i} transform={`translate(${i * GAP},900)`}>
                <circle r={22 + 10 * k} fill={k > 0.5 ? color : C.tinta} stroke={C.krim} strokeWidth={6} />
                <g opacity={k} transform={`translate(0,${up ? -150 : 150}) scale(${0.7 + 0.3 * k})`}>
                  <line x1={0} x2={0} y1={up ? 60 : -60} y2={up ? 120 : -120} stroke={C.krim} strokeWidth={5} />
                  <foreignObject x={-230} y={-60} width={460} height={130}>
                    <div style={{ background: C.krim, border: `5px solid ${C.tinta}`, borderRadius: 24, padding: "10px 14px", fontFamily: FONT, fontWeight: 800, fontSize: 48, color: C.tinta, textAlign: "center", textTransform: "uppercase", lineHeight: 1.05 }}>{e.text}</div>
                  </foreignObject>
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    </>
  );
};

// ---------------------------------------------------------------- face on a map shape
export type Mood = "happy" | "shocked" | "smug" | "sad" | "neutral";
export const FaceScene: React.FC<Common & { shape: string; color?: string; moods: { at: number; mood: Mood }[]; says?: { at: number; text: string; to?: number }[]; bg?: string }> = ({ from, to, enter = "iris", move = "push", first, shape, color = C.koral, moods, says = [], bg = "radial-gradient(circle at 50% 45%, #2B1B4F 0%, #0B0A16 75%)" }) => (
  <Shot from={from} to={to} look="face" enter={enter} move={move} first={first} bg={bg}>
    <FaceInner shape={shape} color={color} moods={moods} says={says} />
    <Grade />
  </Shot>
);
const FaceInner: React.FC<{ shape: string; color: string; moods: { at: number; mood: Mood }[]; says: { at: number; text: string; to?: number }[] }> = ({ shape, color, moods, says }) => {
  const { t } = useShot();
  const f = useMemo(() => shapeOf(shape), [shape]);
  const d = useMemo(() => {
    const pr = geoAzimuthalEqualArea().rotate([-geoCentroid(f)[0], -geoCentroid(f)[1]]).fitExtent([[110, 560], [970, 1240]], f);
    return geoPath(pr)(f) ?? "";
  }, [f]);
  const cur = [...moods].filter((m) => m.at <= t).pop() ?? moods[0];
  const changed = ramp(t, cur.at, cur.at + 0.35);
  const bounce = 1 + 0.08 * Math.sin(changed * Math.PI);
  const blink = (t % 2.7) < 0.12 ? 0.1 : 1;
  const look = 14 * Math.sin(t * 0.9);
  const eyeR = cur.mood === "shocked" ? 62 : 52;
  const mouth: Record<Mood, string> = {
    happy: "M -90 0 Q 0 90 90 0",
    shocked: "M -40 10 a 40 50 0 1 0 80 0 a 40 50 0 1 0 -80 0",
    smug: "M -90 20 Q 20 60 90 -10",
    sad: "M -90 50 Q 0 -30 90 50",
    neutral: "M -80 25 L 80 25",
  };
  const bubble = says.filter((s) => s.at <= t && t < (s.to ?? s.at + 2.5)).pop();
  return (
    <svg width={W} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform={`translate(540,900) scale(${bounce}) translate(-540,-900)`}>
        <path d={d} fill={C.tinta} transform="translate(10,16)" opacity={0.6} />
        <path d={d} fill={color} stroke={C.tinta} strokeWidth={8} />
        <path d={d} fill="none" stroke={C.putih} strokeWidth={3} opacity={0.5} />
        {[-110, 110].map((x) => (
          <g key={x} transform={`translate(${540 + x},${860}) scale(1,${blink})`}>
            <ellipse rx={eyeR} ry={eyeR * 1.1} fill={C.putih} stroke={C.tinta} strokeWidth={7} />
            <circle cx={look} cy={cur.mood === "sad" ? 14 : 4} r={eyeR * 0.42} fill={C.tinta} />
            <circle cx={look + 8} cy={-6} r={eyeR * 0.13} fill={C.putih} />
          </g>
        ))}
        <path d={mouth[cur.mood]} transform="translate(540,1000)" fill={cur.mood === "shocked" ? C.tinta : "none"} stroke={C.tinta} strokeWidth={12} strokeLinecap="round" />
      </g>
      {bubble && (
        <foreignObject x={140} y={300} width={800} height={200}>
          <div style={{ background: C.krim, border: `6px solid ${C.tinta}`, borderRadius: 40, padding: "18px 26px", fontFamily: FONT, fontWeight: 800, fontSize: 58, color: C.tinta, textAlign: "center", textTransform: "uppercase", transform: `scale(${ramp(t, bubble.at, bubble.at + 0.25)})` }}>{bubble.text}</div>
        </foreignObject>
      )}
    </svg>
  );
};

// ---------------------------------------------------------------- numbers and diagrams
export const NumbersScene: React.FC<Common & {
  bars?: { text: string; value: number; color?: string; unit?: string }[]; // horizontal bars TO SCALE, grow one by one
  grid?: { total: number; mark: number; color?: string; at?: number; y0?: number; gap?: number; step?: number; r?: number }; // dot grid (y0 / gap / step: optional layout and lighting speed), `mark` dots light up
  bg?: string;
}> = ({ from, to, enter = "rise", move = "push", first, bars, grid, bg = "linear-gradient(180deg, #102A43 0%, #0B0A16 100%)" }) => (
  <Shot from={from} to={to} look="numbers" enter={enter} move={move} first={first} bg={bg}>
    <NumbersInner from={from} bars={bars} grid={grid} />
    <Grade />
  </Shot>
);
const NumbersInner: React.FC<{ from: number; bars?: { text: string; value: number; color?: string; unit?: string }[]; grid?: { total: number; mark: number; color?: string; at?: number; y0?: number; gap?: number; step?: number; r?: number } }> = ({ from, bars, grid }) => {
  const { t } = useShot();
  const max = Math.max(...(bars ?? []).map((b) => b.value), 1);
  return (
    <>
      <Layer depth={0.4}>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 160 * i + ((t * 30) % 160), height: 2, background: "rgba(255,244,224,0.06)" }} />
        ))}
      </Layer>
      {bars?.map((b, i) => {
        const k = ramp(t, from + 0.4 + i * 0.7, from + 1.4 + i * 0.7);
        const y = 640 + i * 190;
        return (
          <div key={i} style={{ position: "absolute", left: 80, top: y, width: 920 }}>
            <div style={{ ...label(54, C.putih), textAlign: "left", opacity: Math.min(1, k * 3) }}>{b.text}</div>
            <div style={{ marginTop: 10, height: 70, width: 920 * (b.value / max) * k, background: b.color ?? C.kunyit, border: `5px solid ${C.tinta}`, borderRadius: 14, boxShadow: "0 8px 20px rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 14, boxSizing: "border-box" }}>
              <span style={{ ...label(48, C.tinta), textShadow: "none" }}>{k > 0.3 ? `${fmt(b.value * k)}${b.unit ? ` ${b.unit}` : ""}` : ""}</span>
            </div>
          </div>
        );
      })}
      {grid && (
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: grid.total }, (_, i) => {
            const cols = 10;
            const x = 140 + (i % cols) * 89;
            const y = (grid.y0 ?? 560) + Math.floor(i / cols) * (grid.gap ?? 89);
            const on = i < grid.mark && t >= (grid.at ?? from + 0.6) + i * (grid.step ?? 0.08);
            const k = ramp(t, from + 0.1 + i * 0.012, from + 0.4 + i * 0.012);
            return <circle key={i} cx={x} cy={y} r={(grid.r ?? 32) * k * (on ? 1.15 : 1)} fill={on ? grid.color ?? C.kunyit : "rgba(255,244,224,0.22)"} stroke={C.tinta} strokeWidth={4} />;
          })}
        </svg>
      )}
    </>
  );
};

// ---------------------------------------------------------------- before / after
export const BeforeAfterScene: React.FC<Common & { at: number; before: React.ReactNode; after: React.ReactNode; beforeText?: string; afterText?: string }> = ({ from, to, enter = "zoom", move = "pull", first, at, before, after, beforeText = "DULU", afterText = "SEKARANG" }) => (
  <Shot from={from} to={to} look="beforeAfter" enter={enter} move={move} first={first}>
    <BeforeAfterInner at={at} before={before} after={after} beforeText={beforeText} afterText={afterText} />
  </Shot>
);
const BeforeAfterInner: React.FC<{ at: number; before: React.ReactNode; after: React.ReactNode; beforeText: string; afterText: string }> = ({ at, before, after, beforeText, afterText }) => {
  const { t } = useShot();
  const k = ramp(t, at, at + 0.9);
  const x = k * W;
  const tag = (text: string, show: number, bg: string) => (
    // on the layout grid (quality gate Q5, owner 9 Dec 2026: Ep033's "GAYA KHAS" sat in the top-left corner): centred
    // on the top label row, the same place as every episode's top <Pill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", opacity: show }}>
      <div style={{ padding: "10px 30px", borderRadius: 999, background: bg, border: `5px solid ${C.tinta}`, ...label(58, C.tinta), textShadow: "none", boxShadow: "0 8px 0 rgba(27,16,40,0.85)" }}>{text}</div>
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", inset: 0 }}>{before}</div>
      {tag(beforeText, 1 - k, C.krim)}
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${W - x}px 0 0)` }}>{after}</div>
      {k > 0.98 && tag(afterText, 1, C.kunyit)}
      {k > 0 && k < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: x - 6, width: 12, background: C.kunyit, boxShadow: `0 0 40px 12px ${C.kunyit}` }} />}
    </>
  );
};

// Storytelling pieces for the scene library (owner, 4 Dec 2026: "a new visual idea every 2-3 s; icons and
// infographics: relief close-up, a route line drawing itself with the ship moving along it, a calendar flipping
// months, little sailors reacting, weather/danger icons, then-vs-now").
//   <ReliefScene>    a carved stone relief panel, close up, with a light sweep; at `liftAt` the carving comes alive
//                    (glows, lifts out of the wall, colour fills in, waves move)
//   <RouteScene>     a map whose route line draws itself through waypoints while a ship/plane icon rides the tip,
//                    stops pop in as the tip passes them
//   <CalendarScene>  a paper calendar flipping month by month (years always written without separators)
//   <Icon>           an icon badge that pops in (storm, wave, wind, compass, calendar, ship, warning, sun, museum,
//                    people, clock, star, map): goes in the text layer (outside the scenes), like Pill and Stamp
// Sailors (crew with reaction faces) and the storm sea are in paper.tsx (<PaperScene kind="storm" crew={...}>).
import { geoDistance, geoInterpolate } from "d3-geo";
import React, { useMemo } from "react";
import { MapView, useProjection, type Camera } from "../components/MapView";
import { useT } from "../components/ui";
import type { LonLat } from "../lib/geo";
import { C, FONT, SHADOW, W } from "../theme";
import { MapPin } from "./scenes";
import { Grade, Layer, Shot, clamp01, lerp, ramp, useShot, type Enter, type Move } from "./shot";

type Common = { from: number; to: number; enter?: Enter; move?: Move; first?: boolean };
const EDGE = "#FDF8EE";

// ---------------------------------------------------------------- relief close-up
export const ReliefScene: React.FC<Common & { subject?: "ship" | "people"; liftAt?: number }> = ({ from, to, enter = "zoom", move = "push", first, subject = "ship", liftAt }) => (
  <Shot from={from} to={to} look="relief" enter={enter} move={move} first={first} amount={0.8} bg="#2B2622">
    <ReliefInner subject={subject} liftAt={liftAt} />
    <Grade tint="rgba(255,176,0,0.16)" />
  </Shot>
);
const STONE = ["#6F685F", "#7A7268", "#655E56", "#736B61"];
const ReliefInner: React.FC<{ subject: "ship" | "people"; liftAt?: number }> = ({ subject, liftAt }) => {
  const { t, p } = useShot();
  const lift = liftAt === undefined ? 0 : ramp(t, liftAt, liftAt + 0.9);
  const sweep = ((t - (liftAt ?? 0)) * 0.35 + p) % 1.4;
  // emboss: a light edge up-left, a dark edge down-right (the carving reads as cut into the stone)
  const carve = (d: string, fill: string, key?: React.Key) => (
    <g key={key}>
      <path d={d} fill="rgba(20,14,10,0.55)" transform="translate(7,9)" />
      <path d={d} fill="rgba(255,240,215,0.35)" transform="translate(-4,-5)" />
      <path d={d} fill={fill} />
    </g>
  );
  const stoneShip = lerp(0, 1, lift);
  const hullFill = `rgb(${Math.round(lerp(110, 139, stoneShip))},${Math.round(lerp(104, 74, stoneShip))},${Math.round(lerp(95, 43, stoneShip))})`;
  const sailFill = `rgb(${Math.round(lerp(122, 255, stoneShip))},${Math.round(lerp(114, 244, stoneShip))},${Math.round(lerp(104, 224, stoneShip))})`;
  return (
    <>
      {/* the wall: andesite blocks with joints, on a slow parallax */}
      <Layer depth={0.6}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 13 }, (_, r) =>
            Array.from({ length: 4 }, (_, c) => {
              const w = 360;
              const x = c * w - (r % 2 ? 180 : 0) - 60;
              return <rect key={`${r}-${c}`} x={x} y={r * 160 - 40} width={w - 10} height={150} rx={10} fill={STONE[(r * 3 + c) % 4]} stroke="#4E4840" strokeWidth={6} />;
            }),
          )}
        </svg>
      </Layer>
      {/* the panel */}
      <Layer depth={0.85}>
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <rect x={60} y={560} width={960} height={760} rx={16} fill="#7C746A" stroke="#57514A" strokeWidth={14} />
          <rect x={95} y={595} width={890} height={690} rx={10} fill="#857C71" stroke="#9A9184" strokeWidth={5} />
          {/* moulding */}
          {Array.from({ length: 11 }, (_, i) => carve(`M ${110 + i * 82} 580 a 30 22 0 0 1 60 0 z`, "#8E857A", `m${i}`))}
          {Array.from({ length: 11 }, (_, i) => carve(`M ${110 + i * 82} 1300 a 30 22 0 0 0 60 0 z`, "#8E857A", `n${i}`))}
          {/* carved waves (clipped to the panel) */}
          <clipPath id="relief-panel"><rect x={95} y={595} width={890} height={690} rx={10} /></clipPath>
          <g clipPath="url(#relief-panel)">
          {[0, 1, 2].map((i) => {
            const off = lift > 0 ? ((t * 40 * (i % 2 ? -1 : 1)) % 120) : 0;
            let d = `M ${120 + off - 120} ${1150 + i * 40}`;
            for (let x = 0; x < 960; x += 60) d += ` q 30 -22 60 0`;
            return <path key={i} d={d} fill="none" stroke={lift > 0 ? `rgba(63,180,214,${0.4 + 0.6 * lift})` : "#6A6258"} strokeWidth={12} strokeLinecap="round" />;
          })}
          </g>
          {subject === "ship" ? (
            <g transform={`translate(540,${1020 - 60 * lift}) scale(${1 + 0.16 * lift}) rotate(${lift * 2 * Math.sin(t * 1.8)})`}>
              {lift > 0 && <ellipse cx={0} cy={150} rx={360} ry={40} fill="rgba(0,0,0,0.35)" opacity={lift} />}
              {/* outrigger */}
              {carve("M -300 70 L 300 70 L 290 84 L -290 84 Z", hullFill)}
              {carve("M -200 40 L -200 78 M 200 40 L 200 78", hullFill)}
              {/* hull */}
              {carve("M -330 -20 Q -300 60 -200 60 L 220 60 Q 320 50 350 -40 Q 300 0 200 0 L -220 0 Q -290 0 -330 -20 Z", hullFill)}
              {/* masts and tanja sails (slanted rectangles) */}
              {carve("M -90 0 L -90 -330 L -78 -330 L -78 0 Z M 90 0 L 90 -300 L 102 -300 L 102 0 Z", hullFill)}
              {carve("M -230 -40 L -100 -330 L 0 -300 L -110 -40 Z", sailFill)}
              {carve("M -20 -40 L 80 -300 L 190 -270 L 90 -40 Z", sailFill)}
              {/* little figures on deck */}
              {[-260, 170, 250].map((x, i) => carve(`M ${x} 0 m -14 0 a 14 14 0 1 1 28 0 a 14 14 0 1 1 -28 0 M ${x - 12} 0 L ${x - 16} 40 L ${x + 16} 40 L ${x + 12} 0 Z`, hullFill, i))}
              {lift > 0 && <path d="M -330 -20 Q -300 60 -200 60 L 220 60 Q 320 50 350 -40" fill="none" stroke={C.kunyit} strokeWidth={8} opacity={lift * (0.6 + 0.4 * Math.sin(t * 5))} style={{ filter: `drop-shadow(0 0 18px ${C.kunyit})` }} />}
            </g>
          ) : (
            <g transform={`translate(540,${980 - 40 * lift}) scale(${1 + 0.12 * lift})`}>
              {[-280, -140, 0, 140, 280].map((x, i) => (
                <g key={i} transform={`translate(${x},${lift > 0 ? 6 * Math.sin(t * 3 + i) : 0})`}>
                  {carve("M -26 -170 a 26 26 0 1 1 52 0 a 26 26 0 1 1 -52 0 M -40 -140 L 40 -140 L 52 60 L -52 60 Z", hullFill)}
                </g>
              ))}
            </g>
          )}
        </svg>
      </Layer>
      {/* raking light sweeping across the stone */}
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(0,0,0,0) ${(sweep - 0.25) * 100}%, rgba(255,214,150,0.28) ${sweep * 100}%, rgba(0,0,0,0) ${(sweep + 0.25) * 100}%)`, mixBlendMode: "screen" }} />
    </>
  );
};

// ---------------------------------------------------------------- route drawing itself, with a moving vehicle
type Stop = { at: LonLat; text: string; dy?: number };
export const RouteScene: React.FC<Common & {
  path: LonLat[]; // waypoints in order (keep the line over the sea: add points around capes)
  draw: [number, number]; // times the line starts and finishes drawing
  stops?: Stop[]; // labelled points; each pops in when the tip passes it (or at the start for the first one)
  center?: LonLat;
  widthKm?: number;
  vehicle?: "ship" | "plane" | "cart" | "car";
  color?: string;
}> = ({ from, to, enter = "wipe", move = "drift", first, path, draw, stops = [], center, widthKm = 14000, vehicle = "ship", color = C.kunyit }) => (
  <Shot from={from} to={to} look="route" enter={enter} move={move} first={first} amount={0.4}>
    <RouteInner path={path} draw={draw} stops={stops} center={center} widthKm={widthKm} vehicle={vehicle} color={color} />
    <Grade tint="rgba(61,219,217,0.10)" />
  </Shot>
);
const RouteInner: React.FC<{ path: LonLat[]; draw: [number, number]; stops: Stop[]; center?: LonLat; widthKm: number; vehicle: "ship" | "plane" | "cart" | "car"; color: string }> = (p) => {
  const { t, p: prog } = useShot();
  const c: LonLat = p.center ?? [p.path.reduce((a, x) => a + x[0], 0) / p.path.length, p.path.reduce((a, x) => a + x[1], 0) / p.path.length];
  const cam: Camera = { lon: c[0], lat: c[1], widthKm: p.widthKm * (1 - 0.08 * prog) };
  return (
    <MapView cam={cam}>
      <RouteLine {...p} t={t} />
    </MapView>
  );
};
const RouteLine: React.FC<{ path: LonLat[]; draw: [number, number]; stops: Stop[]; vehicle: "ship" | "plane" | "cart" | "car"; color: string; t: number }> = ({ path, draw, stops, vehicle, color, t }) => {
  const proj = useProjection();
  // dense great-circle points, then projected
  const geo = useMemo(() => {
    const pts: LonLat[] = [];
    for (let i = 0; i < path.length - 1; i++) {
      const n = Math.max(8, Math.round((geoDistance(path[i], path[i + 1]) * 180) / Math.PI));
      const f = geoInterpolate(path[i], path[i + 1]);
      for (let k = 0; k < n; k++) pts.push(f(k / n) as LonLat);
    }
    pts.push(path[path.length - 1]);
    return pts;
  }, [path]);
  const xy = geo.map((g) => (proj(g) ?? [-9999, -9999]) as [number, number]);
  const cum = [0];
  for (let i = 1; i < xy.length; i++) cum.push(cum[i - 1] + Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]));
  const total = cum[cum.length - 1] || 1;
  const k = ramp(t, draw[0], draw[1]);
  const len = total * k;
  let j = cum.findIndex((v) => v >= len);
  if (j < 1) j = len <= 0 ? 0 : xy.length - 1;
  const seg = j > 0 ? (len - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1]) : 0;
  const head: [number, number] = j > 0 ? [lerp(xy[j - 1][0], xy[j][0], seg), lerp(xy[j - 1][1], xy[j][1], seg)] : xy[0];
  const prev = xy[Math.max(0, j - 1)];
  const ang = (Math.atan2(head[1] - prev[1], head[0] - prev[0]) * 180) / Math.PI;
  const drawn = [...xy.slice(0, Math.max(1, j)), head];
  const d = `M ${drawn.map((q) => q.join(" ")).join(" L ")}`;
  const full = `M ${xy.map((q) => q.join(" ")).join(" L ")}`;
  // when the tip passes a stop: the stop's share of the path
  const stopAt = (s: Stop) => {
    const sp = (proj(s.at) ?? [0, 0]) as [number, number];
    let best = 0;
    xy.forEach((q, i) => {
      if (Math.hypot(q[0] - sp[0], q[1] - sp[1]) < Math.hypot(xy[best][0] - sp[0], xy[best][1] - sp[1])) best = i;
    });
    return lerp(draw[0], draw[1], cum[best] / total);
  };
  const flip = Math.abs(ang) > 90;
  // the vehicle faces left or right and only tilts a little (a ship sailing "up" the screen still sits on the water)
  const tilt = Math.max(-18, Math.min(18, flip ? (ang > 0 ? ang - 180 : ang + 180) : ang));
  return (
    <>
      <path d={full} fill="none" stroke={EDGE} strokeWidth={4} strokeDasharray="4 18" strokeLinecap="round" opacity={0.35} />
      {k > 0 && (
        <>
          <path d={d} fill="none" stroke={color} strokeWidth={26} opacity={0.22} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={C.tinta} strokeWidth={16} opacity={0.6} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {k > 0 && (
        <g transform={`translate(${head[0]},${head[1] + 4 * Math.sin(t * 5)}) rotate(${tilt}) scale(${flip ? -1 : 1},1)`}>
          {vehicle === "ship" ? (
            <g transform="scale(0.55) translate(0,-40)">
              {[1, 2, 3].map((w) => <circle key={w} cx={-150 - w * 45} cy={50} r={10 - w * 2} fill={EDGE} opacity={0.7 - w * 0.18} />)}
              <path d="M -150 0 L 150 0 Q 130 50 90 60 L -100 60 Q -140 40 -150 0 Z" fill="#8B4A2B" stroke={EDGE} strokeWidth={8} />
              <path d="M -16 -200 L -16 -10 L -120 -10 Z M -16 -200 L -16 -40 L 50 -40 Z M 64 -160 L 64 -10 L 150 -10 Z" fill={C.krim} stroke={EDGE} strokeWidth={6} />
              <path d="M -20 -210 l 50 10 l -50 14 z" fill={C.koral} />
            </g>
          ) : vehicle === "cart" ? (
            <g transform="scale(0.5) translate(0,-60)">
              {[1, 2, 3].map((w) => <circle key={w} cx={-170 - w * 40} cy={70} r={11 - w * 2} fill={EDGE} opacity={0.6 - w * 0.15} />)}
              <path d="M -150 -40 L 40 -40 L 40 40 L -150 40 Z" fill="#8B4A2B" stroke={EDGE} strokeWidth={8} />
              <path d="M -150 -40 Q -95 -110 40 -40 Z" fill={C.krim} stroke={EDGE} strokeWidth={7} />
              <path d="M 40 10 L 100 10" stroke={EDGE} strokeWidth={8} />
              <path d="M 95 -10 Q 120 -50 160 -45 L 190 -75 L 200 -45 L 230 -40 Q 240 -10 215 5 L 215 70 L 195 70 L 185 20 L 130 20 L 120 70 L 100 70 L 100 20 Z" fill="#5A3A2A" stroke={EDGE} strokeWidth={7} strokeLinejoin="round" />
              <circle cx={-110} cy={50} r={36} fill="#C9A15B" stroke={EDGE} strokeWidth={8} />
              <circle cx={-110} cy={50} r={10} fill={EDGE} />
              <circle cx={0} cy={50} r={36} fill="#C9A15B" stroke={EDGE} strokeWidth={8} />
              <circle cx={0} cy={50} r={10} fill={EDGE} />
            </g>
          ) : vehicle === "car" ? (
            <g transform="scale(0.5) translate(0,-40)">
              {[1, 2, 3].map((w) => <circle key={w} cx={-170 - w * 40} cy={40} r={11 - w * 2} fill={EDGE} opacity={0.6 - w * 0.15} />)}
              <path d="M -150 30 L -140 -20 Q -120 -35 -80 -35 L -50 -85 Q -40 -95 -20 -95 L 60 -95 Q 80 -95 90 -80 L 120 -35 Q 150 -30 155 0 L 155 30 Z" fill={C.koral} stroke={EDGE} strokeWidth={8} strokeLinejoin="round" />
              <path d="M -40 -75 L 55 -75 L 85 -38 L -65 -38 Z" fill="#BEE6F2" stroke={EDGE} strokeWidth={6} />
              <circle cx={-90} cy={35} r={32} fill="#2A2438" stroke={EDGE} strokeWidth={8} />
              <circle cx={90} cy={35} r={32} fill="#2A2438" stroke={EDGE} strokeWidth={8} />
            </g>
          ) : (
            <g transform="scale(0.6)">
              <path d="M -120 0 L 110 -12 Q 150 0 110 12 Z M -10 -6 L -60 -110 L -30 -110 L 50 -6 Z M -10 6 L -60 110 L -30 110 L 50 6 Z M -110 -2 L -140 -50 L -120 -50 L -80 -2 Z" fill={C.krim} stroke={C.tinta} strokeWidth={6} />
            </g>
          )}
        </g>
      )}
      {/* labels last, so the vehicle never hides a name */}
      {stops.map((s, i) => (
        <MapPin key={i} at={s.at} text={s.text} from={i === 0 ? draw[0] - 0.3 : stopAt(s)} dy={s.dy ?? (i % 2 ? 95 : -95)} />
      ))}
    </>
  );
};

// ---------------------------------------------------------------- calendar flipping months
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export const CalendarScene: React.FC<Common & {
  start: [number, number]; // [month 1-12, year]
  end: [number, number];
  flip: [number, number]; // times the flipping starts and ends
  color?: string;
}> = ({ from, to, enter = "rise", move = "push", first, start, end, flip, color = C.koral }) => (
  <Shot from={from} to={to} look="calendar" enter={enter} move={move} first={first} amount={0.6} bg="radial-gradient(circle at 50% 42%, #3A2A5E 0%, #120D22 75%)">
    <CalendarInner start={start} end={end} flip={flip} color={color} />
    <Grade />
  </Shot>
);
const Page: React.FC<{ m: number; y: number; color: string; style?: React.CSSProperties }> = ({ m, y, color, style }) => (
  <div style={{ position: "absolute", left: 190, top: 640, width: 700, height: 620, borderRadius: 26, background: C.krim, border: `8px solid ${C.tinta}`, overflow: "hidden", boxShadow: "14px 20px 0 rgba(0,0,0,0.35)", transformOrigin: "50% 0%", backfaceVisibility: "hidden", ...style }}>
    <div style={{ height: 190, background: color, borderBottom: `8px solid ${C.tinta}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 84, color: C.putih, textTransform: "uppercase", textShadow: SHADOW, lineHeight: 1 }}>{BULAN[m - 1]}</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 58, color: C.tinta, lineHeight: 1.1 }}>{String(y)}</div>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 14, padding: 30 }}>
      {Array.from({ length: 28 }, (_, i) => (
        <div key={i} style={{ height: 70, borderRadius: 12, background: (i * 7 + m) % 9 === 0 ? `${C.kunyit}` : "rgba(27,16,40,0.10)" }} />
      ))}
    </div>
  </div>
);
const CalendarInner: React.FC<{ start: [number, number]; end: [number, number]; flip: [number, number]; color: string }> = ({ start, end, flip, color }) => {
  const t = useT();
  const n = (end[1] - start[1]) * 12 + (end[0] - start[0]);
  const pos = ramp(t, flip[0], flip[1], (x) => x) * n;
  const i = Math.min(n, Math.floor(pos));
  const f = n === 0 || i >= n ? 0 : pos - i; // 0..1 flip of the current page
  const month = (k: number) => {
    const z = start[0] - 1 + k;
    return [(z % 12) + 1, start[1] + Math.floor(z / 12)] as [number, number];
  };
  const [m0, y0] = month(i);
  const [m1, y1] = month(Math.min(n, i + 1));
  const turn = clamp01(f / 0.6);
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 1800 }}>
      {/* rings */}
      <Layer depth={1}>
        <Page m={m1} y={y1} color={color} />
        <Page m={m0} y={y0} color={color} style={{ transform: `rotateX(${turn * 175}deg)`, opacity: turn > 0.98 ? 0 : 1 }} />
        <svg width={W} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[290, 440, 640, 790].map((x) => <rect key={x} x={x} y={600} width={26} height={80} rx={13} fill="#C9C2D8" stroke={C.tinta} strokeWidth={6} />)}
        </svg>
      </Layer>
    </div>
  );
};

// ---------------------------------------------------------------- icons (text layer, like Pill / Stamp)
export type IconKind = "storm" | "wave" | "wind" | "compass" | "calendar" | "ship" | "warning" | "sun" | "museum" | "people" | "clock" | "star" | "map";
const GLYPH: Record<IconKind, React.ReactNode> = {
  storm: (
    <>
      <path d="M -50 -5 a 28 28 0 0 1 20 -45 a 36 36 0 0 1 66 8 a 24 24 0 0 1 14 43 z" fill="#8A93B8" stroke={C.tinta} strokeWidth={7} />
      <path d="M 2 0 L -16 34 L 2 34 L -10 62 L 24 22 L 6 22 L 18 0 Z" fill={C.kunyit} stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" />
    </>
  ),
  wave: <path d="M -60 20 q 20 -50 50 -30 q -24 6 -16 30 q 20 -16 40 0 q 20 16 46 0 l 0 34 l -120 0 z" fill="#3FB4D6" stroke={C.tinta} strokeWidth={7} strokeLinejoin="round" />,
  wind: <path d="M -56 -20 h 70 a 18 18 0 1 0 -18 -18 M -56 6 h 96 a 18 18 0 1 1 -18 18 M -56 32 h 50" fill="none" stroke={C.tinta} strokeWidth={10} strokeLinecap="round" />,
  compass: (
    <>
      <circle r={50} fill={C.putih} stroke={C.tinta} strokeWidth={7} />
      <path d="M 0 -40 L 14 0 L 0 40 L -14 0 Z" fill={C.koral} stroke={C.tinta} strokeWidth={5} />
    </>
  ),
  calendar: (
    <>
      <rect x={-50} y={-44} width={100} height={92} rx={12} fill={C.putih} stroke={C.tinta} strokeWidth={7} />
      <rect x={-50} y={-44} width={100} height={28} rx={8} fill={C.koral} stroke={C.tinta} strokeWidth={7} />
      <path d="M -24 6 h 14 M 6 6 h 14 M -24 28 h 14 M 6 28 h 14" stroke={C.tinta} strokeWidth={9} strokeLinecap="round" />
    </>
  ),
  ship: (
    <>
      <path d="M -58 14 L 58 14 Q 50 40 32 44 L -38 44 Q -54 34 -58 14 Z" fill="#8B4A2B" stroke={C.tinta} strokeWidth={6} />
      <path d="M -6 10 L -6 -56 L -48 10 Z M 6 10 L 6 -44 L 44 10 Z" fill={C.krim} stroke={C.tinta} strokeWidth={6} strokeLinejoin="round" />
    </>
  ),
  warning: (
    <>
      <path d="M 0 -54 L 58 46 L -58 46 Z" fill={C.kunyit} stroke={C.tinta} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 0 -18 L 0 14 M 0 30 L 0 32" stroke={C.tinta} strokeWidth={11} strokeLinecap="round" />
    </>
  ),
  sun: (
    <>
      {Array.from({ length: 8 }, (_, i) => <path key={i} d="M 0 -42 L 0 -58" stroke={C.kunyit} strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 45})`} />)}
      <circle r={30} fill={C.kunyit} stroke={C.tinta} strokeWidth={7} />
    </>
  ),
  museum: <path d="M -56 -16 L 0 -52 L 56 -16 Z M -46 -10 h 92 M -40 -6 v 40 M -14 -6 v 40 M 14 -6 v 40 M 40 -6 v 40 M -56 42 h 112" fill={C.krim} stroke={C.tinta} strokeWidth={8} strokeLinejoin="round" />,
  people: (
    <>
      {[-30, 30].map((x) => (
        <g key={x} transform={`translate(${x},0)`}>
          <circle cy={-24} r={18} fill="#C68A5E" stroke={C.tinta} strokeWidth={6} />
          <path d="M -24 46 Q -24 2 0 2 Q 24 2 24 46 Z" fill={x < 0 ? C.koral : C.toska} stroke={C.tinta} strokeWidth={6} />
        </g>
      ))}
    </>
  ),
  clock: (
    <>
      <circle r={50} fill={C.putih} stroke={C.tinta} strokeWidth={7} />
      <path d="M 0 0 L 0 -32 M 0 0 L 22 12" stroke={C.tinta} strokeWidth={9} strokeLinecap="round" />
    </>
  ),
  star: <path d="M 0 -56 L 16 -18 L 56 -16 L 24 10 L 34 50 L 0 28 L -34 50 L -24 10 L -56 -16 L -16 -18 Z" fill={C.kunyit} stroke={C.tinta} strokeWidth={7} strokeLinejoin="round" />,
  map: <path d="M -54 -40 L -18 -52 L 18 -40 L 54 -52 L 54 40 L 18 52 L -18 40 L -54 52 Z M -18 -52 L -18 40 M 18 -40 L 18 52" fill="#9BD3A0" stroke={C.tinta} strokeWidth={7} strokeLinejoin="round" />,
};
// (owner, 6 Dec 2026: "simbol bulet ... gausah pake itu aja") the round icon badges are off: Icon draws nothing, in
// every episode. Undo: delete the next line.
const ICONS_OFF = true;
export const Icon: React.FC<{ kind: IconKind; x: number; y: number; from: number; to: number; size?: number; bg?: string; shake?: boolean }> = ({ kind, x, y, from, to, size = 150, bg = C.krim, shake }) => {
  const t = useT();
  if (ICONS_OFF) return null;
  if (t < from || t > to) return null;
  const k = ramp(t, from, from + 0.35);
  const out = ramp(t, to - 0.2, to);
  const s = (k < 1 ? 1.25 * Math.sin((k * Math.PI) / 1.6) : 1) * (1 - out);
  const bob = 6 * Math.sin((t - from) * 3);
  const wob = shake ? 6 * Math.sin((t - from) * 18) : 2 * Math.sin((t - from) * 2);
  return (
    <svg width={size} height={size} viewBox="-80 -80 160 160" style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + bob, transform: `scale(${s}) rotate(${wob}deg)`, overflow: "visible" }}>
      <circle r={74} fill={bg} stroke={C.tinta} strokeWidth={7} />
      <circle r={74} fill="none" stroke={EDGE} strokeWidth={3} opacity={0.6} />
      {GLYPH[kind]}
    </svg>
  );
};

// Weekly compilation extras (P-1208-b item 2 v2, owner 8 Dec 2026 ~20:30; shared/OWNER_RULES.md K3/K4).
// One data-driven composition, rendered by ci/compilation.mjs with --props: a 10-15 s voiced extra built from the
// scene library (map zoom, flag reveal, timeline, numbers), a new visual every 2-3 s, and every flag the voice names
// big on screen for the whole line. Also used for the outro (a flag reveal of the week's flags).
// Flags come from the channel's own flag set (the renderer passes a public folder with flags/<iso2>.svg + maps/).
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { usePop, useT } from "../components/ui";
import { Grade, MapZoomScene, NumbersScene, Shot, TimelineScene, useShot, type Enter } from "../scenes";
import { C, FONT, SHADOW, W } from "../theme";

export type XFlag = { iso2: string; label?: string };
export type XBeat = {
  from: number;
  to: number;
  look: "flags" | "map" | "timeline" | "numbers";
  flags: XFlag[]; // the flags the line names: always on screen during this beat
  screen?: string; // short on-screen text
  target?: [number, number];
  endKm?: number;
  highlight?: string[]; // ISO3
  events?: { year: number; text: string; at?: number }[];
  bars?: { text: string; value: number; color?: string; unit?: string }[];
};
export type CompilationExtraProps = { seconds: number; beats: XBeat[]; title?: string; left?: string };

const ENTERS: Enter[] = ["zoom", "slide", "rise", "wipe", "iris"];

const BigFlag: React.FC<{ f: XFlag; w: number; at: number; tilt: number }> = ({ f, w, at, tilt }) => {
  const k = usePop(at, 11);
  const { t } = useShot();
  const sway = Math.sin(t * 1.6 + tilt * 3) * 1.6;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `scale(${0.4 + 0.6 * k}) rotate(${tilt + sway}deg)`, opacity: Math.min(1, k * 1.6) }}>
      <Img src={staticFile(`flags/${f.iso2}.svg`)} style={{ width: w, height: (w * 3) / 4, borderRadius: 18, border: `8px solid ${C.putih}`, boxShadow: "0 14px 0 rgba(27,16,40,0.85), 0 26px 50px rgba(0,0,0,0.5)", objectFit: "cover" }} />
      {f.label && <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: Math.max(46, w / 11), color: C.putih, textShadow: SHADOW, textTransform: "uppercase", textAlign: "center", maxWidth: w + 80 }}>{f.label}</div>}
    </div>
  );
};

// the flag reveal: the named flags fill the frame (one huge, two stacked, more in a grid)
const FlagsScene: React.FC<{ b: XBeat; enter: Enter; first: boolean }> = ({ b, enter, first }) => {
  const n = b.flags.length;
  const w = n <= 1 ? 860 : n === 2 ? 640 : 430;
  return (
    <Shot from={b.from} to={b.to} look="title" enter={enter} move="push" first={first} bg="radial-gradient(ellipse at 50% 40%, #2A1B4A 0%, #0B0A16 75%)">
      {/* moving light rays behind the flags */}
      <RaysBg />
      <div style={{ position: "absolute", left: 0, right: 0, top: n <= 2 ? 330 : 380, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: n <= 2 ? 70 : 50, padding: "0 50px", flexDirection: n === 2 ? "column" : "row", alignItems: "center" }}>
        {b.flags.map((f, i) => (
          <BigFlag key={i} f={f} w={w} at={b.from + 0.05 + i * 0.25} tilt={i % 2 ? 2 : -2} />
        ))}
      </div>
      <Grade />
    </Shot>
  );
};
const RaysBg: React.FC = () => {
  const { t } = useShot();
  return (
    <div style={{ position: "absolute", left: W / 2 - 1400, top: 820 - 1400, width: 2800, height: 2800, transform: `rotate(${t * 9}deg)`, background: "repeating-conic-gradient(from 0deg, rgba(255,176,0,0.10) 0deg 9deg, rgba(0,0,0,0) 9deg 22deg)" }} />
  );
};

// the scenes on the 1080x1920 plane (the vertical picture in the middle of the wide frame)
const Plane: React.FC<{ beats: XBeat[] }> = ({ beats }) => (
  <AbsoluteFill style={{ background: C.angkasa }}>
    {beats.map((b, i) => {
      const enter = ENTERS[i % ENTERS.length];
      const first = i === 0;
      if (b.look === "flags") return <FlagsScene key={i} b={b} enter={enter} first={first} />;
      if (b.look === "map") return <MapZoomScene key={i} from={b.from} to={b.to} first={first} enter={enter} target={b.target ?? [0, 20]} startKm={9000} endKm={b.endKm ?? 2500} zoomShare={0.85} highlight={b.highlight ?? []} />;
      if (b.look === "timeline") return <TimelineScene key={i} from={b.from} to={b.to} first={first} enter={enter} events={b.events ?? []} />;
      return <NumbersScene key={i} from={b.from} to={b.to} first={first} enter={enter} bars={b.bars ?? []} />;
    })}
  </AbsoluteFill>
);

// wide 1920x1080 (owner K3/K4, 8 Dec 2026): the scene in the middle; LEFT the flags the voice names, big; RIGHT the key
// words, big. Everything moves (rays behind, pop-ins, a slow sway); never a still card.
const SIDE = 1920 / 2 - 1080 * (1080 / 1920) / 2; // 656 px each side
const beatAt = (beats: XBeat[], t: number) => beats.find((b) => t >= b.from && t < b.to) ?? beats[beats.length - 1];
const SideFlags: React.FC<{ b: XBeat; title: string }> = ({ b, title }) => {
  const k = usePop(b.from, 12);
  const t = useT();
  const n = b.flags.length;
  const w = n <= 1 ? 470 : n === 2 ? 330 : 250;
  if (!n)
    return <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 76, color: C.kunyit, textShadow: SHADOW, textTransform: "uppercase", textAlign: "center", lineHeight: 1.05, padding: "0 40px", transform: `scale(${0.6 + 0.4 * k})` }}>{title}</div>;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 34, padding: "0 30px" }}>
      {b.flags.map((f, i) => {
        const ki = usePopSafe(b.from + 0.12 * i);
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transform: `scale(${0.5 + 0.5 * ki}) rotate(${Math.sin(t * 1.4 + i) * 1.5}deg)`, opacity: Math.min(1, ki * 1.5) }}>
            <Img src={staticFile(`flags/${f.iso2}.svg`)} style={{ width: w, height: (w * 3) / 4, borderRadius: 16, border: `7px solid ${C.putih}`, boxShadow: "0 12px 0 rgba(27,16,40,0.85), 0 24px 46px rgba(0,0,0,0.5)", objectFit: "cover" }} />
            {f.label && <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: n <= 1 ? 54 : 40, color: C.putih, textShadow: SHADOW, textTransform: "uppercase", textAlign: "center", maxWidth: w + 60 }}>{f.label}</div>}
          </div>
        );
      })}
    </div>
  );
};
// usePop is a hook: one per flag slot, always called (max 4 flags)
const usePopSafe = (at: number) => usePop(at, 12);
const SideText: React.FC<{ text: string; from: number }> = ({ text, from }) => {
  const k = usePop(from, 13);
  return (
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: text.length > 18 ? 70 : 88, color: C.putih, textShadow: SHADOW, textTransform: "uppercase", textAlign: "center", lineHeight: 1.05, padding: "0 46px", transform: `scale(${0.6 + 0.4 * k}) translateY(${(1 - k) * 30}px)`, opacity: Math.min(1, k * 1.5) }}>
      {text}
    </div>
  );
};
export const CompilationExtra: React.FC<CompilationExtraProps> = ({ beats, title = "", left = "" }) => {
  const t = useT();
  const b = beatAt(beats, t);
  // the screen text stays until the next one (a beat without text keeps the last one, or the title)
  const shown = [...beats].filter((x) => x.from <= t && x.screen).pop();
  const textFrom = shown ? shown.from : 0;
  const drift = interpolate(t, [0, 30], [0, 60]);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #2A1B4A 0%, #0B0A16 80%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 960 - 1500, top: 540 - 1500, width: 3000, height: 3000, transform: `rotate(${t * 6 + drift}deg)`, background: "repeating-conic-gradient(from 0deg, rgba(255,176,0,0.07) 0deg 8deg, rgba(0,0,0,0) 8deg 20deg)" }} />
      <div style={{ position: "absolute", left: SIDE, top: 0, width: 1080, height: 1920, transform: "scale(0.5625)", transformOrigin: "0 0", boxShadow: "0 0 80px rgba(0,0,0,0.7)" }}>
        <Plane beats={beats} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: SIDE, height: 1080, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {b.look === "flags" ? <SideText key={`l${beats.indexOf(b)}`} text={left || title} from={b.from} /> : <SideFlags key={`f${beats.indexOf(b)}`} b={b} title={title} />}
      </div>
      <div style={{ position: "absolute", right: 0, top: 0, width: SIDE, height: 1080, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <SideText key={`r${textFrom}`} text={shown?.screen ?? title} from={textFrom} />
      </div>
    </AbsoluteFill>
  );
};

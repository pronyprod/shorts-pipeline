// Scene library core (owner, 3 Dec 2026: "more varied, richer, fluid"). A <Shot> is one scene of an episode:
//   - it is visible from `from` to `to` (seconds), with an eased transition of TRANS seconds into the next shot
//     (no hard static cuts: the next shot zooms / slides / rises / wipes / irises in over the previous one);
//   - its camera never stands still: `move` (push, pull, panL, panR, rise, drift) plus a slow breathing drift;
//   - a shot longer than 6.5 s cuts to a new view by itself (views.ts: camera move + another light); `cuts` puts those
//     cuts on words (owner 21 Dec 2026: the picture changes at least every ~7 s by design);
//   - children can sit on <Layer depth> planes for parallax (depth 0.3 = far, 1 = the shot's own plane, 1.3 = near).
// `look` names the scene type (map, split, timeline, paper, face, numbers, beforeAfter, ...). The episode check
// (scripts/scene-check.mjs) counts looks: 4-6 different ones per episode, never the same look twice in a row.
import React, { createContext, useContext } from "react";
import { Easing, interpolate, staticFile } from "remotion";
import { useT } from "../components/ui";
import { C, H, W } from "../theme";
import { viewAt, viewCuts, viewFrame, viewLight } from "./views";

export type Look = "map" | "split" | "timeline" | "paper" | "face" | "numbers" | "beforeAfter" | "title" | "relief" | "route" | "calendar";
export type Enter = "zoom" | "slide" | "rise" | "wipe" | "iris" | "fade";
export type Move = "push" | "pull" | "panL" | "panR" | "rise" | "drift";

export const TRANS = 0.5; // seconds of overlap between two shots
const ease = Easing.inOut(Easing.cubic);
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ramp = (t: number, a: number, b: number, e = ease) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export type Cam = { x: number; y: number; s: number; r: number };
type ShotState = { t: number; from: number; to: number; p: number; cam: Cam };
const ShotCtx = createContext<ShotState>({ t: 0, from: 0, to: 1, p: 0, cam: { x: 0, y: 0, s: 1, r: 0 } });
/** inside a Shot: t (episode seconds), p (0..1 through the shot), cam (current camera offset) */
export const useShot = () => useContext(ShotCtx);

const camOf = (move: Move, p: number, t: number, amount: number): Cam => {
  const a = amount;
  const breathe = { x: 10 * Math.sin(t * 0.55), y: 7 * Math.cos(t * 0.42), r: 0.25 * Math.sin(t * 0.3) };
  const base: Cam = { x: 0, y: 0, s: 1.02, r: 0 };
  if (move === "push") base.s = 1 + 0.1 * a * p;
  if (move === "pull") base.s = 1 + 0.1 * a * (1 - p);
  if (move === "panL") (base.x = 70 * a * (0.5 - p)), (base.s = 1.08);
  if (move === "panR") (base.x = -70 * a * (0.5 - p)), (base.s = 1.08);
  if (move === "rise") (base.y = 60 * a * (0.5 - p)), (base.s = 1.07);
  if (move === "drift") base.s = 1.04 + 0.03 * a * p;
  return { x: base.x + breathe.x, y: base.y + breathe.y, s: base.s, r: base.r + breathe.r };
};

/** the "sun" light of a view (views.ts): brighter picture under a warm spotlight; k = 0..1 how far it is on */
const Sun: React.FC<{ k: number }> = ({ k }) => (
  <>
    <div style={{ position: "absolute", inset: 0, opacity: k, mixBlendMode: "multiply", background: "radial-gradient(ellipse 75% 55% at 50% 46%, rgb(255,214,140) 0%, rgb(255,176,76) 45%, rgb(200,64,36) 100%)" }} />
    <div style={{ position: "absolute", inset: 0, opacity: k, mixBlendMode: "screen", background: "linear-gradient(180deg, rgb(110,46,0) 0%, rgb(0,0,0) 77%)" }} />
  </>
);

export const Shot: React.FC<{
  from: number;
  to: number;
  look: Look;
  enter?: Enter;
  move?: Move;
  amount?: number; // camera move strength (1 = normal)
  bg?: string;
  backdrop?: boolean; // the rich <Backdrop> under a `bg` shot (default on; quality gate Q4, 9 Dec 2026)
  first?: boolean; // the first shot of the episode: no transition in
  cuts?: number[]; // seconds where the view changes (best on a word); a gap over 6.5 s is cut anyway
  children: React.ReactNode;
}> = ({ from, to, enter = "zoom", move = "push", amount = 1, bg, backdrop = true, first = false, cuts, children }) => {
  const t = useT();
  const start = first ? from : from - TRANS / 2;
  const end = to + TRANS / 2;
  if (t < start || t > end) return null;
  const p = clamp01((t - start) / (end - start));
  const base = camOf(move, p, t, amount);
  const view = viewAt(t, viewCuts(from, to, cuts));
  const k = ease(view.k);
  const [was, now] = [viewFrame(Math.max(0, view.i - 1)), viewFrame(view.i)];
  const kick = view.i > 0 ? Math.sin(Math.PI * view.k) : 0; // a short push while the view changes, so it reads as a cut
  const sun = lerp(viewLight(Math.max(0, view.i - 1)) === "sun" ? 1 : 0, viewLight(view.i) === "sun" ? 1 : 0, k);
  const cam: Cam = { x: base.x, y: base.y + lerp(was.y, now.y, k), s: base.s * lerp(was.s, now.s, k) * (1 + 0.05 * kick), r: base.r };
  const e = first ? 1 : ramp(t, from - TRANS / 2, from + TRANS / 2);
  // the incoming shot covers the outgoing one, so only the incoming side animates
  let style: React.CSSProperties = {};
  if (enter === "zoom") style = { opacity: e, transform: `scale(${lerp(1.35, 1, e)})` };
  if (enter === "fade") style = { opacity: e };
  if (enter === "slide") style = { transform: `translateX(${(1 - e) * W}px)` };
  if (enter === "rise") style = { transform: `translateY(${(1 - e) * H}px)` };
  if (enter === "wipe") style = { clipPath: `inset(0 ${(1 - e) * 100}% 0 0)` };
  if (enter === "iris") style = { clipPath: `circle(${e * 125}% at 50% 46%)` };
  // the outgoing shot keeps moving a little faster while it is covered (motion blur feel without a blur filter)
  const out = ramp(t, to - TRANS / 2, to + TRANS / 2);
  const camOut = { ...cam, s: cam.s * (1 + 0.08 * out) };
  return (
    <ShotCtx.Provider value={{ t, from, to, p, cam: camOut }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: bg, ...style }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${camOut.x}px, ${camOut.y}px) scale(${camOut.s}) rotate(${camOut.r}deg)`,
            transformOrigin: "50% 46%",
            ...(sun > 0 ? { filter: `brightness(${lerp(1, 1.8, sun)})` } : {}),
          }}
        >
          {bg && backdrop && <Backdrop seed={Math.round(from * 7)} />}
          {children}
        </div>
        {sun > 0 && <Sun k={sun} />}
      </div>
    </ShotCtx.Provider>
  );
};

/** a parallax plane inside a Shot: depth < 1 moves less than the camera (far), > 1 more (near) */
export const Layer: React.FC<{ depth: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ depth, children, style }) => {
  const { cam } = useShot();
  const d = depth - 1;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.x * d * 1.6}px, ${cam.y * d * 1.6}px) scale(${1 + (cam.s - 1) * d})`, transformOrigin: "50% 46%", ...style }}>
      {children}
    </div>
  );
};

/** soft vignette + light leak, drawn over a shot to give it depth (cheap: two gradients) */
export const Grade: React.FC<{ tint?: string; strength?: number }> = ({ tint = "rgba(255,176,0,0.10)", strength = 1 }) => {
  const { t } = useShot();
  const leak = 0.5 + 0.5 * Math.sin(t * 0.7);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${30 + 40 * leak}% 18%, ${tint} 0%, rgba(0,0,0,0) 55%)`, opacity: strength }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)", opacity: strength }} />
    </>
  );
};

/**
 * The floor for every background (owner 9 Dec 2026, quality gate Q4: "no plain or empty backgrounds: texture, depth,
 * light, layers/parallax; a flat gradient alone fails"). Drawn automatically under every Shot that has a `bg`, and
 * usable in an episode's own panels: far soft light blobs (parallax), a stone/paper texture (public/textures/grain.png,
 * our own, scripts/make-texture.mjs), contour lines (middle plane) and a slow light sweep. It is only the floor: the
 * episode still puts an ON-TOPIC background on top (cave wall, sea, city... see STYLE_GUIDE.md).
 */
export const Backdrop: React.FC<{ seed?: number; tint?: string; accent?: string; texture?: number }> = ({ seed = 1, tint = C.kunyit, accent = C.toska, texture = 0.26 }) => {
  const { t, cam } = useShot();
  const par = (d: number): React.CSSProperties => ({
    position: "absolute",
    inset: -160,
    transform: `translate(${cam.x * (d - 1) * 1.6}px, ${cam.y * (d - 1) * 1.6}px)`,
  });
  const r = (i: number) => ((Math.sin((seed + 1) * 12.9898 + i * 78.233) * 43758.5453) % 1 + 1) % 1;
  const blobs = [0, 1, 2, 3, 4].map((i) => ({
    x: 120 + r(i) * 840 + 60 * Math.sin(t * (0.18 + 0.05 * i) + i),
    y: 200 + r(i + 9) * 1500 + 50 * Math.cos(t * (0.15 + 0.04 * i) + i * 2),
    s: 420 + r(i + 17) * 380,
    c: i % 2 ? accent : tint,
  }));
  const sweep = ((t * 0.08 + r(3)) % 1.4) - 0.2;
  return (
    <>
      <div style={par(0.45)}>
        {blobs.map((b, i) => (
          <div key={i} style={{ position: "absolute", left: b.x - b.s / 2 + 160, top: b.y - b.s / 2 + 160, width: b.s, height: b.s, borderRadius: "50%", background: `radial-gradient(circle, ${b.c}3A 0%, ${b.c}14 38%, ${b.c}00 70%)`, mixBlendMode: "screen" }} />
        ))}
      </div>
      <div style={{ ...par(0.7), backgroundImage: `url(${staticFile("textures/grain.png")})`, backgroundSize: "700px 700px", backgroundPosition: `${r(5) * 700}px ${r(6) * 700}px`, opacity: texture, mixBlendMode: "overlay" }} />
      <svg style={{ ...par(0.85), width: W + 320, height: H + 320 }} viewBox={`0 0 ${W + 320} ${H + 320}`}>
        {Array.from({ length: 16 }, (_, i) => {
          const y0 = 60 + i * 135;
          const a = 26 + 18 * r(i + 30);
          const k = 0.004 + 0.003 * r(i + 40);
          const ph = r(i + 50) * 6.28 + t * 0.12;
          const d = Array.from({ length: 29 }, (_, j) => `${j ? "L" : "M"}${j * 50} ${(y0 + a * Math.sin(j * 50 * k + ph)).toFixed(1)}`).join(" ");
          return <path key={i} d={d} fill="none" stroke="rgba(255,244,224,0.09)" strokeWidth={3} />;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 44%, rgba(0,0,0,0) 48%, rgba(5,3,12,0.62) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${(sweep - 0.18) * 100}%, rgba(255,236,200,0.10) ${sweep * 100}%, rgba(255,255,255,0) ${(sweep + 0.18) * 100}%)` }} />
    </>
  );
};

// Scene library core (owner, 3 Dec 2026: "more varied, richer, fluid"). A <Shot> is one scene of an episode:
//   - it is visible from `from` to `to` (seconds), with an eased transition of TRANS seconds into the next shot
//     (no hard static cuts: the next shot zooms / slides / rises / wipes / irises in over the previous one);
//   - its camera never stands still: `move` (push, pull, panL, panR, rise, drift) plus a slow breathing drift;
//   - children can sit on <Layer depth> planes for parallax (depth 0.3 = far, 1 = the shot's own plane, 1.3 = near).
// `look` names the scene type (map, split, timeline, paper, face, numbers, beforeAfter, ...). The episode check
// (scripts/scene-check.mjs) counts looks: 4-6 different ones per episode, never the same look twice in a row.
import React, { createContext, useContext } from "react";
import { Easing, interpolate } from "remotion";
import { useT } from "../components/ui";
import { H, W } from "../theme";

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

export const Shot: React.FC<{
  from: number;
  to: number;
  look: Look;
  enter?: Enter;
  move?: Move;
  amount?: number; // camera move strength (1 = normal)
  bg?: string;
  first?: boolean; // the first shot of the episode: no transition in
  children: React.ReactNode;
}> = ({ from, to, enter = "zoom", move = "push", amount = 1, bg, first = false, children }) => {
  const t = useT();
  const start = first ? from : from - TRANS / 2;
  const end = to + TRANS / 2;
  if (t < start || t > end) return null;
  const p = clamp01((t - start) / (end - start));
  const cam = camOf(move, p, t, amount);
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
          }}
        >
          {children}
        </div>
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

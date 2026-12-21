// Views inside one scene (owner 21 Dec 2026: "vary the picture at least every ~7 s by design"). 15-17 Dec: Ep041,
// Ep042 and Ep044 were good episodes, parked because one long scene kept the same picture for 10-14 s (rule: max 9 s,
// ci/video-looks.mjs). A <Shot> longer than MAX_VIEW seconds now cuts to a new view by itself: a quick camera move to
// another framing plus a clearly different light. Pure maths, tested by ci/test/fakta-views.test.mjs.
export const MAX_VIEW = 6.5; // seconds one view may last
export const VIEW_CUT = 0.4; // seconds the move to the next view takes
const EDGE = 1.5; // no cut this close to the start or end of the scene

/** when the scene [from, to] changes view. `wanted` = the episode's own cuts (on words); long gaps are cut anyway. */
export const viewCuts = (from: number, to: number, wanted: number[] = []): number[] => {
  const own = wanted.filter((c) => c >= from + EDGE && c <= to - EDGE).sort((a, b) => a - b);
  const points = [from, ...own, to];
  const cuts: number[] = [];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const n = Math.ceil((b - a) / MAX_VIEW - 1e-9);
    for (let j = 1; j < n; j++) cuts.push(a + ((b - a) * j) / n);
    if (i < points.length - 1) cuts.push(b);
  }
  return cuts;
};

/** the view on screen at t: i = its number, k = 0..1 how far the move into it is (1 = settled) */
export const viewAt = (t: number, cuts: number[]): { i: number; k: number } => {
  let i = 0;
  while (i < cuts.length && t >= cuts[i] - VIEW_CUT / 2) i++;
  return { i, k: i === 0 ? 1 : Math.max(0, Math.min(1, (t - (cuts[i - 1] - VIEW_CUT / 2)) / VIEW_CUT)) };
};

export type ViewLight = "plain" | "sun";
/** the light of view number i; neighbours always differ. "sun" multiplies (spotlight), so it raises the contrast: a
 *  flat colour wash and a cool light both pushed real frames under the gate's contrast minimum (measured 21 Dec 2026) */
export const viewLight = (i: number): ViewLight => (i % 2 ? "sun" : "plain");
/** the framing of view number i (small on purpose: labels up to x 70-1010 stay inside the picture) */
export const viewFrame = (i: number) => [{ y: 0, s: 1 }, { y: -40, s: 1.06 }, { y: 30, s: 1.03 }][i % 3];

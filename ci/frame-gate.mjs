// FaktaMantra quality gate, the machine part (owner 9 Dec 2026, after Ep033: crude props, plain backgrounds, labels in
// random corners). Rules: shared/OWNER_RULES.md Q1-Q11, fakta-video/STYLE_GUIDE.md.
//   node ci/frame-gate.mjs <video.mp4> [--times 0.5,3,6 ...] [--out dir]   key frames -> machine numbers per frame
// Pure functions are exported for ci/test (synthetic pictures). A frame fails the machine part when
//   - its background is flat: most tiles of the picture band (y 560-1380 of 1920, between the headline and the
//     captions) have almost no detail (a plain colour or a smooth gradient, even with one prop in the middle), or
//   - its contrast is low (luminance spread too small to read as eye-catching on a phone).
// The scores 1-5 (prop quality, background, layout, polish, matches the words) are given by Claude per frame and checked
// by ci/verify.mjs; this file only measures.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

export const GATE_W = 270; // frames are measured at 270x480 (a quarter of 1080x1920)
export const GATE_H = 480;
export const BAND = [560 / 1920, 1380 / 1920]; // the picture band (fraction of the height)
export const TILE = 30; // px at 270 wide: 9 x ~7 tiles in the band
export const TILE_FLAT = 0.5; // mean neighbour difference (0-255) under which a tile has no detail (plain panels 0.1-0.4, maps and globes 0.6-3; 9 Dec 2026 calibration on Ep030-v2, Ep032, Ep033)
export const FLAT_MAX = 0.4; // more than this share of flat tiles = a flat / empty background
export const CONTRAST_MIN = 28; // luminance standard deviation (0-255) under which a frame is low-contrast

// mean absolute difference to the right and lower neighbour, per tile
const tileDetail = (g, w, x0, y0, x1, y1) => {
  let t = 0;
  let n = 0;
  for (let y = y0; y < y1 - 1; y++)
    for (let x = x0; x < x1 - 1; x++) {
      const i = y * w + x;
      t += Math.abs(g[i] - g[i + 1]) + Math.abs(g[i] - g[i + w]);
      n += 2;
    }
  return n ? t / n : 0;
};

// g = grayscale bytes (0-255), w x h. -> { flatShare, contrast, tiles }
export const frameStats = (g, w = GATE_W, h = GATE_H) => {
  const y0 = Math.round(BAND[0] * h);
  const y1 = Math.round(BAND[1] * h);
  let flat = 0;
  let tiles = 0;
  for (let y = y0; y + TILE <= y1; y += TILE)
    for (let x = 0; x + TILE <= w; x += TILE) {
      tiles++;
      if (tileDetail(g, w, x, y, x + TILE, y + TILE) < TILE_FLAT) flat++;
    }
  let s = 0;
  for (let i = 0; i < w * h; i++) s += g[i];
  const m = s / (w * h);
  let v = 0;
  for (let i = 0; i < w * h; i++) v += (g[i] - m) ** 2;
  return { flatShare: tiles ? flat / tiles : 1, contrast: Math.sqrt(v / (w * h)), tiles };
};

export const frameProblems = (st) => {
  const p = [];
  if (st.flatShare > FLAT_MAX) p.push(`flat or empty background: ${Math.round(st.flatShare * 100)}% of the picture band has no detail (max ${FLAT_MAX * 100}%; add texture, depth, light, layers)`);
  if (st.contrast < CONTRAST_MIN) p.push(`low contrast: luminance spread ${st.contrast.toFixed(0)} (min ${CONTRAST_MIN})`);
  return p;
};

// Transitions (owner 11 Dec 2026, after Ep036): a frame sampled in the MIDDLE of a scene transition (the 0.5 s eased
// cross-over of fakta-video/src/scenes/shot.tsx, centred on each scene's `from`) does not fail on contrast by itself:
// the settled frames just before and after the transition are measured instead. A flat background still fails, and a
// frame outside the transition window is judged as it is. `cuts` = scene start times in seconds (story-check writes
// them to fakta-video/data/<ep>-cuts.json); `measure(t)` returns the machine problems of the frame at t.
export const TRANS_HALF = 0.25; // half of TRANS in shot.tsx
export const SETTLE = 0.2; // the settled frame is this far outside the transition
export const transitionAt = (t, cuts = []) => cuts.find((c) => Math.abs(t - c) <= TRANS_HALF + 1e-9);
export const settledTimes = (cut) => [cut - TRANS_HALF - SETTLE, cut + TRANS_HALF + SETTLE];
export const judgeSampled = ({ t, problems }, cuts, measure) => {
  const cut = transitionAt(t, cuts);
  if (cut === undefined || !problems.length || !problems.every((p) => p.startsWith("low contrast"))) return { t, problems };
  const settled = settledTimes(cut).map((s) => ({ s, problems: measure(s) }));
  const failed = settled.filter((x) => x.problems.length);
  return {
    t,
    problems: failed.map((x) => `settled frame ${x.s.toFixed(2)} s next to the transition at ${cut.toFixed(2)} s: ${x.problems.join("; ")}`),
    note: `${t} s is in the transition at ${cut.toFixed(2)} s: judged by the settled frames ${settled.map((x) => x.s.toFixed(2)).join(" s and ")} s`,
  };
};

// pre = an ffmpeg filter run first (e.g. a centre crop of a 16:9 compilation extra: "crop=ih*9/16:ih")
export const grabGray = (mp4, t, ffmpeg = process.env.FFMPEG_BIN || "ffmpeg", pre = "") => {
  const r = spawnSync(ffmpeg, ["-v", "error", "-ss", String(t), "-i", mp4, "-frames:v", "1", "-vf", `${pre ? `${pre},` : ""}scale=${GATE_W}:${GATE_H},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 1e8 });
  if (r.status !== 0 || r.stdout.length < GATE_W * GATE_H) throw new Error(`ffmpeg frame at ${t} s failed: ${String(r.stderr).slice(0, 200)}`);
  return new Uint8Array(r.stdout.buffer, r.stdout.byteOffset, GATE_W * GATE_H);
};

// a frame every `step` seconds from 1.5 s, measured: [{ t, problems }]
export const measureEvery = (mp4, seconds, step = 3, pre = "") => {
  const out = [];
  for (let t = 1.5; t < seconds - 0.3; t += step) out.push({ t, problems: frameProblems(frameStats(grabGray(mp4, t, undefined, pre))) });
  return out;
};
// key-frame times: the given kinds plus one every `step` seconds, merged when closer than 0.8 s
export const keyTimes = (marks = [], seconds = 0, step = 3) => {
  const all = [...marks];
  for (let t = 1.5; t < seconds - 0.3; t += step) if (!all.some((m) => Math.abs(m.t - t) < 0.8)) all.push({ t: Number(t.toFixed(2)), kind: "every3s" });
  return all.filter((m) => m.t >= 0 && m.t <= seconds).sort((a, b) => a.t - b.t);
};

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, "/").replace(/^\//, "")}` || process.argv[1]?.endsWith("frame-gate.mjs")) {
  const [mp4, ...rest] = process.argv.slice(2);
  if (mp4) {
    const opt = (k) => { const i = rest.indexOf(`--${k}`); return i >= 0 ? rest[i + 1] : undefined; };
    const times = (opt("times") ?? "").split(",").filter(Boolean).map(Number);
    const out = opt("out");
    if (out) mkdirSync(out, { recursive: true });
    const res = [];
    for (const t of times) {
      const st = frameStats(grabGray(mp4, t));
      const problems = frameProblems(st);
      if (out) spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(t), "-i", mp4, "-frames:v", "1", "-vf", "scale=540:-1", path.join(out, `t${t.toFixed(2)}.jpg`)]);
      res.push({ t, flatShare: Number(st.flatShare.toFixed(2)), contrast: Number(st.contrast.toFixed(1)), problems });
      console.log(`${t.toFixed(2)} s: flat ${Math.round(st.flatShare * 100)}%, contrast ${st.contrast.toFixed(0)}${problems.length ? `  FAIL: ${problems.join("; ")}` : ""}`);
    }
    if (out) writeFileSync(path.join(out, "machine.json"), `${JSON.stringify(res, null, 2)}\n`);
  }
}

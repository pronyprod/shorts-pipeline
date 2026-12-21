// How many visually different "looks" a video has, and the longest stretch of one look (owner, 6 Dec 2026, Bogor Ep030:
// "videonya jelek": one flat green background for 42 s). Free: ffmpeg + a few lines of maths, no Claude.
// Calibrated 7 Dec 2026 on real renders (threshold 25, 2 samples/s): old-format Bogor Ep030 = 1 look, longest 42 s;
// scene-format Borobudur test 8-12 looks, longest 5.5-7 s; kopi luwak test 12-19 looks, longest 4-5.5 s;
// Country Flux Ep031 8-10 looks, longest 2.5 s.
//   node ci/video-looks.mjs <mp4>     prints { looks, longestSeconds, samples }
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const W = 18;
export const H = 32;
export const FPS = 2;
const diff = (a, b) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
  return s / a.length;
};
// frames: equal-length byte arrays (tiny RGB thumbnails), one per 1/FPS s
export const lookStats = (frames, threshold = 25) => {
  const looks = [];
  const seq = [];
  for (const fr of frames) {
    let k = looks.findIndex((l) => diff(l, fr) < threshold);
    if (k < 0) {
      looks.push(fr);
      k = looks.length - 1;
    }
    seq.push(k);
  }
  let longest = seq.length ? 1 : 0;
  for (let i = 1, run = 1; i < seq.length; i++) {
    run = seq[i] === seq[i - 1] ? run + 1 : 1;
    longest = Math.max(longest, run);
  }
  return { looks: looks.length, longestSeconds: longest / FPS, samples: seq.length };
};
// each stretch of one look: [{ from, to, look }] in seconds (owner 21 Dec 2026: cloud Claude must see WHERE it stands still)
export const lookRuns = (frames, threshold = 25) => {
  const looks = [];
  const runs = [];
  frames.forEach((fr, i) => {
    let k = looks.findIndex((l) => diff(l, fr) < threshold);
    if (k < 0) k = looks.push(fr) - 1;
    const last = runs[runs.length - 1];
    if (last?.look === k) last.to = (i + 1) / FPS;
    else runs.push({ from: i / FPS, to: (i + 1) / FPS, look: k });
  });
  return runs;
};
// the target while building is 7 s; the release rule stays 9 s (LOOKS_RULE below), so there is room before it parks
export const LOOK_TARGET = 7;
export const lookProblem7 = (frames) => lookRuns(frames).filter((r) => r.to - r.from > LOOK_TARGET).map((r) => `the same picture at ${r.from}-${r.to} s (${r.to - r.from} s; aim for under ${LOOK_TARGET} s, over 9 s is never released)`).join("; ");
export const looksOf = (mp4, threshold = 25) => lookStats(framesOf(mp4), threshold);
export const framesOf = (mp4) => {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", mp4, "-vf", `fps=${FPS},scale=${W}:${H}`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 2e8 });
  if (r.status !== 0) throw new Error(`ffmpeg: ${String(r.stderr).slice(0, 200)}`);
  const size = W * H * 3;
  const frames = [];
  for (let i = 0; i + size <= r.stdout.length; i += size) frames.push(r.stdout.subarray(i, i + size));
  return frames;
};
// The rule (scene-format FaktaMantra; fakta-video/CLAUDE.md "5-7 different looks", "a new visual every 2-3 s"):
export const LOOKS_RULE = { minLooks: 5, maxSameSeconds: 9 };
export const looksProblem = (s, rule = LOOKS_RULE) =>
  s.looks < rule.minLooks ? `only ${s.looks} different look(s) (needs ${rule.minLooks}+)`
    : s.longestSeconds > rule.maxSameSeconds ? `the same picture for ${s.longestSeconds} s (max ${rule.maxSameSeconds} s)` : "";

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const fr = framesOf(process.argv[2]);
  console.log(JSON.stringify(lookStats(fr)));
  const p = lookProblem7(fr);
  if (p) console.log(p);
}

// The picture check (ci/video-looks.mjs) on synthetic frames: one flat picture fails, varied scenes pass.
import assert from "node:assert/strict";
import { test } from "node:test";
import { H, W, lookStats, looksProblem } from "../video-looks.mjs";

const frame = (r, g, b) => Buffer.alloc(W * H * 3).map((_, i) => [r, g, b][i % 3]);
const repeat = (f, n) => Array.from({ length: n }, () => f);

test("6 Dec 2026: one flat green picture for 42 s (old Bogor Ep030) is caught", () => {
  const s = lookStats(repeat(frame(40, 120, 60), 84));
  assert.deepEqual(s, { looks: 1, longestSeconds: 42, samples: 84 });
  assert.match(looksProblem(s), /only 1 different look/);
});

test("varied scenes, a new look every 3 s, pass", () => {
  const colours = [[200, 30, 30], [30, 200, 30], [30, 30, 200], [200, 200, 30], [30, 200, 200], [200, 30, 200]];
  const frames = [];
  for (let i = 0; i < 14; i++) frames.push(...repeat(frame(...colours[i % colours.length]), 6));
  const s = lookStats(frames);
  assert.equal(s.looks, 6);
  assert.equal(s.longestSeconds, 3);
  assert.equal(looksProblem(s), "");
});

test("enough looks but one held for 12 s is caught", () => {
  const frames = [...repeat(frame(200, 30, 30), 24), ...[[30, 200, 30], [30, 30, 200], [200, 200, 30], [30, 200, 200]].flatMap((c) => repeat(frame(...c), 4))];
  assert.match(looksProblem(lookStats(frames)), /same picture for 12 s/);
});

test("2026-12-08 P-1208-a B1: a line's last word rings out (0.15-0.25 s of decay kept) and a cut-off ending is caught", async () => {
  const vc = await import("../../fakta-video/scripts/voice-clean.mjs");
  const sr = 24000;
  // 0.6 s "word" (a voiced 180 Hz tone at about -20 dB), then its natural decay (tau 60 ms) for 0.4 s, then 0.4 s silence
  const s = new Float32Array(Math.round(1.4 * sr));
  for (let i = 0; i < s.length; i++) {
    const t = i / sr;
    const env = t < 0.6 ? 1 : t < 1.0 ? Math.exp(-(t - 0.6) / 0.06) : 0;
    s[i] = 0.14 * env * Math.sin(2 * Math.PI * 180 * t);
  }
  const out = vc.cleanEdges(s, sr);
  // the word is loud (within 20 dB of its peak) until about 0.74 s; 0.15-0.25 s of decay must follow it
  const kept = out.length / sr - 0.74;
  assert.ok(kept >= vc.TAIL_MIN - 0.02 && kept <= vc.TAIL_MAX + 0.03, `kept ${kept.toFixed(3)} s after the word`);
  const ringOk = vc.checkLines([out, out], sr).every((r) => !r.problems.some((p) => p.startsWith("last word cut off")));
  assert.ok(ringOk, "a clean decay passes");
  // the old cut: 40 ms after the word, 35 ms fade: caught
  const cut = vc.fades(s.slice(0, Math.round(0.64 * sr)), sr);
  const flagged = vc.checkLines([cut, cut], sr).some((r) => r.problems.some((p) => p.startsWith("last word cut off")));
  assert.ok(flagged, "a word cut 40 ms after its end is reported");
});

// The real cause, found on the Ep013 line clips: make-voice's ffmpeg trim cut every line's tail at -45 dB, so all lines
// ended 0.01-0.06 s after their last loud sound. The whole chain (ffmpeg trim -> cleanLine -> join check) must keep it.
test("2026-12-08 P-1208-a B1: the Gemini clip trim + cleaning keep the last word's decay (needs ffmpeg)", async (t) => {
  const { spawnSync } = await import("node:child_process");
  if (spawnSync("ffmpeg", ["-version"]).status !== 0) return t.skip("no ffmpeg here");
  const { mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const pathM = await import("node:path");
  const vc = await import("../../fakta-video/scripts/voice-clean.mjs");
  const dir = mkdtempSync(pathM.join(tmpdir(), "b1-"));
  const sr = 24000;
  const s = new Float32Array(Math.round(1.6 * sr));
  for (let i = 0; i < s.length; i++) {
    const x = i / sr - 0.2;
    const env = x < 0 ? 0 : x < 0.6 ? 1 : x < 1.0 ? Math.exp(-(x - 0.6) / 0.06) : 0;
    s[i] = 0.14 * env * Math.sin(2 * Math.PI * 180 * x) + ((i * 7919) % 13 - 6) * 0.00003;
  }
  vc.writeMonoWav(pathM.join(dir, "in.wav"), s, sr);
  spawnSync("ffmpeg", ["-y", "-v", "error", "-i", pathM.join(dir, "in.wav"), "-af", vc.TTS_TRIM, "-ar", "48000", "-ac", "1", pathM.join(dir, "out.wav")]);
  const r = vc.readMonoWav(pathM.join(dir, "out.wav"));
  const c = vc.cleanLine(r.s, r.sr);
  const res = vc.checkLines([c, c], r.sr)[0];
  assert.ok(!res.problems.some((p) => p.startsWith("last word cut off")), res.problems.join("; "));
});

test("2026-12-08 P-1208-a B1: a click right after the last word is dropped without cutting the line dead", async () => {
  const vc = await import("../../fakta-video/scripts/voice-clean.mjs");
  const sr = 24000;
  const s = new Float32Array(Math.round(0.9 * sr));
  for (let i = 0; i < s.length; i++) {
    const t = i / sr;
    const env = t < 0.6 ? 1 : t < 0.7 ? Math.exp(-(t - 0.6) / 0.015) : t >= 0.78 && t < 0.8 ? 1 : 0; // word, quick decay, a 20 ms click
    s[i] = 0.14 * env * Math.sin(2 * Math.PI * 180 * t);
  }
  const out = vc.cleanEdges(s, sr);
  assert.ok(out.length / sr < 0.79, `the click is dropped (${(out.length / sr).toFixed(3)} s kept)`);
  const res = vc.checkLines([out, out], sr)[0];
  assert.ok(!res.problems.some((p) => p.startsWith("last word cut off")), res.problems.join("; "));
});

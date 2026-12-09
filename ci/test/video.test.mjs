// The picture check (ci/video-looks.mjs) on synthetic frames: one flat picture fails, varied scenes pass.
import assert from "node:assert/strict";
import { test } from "node:test";
import { H, W, lookStats, looksProblem } from "../video-looks.mjs";
import { spawnSync as spawnSyncTop } from "node:child_process";
// voice-clean.cleanLine runs ffmpeg (denoise). The Tests workflow installs ffmpeg (8 Dec 2026: these tests failed there
// without it); a machine without ffmpeg skips them instead of failing.
const HAS_FFMPEG = spawnSyncTop("ffmpeg", ["-version"]).status === 0;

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

// Fakta Ep032 (run 48016981322, 8 Dec 2026): every take failed the join check on "last word cut off: only 0.12 s",
// although every word was heard. The line clips are cut from the take in the middle of a short pause, so a line can end
// ~0.1 s after its last loud sound with the word already faded out: that is a natural ending, not a cut. Cut off =
// short AND still audible at the end; a short natural ending is padded with silence to the 0.15 s minimum.
test("2026-12-08 Ep032: a line whose word decayed before a short clip end is not 'cut off'", async (t) => {
  if (!HAS_FFMPEG) return t.skip("no ffmpeg here");
  const vc = await import("../../fakta-video/scripts/voice-clean.mjs");
  const sr = 24000;
  // word at full level to 0.6 s, fast natural decay (tau 15 ms), clip ends at 0.71 s (cut in the pause by gemini-voice)
  const s = new Float32Array(Math.round(0.71 * sr));
  for (let i = 0; i < s.length; i++) {
    const t = i / sr;
    s[i] = 0.14 * (t < 0.6 ? 1 : Math.exp(-(t - 0.6) / 0.015)) * Math.sin(2 * Math.PI * 180 * t);
  }
  const out = vc.cleanLine(s, sr);
  const res = vc.checkLines([out, out], sr)[0];
  assert.ok(!res.problems.some((p) => p.startsWith("last word cut off")), res.problems.join("; "));
});

test("2026-12-08 Ep032 fix: a word that is cut while still loud is still reported after cleaning", async (t) => {
  if (!HAS_FFMPEG) return t.skip("no ffmpeg here");
  const vc = await import("../../fakta-video/scripts/voice-clean.mjs");
  const sr = 24000;
  const s = new Float32Array(Math.round(0.64 * sr)); // full level right up to the end: cut mid-word
  for (let i = 0; i < s.length; i++) s[i] = 0.14 * Math.sin((2 * Math.PI * 180 * i) / sr);
  const out = vc.cleanLine(s, sr);
  assert.ok(vc.checkLines([out, out], sr)[0].problems.some((p) => p.startsWith("last word cut off")));
});

test("2026-12-08 Ep032 fix: padded silence after one line does not look like a tone change against the others", async (t) => {
  if (!HAS_FFMPEG) return t.skip("no ffmpeg here");
  const vc = await import("../../fakta-video/scripts/voice-clean.mjs");
  const sr = 24000;
  let seed = 7;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 0.003; // a floor around -55 dB
  const line = (len, endAt, decay) => {
    const s = new Float32Array(Math.round(len * sr));
    for (let i = 0; i < s.length; i++) {
      const t = i / sr;
      const env = t < 0.1 ? 0 : t < endAt ? (Math.floor(t / 0.2) % 2 ? 1 : 0.5) : Math.exp(-(t - endAt) / decay);
      s[i] = 0.14 * env * Math.sin(2 * Math.PI * 170 * t) + noise();
    }
    return s;
  };
  const a = vc.cleanLine(line(1.6, 1.2, 0.05), sr); // plenty of tail
  const b = vc.cleanLine(line(1.31, 1.2, 0.015), sr); // clip ends 0.11 s after the word: padded
  const res = vc.checkLines([a, b, a], sr);
  assert.ok(res.every((r) => !r.problems.some((p) => /cut off|tone change/.test(p))), JSON.stringify(res.map((r) => r.problems)));
});

test("2026-12-08 Ep032 fix: a clip cut mid-pause, ending about 30 dB under its loudest sound, is not 'cut off'", async (t) => {
  if (!HAS_FFMPEG) return t.skip("no ffmpeg here");
  const vc = await import("../../fakta-video/scripts/voice-clean.mjs");
  const sr = 24000;
  let seed = 11;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 0.002;
  // word until 0.6 s, then a decay that flattens at about -30 dB relative (room tone of the take), clip ends at 0.7 s
  const s = new Float32Array(Math.round(0.7 * sr));
  for (let i = 0; i < s.length; i++) {
    const t = i / sr;
    const env = t < 0.1 ? 0 : t < 0.6 ? 1 : Math.max(0.032, Math.exp(-(t - 0.6) / 0.02));
    s[i] = 0.3 * env * Math.sin(2 * Math.PI * 160 * t) + noise();
  }
  const a = vc.cleanLine(s, sr);
  const res = vc.checkLines([a, a], sr);
  assert.ok(res.every((r) => !r.problems.some((p) => /cut off/.test(p))), JSON.stringify(res.map((r) => r.problems)));
});

// 8 Dec 2026, the first voiced FaktaMantra compilation test (voice B, gemini-3.8): every single-line re-take came back
// as the line, ~0.2-0.3 s of silence, then a loud noise burst (whisper heard "*BANG*") still loud where the audio
// stops. The join check then failed the whole voice ("last word cut off ... click"). Such a burst is cut at the silence
// before it, keeping the word's decay; a real last word after a pause, which rings out, is left alone.
test("2026-12-08 compilation voice B: a loud burst after the last word of a re-take is cut, a real last word is kept", async () => {
  const vc = await import("../../fakta-video/scripts/voice-clean.mjs");
  const sr = 24000;
  const make = (parts) => {
    const len = parts.reduce((a, p) => a + p.sec, 0);
    const s = new Float32Array(Math.round(len * sr));
    let t0 = 0;
    for (const p of parts) {
      for (let i = Math.round(t0 * sr); i < Math.round((t0 + p.sec) * sr); i++) {
        const t = i / sr - t0;
        const env = p.kind === "word" ? (t < p.sec - 0.3 ? 1 : Math.exp(-(t - (p.sec - 0.3)) / 0.05)) : p.kind === "burst" ? 1 : 0;
        // a pause is a low noise floor (about -70 dB, like the real takes); "silence" is digital silence
        s[i] = p.kind === "burst" ? 0.5 * (Math.random() * 2 - 1) : p.kind === "gap" ? 0.0005 * (Math.random() * 2 - 1) : 0.14 * env * Math.sin(2 * Math.PI * 180 * t);
      }
      t0 += p.sec;
    }
    return s;
  };
  // the line (with its decay), 0.25 s of silence, a 0.25 s burst that is still loud at the very end
  const bad = make([{ kind: "word", sec: 1.2 }, { kind: "gap", sec: 0.25 }, { kind: "burst", sec: 0.25 }]);
  const r = vc.cutTrailingBurst(bad, sr);
  assert.ok(r.cut >= 0.25 && r.cut <= 0.45, `cut ${r.cut.toFixed(2)} s`);
  assert.ok(r.s.length / sr >= 1.2 && r.s.length / sr <= 1.45, "the word and its decay stay");
  // the real files: the burst has a 30 ms digital-silence dropout inside it (-6 -6 -6 -7 -120 -120 -120 -6 ... -3)
  const drop = make([{ kind: "word", sec: 1.2 }, { kind: "gap", sec: 0.25 }, { kind: "burst", sec: 0.04 }, { kind: "silence", sec: 0.03 }, { kind: "burst", sec: 0.09 }]);
  const rd = vc.cutTrailingBurst(drop, sr);
  assert.ok(rd.cut >= 0.16 && rd.cut <= 0.4, `dropout burst cut ${rd.cut.toFixed(2)} s`);
  // a real last word after a pause rings out: nothing is cut
  const good = make([{ kind: "word", sec: 1.2 }, { kind: "gap", sec: 0.25 }, { kind: "word", sec: 0.6 }]);
  assert.equal(vc.cutTrailingBurst(good, sr).cut, 0);
  // no pause before the loud end (one word cut off in the middle): not this case, left for the join check
  assert.equal(vc.cutTrailingBurst(make([{ kind: "word", sec: 1.2 }, { kind: "burst", sec: 0.3 }]), sr).cut, 0);
  // 2026-12-09 real voice B take (comp26120699 line 11), rebuilt from its measured 10 ms frame levels: only 0.06 s of
  // quiet before a burst with a dropout. A dropout never happens in speech, so a short pause is enough then; the
  // same end WITHOUT the dropout keeps the old 0.15 s rule (nothing cut: voice A unchanged)
  const fromLevels = (levels) => {
    const n = Math.round(0.01 * sr);
    const out = new Float32Array(levels.length * n);
    levels.forEach((d, k) => { const amp = d <= -100 ? 0 : 10 ** (d / 20) * Math.sqrt(3); for (let i = 0; i < n; i++) out[k * n + i] = amp * (Math.random() * 2 - 1); });
    return out;
  };
  const speech = Array.from({ length: 100 }, (_, k) => -10 - (k % 7));
  const tail = [-23, -18, -40, -39, -31, -36, -45, -42, -49, -53, -54, -49, -50, -53, -7, -5, -6, -6, -14, -120, -120, -8, -6, -6, -6, -5, -6, -5, -3, -3];
  const rs = vc.cutTrailingBurst(fromLevels([...speech, ...tail]), sr);
  assert.ok(rs.cut >= 0.12 && rs.cut <= 0.2, `short-gap dropout burst cut ${rs.cut.toFixed(2)} s`);
  assert.equal(vc.cutTrailingBurst(fromLevels([...speech, ...tail.map((d) => (d < -100 ? -6 : d))]), sr).cut, 0);
});

// 2026-12-09 voice B proof take (comp26120699 line 8, "Rusia adalah negara paling luas di dunia."): a line with NO
// pause got a "noise floor -56 dB vs -72 dB (tone change)" from its word onsets and its last word's decay alone. The
// floor is measured on real pauses only (80 ms+ of quiet); a real hiss in a pause is still caught.
test("2026-12-09 join check: onsets and decay are not a noise floor; real pauses and hiss still are", async () => {
  const vc = await import("../../fakta-video/scripts/voice-clean.mjs");
  const sr = 24000;
  let seed = 5;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const fromLevels = (levels) => {
    const n = Math.round(0.01 * sr);
    const out = new Float32Array(levels.length * n);
    levels.forEach((d, k) => { const amp = d <= -100 ? 0 : 10 ** (d / 20) * Math.sqrt(3); for (let i = 0; i < n; i++) out[k * n + i] = amp * rnd(); });
    return out;
  };
  const speech = (n) => Array.from({ length: n }, (_, k) => -16 - (k % 9));
  const decay = [-58, -51, -50, -52, -56, -58, -68, -88];
  // the measured line: onset, words, a 30 ms gap between two words, words, the last word's decay
  const noPause = fromLevels([-98, -98, -57, -52, -52, ...speech(110), -56, -63, -57, ...speech(95), ...decay]);
  const pause = (d) => Array.from({ length: 25 }, (_, k) => d - (k % 3));
  const normal = fromLevels([-98, ...speech(80), ...pause(-72), ...speech(80), ...decay]);
  const hiss = fromLevels([-98, ...speech(80), ...pause(-52), ...speech(80), ...decay]);
  const res = vc.checkLines([normal, noPause, normal], sr);
  assert.ok(!res[1].problems.some((p) => /noise floor/.test(p)), JSON.stringify(res[1].problems));
  const res2 = vc.checkLines([normal, hiss, normal], sr);
  assert.ok(res2[1].problems.some((p) => /noise floor/.test(p)), "a hissy pause is still caught");
});

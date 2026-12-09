// Voice line cleaning + join checks, shared by What If (whatif-video) and Fakta (fakta-video; a copy lives
// in fakta-video/scripts/voice-clean.mjs; since 8 Dec 2026 the Fakta copy also keeps 0.15-0.25 s of natural decay
// after each line's last word and checks it (P-1208-a B1); the What If copy, paused, is unchanged).
//
// Why (owner feedback on What If Ep010, 12 Nov 2026): Gemini line takes can end with a short loud burst
// (a pop in the last ~10 ms), single-line re-takes have a different noise floor, and lines were cut with
// hard edges. At every line join that sounded like clicks and hiss switching on and off.
//
// cleanLine(samples, sr): every line, main take or re-take, gets the same treatment:
//   1. light denoise to one shared noise floor (ffmpeg highpass + afftdn), so re-takes match the take
//   2. drop end bursts and breaths at both edges (short or quiet noisy bits separated from the words by a gap)
//   3. trim silence (keep 40 ms), then a 12 ms fade in and a 35 ms fade out (no hard edges, no clicks)
// checkLines(clips, sr): the automatic join check (mandatory before queueing). Returns problems per line.
//
// CLI:  node scripts/voice-clean.mjs check <dir-with-wavs> [--pattern line*.wav]   -> exit 1 on problems

import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

// ---------- WAV (mono 16-bit PCM, any sample rate) ----------
export const readMonoWav = (file) => {
  const b = readFileSync(file);
  let p = 12;
  let sr = 24000;
  let ch = 1;
  let bits = 16;
  let data = null;
  while (p + 8 <= b.length) {
    const id = b.toString("ascii", p, p + 4);
    const size = b.readUInt32LE(p + 4);
    if (id === "fmt ") {
      ch = b.readUInt16LE(p + 10);
      sr = b.readUInt32LE(p + 12);
      bits = b.readUInt16LE(p + 22);
    } else if (id === "data") {
      data = b.subarray(p + 8, Math.min(b.length, p + 8 + size));
      break;
    }
    p += 8 + size + (size % 2);
  }
  if (!data || bits !== 16) throw new Error(`${file}: need 16-bit PCM WAV`);
  const n = Math.floor(data.length / 2 / ch);
  const s = new Float32Array(n);
  for (let i = 0; i < n; i++) s[i] = data.readInt16LE(i * 2 * ch) / 32768;
  return { s, sr };
};
export const writeMonoWav = (file, s, sr) => {
  const b = Buffer.alloc(44 + s.length * 2);
  b.write("RIFF", 0);
  b.writeUInt32LE(36 + s.length * 2, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24);
  b.writeUInt32LE(sr * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(s.length * 2, 40);
  for (let i = 0; i < s.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(s[i] * 32767))), 44 + i * 2);
  writeFileSync(file, b);
};

// ---------- levels ----------
const FRAME = 0.01;
const db = (x) => (x > 0 ? 20 * Math.log10(x) : -120);
export const frames = (s, sr) => {
  const w = Math.round(FRAME * sr);
  const out = [];
  for (let a = 0; a + w <= s.length; a += w) {
    let t = 0;
    let z = 0;
    for (let i = a; i < a + w; i++) {
      t += s[i] * s[i];
      if (i > a && (s[i] >= 0) !== (s[i - 1] >= 0)) z++;
    }
    out.push({ l: db(Math.sqrt(t / w)), z: z / w });
  }
  return out;
};

// ---------- 1. one shared noise floor ----------
export const DENOISE = "highpass=f=70,afftdn=nr=12:nf=-50:tn=1";
const ffmpegBin = () => process.env.FFMPEG_BIN || "ffmpeg";
export const denoise = (s, sr, ffmpeg = ffmpegBin()) => {
  const wav = (() => {
    const b = Buffer.alloc(44 + s.length * 2);
    b.write("RIFF", 0);
    b.writeUInt32LE(36 + s.length * 2, 4);
    b.write("WAVEfmt ", 8);
    b.writeUInt32LE(16, 16);
    b.writeUInt16LE(1, 20);
    b.writeUInt16LE(1, 22);
    b.writeUInt32LE(sr, 24);
    b.writeUInt32LE(sr * 2, 28);
    b.writeUInt16LE(2, 32);
    b.writeUInt16LE(16, 34);
    b.write("data", 36);
    b.writeUInt32LE(s.length * 2, 40);
    for (let i = 0; i < s.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(s[i] * 32767))), 44 + i * 2);
    return b;
  })();
  const r = spawnSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-f", "wav", "-i", "pipe:0", "-af", DENOISE, "-c:a", "pcm_s16le", "-ar", String(sr), "-ac", "1", "-f", "wav", "pipe:1"], { input: wav, maxBuffer: 2e8 });
  if (r.status !== 0) throw new Error(`ffmpeg denoise failed: ${r.stderr}`);
  const d = r.stdout.indexOf("data") + 8;
  const n = Math.floor((r.stdout.length - d) / 2);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = r.stdout.readInt16LE(d + i * 2) / 32768;
  return out;
};

// ---------- 2 + 3. edges: bursts, breaths, silence, fades ----------
const SOUND_DB = -42; // a frame louder than this is "sound"
export const cleanEdges = (s, sr) => {
  const f = frames(s, sr);
  const w = Math.round(FRAME * sr);
  const loud = f.map((x) => x.l > SOUND_DB);
  // runs of sound
  const runs = [];
  let a = -1;
  loud.forEach((v, i) => {
    if (v && a < 0) a = i;
    if ((!v || i === loud.length - 1) && a >= 0) {
      runs.push([a, v ? i + 1 : i]);
      a = -1;
    }
  });
  if (!runs.length) return new Float32Array(0);
  const all = runs.map((r) => [...r]);
  // pieces less than 50 ms apart are one sound (a burst with a tiny dropout, a word with a stop)
  for (let i = runs.length - 1; i > 0; i--) {
    if (runs[i][0] - runs[i - 1][1] < 5) {
      runs[i - 1][1] = runs[i][1];
      runs.splice(i, 1);
    }
  }
  const peak = (r) => Math.max(...f.slice(r[0], r[1]).map((x) => x.l));
  const noisy = (r) => f.slice(r[0], r[1]).reduce((t, x) => t + x.z, 0) / (r[1] - r[0]);
  const speech = Math.max(...runs.map(peak));
  // an edge run is junk when it is separated from the words by quiet and it is
  //  - short (a click, < 60 ms), or quiet and hissy (a breath), after >= 60 ms of quiet, or
  //  - a burst that runs into the very edge of the file after >= 150 ms of quiet (Gemini takes and
  //    single-line re-takes can end with ~120 ms of loud noise; Ep010 lines 5, 11, 13)
  // (whisper re-checks every line afterwards, so a real word cut by mistake is caught)
  // a burst is also flat in level (Gemini's: about 1 dB of variation); words never are
  const flat = (r) => {
    const ls = f.slice(r[0], r[1]).map((x) => x.l).filter((l) => l > SOUND_DB); // ignore a tiny dropout inside it
    if (!ls.length) return true;
    const m = ls.reduce((a, b) => a + b, 0) / ls.length;
    return Math.sqrt(ls.reduce((a, b) => a + (b - m) ** 2, 0) / ls.length) < 2.5;
  };
  const junk = (r, gap, touchesEdge) =>
    (gap >= 6 && (r[1] - r[0] < 6 || (peak(r) < speech - 14 && noisy(r) > 0.22))) || (gap >= 15 && touchesEdge && r[1] - r[0] <= 30 && flat(r));
  while (runs.length > 1 && junk(runs[runs.length - 1], runs[runs.length - 1][0] - runs[runs.length - 2][1], runs[runs.length - 1][1] >= f.length - 1)) runs.pop();
  while (runs.length > 1 && junk(runs[0], runs[1][0] - runs[0][1], runs[0][0] === 0)) runs.shift();
  const pad = Math.round(0.04 * sr);
  // never cut more than 0.5 s of sound from either edge (a safety net for real words)
  const first = Math.min(runs[0][0], all[0][0] + 50);
  const last = Math.max(runs[runs.length - 1][1], all[all.length - 1][1] - 50);
  // P-1208-a B1 (owner, 8 Dec 2026: the last word of a line, e.g. "lho", sounded cut off): never trim into a word's
  // tail. From the last loud frame (speech - 20 dB, the same point the join check measures) keep the natural decay: at
  // least TAIL_MIN, longer while it is still audible (above speech - 50 dB), at most TAIL_MAX, never into a
  // breath/burst that was dropped; then a gentle fade over the end of that tail.
  const dropped = all.find((r) => r[0] >= last);
  const limit = Math.min(s.length, dropped ? dropped[0] * w - Math.round(0.01 * sr) : s.length);
  let lf = last - 1;
  while (lf > runs[runs.length - 1][0] && f[lf].l <= speech - 20) lf--;
  lf += 1; // first frame after the last loud one
  let k = lf;
  while (k < f.length && (k - lf) * FRAME < TAIL_MAX && ((k - lf) * FRAME < TAIL_MIN || f[k].l > speech - 50)) k++;
  const end = Math.max(Math.min(s.length, last * w + pad), Math.min(limit, k * w));
  const out = s.slice(Math.max(0, first * w - pad), end);
  const tail = end - lf * w;
  const n = Math.min(out.length, Math.round(Math.min(TAIL_FADE, Math.max(0, tail) / sr / 2) * sr));
  for (let i = 0; i < n; i++) out[out.length - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / n);
  // less than TAIL_MIN after the word (a dropped breath/burst, or the clip itself ends there because gemini-voice cut
  // it in a short pause, Fakta Ep032 8 Dec 2026): the decay that is there fades out (above) and silence makes up the
  // rest, so the line never stops dead and no re-take is spent on it
  // (only when the sound had already faded where the clip ends, or a breath was dropped: a word that is cut while still
  // loud is left as it is, so the join check reports it)
  // quiet = 25 dB under the loudest sound (the join check uses the same bar) or under -38 dBFS, the silence level
  // gemini-voice cuts the take at (that clip ends in a pause even when the voice itself was quiet)
  const endLv = f[Math.min(k, f.length) - 1]?.l ?? -120;
  const endQuiet = endLv <= speech - 25 || endLv <= -38;
  if (tail < TAIL_MIN * sr && tail > 0 && (dropped || endQuiet)) {
    const padded = new Float32Array(out.length + Math.round(TAIL_MIN * sr) - tail);
    padded.set(fades(out, sr));
    return padded;
  }
  return fades(out, sr);
};
// ffmpeg trim for Gemini line clips (make-voice.mts): the head is trimmed at -45 dB as before; the tail keeps everything
// above -60 dB plus up to 0.3 s more, so cleanEdges below can keep the word's natural decay (P-1208-a B1)
export const TTS_TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.3,areverse";
export const TAIL_MIN = 0.15; // seconds of natural decay kept after a line's last word (P-1208-a B1)
export const TAIL_MAX = 0.25;
const TAIL_FADE = 0.1;
export const FADE_IN = 0.012;
export const FADE_OUT = 0.035;
export const fades = (s, sr) => {
  const out = Float32Array.from(s);
  const fi = Math.min(out.length, Math.round(FADE_IN * sr));
  const fo = Math.min(out.length, Math.round(FADE_OUT * sr));
  for (let i = 0; i < fi; i++) out[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / fi);
  for (let i = 0; i < fo; i++) out[out.length - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / fo);
  return out;
};
// the whole treatment (normalise loudness afterwards with the project's own normaliser, then call fades() again).
// Uses the full ffmpeg on PATH (Remotion's bundled ffmpeg has no afftdn); FFMPEG_BIN overrides it.
// Edges first (Gemini's end burst is flat before denoising, uneven after), then denoise, then fades again.
export const cleanLine = (s, sr) => fades(denoise(cleanEdges(s, sr), sr), sr);

// Owner, 26 Nov 2026 (Fakta Ep020 looped on re-takes: all words right, but the join check found 0.18 s of
// burst/breath at line 4's edges every time). Noise reduction changes a burst's shape, so the first cleanEdges pass
// can miss what a second pass recognises. When that is the ONLY leftover, cut it here instead of recording again:
// cleanEdges + fades again (up to 3 passes) when the leftover is at most 0.4 s, never more than maxCut seconds in total. Returns { s, cut }; cut = 0
// when nothing was left. Whisper still checks every line's words afterwards (mandatory checks).
export const trimLeftoverEdges = (s, sr, maxCut = 0.6) => {
  let out = s;
  for (let pass = 0; pass < 3; pass++) {
    const c = cleanEdges(out, sr);
    if (out.length - c.length <= 0.09 * sr) break; // what the join check accepts
    if (out.length - c.length > 0.4 * sr || s.length - c.length > maxCut * sr) break; // too much: leave it for the join check
    out = fades(c, sr);
  }
  return { s: out, cut: (s.length - out.length) / sr };
};

// 8 Dec 2026 (first voiced FaktaMantra compilation, voice B = gemini-3.8): single-line re-takes came back as the line,
// 0.2-0.3 s of silence, then a loud noise burst still loud where the audio stops (whisper: "*BANG*"); the join check
// failed the voice. Such an end (a burst of at most maxBurst seconds, still loud in its last frame, after at least
// minGap seconds of quiet) is cut inside the quiet, keeping up to TAIL_MAX of the word's decay. A real last word after a
// pause rings out (its last frame is quiet), so it is never cut. Returns { s, cut }.
export const cutTrailingBurst = (s, sr, maxBurst = 0.6, minGap = 0.15) => {
  const f = frames(s, sr);
  if (f.length < 30) return { s, cut: 0 };
  const peak = Math.max(...f.map((x) => x.l));
  const quiet = peak - 40;
  if (f[f.length - 1].l < peak - 25) return { s, cut: 0 }; // rings out / silent end: nothing to do
  let i = f.length - 1;
  // back over the burst; digital silence (a dropout inside it, seen in every voice B re-take) belongs to the burst
  while (i >= 0 && (f[i].l > quiet || f[i].l < -100)) i--;
  if (i < 0 || (f.length - 1 - i) * FRAME > maxBurst) return { s, cut: 0 };
  let j = i;
  while (j >= 0 && f[j].l <= quiet) j--; // back over the quiet before it
  const gap = (i - j) * FRAME;
  // a dropout inside the loud end never happens in speech: then a short pause before it is enough (voice B take
  // comp26120699 line 11, 9 Dec 2026: 0.06 s); without a dropout the 0.15 s rule stays
  const dropout = f.slice(i + 1).some((x) => x.l < -100);
  if (j < 0 || gap < (dropout ? 0.04 : minGap)) return { s, cut: 0 };
  const keep = Math.min(TAIL_MAX, gap - FRAME);
  const end = Math.round((j + 1 + Math.round(keep / FRAME)) * FRAME * sr);
  const out = fades(s.slice(0, end), sr);
  return { s: out, cut: (s.length - out.length) / sr };
};

// ---------- the automatic join check ----------
export const RING_MIN = 0.12; // P-1208-a B1: a line must ring out at least this long after its last loud sound
// Each clip: no click at either edge, no burst or breath left at the edges, a quiet floor like the
// other lines, and the same speech level as the other lines.
export const checkLines = (clips, sr) => {
  const stats = clips.map((s) => {
    const f = frames(s, sr);
    const ls = f.map((x) => x.l).sort((x, y) => x - y);
    const speech = ls[Math.floor(ls.length * 0.8)] ?? -120;
    // noise floor = the pauses only (frames 30+ dB under the speech); lines with almost no pause have no floor
    // (digital silence, e.g. the padding after a short natural ending, is not a noise floor: left out, Ep032 8 Dec 2026)
    // Only REAL pauses count: runs of 8+ quiet frames (80 ms), without the 2 frames at each end of the run; word
    // onsets and a last word's decay are no floor (9 Dec 2026, voice B take: a line with no pause got "tone change")
    // and only between words: quiet before the first loud frame or after the last one is onset / ring-out
    const quiet = (x) => x.l < speech - 30 && x.l > -100;
    const loud = f.map((x, k) => (x.l >= speech - 30 ? k : -1)).filter((k) => k >= 0);
    const firstLoudF = loud[0] ?? f.length, lastLoudF = loud[loud.length - 1] ?? -1;
    const pauses = [];
    for (let i = 0; i < f.length; ) {
      if (!quiet(f[i])) { i++; continue; }
      let j = i;
      while (j < f.length && quiet(f[j])) j++;
      if (j - i >= 8 && i > firstLoudF && j <= lastLoudF) for (let k = i + 2; k < j - 2; k++) pauses.push(f[k].l);
      i = j;
    }
    pauses.sort((a, b) => a - b);
    const floor = pauses.length >= 4 ? pauses[Math.floor(pauses.length / 2)] : null;
    const n5 = Math.max(1, Math.round(0.005 * sr));
    const lvl = (a, b) => {
      let t = 0;
      for (let i = a; i < b; i++) t += s[i] * s[i];
      return db(Math.sqrt(t / Math.max(1, b - a)));
    };
    let jump = 0;
    const n20 = Math.round(0.02 * sr);
    for (const [a, b] of [[1, n20], [s.length - n20, s.length]]) for (let i = Math.max(1, a); i < b; i++) jump = Math.max(jump, Math.abs(s[i] - s[i - 1]));
    // P-1208-a B1: how long the clip rings out after its last loud sound (speech - 20 dB); under RING_MIN = cut off
    // (reference = the loudest frame, as in cleanEdges, so the two agree)
    const top = Math.max(...f.map((x) => x.l));
    let lastLoud = -1;
    f.forEach((x, k) => { if (x.l > top - 20) lastLoud = k; });
    const ring = lastLoud < 0 ? 0 : s.length / sr - (lastLoud + 1) * FRAME;
    // still audible just before the final fade (the 40 ms before the last 35 ms)? A short ring that has already faded
    // to quiet is a natural ending (Fakta Ep032, 8 Dec 2026), not a cut
    const endLevel = lvl(Math.max(0, s.length - Math.round(0.075 * sr)), Math.max(1, s.length - Math.round(0.035 * sr)));
    const cutOff = ring < RING_MIN && endLevel > top - 25; // Gemini line clips end mid-pause, ~26-30 dB under the top: not a cut
    return { cutOff, floor, speech, head: lvl(0, n5), tail: lvl(s.length - n5, s.length), jump, cleaned: cleanEdges(s, sr).length, ring };
  });
  const med = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  const floors = stats.map((x) => x.floor).filter((x) => x !== null);
  const mFloor = floors.length ? med(floors) : -90;
  const mSpeech = med(stats.map((x) => x.speech));
  return stats.map((x, i) => {
    const p = [];
    if (x.head > -45) p.push(`starts loud (${x.head.toFixed(0)} dB in the first 5 ms): click`);
    if (x.tail > -45) p.push(`ends loud (${x.tail.toFixed(0)} dB in the last 5 ms): click`);
    if (x.cutOff) p.push(`last word cut off: only ${x.ring.toFixed(2)} s after its last loud sound (keep ${TAIL_MIN}-${TAIL_MAX} s of natural decay)`);
    if (x.jump > 0.08) p.push(`sample jump ${x.jump.toFixed(2)} at an edge: click`);
    if (clips[i].length - x.cleaned > 0.09 * sr) p.push(`${((clips[i].length - x.cleaned) / sr).toFixed(2)} s of burst/breath/silence still at the edges`);
    if (x.floor !== null && x.floor > -50) p.push(`noise floor ${x.floor.toFixed(0)} dB in the pauses (hiss)`);
    // a floor difference only matters when the louder one is audible under the music (above -60 dB)
    if (x.floor !== null && Math.abs(x.floor - mFloor) > 10 && Math.max(x.floor, mFloor) > -60) p.push(`noise floor ${x.floor.toFixed(0)} dB vs ${mFloor.toFixed(0)} dB on the other lines (tone change)`);
    if (Math.abs(x.speech - mSpeech) > 2) p.push(`speech level ${x.speech.toFixed(1)} dB vs ${mSpeech.toFixed(1)} dB on the other lines`);
    return { line: i + 1, ok: p.length === 0, problems: p };
  });
};

// ---------- CLI ----------
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [cmd, dir] = process.argv.slice(2);
  if (cmd !== "check" || !dir) {
    console.error("Usage: node scripts/voice-clean.mjs check <dir> [--pattern line*.wav]");
    process.exit(2);
  }
  const pi = process.argv.indexOf("--pattern");
  const pat = new RegExp("^" + (pi > 0 ? process.argv[pi + 1] : "line*.wav").replace(/\./g, "\\.").replace(/\*/g, ".*") + "$");
  const files = readdirSync(dir).filter((f) => pat.test(f)).sort();
  const loaded = files.map((f) => readMonoWav(path.join(dir, f)));
  const res = checkLines(loaded.map((x) => x.s), loaded[0]?.sr ?? 24000);
  let bad = 0;
  res.forEach((r, i) => {
    if (!r.ok) bad++;
    console.log(`${files[i]}: ${r.ok ? "OK" : "FAIL  " + r.problems.join("; ")}`);
  });
  console.log(bad ? `JOIN CHECK FAILED: ${bad} of ${res.length} lines` : `join check passed (${res.length} lines)`);
  process.exit(bad ? 1 : 0);
}

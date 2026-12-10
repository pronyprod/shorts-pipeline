// Gemini TTS narration for an episode with as few requests as possible (free tier: 10/day/model, shared).
//
//   node scripts/gemini-voice.mts --ep=ep001v3 [--max-requests=5]
//
// 1. ONE request for the whole episode (persona + one direction per line, a pause between lines)
// 2. whisper.cpp (local) transcribes it; the words are aligned to the script to find each line
// 3. the take is cut at the silence between lines; each clip is transcribed on its own and checked:
//    every word of the line, and every number (5.240 heard as digits counts as "lima ribu dua ratus empat puluh")
// 4. only lines that are wrong are re-generated, one request each (max 1 retry per line)
// 5. clips go to data/tts/<ep>/lines/NN.wav; then run make-voice --tts to join, speed up and normalise
// Every API response is cached in data/tts/<ep>/raw/, so a re-run never pays for the same audio twice.
// The API key is read only from GEMINI_API_KEY and never printed or saved.

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { loadEpisode } from "./episode.mts";
// @ts-ignore plain JS module shared by the cloud runs
import { guardGeminiRequest, refundGeminiRequest } from "../../ci/gemini-guard.mjs";
// @ts-ignore plain JS module shared by the cloud runs (P-1208-a A1: 3.8 fallback voice)
import { pickFaktaVoice, rememberFaktaVoice } from "../../ci/fakta-voice.mjs";
// @ts-ignore plain JS module (voice A / voice B prompt formats, ci/test/voiceprompt.test.mjs)
import { leadTrimAt, pickCut, voicePrompt, VOICE_B } from "./voice-prompt.mjs";

const root = path.resolve(import.meta.dirname, "..");
const arg = (n: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1];
const id = arg("ep") ?? "ep001v3";
// --lines=N: only the first N lines; --work=dir: another work folder (both for offline tests)
const EPI = await loadEpisode(id);
const SEGMENTS = EPI.segments.slice(0, Number(arg("lines") ?? 99));
const MAX_REQUESTS = Number(arg("max-requests") ?? 5);
const { voice, persona, styles } = EPI.voice;
// owner rule 12 Nov 2026: clear, unhurried delivery, punch only on the key line; directions that ask for speed are refused
const HURRY = /\b(fast|faster|quick|quicker|quickly|brisk|briskly|rapid|rapidly|hurried|rushed|racing|speedy|cepat|buru-buru)\b/i;
for (const text of [persona, ...Object.values(styles as Record<string, string>)]) {
  const m = HURRY.exec(text);
  if (m) throw new Error(`voice direction asks for speed ("${m[0]}"): write it clear and unhurried, with punch on the key line`);
}
// script pre-check BEFORE any Gemini request (owner 4 Dec 2026, "no more errors"): a scene-library script that
// story-check would refuse (story order, one sentence per line, Tebak/question at most 7 words, at most 18 words a
// line) is fixed first, so the daily free requests are never spent on a take that cannot pass
if (/^ep\d{3}$/i.test(id) && (EPI.segments as { part?: string }[]).some((s) => s.part)) {
  const pre = spawnSync(process.execPath, [path.join(root, "scripts", "story-check.mjs"), `Ep${id.slice(2)}`, "--script"], { encoding: "utf8" });
  console.log((pre.stdout ?? "").trim());
  if (pre.status !== 0) throw new Error(`script pre-check failed, no Gemini request was sent: fix the script lines above, then run gemini-voice again`);
}
// episode files always declare voice A (3.1); the model actually used is picked here (P-1208-a A1): 3.1, or 3.8 as the
// fallback when 3.1 is short and the run allows it (FAKTA_VOICE_FALLBACK=true). One model per episode (model.json).
if (!EPI.voice.model.startsWith("gemini-3.1")) throw new Error(`episode files declare only gemini-3.1 TTS (got ${EPI.voice.model}); the fallback is picked by gemini-voice itself`);
const work = path.resolve(root, arg("work") ?? `data/tts/${id}`);
const PICK = pickFaktaVoice(work);
const model: string = PICK.model;
console.log(`voice model: ${model}${PICK.fallback ? " (FALLBACK, voice B)" : " (voice A)"}: ${PICK.why}`);
const rawDir = path.join(work, "raw"), linesDir = path.join(work, "lines");
mkdirSync(rawDir, { recursive: true });
mkdirSync(linesDir, { recursive: true });

// ---------------- shared free-quota counter (fakta's own file; other channels' files are only read) ----------------
const LIMIT = 10;
const QUOTA_FILE = path.join(root, ".tts-quota.json");
const OTHERS = ["../whatif-video/.tts-quota.json", "../my-video/.tts-quota.json"].map((f) => path.resolve(root, f));
const day = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
const readJson = (f: string) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : { days: {} });
const usedIn = (f: string) => readJson(f).days?.[day()]?.[model]?.used ?? 0;
const left = () => Math.max(0, LIMIT - usedIn(QUOTA_FILE) - OTHERS.reduce((a, f) => a + usedIn(f), 0));
const record = () => {
  const d = readJson(QUOTA_FILE);
  d.days ??= {};
  ((d.days[day()] ??= {})[model] ??= { used: 0 }).used++;
  writeFileSync(QUOTA_FILE, JSON.stringify(d, null, 2) + "\n");
};

// ---------------- Gemini request (cached) ----------------
let sent = 0, last = 0;
const tts = async (name: string, text: string): Promise<string> => {
  const wav = path.join(rawDir, `${name}.wav`);
  if (existsSync(wav)) return wav;
  if (sent >= MAX_REQUESTS) throw new Error(`request cap of ${MAX_REQUESTS} reached`);
  if (left() <= 0) throw new Error(`${model}: no free quota left today (resets ~14:00 WIB)`);
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  guardGeminiRequest({ project: "fakta-video", episode: id }); // cloud: right episode, max 4 per run
  const wait = last + 20_000 - Date.now();
  if (wait > 0) {
    console.log(`  waiting ${Math.ceil(wait / 1000)} s (3 requests per minute)`);
    await new Promise((r) => setTimeout(r, wait));
  }
  last = Date.now();
  sent++;
  record(); // counted when sent: a request that fails on the network may still count at Google
  if (sent === 1) rememberFaktaVoice(work, id, PICK); // fixes the episode's model; logs a fallback episode
  console.log(`  request ${sent}: ${name} (${model}, ${voice}; ${left()} left today after this one)`);
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text }] }],
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
    }),
    signal: AbortSignal.timeout(300_000),
  });
  const json = await res.json();
  const b64 = json.candidates?.[0]?.content?.parts?.find((p: { inlineData?: { data: string } }) => p.inlineData)?.inlineData?.data;
  if (!b64) {
    // keep the response for diagnosis (it holds no key and no audio)
    writeFileSync(path.join(rawDir, `${name}.error-${Date.now()}.json`), JSON.stringify(json, null, 2));
    const c = json.candidates?.[0];
    const why = json.error?.message ?? `finishReason ${c?.finishReason ?? "?"}${c?.content?.parts?.[0]?.text ? `, text: "${c.content.parts[0].text.slice(0, 120)}"` : ""}`;
    if (res.status === 400) refundGeminiRequest({ project: "fakta-video" }); // refused, nothing generated: not counted against this run
    throw new Error(`HTTP ${res.status}: no audio (${why})`);
  }
  const pcm = Buffer.from(b64, "base64");
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(24000, 24);
  h.writeUInt32LE(48000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  writeFileSync(wav, Buffer.concat([h, pcm]));
  return wav;
};
// voice A: the proven "(direction) line" format, unchanged; voice B: the directions in their own block, because it
// read the bracketed ones aloud (9 Dec 2026). scripts/voice-prompt.mjs
const promptFor = (segs: readonly { id: string; say: string }[], single = false, extra = "") =>
  voicePrompt({ model, persona, styles: styles as Record<string, string>, segs, single, extra }) as string;

// ---------------- whisper (local) ----------------
const WHISPER = path.join(root, "whisper");
type Word = { w: string; start: number; end: number };
const transcribe = (wav: string, prompt?: string): Word[] => {
  const f16 = path.join(work, "_16k.wav"), base = path.join(work, "_words");
  // speech level + 0.5 s tail: whisper drops the last word of short, quiet clips otherwise
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", wav, "-af", "loudnorm=I=-16:TP=-1.5,apad=pad_dur=0.5", "-ar", "16000", "-ac", "1", f16]);
  const r = spawnSync(path.join(WHISPER, "main.exe"),
    ["-m", path.join(WHISPER, "ggml-small.bin"), "-f", f16, "-l", "id", "-ml", "1", "-sow", "-oj", "-of", base, "-np", ...(prompt ? ["--prompt", prompt] : [])],
    { encoding: "utf8", timeout: 900_000 });
  if (r.status !== 0) throw new Error(`whisper failed: ${r.stderr?.slice(0, 300)}`);
  const segs: Word[] = [];
  for (const s of JSON.parse(readFileSync(`${base}.json`, "utf8")).transcription) {
    const prev = segs[segs.length - 1];
    if (prev && s.text && !/^\s/.test(s.text) && /[\p{L}\d]$/u.test(prev.w)) { prev.w += s.text; prev.end = s.offsets.to / 1000; }
    else if (s.text.trim()) segs.push({ w: s.text.trim(), start: s.offsets.from / 1000, end: s.offsets.to / 1000 });
  }
  return segs;
};

// ---------------- checking: words + numbers ----------------
const NUM: Record<string, number> = { nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
const isNumWord = (w: string) => w in NUM || ["puluh", "ratus", "ribu", "belas", "sepuluh", "sebelas", "seratus", "seribu"].includes(w);
const norm = (t: string) =>
  t.toLowerCase().replace(/\bkm\b/g, "kilometer").replace(/(\d)\.(\d{3})/g, "$1$2").replace(/[^\p{L}\d ]/gu, " ").split(/\s+/).filter(Boolean);
// words -> tokens where each run of number words (or digits) becomes one "#<value>" token
const tokens = (t: string) => {
  const out: string[] = [];
  let total = 0, cur = 0, small = 0, inNum = false;
  const flush = () => { if (inNum) out.push(`#${total + cur + small}`); total = cur = small = 0; inNum = false; };
  for (const w of norm(t)) {
    if (/^\d+$/.test(w)) { flush(); out.push(`#${Number(w)}`); continue; }
    if (!isNumWord(w)) { flush(); out.push(w); continue; }
    inNum = true;
    if (w in NUM) small += NUM[w];
    else if (w === "belas") { cur += 10 + small; small = 0; }
    else if (w === "puluh") { cur += small * 10; small = 0; }
    else if (w === "ratus") { cur += small * 100; small = 0; }
    else if (w === "ribu") { total += (cur + small || 1) * 1000; cur = small = 0; }
    else if (w === "sepuluh") cur += 10;
    else if (w === "sebelas") cur += 11;
    else if (w === "seratus") cur += 100;
    else if (w === "seribu") total += 1000;
  }
  flush();
  return out;
};
const sim = (a: string, b: string) => {
  if (a === b) return 1;
  if (a.startsWith("#") || b.startsWith("#")) return 0;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - d[a.length][b.length] / Math.max(a.length, b.length);
};
// alignment of expected tokens A to heard tokens B: returns matched index pairs and the differences
const align = (A: string[], B: string[]) => {
  const n = A.length, m = B.length;
  const S = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    const s = sim(A[i - 1], B[j - 1]);
    S[i][j] = Math.max(S[i - 1][j], S[i][j - 1], S[i - 1][j - 1] + (s >= 0.6 ? s : -1));
  }
  const pairs: [number, number][] = [];
  for (let i = n, j = m; i > 0 && j > 0; ) {
    const s = sim(A[i - 1], B[j - 1]);
    if (s >= 0.6 && S[i][j] === S[i - 1][j - 1] + s) { pairs.unshift([i - 1, j - 1]); i--; j--; }
    else if (S[i][j] === S[i - 1][j]) i--;
    else j--;
  }
  const missing = A.filter((_, i) => !pairs.some((p) => p[0] === i));
  const extra = B.filter((_, j) => !pairs.some((p) => p[1] === j));
  return { pairs, missing, extra };
};
type Check = { ok: boolean; errors: number; notes: string[] };
const checkHeard = (say: string, heard: Word[]): Check => {
  const A = tokens(say);
  const { pairs, missing, extra } = align(A, tokens(heard.map((h) => h.w).join(" ")));
  const numBad = [...missing, ...extra].some((t) => t.startsWith("#"));
  const errors = missing.length + extra.length;
  // P-1208-a B1 (owner 8 Dec 2026: the last word sounded cut off): the LAST word must be heard, never the tolerated stray
  const lastBad = A.length > 0 && !pairs.some((p) => p[0] === A.length - 1);
  // one stray word is tolerated (whisper mishearing a foreign name, or a harmless "kilometer"); a wrong number never is
  return { ok: !numBad && !lastBad && errors <= 1, errors: errors + (numBad ? 10 : 0) + (lastBad ? 5 : 0), notes: [...(lastBad ? [`last word "${A[A.length - 1]}" not heard (cut off?)`] : []), ...missing.map((t) => `missing "${t}"`), ...extra.map((t) => `extra "${t}"`)] };
};
// First a plain listen; only if that differs, a second listen with the script as whisper's prompt
// (the prompt helps with names, but on its own it sometimes skips the first sentence).
const checkClip = (say: string, wav: string): Check => {
  const plain = checkHeard(say, transcribe(wav));
  if (plain.ok) return plain;
  const prompted = checkHeard(say, transcribe(wav, say));
  return prompted.errors < plain.errors ? prompted : plain;
};

// Voice B only (10 Dec 2026, Ep034 parked by ad-libs before the hook): a failing clip whose script starts after extra
// heard words is cut just before the first scripted word and heard again; kept only if it then passes (scripts/
// voice-prompt.mjs leadTrimAt, ci/test/voiceprompt.test.mjs). Voice A is never touched.
const leadTrim = (say: string, wav: string, check: Check): { wav: string; check: Check } | null => {
  if (model !== VOICE_B || check.ok) return null;
  const at = leadTrimAt(say, transcribe(wav));
  if (at == null || at <= 0) return null;
  const out = wav.replace(/\.wav$/i, "-trim.wav");
  execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", String(at), "-i", wav, "-c:a", "pcm_s16le", out]);
  const again = checkClip(say, out);
  console.log(`  voice B extra words before the line: cut at ${at} s -> ${again.ok ? "OK" : `still DIFF (${again.notes.join("; ")})`}`);
  return again.ok ? { wav: out, check: again } : null;
};

const silences = (wav: string) => {
  const err = spawnSync("ffmpeg", ["-hide_banner", "-i", wav, "-af", "silencedetect=n=-38dB:d=0.25", "-f", "null", "-"]).stderr.toString();
  const s = [...err.matchAll(/silence_start: ([\d.]+)/g)].map((x) => +x[1]);
  const e = [...err.matchAll(/silence_end: ([\d.]+)/g)].map((x) => +x[1]);
  return s.map((a, i) => ({ a, b: e[i] ?? a, mid: (a + (e[i] ?? a)) / 2, len: (e[i] ?? a) - a }));
};
// (owner 4 Dec 2026, no rushing) speech length of a clip without the silence at its edges; a line spoken faster than
// FAST words per second cannot be repaired by make-voice (it slows a line to x0.85 at most, target 2.8): re-take it slower
const FAST = 3.25;
const speechLen = (wav: string) => {
  const f = path.join(work, "_speech.wav");
  const edge = "silenceremove=start_periods=1:start_threshold=-38dB:start_silence=0.05";
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", wav, "-af", `${edge},areverse,${edge},areverse`, f]);
  return Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString()) || 0.1;
};
const wordsOf = (say: string) => say.split(/\s+/).length;
const tooFast = (say: string, wav: string) => wordsOf(say) >= 4 && wordsOf(say) / speechLen(wav) > FAST;
const cut = (src: string, a: number, b: number, out: string) =>
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", src, "-ss", a.toFixed(3), "-to", b.toFixed(3), "-c:a", "pcm_s16le", out]);

// ---------------- 1-3: whole take, split, check ----------------
console.log(`${id}: ${SEGMENTS.length} lines, voice ${voice}, ${model}`);
// (owner 4 Dec 2026) Gemini TTS sometimes answers with no audio (finishReason OTHER / SAFETY on harmless narration) or
// a cut-off take; the same request usually works the second time, so the whole take gets one automatic second try
const probe = (f: string) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
const allWords = SEGMENTS.reduce((a, x) => a + wordsOf(x.say), 0);
// only an empty / blocked answer (HTTP 200 without audio) or a server error is worth a second try; a quota answer
// (429), the request cap, a missing key or the guard's refusal would fail the same way again
const cutOff = (wav: string) => probe(wav) < allWords / 4;
const retryable = (m: string) => /^HTTP (200|500|502|503|504)\b/.test(m) || /cut off/.test(m);
let take: string;
try {
  take = await tts("episode", promptFor(SEGMENTS));
  if (cutOff(take)) throw new Error(`take is only ${probe(take).toFixed(1)} s for ${allWords} words (cut off)`);
} catch (e) {
  const m = (e as Error).message;
  if (!retryable(m)) throw e;
  console.log(`  whole take failed (${m}); one second try`);
  take = await tts("episode-2", promptFor(SEGMENTS));
  if (cutOff(take)) throw new Error(`the second take is also cut off (${probe(take).toFixed(1)} s for ${allWords} words): stop as waiting-quota and try again after the reset`);
}
const dur = probe(take);
console.log(`  take: ${dur.toFixed(1)} s`);

const heard = transcribe(take);
const expected = SEGMENTS.flatMap((s, li) => tokens(s.say).map((t) => ({ t, li })));
const heardTok: { t: string; start: number }[] = [];
for (const h of heard) for (const t of tokens(h.w)) heardTok.push({ t, start: h.start });
const { pairs } = align(expected.map((e) => e.t), heardTok.map((h) => h.t));
const lineTimes = SEGMENTS.map((_, li) => {
  const ts = pairs.filter(([i]) => expected[i].li === li).map(([, j]) => heardTok[j].start);
  return ts.length ? { first: Math.min(...ts), last: Math.max(...ts) } : null;
});
const sil = silences(take);
const cuts = [0];
for (let k = 0; k < SEGMENTS.length - 1; k++) {
  const lo = (lineTimes[k]?.last ?? cuts[k]) - 0.2, hi = (lineTimes[k + 1]?.first ?? dur) + 0.4;
  const fallback = Math.max(cuts[k] + 0.5, ((lineTimes[k]?.last ?? lo) + (lineTimes[k + 1]?.first ?? hi)) / 2);
  // voice A: the proven rule; voice B also takes a pause that only overlaps the window (9 Dec 2026, voice-prompt.mjs)
  cuts.push(pickCut({ sil, lo, hi, prev: cuts[k], fallback, overlap: model === VOICE_B }));
}
cuts.push(dur);

const result: { n: number; id: string; source: string; check: Check; fast: boolean }[] = [];
for (let k = 0; k < SEGMENTS.length; k++) {
  const n = String(k + 1).padStart(2, "0");
  const out = path.join(linesDir, `${n}.wav`);
  cut(take, cuts[k], cuts[k + 1], out);
  let check = checkClip(SEGMENTS[k].say, out);
  const trimmed = leadTrim(SEGMENTS[k].say, out, check);
  if (trimmed) { execFileSync("ffmpeg", ["-y", "-v", "error", "-i", trimmed.wav, "-c:a", "pcm_s16le", out]); check = trimmed.check; }
  const fast = tooFast(SEGMENTS[k].say, out);
  result.push({ n: k + 1, id: SEGMENTS[k].id, source: "episode take", check, fast });
  console.log(`  line ${n} ${SEGMENTS[k].id.padEnd(10)} ${check.ok ? "OK  " : "DIFF"} ${(cuts[k + 1] - cuts[k]).toFixed(2)} s ${check.notes.join("; ")}${fast ? ` TOO FAST (${(wordsOf(SEGMENTS[k].say) / speechLen(out)).toFixed(2)} words/s)` : ""}`);
}

// ---------------- 4: re-generate only the wrong lines ----------------
const SLOWER = "lebih pelan dan santai, kasih napas di antara frasa";
// wrong-word lines first, then lines that are right but too fast (also those that became right in the first pass)
let stopped = false;
for (const slow of [false, true]) {
  for (const r of result.filter((x) => (slow ? x.check.ok && x.fast : !x.check.ok))) {
    if (stopped) break;
    const seg = SEGMENTS[r.n - 1];
    const nn = String(r.n).padStart(2, "0");
    const prompt = slow
      ? promptFor([seg], true, SLOWER)
      : promptFor([seg], true);
    let wav: string;
    try {
      wav = await tts(`line${nn}${slow ? "-slow" : ""}`, prompt);
    } catch (e) {
      console.log(`  ${(e as Error).message}: line ${r.n} stays as it is`);
      stopped = true;
      break;
    }
    let check = checkClip(seg.say, wav);
    const trimmed = leadTrim(seg.say, wav, check);
    if (trimmed) ({ wav, check } = trimmed);
    const fast = tooFast(seg.say, wav);
    console.log(`  line ${nn} ${slow ? "slower " : ""}retry: ${check.ok ? "OK  " : "DIFF"} ${check.notes.join("; ")}${fast ? " still too fast" : ""}`);
    const better = slow ? check.ok && wordsOf(seg.say) / speechLen(wav) < wordsOf(seg.say) / speechLen(path.join(linesDir, `${nn}.wav`)) : check.errors < r.check.errors;
    if (better) {
      execFileSync("ffmpeg", ["-y", "-v", "error", "-i", wav, "-c:a", "pcm_s16le", path.join(linesDir, `${nn}.wav`)]);
      Object.assign(r, { source: slow ? "slower retry" : "retry", check, fast });
    }
  }
}

writeFileSync(path.join(work, "report.json"), JSON.stringify({ id, voice, model, requests: sent, quotaLeft: left(), lines: result }, null, 2) + "\n");
const bad = result.filter((r) => !r.check.ok).map((r) => r.n);
const fastLeft = result.filter((r) => r.fast).map((r) => r.n);
if (fastLeft.length) console.log(`STILL TOO FAST (over ${FAST} words/s): lines ${fastLeft.join(", ")}; make-voice slows them to x0.85 at most, story-check decides`);
console.log(`requests this run: ${sent}; ${model} left today: ${left()}`);
console.log(bad.length ? `STILL DIFFERENT: lines ${bad.join(", ")} (see report.json)` : "all lines match the script");
console.log(`next: node scripts/make-voice.mts --ep=${id} --own --tts --from=data/tts/${id}/lines`);

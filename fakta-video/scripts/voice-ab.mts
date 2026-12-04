// Voice A/B samples for the owner (owner, 4 Dec 2026, "no more errors"): the same episode read three ways, so the
// owner can hear which one is calmer and clearer before anything changes in the live pipeline.
//
//   node scripts/voice-ab.mts --ep=ep028 [--only=A,B,C]
//
//   A  gemini-3.1-flash-tts-preview, the live prompt as it is today
//   B  gemini-3.1-flash-tts-preview, the same prompt with pacing tags ([short pause] between sentences, [slow] on the
//      Tebak and question lines)
//   C  gemini-3.8-flash-tts (PomProds' model, idle while PomProds is paused), the live prompt
//
// One request per sample (the whole episode), counted in the shared ledgers like every other request
// (3.1 in fakta-video/.tts-quota.json, 3.8 in whatif-video/.tts-quota.json); a sample is skipped when its model has
// no free request left today. Output: data/voice-ab/<ep>/<A|B|C>.mp3 + report.md (seconds, words per second).
// The API key is read only from GEMINI_API_KEY and never printed or saved.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { loadEpisode } from "./episode.mts";

const root = path.resolve(import.meta.dirname, "..");
const arg = (n: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1];
const id = arg("ep") ?? "ep028";
const only = (arg("only") ?? "A,B,C").split(",");
const EPI = await loadEpisode(id);
const { voice, persona, styles } = EPI.voice;
const segs = EPI.segments as { id: string; say: string }[];
const out = path.join(root, "data", "voice-ab", id);
mkdirSync(out, { recursive: true });

const LIMIT = 10;
const FILES = ["fakta-video", "whatif-video", "my-video"].map((p) => path.resolve(root, "..", p, ".tts-quota.json"));
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
const readJson = (f: string) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : { days: {} });
const left = (model: string) => LIMIT - FILES.reduce((a, f) => a + (readJson(f).days?.[day]?.[model]?.used ?? 0), 0);
const record = (file: string, model: string) => {
  const d = readJson(file);
  d.days ??= {};
  ((d.days[day] ??= {})[model] ??= { used: 0 }).used++;
  writeFileSync(file, JSON.stringify(d, null, 2) + "\n");
};

const plain = `${persona}\n\n${segs.map((s) => `(${styles[s.id]}) ${s.say}`).join("\n")}\n`;
const slowIds = new Set(["tebak", "question"]);
const tagged = `${persona}\n\n${segs
  .map((s) => `(${styles[s.id]}) ${slowIds.has(s.id) ? "[slow] " : ""}${s.say.replace(/([.!?])\s+(?=\S)/g, "$1 [short pause] ")}`)
  .join("\n[long pause]\n")}\n`;
const SAMPLES = [
  { k: "A", model: "gemini-3.1-flash-tts-preview", ledger: FILES[0], text: plain, what: "3.1, live prompt" },
  { k: "B", model: "gemini-3.1-flash-tts-preview", ledger: FILES[0], text: tagged, what: "3.1, pacing tags" },
  { k: "C", model: "gemini-3.8-flash-tts", ledger: FILES[1], text: plain, what: "3.8, live prompt" },
].filter((s) => only.includes(s.k));

const words = segs.reduce((a, s) => a + s.say.split(/\s+/).length, 0);
const dur = (f: string) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).trim());
const report = [`# Voice A/B, ${id} (${words} words, voice ${voice}, ${day} Pacific day)`, ""];
const key = process.env.GEMINI_API_KEY;
if (!key) throw new Error("GEMINI_API_KEY is not set");
let first = true;
for (const s of SAMPLES) {
  const mp3 = path.join(out, `${s.k}.mp3`);
  if (existsSync(mp3)) { report.push(`- ${s.k} (${s.what}): cached`); continue; }
  if (left(s.model) <= 0) { report.push(`- ${s.k} (${s.what}): SKIPPED, no free ${s.model} request left today`); continue; }
  if (!first) await new Promise((r) => setTimeout(r, 21_000)); // 3 requests per minute
  first = false;
  record(s.ledger, s.model); // counted when sent, like gemini-voice.mts
  console.log(`sample ${s.k}: ${s.what} (${left(s.model)} ${s.model} left today after this one)`);
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${s.model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: s.text }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } } }),
    signal: AbortSignal.timeout(300_000),
  });
  const json = await res.json();
  const b64 = json.candidates?.[0]?.content?.parts?.find((p: { inlineData?: { data: string } }) => p.inlineData)?.inlineData?.data;
  if (!b64) {
    const why = json.error?.message ?? `finishReason ${json.candidates?.[0]?.finishReason ?? "?"}`;
    report.push(`- ${s.k} (${s.what}): FAILED, HTTP ${res.status} (${String(why).slice(0, 160)})`);
    console.log(`sample ${s.k} failed: HTTP ${res.status}`);
    continue;
  }
  const pcm = path.join(out, `${s.k}.pcm`);
  writeFileSync(pcm, Buffer.from(b64, "base64"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", pcm, "-b:a", "128k", mp3]);
  const sec = dur(mp3);
  report.push(`- ${s.k} (${s.what}): ${sec.toFixed(1)} s, ${(words / sec).toFixed(2)} words per second overall (pauses included)`);
}
writeFileSync(path.join(out, "report.md"), report.join("\n") + "\n");
console.log(report.join("\n"));

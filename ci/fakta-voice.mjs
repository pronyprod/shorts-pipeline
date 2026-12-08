// FaktaMantra voice model for an episode (P-1208-a A1, owner via the planning chat, 8 Dec 2026).
//
//   node ci/fakta-voice.mjs [epNNN]      prints which model the voice will use, or "waiting-quota"
//
// Voice A = gemini-3.1 (Puck) is the main voice. When 3.1 has fewer requests left than an episode needs and the run
// allows the fallback (FAKTA_VOICE_FALLBACK=true, set by ci/stock.mjs plan: a live episode needed for tomorrow, or the
// stock episode while Fakta has under 2 days, and only while PomProds is paused), gemini-3.8 voices it instead of a
// quota stop. The decision is in ci/rules.mjs (faktaVoiceModel, tested); this file only reads the counters.
// fakta-video/scripts/gemini-voice.mts uses pickFaktaVoice, so the cloud's start check and the voice agree.
import { appendFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FAKTA_FALLBACK_MODEL, FAKTA_MAIN_MODEL, faktaVoiceModel } from "./rules.mjs";

const repo = path.resolve(import.meta.dirname, "..");
const LIMIT = 10;
const FILES = ["fakta-video", "whatif-video", "my-video"].map((p) => path.join(repo, p, ".tts-quota.json"));
export const pacificDay = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(now);
const readJson = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : { days: {} });
// requests left today for a model, over every channel's counter (one Google project)
export const leftFor = (model, now = new Date()) =>
  Math.max(0, LIMIT - FILES.reduce((a, f) => a + (readJson(f).days?.[pacificDay(now)]?.[model]?.used ?? 0), 0));
export const LEDGER = path.join(repo, "fakta-video", "voice-models.json");

// the run allows the fallback: FAKTA_VOICE_FALLBACK=true, or "voiceFallback": true in ci-out/context.json (both written by
// the episode workflow from ci/stock.mjs plan; never in a test run)
export const fallbackAllowed = (env = process.env) => {
  if (env.FAKTA_VOICE_FALLBACK === "true") return true;
  const ctx = path.join(repo, "ci-out", "context.json");
  try {
    const c = JSON.parse(readFileSync(ctx, "utf8"));
    return c.voiceFallback === true && c.test !== true && c.channel === "fakta";
  } catch {
    return false;
  }
};
// work = data/tts/<ep> (model.json there keeps one model per episode; .wav files in raw/ = takes already made)
export const pickFaktaVoice = (work, env = process.env) => {
  const mf = path.join(work, "model.json");
  const chosen = existsSync(mf) ? JSON.parse(readFileSync(mf, "utf8")).model : undefined;
  const raw = path.join(work, "raw");
  const hasTake = !chosen && existsSync(raw) && readdirSync(raw).some((f) => f.endsWith(".wav"));
  return faktaVoiceModel({ chosen, hasTake, left31: leftFor(FAKTA_MAIN_MODEL), left38: leftFor(FAKTA_FALLBACK_MODEL), fallback: fallbackAllowed(env) });
};
// called by gemini-voice.mts with its first request: fixes the episode's model, and records every fallback episode in
// fakta-video/voice-models.json (the weekly review compares their views with voice A's)
export const rememberFaktaVoice = (work, episode, pick) => {
  const mf = path.join(work, "model.json");
  if (existsSync(mf)) return;
  writeFileSync(mf, `${JSON.stringify({ model: pick.model, why: pick.why }, null, 2)}\n`);
  if (!pick.fallback) return;
  const list = existsSync(LEDGER) ? JSON.parse(readFileSync(LEDGER, "utf8")) : [];
  const ep = String(episode).replace(/^ep/i, "Ep").replace(/v\d+$/i, "");
  if (!list.some((e) => e.episode === ep)) {
    list.push({ episode: ep, model: pick.model, voice: "B (3.8 fallback)", at: new Date().toISOString(), why: pick.why });
    writeFileSync(LEDGER, `${JSON.stringify(list, null, 2)}\n`);
  }
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `**Voice fallback:** ${ep} uses ${pick.model} (${pick.why}).\n\n`);
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ep = process.argv[2];
  const work = ep ? path.join(repo, "fakta-video", "data", "tts", ep.toLowerCase()) : path.join(repo, "fakta-video", "data", "tts", "_none");
  const p = pickFaktaVoice(work);
  const left = leftFor(p.model);
  // same threshold as before the fallback existed: under 2 requests left for the episode's model = a quota stop
  if (left < 2) console.log(`waiting-quota: ${p.model} has ${left} request(s) left; ${p.why} (resets 15:00 WIB)`);
  else console.log(`${p.model}${p.fallback ? " (FALLBACK, voice B)" : " (voice A)"}, ${left} requests left today: ${p.why}`);
}

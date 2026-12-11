// Production actions and their pre-flight (reliability plan layer 3, owner 7 Dec 2026; shared/RELIABILITY_PLAN.md).
// Used by ci/dispatch.mjs (sessions) and ci/doctor.mjs (the hourly cloud check). Network: GitHub API only (GH_TOKEN,
// GITHUB_REPOSITORY). Why: on 6 Dec a redo was started with half the Gemini quota gone and a 19:30 deadline nobody
// checked, and laptop scripts changed settings; every start now goes through preflightEpisode() first.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { activeLimit } from "./claude-limit.mjs";
import { CHANNELS, pausedChannels, sheetGet } from "./sheet.mjs";
import { GEMINI_CHANNELS, RUN_MINUTES, faktaDaysAhead, faktaTestVoiceProblem, faktaTomorrowCovered, geminiLeft, geminiResetAt, repo, resumeGeminiNeed } from "./rules.mjs";

const env = process.env;
export const REPO_NAME = () => env.GITHUB_REPOSITORY || "pronyprod/shorts-pipeline";
export const gh = async (method, url, body) => {
  const r = await fetch(`https://api.github.com/repos/${REPO_NAME()}${url}`, {
    method,
    headers: { authorization: `Bearer ${env.GH_TOKEN}`, accept: "application/vnd.github+json", "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`GitHub ${method} ${url}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.status === 204 ? {} : r.json();
};
const fmtWib = (d) => new Date(d.getTime() + 7 * 3600000).toISOString().slice(5, 16).replace("T", " ");

export const activeEpisodeRuns = async () => {
  let n = 0;
  for (const s of ["in_progress", "queued", "waiting", "pending", "requested"])
    n += (await gh("GET", `/actions/workflows/episode.yml/runs?status=${s}&per_page=1`)).total_count ?? 0;
  return n;
};

// Repository variables used as a small store that sessions can write at any hour without a push (pushes are not allowed
// 18:30-23:30 WIB): EXPECTATIONS (promises the doctor checks) and SCHEDULED (actions the doctor runs when due).
// The cloud reads them through VARS_JSON (toJSON(vars)); the GitHub token of a workflow cannot change variables.
export const readVarJson = async (name, varsJson = env.VARS_JSON) => {
  if (varsJson) {
    const v = JSON.parse(varsJson)[name];
    return v ? JSON.parse(v) : [];
  }
  try {
    return JSON.parse((await gh("GET", `/actions/variables/${name}`)).value);
  } catch (e) {
    if (/HTTP 404/.test(e.message)) return [];
    throw e;
  }
};
export const writeVarJson = async (name, list) => {
  const value = JSON.stringify(list);
  if (value.length > 40000) throw new Error(`${name} is too big (${value.length} chars); remove old entries`);
  try {
    await gh("PATCH", `/actions/variables/${name}`, { name, value });
  } catch (e) {
    if (!/HTTP 404/.test(e.message)) throw e;
    await gh("POST", "/actions/variables", { name, value });
  }
};

const stateOf = (channel) => {
  const f = path.join(repo, CHANNELS[channel].project, ".episode_state.json");
  return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null;
};

// Can an episode run for this channel be started now, and can it finish in time? { ok, problems[], notes[] }
//   redo: "EpNNN" for a new redo; deadline: Date the result must be released by; test: a test run.
export const preflightEpisode = async ({ channel, redo = "", deadline = null, test = false, now = new Date() }) => {
  const problems = [];
  const notes = [];
  if (!CHANNELS[channel]) return { ok: false, problems: [`unknown channel ${channel}`], notes };
  if (!test && pausedChannels(env, now.getTime()).includes(channel)) problems.push(`${channel} is paused (PAUSED_CHANNELS)`);
  const busy = await activeEpisodeRuns();
  if (busy) problems.push(`${busy} episode run(s) going or waiting (a new one would wait or cancel; start it after)`);
  const lim = activeLimit(now.getTime());
  if (lim) problems.push(`the last run hit a Claude usage limit; not before ${lim.until ?? lim.resetAt}`);
  const st = stateOf(channel);
  if (redo && st) problems.push(`an unfinished episode ${st.episode} is in the state file: start a plain run (no redo) to resume it`);
  if (st) notes.push(`resumes ${st.episode} (${st.status ?? `step ${st.step}`}${st.redo ? ", redo" : ""})`);
  if (GEMINI_CHANNELS.has(channel)) {
    const left = geminiLeft(CHANNELS[channel].project, now, undefined, channel === "fakta" ? { voiceB: env.FAKTA_VOICE_B ?? "off" } : {});
    // a resume after a quota stop needs a few requests, a resume past the voice none; a new episode or redo up to the
    // run cap of 4 (+1 spare) (rules.mjs resumeGeminiNeed)
    const need = redo ? 5 : resumeGeminiNeed(st);
    notes.push(`Gemini: ${left} of 10 left today (needs about ${need}); resets ${fmtWib(geminiResetAt(now))} WIB`);
    if (left < need) problems.push(`Gemini quota: ${left} left, needs about ${need}; start after ${fmtWib(geminiResetAt(now))} WIB`);
  }
  if (channel === "fakta" && test) {
    // owner 11 Dec 2026: spare voice A goes to stock/emergency episodes before tests until 2 days of stock
    const daysAhead = faktaDaysAhead(await sheetGet(`'${CHANNELS.fakta.queueTab}'!A3:E`), now);
    const p = faktaTestVoiceProblem({ channel, test, daysAhead });
    if (p) problems.push(p);
  }
  if (deadline) {
    const done = new Date(now.getTime() + ((RUN_MINUTES[channel] ?? 90) + 30) * 60000);
    notes.push(`would be ready about ${fmtWib(done)} WIB; deadline ${fmtWib(deadline)} WIB`);
    if (done > deadline) problems.push(`cannot be ready before the deadline ${fmtWib(deadline)} WIB (about ${fmtWib(done)} WIB)`);
  }
  return { ok: problems.length === 0, problems, notes };
};

export const dispatchEpisode = async ({ channel, test = false, redo = "", redoNote = "", brief = "" }) => {
  const since = new Date(Date.now() - 5000).toISOString();
  const inputs = { channel, test: test ? "true" : "false" };
  if (redo) Object.assign(inputs, { redo, redo_note: redoNote });
  if (brief) inputs.brief = brief;
  await gh("POST", "/actions/workflows/episode.yml/dispatches", { ref: "main", inputs });
  for (let i = 0; i < 12; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    const runs = (await gh("GET", "/actions/workflows/episode.yml/runs?event=workflow_dispatch&per_page=5")).workflow_runs ?? [];
    const run = runs.find((r) => r.created_at >= since.slice(0, 19));
    if (run) return run;
  }
  return null;
};

// Weekly compilation workflow (owner 9 Dec 2026: a private cloud test before the first live Saturday). A test is private
// and never counts in the series. Fakta: voice B may use its last requests only when tomorrow's daily Fakta episode is
// already queued (owner condition), read from the Fakta queue here and passed as the input daily_covered.
export const activeCompilationRuns = async () => {
  let n = 0;
  for (const s of ["in_progress", "queued", "waiting", "pending", "requested"])
    n += (await gh("GET", `/actions/workflows/compilation.yml/runs?status=${s}&per_page=1`)).total_count ?? 0;
  return n;
};
export const dispatchCompilation = async ({ channel, live = false, now = new Date() }) => {
  const dailyCovered = channel === "fakta" ? faktaTomorrowCovered(await sheetGet(`'${CHANNELS.fakta.queueTab}'!A3:E`), now) : false;
  const since = new Date(Date.now() - 5000).toISOString();
  await gh("POST", "/actions/workflows/compilation.yml/dispatches", { ref: "main", inputs: { channel, live: live ? "true" : "false", daily_covered: dailyCovered ? "true" : "false" } });
  let run = null;
  for (let i = 0; i < 12 && !run; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    run = ((await gh("GET", "/actions/workflows/compilation.yml/runs?event=workflow_dispatch&per_page=5")).workflow_runs ?? []).find((r) => r.created_at >= since.slice(0, 19)) ?? null;
  }
  return { run, dailyCovered, since };
};

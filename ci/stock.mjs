// 3-day stock (owner, 21 Nov 2026): each channel's queue should reach 3 days ahead, within the limits.
// The workflow runs this; Claude never does.
//
//   node ci/stock.mjs plan                         round 1/2 of an episode run: make an episode now?  (GITHUB_OUTPUT)
//   node ci/stock.mjs queue-held [--channel X] [--only-if-needed]
//                                                  queue a held stock episode when the upload window allows
//                                                  (morning job), or, with --only-if-needed, only when channel X has
//                                                  nothing queued for tomorrow (start of X's nightly run)
//   node ci/stock.mjs kick                         health heartbeat: start the queue-later job when held stock is ready
//   node ci/stock.mjs window [--own X]             print the upload window and gap checks (for testing)
//
// Making and queueing are separate, because the upload limit binds: 3 episodes a day are needed and at most
// MAX_UPLOADS_24H (default 4) queue rows may be added in any rolling 24 h (each new row = one Zapier upload; the
// Added column is the clock). GitHub starts the nightly runs up to hours late, so an extra row added at night often
// has no room; held episodes are queued by a small morning job instead, far from the nightly runs.
//
// Rules (D = the run's start date in WIB; "ahead" = latest live Publish at date minus D, in days; "held" = episodes
// made and released but not yet queued, in ci/stock/held.json):
//   plan, round 1: redo, unfinished episode, delivery retry, or nothing queued for tomorrow: always make.
//                  otherwise: STOCK on: make while ahead + held < 3; STOCK off: one per run as before.
//   plan, round 2: STOCK on (or a forced test), round 1 delivered, ahead + held < 3, Country Flux first (a second
//                  PomProds / Fakta episode only when Country Flux has ahead + held >= 3), Gemini quota (today's
//                  requests for the channel's model + this episode's need + 3 spare <= daily limit), and time
//                  (minutes since the run started + the channel's typical episode time <= 200).
//   queueing (deliver.mjs, queue-held): nothing queued for tomorrow -> queue now; otherwise only when the upload
//                  window allows (windowCheck), else hold.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { CHANNELS, activeChannels, doubleActive, nextSlot, pausedChannels, sheetGet, slotTimes } from "./sheet.mjs";
import { FAKTA_FALLBACK_MODEL, FAKTA_MAIN_MODEL, FAKTA_SPARE_STOCK, FAKTA_STOCK_MIN, faktaEmergencyRound, faktaFallbackAllowed, faktaStockRound, emergencyFirst, lateRunSkip, testStockOk } from "./rules.mjs";

const repo = path.resolve(import.meta.dirname, "..");
const env = process.env;
export const TARGET_DAYS = 3;
// Gemini requests kept spare for re-takes. Fakta needs ~4 per episode, so with 3 spare (4 + 4 + 3 = 11 of 10) it could
// never make a second episode a day and never build stock; 2 spare allows exactly two (owner 27 Nov 2026). The quota
// resets at 15:00 WIB, before the nightly runs, so a tight day never blocks the next night's episode.
const SPARE_OF = { whatif: 3, fakta: 2 };
const SPARE = 3;
const NEED = { whatif: { model: "gemini-3.8-flash-tts", requests: 3, minutes: 90 }, fakta: { model: "gemini-3.1-flash-tts-preview", requests: 4, minutes: 50 }, countryballs: { minutes: 35 } };
const H = 3600 * 1000;
const WIB = 7 * H;
export const wibDate = (d) => new Date(d.getTime() + WIB).toISOString().slice(0, 10);
const addDays = (s, n) => new Date(Date.parse(`${s}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
export const maxUploads = () => Number(env.MAX_UPLOADS_24H || 4);
// Hard cap (owner 27 Nov 2026): Zapier throttles its YouTube step and a throttled run is held for good ("On hold",
// never retried; 25-26 Nov: 5 videos never uploaded, 5 in 24 h was exactly the throttle point). Even an episode that
// is needed for tomorrow is never queued past 4 in any rolling 24 h: it is held and the queue-later job queues it as
// soon as the window allows. Rows Zapier throttled keep their Added time, so they count too (Zapier counted them).
export const HARD_CAP = () => Number(env.HARD_UPLOADS_24H || 4);
// Gap (owner 27 Nov 2026): at least QUEUE_GAP_H hours (default 2) between ANY two queue rows, all channels together
// (the 26 Nov rows 22 min apart were both throttled). Rows are written only by the episode delivery and the
// queue-later workflow, and neither writes while the other is busy.
export const GAP_H = () => Number(env.QUEUE_GAP_H ?? 2);
const fmtW = (t) => new Date(t + WIB).toISOString().slice(5, 16).replace("T", " ");
export const gapCheck = (queues, now = Date.now()) => {
  const last = Math.max(0, ...Object.values(addedTimes(queues)).flat().filter((t) => t <= now + 60000));
  const until = last + GAP_H() * H;
  return { ok: now >= until, last, until, detail: last ? `last queue row added ${fmtW(last)} WIB; the next may go from ${fmtW(until)} WIB (at least ${GAP_H()} h between any two rows)` : "no queue row yet" };
};
// a held episode the upload watchdog took back (Zapier throttled it) waits until notBefore: never re-queued at once
export const readyHeld = (h, now = Date.now()) => !h.notBefore || Date.parse(h.notBefore) <= now;
// the queue-later workflow (.github/workflows/queue-later.yml): the only job that queues held stock
const canApi = () => !!(env.GH_TOKEN && env.GITHUB_REPOSITORY);
const ghApi = async (p, o = {}) => {
  const r = await fetch(`https://api.github.com/repos/${env.GITHUB_REPOSITORY}${p}`, { ...o, headers: { authorization: `Bearer ${env.GH_TOKEN}`, accept: "application/vnd.github+json" } });
  return r.status === 204 ? { status: 204 } : { status: r.status, ...(await r.json().catch(() => ({}))) };
};
export const queueLaterActive = async () => {
  if (!canApi()) return 0;
  const j = await ghApi("/actions/workflows/queue-later.yml/runs?per_page=10");
  return (j.workflow_runs ?? []).filter((r) => r.status !== "completed" && String(r.id) !== String(env.GITHUB_RUN_ID ?? "")).length;
};
export const startQueueLater = async (why) => {
  if (!canApi()) return "not started (no GitHub token here)";
  if (env.QUEUE_LATER === "true") return "not started (this is the queue-later job)";
  if (await queueLaterActive()) return "already running";
  const r = await ghApi("/actions/workflows/queue-later.yml/dispatches", { method: "POST", body: JSON.stringify({ ref: "main", inputs: { why: String(why).slice(0, 200) } }) });
  return r.status === 204 ? "started" : `dispatch failed (HTTP ${r.status})`;
};
// is an episode run writing its queue row right now (its Deliver step in progress)?
export const deliverRunning = async () => {
  if (!canApi()) return false;
  const runs = await ghApi("/actions/workflows/episode.yml/runs?status=in_progress&per_page=5");
  for (const run of runs.workflow_runs ?? []) {
    const jobs = await ghApi(`/actions/runs/${run.id}/jobs`);
    if ((jobs.jobs ?? []).some((j) => (j.steps ?? []).some((s) => s.name.startsWith("Deliver") && s.status === "in_progress"))) return true;
  }
  return false;
};
export const HELD = path.join(repo, "ci", "stock", "held.json");
export const readHeld = () => (existsSync(HELD) ? JSON.parse(readFileSync(HELD, "utf8")) : []);
export const writeHeld = (list) => {
  mkdirSync(path.dirname(HELD), { recursive: true });
  writeFileSync(HELD, `${JSON.stringify(list, null, 2)}\n`);
};

// ---------- the queues ----------
export const loadQueues = async () => {
  const q = {};
  for (const [key, ch] of Object.entries(CHANNELS)) q[key] = (await sheetGet(`'${ch.queueTab}'!A:F`)).slice(2);
  return q;
};
const liveDates = (rows) => rows.map((r) => String(r[4] ?? "").slice(0, 10)).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
export const latestOf = (queues, key) => liveDates(queues[key]).sort().pop() ?? "";
export const aheadOf = (queues, key, D) => {
  const l = latestOf(queues, key);
  return l ? Math.round((Date.parse(l) - Date.parse(D)) / 86400000) : -99;
};
// Must this episode be queued now, whatever the upload window? Only when nothing is queued for the next day of its
// night. A run that starts 00:00-05:59 WIB (a scheduled run hours late, or a manual catch-up) belongs to the night
// before, so it is urgent only when nothing is queued for TODAY (owner, 22 Nov 2026).
export const urgency = (queues, key, runStartIso) => {
  const t = Date.parse(runStartIso);
  const D = wibDate(new Date(t));
  const lateNight = new Date(t + WIB).getUTCHours() < 6;
  const needDay = lateNight ? wibDate(new Date(t - 86400000)) : D;
  return { needed: aheadOf(queues, key, needDay) < 1, lateNight, D };
};
// "2026-11-21 04:19 (Claude)" (WIB) -> ms
const addedAt = (cell) => {
  const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}):(\d{2})/.exec(String(cell ?? ""));
  return m ? Date.parse(`${m[1]}T${m[2]}:${m[3]}:00+07:00`) : NaN;
};
// every queue row ever added (REMOVED rows too: they were uploaded), per channel
export const addedTimes = (queues) => Object.fromEntries(Object.entries(queues).map(([k, rows]) => [k, rows.map((r) => addedAt(r[5])).filter((t) => !Number.isNaN(t)).sort((a, b) => a - b)]));

// Would one more queue row now keep every rolling 24 h window at or under the limit?
// Counts the rows already added, this one, and the nightly episodes that will HAVE to be queued in the next 24 h:
// a channel must make one on the night its queue runs out (ahead < 1). Expected at its cron time (19:20, 20:20,
// 21:20 WIB) + 1 h, or within the hour if that time has passed. Channels with tomorrow covered are not counted:
// their own nightly delivery passes this same check. `own` = the channel whose nightly episode this row IS.
const CRON_WIB = { countryballs: 19 + 20 / 60, whatif: 20 + 20 / 60, fakta: 21 + 20 / 60 };
// predict: false for the HARD cap: only real rows count (a needed episode goes before tonight's predicted ones,
// which pass this same check when they come)
export const windowCheck = ({ queues, now = Date.now(), own = null, cap = maxUploads(), count = 1, predict = true }) => {
  const times = addedTimes(queues);
  const events = Object.values(times).flat().filter((t) => t > now - 48 * H && t <= now);
  const D = wibDate(new Date(now));
  const predicted = [];
  for (const key of Object.keys(times)) {
    if (key === own || !predict) continue;
    const ahead = Math.max(0, aheadOf(queues, key, D));
    let t = Date.parse(`${addDays(D, ahead)}T00:00:00+07:00`) + (CRON_WIB[key] + 1) * H;
    if (t <= now) t = now + 1 * H;
    if (t < now + 24 * H) predicted.push(t);
  }
  const all = [...events, ...Array.from({ length: count }, (_, i) => now + i), ...predicted].sort((a, b) => a - b);
  let worst = 0;
  let worstStart = now;
  for (const s of all.filter((t) => t > now - 24 * H && t <= now)) {
    const n = all.filter((t) => t >= s && t < s + 24 * H).length;
    if (n > worst) [worst, worstStart] = [n, s];
  }
  const fmt = (t) => new Date(t + WIB).toISOString().slice(5, 16).replace("T", " ");
  return { ok: worst <= cap, worst, cap, detail: `busiest 24 h window from ${fmt(worstStart)} WIB would hold ${worst} uploads (limit ${cap}; ${events.filter((t) => t > now - 24 * H).length} in the last 24 h, ${predicted.length} nightly episode(s) that must still come)` };
};

const geminiOk = (channel, lines) => {
  if (!NEED[channel].model) return true;
  const pacific = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
  let used = 0;
  let limit = 10;
  for (const p of ["whatif-video", "fakta-video"]) {
    const f = path.join(repo, p, ".tts-quota.json");
    if (!existsSync(f)) continue;
    const q = JSON.parse(readFileSync(f, "utf8"));
    used += q.days?.[pacific]?.[NEED[channel].model]?.used ?? 0;
    limit = q.limits?.[NEED[channel].model]?.perDay ?? limit;
  }
  const spare = SPARE_OF[channel] ?? SPARE;
  lines.push(`Gemini ${NEED[channel].model}: ${used} of ${limit} used on Pacific day ${pacific}; this episode needs about ${NEED[channel].requests}, keep ${spare} spare`);
  return used + NEED[channel].requests + spare <= limit;
};

// today's Gemini requests per model (Pacific day), over every channel's counter file
const geminiUsed = () => {
  const pacific = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
  const used = {};
  for (const p of ["whatif-video", "fakta-video", "my-video"]) {
    const f = path.join(repo, p, ".tts-quota.json");
    if (!existsSync(f)) continue;
    for (const [m, v] of Object.entries(JSON.parse(readFileSync(f, "utf8")).days?.[pacific] ?? {})) used[m] = (used[m] ?? 0) + (v?.used ?? 0);
  }
  return used;
};

const summary = (text) => {
  console.log(text);
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `${text}\n\n`);
};
const logLine = (line) => {
  const LOG = path.join(repo, "shared", "PROJECT_LOG.md");
  const text = readFileSync(LOG, "utf8");
  writeFileSync(LOG, `${text.replace(/\s*$/, "")}\n${line}\n`);
};

// ---------- commands ----------
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
const cmd = isMain ? process.argv[2] : null;
const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};

if (cmd === "plan") {
  const channel = env.CHANNEL;
  const c = CHANNELS[channel];
  if (!c) throw new Error("CHANNEL not set");
  const round = Number(env.ROUND || 1);
  const stockOn = env.STOCK === "on";
  const force = env.STOCK_FORCE === "true";
  const runStart = new Date(env.RUN_START || Date.now());
  const D = wibDate(runStart);
  const queues = await loadQueues();
  const held = readHeld().filter((h) => !h.test);
  const heldOf = (k) => held.filter((h) => h.channel === k).length;
  const level = (k) => aheadOf(queues, k, D) + heldOf(k);
  // emergency (evergreen) episodes, released but not queued; the health job uses one only when tomorrow would be empty
  const EMERG_FILE = path.join(repo, "ci", "stock", "emergency.json");
  const emergencyOf = (k) => (existsSync(EMERG_FILE) ? JSON.parse(readFileSync(EMERG_FILE, "utf8")) : []).filter((e) => e.channel === k).length;
  let wantEmergency = false;
  // second daily video: two episodes a night keep two slots a day filled, so the target is one day higher
  const fulls = Object.fromEntries(Object.keys(CHANNELS).map((k) => [k, queues[k].map((r) => String(r[4] ?? "")).filter((x) => /^\d{4}-\d{2}-\d{2}T/.test(x))]));
  const double = doubleActive(channel, fulls, D);
  const target = TARGET_DAYS + (double ? 1 : 0);
  const lines = Object.keys(CHANNELS).map((k) => `${CHANNELS[k].sheetName}: latest queued ${latestOf(queues, k) || "none"} = ${aheadOf(queues, k, D)} day(s) ahead of ${D}, ${heldOf(k)} held (target ${TARGET_DAYS})`);
  const decide = (make, kind, reason) => {
    // covered = tomorrow already has a video (a parked episode may then get its repair attempt, ci/stop-retry.mjs)
    // P-1208-a A1/A3: may this Fakta episode's voice fall back to gemini-3.8 when 3.1 is short? (gemini-voice.mts decides)
    const fb = channel === "fakta" && make && faktaFallbackAllowed({ test: env.TEST === "true", whatifPaused: pausedChannels().includes("whatif"), voiceB: env.FAKTA_VOICE_B ?? "off", ahead: aheadOf(queues, channel, D), round, level: level(channel) });
    if (fb) lines.push("FaktaMantra voice: gemini-3.8 (voice B) takes over if 3.1 is short (P-1208-c voice policy)");
    if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `make=${make}\nkind=${kind}\ncovered=${aheadOf(queues, channel, D) >= 1}\nvoice_fallback=${fb}\n`);
    summary(`**Round ${round} plan (${c.sheetName}): ${make ? "MAKE" : "SKIP"}, ${kind}.** ${reason}\n${lines.map((l) => `- ${l}`).join("\n")}`);
    process.exit(0);
  };
  const state = path.join(repo, c.project, ".episode_state.json");
  const pending = path.join(repo, "ci", "pending", `${channel}.json`);
  const ahead = aheadOf(queues, channel, D);
  // A SCHEDULED run that GitHub starts after midnight (00:00-05:59 WIB) belongs to the night before. When that night's
  // episode is already queued (nothing missing for today), it makes nothing: the evening run makes the next one.
  // Why (22 Nov 2026): the scheduled runs of 21 Nov started at 02:29, 03:07 and 03:35 WIB, after the owner's manual
  // catch-up runs had already made the night's episodes; they started Claude again and ran into the Claude usage
  // limit (PomProds and Fakta stopped within seconds, "ended without a result file"). Manual runs still run.
  const urg = urgency(queues, channel, runStart.toISOString());
  // (21 Dec 2026) but only when 2 days are ready: these late runs are the ones that build the stock (rules lateRunSkip)
  const late = { skip: lateRunSkip({ scheduled: env.GITHUB_EVENT_NAME === "schedule", test: env.TEST === "true", lateNight: urg.lateNight, needed: urg.needed, level: level(channel) }),
    reason: `Late scheduled run (started after midnight WIB): this night's ${c.sheetName} episode is already queued (latest ${latestOf(queues, channel) || "none"}); the evening run makes the next one.` };
  if (env.REDO && round === 1) decide(true, "redo", `Redo of ${env.REDO}.`);
  if (pausedChannels().includes(channel) && env.TEST !== "true")
    decide(false, "paused", `${c.sheetName} is paused (repository variable PAUSED_CHANNELS): no new episodes. Queued videos still go out.`);
  // owner 21 Dec 2026: no FaktaMantra test (the weekly self-test, 21 Dec 03:38) takes voice A before 2 days of stock and
  // one emergency episode exist. A test with its own brief was already checked by the door or the test queue.
  if (channel === "fakta" && env.TEST === "true" && !env.BRIEF && !testStockOk(channel, level(channel), emergencyOf(channel)))
    decide(false, "test-waits", `FaktaMantra has ${level(channel)} day(s) of stock and ${emergencyOf(channel)} emergency episode(s): voice A is kept for them; the test runs again next week.`);
  if (round === 1) {
    if (env.REDO) decide(true, "redo", `Redo of ${env.REDO}.`);
    if (existsSync(state)) decide(true, "resume", "An unfinished episode is in the state file: it is finished first.");
    if (existsSync(pending) && env.TEST !== "true") decide(true, "delivery-retry", "A delivery from an earlier run is retried.");
    if (late.skip) decide(false, "late-night", late.reason);
    if (ahead < 1) decide(true, "mandatory", `Nothing queued for ${addDays(D, 1)} yet.`);
    if (emergencyFirst({ channel, test: env.TEST === "true", stockOn, ahead, level: level(channel), emergency: emergencyOf(channel), left31: 10 - (geminiUsed()[FAKTA_MAIN_MODEL] ?? 0) }))
      decide(true, "emergency", `FaktaMantra has ${level(channel)} days of stock and no emergency (evergreen) episode: that comes first (owner 21 Dec 2026); released, not queued.`);
    if (!stockOn && !force) decide(true, "daily", "Stock is off: the usual one episode per run (queued if the upload window allows, else held).");
    if (level(channel) >= target) decide(false, "at-target", `${c.sheetName} already has ${level(channel)} days (queued + held).`);
    decide(true, "daily", `Below the ${TARGET_DAYS}-day target (${level(channel)} queued + held): the usual episode.`);
  }
  if (late.skip) decide(false, "late-night", late.reason);
  if (!stockOn && !force) decide(false, "stock-off", "Stock building is off (repository variable STOCK).");
  if (env.REDO) decide(false, "redo", "No second episode after a redo.");
  if (existsSync(state)) decide(false, "unfinished", "The first episode of this run did not finish (state file).");
  if (existsSync(pending)) decide(false, "pending", "The first episode's delivery did not finish.");
  // round 1 delivered = queued, or held by the gap / cap in THIS run (27 Nov 2026: with cap 4 a needed episode is often
  // held at night; that is a delivery, so the stock round may still run)
  const heldThisRun = held.some((h) => h.channel === channel && String(h.run) === String(env.GITHUB_RUN_ID ?? "-"));
  if (ahead < 1 && !heldThisRun && env.TEST !== "true") decide(false, "first-failed", "Tomorrow is still not covered: the first episode did not deliver.");
  const timeOk = async () => {
    let startedMs = runStart.getTime();
    try {
      const r = await fetch(`https://api.github.com/repos/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`, { headers: { authorization: `Bearer ${env.GH_TOKEN}` } });
      if (r.ok) startedMs = Date.parse((await r.json()).run_started_at) || startedMs;
    } catch {}
    const used = Math.round((Date.now() - startedMs) / 60000);
    lines.push(`time: ${used} min since this run started; a ${c.sheetName} episode takes about ${NEED[channel].minutes} min; limit 200`);
    return used + NEED[channel].minutes <= 200;
  };
  // owner 9 Dec 2026: once voice B's split fix is proven (ci/stock/voice-b.json), FaktaMantra's second round makes
  // 1-2 evergreen EMERGENCY episodes with voice B first (before the stock round below and the weekly compilation)
  // stock to 2 days first, then the emergency episode (owner 21 Dec 2026)
  if (channel === "fakta" && level(channel) >= FAKTA_STOCK_MIN) {
    const vb = path.join(repo, "ci", "stock", "voice-b.json");
    const proven = existsSync(vb) && JSON.parse(readFileSync(vb, "utf8")).proven === true;
    const used = geminiUsed();
    const er = faktaEmergencyRound({ emergency: emergencyOf(channel), voiceBProven: proven, left38: 10 - (used[FAKTA_FALLBACK_MODEL] ?? 0), left31: 10 - (used[FAKTA_MAIN_MODEL] ?? 0), voiceB: env.FAKTA_VOICE_B ?? "off", test: env.TEST === "true", whatifPaused: pausedChannels().includes("whatif") });
    lines.push(`FaktaMantra emergency episodes: ${emergencyOf(channel)} (${er.why})`);
    if (er.make && (await timeOk())) decide(true, "emergency", `FaktaMantra emergency (evergreen) episode with voice ${er.voice} (owner 9/10 Dec 2026): ${er.why}; released, not queued.`);
  }
  // P-1208-a A3: until FaktaMantra has 2 days (queued + held), a second Fakta episode as STOCK (never a second daily
  // video) from spare quota: 3.1 left after the live episode, else the idle 3.8 of paused PomProds. Comes before the
  // "Country Flux first" rule; everything above (stock on, round 1 delivered, no unfinished episode) still applies.
  if (channel === "fakta" && env.TEST !== "true" && level(channel) < FAKTA_SPARE_STOCK) {
    const used = geminiUsed();
    lines.push(`Gemini today: ${Object.entries(used).map(([m, n]) => `${m} ${n}`).join(", ") || "none used"}; FaktaMantra has ${level(channel)} of ${FAKTA_SPARE_STOCK} days (P-1208-a A3 / P-1208-b)`);
    const r = faktaStockRound({ level: level(channel), used, whatifPaused: pausedChannels().includes("whatif"), voiceB: env.FAKTA_VOICE_B ?? "off" });
    if (!r.make) decide(false, "gemini-quota", `FaktaMantra is under ${FAKTA_SPARE_STOCK} days, but neither 3.1 nor 3.8 has spare quota for a stock episode.`);
    if (!(await timeOk())) decide(false, "time", "Not enough time left in this run.");
    decide(true, "stock", `FaktaMantra stock episode (P-1208-a A3 / P-1208-b: ${level(channel)} of ${FAKTA_SPARE_STOCK} days; voice ${r.viaFallback ? "gemini-3.8 fallback" : "3.1"}); queued if the upload window allows, else held.`);
  }
  if (!force && level(channel) >= target) {
    // at the stock target: make an emergency (evergreen) episode while the channel has fewer than 2 (owner 27 Nov 2026)
    if (emergencyOf(channel) >= 2) decide(false, "at-target", `${c.sheetName} already has ${level(channel)} days (queued + held) and ${emergencyOf(channel)} emergency episodes.`);
    // stock first (owner 27 Nov 2026): emergency episodes only once EVERY channel has its 3 days, so Claude's usage
    // and the run time go to the channels that are still short
    const short = activeChannels().filter((k) => level(k) < TARGET_DAYS);
    if (short.length) decide(false, "stock-first", `${c.sheetName} is at its target; emergency episodes wait until every channel has ${TARGET_DAYS} days (short: ${short.map((k) => `${CHANNELS[k].sheetName} ${level(k)}`).join(", ")}).`);
    wantEmergency = true;
  }
  if (!force && channel !== "countryballs" && level("countryballs") < TARGET_DAYS)
    decide(false, "countryballs-first", `Country Flux first while building stock (it has ${level("countryballs")} days queued + held).`);
  if (!geminiOk(channel, lines)) decide(false, "gemini-quota", `Not enough Gemini quota left with ${SPARE_OF[channel] ?? SPARE} spare.`);
  if (!(await timeOk())) decide(false, "time", "Not enough time left in this run.");
  if (double) lines.push(`${c.sheetName} makes two a day now (second slot ${CHANNELS[channel].time2})`);
  if (wantEmergency) decide(true, "emergency", `Emergency (evergreen) episode: ${c.sheetName} has ${level(channel)} days and ${emergencyOf(channel)} of 2 emergency episodes; released, not queued.`);
  decide(true, double ? "second-daily" : "stock", `Second episode ${double ? "(second daily video)" : "for the stock"} (${level(channel)} days queued + held, target ${TARGET_DAYS}); queued if the upload window allows, else held for the morning job.`);
} else if (cmd === "queue-held") {
  // --later: run by the queue-later workflow (the only job that queues held stock, owner 27 Nov 2026). Exit codes for
  // its loop: 0 done, 10 queued one and a needed episode is still held (run again), 11 a needed episode waits (for the
  // 2-hour gap or a delivery in progress): the workflow sleeps the seconds written to QUEUE_WAIT_FILE and runs again.
  const test = env.TEST === "true";
  const only = arg("channel");
  const ifNeeded = process.argv.includes("--only-if-needed");
  const later = process.argv.includes("--later");
  const lines2 = [];
  const done = (text, code = 0) => {
    summary(`${text}${lines2.length ? `\n${lines2.map((l) => `- ${l}`).join("\n")}` : ""}`);
    process.exit(code);
  };
  const waitFor = (seconds, why) => {
    if (env.QUEUE_WAIT_FILE) writeFileSync(env.QUEUE_WAIT_FILE, String(Math.max(60, Math.round(seconds))));
    done(`Held stock: a needed episode waits ${Math.round(seconds / 60)} min: ${why}`, 11);
  };
  let held = readHeld().filter((h) => !!h.test === test);
  if (only) held = held.filter((h) => h.channel === only);
  if (!held.length) done("Held stock: none to queue.");
  const queues = await loadQueues();
  const now = new Date();
  const D = wibDate(now);
  const needy = () => held.some((x) => readyHeld(x) && aheadOf(queues, x.channel, D) < 1);
  const waiting = held.filter((x) => !readyHeld(x));
  if (waiting.length) lines2.push(`not before their time (Zapier throttled them): ${waiting.map((x) => `${CHANNELS[x.channel].sheetName} ${x.episode} from ${x.notBefore}`).join(", ")}`);
  // at least GAP_H hours between any two queue rows of all channels (the Added column is the clock)
  if (!test) {
    const g = gapCheck(queues, now.getTime());
    if (!g.ok) {
      if (later && needy()) waitFor((g.until - now.getTime()) / 1000 + 90, g.detail);
      done(`Held stock: nothing queued now: ${g.detail}`);
    }
    if (await deliverRunning()) {
      if (later && needy()) waitFor(120, "an episode run is writing its queue row");
      done("Held stock: nothing queued now: an episode run is writing its queue row");
    }
  }
  // per channel, only its OLDEST ready held episode may go next (strict order); a series Part 1 goes together with
  // its Part 2, and not before that Part 2 is held too
  const firsts = Object.keys(CHANNELS).map((k) => held.filter((x) => x.channel === k && readyHeld(x))[0]).filter(Boolean);
  // priority: a needed channel, the most urgent first (nothing for TODAY before nothing for tomorrow), then Country
  // Flux, then the channel with the fewest days
  const rank = (h) => { const ah = aheadOf(queues, h.channel, D); return [ah < 1 ? 0 : 1, ah < 1 ? ah : 0, h.channel === "countryballs" ? 0 : 1, ah, h.made ?? ""]; };
  firsts.sort((a, b) => {
    const x = rank(a);
    const y = rank(b);
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
    return 0;
  });
  let h;
  let batch;
  let needed;
  let w;
  let capWait = Infinity;
  for (const cand of firsts) {
    // never queue an episode twice: one that already has a live queue row only leaves held stock
    if (!test && queues[cand.channel].some((r) => r[0] === cand.episode && /^\d{4}-\d{2}-\d{2}T/.test(String(r[4] ?? "")))) {
      writeHeld(readHeld().filter((x) => !(x.channel === cand.channel && x.episode === cand.episode && !x.test)));
      logLine(`- **${CHANNELS[cand.channel].sheetName} ${cand.episode} left held stock (${D}):** it already has a live queue row; not queued again.`);
      done(`Held stock: ${CHANNELS[cand.channel].sheetName} ${cand.episode} already queued; removed from held`, later ? 10 : 0);
    }
    const n = aheadOf(queues, cand.channel, D) < 1;
    let group = [cand];
    if (cand.series?.part === 1) {
      const p2 = held.filter((x) => x.channel === cand.channel)[1];
      if (p2?.series?.part === 2) group = [cand, p2];
      else if (!n) {
        lines2.push(`${CHANNELS[cand.channel].sheetName} ${cand.episode} is a series Part 1: waits for its Part 2`);
        continue;
      }
    }
    if (ifNeeded && !n) {
      lines2.push(`${CHANNELS[cand.channel].sheetName} ${cand.episode} stays held (tomorrow is covered)`);
      continue;
    }
    const check = windowCheck({ queues, now: now.getTime(), count: group.length });
    const hard = n && windowCheck({ queues, now: now.getTime(), count: 1, cap: HARD_CAP(), predict: false });
    if (!test && n && !hard.ok) {
      // when does the window open? the queue-later job sleeps until then (within its run time)
      for (let m = 5; m <= 300; m += 5) {
        if (windowCheck({ queues, now: now.getTime() + m * 60000, count: 1, cap: HARD_CAP(), predict: false }).ok) {
          capWait = Math.min(capWait, m * 60 + 60);
          break;
        }
      }
      lines2.push(`${CHANNELS[cand.channel].sheetName} ${cand.episode} is needed but waits: hard cap: ${hard.detail}`);
      continue;
    }
    if (!n && !check.ok && !test) {
      lines2.push(`${CHANNELS[cand.channel].sheetName} ${cand.episode} waits: ${check.detail}`);
      continue;
    }
    [h, batch, needed, w] = [cand, group, n, check];
    break;
  }
  if (!h && later && capWait < Infinity) waitFor(capWait, "the upload window (hard cap) opens then");
  if (!h) done("Held stock: nothing queued now.");
  const c = CHANNELS[h.channel];
  const fullsOf = (k) => queues[k].map((r) => String(r[4] ?? "")).filter((x) => /^\d{4}-\d{2}-\d{2}T/.test(x));
  const double = doubleActive(h.channel, Object.fromEntries(Object.keys(CHANNELS).map((k) => [k, fullsOf(k)])), D);
  let dates = fullsOf(h.channel);
  // live: ONE row per run (the 2-hour gap); a series Part 2 stays held and goes next, at least 2 h later
  for (const item of test ? batch : batch.slice(0, 1)) {
    // a held episode is already made: 90 min lead is enough (Zapier polls every 15 min), not the 3 h of a new run
    let publishAt = nextSlot(dates, new Date(now.getTime() - 3 * H + 90 * 60000), slotTimes(h.channel, double));
    // same-day rescue (owner 27 Nov 2026: "no missed day"): the channel has nothing for TODAY and today's slot has
    // passed: publish today, at the next :00/:30 at least 90 min away, if that is before 19:00 WIB
    if (!test && aheadOf(queues, h.channel, D) < 0 && publishAt.slice(0, 10) > D) {
      const t = Math.ceil((now.getTime() + 90 * 60000) / (30 * 60000)) * 30 * 60000;
      const w = new Date(t + WIB).toISOString();
      if (w.slice(0, 10) === D && Number(w.slice(11, 13)) < 19) {
        publishAt = `${D}T${w.slice(11, 16)}:00+07:00`;
        lines2.push(`${c.sheetName} had nothing for today and its slot had passed: same-day rescue at ${w.slice(11, 16)} WIB`);
      }
    }
    const r = spawnSync("node", ["ci/sheet.mjs", "deliver", "--channel", item.channel, "--episode", item.episode, "--url", item.url, "--publish-at", publishAt, "--topic", item.topic ?? "", ...(test ? ["--test"] : [])], { cwd: repo, encoding: "utf8" });
    process.stdout.write(r.stdout ?? "");
    if (r.status !== 0) {
      logLine(`CHECK NEEDED: ${c.sheetName} ${item.episode} held stock could not be queued: ${(r.stderr ?? "").trim().slice(0, 300)} (${D})`);
      summary(`**CHECK NEEDED** queueing held ${c.sheetName} ${item.episode}: ${(r.stderr ?? "").trim().slice(0, 300)}`);
      process.exit(1);
    }
    const rows = JSON.parse(r.stdout.trim().split("\n").pop());
    const at = rows.publishAt ?? publishAt;
    dates = [...dates, at];
    writeHeld(readHeld().filter((x) => !(x.channel === item.channel && x.episode === item.episode && !!x.test === test)));
    held = held.filter((x) => !(x.channel === item.channel && x.episode === item.episode));
    logLine(`- **${c.sheetName} ${item.episode} queued from held stock${item.series ? ` (series Part ${item.series.part})` : ""}${test ? " (TEST, not for upload)" : ""} (${D}):** queued for ${at}; ${rows.queueTab} row ${rows.queueRow}, ${rows.uploadsTab} row ${rows.uploadsRow}; ${needed ? "nothing was queued for tomorrow" : w.detail}; video ${item.url}`);
    summary(`**${c.sheetName} ${item.episode}** queued from held stock for ${at} (${rows.queueTab} row ${rows.queueRow}).`);
  }
  // another needed episode still held: the queue-later job runs again (it waits for the gap)
  if (!test && later) {
    const q2 = await loadQueues();
    if (held.some((x) => readyHeld(x) && aheadOf(q2, x.channel, D) < 1)) process.exit(10);
  }
} else if (cmd === "kick") {
  // health heartbeat: start the queue-later job when a held episode is ready to be queued
  const ready = readHeld().filter((x) => !x.test && readyHeld(x));
  if (!ready.length) console.log("kick: no held episode ready to queue");
  else if (env.HEALTH_DRY === "true") console.log(`kick (dry): would start the queue-later job for ${ready.length} held episode(s)`);
  else console.log(`kick: queue-later job ${await startQueueLater(`heartbeat: ${ready.length} held episode(s) ready`)}`);
} else if (cmd === "window") {
  const queues = await loadQueues();
  console.log(windowCheck({ queues, own: arg("own") ?? null }));
  console.log("gap", gapCheck(queues));
  const D = wibDate(new Date());
  for (const k of Object.keys(CHANNELS)) console.log(k, "latest", latestOf(queues, k), "ahead", aheadOf(queues, k, D));
  console.log("held", readHeld());
} else if (cmd) {
  console.error("usage: stock.mjs plan | queue-held [--channel X] [--only-if-needed] [--later] | kick | window");
  process.exit(1);
}

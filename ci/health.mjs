// Morning health check and catch-up runs (owner, 25 Nov 2026). No Claude here.
//
//   node ci/health.mjs check     per channel: today / tomorrow / the day after covered (queued or held)? a missed day
//                                in the last 3 days? CHECK NEEDED / CLAUDE LIMIT lines of the last 2 days, an episode
//                                waiting for a fix. Problems -> GitHub issue "Health alert" (GitHub emails the owner),
//                                a "HEALTH ALERT" line in shared/PROJECT_LOG.md, and exit 1 (red run).
//   node ci/health.mjs reels     start the Reels job when its last run is over 75 min old (GitHub drops most of its crons)
//   node ci/health.mjs emergency after 15:00 WIB (Fakta 12:00) a channel with nothing for tomorrow and no held episode
//                                gets one of its emergency (evergreen) episodes put into held stock (then queued)
//   node ci/health.mjs resolve   an open "Health alert" issue is closed with "auto-repair succeeded" once every
//                                channel is covered again (or gets one "not fixed yet" note a day)
//   check --once                 the morning check only once a day, from 06:30 WIB (any trigger may run it)
//   node ci/health.mjs catchup   when a channel has nothing for tomorrow (queued + held) and no episode run is going,
//                                start that channel's episode run (workflow_dispatch, test off). One channel per call.
//
// Why: this week GitHub did not start the scheduled runs of 23 Nov evening at all and started the others 10-12 h
// late; PomProds and Fakta missed 24 Nov and PomProds 25 Nov. The catch-up does not wait for the schedule.
// Catch-up rules: no episode run in progress or waiting; a channel is not restarted within 4 h of its last catch-up
// (ci/stock/catchup.json); a channel whose episode stopped twice and waits for a fix is reported, not restarted;
// PomProds and Fakta (Gemini voices) only after the daily Gemini reset (15:00 WIB) or at night (20:00-05:59), so a
// retry never meets a used-up quota.
// Environment: GOOGLE_SA_JSON, SHEET_ID, GH_TOKEN, GITHUB_REPOSITORY (+ GITHUB_RUN_ID for links).
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CHANNELS, activeChannels, pausedChannels, sheetGet } from "./sheet.mjs";
import { activeLimit } from "./claude-limit.mjs";
import { faktaDoubleGate, FAKTA_DOUBLE_DAYS, FAKTA_SPARE_STOCK, redoDue as isRedoDue, testStockOk, TEST_MIN_STOCK, faktaStockCatchup, geminiLeft } from "./rules.mjs";

const repo = path.resolve(import.meta.dirname, "..");
const cmd = process.argv[2];
const env = process.env;
const WIB = 7 * 3600 * 1000;
const now = new Date();
const wibDate = (d) => new Date(d.getTime() + WIB).toISOString().slice(0, 10);
const wibHour = (d) => new Date(d.getTime() + WIB).getUTCHours() + new Date(d.getTime() + WIB).getUTCMinutes() / 60;
const addDays = (ymd, n) => new Date(Date.parse(`${ymd}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const today = wibDate(now);
const NAME = { countryballs: "Country Flux", whatif: "PomProds", fakta: "FaktaMantra" };
const GEMINI = new Set(["whatif", "fakta"]);
const out = [];
const say = (t) => {
  console.log(t);
  out.push(t);
};
const summary = () => env.GITHUB_STEP_SUMMARY && appendFileSync(env.GITHUB_STEP_SUMMARY, `${out.join("\n")}\n`);

const gh = async (method, url, body) => {
  const r = await fetch(`https://api.github.com/repos/${env.GITHUB_REPOSITORY}${url}`, {
    method,
    headers: { authorization: `Bearer ${env.GH_TOKEN}`, accept: "application/vnd.github+json", "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok && r.status !== 204) throw new Error(`GitHub ${method} ${url}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.status === 204 ? {} : r.json();
};

// live publish dates per channel (REMOVED rows have no Publish at) + held stock
const coverage = async () => {
  const held = existsSync(path.join(repo, "ci/stock/held.json")) ? JSON.parse(readFileSync(path.join(repo, "ci/stock/held.json"), "utf8")).filter((h) => !h.test) : [];
  const res = {};
  // paused channels (PAUSED_CHANNELS) are left out: no alerts, no catch-up, no emergency (owner 3 Dec 2026)
  for (const [k, c] of Object.entries(CHANNELS).filter(([k]) => activeChannels().includes(k))) {
    const rows = (await sheetGet(`'${c.queueTab}'!A3:E`)).filter((r) => /^Ep\d{3}$/.test(r[0] ?? "") && /^\d{4}-\d{2}-\d{2}T/.test(r[4] ?? ""));
    const days = new Set(rows.map((r) => r[4].slice(0, 10)));
    const latest = [...days].sort().pop() ?? "";
    const heldN = held.filter((h) => h.channel === k).length;
    // a throttled episode (notBefore) only covers tomorrow when it may be queued by 06:00 WIB that day
    const by = Date.parse(`${needDay()}T06:00:00+07:00`);
    const heldReady = held.filter((h) => h.channel === k && (!h.notBefore || Date.parse(h.notBefore) <= by)).length;
    const state = existsSync(path.join(repo, c.project, ".episode_state.json")) ? JSON.parse(readFileSync(path.join(repo, c.project, ".episode_state.json"), "utf8")) : null;
    res[k] = { days, latest, heldN, heldReady, state };
  }
  return res;
};
const EMERG = path.join(repo, "ci", "stock", "emergency.json");
const readArr = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : []);
const STATEF = path.join(repo, "ci", "stock", "health-state.json");
const hstate = () => (existsSync(STATEF) ? JSON.parse(readFileSync(STATEF, "utf8")) : {});
const saveH = (o) => writeFileSync(STATEF, `${JSON.stringify({ ...hstate(), ...o }, null, 2)}\n`);
// stock in days: consecutive queued days from tomorrow, plus held episodes (each one more day)
const stockDays = (c) => {
  let n = 0;
  while (c.days.has(addDays(today, n + 1))) n++;
  return n + c.heldN;
};
const emergencyUsedToday = () => readFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), "utf8").split("\n").some((l) => l.includes(`EMERGENCY USED (${today})`));
// tomorrow is covered when queued, or when a held episode exists and today's/tomorrow's chain is not broken
// the day the next episode is for: tomorrow, but between midnight and 06:00 WIB still today (that morning slot)
const needDay = () => (wibHour(now) < 6 ? today : addDays(today, 1));
const coveredTomorrow = (c) => c.days.has(needDay()) || (c.heldReady > 0 && c.latest >= addDays(needDay(), -1));
const waitingForFix = (st) => st?.cloudStop?.retried === true;

// (owner 4 Dec 2026, honest run colours) problems that need the OWNER (the "Health alert" issue/email) vs. problems
// the pipeline handles itself (catch-up, emergency episode, stock refill: a summary line only, the run stays green).
// Each owner problem has a key; a key already reported (health-state.json "reported") is not reported again.
const ownerProblems = (cov, log) => {
  const list = [];
  const emerg = readArr(EMERG);
  const h = wibHour(now);
  for (const [k, c] of Object.entries(cov)) {
    for (const d of [-3, -2, -1, 0].map((n) => addDays(today, n)).filter((d) => !c.days.has(d)))
      list.push({ key: `missed:${k}:${d}`, text: `${NAME[k]} had NO video on ${d}`, past: true });
    if (waitingForFix(c.state))
      list.push({ key: `fix:${k}:${c.state.episode}`, text: `${NAME[k]} ${c.state.episode} stopped twice and waits for a fix: ${String(c.state.cloudStop.reason ?? "").slice(0, 160)}` });
    if (!coveredTomorrow(c) && h >= (k === "fakta" ? 12 : 15) && !emerg.some((e) => e.channel === k))
      list.push({ key: `empty:${k}:${needDay()}`, text: `${NAME[k]} has nothing for ${needDay()} and no emergency episode left` });
  }
  const missingUp = log.filter((l) => l.includes("UPLOAD MISSING") && [addDays(today, -1), today].some((d) => l.includes(d.slice(5)) || l.includes(new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" }))));
  if (missingUp.length >= 2) list.push({ key: `zapier:${today}`, text: `${missingUp.length} queued videos were not uploaded by Zapier (re-queued automatically; check Zapier)`, past: true });
  return list;
};
const activeRuns = async () => {
  let n = 0;
  for (const s of ["in_progress", "queued", "waiting", "pending", "requested"]) n += (await gh("GET", `/actions/workflows/episode.yml/runs?status=${s}&per_page=1`)).total_count ?? 0;
  return n;
};

if (cmd === "check") {
  if (process.argv.includes("--once") && (hstate().lastCheck === today || wibHour(now) < 6.5)) {
    console.log(`check: ${hstate().lastCheck === today ? "already done today" : "before 06:30 WIB"}; skipped`);
    process.exit(0);
  }
  const cov = await coverage();
  const alerts = []; // handled automatically: summary lines only
  say(`## Health check ${today} (WIB)`);
  if (pausedChannels().length) say(`- paused (no new episodes): ${pausedChannels().map((k) => NAME[k]).join(", ")}`);
  for (const [k, c] of Object.entries(cov)) {
    const look = [-3, -2, -1, 0, 1, 2].map((d) => addDays(today, d));
    const line = look.map((d) => `${d.slice(5)} ${c.days.has(d) ? "ok" : d > today ? (d === addDays(today, 1) && coveredTomorrow(c) ? "held" : "--") : "MISSING"}`).join(" | ");
    say(`- **${NAME[k]}**: ${line}; held ${c.heldN}${c.state ? `; unfinished ${c.state.episode} (${c.state.status ?? `step ${c.state.step}`})` : ""}`);
    if (!coveredTomorrow(c)) alerts.push(`${NAME[k]} has nothing for ${needDay()} yet (catch-up / emergency episode on it)`);
    if (stockDays(c) < 2) alerts.push(`${NAME[k]} stock is ${stockDays(c)} day(s) (below 2; the next runs refill it)`);
  }
  say(`- **Stock:** ${Object.entries(cov).map(([k, c]) => `${NAME[k]} ${stockDays(c)} days`).join(", ")}; emergency episodes: ${Object.keys(NAME).map((k) => `${NAME[k]} ${readArr(EMERG).filter((e) => e.channel === k).length}`).join(", ")}`);
  if (emergencyUsedToday()) alerts.push("an emergency episode was used today (see the log); the next runs refill the emergency stock");
  const missingUp = readFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), "utf8").split("\n").filter((l) => l.includes("UPLOAD MISSING") && [addDays(today, -1), today].some((d) => l.includes(d.slice(5)) || l.includes(new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" }))));
  if (missingUp.length === 1) alerts.push("1 queued video was not uploaded by Zapier and was re-queued automatically");
  // Country Flux's second daily video is off (owner 27 Nov 2026); re-enable it only after all three channels held
  // 3 days of stock for 7 days in a row without a throttle. Counted once a day here; never re-enabled automatically.
  {
    const ok = Object.values(cov).every((c) => stockDays(c) >= 3) && !missingUp.length;
    const st = hstate().cfDouble ?? { streak: 0, date: "" };
    const streak = st.date === today ? st.streak : ok ? st.streak + 1 : 0;
    say(`- **Country Flux second video:** ${String(env.DOUBLE_CHANNELS ?? "").includes("countryballs") ? "on" : "off"}; all channels at 3 days without a throttle for ${streak} day(s) in a row (re-enable possible at 7)`);
    if (env.HEALTH_DRY !== "true" && st.date !== today) {
      saveH({ cfDouble: { streak, date: today } });
      if (streak === 7) appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **READY (${today}):** all three channels held 3 days of stock for 7 days in a row without a throttle: Country Flux's second daily video may be re-enabled (repository variable DOUBLE_CHANNELS=countryballs, a settings change for the owner or a laptop session).\n`);
    }
  }
  // P-1208-b item 3 (owner 8 Dec 2026): FaktaMantra 2/day only after 3+ days of stock for 3 days in a row. Counted once
  // a day (rules.mjs faktaDoubleGate); on the day it opens: a READY log line and one issue for the owner's yes. It never
  // switches anything on (that stays the owner's decision; undo: remove this block).
  if (cov.fakta) {
    const g = faktaDoubleGate({ prev: hstate().faktaDouble, today, stockDays: stockDays(cov.fakta) });
    say(`- **FaktaMantra 2/day gate:** ${stockDays(cov.fakta)} day(s) of stock today; ${g.streak} day(s) in a row at ${FAKTA_SPARE_STOCK}+ (${g.open ? "OPEN: waits for the owner's yes" : `opens at ${FAKTA_DOUBLE_DAYS}`}); until then spare quota builds stock`);
    if (env.HEALTH_DRY !== "true" && hstate().faktaDouble?.date !== today) {
      saveH({ faktaDouble: { streak: g.streak, date: g.date } });
      if (g.opened) {
        appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **READY (${today}):** FaktaMantra held ${FAKTA_SPARE_STOCK}+ days of stock for ${FAKTA_DOUBLE_DAYS} days in a row: a second daily FaktaMantra video is possible. NOT switched on; waits for the owner's yes (P-1208-b item 3).
`);
        await gh("POST", "/issues", { title: "FaktaMantra 2/day: the stock gate is open (waits for your yes)", body: `FaktaMantra held ${FAKTA_SPARE_STOCK} or more days of stock for ${FAKTA_DOUBLE_DAYS} days in a row (${today}). Nothing was switched on. Reply here or tell a session "yes" to start a second daily FaktaMantra video.` }).catch((e) => say(`- (could not open the gate issue: ${e.message})`));
      }
    }
  }
  // stops of the last 2 days
  const log = readFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), "utf8").split("\n");
  const recent = [addDays(today, -1), today];
  const stops = log.filter((l) => /^(CHECK NEEDED|CLAUDE LIMIT)/.test(l) && recent.some((d) => l.includes(d)));
  // a Claude usage limit is not a stop (owner 3 Dec 2026): listed apart
  for (const s of stops) say(`- ${/^CLAUDE LIMIT/.test(s) ? "Claude limit (not a stop)" : "stop"}: ${s.slice(0, 220)}`);
  const warn = log.filter((l) => /REELS WARNING/.test(l) && recent.some((d) => l.includes(d)));
  for (const w of warn) say(`- ${w.slice(0, 220)}`);
  if (env.HEALTH_DRY !== "true") saveH({ lastCheck: today });
  // (owner 4 Dec 2026) the run is red only for a NEW problem that needs the owner (and then the issue/email says it);
  // problems the pipeline handles itself, and owner problems already reported, end green with a summary line.
  const owner = ownerProblems(cov, log);
  const reported = hstate().reported ?? {};
  const fresh = owner.filter((o) => !reported[o.key]);
  if (alerts.length) say(`\n### Handled automatically (no action needed)\n${alerts.map((a) => `- ${a}`).join("\n")}`);
  if (owner.length) say(`\n### Needs the owner\n${owner.map((o) => `- ${o.text}${reported[o.key] ? ` (already reported ${reported[o.key]})` : " (NEW)"}`).join("\n")}`);
  if (!alerts.length && !owner.length) say(`\nAll channels covered; no missed day in the last 3 days.`);
  else if (!fresh.length) say(`\n**Result: OK** (${owner.length ? "owner problems were already reported in the Health alert issue" : "nothing needs the owner"}).`);
  summary();
  if (!fresh.length) process.exit(0);
  if (env.HEALTH_DRY !== "true") {
    appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **HEALTH ALERT (${today}):** ${fresh.map((o) => o.text).join("; ")}.\n`);
    // one open issue, updated with a comment for each NEW owner problem (GitHub emails the owner on both)
    const body = `${out.join("\n")}\n\nRun: ${env.GITHUB_SERVER_URL ?? "https://github.com"}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID ?? ""}`;
    const open = (await gh("GET", "/issues?state=open&labels=health&per_page=5")).filter((i) => !i.pull_request);
    if (open.length) await gh("POST", `/issues/${open[0].number}/comments`, { body });
    else await gh("POST", "/issues", { title: `Health alert: ${fresh[0].text}`, body, labels: ["health"] });
    // keys of the last 10 days only
    const keep = Object.fromEntries(Object.entries(reported).filter(([, d]) => d >= addDays(today, -10)));
    for (const o of fresh) keep[o.key] = today;
    saveH({ reported: keep });
  }
  console.log(`::error title=Needs the owner::${fresh.map((o) => o.text).join("; ").slice(0, 300)}`);
  process.exit(1);
} else if (cmd === "catchup") {
  const cov = await coverage();
  const file = path.join(repo, "ci", "stock", "catchup.json");
  const last = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const h = wibHour(now);
  if ((await activeRuns()) > 0) {
    say("catch-up: an episode run is going or waiting; nothing started");
    summary();
    process.exit(0);
  }
  // (owner 3 Dec 2026) the last run hit a Claude usage limit: start nothing before its reset time (+5 min), so a
  // catch-up does not burn the limit again (ci/stock/claude-limit.json, written by ci/deliver.mjs)
  const lim = activeLimit(now.getTime());
  if (lim) {
    const wib = (iso) => new Date(Date.parse(iso) + WIB).toISOString().slice(5, 16).replace("T", " ");
    say(`catch-up: the last run hit a Claude usage limit ("${String(lim.text).slice(0, 90)}"); nothing started before ${wib(lim.until)} WIB`);
    summary();
    process.exit(0);
  }
  // order: the channel with the earliest missing day first (Country Flux first on ties)
  const order = Object.keys(cov).sort((a, b) => (cov[a].latest || "").localeCompare(cov[b].latest || ""));
  for (const k of order) {
    const c = cov[k];
    // (7 Dec 2026) a redo that stopped for the quota and must replace a video queued for TODAY is restarted too (the
    // scheduled run may come after the publish time); the same Gemini-reset and 4 h rules apply.
    const st = c.state;
    const redoDue = isRedoDue(st, k, now); // Gemini channels only after the 15:00 WIB reset (ci/rules.mjs)
    // (21 Dec 2026, test fakta-stock-first) tomorrow covered: FaktaMantra still gets a run after the 15:00 reset while it
    // has under 2 days of stock or no emergency episode, so voice A's daily requests never expire unused
    const emergencyN = readArr(EMERG).filter((e) => e.channel === k).length;
    const sc = k === "fakta" && env.STOCK === "on" && coveredTomorrow(c)
      ? faktaStockCatchup({ level: stockDays(c), emergency: emergencyN, left31: geminiLeft("fakta-video", now, repo, { voiceB: "off" }), hour: h }) : { start: false };
    if (sc.why) say(`stock catch-up: FaktaMantra: ${sc.why}${sc.start ? "" : "; nothing started"}`);
    if (coveredTomorrow(c) && !redoDue && !sc.start) continue;
    if (waitingForFix(c.state)) {
      say(`catch-up: ${NAME[k]} needs tomorrow but ${c.state.episode} waits for a fix; not restarted`);
      continue;
    }
    if (GEMINI.has(k) && h >= 6 && h < 15.1) {
      say(`catch-up: ${NAME[k]} needs tomorrow; waiting for the Gemini reset (15:00 WIB)`);
      continue;
    }
    if (last[k] && now.getTime() - Date.parse(last[k]) < 4 * 3600000) {
      say(`catch-up: ${NAME[k]} needs tomorrow; started at ${last[k]} already (less than 4 h ago)`);
      continue;
    }
    if (env.HEALTH_DRY === "true") {
      say(`catch-up (dry): would start ${NAME[k]}`);
      break;
    }
    await gh("POST", "/actions/workflows/episode.yml/dispatches", { ref: "main", inputs: { channel: k, test: false } });
    last[k] = now.toISOString();
    writeFileSync(file, `${JSON.stringify(last, null, 2)}\n`);
    appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **CATCH-UP (${today} ${new Date(now.getTime() + WIB).toISOString().slice(11, 16)} WIB):** ${redoDue ? `${NAME[k]} redo ${st.episode} waited for the quota and must replace the video queued for ${st.publishAt}` : sc.start ? `${NAME[k]} builds stock (${sc.why})` : `${NAME[k]} had nothing queued for ${needDay()} (latest ${c.latest || "none"}, ${c.heldN} held)`} and no episode run was going: its episode run was started by ci/health.mjs.\n`);
    say(`catch-up: started ${NAME[k]} (${redoDue ? `redo ${st.episode} for ${st.publishAt}` : sc.start ? "stock" : `nothing for ${needDay()}`})`);
    break;
  }
  if (!out.length) say("catch-up: every channel has tomorrow covered");
  summary();
} else if (cmd === "reels") {
  if (env.META_POSTING !== "on") process.exit(0);
  const runs = await gh("GET", "/actions/workflows/meta-post.yml/runs?per_page=5");
  const last = (runs.workflow_runs ?? []).filter((r) => r.event !== "workflow_dispatch" || r.conclusion !== "failure")[0];
  const busy = (runs.workflow_runs ?? []).some((r) => r.status !== "completed");
  const age = last ? (now.getTime() - Date.parse(last.created_at)) / 60000 : 1e9;
  if (busy || age < 75) say(`reels: last run ${Math.round(age)} min ago${busy ? " (running)" : ""}; nothing to do`);
  else if (env.HEALTH_DRY === "true") say(`reels (dry): would start the Reels job (last run ${Math.round(age)} min ago)`);
  else {
    await gh("POST", "/actions/workflows/meta-post.yml/dispatches", { ref: "main", inputs: { job: "post", test: false } });
    say(`reels: started the Reels job (last run ${Math.round(age)} min ago)`);
  }
  summary();
} else if (cmd === "fbposts") {
  // 9 Dec 2026: the fb-posts.yml schedule did not fire; start the FaktaMantra fact post when one is due (rules.mjs fbPostDue)
  const { fbPostDue } = await import("./rules.mjs");
  const runs = (await gh("GET", "/actions/workflows/fb-posts.yml/runs?per_page=5")).workflow_runs ?? [];
  const rec = existsSync(path.join(repo, "ci", "meta", "fb-posts.json")) ? JSON.parse(readFileSync(path.join(repo, "ci", "meta", "fb-posts.json"), "utf8")) : { posts: [] };
  const d = fbPostDue({ on: env.FB_FACT_POSTS === "on", nowMs: now.getTime(), posts: rec.posts ?? [], runs, perDay: Number(env.FB_POSTS_PER_DAY ?? 1) });
  if (!d.start) say(`fact post: nothing to do (${d.why})`);
  else if (env.HEALTH_DRY === "true") say(`fact post (dry): would start the post run (${d.why})`);
  else {
    await gh("POST", "/actions/workflows/fb-posts.yml/dispatches", { ref: "main", inputs: { job: "post", test: false, episode: "" } });
    say(`fact post: started the FaktaMantra Facebook post run (${d.why})`);
  }
  summary();
} else if (cmd === "emergency") {
  const cov = await coverage();
  const h = wibHour(now);
  const held = readArr(path.join(repo, "ci", "stock", "held.json"));
  let emerg = readArr(EMERG);
  for (const k of Object.keys(cov)) {
    const deadline = k === "fakta" ? 12 : 15;
    const tomorrow = addDays(today, 1);
    if (h < deadline || cov[k].days.has(tomorrow) || held.some((x) => x.channel === k && !x.test && (!x.notBefore || Date.parse(x.notBefore) <= Date.parse(`${tomorrow}T06:00:00+07:00`)))) continue;
    // (owner 4 Dec 2026) a catch-up run started less than 4 h ago is still making tomorrow's episode: no evergreen yet
    const cu = path.join(repo, "ci", "stock", "catchup.json");
    const lastCu = existsSync(cu) ? JSON.parse(readFileSync(cu, "utf8"))[k] : null;
    if (lastCu && now.getTime() - Date.parse(lastCu) < 4 * 3600000) {
      say(`emergency: ${NAME[k]} has nothing for ${tomorrow} yet, but its catch-up run started at ${lastCu}; waiting for it`);
      continue;
    }
    const e = emerg.find((x) => x.channel === k);
    if (!e) {
      say(`emergency: ${NAME[k]} has nothing for ${tomorrow} and no emergency episode left`);
      continue;
    }
    if (env.HEALTH_DRY === "true") {
      say(`emergency (dry): would use ${NAME[k]} ${e.episode}`);
      continue;
    }
    emerg = emerg.filter((x) => x !== e);
    held.unshift({ ...e, note: `emergency episode used ${today}` });
    writeFileSync(path.join(repo, "ci", "stock", "held.json"), `${JSON.stringify(held, null, 2)}\n`);
    writeFileSync(EMERG, `${JSON.stringify(emerg, null, 2)}\n`);
    appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **EMERGENCY USED (${today}):** ${NAME[k]} had nothing for ${tomorrow} by ${deadline}:00 WIB: evergreen episode ${e.episode} moved to held stock and queued by the queue step; ${emerg.filter((x) => x.channel === k).length} emergency episode(s) left (the next runs refill to 2).\n`);
    say(`emergency: ${NAME[k]} ${e.episode} put into held stock for ${tomorrow}`);
  }
  if (!out.length) say("emergency: not needed");
  summary();
} else if (cmd === "tests") {
  // (owner 4 Dec 2026) test queue in the cloud, no laptop timers: ci/stock/test-queue.json holds the test episodes to
  // make, in order: [{ "id", "channel", "brief", "notBefore" (ISO time), "minQuota" (Gemini requests needed, default 4) }].
  // One test is started per health run, only when: its time has come, no episode run is going or waiting, every
  // active channel has tomorrow covered (live episodes always come first), and enough Gemini quota is left today
  // (one ledger: test runs add their requests to main's counters, ci/quota-sync.mjs).
  // A started test stays in the queue (startedAt) until its test release exists; a started test whose run ended
  // without a release (Claude limit, a stop, a cancelled run) is started again, at most 3 starts in all.
  const file = path.join(repo, "ci", "stock", "test-queue.json");
  let queue = readArr(file);
  if (!queue.length) process.exit(0);
  const save = () => writeFileSync(file, `${JSON.stringify(queue, null, 2)}\n`);
  const log = (title, rest) => env.HEALTH_DRY !== "true" && appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **${title}:** ${rest}\n`);
  const busy = (await activeRuns()) > 0;
  if (queue[0].startedAt) {
    const s = queue[0];
    const rel = (await gh("GET", "/releases?per_page=20")).find((r) => r.tag_name?.startsWith(`test-${s.channel}-`) && Date.parse(r.created_at) > Date.parse(s.startedAt));
    if (rel) {
      say(`test queue: "${s.id}" is done: ${rel.html_url}`);
      log(`TEST DONE (${today})`, `test "${s.id}" made ${rel.tag_name}: ${rel.html_url}`);
      queue = queue.slice(1);
      if (env.HEALTH_DRY !== "true") save();
      if (!queue.length) { summary(); process.exit(0); }
    } else if (busy || now.getTime() - Date.parse(s.startedAt) < 20 * 60000) {
      say(`test queue: "${s.id}" is running (started ${s.startedAt})`);
      summary();
      process.exit(0);
    } else {
      const tries = s.starts ?? 1;
      say(`test queue: "${s.id}" ended without a test release (start ${tries} of 3)`);
      if (tries >= 3) {
        log(`TEST GAVE UP (${today})`, `test "${s.id}" ended without a video 3 times; removed from the queue (see its runs)`);
        queue = queue.slice(1);
      } else delete queue[0].startedAt;
      if (env.HEALTH_DRY !== "true") save();
      if (!queue.length) { summary(); process.exit(0); }
    }
  }
  const t = queue[0];
  const waitFor = (why) => {
    say(`test queue: "${t.id}" (${NAME[t.channel] ?? t.channel}) waits: ${why}; ${queue.length} in the queue`);
    summary();
    process.exit(0);
  };
  if (t.notBefore && Date.parse(t.notBefore) > now.getTime()) waitFor(`not before ${t.notBefore}`);
  if (busy) waitFor("an episode run is going or waiting");
  const cov = await coverage();
  const open = Object.entries(cov).filter(([, c]) => !coveredTomorrow(c)).map(([k]) => NAME[k]);
  if (open.length) waitFor(`live episodes first (${open.join(", ")} has nothing for ${needDay()} yet)`);
  // P-1208-a A2: a Fakta test only with at least 2 days of Fakta stock (live episodes need the Gemini 3.1 quota)
  if (cov[t.channel] && !testStockOk(t.channel, stockDays(cov[t.channel]), readArr(EMERG).filter((e) => e.channel === t.channel).length))
    waitFor(`${NAME[t.channel] ?? t.channel} has ${stockDays(cov[t.channel])} day(s) of stock; its tests wait for ${TEST_MIN_STOCK[t.channel]} and one emergency episode`);
  const lim = activeLimit(now.getTime());
  if (lim) waitFor("the last run hit a Claude usage limit");
  if (GEMINI.has(t.channel)) {
    // today's Gemini requests (Pacific day), counted like gemini-voice.mts: per model, summed over every channel's
    // counter file; the busiest model of this channel's own file decides
    const pday = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(now);
    const days = (proj) => { const f = path.join(repo, proj, ".tts-quota.json"); return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).days?.[pday] ?? {} : {}; };
    const own = days(CHANNELS[t.channel].project);
    const all = ["fakta-video", "whatif-video", "my-video"].map(days);
    const used = Math.max(0, ...Object.keys(own).map((m) => all.reduce((a, d) => a + (d[m]?.used ?? 0), 0)));
    const need = t.minQuota ?? 4;
    if (10 - used < need) waitFor(`Gemini quota: ${10 - used} of 10 left today, the test needs ${need} (resets 15:00 WIB)`);
  }
  if (env.HEALTH_DRY === "true") waitFor("dry run (would start it now)");
  await gh("POST", "/actions/workflows/episode.yml/dispatches", { ref: "main", inputs: { channel: t.channel, test: true, brief: t.brief } });
  queue[0] = { ...t, startedAt: now.toISOString(), starts: (t.starts ?? 0) + 1 };
  save();
  // (owner 7 Dec 2026, "Yes, email me") remember the run, so the doctor mails the owner the test video's link
  try {
    await new Promise((r) => setTimeout(r, 8000));
    const run = ((await gh("GET", "/actions/workflows/episode.yml/runs?event=workflow_dispatch&per_page=5")).workflow_runs ?? []).find((r) => Date.parse(r.created_at) >= now.getTime() - 60000);
    if (run) {
      const wf = path.join(repo, "ci", "stock", "watch-runs.json");
      const list = readArr(wf).filter((w) => now.getTime() - Date.parse(w.at) < 14 * 86400000);
      list.push({ runId: run.id, id: t.id, channel: t.channel, at: now.toISOString() });
      writeFileSync(wf, `${JSON.stringify(list, null, 2)}\n`);
    }
  } catch (e) {
    say(`test queue: run id not recorded (${e.message})`);
  }
  log(`TEST STARTED (${today} ${new Date(now.getTime() + WIB).toISOString().slice(11, 16)} WIB)`, `test "${t.id}" (${NAME[t.channel] ?? t.channel}) started from the test queue (ci/stock/test-queue.json), start ${queue[0].starts} of 3; it leaves the queue when its test release exists.`);
  say(`test queue: started "${t.id}" (${NAME[t.channel] ?? t.channel}), start ${queue[0].starts}; ${queue.length} in the queue`);
  summary();
} else if (cmd === "status") {
  // (owner 4 Dec 2026, "no more errors") STATUS.md at the repository root: one phone-readable page with what is
  // ready per channel, the test queue, test videos, Gemini requests left today and anything that needs the owner.
  // Written by every health run, but saved only when something in it changed (no hourly commit noise).
  const file = path.join(repo, "STATUS.md");
  const cov = await coverage();
  const queued = (c) => [...c.days].filter((d) => d > today).sort();
  const lines = [];
  lines.push("## Channels");
  for (const k of Object.keys(NAME)) {
    const c = cov[k];
    if (!c) { lines.push(`- **${NAME[k]}**: paused (no new episodes)`); continue; }
    const q = queued(c);
    lines.push(`- **${NAME[k]}**: ${coveredTomorrow(c) ? "tomorrow covered" : `NOTHING for ${needDay()} yet (catch-up on it)`}; queued ${q.length ? `up to ${q.at(-1)}` : "none"}, held ${c.heldN}, ${stockDays(c)} day(s) of stock, ${readArr(EMERG).filter((e) => e.channel === k).length} emergency episode(s)${c.state ? `; unfinished ${c.state.episode}` : ""}`);
  }
  const pday = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(now);
  const days = (proj) => { const f = path.join(repo, proj, ".tts-quota.json"); return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).days?.[pday] ?? {} : {}; };
  const all = ["fakta-video", "whatif-video", "my-video"].map(days);
  const models = [...new Set(all.flatMap((d) => Object.keys(d)))];
  lines.push("", "## Gemini voice (free: 10 requests per model per day, resets 15:00 WIB)");
  lines.push(models.length ? models.map((m) => `- ${m}: ${Math.max(0, 10 - all.reduce((a, d) => a + (d[m]?.used ?? 0), 0))} of 10 left`).join("\n") : "- nothing used yet today");
  lines.push("", "## Test episodes");
  const tq = readArr(path.join(repo, "ci", "stock", "test-queue.json"));
  lines.push(tq.length ? tq.map((t, i) => `- ${i + 1}. ${t.id} (${NAME[t.channel] ?? t.channel}): ${t.startedAt ? `running since ${t.startedAt.slice(0, 16)} UTC (start ${t.starts} of 3)` : t.notBefore && Date.parse(t.notBefore) > now.getTime() ? `waits until ${t.notBefore}` : "next when the quota and live episodes allow"}`).join("\n") : "- queue empty");
  const rels = (await gh("GET", "/releases?per_page=30")).filter((r) => r.tag_name?.startsWith("test-") && now.getTime() - Date.parse(r.created_at) < 7 * 86400000);
  for (const r of rels.slice(0, 5)) {
    const mp4s = (r.assets ?? []).filter((a) => a.name.endsWith(".mp4"));
    const mp4 = mp4s.find((a) => !a.name.includes("reels")) ?? mp4s[0];
    lines.push(`- video ${r.tag_name}: ${mp4?.browser_download_url ?? r.html_url}`);
  }
  const issues = (await gh("GET", "/issues?state=open&labels=health&per_page=5")).filter((i) => !i.pull_request);
  lines.push("", "## Needs you", issues.length ? issues.map((i) => `- ${i.title}: ${i.html_url}`).join("\n") : "- nothing");
  // (owner 7 Dec 2026) the hourly doctor's open problems (ci/doctor.mjs), each with what the owner must do (mostly nothing)
  const doc = readArr(path.join(repo, "ci", "stock", "doctor-report.json"));
  const probs = Array.isArray(doc) ? [] : doc.problems ?? [];
  lines.push("", "## Doctor (hourly self-check)", probs.length ? probs.map((p) => `- ${p}`).join("\n") : "- all checks fine");
  const body = lines.join("\n");
  const old = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (old.split("\n").slice(4).join("\n").trim() === body.trim()) say("status: unchanged");
  else {
    const stamp = `${new Date(now.getTime() + WIB).toISOString().slice(0, 16).replace("T", " ")} WIB`;
    const text = `# Pipeline status\n\nLast change seen ${stamp} (written by the hourly health job; nothing to do here unless "Needs you" lists something).\n\n${body}\n`;
    if (env.HEALTH_DRY === "true") console.log(text);
    else writeFileSync(file, text);
    say("status: STATUS.md updated");
  }
} else if (cmd === "resolve") {
  const open = (await gh("GET", "/issues?state=open&labels=health&per_page=5")).filter((i) => !i.pull_request);
  if (!open.length) process.exit(0);
  const cov = await coverage();
  const left = [
    ...Object.entries(cov).filter(([, c]) => !coveredTomorrow(c)).map(([k]) => `${NAME[k]} has nothing for ${needDay()}`),
    ...ownerProblems(cov, readFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), "utf8").split("\n")).filter((o) => !o.past && !o.key.startsWith("empty:")).map((o) => o.text),
  ];
  const stock = Object.entries(cov).map(([k, c]) => `${NAME[k]} ${stockDays(c)} days`).join(", ");
  const issue = open[0];
  if (!left.length) {
    if (env.HEALTH_DRY !== "true") {
      await gh("POST", `/issues/${issue.number}/comments`, { body: `Auto-repair succeeded: every channel is covered again and nothing waits for a fix (stock: ${stock}). Closing.` });
      await gh("PATCH", `/issues/${issue.number}`, { state: "closed" });
    }
    say(`resolve: issue #${issue.number} closed (auto-repair succeeded; stock ${stock})`);
  } else if (hstate().stillOpenNote !== today && now.getTime() - Date.parse(issue.created_at) > 4 * 3600000) {
    if (env.HEALTH_DRY !== "true") {
      await gh("POST", `/issues/${issue.number}/comments`, { body: `Auto-repair has not fixed it yet: ${left.join("; ")}. Catch-up runs keep trying (stock: ${stock}).` });
      saveH({ stillOpenNote: today });
    }
    say(`resolve: issue #${issue.number} still open: ${left.join("; ")}`);
  }
  summary();
} else {
  console.error("usage: node ci/health.mjs check [--once] | catchup | tests | status | reels | emergency | resolve");
  process.exit(1);
}

// The doctor (reliability plan layer 2, owner 7 Dec 2026: "kesalahan itu selalu baru keliatan tiap kali GW yang nge
// prompt"). Runs every hour inside the health job (no Claude) and checks what MUST be true, not what was hoped:
//   1. every queued video of the next 36 h has a downloadable MP4 behind its Video URL
//   2. a redo (an episode that replaces an already queued, worse video) can still be ready before its slot; if not, the
//      owner hears it early (the old version would publish)
//   3. repository variables equal ci/expected-vars.json (6 Dec: FAKTA_SCENES was set to "on" instead of "mix")
//   4. no workflow run failed in the last 24 h without anyone knowing (each failed run is reported once)
//   5. EXPECTATIONS (repository variable, written by sessions with ci/dispatch.mjs): promises with a deadline; met ->
//      noted, at risk -> early alert, missed -> alert
//   6. SCHEDULED (repository variable): actions a session planned for later ("start the Fakta run after 15:00 WIB") are
//      run here when due, after the same pre-flight as ci/dispatch.mjs, so no laptop has to stay on for them
// New problems open/update the GitHub issue "Doctor alert" (GitHub emails the owner) with what the system does about
// it and whether the owner must do anything; the issue closes itself when everything is fine again.
//   node ci/doctor.mjs            cloud mode (issue, log line, scheduled actions, ci/stock/doctor-state.json)
//   node ci/doctor.mjs --local    report only (for sessions: tools/doctor.sh), changes nothing
// Environment: GH_TOKEN, GITHUB_REPOSITORY, GOOGLE_SA_JSON, SHEET_ID, VARS_JSON (cloud), PAUSED_CHANNELS.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CHANNELS, activeChannels, sheetGet } from "./sheet.mjs";
import { AUTOFIX_PER_DAY, autofixPick, autofixWindowOpen, canMakeDeadline, geminiLeft, repo, releaseMatches, resumedRedoEpisode, runOkMet, fbPostedOn, fbPostMissing, watchItems, wibDate, wibHour, emptyTomorrow, zeroViews, uploadStuck } from "./rules.mjs";
import { activeCompilationRuns, dispatchCompilation, dispatchEpisode, gh, preflightEpisode, readVarJson } from "./ops.mjs";

const env = process.env;
const LOCAL = process.argv.includes("--local");
const DRY = LOCAL || env.HEALTH_DRY === "true";
const now = new Date();
const today = wibDate(now);
const NAME = { countryballs: "Country Flux", whatif: "PomProds", fakta: "FaktaMantra" };
const fmt = (d) => new Date(new Date(d).getTime() + 7 * 3600000).toISOString().slice(5, 16).replace("T", " ") + " WIB";
const STATE = path.join(repo, "ci", "stock", "doctor-state.json");
const readArr = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : []);
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : {};
state.met ??= {};
state.done ??= {};
state.reported ??= {};
const findings = []; // { key, level: "alert" | "info", text, owner: "none" | what the owner must do }
const alert = (key, text, owner = "none") => findings.push({ key, level: "alert", text, owner });
const info = (text) => findings.push({ key: "", level: "info", text });
const guard = async (name, fn) => {
  try {
    await fn();
  } catch (e) {
    alert(`doctor-error:${name}`, `doctor check "${name}" could not run: ${String(e.message).slice(0, 200)}`, "none: the next hour tries again, then the auto-fix run");
  }
};

// ---------- 1. queued videos are downloadable ----------
const queues = {};
await guard("queued videos", async () => {
  for (const k of activeChannels()) {
    const rows = (await sheetGet(`'${CHANNELS[k].queueTab}'!A3:G`)).filter((r) => /^Ep\d{3}$/.test(r[0] ?? "") && /^\d{4}-\d{2}-\d{2}T/.test(r[4] ?? ""));
    queues[k] = rows;
    for (const r of rows)
      if (uploadStuck({ added: r[5], record: r[6], at: r[4], now: now.getTime() })) alert(`upload:${k}:${r[0]}:${r[4]}`, `${NAME[k]} ${r[0]} (${fmt(r[4])}) was queued ${String(r[5]).slice(0, 16)} and is still not on YouTube (record: "${String(r[6] ?? "").slice(0, 160)}").`, "none: the hourly run tries again, then Zapier; the auto-fix run looks at it");
    for (const r of rows) {
      const at = Date.parse(r[4]);
      if (at < now.getTime() || at > now.getTime() + 36 * 3600000) continue;
      const url = r[3] ?? "";
      let ok = false;
      let why = "no Video URL";
      if (/^https:\/\//.test(url)) {
        try {
          const res = await fetch(url, { method: "HEAD", redirect: "follow" });
          const size = Number(res.headers.get("content-length") ?? 0);
          ok = res.ok && size > 1e6;
          why = `HTTP ${res.status}, ${size} bytes`;
        } catch (e) {
          why = e.message;
        }
      }
      if (ok) info(`${NAME[k]} ${r[0]} (${fmt(r[4])}): video downloadable`);
      else alert(`video:${k}:${r[0]}:${r[4]}`, `${NAME[k]} ${r[0]} is queued for ${fmt(r[4])} but its video cannot be downloaded (${why}); the upload would fail.`, "none yet: a session must re-deliver it (the upload watchdog re-queues missing uploads)");
    }
  }
});

// ---------- 1b. tomorrow has a video, and a published video was really shown (21 Dec 2026) ----------
// The doctor said "all checks fine" while FaktaMantra had nothing for 22 Dec and no stock, and Ep042 sat at 0 views.
await guard("empty tomorrow", async () => {
  const held = readArr(path.join(repo, "ci", "stock", "held.json")).filter((x) => !x.test);
  const emergency = readArr(path.join(repo, "ci", "stock", "emergency.json"));
  const day = wibDate(new Date(now.getTime() + 86400000));
  for (const k of activeChannels()) {
    if (!queues[k]) continue; // the sheet could not be read: check 1 reports that
    const days = new Set(queues[k].map((r) => r[4].slice(0, 10)));
    let ahead = 0;
    while (days.has(wibDate(new Date(now.getTime() + (ahead + 1) * 86400000)))) ahead++;
    const heldN = held.filter((x) => x.channel === k).length;
    const why = emptyTomorrow({ name: NAME[k], day, covered: ahead > 0 || heldN > 0, hour: wibHour(now), local: LOCAL });
    if (why) alert(`empty:${k}:${day}`, why, "none: the catch-up run or an emergency episode fills it; a session checks the run");
    else info(`${NAME[k]}: ${ahead} day(s) queued ahead, ${heldN} held, ${emergency.filter((x) => x.channel === k).length} emergency episode(s)`);
  }
});
await guard("zero views", async () => {
  for (const z of zeroViews(await sheetGet("Uploads!A2:T"), now))
    alert(`views0:${z.channel}:${z.episode}`, `${z.channel} ${z.episode} "${z.title}" is public but still had 0 views two days after publishing (${z.link}): YouTube is not showing it.`, "decide whether to upload it again as a new video (a session does it on your OK)");
});

// ---------- 2. redo deadlines (and unfinished episodes) ----------
await guard("unfinished episodes", async () => {
  for (const k of activeChannels()) {
    const f = path.join(repo, CHANNELS[k].project, ".episode_state.json");
    if (!existsSync(f)) continue;
    const st = JSON.parse(readFileSync(f, "utf8"));
    const redo = resumedRedoEpisode(st);
    if (!redo) {
      info(`${NAME[k]} ${st.episode}: unfinished (${st.status ?? `step ${st.step}`}); the next run continues it`);
      continue;
    }
    const row = (queues[k] ?? []).find((r) => r[0] === redo);
    if (!row) {
      alert(`redo-norow:${k}:${redo}`, `${NAME[k]} redo ${redo} is unfinished but has no queued row any more (state publishAt ${st.publishAt}).`, "none: the auto-fix run looks at it");
      continue;
    }
    const target = { ...st, publishAt: row[4] };
    const d = canMakeDeadline(target, k, now, geminiLeft(CHANNELS[k].project, now));
    if (Date.parse(row[4]) < now.getTime()) continue; // the slot passed: the redo gets a new slot when it resumes
    if (d.ok) info(`${NAME[k]} redo ${redo}: can still be ready before ${fmt(row[4])} (earliest start ${fmt(d.start)}, ready about ${fmt(d.done)})`);
    else
      alert(`redo-late:${k}:${redo}:${row[4]}`, `${NAME[k]} redo ${redo} cannot be ready before its slot ${fmt(row[4])} (earliest start ${fmt(d.start)}${d.waits ? " after the Gemini reset" : ""}, ready about ${fmt(d.done)}): the OLD version of ${redo} publishes at ${fmt(row[4])}, the redo gets the next free slot.`, "none, unless you would rather skip the old version (tell a session)");
  }
});

// ---------- 2b. YouTube: two public versions of a video, a redo's old upload that could not be unscheduled ----------
// (7 Dec 2026: both Bogor versions went public at 19:30.) Written by the upload watchdog (ci/youtube.mjs missing,
// health step 2) in the same job; a file older than 2 h is from an earlier run and ignored.
await guard("youtube duplicates", async () => {
  const f = path.join(repo, "ci-out", "youtube-check.json");
  if (!existsSync(f)) return;
  const yc = JSON.parse(readFileSync(f, "utf8"));
  if (now.getTime() - Date.parse(yc.at) > 2 * 3600000) return;
  for (const d of yc.duplicates ?? [])
    alert(`dup:${d.channel}:${[...d.ids].sort().join(",")}`, `${NAME[d.channel]} has ${d.ids.length} PUBLIC videos with the same title "${d.title}" (${d.ids.map((id) => `https://youtube.com/shorts/${id}`).join(", ")}).`, "say which one to keep; a session makes the other private (reversible)");
  for (const x of yc.failed ?? [])
    alert(`unschedule:${x.channel}:${x.id}`, `${NAME[x.channel]} ${x.id} "${x.title}" is the OLD version of a redone episode, still scheduled for ${fmt(x.was)}, and could not be unscheduled (${x.error}). Both versions would publish.`, "none yet: the auto-fix run or a session unschedules it before that time");
  for (const x of yc.unscheduled ?? []) info(`unscheduled the old upload ${x.id} of a redone episode on ${NAME[x.channel]} (was scheduled for ${fmt(x.was)})`);
});

// ---------- 3. repository variables ----------
await guard("variables", async () => {
  const expected = JSON.parse(readFileSync(path.join(repo, "ci", "expected-vars.json"), "utf8")).vars;
  let actual;
  if (env.VARS_JSON) actual = JSON.parse(env.VARS_JSON);
  else actual = Object.fromEntries(((await gh("GET", "/actions/variables?per_page=50")).variables ?? []).map((v) => [v.name, v.value]));
  for (const [name, want] of Object.entries(expected)) {
    const have = actual[name] ?? "";
    if (have !== want) alert(`var:${name}:${have}`, `repository variable ${name} is "${have}" but ci/expected-vars.json says "${want}".`, "none: a session sets it back (or updates ci/expected-vars.json if the change was meant)");
  }
});

// ---------- 4. failed runs in the last 24 h ----------
await guard("failed runs", async () => {
  const since = new Date(now.getTime() - 24 * 3600000).toISOString().slice(0, 19);
  const runs = ((await gh("GET", `/actions/runs?per_page=100&created=>${since}`)).workflow_runs ?? []).filter((r) => r.status === "completed");
  for (const r of runs) {
    if (!["failure", "timed_out", "startup_failure"].includes(r.conclusion)) continue;
    if (r.name === "Health check and catch-up") {
      // red by design when the morning check opens a "Health alert" issue: only other failing steps count
      const jobs = (await gh("GET", `/actions/runs/${r.id}/jobs`)).jobs ?? [];
      const bad = jobs.flatMap((j) => j.steps ?? []).filter((s) => s.conclusion === "failure" && !/^6\./.test(s.name));
      if (!bad.length) continue;
    }
    alert(`run:${r.id}`, `workflow "${r.name}" run ${r.id} ended "${r.conclusion}" (${fmt(r.created_at)}): ${r.html_url}`, r.name === "Daily episode" ? "none: the next run or the catch-up retries; a stop twice is parked and reported" : "none: the auto-fix run repairs it (ci/AUTOFIX_RULES.md)");
  }
});

// ---------- 4b. FaktaMantra daily fact post (the real record; owner 10 Dec 2026) ----------
const fbPosts = () => {
  try { return JSON.parse(readFileSync(path.join(repo, "ci", "meta", "fb-posts.json"), "utf8")).posts ?? []; } catch { return []; }
};
await guard("facebook fact post", async () => {
  const on = (env.VARS_JSON ? JSON.parse(env.VARS_JSON).FB_FACT_POSTS : (await gh("GET", "/actions/variables/FB_FACT_POSTS").catch(() => ({}))).value) === "on";
  if (fbPostMissing({ on, nowMs: now.getTime(), posts: fbPosts() })) alert(`fbpost:${wibDate(now)}`, `no FaktaMantra Facebook fact post today (${wibDate(now)}) by 22:00 WIB (ci/meta/fb-posts.json)`, "none: the next health run or the fact-post schedule posts it tomorrow; check the fb-posts runs");
  else if (on) info(`facebook fact post: ${fbPosts().filter((p) => !p.test).length} posted so far`);
});

// ---------- 5. expectations ----------
await guard("expectations", async () => {
  const list = await readVarJson("EXPECTATIONS");
  for (const e of list) {
    if (state.met[e.id]) continue;
    let met = false;
    const c = e.check ?? {};
    if (c.type === "release-updated") {
      try {
        // the tag itself or its redo release "<tag>-v2" (7 Dec 2026: the Bogor redo came as fakta-Ep030-v2)
        const rels = ((await gh("GET", "/releases?per_page=30")) ?? []).filter((r) => releaseMatches(c.tag, r.tag_name));
        met = rels.some((rel) => (rel.assets ?? []).some((a) => !/reels/i.test(a.name) && /\.mp4$/i.test(a.name) && a.updated_at > c.after));
      } catch { met = false; }
    } else if (c.type === "run-ok") {
      let runs = null, error = null;
      try { runs = (await gh("GET", `/actions/workflows/${c.workflow}/runs?per_page=20`)).workflow_runs ?? []; } catch (e) { error = e; }
      met = runOkMet({ runs, error, after: c.after });
    } else if (c.type === "var") {
      const v = env.VARS_JSON ? JSON.parse(env.VARS_JSON)[c.name] : (await gh("GET", `/actions/variables/${c.name}`)).value;
      met = v === c.value;
    } else if (c.type === "queued") {
      met = (queues[c.channel] ?? []).some((r) => r[0] === c.episode && (!c.publishAt || r[4] === c.publishAt));
    } else if (c.type === "fbpost") {
      // the real record, never a run window (10 Dec 2026: a post at 10:38 WIB was called MISSED)
      met = fbPostedOn({ posts: fbPosts(), day: c.day });
    }
    const by = Date.parse(e.by);
    if (met) {
      state.met[e.id] = now.toISOString();
      info(`expectation met: ${e.what}`);
    } else if (now.getTime() > by) alert(`exp-missed:${e.id}`, `MISSED: "${e.what}" was due ${fmt(e.by)}.`, e.owner ?? "none: the auto-fix run repairs it (ci/AUTOFIX_RULES.md)");
    else if (now.getTime() > by - (e.warnMinutes ?? 120) * 60000) alert(`exp-risk:${e.id}`, `AT RISK: "${e.what}" is due ${fmt(e.by)} and not met yet.`, e.owner ?? "none yet");
    else info(`expectation pending: ${e.what} (due ${fmt(e.by)})`);
  }
});

// ---------- 6. scheduled actions ----------
await guard("scheduled", async () => {
  const list = await readVarJson("SCHEDULED");
  for (const a of list) {
    if (state.done[a.id]) continue;
    const at = Date.parse(a.at);
    const until = Date.parse(a.until ?? "") || at + 6 * 3600000;
    if (now.getTime() < at) { info(`scheduled: ${a.what} at ${fmt(a.at)}`); continue; }
    if (now.getTime() > until) {
      state.done[a.id] = { at: now.toISOString(), result: "expired" };
      alert(`sched-expired:${a.id}`, `scheduled action "${a.what}" could not run between ${fmt(a.at)} and ${fmt(until)}.`, "none: the auto-fix run repairs it (ci/AUTOFIX_RULES.md)");
      continue;
    }
    if (a.onlyIfUnfinished) {
      const sf = path.join(repo, CHANNELS[a.channel]?.project ?? "-", ".episode_state.json");
      const st = existsSync(sf) ? JSON.parse(readFileSync(sf, "utf8")) : null;
      if (st?.episode !== a.onlyIfUnfinished) {
        state.done[a.id] = { at: now.toISOString(), result: `not needed (${a.onlyIfUnfinished} is no longer unfinished)` };
        info(`scheduled "${a.what}": not needed any more`);
        continue;
      }
    }
    if (a.action === "dispatch-compilation") {
      const busy = await activeCompilationRuns();
      if (busy) { info(`scheduled "${a.what}": waits (${busy} compilation run(s) going)`); continue; }
      if (DRY) { info(`scheduled (dry): would run "${a.what}" now`); continue; }
      const { run, dailyCovered } = await dispatchCompilation({ channel: a.channel, live: a.live === true, now });
      state.done[a.id] = { at: now.toISOString(), run: run?.id ?? null };
      appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **DOCTOR (${today} ${fmt(now).slice(6)}):** scheduled action "${a.what}" started compilation run ${run?.id ?? "(id not found)"}${a.channel === "fakta" ? ` (tomorrow's Fakta ${dailyCovered ? "queued" : "not queued"})` : ""}.\n`);
      info(`scheduled: started "${a.what}" (run ${run?.id ?? "?"})`);
      continue;
    }
    if (a.action !== "dispatch-episode") { alert(`sched-bad:${a.id}`, `scheduled action "${a.what}" has an unknown action ${a.action}.`); continue; }
    const pf = await preflightEpisode({ channel: a.channel, redo: a.redo, test: a.test, deadline: a.deadline ? new Date(a.deadline) : null, now });
    if (!pf.ok) { info(`scheduled "${a.what}": waits (${pf.problems.join("; ")})`); continue; }
    if (DRY) { info(`scheduled (dry): would run "${a.what}" now`); continue; }
    const run = await dispatchEpisode({ channel: a.channel, test: a.test, redo: a.redo, redoNote: a.redoNote, brief: a.brief });
    state.done[a.id] = { at: now.toISOString(), run: run?.id ?? null };
    appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **DOCTOR (${today} ${fmt(now).slice(6)}):** scheduled action "${a.what}" started run ${run?.id ?? "(id not found)"} (${pf.notes.join("; ")}).\n`);
    info(`scheduled: started "${a.what}" (run ${run?.id ?? "?"})`);
  }
});

// ---------- 7. videos for the owner to watch (owner 7 Dec 2026, "Yes, email me") ----------
// A redo's new MP4 or a requested test video -> an issue "Watch: ..." with the link (GitHub emails the owner); the
// weekly self-test's and the normal daily videos are not mailed. Watch issues close themselves after 3 days.
const watchMails = [];
await guard("videos to watch", async () => {
  const rels = await gh("GET", "/releases?per_page=30");
  const runs = readArr(path.join(repo, "ci", "stock", "watch-runs.json"));
  const first = !state.watchSeen;
  const { mail, seen } = watchItems(rels, state.watchSeen ?? {}, runs.map((w) => w.runId));
  state.watchSeen = Object.fromEntries(Object.entries(seen).filter(([tag]) => rels.some((r) => r.tag_name === tag)));
  if (first) return info(`videos to watch: started tracking ${Object.keys(seen).length} releases (nothing mailed the first time)`);
  for (const m of mail) {
    const ch = Object.entries(CHANNELS).find(([k]) => m.tag.includes(`${k}-`));
    const name = ch ? NAME[ch[0]] : "";
    const ep = (m.tag.match(/Ep\d{3}/) ?? [""])[0];
    const test = runs.find((w) => m.tag.endsWith(`-r${w.runId}`));
    const title = m.kind === "redo" ? `Watch: ${name} ${ep}, new version (publishes ${fmt(m.publishAt)})` : `Watch: ${name} test video ${ep} (${test?.id ?? "test"})`;
    const body = m.kind === "redo"
      ? `The redone video is ready:\n\n**${m.url}**\n\nIt replaces the old version and publishes at ${fmt(m.publishAt)}. If you do not like it, tell a session before then (after that it still counts for the next episodes).`
      : `The test video you asked for is ready (test "${test?.id ?? m.tag}", never uploaded):\n\n**${m.url}**\n\nTell a session what you think; nothing goes live from a test without your OK.`;
    watchMails.push({ title, body });
    info(`video to watch: ${title}`);
  }
});

// ---------- report ----------
const alerts = findings.filter((f) => f.level === "alert");
const lines = [`# Doctor ${fmt(now)}`, "", alerts.length ? `**${alerts.length} problem(s)**` : "**All checks fine.**", ""];
for (const f of findings) lines.push(f.level === "alert" ? `- PROBLEM: ${f.text} Owner action: ${f.owner}.` : `- ok: ${f.text}`);
console.log(lines.join("\n"));
if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`);
if (DRY) process.exit(0);

// saved only when the list of problems changed (no hourly commit noise); STATUS.md shows it
const REPORT = path.join(repo, "ci", "stock", "doctor-report.json");
const problems = alerts.map((a) => `${a.text} Owner action: ${a.owner}.`);
const before = existsSync(REPORT) ? JSON.parse(readFileSync(REPORT, "utf8")).problems : null;
if (JSON.stringify(before) !== JSON.stringify(problems)) writeFileSync(REPORT, `${JSON.stringify({ at: now.toISOString(), problems }, null, 2)}\n`);
const fresh = alerts.filter((a) => !state.reported[a.key]);
for (const a of fresh) state.reported[a.key] = today;
// forget reports older than 14 days (a problem that comes back after that is reported again)
for (const [k, d] of Object.entries(state.reported)) if (d < wibDate(new Date(now.getTime() - 14 * 86400000))) delete state.reported[k];
const open = ((await gh("GET", "/issues?state=open&labels=doctor&per_page=5")) ?? []).filter((i) => !i.pull_request);
if (fresh.length) {
  const body = fresh.map((a) => `- ${a.text}\n  **Owner action:** ${a.owner}.`).join("\n");
  if (open[0]) await gh("POST", `/issues/${open[0].number}/comments`, { body: `New at ${fmt(now)}:\n${body}` });
  else await gh("POST", "/issues", { title: "Doctor alert", labels: ["doctor"], body: `The hourly doctor (ci/doctor.mjs) found:\n${body}\n\nThis issue closes itself when every check is fine again.` });
  for (const a of fresh) appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **DOCTOR ALERT (${today} ${fmt(now).slice(6)}):** ${a.text} Owner action: ${a.owner}.\n`);
} else if (!alerts.length && open[0]) {
  await gh("POST", `/issues/${open[0].number}/comments`, { body: `All checks fine again at ${fmt(now)}. Closing.` });
  await gh("PATCH", `/issues/${open[0].number}`, { state: "closed" });
}
for (const w of watchMails) {
  try {
    await gh("POST", "/issues", { title: w.title, labels: ["watch"], body: w.body });
    appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **DOCTOR (${today} ${fmt(now).slice(6)}):** mailed the owner "${w.title}".\n`);
  } catch (e) {
    console.log(`watch mail failed: ${e.message}`);
  }
}
try {
  for (const i of (await gh("GET", "/issues?state=open&labels=watch&per_page=20")) ?? [])
    if (!i.pull_request && now.getTime() - Date.parse(i.created_at) > 3 * 86400000) await gh("PATCH", `/issues/${i.number}`, { state: "closed" });
} catch { /* next hour */ }

// ---------- auto-fix: start Claude on the problems it can repair (owner 7 Dec 2026, ci/AUTOFIX_RULES.md) ----------
state.autofix ??= {};
const pick = autofixPick(alerts, state.autofix, now);
if (pick.length) {
  try {
    const runs = (await gh("GET", "/actions/workflows/autofix.yml/runs?per_page=10")).workflow_runs ?? [];
    const busy = runs.some((r) => r.status !== "completed");
    const lastDay = runs.filter((r) => now.getTime() - Date.parse(r.created_at) < 24 * 3600000).length;
    if (!autofixWindowOpen(now)) console.log(`auto-fix: ${pick.length} problem(s) wait for 23:30 WIB (no fixes in the evening window)`);
    else if (busy) console.log("auto-fix: a run is already going");
    else if (lastDay >= AUTOFIX_PER_DAY) console.log(`auto-fix: ${lastDay} runs in 24 h already (max ${AUTOFIX_PER_DAY}); waiting`);
    else {
      const problem = pick.map((a) => `- [${a.key}] ${a.text}`).join("\n").slice(0, 3000);
      await gh("POST", "/actions/workflows/autofix.yml/dispatches", { ref: "main", inputs: { problem } });
      for (const a of pick) state.autofix[a.key] = { n: (state.autofix[a.key]?.n ?? 0) + 1, at: now.toISOString() };
      appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **DOCTOR (${today} ${fmt(now).slice(6)}):** auto-fix run started for: ${pick.map((a) => a.key).join(", ")}.\n`);
      console.log(`auto-fix: started for ${pick.map((a) => a.key).join(", ")}`);
    }
  } catch (e) {
    console.log(`auto-fix: could not start (${e.message})`);
  }
}
for (const k of Object.keys(state.autofix)) if (now.getTime() - Date.parse(state.autofix[k].at) > 14 * 86400000) delete state.autofix[k];
const stateText =`${JSON.stringify(state, null, 2)}\n`;
if (!existsSync(STATE) || readFileSync(STATE, "utf8") !== stateText) writeFileSync(STATE, stateText);

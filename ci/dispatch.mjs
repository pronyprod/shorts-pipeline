// The one door for production actions from a session (reliability plan layer 3, owner 7 Dec 2026). Sessions never start
// runs or change repository variables with raw curl or laptop background scripts (6 Dec: a stopped laptop script still
// set FAKTA_SCENES wrong; a redo was started without checking quota and deadline). Run it as: bash tools/doctor.sh dispatch ...
//   episode  --channel C [--test] [--redo EpNNN --note "what to fix"] [--brief "..."] [--deadline ISO] [--force]
//            pre-flight (no run going, Claude limit, Gemini quota, state file, deadline); on a problem nothing starts and
//            it says when it can (use "schedule" for that). After the start it records an expectation the hourly doctor
//            checks (a redo: its release must be updated before the deadline; else: the run must succeed).
//   schedule --channel C --at ISO [--until ISO] [--only-if-unfinished EpNNN] [--redo ... --note ...] [--test] [--brief ...] [--deadline ISO] --what "..."
//            [--action compilation [--live]]: start the weekly compilation workflow instead of an episode run
//            the hourly cloud doctor starts it when due (same pre-flight): no laptop has to stay on. With
//            --only-if-unfinished it is dropped once that episode is no longer in the state file (no duplicate runs).
//   expect   --what "..." --by ISO --type release-updated|run-ok|var|queued|fbpost [--tag T --after ISO] [--workflow W] [--day D]
//            [--name N --value V] [--channel C --episode EpNNN --publish-at ISO] [--owner "..."]
//   var NAME VALUE   set a repository variable AND ci/expected-vars.json (commit that file with the next push)
//   list             the open expectations and scheduled actions
//   drop --id ID     remove one open expectation or scheduled action (ids: list)
//   fbposts [--job post|stats|next] [--live] [--episode EpNNN]   the FaktaMantra Facebook fact-post workflow (test unless --live)
//   reels --channel C [--episode EpNNN] [--category-test fakta:ENTERTAINMENT:5]   a Reels TEST run (Facebook: draft, then
//            deleted; Instagram: container only). Never publishes; live Reels run on their own schedule.
//   compilation --channel countryballs|fakta [--live]
//            start the weekly compilation workflow (a private test unless --live; a test never counts in the series).
//            Pre-flight: no compilation run going. Fakta: reads the Fakta queue; only when tomorrow's daily episode is
//            already queued may voice B use its last requests (owner 9 Dec 2026). Records an expectation (run succeeds).
//   review [--test]   start the weekly review (ci/WEEKLY_REVIEW.md) again, e.g. after a failed Sunday run. Pre-flight: no
//            review, episode or Reels run going, no Claude limit. Without --test it commits to main like the Sunday run.
// --dry: print what would happen, change nothing.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { CHANNELS } from "./sheet.mjs";
import { activeCompilationRuns, dispatchCompilation, dispatchEpisode, gh, preflightEpisode, readVarJson, writeVarJson } from "./ops.mjs";
import { dispatchBadOptions, repo, reviewPreflight } from "./rules.mjs";
import { activeLimit } from "./claude-limit.mjs";

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const flag = (n) => args.includes(`--${n}`);
const DRY = flag("dry");
// 10 Dec 2026: an unknown option (--dry-run) was ignored and a real run started: refuse it before anything happens
{ const bad = dispatchBadOptions(cmd, args.slice(1)); if (bad.length) { console.error(`dispatch: unknown option(s) for "${cmd}": ${bad.join(" ")} (dry run is --dry)`); process.exit(1); } }
const die = (m, code = 1) => { console.error(`dispatch: ${m}`); process.exit(code); };
const iso = (s, name) => { if (s === undefined) return undefined; const t = Date.parse(s); if (!t) die(`--${name} must be a time like 2026-12-07T15:10:00+07:00`); return new Date(t).toISOString(); };
const id = (p) => `${p}-${Date.now().toString(36)}`;
const week = 7 * 86400000;
const prune = (list, key) => list.filter((e) => Date.parse(e[key] ?? e.by ?? e.at) > Date.now() - week);

const addExpectation = async (e) => {
  const list = prune(await readVarJson("EXPECTATIONS"), "by");
  list.push({ id: id("exp"), createdAt: new Date().toISOString(), ...e });
  if (DRY) return console.log(`(dry) would add expectation: ${JSON.stringify(list.at(-1))}`);
  await writeVarJson("EXPECTATIONS", list);
  console.log(`expectation recorded (the hourly doctor checks it): ${e.what}, due ${e.by}`);
};

const sameAsOrigin = () => {
  try {
    execFileSync("git", ["fetch", "-q", "origin", "main"], { cwd: repo });
    const h = execFileSync("git", ["rev-parse", "HEAD", "origin/main"], { cwd: repo, encoding: "utf8" }).trim().split("\n");
    return h[0] === h[1];
  } catch { return false; }
};

if (cmd === "episode") {
  const channel = opt("channel");
  const redo = opt("redo") ?? "";
  if (redo && !/^Ep\d{3}$/.test(redo)) die("--redo must look like Ep030");
  if (redo && !opt("note")) die("a redo needs --note (what to fix)");
  if (!sameAsOrigin()) die("this checkout is not at origin/main: git pull first (the pre-flight reads the state and quota files)");
  const deadline = opt("deadline") ? new Date(iso(opt("deadline"), "deadline")) : null;
  const pf = await preflightEpisode({ channel, redo, deadline, test: flag("test") });
  for (const n of pf.notes) console.log(`- ${n}`);
  if (!pf.ok) {
    for (const p of pf.problems) console.log(`- PROBLEM: ${p}`);
    if (!flag("force")) die("nothing started. Fix the problem, or use 'schedule' to let the cloud start it when it can.", 2);
    console.log("--force: starting anyway");
  }
  if (DRY) { console.log("(dry) would start the run now"); process.exit(0); }
  const run = await dispatchEpisode({ channel, test: flag("test"), redo, redoNote: opt("note") ?? "", brief: opt("brief") ?? "" });
  console.log(`started: ${run ? run.html_url : "(run id not found yet)"}`);
  const by = deadline?.toISOString() ?? new Date(Date.now() + 4 * 3600000).toISOString();
  if (redo) await addExpectation({ what: `${CHANNELS[channel].sheetName} ${redo} redo released (run ${run?.id ?? "?"})`, by, check: { type: "release-updated", tag: `${channel}-${redo}`, after: new Date(Date.now() - 60000).toISOString() } });
  else await addExpectation({ what: `${CHANNELS[channel].sheetName} episode run ${run?.id ?? "?"}${flag("test") ? " (test)" : ""} succeeds`, by, check: { type: "run-ok", workflow: "episode.yml", after: new Date(Date.now() - 60000).toISOString() } });
} else if (cmd === "schedule") {
  const channel = opt("channel");
  if (!CHANNELS[channel]) die("--channel countryballs|fakta|whatif");
  if (!opt("what")) die("--what \"...\" (one line, shown in alerts)");
  const action = opt("action") === "compilation" ? "dispatch-compilation" : "dispatch-episode";
  if (action === "dispatch-compilation" && !["countryballs", "fakta"].includes(channel)) die("--action compilation needs --channel countryballs|fakta");
  const a = { id: id("sch"), action, live: flag("live"), channel, what: opt("what"), at: iso(opt("at"), "at") ?? die("--at is needed"), until: iso(opt("until"), "until"), redo: opt("redo") ?? "", redoNote: opt("note") ?? "", test: flag("test"), brief: opt("brief") ?? "", deadline: iso(opt("deadline"), "deadline"), onlyIfUnfinished: opt("only-if-unfinished") ?? "" };
  const list = prune(await readVarJson("SCHEDULED"), "at");
  list.push(a);
  if (DRY) { console.log(`(dry) would schedule: ${JSON.stringify(a)}`); process.exit(0); }
  await writeVarJson("SCHEDULED", list);
  console.log(`scheduled (the hourly cloud doctor starts it from ${a.at}, after its pre-flight): ${a.what}`);
} else if (cmd === "expect") {
  const type = opt("type");
  const check = { type };
  if (type === "release-updated") Object.assign(check, { tag: opt("tag") ?? die("--tag"), after: iso(opt("after"), "after") ?? new Date().toISOString() });
  else if (type === "run-ok") Object.assign(check, { workflow: opt("workflow") ?? "episode.yml", after: iso(opt("after"), "after") ?? new Date().toISOString() });
  else if (type === "var") Object.assign(check, { name: opt("name") ?? die("--name"), value: opt("value") ?? die("--value") });
  else if (type === "fbpost") Object.assign(check, { day: opt("day") ?? die("--day YYYY-MM-DD (WIB)") });
  else if (type === "queued") Object.assign(check, { channel: opt("channel") ?? die("--channel"), episode: opt("episode") ?? die("--episode"), publishAt: opt("publish-at") });
  else die("--type release-updated|run-ok|var|queued|fbpost");
  await addExpectation({ what: opt("what") ?? die("--what"), by: iso(opt("by"), "by") ?? die("--by"), check, owner: opt("owner") });
} else if (cmd === "var") {
  const [name, value] = [args[1], args[2]];
  if (!name || value === undefined) die("var NAME VALUE");
  const f = path.join(repo, "ci", "expected-vars.json");
  const ev = JSON.parse(readFileSync(f, "utf8"));
  if (DRY) { console.log(`(dry) would set ${name}="${value}" (was expected "${ev.vars[name] ?? ""}")`); process.exit(0); }
  // the plain value (writeVarJson would store it JSON-quoted)
  await gh("PATCH", `/actions/variables/${name}`, { name, value }).catch(async (e) => {
    if (!/HTTP 404/.test(e.message)) throw e;
    await gh("POST", "/actions/variables", { name, value });
  });
  ev.vars[name] = value;
  writeFileSync(f, `${JSON.stringify(ev, null, 2)}\n`);
  const back = (await gh("GET", `/actions/variables/${name}`)).value;
  if (back !== value) die(`${name} reads back "${back}", not "${value}"`);
  console.log(`${name}="${value}" set and read back; ci/expected-vars.json updated (commit it with the next push)`);
} else if (cmd === "fbposts") {
  // P-1209-c (owner 9 Dec 2026): the FaktaMantra Facebook fact-post workflow. A test (unpublished, then deleted) unless
  // --live; --job stats only reads the Page numbers. Pre-flight: no fact-post run going (they share one record file).
  const job = opt("job") ?? "post";
  if (!["post", "stats", "next", "audit"].includes(job)) die("fbposts [--job post|stats|next|audit] [--live] [--episode EpNNN]");
  const live = flag("live");
  let busy = 0;
  for (const s of ["in_progress", "queued", "waiting", "pending", "requested"])
    busy += (await gh("GET", `/actions/workflows/fb-posts.yml/runs?status=${s}&per_page=1`)).total_count ?? 0;
  if (busy) die(`${busy} fact-post run(s) going or waiting: nothing started`);
  console.log(`- ${job}${job === "post" ? (live ? ": LIVE, published on the FaktaMantra Page" : ": test, uploaded unpublished and deleted again") : ""}`);
  if (DRY) { console.log("(dry) nothing started"); process.exit(0); }
  const since = new Date(Date.now() - 5000).toISOString();
  await gh("POST", "/actions/workflows/fb-posts.yml/dispatches", { ref: "main", inputs: { job, test: live ? "false" : "true", episode: opt("episode") ?? "" } });
  let run = null;
  for (let i = 0; i < 12 && !run; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    run = ((await gh("GET", "/actions/workflows/fb-posts.yml/runs?event=workflow_dispatch&per_page=5")).workflow_runs ?? []).find((r) => r.created_at >= since.slice(0, 19)) ?? null;
  }
  console.log(run ? `started: ${run.html_url}` : "dispatched, but the run did not show up within a minute: check Actions");
  await addExpectation({ what: `Facebook fact-post ${job}${live ? " (live)" : " (test)"}${run ? ` run ${run.id}` : ""} succeeds`, by: new Date(Date.now() + 2 * 3600000).toISOString(), check: { type: "run-ok", workflow: "fb-posts.yml", after: since } });
} else if (cmd === "reels") {
  // a TEST of the Instagram/Facebook Reels job (publishes nothing). Owner 10 Dec 2026, test B: --category-test checks
  // that a Facebook Reel takes the content category before META_FB_CATEGORY_TEST is switched on for live posts.
  const channel = opt("channel") ?? die("reels --channel C [--episode EpNNN] [--category-test channel:CATEGORY:n]");
  let busy = 0;
  for (const s of ["in_progress", "queued", "waiting", "pending", "requested"])
    busy += (await gh("GET", `/actions/workflows/meta-post.yml/runs?status=${s}&per_page=1`)).total_count ?? 0;
  if (busy) die(`${busy} Reels run(s) going or waiting: nothing started`);
  console.log(`- Reels TEST for ${channel}${opt("episode") ? ` ${opt("episode")}` : ""}${opt("category-test") ? `, category test ${opt("category-test")}` : ""} (publishes nothing)`);
  if (DRY) { console.log("(dry) nothing started"); process.exit(0); }
  const since = new Date(Date.now() - 5000).toISOString();
  await gh("POST", "/actions/workflows/meta-post.yml/dispatches", { ref: "main", inputs: { job: "post", test: "true", channel, episode: opt("episode") ?? "", category_test: opt("category-test") ?? "" } });
  let run = null;
  for (let i = 0; i < 12 && !run; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    run = ((await gh("GET", "/actions/workflows/meta-post.yml/runs?event=workflow_dispatch&per_page=5")).workflow_runs ?? []).find((r) => r.created_at >= since.slice(0, 19)) ?? null;
  }
  console.log(run ? `started: ${run.html_url}` : "dispatched, but the run did not show up within a minute: check Actions");
  await addExpectation({ what: `Reels test ${channel}${run ? ` run ${run.id}` : ""} succeeds`, by: new Date(Date.now() + 2 * 3600000).toISOString(), check: { type: "run-ok", workflow: "meta-post.yml", after: since } });
} else if (cmd === "compilation") {
  const channel = opt("channel");
  if (!["countryballs", "fakta"].includes(channel)) die("compilation --channel countryballs|fakta [--live]");
  const live = flag("live");
  const busy = await activeCompilationRuns();
  console.log(`- ${live ? "LIVE (scheduled public 18:00 WIB, counts in the series)" : "private test (never counts in the series)"}`);
  if (busy) console.log(`- note: ${busy} compilation run(s) going or waiting; this one waits in the same queue (concurrency group)`);
  if (DRY) { console.log("(dry) nothing started"); process.exit(0); }
  const { run, dailyCovered, since } = await dispatchCompilation({ channel, live });
  if (channel === "fakta") console.log(`- tomorrow's daily Fakta episode ${dailyCovered ? "is already queued: voice B may use its last requests" : "is NOT queued yet: the plan keeps its quota (voice B only if enough is left over)"}`);
  console.log(run ? `started: ${run.html_url}` : "dispatched, but the run did not show up within a minute: check Actions");
  await addExpectation({ what: `${live ? "Live" : "Private test"} compilation ${channel}${run ? ` run ${run.id}` : ""} succeeds`, by: new Date(Date.now() + (busy ? 5 : 3) * 3600000).toISOString(), check: { type: "run-ok", workflow: "compilation.yml", after: since } });
} else if (cmd === "review") {
  const busyOf = async (wf) => { let n = 0; for (const s of ["in_progress", "queued", "waiting", "pending", "requested"]) n += (await gh("GET", `/actions/workflows/${wf}/runs?status=${s}&per_page=1`)).total_count ?? 0; return n; };
  const problems = reviewPreflight({ reviewBusy: await busyOf("weekly-review.yml"), episodeBusy: await busyOf("episode.yml"), reelsBusy: await busyOf("meta-post.yml"), limit: activeLimit(Date.now()) });
  for (const p of problems) console.log(`- PROBLEM: ${p}`);
  if (problems.length) die("nothing started", 2);
  const test = flag("test");
  console.log(`- weekly review, ${test ? "test (commits to a test/... branch)" : "real (commits to main)"}`);
  if (DRY) { console.log("(dry) nothing started"); process.exit(0); }
  const since = new Date(Date.now() - 5000).toISOString();
  await gh("POST", "/actions/workflows/weekly-review.yml/dispatches", { ref: "main", inputs: { test: test ? "true" : "false" } });
  let run = null;
  for (let i = 0; i < 12 && !run; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    run = ((await gh("GET", "/actions/workflows/weekly-review.yml/runs?event=workflow_dispatch&per_page=5")).workflow_runs ?? []).find((r) => r.created_at >= since.slice(0, 19)) ?? null;
  }
  console.log(run ? `started: ${run.html_url}` : "dispatched, but the run did not show up within a minute: check Actions");
  await addExpectation({ what: `Weekly review${test ? " (test)" : ""}${run ? ` run ${run.id}` : ""} succeeds`, by: new Date(Date.now() + 2 * 3600000).toISOString(), check: { type: "run-ok", workflow: "weekly-review.yml", after: since } });
} else if (cmd === "drop") {
  // drop --id ID: remove one open expectation or scheduled action (8 Dec 2026: an expectation recorded for a workflow
  // that was not pushed yet made the doctor's whole expectations check fail with a 404)
  const want = opt("id") ?? die("drop --id <id from list>");
  let found = false;
  for (const n of ["EXPECTATIONS", "SCHEDULED"]) {
    const list = await readVarJson(n);
    const keep = list.filter((e) => e.id !== want);
    if (keep.length === list.length) continue;
    found = true;
    if (DRY) console.log(`(dry) would drop ${want} from ${n}`);
    else {
      await writeVarJson(n, keep);
      console.log(`dropped ${want} from ${n}`);
    }
  }
  if (!found) die(`no expectation or scheduled action with id ${want} (see: dispatch list)`);
} else if (cmd === "list") {
  for (const [n, k] of [["EXPECTATIONS", "by"], ["SCHEDULED", "at"]]) {
    const list = await readVarJson(n);
    console.log(`${n}: ${list.length ? "" : "none"}`);
    for (const e of list) console.log(`- ${e.id}  ${e[k]}  ${e.what}  ${JSON.stringify(e.check ?? { channel: e.channel, redo: e.redo })}`);
  }
} else {
  die("usage: episode | schedule | expect | var | list | drop | compilation | review  (see the top of ci/dispatch.mjs)");
}

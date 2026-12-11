// The gate between Claude's "ready" and the release (owner, 18 Nov 2026: a part 2 that took 19 s / 7 turns
// must not be trusted on its word). Claude never runs this: the workflow does, before ci/deliver.mjs.
//
//   1. ci-out/result.json must carry `checks` with every mandatory check for the channel, each with pass: true
//      and its numbers (see ci/CLOUD_RULES.md, "Mandatory checks in the result file").
//   2. The workflow measures the MP4 itself (ffprobe, decode, length, loudness, true peak, silence) and compares
//      with Claude's numbers.
//   3. It re-runs the channel's own deterministic checks where a script exists (PomProds: line joins and the
//      episode self-test; Countryballs: whisper voice check).
// Any failure: CHECK NEEDED line in the log, result.json becomes "check-needed", and the state file is written
// back (the render stays in the work-in-progress cache), so nothing is released and the next run resumes at the checks.
// Environment: CHANNEL, PROJECT, GITHUB_STEP_SUMMARY, GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID, PUBLISH_AT.
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CHANNELS } from "./sheet.mjs";
import { looksOf, looksProblem } from "./video-looks.mjs";
import { faktaVoiceProblems, GATE_ITEMS, GATE_MAX_REBUILDS, gateProblems, titleSpoiler } from "./rules.mjs";
import { frameProblems, frameStats, grabGray, judgeSampled } from "./frame-gate.mjs";

const repo = path.resolve(import.meta.dirname, "..");
const env = process.env;
const channel = env.CHANNEL;
const c = CHANNELS[channel];
if (!c) throw new Error("CHANNEL not set");
const RESULT = path.join(repo, "ci-out", "result.json");
const LOG = path.join(repo, "shared", "PROJECT_LOG.md");
const proj = path.join(repo, c.project);

// per channel: required checks, length range, silence threshold, the step a failed verification resumes at
const RULES = {
  countryballs: { need: ["voice", "loudness", "truePeak", "length", "silence", "facts", "file", "visual", "ownerRules"], len: [15, 25], noise: -45, resumeStep: 4 },
  whatif: { need: ["voice", "loudness", "truePeak", "length", "silence", "lineJoins", "facts", "file", "visual", "ownerRules"], len: [40, 60], noise: -50, resumeStep: 5 },
  fakta: { need: ["voice", "loudness", "truePeak", "length", "silence", "lineJoins", "facts", "file", "visual", "ownerRules"], len: [40, 61], noise: -50, resumeStep: 5 }, // 30-60 s with the scene library (below)
}[channel];
// FaktaMantra scene library (owner 3 Dec 2026): 30-45 s instead of 40-60 s, plus the scene check below; up to ~60 s
// when the story needs it (P-1208-a B2, 8 Dec 2026: length serves the payoff, never cut the explanation)
const SCENES = (() => {
  try {
    return JSON.parse(readFileSync(path.join(repo, "ci-out", "context.json"), "utf8")).scenes === true;
  } catch {
    return false;
  }
})();
if (channel === "fakta" && SCENES) RULES.len = [30, 61];
// numbers each check must report
const NUMBERS = { voice: ["lines", "matched"], loudness: ["lufs"], truePeak: ["dbtp"], length: ["seconds"], silence: ["longestSeconds"], facts: ["sources"], visual: ["stills", "beats"], ownerRules: ["checked"] };

if (!existsSync(RESULT)) process.exit(0); // deliver reports a missing result
const result = JSON.parse(readFileSync(RESULT, "utf8"));
if (result.status !== "ready" || result.url) process.exit(0); // nothing to verify (or a delivery retry of a checked episode)

const run = (cmd, args, cwd = proj) => spawnSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const problems = [];
const lines = [];
const ok = (msg) => lines.push(`- ok: ${msg}`);
const bad = (msg) => {
  problems.push(msg);
  lines.push(`- **FAIL: ${msg}**`);
};
const num = (v) => typeof v === "number" && Number.isFinite(v);

// ---------- 1. Claude's own report ----------
const checks = result.checks ?? {};
for (const k of RULES.need) {
  const ch = checks[k];
  if (!ch || typeof ch !== "object") bad(`result.json has no "${k}" check`);
  else if (ch.pass !== true) bad(`"${k}" check did not pass: ${JSON.stringify(ch).slice(0, 160)}`);
  else {
    const missing = (NUMBERS[k] ?? []).filter((n) => !num(ch[n]));
    if (missing.length) bad(`"${k}" check has no number for ${missing.join(", ")}`);
    else ok(`${k} reported: ${JSON.stringify(ch).slice(0, 140)}`);
  }
}
if (checks.voice && num(checks.voice.lines) && checks.voice.matched !== checks.voice.lines) bad(`voice: ${checks.voice.matched} of ${checks.voice.lines} lines matched`);
if (checks.visual && Array.isArray(checks.visual.issues) && checks.visual.issues.length) bad(`visual: open issues: ${checks.visual.issues.join("; ").slice(0, 200)}`);
if (checks.visual && num(checks.visual.stills) && num(checks.visual.beats) && checks.visual.stills < checks.visual.beats) bad(`visual: ${checks.visual.stills} stills for ${checks.visual.beats} beats (every beat needs one)`);

// ---------- 2. measure the MP4 ----------
const mp4 = path.join(proj, "renders", c.file(result.episode ?? ""));
if (!existsSync(mp4)) bad(`MP4 missing: ${path.relative(repo, mp4)}`);
else {
  const p = run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height:format=duration", "-of", "json", mp4]);
  let probe = {};
  try {
    probe = JSON.parse(p.stdout);
  } catch {}
  const v = (probe.streams ?? []).filter((s) => s.codec_type === "video");
  const a = (probe.streams ?? []).filter((s) => s.codec_type === "audio");
  const dur = Number(probe.format?.duration);
  if (p.status !== 0 || v.length !== 1 || a.length !== 1 || v[0].codec_name !== "h264" || v[0].width !== 1080 || v[0].height !== 1920) bad(`file: ffprobe ${JSON.stringify(probe.streams ?? p.stderr).slice(0, 200)}`);
  else ok(`file: h264 1080x1920 + ${a[0].codec_name}`);
  const dec = run("ffmpeg", ["-v", "error", "-i", mp4, "-f", "null", "-"]);
  if (dec.status !== 0 || dec.stderr.trim()) bad(`file: decode errors: ${dec.stderr.trim().slice(0, 160)}`);
  else ok("file: decodes without errors");
  if (!(dur >= RULES.len[0] && dur <= RULES.len[1])) bad(`length ${dur.toFixed(1)} s is outside ${RULES.len[0]}-${RULES.len[1]} s`);
  else ok(`length ${dur.toFixed(1)} s`);
  if (num(checks.length?.seconds) && Math.abs(checks.length.seconds - dur) > 0.5) bad(`length: result says ${checks.length.seconds} s, the file is ${dur.toFixed(2)} s`);

  const e = run("ffmpeg", ["-hide_banner", "-nostats", "-i", mp4, "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const summaryText = e.stderr.slice(e.stderr.lastIndexOf("Summary:"));
  const lufs = Number(/I:\s+(-?[\d.]+) LUFS/.exec(summaryText)?.[1]);
  const tp = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(summaryText)?.[1]);
  if (!num(lufs) || lufs < -15 || lufs > -13) bad(`loudness ${lufs} LUFS (needs -14 ±1)`);
  else ok(`loudness ${lufs} LUFS`);
  if (!num(tp) || tp > -1) bad(`true peak ${tp} dBTP (needs <= -1)`);
  else ok(`true peak ${tp} dBTP`);
  if (num(checks.loudness?.lufs) && Math.abs(checks.loudness.lufs - lufs) > 0.5) bad(`loudness: result says ${checks.loudness.lufs}, the file measures ${lufs}`);
  if (num(checks.truePeak?.dbtp) && Math.abs(checks.truePeak.dbtp - tp) > 0.6) bad(`true peak: result says ${checks.truePeak.dbtp}, the file measures ${tp}`);

  const sd = run("ffmpeg", ["-hide_banner", "-nostats", "-i", mp4, "-af", `silencedetect=noise=${RULES.noise}dB:d=1`, "-f", "null", "-"]);
  const n = (sd.stderr.match(/silence_start/g) ?? []).length;
  if (n) bad(`silence: ${n} stretch(es) over 1 s at ${RULES.noise} dB`);
  else ok(`silence: none over 1 s at ${RULES.noise} dB`);
}

// ---------- 3. the channel's own scripts ----------
const ep = (result.episode ?? "").toLowerCase();
const script = (label, args, okRe) => {
  const r = run("node", args);
  const out = `${r.stdout}\n${r.stderr}`.trim();
  if (r.status !== 0 || (okRe && !okRe.test(out))) bad(`${label}: exit ${r.status}: ${out.split("\n").filter((l) => /FAIL|rror|problem/i.test(l)).slice(0, 3).join(" | ").slice(0, 200) || out.slice(-200)}`);
  else ok(`${label}: passes (${out.split("\n").filter(Boolean).pop()?.slice(0, 100)})`);
};
if (channel === "whatif") {
  if (existsSync(path.join(proj, "public", "voices", ep))) script("line joins (voice-clean check)", ["scripts/voice-clean.mjs", "check", `public/voices/${ep}`]);
  else bad(`line joins: public/voices/${ep} is missing, cannot re-check`);
  script("facts self-test", ["--no-warnings", `src/whatif/episodes/${ep}.ts`], /OK/);
  // owner, 22 Nov 2026: never the phrase "You see" in a PomProds episode
  const epFile = path.join(proj, "src", "whatif", "episodes", `${ep}.ts`);
  const spoken = existsSync(epFile) ? [...readFileSync(epFile, "utf8").matchAll(/(?:say|text): *[`"]([^`"]*)[`"]/g)].map((m) => m[1]).join(" ") : "";
  if (/\byou see\b/i.test(spoken)) bad('script uses the banned phrase "You see"');
  else ok('no "You see" in the script');
}
// owner, 3 Dec 2026: FaktaMantra episodes made with the scene library (context.json "scenes": true; test runs, and live
// runs once FAKTA_SCENES=on) need 4-6 looks, never the same look twice in a row
if (channel === "fakta" && SCENES) script("scene variety", ["scripts/scene-check.mjs", result.episode], /scene-check ok/);
// story, voice pacing, on-screen text and visual beats (owner 4 Dec 2026, after test Ep029 was not approved)
// (owner 7 Dec 2026) the picture itself, measured (ci/video-looks.mjs): scene-format FaktaMantra needs 5+ different
// looks and never the same picture over 9 s (6 Dec: the old Bogor video was one flat look for 42 s). Other channels and
// the old-format control episodes (P-1206-g) are only reported.
if (existsSync(mp4)) {
  try {
    const lk = looksOf(mp4);
    const why = looksProblem(lk);
    if (channel === "fakta" && SCENES && why) bad(`picture: ${why} (ci/video-looks.mjs)`);
    else console.log(`picture: ${lk.looks} looks, longest ${lk.longestSeconds} s${why ? ` (note: ${why})` : ""}`);
  } catch (e) {
    console.log(`picture: not measured (${e.message})`);
  }
}
// owner, 7 Dec 2026 (OWNER_RULES F9): no "lho" in a FaktaMantra voice line
if (channel === "fakta") {
  const sf = path.join(proj, "src", "episodes", `${ep}-script.ts`);
  const lho = existsSync(sf) ? faktaVoiceProblems(readFileSync(sf, "utf8")) : [];
  if (lho.length) bad(`voice words: ${lho.join("; ")}`);
  else ok(existsSync(sf) ? 'no "lho" in the voice lines (F9)' : `voice words: ${ep}-script.ts not found, not checked`);
}
// owner, 8 Dec 2026 ("Yes, go live"): does a Country Flux episode match its "cast" mark? Only REPORTED, never a
// failure: a missed day costs more than one episode in the wrong group, and the weekly comparison (ci/WEEKLY_REVIEW.md
// 2d) groups episodes by whether their data has a cast beat, so a slip only moves one episode to the other group.
if (channel === "countryballs") {
  let castCtx = false;
  try { castCtx = JSON.parse(readFileSync(path.join(repo, "ci-out", "context.json"), "utf8")).cast === true; } catch {}
  const df = path.join(proj, "src", "countryballs", "episodes", `${ep}.ts`);
  const data = existsSync(df) ? readFileSync(df, "utf8") : "";
  const hasCast = /\bcast\s*:\s*\{/.test(data);
  const hasTake = /\btake\s*:\s*["'`]/.test(data);
  // P-1209-c (9 Dec 2026): a quiz title must not carry the answer's flag emoji. Reported only, never a failure.
  const uf = path.join(proj, "uploads", `${ep.replace(/^ep/i, "Ep")}.txt`);
  const spoil = existsSync(uf) ? titleSpoiler((/^Title:\s*(.*)$/m.exec(readFileSync(uf, "utf8")) ?? [])[1] ?? "") : "";
  if (spoil) console.log(`::warning::${spoil}`);
  if (castCtx && !(hasCast && hasTake)) console.log(`::warning::cast: context.json says "cast": true but ${ep}.ts has ${hasCast ? "no take" : "no cast beat"}: counted as ${hasCast ? "cast" : "no-cast"} in the weekly comparison`);
  else if (castCtx) ok("cast beat and take present (cast episode)");
  else console.log(`cast: ${hasCast ? "cast beat present" : "no cast beat"} (${hasCast ? "test or" : ""} no-cast episode)`);
}
if (Array.isArray(checks.ownerRules?.failed) && checks.ownerRules.failed.length) bad(`owner rules broken: ${checks.ownerRules.failed.join(", ")}`);
if (channel === "fakta" && SCENES) script("story, pacing, text, visual beats", ["scripts/story-check.mjs", result.episode], /story-check ok/);
if (channel === "countryballs") script("voice check (whisper)", ["--no-warnings", "scripts/check-voices.mjs", ep], /All \d+ lines match/);

// ---------- 4. the quality gate (owner 9 Dec 2026, OWNER_RULES Q1-Q11, fakta-video/STYLE_GUIDE.md) ----------
// FaktaMantra from Ep033 (its redo is the first video under the gate): Claude scores every key frame 1-5 in
// checks.gate; the workflow measures its own frame every 3 s (flat / empty background, low contrast). Any frame below 4
// or a measured problem = not released. Still failing after 2 rebuilds = parked (stop-retry moves it aside), never
// released; the slot is covered by stock or the catch-up run.
let gateParked = false;
if (channel === "fakta" && Number(ep.slice(2)) >= 33) {
  const durG = Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4]).stdout);
  const machine = [];
  // scene cuts written by story-check (owner 11 Dec 2026): a frame sampled inside a transition is judged by the settled
  // frames next to it (ci/frame-gate.mjs judgeSampled); no file (old format) = every frame judged as it is
  let cuts = [];
  try { cuts = JSON.parse(readFileSync(path.join(proj, "data", `${ep}-cuts.json`), "utf8")); } catch {}
  if (existsSync(mp4) && durG > 0) {
    for (let t = 1.5; t < durG - 0.3; t += 3) {
      try {
        const m = judgeSampled({ t, problems: frameProblems(frameStats(grabGray(mp4, t))) }, cuts, (s) => frameProblems(frameStats(grabGray(mp4, s))));
        if (m.note) console.log(`gate: ${m.note} (${m.problems.length ? "still failing" : "ok"})`);
        machine.push(m);
      } catch (e) { console.log(`gate: frame ${t} s not measured (${e.message})`); }
    }
  }
  const gp = gateProblems(checks.gate, durG || 0, machine);
  const frames = Array.isArray(checks.gate?.frames) ? checks.gate.frames : [];
  const minScore = frames.length ? Math.min(...frames.flatMap((f) => GATE_ITEMS.map((i) => Number(f.scores?.[i] ?? 0)))) : 0;
  const table = [`| t (s) | kind | ${GATE_ITEMS.join(" | ")} |`, `|---|---|${GATE_ITEMS.map(() => "---").join("|")}|`, ...frames.map((f) => `| ${f.t} | ${f.kind} | ${GATE_ITEMS.map((i) => f.scores?.[i] ?? "-").join(" | ")} |`)].join("\n");
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `### Quality gate (${result.episode}): ${frames.length} frames, lowest score ${minScore}, rebuilds ${checks.gate?.rebuilds ?? "?"}, measured ${machine.filter((m) => m.problems.length).length} of ${machine.length} frames failing\n${table}\n\n`);
  // one GATE line per video for the weekly review (ci/WEEKLY_REVIEW.md)
  const day = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  appendFileSync(LOG, `GATE: ${c.sheetName} ${result.episode} ${gp.length ? "FAIL" : "pass"}, ${frames.length} frames scored, lowest ${minScore}, rebuilds ${checks.gate?.rebuilds ?? "?"}, measured ${machine.length - machine.filter((m) => m.problems.length).length}/${machine.length} ok (${day})\n`);
  for (const g of gp) bad(g);
  if (!gp.length) ok(`quality gate: ${frames.length} key frames, all >= 4; measured ${machine.length} frames ok; rebuilds ${checks.gate.rebuilds}`);
  else if (Number(checks.gate?.rebuilds) >= GATE_MAX_REBUILDS) gateParked = true;
}

// ---------- 5. growth layer (P-1209-b, owner 9 Dec 2026): the end CTA is in or out as planned ----------
{
  const g = run(process.execPath, [path.join(repo, "ci", "grow.mjs"), "check", "--channel", channel, "--episode", String(result.episode ?? "")], repo);
  const gp = (g.stdout ?? "").split("\n").filter((l) => l.trim());
  // a crash of the check itself never stops a delivery (the A/B record then counts what the video really has)
  if (g.status !== 0) console.log(`::warning::growth check could not run: ${(g.stderr ?? "").trim().split("\n").pop()}`);
  // a CTA that differs from the plan never stops a delivery (no empty day for a follow card): it is reported, and
  // the weekly A/B decision counts what the video really has (ci/review-data.mjs reads the episode files)
  for (const l of gp) console.log(`::warning::${l}`);
  ok(gp.length ? `growth layer: ${gp.length} difference(s) from the CTA plan, reported (the A/B counts what the video has)` : "growth layer: episode matches its plan (or the layer is off)");
}

// ---------- verdict ----------
const runUrl = `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`;
const report = `### Mandatory checks, verified by the workflow (${c.sheetName} ${result.episode})\n${lines.join("\n")}`;
console.log(report);
if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `${report}\n\n`);
if (!problems.length) process.exit(0);

const reason = `workflow check: ${problems.slice(0, 3).join("; ").slice(0, 300)}`;
const today = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
const text = readFileSync(LOG, "utf8");
writeFileSync(LOG, `${text.replace(/\s*$/, "")}\nCHECK NEEDED: ${c.sheetName} ${result.episode} ${reason}; nothing released, state kept at the checks (${today}, ${runUrl})\n`);
writeFileSync(RESULT, `${JSON.stringify({ status: "check-needed", episode: result.episode, reason, redo: result.redo }, null, 2)}\n`);
const STATE = path.join(proj, ".episode_state.json");
if (gateParked) {
  // Q10: failed the gate after 2 rebuilds: never released; the next run's stop-retry parks it (one owner alert:
  // the PARKED line, and the doctor's empty-slot check if nothing covers the day)
  writeFileSync(STATE, `${JSON.stringify({ episode: result.episode, step: RULES.resumeStep, status: "stopped", publishAt: env.PUBLISH_AT, redo: !!result.redo, reason, cloudStop: { reason: `quality gate failed after ${checks.gate.rebuilds} rebuilds: ${reason}`.slice(0, 300), retried: true, date: today } }, null, 2)}\n`);
  console.log("::error::quality gate failed after 2 rebuilds: parked, never released");
} else if (!existsSync(STATE)) {
  writeFileSync(STATE, `${JSON.stringify({ episode: result.episode, step: RULES.resumeStep, status: "check-needed", publishAt: env.PUBLISH_AT, redo: !!result.redo, reason, note: `The workflow's verification of the mandatory checks failed (${today}). The render is kept in renders/ (work-in-progress cache). Resume at the mandatory checks: run every one yourself, write all of them with their numbers into result.json; fix (and re-render) only what fails.` }, null, 2)}\n`);
}
console.log(`verify: ${problems.length} problem(s); not released`);
process.exit(1);

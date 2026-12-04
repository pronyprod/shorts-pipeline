// One Gemini ledger for live AND test runs (owner, 4 Dec 2026, "no more errors").
// A test run commits only to its test branch, so main never saw the Gemini requests that tests used: on 4 Dec the
// two tests used 8 of the 10 daily requests and main still thought 10 were free. After a test run this script adds
// the test's counts to main's counters (fakta-video/.tts-quota.json, whatif-video/.tts-quota.json): for each Pacific
// day and model, main gets the larger of the two numbers (counters only grow, and runs never overlap: one
// concurrency group). Only these two files are pushed to main; nothing else of the test reaches main.
//
//   node ci/quota-sync.mjs            (in the workflow, after the test branch is pushed; needs GH_TOKEN)
//   node ci/quota-sync.mjs --dry      (prints what it would push)
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const repo = path.resolve(import.meta.dirname, "..");
const FILES = ["fakta-video/.tts-quota.json", "whatif-video/.tts-quota.json"];
const dry = process.argv.includes("--dry");
const env = process.env;
const REMOTE = env.GH_TOKEN && env.GITHUB_REPOSITORY ? `https://x-access-token:${env.GH_TOKEN}@github.com/${env.GITHUB_REPOSITORY}.git` : "origin";
const git = (args, cwd = repo) => {
  const r = spawnSync("git", ["-c", "http.https://github.com/.extraheader=", "-c", "credential.helper=", ...args], { cwd, encoding: "utf8" });
  return { ok: r.status === 0, out: (r.stdout ?? "").trim(), err: (r.stderr ?? "").trim().replace(/x-access-token:[^@]+@/g, "***@") };
};
const parse = (text) => { try { return JSON.parse(text); } catch { return null; } };
// main + test -> merged (max per day/model); returns null when main already has everything
export const merge = (main, test) => {
  const out = structuredClone(main ?? { days: {} });
  out.days ??= {};
  let changed = false;
  for (const [day, models] of Object.entries(test?.days ?? {}))
    for (const [model, v] of Object.entries(models ?? {})) {
      const have = out.days[day]?.[model]?.used ?? 0;
      if ((v?.used ?? 0) > have) {
        ((out.days[day] ??= {})[model] ??= { used: 0 }).used = v.used;
        changed = true;
      }
    }
  return changed ? out : null;
};

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("quota-sync.mjs")) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const f = git(["fetch", "-q", REMOTE, "main"]);
    if (!f.ok) { console.log(`quota-sync: fetch failed: ${f.err.slice(0, 160)}`); process.exit(1); }
    const updates = [];
    for (const rel of FILES) {
      const local = existsSync(path.join(repo, rel)) ? parse(readFileSync(path.join(repo, rel), "utf8")) : null;
      const shown = git(["show", `FETCH_HEAD:${rel}`]);
      const merged = merge(shown.ok ? parse(shown.out) : null, local);
      if (merged) updates.push({ rel, merged });
    }
    if (!updates.length) { console.log("quota-sync: main already has these Gemini counts"); process.exit(0); }
    if (dry) { for (const u of updates) console.log(`quota-sync (dry): would update ${u.rel}: ${JSON.stringify(u.merged.days)}`); process.exit(0); }
    const dir = mkdtempSync(path.join(os.tmpdir(), "quota-sync-"));
    try {
      if (!git(["worktree", "add", "-q", "--detach", dir, "FETCH_HEAD"]).ok) throw new Error("worktree add failed");
      for (const u of updates) writeFileSync(path.join(dir, u.rel), `${JSON.stringify(u.merged, null, 2)}\n`);
      git(["add", ...updates.map((u) => u.rel)], dir);
      // a cloud job that never set a git identity (voice-ab.yml, 4 Dec 2026: "Author identity unknown") still commits
      const who = env.GITHUB_ACTIONS === "true" ? ["-c", "user.name=github-actions[bot]", "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com"] : [];
      const c = git([...who, "commit", "-q", "-m", `quota: Gemini requests of run ${env.GITHUB_RUN_ID ?? "(local)"} counted on main`], dir);
      if (!c.ok) throw new Error(`commit failed: ${c.err.slice(0, 160)}`);
      const p = git(["push", "-q", REMOTE, "HEAD:refs/heads/main"], dir);
      if (p.ok) { console.log(`quota-sync: main updated (${updates.map((u) => u.rel).join(", ")})`); process.exit(0); }
      console.log(`quota-sync: push attempt ${attempt} rejected (${p.err.slice(0, 120)}); retrying`);
    } finally {
      git(["worktree", "remove", "--force", dir]);
      rmSync(dir, { recursive: true, force: true });
    }
  }
  console.log("quota-sync: could not push after 3 attempts");
  process.exit(1);
}

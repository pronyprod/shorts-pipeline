// Every workflow is valid YAML that GitHub accepts, every script it runs exists and parses (4 Dec 2026: a ": " inside a
// plain YAML string made GitHub reject health.yml; nothing noticed until the next run). Run: node --test "ci/test/*.test.mjs"
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { test } from "node:test";

const repo = path.resolve(import.meta.dirname, "..", "..");
const WF = path.join(repo, ".github", "workflows");
// js-yaml: from ci/.yaml (the tests workflow installs it there) or any channel project's node_modules
const loadYaml = () => {
  for (const base of ["ci/.yaml", "fakta-video", "countryballs-video", "whatif-video"]) {
    try {
      return createRequire(path.join(repo, base, "package.json"))("js-yaml");
    } catch { /* next */ }
  }
  return null;
};

test("every workflow is valid YAML with jobs and steps", (t) => {
  const yaml = loadYaml();
  if (!yaml) return t.skip("js-yaml not installed (npm install --no-save --prefix ci/.yaml js-yaml)");
  for (const f of readdirSync(WF).filter((x) => /\.ya?ml$/.test(x))) {
    const doc = yaml.load(readFileSync(path.join(WF, f), "utf8"));
    assert.ok(doc && typeof doc === "object", `${f}: empty`);
    assert.ok(doc.on || doc[true], `${f}: no "on:" trigger`);
    for (const [name, job] of Object.entries(doc.jobs ?? {})) {
      assert.ok(Array.isArray(job.steps) && job.steps.length, `${f}: job ${name} has no steps`);
      for (const s of job.steps) assert.ok(s.run !== undefined || s.uses, `${f}: job ${name} has a step with neither run nor uses`);
    }
  }
});

test("every ci/ and tools/ script a workflow runs exists", () => {
  const missing = [];
  for (const f of readdirSync(WF).filter((x) => /\.ya?ml$/.test(x))) {
    const text = readFileSync(path.join(WF, f), "utf8");
    for (const m of text.matchAll(/\b(?:node|bash)\s+((?:ci|tools)\/[\w./-]+\.(?:mjs|cjs|js|sh))/g))
      if (!existsSync(path.join(repo, m[1]))) missing.push(`${f}: ${m[1]}`);
  }
  assert.deepEqual(missing, []);
});

test("every ci/*.mjs parses", () => {
  const bad = [];
  for (const f of readdirSync(path.join(repo, "ci")).filter((x) => /\.(mjs|cjs|js)$/.test(x))) {
    const r = spawnSync(process.execPath, ["--check", path.join(repo, "ci", f)], { encoding: "utf8" });
    if (r.status !== 0) bad.push(`${f}: ${r.stderr.split("\n").slice(0, 4).join(" ")}`);
  }
  assert.deepEqual(bad, []);
});

test("JSON state and config files parse", () => {
  const files = ["ci/slot-test.json", "ci/reels-music.json", "ci/expected-vars.json",
    ...readdirSync(path.join(repo, "ci", "stock")).filter((x) => x.endsWith(".json")).map((x) => `ci/stock/${x}`),
    ...["countryballs-video", "fakta-video", "whatif-video"].flatMap((p) => [`${p}/.episode_state.json`, `${p}/.tts-quota.json`])];
  for (const f of files) if (existsSync(path.join(repo, f))) assert.doesNotThrow(() => JSON.parse(readFileSync(path.join(repo, f), "utf8")), f);
});

// 9 Dec 2026 (compilation test run 48204527406): `node ci/compilation.mjs build | tee` in a step with GitHub's default
// shell (bash -e, no pipefail) reported success although the build had failed, so the upload ran and failed on a missing
// file. A step that pipes a command must fail when that command fails: `shell: bash` (adds pipefail), `set -o pipefail`,
// or a PIPESTATUS check.
test("2026-12-09 a step that pipes a command into another fails when the first command fails (pipefail)", (t) => {
  const yaml = loadYaml();
  if (!yaml) return t.skip("js-yaml not installed");
  const bad = [];
  for (const f of readdirSync(WF).filter((x) => /\.ya?ml$/.test(x))) {
    const doc = yaml.load(readFileSync(path.join(WF, f), "utf8"));
    const wfShell = doc.defaults?.run?.shell;
    for (const [name, job] of Object.entries(doc.jobs ?? {})) {
      const jobShell = job.defaults?.run?.shell ?? wfShell;
      for (const st of job.steps ?? []) {
        if (typeof st.run !== "string") continue;
        const shell = st.shell ?? jobShell;
        if (shell === "bash" || /pipefail|PIPESTATUS/.test(st.run)) continue;
        // a pipe into tee/head/grep/... whose left side is a node/npm/npx/bash command (the ones that can fail)
        const lines = st.run.split("\n").filter((l) => /^\s*(node|npm|npx|bash)\b[^#]*\|\s*(tee|head|tail|grep)\b/.test(l) && !/\|\|/.test(l.split("|")[1] ?? ""));
        for (const l of lines) bad.push(`${f} ${name} "${st.name ?? "(unnamed)"}": ${l.trim().slice(0, 80)}`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

// 9 Dec 2026 (compilation test run 48204527406): `git add <4 files> || true` failed as a whole because
// shared/COMPILATION_FACTS.md only exists after a live run, so the Gemini counter (.tts-quota.json) and the voice log
// were never committed and the repo showed 5 voice B requests left instead of 1. A `git add` of several paths must
// not let one missing path drop the others: add only the ones that exist.
test("2026-12-09 the compilation record step commits the Gemini counter even when a series file does not exist yet", () => {
  const wf = readFileSync(path.join(WF, "compilation.yml"), "utf8");
  const adds = wf.split("\n").filter((l) => /\bgit add\b/.test(l) && !/^\s*#/.test(l));
  assert.ok(adds.length, "compilation.yml has no git add");
  for (const l of adds) {
    const paths = l.replace(/^.*?\bgit add\s+/, "").split(/\s+(?:2>|\|\||&&|;)/)[0].trim().split(/\s+/).filter((p) => !p.startsWith("-"));
    assert.ok(paths.length <= 1 || /"\$f"|\$f\b/.test(l), `one git add for several paths (${paths.join(", ")}): a missing one drops all; add them one by one if they exist`);
  }
  assert.match(wf, /fakta-video\/\.tts-quota\.json/);
});

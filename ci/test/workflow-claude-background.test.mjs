// 2026-12-10 run 48545365734: the cloud Claude started FaktaMantra Ep035's voice take in the background, waited with
// Monitor, then ENDED its session ("I'll continue ... as soon as the lines finish"): the job killed the take, no
// result file, tomorrow's video lost a run. A cloud session is never woken up again, so every Claude step runs with
// background tasks switched off (CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1) and the Monitor tool disallowed.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const root = path.resolve(import.meta.dirname, "..", "..");
const yaml = createRequire(path.join(root, "countryballs-video", "package.json"))("js-yaml");
const dir = path.join(root, ".github", "workflows");

test("2026-12-10 Claude ended its session with the voice take in the background: no background tasks in cloud runs", () => {
  const bad = [];
  let steps = 0;
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".yml"))) {
    const wf = yaml.load(readFileSync(path.join(dir, f), "utf8"));
    for (const [jn, job] of Object.entries(wf.jobs ?? {}))
      for (const s of job.steps ?? []) {
        if (!String(s.uses ?? "").startsWith("anthropics/claude-code-action")) continue;
        steps++;
        if (String(s.env?.CLAUDE_CODE_DISABLE_BACKGROUND_TASKS) !== "1") bad.push(`${f} ${jn} "${s.name}": env CLAUDE_CODE_DISABLE_BACKGROUND_TASKS: "1" missing`);
        if (!/--disallowedTools\s+\S*\bMonitor\b/.test(String(s.with?.claude_args ?? ""))) bad.push(`${f} ${jn} "${s.name}": claude_args lacks --disallowedTools Monitor`);
      }
  }
  assert.ok(steps >= 6, `found only ${steps} Claude steps`);
  assert.deepEqual(bad, []);
});

// 2026-12-10 run 48545365734: the cloud Claude started FaktaMantra Ep035's voice take in the background, waited with
// Monitor, then ENDED its session ("I'll continue ... as soon as the lines finish"): the job killed the take, no
// result file, tomorrow's video lost a run. A cloud session is never woken up again, so every Claude step runs with
// background tasks switched off (CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1) and the Monitor tool disallowed.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const root = path.resolve(import.meta.dirname, "..", "..");
const dir = path.join(root, ".github", "workflows");

test("2026-12-10 Claude ended its session with the voice take in the background: no background tasks in cloud runs", () => {
  const bad = [];
  let steps = 0;
  // plain text, no YAML package (11 Dec 2026: the Tests workflow has no js-yaml; runs 48696487140, 48701956710 failed):
  // a step = the lines from its "- " item to the next item at the same indent
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".yml"))) {
    const lines = readFileSync(path.join(dir, f), "utf8").split(/\r?\n/);
    lines.forEach((l, i) => {
      if (!/^\s*(-\s+)?uses:\s*anthropics\/claude-code-action/.test(l)) return;
      let a = i;
      while (a > 0 && !/^\s*-\s/.test(lines[a])) a--;
      const ind = lines[a].search(/-/);
      let b = i + 1;
      while (b < lines.length && !(lines[b].trim() && lines[b].search(/\S/) <= ind)) b++;
      const step = lines.slice(a, b).join("\n");
      const name = (/name:\s*(.*)/.exec(step) ?? [])[1] ?? `line ${i + 1}`;
      steps++;
      if (!/CLAUDE_CODE_DISABLE_BACKGROUND_TASKS:\s*"?1"?/.test(step)) bad.push(`${f} "${name}": env CLAUDE_CODE_DISABLE_BACKGROUND_TASKS: "1" missing`);
      if (!/--disallowedTools\s+\S*\bMonitor\b/.test(step)) bad.push(`${f} "${name}": claude_args lacks --disallowedTools Monitor`);
    });
  }
  assert.ok(steps >= 6, `found only ${steps} Claude steps`);
  assert.deepEqual(bad, []);
});

// 9 Dec 2026: the Reels job's commit step ran `git add ci/meta/posted.json ci/meta/mode.json ... 2>/dev/null || true`.
// mode.json does not exist until the safety brake first trips, and git refuses the WHOLE command when one pathspec
// is missing; `|| true` hid it. So posted.json (posts, 48 h insights, the brake's data) was never committed after
// 22 Nov. Rule: a commit step that may meet a missing file adds each file only if it exists (or uses a directory).
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const dir = path.resolve(import.meta.dirname, "..", "..", ".github", "workflows");

test("2026-12-09 no workflow runs a multi-file `git add ... || true` that silently adds nothing", () => {
  const bad = [];
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".yml"))) {
    readFileSync(path.join(dir, f), "utf8").split(/\r?\n/).forEach((line, i) => {
      const m = /^\s*git add ([^|&;]+?)\s*(2>\/dev\/null)?\s*\|\|\s*true/.exec(line);
      if (!m) return;
      const files = m[1].trim().split(/\s+/).filter((p) => !p.startsWith("-") && !p.endsWith("/"));
      if (files.length > 1) bad.push(`${f}:${i + 1}: ${line.trim()}`);
    });
  }
  assert.deepEqual(bad, []);
});

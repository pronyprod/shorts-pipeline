// 2026-12-27 run 52078754299: the weekly review edited shared/CF_CAST_BANK.md and shared/HANDOFF.md because
// ci/WEEKLY_REVIEW.md told it to; the workflow's "Only the allowed files changed?" step refused and the run went red.
// Unattended runs never edit HANDOFF.md (root CLAUDE.md), so the instructions may only name files the workflow allows.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const root = path.resolve(import.meta.dirname, "..", "..");

test("2026-12-27 weekly review instructions never tell it to write files the workflow refuses", () => {
  const doc = readFileSync(path.join(root, "ci", "WEEKLY_REVIEW.md"), "utf8");
  const bad = doc.split("\n").filter((l) =>
    /(note|add|open|log)[^.]*\b(in|to)\s+shared\/(HANDOFF|CF_CAST_BANK)\.md/i.test(l) ||
    /and note it in shared\/CF_CAST_BANK\.md and shared\/HANDOFF\.md/.test(l));
  assert.deepEqual(bad, []);
});

// P-1208-b item 1 (8 Dec 2026): Claude usage per workflow run, read from the run logs (the claude-code-action result
// block: cost in API-equivalent dollars, turns, duration). Pure parsing and the weekly table.
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseClaudeUsage, usageTable } from "../claude-usage.mjs";

const LOG = [
  "2026-12-08T08:10:00.0000000Z   CHANNEL: fakta",
  "2026-12-08T08:10:00.0000000Z   KIND: stock",
  "2026-12-08T08:10:00.0000000Z   ROUND: 2",
  "2026-12-08T08:10:01.0000000Z ***",
  '2026-12-08T08:10:01.0000000Z   "type": "system",',
  '2026-12-08T08:10:01.0000000Z   "model": "claude-sonnet-5-5"',
  "2026-12-08T08:10:01.0000000Z ***",
  "2026-12-08T08:25:00.0000000Z ***",
  '2026-12-08T08:25:00.0000000Z   "type": "result",',
  '2026-12-08T08:25:00.0000000Z   "subtype": "success",',
  '2026-12-08T08:25:00.0000000Z   "duration_ms": 876182,',
  '2026-12-08T08:25:00.0000000Z   "num_turns": 60,',
  '2026-12-08T08:25:00.0000000Z   "total_cost_usd": 1.6387707000000002,',
  "2026-12-08T08:25:00.0000000Z ***",
  "2026-12-08T08:30:00.0000000Z ### Mandatory checks, verified by the workflow (Fakta Unik Ep033)",
].join("\n");

test("2026-12-08 P-1208-b: the Claude result block of a run log is read (cost, turns, minutes, model, channel, kind)", () => {
  const u = parseClaudeUsage(LOG);
  assert.equal(u.length, 1);
  assert.deepEqual(u[0], { model: "claude-sonnet-5-5", subtype: "success", cost: 1.6388, turns: 60, minutes: 14.6, channel: "fakta", kind: "stock", episode: "Ep033" });
});
test("2026-12-08 P-1208-b: a log without Claude gives nothing; two Claude calls in one job give two rows", () => {
  assert.deepEqual(parseClaudeUsage("2026-12-08T08:10:00Z hello\n"), []);
  const two = LOG + "\n" + LOG.split("\n").slice(7).join("\n");
  assert.equal(parseClaudeUsage(two).length, 2);
});
test("2026-12-08 P-1208-b: the weekly table sums per workflow kind and gives the cost per episode", () => {
  const rows = [
    { workflow: "Daily episode", channel: "fakta", kind: "daily", cost: 2, turns: 80, minutes: 20, run: 1, episode: "" },
    { workflow: "Daily episode", channel: "fakta", kind: "resume", cost: 1, turns: 40, minutes: 10, run: 3, episode: "Ep032" },
    { workflow: "Daily episode", channel: "fakta", kind: "stock", cost: 1, turns: 40, minutes: 10, run: 1, episode: "Ep033" },
    { workflow: "Reels captions", channel: "", kind: "", cost: 0.5, turns: 10, minutes: 2, run: 2 },
  ];
  const t = usageTable(rows);
  assert.match(t, /\| Daily episode fakta daily \| 1 \| 2\.00 \| 80 \| 20 \|/);
  assert.match(t, /\| Reels captions \| 1 \| 0\.50 \|/);
  assert.match(t, /\*\*total\*\* \| 4 \| 4\.50/);
  // a stopped round (no episode) counts in the cost, not as an episode: (2 + 1 + 1) / 2 episodes
  assert.match(t, /per Fakta episode: 2\.00 \(2 episodes checked, 3 rounds/);
});

test("2026-12-08 P-1208-b: a session's cost is shared out over its activities by token weight", async () => {
  const { turnBreakdown, activityOf } = await import("../claude-turns.mjs");
  assert.equal(activityOf({ name: "Bash", input: { command: "cd fakta-video && node scripts/make-voice.mts --ep=ep033 --own --tts" } }), "voice: make-voice / clean");
  assert.equal(activityOf({ name: "Bash", input: { command: "ffprobe -v error -show_entries format=duration x.mp4" } }), "finalize / loudness / ffprobe");
  assert.equal(activityOf({ name: "Read", input: {} }), "Read");
  const msgs = [
    { type: "assistant", message: { id: "a", usage: { input_tokens: 100, output_tokens: 0 }, content: [{ type: "tool_use", name: "Read", input: {} }] } },
    // a streamed second part of call "a": its tool counts, its usage does not
    { type: "assistant", message: { id: "a", usage: { input_tokens: 100, output_tokens: 0 }, content: [{ type: "tool_use", name: "Read", input: {} }] } },
    { type: "assistant", message: { id: "b", usage: { input_tokens: 300, output_tokens: 0 }, content: [{ type: "tool_use", name: "Bash", input: { command: "git status" } }] } },
    { type: "result", total_cost_usd: 2 },
  ];
  const rows = turnBreakdown(msgs);
  assert.deepEqual(rows.map((r) => [r.activity, r.calls, r.cost]), [["git", 1, 1.5], ["Read", 2, 0.5]]);
});

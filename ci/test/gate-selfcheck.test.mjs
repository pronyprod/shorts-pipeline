// 2026-12-11 Ep036 rescue (run 48696519364): every check passed, but the video was parked because cloud Claude left a
// 4.1 s gap (0.4-4.5 s) without a scored key frame. ci/gate-check.mjs lets Claude run the gate's own scoring rules on
// its result.json BEFORE it finishes (CLOUD_RULES), so a missing frame is scored instead of parking a good video.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

const CLI = path.join(import.meta.dirname, "..", "gate-check.mjs");
const frame = (t, kind = "every3s") => ({ t, kind, scores: { prop: 4, background: 4, layout: 5, polish: 4, words: 5 } });
const kinds = (ts) => ts.map((t, i) => frame(t, i === 0 ? "hook" : t === 25.5 ? "reveal" : i === ts.length - 1 ? "ending" : "every3s"));
const run = (frames, seconds = 44.47) => {
  const dir = mkdtempSync(path.join(tmpdir(), "gate-self-"));
  const f = path.join(dir, "result.json");
  writeFileSync(f, JSON.stringify({ episode: "Ep036", checks: { gate: { pass: true, rebuilds: 0, frames } } }));
  return spawnSync(process.execPath, [CLI, f, "--seconds", String(seconds)], { encoding: "utf8" });
};

test("2026-12-11 Ep036 rescue: the self-check names the 0.4-4.5 s gap before the workflow parks the video", () => {
  const frames = [0.4, 4.5, 7.5, 10.5, 13.5, 16.5, 19.5, 22.5, 25.5, 28.5, 31.5, 34.5, 37.5, 40.5, 43.5];
  const r = run(kinds(frames));
  assert.equal(r.status, 1);
  assert.match(r.stdout, /4\.1 s gap without a scored frame \(0\.4-4\.5 s/);
});

test("2026-12-11 Ep036 rescue: frames every ~3 s pass the self-check", () => {
  const frames = [0.4, 2.5, 4.5, 7.5, 10.5, 13.5, 16.5, 19.5, 22.5, 25.5, 28.5, 31.5, 34.5, 37.5, 40.5, 43.5];
  const r = run(kinds(frames));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /gate-check ok/);
});

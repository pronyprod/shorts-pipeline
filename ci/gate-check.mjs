// Self-check of the quality gate's SCORED part, for cloud Claude before it writes its final result (owner 11 Dec 2026,
// after the Ep036 rescue was parked only for a 4.1 s gap without a scored frame; test gate-selfcheck). It runs the same
// rules as ci/verify.mjs (ci/rules.mjs gateProblems) on checks.gate: every item scored, all >= 4, a frame at least every
// ~3 s (no gap over 3.6 s), hook/ending covered. The workflow still measures its own frames afterwards.
//   node ci/gate-check.mjs ci-out/result.json --seconds 44.47      (or --video renders/EpNNN.mp4 for the length)
// exit 0 = ok, 1 = problems (printed: score the missing frames; a gap needs no rebuild, only a scored frame).
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { gateProblems } from "./rules.mjs";

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
const file = args[0] ?? "ci-out/result.json";
let seconds = Number(opt("seconds"));
if (!(seconds > 0) && opt("video")) seconds = Number(spawnSync(process.env.FFPROBE_BIN || "ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", opt("video")], { encoding: "utf8" }).stdout);
if (!(seconds > 0)) { console.error("gate-check: give --seconds N or --video file.mp4"); process.exit(2); }
const result = JSON.parse(readFileSync(file, "utf8"));
const p = gateProblems(result.checks?.gate, seconds, []);
if (p.length) {
  console.log(`gate-check FAILED (${p.length}):\n  ${p.join("\n  ")}`);
  process.exit(1);
}
console.log(`gate-check ok: ${result.checks.gate.frames.length} scored frames over ${seconds.toFixed(1)} s`);

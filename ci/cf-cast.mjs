// Country Flux cast beat (owner 8 Dec 2026: "Yes, go live"): does this live episode get the cast beat + "our take"?
//   node ci/cf-cast.mjs [--state <.episode_state.json>]    prints "cast" or "plain" (+ why on stderr)
// The episode number: the unfinished episode in the state file, else the highest
// countryballs-video/src/countryballs/episodes/epNNN.ts + 1 (the next episode). Rule: ci/rules.mjs cfCast (tested).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { cfCast } from "./rules.mjs";

const arg = (f) => { const i = process.argv.indexOf(f); return i < 0 ? "" : process.argv[i + 1] ?? ""; };
const root = path.join(import.meta.dirname, "..");
let n = 0;
let why = "next episode";
if (arg("--state") && existsSync(arg("--state"))) {
  n = Number((String(JSON.parse(readFileSync(arg("--state"), "utf8")).episode ?? "").match(/^Ep(\d{3})$/) ?? [])[1]) || 0;
  if (n) why = "unfinished episode";
}
if (!n) n = Math.max(0, ...readdirSync(path.join(root, "countryballs-video", "src", "countryballs", "episodes")).map((f) => Number((f.match(/^ep(\d{3})\.ts$/i) ?? [])[1])).filter(Boolean)) + 1;
const bank = path.join(root, "shared", "CF_CAST_BANK.md");
const out = cfCast(n, existsSync(bank) ? readFileSync(bank, "utf8") : "") ? "cast" : "plain";
console.error(`cf-cast: Ep${String(n).padStart(3, "0")} (${why}) -> ${out}`);
console.log(out);

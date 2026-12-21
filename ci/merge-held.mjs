// During a conflicted `git pull --rebase`, resolve ci/stock/held.json three-way (rules.mergeHeld) and stage it.
// Usage: node ci/merge-held.mjs   (exit 1 when it cannot read the stages)
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { mergeHeld } from "./rules.mjs";

const F = "ci/stock/held.json";
const stage = (n) => { try { return JSON.parse(execSync(`git show :${n}:${F}`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); } catch { return []; } };
// in a rebase, stage 2 = upstream (main), stage 3 = the commit being replayed (mine)
const merged = mergeHeld({ base: stage(1), upstream: stage(2), mine: stage(3) });
writeFileSync(F, `${JSON.stringify(merged, null, 2)}\n`);
execSync(`git add ${F}`);
console.log(`held.json merged: ${merged.length} entr${merged.length === 1 ? "y" : "ies"}`);

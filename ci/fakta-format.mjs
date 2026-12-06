// FaktaMantra format mix (planning prompt P-1206-g, approved by the owner 6 Dec 2026): with the repository variable
// FAKTA_SCENES=mix, 3 of every 4 live episodes use the scene format and 1 the OLD format (the control), so the views can
// decide. The old ones are the episodes whose number % 8 is 0 or 5: 25%, never two in a row, and their parity alternates
// (when Fakta goes 2/day, the old episode moves between the two time slots, keeping the posting-time test fair).
//   node ci/fakta-format.mjs [--redo EpNNN] [--state <.episode_state.json>]    prints "scenes" or "old" (+ why on stderr)
// The episode number: the redo's, else the unfinished episode in the state file, else the highest
// fakta-video/src/episodes/EpNNN.tsx + 1 (the next episode). Mix started with Ep031 (Ep030 Bogor redo = scenes).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const arg = (f) => { const i = process.argv.indexOf(f); return i < 0 ? "" : process.argv[i + 1] ?? ""; };
export const isControl = (n) => n % 8 === 0 || n % 8 === 5;

// only when this file is the program (ci/test imports isControl)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.join(import.meta.dirname, "..");
  let n = Number((arg("--redo").match(/^Ep(\d{3})$/) ?? [])[1]);
  let why = "redo";
  if (!n && arg("--state") && existsSync(arg("--state"))) {
    n = Number((String(JSON.parse(readFileSync(arg("--state"), "utf8")).episode ?? "").match(/^Ep(\d{3})$/) ?? [])[1]);
    why = "unfinished episode";
  }
  if (!n) {
    const nums = readdirSync(path.join(root, "fakta-video", "src", "episodes")).map((f) => Number((f.match(/^Ep(\d{3})\.tsx$/) ?? [])[1])).filter(Boolean);
    n = Math.max(0, ...nums) + 1;
    why = "next episode";
  }
  const format = isControl(n) ? "old" : "scenes";
  console.error(`fakta-format: Ep${String(n).padStart(3, "0")} (${why}) -> ${format}`);
  console.log(format);
}

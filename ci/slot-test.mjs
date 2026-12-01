// Posting-time test (owner, 1 Dec 2026): which publish slot gets more views per channel.
//   node ci/slot-test.mjs plan                 the slot of every day of the test, per channel
//   node ci/slot-test.mjs status [--out F]     per channel and slot: episodes, median views at ~48 h (exact, Uploads T),
//                                              median average % viewed (Tracking); --out writes it as Markdown
//   node ci/slot-test.mjs decide [--dry-run]   from 3 days after the test end: keep the best slot per channel (higher
//                                              median exact views; within 5% the higher average % viewed), write it as
//                                              "final" into ci/slot-test.json and log it. Needs >= 3 episodes per slot,
//                                              else the channel goes back to its usual time (logged).
// The health heartbeat runs `decide` (it does nothing before the date); the weekly review reads `status`.
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CHANNELS, sheetGet, slotFor, slotTest } from "./sheet.mjs";

const repo = path.resolve(import.meta.dirname, "..");
const FILE = path.join(repo, "ci", "slot-test.json");
const cmd = process.argv[2];
const arg = (n) => {
  const i = process.argv.indexOf(`--${n}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const DRY = process.argv.includes("--dry-run");
const addDays = (s, n) => new Date(Date.parse(`${s}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const median = (a) => {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  return s.length % 2 ? s[(s.length - 1) / 2] : Math.round(((s[s.length / 2 - 1] + s[s.length / 2]) / 2) * 10) / 10;
};
const num = (v) => {
  const n = Number(String(v ?? "").replace(/[,%\s]/g, ""));
  return String(v ?? "").trim() === "" || Number.isNaN(n) ? null : n;
};
const cfg = slotTest();
if (!cfg) {
  console.log("slot-test: no ci/slot-test.json: no test");
  process.exit(0);
}

const results = async () => {
  const up = await sheetGet("Uploads!A1:T");
  const tr = await sheetGet("Tracking!A1:J");
  const pct = new Map(tr.slice(1).filter((r) => r[3] === "YouTube").map((r) => [`${r[1]}|${r[2]}`, num(r[6])]));
  const out = {};
  for (const [k, c] of Object.entries(CHANNELS)) {
    const t = cfg.channels[k];
    if (!t) continue;
    const rows = up.slice(1).filter((r) => r[0] === c.sheetName && !/^(removed|held)/i.test(r[9] ?? "") && String(r[10] ?? "") >= cfg.start && String(r[10] ?? "") <= cfg.end);
    out[k] = Object.fromEntries(t.slots.map((s) => {
      const mine = rows.filter((r) => (r[18] || c.time) === s);
      const views = mine.map((r) => num(String(r[19] ?? "").split("@")[0])).filter((v) => v !== null);
      const pcts = mine.map((r) => pct.get(`${r[0]}|${r[1]}`)).filter((v) => v !== null && v !== undefined);
      return [s, { episodes: mine.map((r) => r[1]), n: views.length, medianViews: median(views), medianAvgPct: median(pcts) }];
    }));
  }
  return out;
};
const table = (res) => {
  const lines = [`## Posting-time test ${cfg.start} to ${cfg.end} (views at ~48 h after the real publish time; avg % viewed from Tracking)`, "", "| Channel | Slot (WIB) | Episodes with numbers | Median views ~48 h | Median avg % viewed | Final |", "|---|---|---|---|---|---|"];
  for (const [k, slots] of Object.entries(res))
    for (const [s, v] of Object.entries(slots)) lines.push(`| ${CHANNELS[k].sheetName} | ${s} | ${v.n} of ${v.episodes.length} | ${v.medianViews ?? "-"} | ${v.medianAvgPct ?? "-"} | ${cfg.channels[k].final ?? "open"} |`);
  return lines.join("\n");
};

if (cmd === "plan") {
  for (const k of Object.keys(cfg.channels)) {
    const days = [];
    for (let d = cfg.start; d <= cfg.end; d = addDays(d, 1)) days.push(`${d.slice(5)} ${new Date(`${d}T00:00:00Z`).toUTCString().slice(0, 3)} ${slotFor(k, d, { ...cfg, channels: { [k]: { ...cfg.channels[k], final: undefined } } })}`);
    console.log(`${k}:\n  ${days.join("\n  ")}`);
  }
} else if (cmd === "status") {
  const t = table(await results());
  console.log(t);
  if (arg("out")) writeFileSync(arg("out"), `${t}\n`);
} else if (cmd === "decide") {
  if (today < addDays(cfg.end, 3)) {
    console.log(`slot-test: running until ${cfg.end}; decided from ${addDays(cfg.end, 3)}`);
    process.exit(0);
  }
  const res = await results();
  const notes = [];
  let changed = false;
  for (const [k, slots] of Object.entries(res)) {
    if (cfg.channels[k].final) continue;
    const [a, b] = Object.entries(slots);
    let pick;
    let why;
    if (a[1].n < 3 || b[1].n < 3) {
      pick = CHANNELS[k].time;
      why = `not enough data (${a[0]}: ${a[1].n}, ${b[0]}: ${b[1].n} episodes with ~48 h views): back to the usual ${pick}`;
    } else {
      const [hi, lo] = a[1].medianViews >= b[1].medianViews ? [a, b] : [b, a];
      const close = hi[1].medianViews <= lo[1].medianViews * 1.05;
      pick = close && (lo[1].medianAvgPct ?? 0) > (hi[1].medianAvgPct ?? 0) ? lo[0] : hi[0];
      why = `${a[0]}: median ${a[1].medianViews} views, ${a[1].medianAvgPct ?? "-"}% viewed (${a[1].n}); ${b[0]}: median ${b[1].medianViews} views, ${b[1].medianAvgPct ?? "-"}% viewed (${b[1].n})${close ? "; within 5%, decided by average % viewed" : ""}`;
    }
    cfg.channels[k].final = pick;
    cfg.channels[k].decided = today;
    notes.push(`${CHANNELS[k].sheetName} keeps ${pick} WIB (${why})`);
    changed = true;
  }
  if (!changed) {
    console.log("slot-test: every channel already has its final slot");
    process.exit(0);
  }
  console.log(notes.join("\n"));
  if (!DRY) {
    writeFileSync(FILE, `${JSON.stringify(cfg, null, 2)}\n`);
    appendFileSync(path.join(repo, "shared", "PROJECT_LOG.md"), `- **POSTING TIME decided (${today}, posting-time test ${cfg.start} to ${cfg.end}):** ${notes.join("; ")}. Written as "final" in ci/slot-test.json; every new episode uses it. Undo: remove "final" (the test pattern resumes) or delete the file (usual times).\n`);
  }
} else {
  console.error("usage: node ci/slot-test.mjs plan | status [--out F] | decide [--dry-run]");
  process.exit(1);
}

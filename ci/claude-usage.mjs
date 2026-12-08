// P-1208-b item 1 (planning chat, owner 8 Dec 2026): how much of the Claude budget each workflow run uses.
// Read from the run logs, so nothing in the workflows changes: claude-code-action prints a result block at the end of
// every Claude call ("total_cost_usd" = the API-equivalent cost of the call, "num_turns", "duration_ms"). On the Claude
// subscription nothing is billed per call, but the cost is the best single measure of how much of the usage limit a
// call takes (tokens in and out, weighted by model).
//   node ci/claude-usage.mjs [--days 7] [--since ISO] [--md file] [--json file]
// Needs GH_TOKEN with actions:read (the weekly review and the laptop doctor credentials have it).
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const strip = (l) => l.replace(/^\d{4}-\d\d-\d\dT[\d:.]+Z ?/, "");
const num = (l, k) => {
  const m = l.match(new RegExp(`"${k}":\\s*([\\d.]+)`));
  return m ? Number(m[1]) : null;
};

// Every Claude call in one job log: { model, subtype, cost, turns, minutes, channel, kind }
export const parseClaudeUsage = (log) => {
  const lines = String(log).split(/\r?\n/).map(strip);
  const env = (k) => (lines.map((l) => l.match(new RegExp(`^\\s+${k}:\\s*(\\S*)\\s*$`))).find((m) => m) ?? [])[1] ?? "";
  const channel = env("CHANNEL");
  const kind = env("KIND");
  // the episode this job checked (the workflow's verify summary); none when the round stopped before it
  const episode = (lines.map((l) => l.match(/verified by the workflow \(.*?(Ep\d{3})\)/)).find((m) => m) ?? [])[1] ?? "";
  const out = [];
  let model = "";
  for (let i = 0; i < lines.length; i++) {
    const mm = lines[i].match(/^\s*"model":\s*"([^"]+)"/);
    if (mm) model = mm[1];
    if (!/^\s*"type":\s*"result",?\s*$/.test(lines[i])) continue;
    const r = { model, subtype: "", cost: 0, turns: 0, minutes: 0, channel, kind, episode };
    for (let j = i + 1; j < Math.min(lines.length, i + 40); j++) {
      const l = lines[j];
      if (/^(\*\*\*|\{|\})\s*$/.test(l)) break;
      const st = l.match(/^\s*"subtype":\s*"([^"]+)"/);
      if (st) r.subtype = st[1];
      if (num(l, "total_cost_usd") !== null) r.cost = Math.round(num(l, "total_cost_usd") * 10000) / 10000;
      if (num(l, "num_turns") !== null) r.turns = num(l, "num_turns");
      if (num(l, "duration_ms") !== null) r.minutes = Math.round(num(l, "duration_ms") / 6000) / 10;
    }
    out.push(r);
  }
  return out;
};

const f2 = (x) => x.toFixed(2);
// Markdown table: one row per workflow (episode runs per channel and kind), totals, cost per episode per channel
export const usageTable = (rows, { days = 7, noClaude = [] } = {}) => {
  const key = (r) => [r.workflow, r.workflow === "Daily episode" ? r.channel : "", r.workflow === "Daily episode" ? r.kind : ""].filter(Boolean).join(" ");
  const groups = new Map();
  for (const r of rows) {
    const g = groups.get(key(r)) ?? { calls: 0, cost: 0, turns: 0, minutes: 0 };
    g.calls++;
    g.cost += r.cost;
    g.turns += r.turns;
    g.minutes += r.minutes;
    groups.set(key(r), g);
  }
  const out = [
    `Claude usage, last ${days} days (cost = API-equivalent US$ of each Claude call: a measure of the usage limit, nothing is billed)`,
    "",
    "| workflow | Claude calls | cost | turns | minutes |",
    "|---|---|---|---|---|",
  ];
  for (const [k, g] of [...groups].sort((a, b) => b[1].cost - a[1].cost)) out.push(`| ${k} | ${g.calls} | ${f2(g.cost)} | ${g.turns} | ${Math.round(g.minutes)} |`);
  const tot = [...groups.values()].reduce((a, g) => ({ calls: a.calls + g.calls, cost: a.cost + g.cost }), { calls: 0, cost: 0 });
  out.push(`| **total** | ${tot.calls} | ${f2(tot.cost)} | | |`);
  out.push("");
  const names = { fakta: "Fakta", countryballs: "Country Flux", whatif: "PomProds" };
  for (const ch of Object.keys(names)) {
    const ep = rows.filter((r) => r.workflow === "Daily episode" && r.channel === ch);
    // all of the channel's episode-run cost (stopped rounds and resumes included) over the episodes that reached the
    // workflow's own checks
    const made = new Set(ep.map((r) => r.episode).filter(Boolean)).size;
    if (ep.length) out.push(`- per ${names[ch]} episode: ${made ? f2(ep.reduce((a, r) => a + r.cost, 0) / made) : "n/a"} (${made} episodes checked, ${ep.length} rounds with Claude)`);
  }
  if (noClaude.length) out.push(`- no Claude at all (plain code): ${noClaude.join(", ")}`);
  return out.join("\n");
};

// ---------------------------------------------------------------- CLI
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const arg = (k, d) => {
    const i = process.argv.indexOf(`--${k}`);
    return i > 0 ? process.argv[i + 1] : d;
  };
  const days = Number(arg("days", 7));
  const since = arg("since", new Date(Date.now() - days * 86400000).toISOString());
  const repo = process.env.GITHUB_REPOSITORY || "pronyprod/shorts-pipeline";
  const headers = { authorization: `Bearer ${process.env.GH_TOKEN}`, accept: "application/vnd.github+json" };
  const api = async (url) => {
    const r = await fetch(`https://api.github.com/repos/${repo}${url}`, { headers });
    if (!r.ok) throw new Error(`GitHub GET ${url}: HTTP ${r.status}`);
    return r.json();
  };
  const wfDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".github", "workflows");
  const files = readdirSync(wfDir).filter((f) => f.endsWith(".yml"));
  const usesClaude = (f) => readFileSync(path.join(wfDir, f), "utf8").includes("claude-code-action");
  const nameOf = (f) => (readFileSync(path.join(wfDir, f), "utf8").match(/^name:\s*(.+)$/m) ?? [])[1]?.trim() ?? f;
  const claudeFiles = files.filter(usesClaude);
  const noClaude = files.filter((f) => !usesClaude(f)).map(nameOf);
  const rows = [];
  for (const f of claudeFiles) {
    const runs = [];
    for (let page = 1; page < 10; page++) {
      const r = await api(`/actions/workflows/${f}/runs?per_page=100&page=${page}&created=>=${since.slice(0, 19)}Z`);
      runs.push(...r.workflow_runs.filter((x) => x.status === "completed"));
      if (r.workflow_runs.length < 100) break;
    }
    for (const run of runs) {
      const jobs = (await api(`/actions/runs/${run.id}/jobs?per_page=50`)).jobs.filter((j) => j.conclusion && j.conclusion !== "skipped");
      for (const j of jobs) {
        const r = await fetch(`https://api.github.com/repos/${repo}/actions/jobs/${j.id}/logs`, { headers });
        if (!r.ok) continue; // logs expire after 90 days
        for (const u of parseClaudeUsage(await r.text())) rows.push({ workflow: nameOf(f), run: run.id, job: j.name, created: run.created_at, ...u });
      }
    }
  }
  const md = usageTable(rows, { days, noClaude });
  console.log(md);
  if (arg("md")) writeFileSync(arg("md"), md + "\n");
  if (arg("json")) writeFileSync(arg("json"), JSON.stringify(rows, null, 1));
}

// P-1208-b item 1 (8 Dec 2026): WHERE a Claude session spends its budget, so the steps plain code can do are moved out
// of Claude on evidence, not guesses. Reads the claude-code-action execution file(s) after the Claude step and prints
// ONLY counts per activity (never commands, file contents or text: the repository is public), in the log and the run
// summary. Each model call's tokens are weighted like the API price (input 1, cache write 1.25, cache read 0.1,
// output 5) and the session's total_cost_usd is shared out in that proportion.
//   node ci/claude-turns.mjs <execution-file> [<execution-file> ...]
// Never fails the job.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Bash commands sorted into activities (first match wins). Names only, no arguments are ever printed.
const BASH = [
  ["voice: gemini-voice", /gemini-voice|voice-test-gemini/],
  ["voice: make-voice / clean", /make-voice|voice-clean|kokoro/],
  ["captions", /make-captions|whisper/],
  ["checks: story/scene/self-test", /story-check|scene-check|self-?test|check-voices|verify\.mjs/],
  ["render / stills", /remotion (render|still)|render:|npm run render|contact/],
  ["finalize / loudness / ffprobe", /finalize|loudnorm|ebur128|ffprobe|silencedetect|volumedetect/],
  ["ffmpeg frames / other ffmpeg", /ffmpeg/],
  ["git", /^\s*git\b|&& git\b/],
  ["npm install / build", /npm (ci|install)|npx tsc|npm run build/],
  ["read files (cat/ls/grep/sed/head)", /^\s*(cat|ls|grep|rg|sed|head|tail|wc|find|tree|jq)\b/],
  ["node one-liners / scripts", /^\s*(node|npx tsx|python)/],
];
export const activityOf = (tool) => {
  if (tool?.name !== "Bash") return tool?.name ?? "text / thinking";
  const cmd = String(tool.input?.command ?? "");
  return (BASH.find(([, re]) => re.test(cmd)) ?? ["other shell"])[0];
};
const units = (u = {}) =>
  (u.input_tokens ?? 0) + 1.25 * (u.cache_creation_input_tokens ?? 0) + 0.1 * (u.cache_read_input_tokens ?? 0) + 5 * (u.output_tokens ?? 0);

// messages = the execution file's array -> [{ activity, calls, share, cost }], biggest first
export const turnBreakdown = (messages) => {
  const msgs = Array.isArray(messages) ? messages : [];
  const total = msgs.filter((m) => m?.type === "result").reduce((a, m) => a + (m.total_cost_usd ?? 0), 0);
  const seen = new Set();
  const acc = new Map();
  let all = 0;
  for (const m of msgs) {
    if (m?.type !== "assistant" || !m.message) continue;
    const id = m.message.id ?? `${acc.size}-${all}`;
    const tools = (m.message.content ?? []).filter((c) => c?.type === "tool_use");
    // streamed parts of one model call share its id and usage: count the usage once, the tools of every part
    const u = seen.has(id) ? 0 : units(m.message.usage);
    seen.add(id);
    all += u;
    const acts = tools.length ? tools.map(activityOf) : ["text / thinking"];
    for (const a of acts) {
      const g = acc.get(a) ?? { calls: 0, units: 0 };
      if (tools.length) g.calls++;
      g.units += u / acts.length;
      acc.set(a, g);
    }
  }
  return [...acc]
    .map(([activity, g]) => ({ activity, calls: g.calls, share: all ? g.units / all : 0, cost: all ? (total * g.units) / all : 0 }))
    .sort((a, b) => b.share - a.share);
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    const msgs = process.argv.slice(2).filter((f) => f && existsSync(f)).flatMap((f) => {
      try {
        const raw = JSON.parse(readFileSync(f, "utf8"));
        return Array.isArray(raw) ? raw : [raw];
      } catch {
        return [];
      }
    });
    const rows = turnBreakdown(msgs);
    if (rows.length) {
      const lines = ["### Where Claude spent this run (P-1208-b)", "", "| activity | tool calls | share | cost |", "|---|---|---|---|"];
      for (const r of rows) lines.push(`| ${r.activity} | ${r.calls} | ${Math.round(r.share * 100)}% | ${r.cost.toFixed(2)} |`);
      const md = lines.join("\n");
      console.log(md.replace(/^### /, "").replace(/\|/g, " ").replace(/ +/g, " "));
      if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + "\n");
    } else console.log("claude-turns: no execution file");
  } catch (e) {
    console.log(`claude-turns: ${String(e.message).slice(0, 120)}`);
  }
}

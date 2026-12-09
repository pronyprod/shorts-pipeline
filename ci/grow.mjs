// Growth layer per episode (P-1209-b, owner 9 Dec 2026: subscribers). Deterministic; Claude only runs `plan`.
//
//   node ci/grow.mjs plan --channel countryballs|fakta [--episode EpNNN | --state <.episode_state.json>] [--kind K]
//        prints what this episode gets and writes ci-out/growth-plan.json:
//        { cta: { arm: none|cta|part2, say, show }, pair: 0|1|2, series: { name, n, tag } | null }
//        Series numbers are given once per episode (ci/stock/shorts-series.json) and reused on a resume.
//   node ci/grow.mjs check --channel X --episode EpNNN   problems (verify.mjs): does the episode match its plan?
//   node ci/grow.mjs decide [--write]                     weekly review: the CTA A/B decision per channel
//
// State: ci/stock/growth.json (switches, all "off" until a test passed), ci/stock/shorts-series.json (numbers).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CTA_LINES, SHORTS_SERIES, ctaArm, ctaDecision, pairPart, seriesTitle } from "./rules.mjs";

const repo = path.resolve(import.meta.dirname, "..");
const STATE = path.join(repo, "ci", "stock", "growth.json");
const SERIES = path.join(repo, "ci", "stock", "shorts-series.json");
const args = process.argv.slice(2);
const opt = (n) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const readJson = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : d);
const state = readJson(STATE, {});
const channel = opt("channel");
// --episode EpNNN, or --state <.episode_state.json>: the unfinished episode there, else the next one (highest episode
// file + 1), the same way ci/cf-cast.mjs finds it
const nextEpisode = () => {
  const st = opt("state");
  if (st && existsSync(st)) {
    const e = String(JSON.parse(readFileSync(st, "utf8")).episode ?? "");
    if (/^Ep\d{3}$/.test(e)) return e;
  }
  const dir = channel === "countryballs" ? path.join(repo, "countryballs-video", "src", "countryballs", "episodes") : path.join(repo, "fakta-video", "src", "episodes");
  const re = channel === "countryballs" ? /^ep(\d{3})\.ts$/i : /^ep(\d{3})-script\.ts$/i;
  const max = Math.max(0, ...(existsSync(dir) ? readdirSync(dir) : []).map((f) => Number((re.exec(f) ?? [])[1])).filter(Boolean));
  return `Ep${String(max + 1).padStart(3, "0")}`;
};
const episode = opt("episode") ?? (args[0] === "plan" ? nextEpisode() : undefined);
const n = Number(/^Ep(\d+)$/i.exec(episode ?? "")?.[1]);

export const planFor = ({ channel, n, kind, state, series }) => {
  const arm = ctaArm({ channel, n, mode: state.cta?.[channel] ?? "off", pairs: state.pairs?.[channel] ?? "off" });
  const lines = CTA_LINES[channel];
  const cta = arm === "none" || !lines ? { arm: "none" } : { arm, ...lines[arm === "part2" ? "part2" : "cta"] };
  const pair = state.pairs?.[channel] === "on" ? pairPart({ channel, n }) : 0;
  const name = state.seriesTitles?.[channel] === "on" ? SHORTS_SERIES[channel]?.[String(kind ?? "").toLowerCase()] : undefined;
  let s = null;
  if (name) {
    const list = series[channel]?.[name] ?? { next: 1, episodes: {} };
    const num = list.episodes[`Ep${String(n).padStart(3, "0")}`] ?? list.next;
    s = { name, n: num, tag: ` | ${name} #${num}` };
  }
  return { cta, pair, series: s };
};

const cmd = args[0];
if (cmd === "plan") {
  if (!CTA_LINES[channel] || !Number.isInteger(n)) throw new Error("usage: plan --channel countryballs|fakta --episode EpNNN [--kind K]");
  const series = readJson(SERIES, {});
  const plan = planFor({ channel, n, kind: opt("kind"), state, series });
  if (plan.series) {
    const ep = `Ep${String(n).padStart(3, "0")}`;
    const list = (series[channel] ??= {})[plan.series.name] ??= { next: 1, episodes: {} };
    if (!list.episodes[ep]) {
      list.episodes[ep] = plan.series.n;
      list.next = plan.series.n + 1;
      writeFileSync(SERIES, `${JSON.stringify(series, null, 2)}\n`);
    }
  }
  mkdirSync(path.join(repo, "ci-out"), { recursive: true });
  writeFileSync(path.join(repo, "ci-out", "growth-plan.json"), `${JSON.stringify({ channel, episode, ...plan }, null, 2)}\n`);
  // the episode's instructions: context.json "cta" (CLOUD_RULES.md "End CTA"); nothing when the arm is "none"
  const ctxFile = path.join(repo, "ci-out", "context.json");
  if (plan.cta.arm !== "none" && existsSync(ctxFile)) {
    const ctx = JSON.parse(readFileSync(ctxFile, "utf8"));
    ctx.cta = { episode, ...plan.cta };
    writeFileSync(ctxFile, `${JSON.stringify(ctx, null, 2)}\n`);
  }
  console.error(`grow: ${episode} -> CTA ${plan.cta.arm}${plan.pair ? `, pair part ${plan.pair}` : ""}${plan.series ? `, series ${plan.series.name} #${plan.series.n}` : ""}`);
  console.log(JSON.stringify(plan, null, 2));
} else if (cmd === "check") {
  // the episode's own files must match the plan (ci-out/growth-plan.json); returns problems on stdout, one per line
  const planFile = path.join(repo, "ci-out", "growth-plan.json");
  if (!existsSync(planFile)) process.exit(0); // no plan = the growth layer is off for this run
  const plan = JSON.parse(readFileSync(planFile, "utf8"));
  if (plan.episode !== episode) process.exit(0);
  const ep = episode.toLowerCase();
  const p = [];
  const file = (f) => (existsSync(f) ? readFileSync(f, "utf8") : "");
  if (channel === "countryballs") {
    const data = file(path.join(repo, "countryballs-video", "src", "countryballs", "episodes", `${ep}.ts`));
    const has = /\bcta\s*:\s*\{/.test(data);
    if (plan.cta.arm !== "none" && !has) p.push(`growth: the plan gives ${episode} the end CTA (${plan.cta.arm}) but its data has no \`cta\``);
    if (plan.cta.arm === "none" && has) p.push(`growth: ${episode} has a \`cta\` but its plan says none (it is in the comparison group)`);
    if (has && plan.cta.say && !data.includes(plan.cta.say)) p.push(`growth: ${episode}'s cta line is not the plan's "${plan.cta.say}"`);
  } else if (channel === "fakta") {
    const script = file(path.join(repo, "fakta-video", "src", "episodes", `${ep}-script.ts`));
    const tsx = file(path.join(repo, "fakta-video", "src", "episodes", `${episode.replace(/^ep/i, "Ep")}.tsx`));
    const has = /id:\s*"follow"/.test(script);
    if (plan.cta.arm !== "none" && (!has || !/<FollowCta\b/.test(tsx))) p.push(`growth: the plan gives ${episode} the end CTA (${plan.cta.arm}) but the script has no "follow" segment or the episode no <FollowCta>`);
    if (plan.cta.arm === "none" && has) p.push(`growth: ${episode} has a "follow" segment but its plan says none`);
    if (has && plan.cta.say && !script.includes(plan.cta.say)) p.push(`growth: ${episode}'s follow line is not the plan's "${plan.cta.say}"`);
  }
  console.log(p.join("\n"));
} else if (cmd === "decide") {
  // input: ci-out/review/episodes.json (ci/review-data.mjs adds `cta`: true/false/null from the episode files)
  const records = readJson(path.join(repo, "ci-out", "review", "episodes.json"), []);
  const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const out = {};
  for (const ch of ["countryballs", "fakta"]) {
    if (state.cta?.[ch] !== "ab" || !state.ctaSince?.[ch]) {
      out[ch] = { decided: false, why: `CTA test not running (${state.cta?.[ch] ?? "off"})` };
      continue;
    }
    const name = ch === "countryballs" ? "Countryballs" : "Fakta Unik";
    out[ch] = ctaDecision({ records: records.filter((r) => r.channel === name && r.cta !== null && r.cta !== undefined && !r.pair1), since: state.ctaSince[ch], today });
    if (out[ch].decided && args.includes("--write")) {
      state.cta[ch] = out[ch].winner;
      (state.ctaDecided ??= {})[ch] = { date: today, ...out[ch] };
    }
  }
  if (args.includes("--write")) writeFileSync(STATE, `${JSON.stringify(state, null, 2)}\n`);
  console.log(JSON.stringify(out, null, 2));
} else if (cmd) {
  throw new Error(`unknown command ${cmd}`);
}
export { seriesTitle };

// Story / voice / text / visual-beat check for scene-library episodes (owner, 4 Dec 2026, after test Ep029 was not
// approved). Run after the voice, captions and EpNNN.tsx exist:
//   node scripts/story-check.mjs Ep029        exit 0 = ok ("story-check ok"), 1 = a rule is broken (reasons printed)
// What it checks:
//   1. STORY: every line of SEGMENTS has a `part`: hook -> context -> story -> twist -> today -> question, in that
//      order, all six present; the hook line starts the video. One sentence per line (a short interjection like
//      "Hah??" doesn't count).
//   2. VOICE PACING (from epNNN-timing.json + captions): each sentence 1.6-3.0 words per second (lines of 4+ words);
//      pauses between sentences 0.25-0.9 s, and 0.6-1.3 s before a line marked `reveal: true`; no silence over 0.75 s
//      inside a sentence (dragging).
//   3. ON-SCREEN TEXT: never the same words twice at once (a label/headline/pill/pin/bubble and the caption showing
//      the same words at the same time: hide the caption page with hideCaptions() or drop the label). Numbers:
//      years without separators (2004, not 2.004), Indonesian thousands dots for big numbers (5.240, 785.750),
//      units spelled out (19 meter, not 19 m; km/kg/cm are fine).
//   4. VISUAL BEATS: a new visual idea at least every 3 s (scene starts, text/icon pop-ins, pins, wipes, counters,
//      mood changes, lightning, calendar flips, the route tip passing stops...), from the first frame to the end.
// The episode file must export `Scenes`, `Overlays` (plain components without hooks: they are called here to read
// their props) and `PLAN` (the caption plan the episode renders, after hideCaptions).
import { build } from "esbuild";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ctaLineProblems, faktaContrastOnScreen, faktaContrastProblems, faktaEnergyProblems, faktaLayoutProblems, faktaOpeningProblems, faktaOpeningTiming, faktaTebakComputable, faktaShapeProblems, faktaVoiceProblems, faktaWowProblems, faktaWowRepeats, faktaYearProblems } from "../../ci/rules.mjs";

const ep = process.argv[2];
if (!/^Ep\d{3}$/.test(ep ?? "")) {
  console.error("usage: node scripts/story-check.mjs EpNNN");
  process.exit(2);
}
const root = path.resolve(import.meta.dirname, "..");
const lower = ep.toLowerCase();
const file = path.join(root, "src", "episodes", `${ep}.tsx`);
const scriptFile = path.join(root, "src", "episodes", `${lower}-script.ts`);
const timingFile = path.join(root, "src", "episodes", `${lower}-timing.json`);
const captionsFile = path.join(root, "src", "episodes", `${lower}-captions.json`);
const problems = [];
const bad = (area, msg) => problems.push(`[${area}] ${msg}`);
const r2 = (x) => Math.round(x * 100) / 100;

// ---------------------------------------------------------------- 1. story structure + one sentence per line
// (also the script-only check: `story-check.mjs EpNNN --script`, run by gemini-voice.mts BEFORE the first Gemini
// request, so a script that would fail is fixed without spending the daily quota; owner 4 Dec 2026, "no more errors")
const PARTS = ["hook", "context", "story", "twist", "today", "question"];
// P-1209-b: an optional last "cta" line (the end follow line, only when ci/grow.mjs plan gives the episode the CTA)
const PARTS_ALL = [...PARTS, "cta"];
const MAX_WORDS = 18; // one calm breath at 2.75 words/s is about 6.5 s
const SHORT_IDS = /^(tebak|question)$/; // CLAUDE.md: the Tebak and question lines have at most 7 words
const checkScript = (segs, words = false) => {
  let last = -1;
  segs.forEach((s, i) => {
    const k = PARTS_ALL.indexOf(s.part);
    if (k < 0) bad("story", `line ${i + 1} (${s.id}) has no valid part (one of ${PARTS_ALL.join(", ")})`);
    else if (k < last) bad("story", `line ${i + 1} (${s.id}) is "${s.part}" after a "${PARTS_ALL[last]}" line: keep the order ${PARTS.join(" -> ")}`);
    last = Math.max(last, k);
    const sentences = s.say.split(/(?<=[.!?])\s+/).filter((x) => x.trim().split(/\s+/).length >= 3);
    if (sentences.length > 1) bad("voice", `line ${i + 1} (${s.id}) has ${sentences.length} sentences: one sentence per line ("${s.say}")`);
    for (const p of faktaVoiceProblems(`say: ${JSON.stringify(s.say)}`)) bad("voice", `line ${i + 1} (${s.id}) ${p}`); // owner rule F9, 7 Dec 2026
    const w = s.say.trim().split(/\s+/).length;
    if (!words) return;
    if ((SHORT_IDS.test(s.id) || s.part === "question") && w > 7) bad("voice", `line ${i + 1} (${s.id}) has ${w} words: the Tebak and question lines have at most 7 (they are read too fast otherwise)`);
    else if (w > MAX_WORDS) bad("voice", `line ${i + 1} (${s.id}) has ${w} words: at most ${MAX_WORDS} per line, or it is read too fast`);
  });
  for (const p of PARTS) if (!segs.some((s) => s.part === p)) bad("story", `no "${p}" line`);
  for (const p of ctaLineProblems(segs)) bad("story", p);
  if (segs[0] && segs[0].part !== "hook") bad("story", "the first line must be the hook");
};
// P-1208-a B3-B5 (owner via the planning chat, 8 Dec 2026, after Ep031 Poland vs Indonesia only restated the obvious
// and never answered its own "kok bisa?"): from Ep033 on the script file names its WOW facts and the hook's payoff,
// and this check (also before any Gemini request) refuses a script without them. The rules are in ci/rules.mjs.
const WOW_FROM = 33;
// owner F19 (8 Dec 2026, after Ep032 Danau Matano): every WOW fact framed with a known contrast, said and shown before
// it. From Ep034 (Ep033 was already built when the rule came)
const CONTRAST_FROM = 34;
// owner F20 (9 Dec 2026, Bogor redo v2: "kurang SERU"): every WOW line and the reveal get 2+ quick visual changes, a big
// moment and an SFX hit (the episode exports SFX_EXTRA). Checked from Ep035 (Ep034 may already be in progress).
const ENERGY_FROM = 35;
// quality gate (owner 9 Dec 2026, OWNER_RULES Q1-Q11): from Ep033 (its redo is the first video under the gate)
const GATE_FROM = 33;
// owner F17 (8 Dec 2026): every earlier FaktaMantra episode (episode notes, upload title/hook, script, bank row), so the
// WOW facts can be checked for being new to the channel
const earlierEpisodes = () => {
  const n = Number(ep.slice(2));
  const read = (f) => (existsSync(f) ? readFileSync(f, "utf8") : "");
  const bank = read(path.join(root, "..", "shared", "FAKTA_BANK.md")).split("\n");
  const out = [];
  for (let i = 1; i < n; i++) {
    const E = `Ep${String(i).padStart(3, "0")}`;
    const md = read(path.join(root, "episodes", `${E}.md`));
    const up = read(path.join(root, "uploads", `${E}.txt`));
    const sc = read(path.join(root, "src", "episodes", `${E.toLowerCase()}-script.ts`));
    // the bank's topic rows ("| V10 | ... (DONE: Ep018) |"), not the one-line episode log that names every episode
    const rows = bank.filter((l) => l.startsWith("|") && new RegExp(`DONE: ${E}\\b`).test(l)).join("\n");
    if (!md && !up && !sc) continue;
    const field = (name) => (up.match(new RegExp(`^${name}:\\s*(.*)$`, "m")) ?? [])[1] ?? "";
    out.push({ ep: E, headline: [md.split("\n")[0].replace(/^#\s*/, ""), field("Title"), field("Hook line"), rows].join(" "), text: [md, up, sc, rows].join("\n") });
  }
  return out;
};
const checkWow = (mod, segs) => {
  if (Number(ep.slice(2)) < WOW_FROM) return;
  for (const p of faktaWowProblems({ segments: segs, wow: mod.WOW, payoff: mod.PAYOFF, shape: mod.SHAPE })) bad("wow", p);
  for (const p of faktaWowRepeats({ segments: segs, wow: mod.WOW, earlier: earlierEpisodes() })) bad("wow", p);
  segs.forEach((s, i) => { for (const p of faktaYearProblems(s.say)) bad("voice", `line ${i + 1} (${s.id}) ${p}`); });
  if (Number(ep.slice(2)) >= CONTRAST_FROM) for (const p of faktaContrastProblems({ segments: segs, wow: mod.WOW })) bad("wow", p);
  if (Number(ep.slice(2)) >= GATE_FROM) {
    for (const p of faktaOpeningProblems(segs)) bad("gate", p);
    for (const p of faktaTebakComputable(segs)) bad("gate", p);
  }
};
if (process.argv.includes("--script")) {
  if (!existsSync(scriptFile)) { console.error(`story-check: ${scriptFile} not found`); process.exit(2); }
  const smod = await import(pathToFileURL(scriptFile).href);
  const segs = smod.SEGMENTS ?? [];
  checkScript(segs, true);
  checkWow(smod, segs);
  console.log(`story-check ${ep} --script: ${segs.length} lines (${segs.map((s) => `${s.part}:${s.say.trim().split(/\s+/).length}w`).join(" > ")})`);
  if (problems.length) { console.log(`story-check FAILED (${problems.length}):\n  ${problems.join("\n  ")}`); process.exit(1); }
  console.log("story-check ok (script)");
  process.exit(0);
}
for (const f of [file, scriptFile, timingFile, captionsFile]) if (!existsSync(f)) { console.error(`story-check: ${f} not found`); process.exit(2); }

// ---------------------------------------------------------------- load the episode (bundled, so TSX + JSON import)
const outDir = path.join(root, "node_modules", ".cache", "story-check");
mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, `${ep}.mjs`);
await build({
  entryPoints: [file], bundle: true, format: "esm", platform: "node", outfile: out, jsx: "automatic", logLevel: "error",
  loader: { ".json": "json" }, external: ["react", "react/*", "react-dom", "react-dom/*", "remotion", "@remotion/*"],
});
const mod = await import(pathToFileURL(out).href + `?t=${Date.now()}`);
const script = await import(pathToFileURL(scriptFile).href);
const timing = JSON.parse(readFileSync(timingFile, "utf8"));
const captions = JSON.parse(readFileSync(captionsFile, "utf8"));
const SECONDS = Object.entries(mod).find(([k]) => /_SECONDS$/.test(k))?.[1] ?? timing[timing.length - 1].end + 1.5;
for (const k of ["Scenes", "Overlays", "PLAN"]) if (!mod[k]) { console.error(`story-check: ${ep}.tsx must export ${k} (see CLAUDE.md "Scene library and story rules")`); process.exit(1); }

// ---------------------------------------------------------------- read the element trees
const nameOf = (type) => (typeof type === "string" ? type : type?.displayName || type?.name || "");
const flat = (node, acc = []) => {
  if (node == null || typeof node === "boolean") return acc;
  if (Array.isArray(node)) { node.forEach((n) => flat(n, acc)); return acc; }
  if (typeof node !== "object") return acc;
  if (typeof node.type === "symbol") return flat(node.props?.children, acc); // Fragment
  acc.push({ name: nameOf(node.type), props: node.props ?? {} });
  return acc;
};
const textOf = (node) => {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return textOf(node.props?.children);
};
let scenes, overlays;
try {
  scenes = flat(mod.Scenes({})).filter((s) => !(s.props.to >= 99));
  overlays = flat(mod.Overlays({}));
} catch (e) {
  console.error(`story-check: Scenes/Overlays must be plain components without hooks (${e.message})`);
  process.exit(1);
}
// the scene cuts (start of every scene after the first), for the quality gate's transition rule (owner 11 Dec 2026,
// ci/frame-gate.mjs judgeSampled): a frame sampled inside a transition is judged by the settled frames next to it
const SCENE_NAMES = new Set(["MapZoomScene", "SplitScene", "TimelineScene", "FaceScene", "NumbersScene", "BeforeAfterScene", "PaperScene", "ReliefScene", "RouteScene", "CalendarScene", "Shot"]);
const cuts = scenes.filter((s) => SCENE_NAMES.has(s.name) && !s.props.first && typeof s.props.from === "number" && s.props.from > 0).map((s) => Number(s.props.from.toFixed(3)));
writeFileSync(path.join(root, "data", `ep${ep.slice(2)}-cuts.json`), `${JSON.stringify(cuts)}\n`);

// ---------------------------------------------------------------- 1. story structure + one sentence per line
const segs = script.SEGMENTS ?? [];
checkScript(segs);
checkWow(script, segs);
// P-1208-a B6: the format follows the topic (SHAPE in the script file -> the scene kind that tells it must be used)
if (Number(ep.slice(2)) >= WOW_FROM) for (const p of faktaShapeProblems(script.SHAPE, scenes.map((s) => s.name))) bad("shape", p);
if (Number(ep.slice(2)) >= CONTRAST_FROM) for (const p of faktaContrastOnScreen(script.WOW, readFileSync(file, "utf8"))) bad("wow", p);

// ---------------------------------------------------------------- 2. pacing
const byId = Object.fromEntries(segs.map((s) => [s.id, s]));
timing.forEach((tm, i) => {
  const dur = tm.end - tm.start;
  const wps = tm.words / dur;
  if (tm.words >= 4 && (wps < 1.6 || wps > 3.0)) bad("pacing", `line ${i + 1} (${tm.id}): ${r2(wps)} words per second (natural range 1.6-3.0)`);
  const next = timing[i + 1];
  if (next) {
    const gap = next.start - tm.end;
    const reveal = byId[next.id]?.reveal;
    const [lo, hi] = reveal ? [0.6, 1.3] : [0.25, 0.9];
    if (gap < lo - 0.01 || gap > hi + 0.01) bad("pacing", `pause before line ${i + 2} (${next.id}${reveal ? ", reveal" : ""}) is ${r2(gap)} s (want ${lo}-${hi} s)`);
  }
  const words = captions.filter((c) => c.startMs / 1000 >= tm.start - 0.05 && c.startMs / 1000 < tm.end);
  for (let j = 1; j < words.length; j++) {
    const g = (words[j].startMs - words[j - 1].endMs) / 1000;
    if (g > 0.75) bad("pacing", `line ${i + 1} (${tm.id}): ${r2(g)} s of silence inside the sentence before "${words[j].text.trim()}" (dragging)`);
  }
});
if (timing[0] && timing[0].start > 0.15) bad("story", `the hook starts at ${timing[0].start} s: start talking in the first frame`);

// ---------------------------------------------------------------- 3. on-screen text
const STOP = new Set(["di", "ke", "dari", "yang", "dan", "ini", "itu", "nya", "juga", "ada", "si", "sang", "the", "a"]);
const toks = (s) => s.toLowerCase().split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}]/gu, "")).filter((w) => w && !STOP.has(w));
const texts = []; // { text, from, to, where }
for (const o of overlays) {
  const tx = textOf(o.props.children).trim();
  if (tx && typeof o.props.from === "number") texts.push({ text: tx, from: o.props.from, to: o.props.to ?? SECONDS, where: o.name });
}
for (const s of scenes) {
  const P = s.props;
  const end = P.to;
  for (const pin of P.pins ?? []) texts.push({ text: pin.text, from: pin.from, to: end, where: `${s.name} pin` });
  (P.stops ?? []).forEach((st, i, all) => {
    const [a, b] = P.draw ?? [P.from, end];
    texts.push({ text: st.text, from: i === 0 ? a : a + ((b - a) * i) / Math.max(1, all.length - 1) - 0.3, to: end, where: `${s.name} stop` });
  });
  if (P.beforeText) texts.push({ text: P.beforeText, from: P.from, to: P.at, where: "before/after" });
  if (P.afterText) texts.push({ text: P.afterText, from: P.at, to: end, where: "before/after" });
  for (const b of P.says ?? []) texts.push({ text: b.text, from: b.at, to: b.to ?? b.at + 2.5, where: "speech bubble" });
  for (const side of [P.left, P.right].filter(Boolean)) texts.push({ text: side.title, from: P.from, to: end, where: "split title" });
  (P.events ?? []).forEach((ev, i, all) => texts.push({ text: ev.text, from: ev.at ?? P.from, to: all[i + 1]?.at ?? end, where: "timeline" }));
  for (const b of P.bars ?? []) texts.push({ text: b.text, from: P.from, to: end, where: "bars" });
}
// the captions as shown (pages of the plan the episode renders)
const pages = mod.PLAN.map((p) => ({ from: p.start / 1000, to: p.end / 1000, text: p.tokens.map((t) => t.text).join(" ") }));
const isNum = (w) => /^\d+$/.test(w);
for (const t of texts) {
  const c = toks(t.text);
  if (!c.length) continue;
  for (const pg of pages) {
    if (Math.min(t.to, pg.to) - Math.max(t.from, pg.from) <= 0.1) continue;
    const p = toks(pg.text);
    const pair = c.length >= 2 && c.some((w, i) => i < c.length - 1 && p.some((x, j) => x === w && p[j + 1] === c[i + 1]));
    const single = c.length === 1 && (isNum(c[0]) || c[0].length >= 4) && p.includes(c[0]);
    if (pair || single) bad("text", `"${t.text}" (${t.where}, ${r2(t.from)}-${r2(t.to)} s) and the caption "${pg.text}" (${r2(pg.from)} s) show the same words at once: hide that caption page (hideCaptions) or drop the label`);
  }
}
const UNIT = /^(km|kilometer|meter|m|kg|ton|orang|jiwa|pulau|mil|liter|hektare|ha|kali|tahun|hari|bulan|jam)$/i;
const MONTH = /^(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|tahun|sejak|abad)$/i;
const numberProblems = (s, where) => {
  const w = s.split(/\s+/);
  w.forEach((raw, i) => {
    const x = raw.replace(/^[^\d±~]+|[^\d]+$/g, "");
    const nextWord = (w[i + 1] ?? "").replace(/[^\p{L}]/gu, "");
    const prevWord = (w[i - 1] ?? "").replace(/[^\p{L}]/gu, "");
    if (/^\d{1,2}\.\d{3}$/.test(x)) {
      const v = Number(x.replace(".", ""));
      if (v >= 1000 && v <= 2100 && (MONTH.test(prevWord) || !nextWord || !UNIT.test(nextWord))) bad("numbers", `"${s}" (${where}): a year is written without a separator (${v}, not ${x})`);
    }
    if (/^\d{5,}$/.test(x)) bad("numbers", `"${s}" (${where}): write big numbers with Indonesian thousands dots (${Number(x).toLocaleString("id-ID")})`);
    if (/^\d{4}$/.test(x)) {
      const v = Number(x);
      if ((v < 1000 || v > 2100) || (UNIT.test(nextWord) && !/^(tahun)$/i.test(nextWord))) bad("numbers", `"${s}" (${where}): ${x} is not a year, write it ${v.toLocaleString("id-ID")}`);
    }
  });
  const unit = s.match(/\d[\d.,]*\s?(m|mil|jt|rb|thn|bln|dtk|mnt)\b/i);
  if (unit) bad("numbers", `"${s}" (${where}): spell the unit out ("${unit[0]}": meter, juta, ribu, tahun, bulan...)`);
};
for (const t of texts) numberProblems(t.text, t.where);
for (const pg of pages) numberProblems(pg.text, "caption");

// ---------------------------------------------------------------- 4. visual beats (a new idea at least every 3 s)
const ev = [];
const push = (x, why) => typeof x === "number" && Number.isFinite(x) && ev.push({ t: x, why });
for (const s of scenes) {
  const P = s.props;
  push(P.from, `${s.name} starts`);
  (P.pins ?? []).forEach((p) => push(p.from, `pin ${p.text}`));
  push(P.at, "wipe");
  push(P.grid?.at, "grid fills");
  push(P.countAt, "counters"); push(P.overlayAt, "overlay move");
  (P.events ?? []).forEach((e) => push(e.at, `year ${e.year}`));
  (P.moods ?? []).forEach((m) => push(m.at, `mood ${m.mood}`));
  (P.says ?? []).forEach((m) => push(m.at, "speech bubble"));
  (P.crew ?? []).forEach((m) => push(m.at, `crew ${m.mood}`));
  (P.flashes ?? []).forEach((f) => push(f, "lightning"));
  push(P.erupt, "eruption"); push(P.liftAt, "relief comes alive");
  if (P.draw) {
    const [a, b] = P.draw;
    for (let x = a; x <= b + 1e-6; x += 2) push(x, "route tip moving");
    (P.stops ?? []).forEach((st, i, all) => push(a + ((b - a) * i) / Math.max(1, all.length - 1), `stop ${st.text}`));
  }
  if (P.flip && P.start && P.end) {
    const n = (P.end[1] - P.start[1]) * 12 + (P.end[0] - P.start[0]);
    for (let i = 0; i <= n; i++) push(P.flip[0] + ((P.flip[1] - P.flip[0]) * i) / Math.max(1, n), "calendar flips");
  }
}
for (const o of overlays) push(o.props.from, `${o.name} "${textOf(o.props.children).trim() || o.props.kind || ""}"`);
ev.sort((a, b) => a.t - b.t);
const times = [0, ...ev.map((e) => e.t).filter((x) => x >= 0 && x <= SECONDS), SECONDS].sort((a, b) => a - b);
if (!ev.some((e) => e.t <= 0.3 && /starts/.test(e.why))) bad("visuals", "no scene in the first frame");
if (!overlays.some((o) => o.props.from <= 0.6)) bad("visuals", "the hook has no text/icon on screen in the first 0.6 s");
for (let i = 1; i < times.length; i++) {
  if (times[i] - times[i - 1] > 3.0) bad("visuals", `nothing new on screen from ${r2(times[i - 1])} to ${r2(times[i])} s (${r2(times[i] - times[i - 1])} s): add a new visual idea every 2-3 s`);
}

// ---------------------------------------------------------------- 6. quality gate: short opening, layout grid (Q1, Q5)
if (Number(ep.slice(2)) >= GATE_FROM) {
  for (const p of faktaOpeningTiming(captions)) bad("gate", p);
  for (const p of faktaLayoutProblems(overlays.map((o) => ({ ...o, text: textOf(o.props.children) })))) bad("gate", p);
}

// ---------------------------------------------------------------- 5. energy on the key moments (F20)
if (Number(ep.slice(2)) >= ENERGY_FROM) {
  if (!Array.isArray(mod.SFX_EXTRA)) bad("energy", `${ep}.tsx must export SFX_EXTRA (the extra SFX hits it gives SfxLayer2)`);
  const sfx = [...(mod.SFX_EXTRA ?? []), ...timing.filter((t) => t.id === "reveal").map((t) => ({ at: t.start, name: "ding" }))];
  const lines = timing.map((t) => ({ ...t, reveal: byId[t.id]?.reveal === true }));
  for (const p of faktaEnergyProblems({ lines, wowIds: (script.WOW ?? []).map((w) => w.line), beats: ev, sfx })) bad("energy", p);
}

console.log(`story-check ${ep}: ${segs.length} lines (${segs.map((s) => s.part).join(" > ")}), ${texts.length} labels, ${pages.length} caption pages, ${ev.length} visual beats, ${r2(SECONDS)} s`);
if (problems.length) {
  console.log(`story-check FAILED (${problems.length}):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log("story-check ok");

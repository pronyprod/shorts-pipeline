// Sameness guard (planning prompt P-1206-c, 6 Dec 2026): lowers the "generic or repetitive" risk WITHOUT touching the
// winning format. Compares one Country Flux episode with the 10 before it on DETAILS only: title pattern, hook line,
// first round (the first shot), music, punchlines, cast line, "our take" line, ending (pinned comment) wording.
// It never stops a run: it prints what is too similar so that detail (only that detail) gets rewritten.
//   node ci/sameness.mjs countryballs Ep032          report; exit 0 always
//   node ci/sameness.mjs countryballs Ep032 --json   the same as JSON (for the weekly review)
// FaktaMantra is added only after the owner approves its format tests (P-1206-c).
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const [channel, ep] = process.argv.slice(2);
const json = process.argv.includes("--json");
if (channel !== "countryballs" || !/^Ep\d{3}$/.test(ep ?? "")) {
  console.error("usage: node ci/sameness.mjs countryballs EpNNN [--json]");
  process.exit(2);
}
const root = path.join(import.meta.dirname, "..", "countryballs-video");
const n = Number(ep.slice(2));
const pad = (k) => String(k).padStart(3, "0");

const upload = (k) => {
  const f = path.join(root, "uploads", `Ep${pad(k)}.txt`);
  if (!existsSync(f)) return {};
  return Object.fromEntries(readFileSync(f, "utf8").split(/\r?\n/).map((l) => l.match(/^([^:]+):\s*(.*)$/)).filter(Boolean).map((m) => [m[1].trim(), m[2].trim()]));
};
const data = (k) => {
  const f = path.join(root, "src", "countryballs", "episodes", `ep${pad(k)}.ts`);
  if (!existsSync(f)) return null;
  const s = readFileSync(f, "utf8");
  const all = (re) => [...s.matchAll(re)].map((m) => m[1]);
  return {
    music: (s.match(/music:\s*"([^"]+)"/) ?? [])[1] ?? "",
    parents: all(/parents:\s*"(\w+)"/g),
    children: all(/child:\s*"(\w+)"/g),
    punchlines: all(/punchline:\s*"([^"]+)"/g),
    cast: (s.match(/cast:\s*\{[^}]*line:\s*"([^"]+)"/) ?? [])[1] ?? "",
    castWho: (s.match(/cast:\s*\{[^}]*who:\s*"(\w+)"/) ?? [])[1] ?? "",
    take: (s.match(/take:\s*"([^"]+)"/) ?? [])[1] ?? "",
  };
};
// title pattern: words with the country names and emoji taken out, so "X's kid LAY DOWN" style repeats show up
const words = (s) => (s ?? "").toLowerCase().replace(/[^a-z\s']/g, " ").split(/\s+/).filter((w) => w.length > 2);
const jaccard = (a, b) => {
  const A = new Set(words(a)), B = new Set(words(b));
  if (!A.size || !B.size) return 0;
  return [...A].filter((w) => B.has(w)).length / new Set([...A, ...B]).size;
};

const cur = { ...upload(n), d: data(n) };
if (!cur.d) {
  console.error(`sameness: ${ep} has no episode data`);
  process.exit(json ? 0 : 2);
}
const prev = [];
for (let k = n - 1; k >= 1 && prev.length < 10; k--) {
  const d = data(k);
  if (d) prev.push({ ep: `Ep${pad(k)}`, ...upload(k), d });
}

const flags = [];
const near = (field, label, limit, fix) => {
  for (const p of prev) {
    const j = jaccard(cur[field], p[field]);
    if (j >= limit) { flags.push({ detail: label, vs: p.ep, score: Number(j.toFixed(2)), fix }); break; }
  }
};
near("Title", "title pattern", 0.6, "rewrite the title with a different structure (keep the hook style)");
near("Hook line", "hook line", 0.6, "reword the hook line");
near("Pinned comment", "ending / pinned comment", 0.6, "ask a different question in the pinned comment");
const firstPair = `${cur.d.parents[0]}>${cur.d.children[0]}`;
for (const p of prev) if (`${p.d.parents[0]}>${p.d.children[0]}` === firstPair) flags.push({ detail: "first shot (round 1 pair)", vs: p.ep, fix: "open with a different round (reorder the rounds)" });
const musicUses = prev.filter((p) => p.d.music && p.d.music === cur.d.music).map((p) => p.ep);
if (musicUses.length >= 2) flags.push({ detail: "music", vs: musicUses.join(","), fix: "pick a track not used in the last 10 episodes (music.ts ROTATION)" });
for (const line of cur.d.punchlines) for (const p of prev) if (p.d.punchlines.some((q) => jaccard(q, line) >= 0.75)) { flags.push({ detail: `punchline "${line}"`, vs: p.ep, fix: "write a new punchline for that round" }); break; }
if (cur.d.cast) {
  const last = prev.find((p) => p.d.castWho);
  if (last && last.d.castWho === cur.d.castWho) flags.push({ detail: "cast member", vs: last.ep, fix: "use another cast member (shared/CF_CAST_BANK.md: rotate)" });
  for (const p of prev) if (p.d.cast && jaccard(p.d.cast, cur.d.cast) >= 0.75) { flags.push({ detail: "cast line", vs: p.ep, fix: "new cast line about this episode's round" }); break; }
}
if (cur.d.take) for (const p of prev) if (p.d.take && jaccard(p.d.take, cur.d.take) >= 0.6) { flags.push({ detail: "our take line", vs: p.ep, fix: "a different opinion line" }); break; }

const result = { channel, episode: ep, comparedWith: prev.map((p) => p.ep), flags };
if (json) console.log(JSON.stringify(result, null, 2));
else {
  console.log(`sameness ${ep}: compared with ${prev.length} episodes (${prev.map((p) => p.ep).join(", ")})`);
  if (!flags.length) console.log("sameness ok: no detail too similar");
  for (const f of flags) console.log(`TOO SIMILAR: ${f.detail} (like ${f.vs}${f.score ? `, ${f.score}` : ""}) -> ${f.fix}`);
}

// Scene variety check (owner, 3 Dec 2026; 5-7 looks from 4 Dec 2026): a FaktaMantra episode uses 5-7 different scene looks from the scene library
// (src/scenes), and never the same look twice in a row. Reads src/episodes/EpNNN.tsx and lists the scenes in the
// order they appear in the file (write them in time order).
//   node scripts/scene-check.mjs Ep028      exit 0 = ok, 1 = rule broken (the reason is printed)
// A PaperScene's look is "paper:<kind>" (a temple and a sea are different looks); a bare <Shot look="x"> counts as x.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const ep = process.argv[2];
if (!/^Ep\d{3}$/.test(ep ?? "")) {
  console.error("usage: node scripts/scene-check.mjs EpNNN");
  process.exit(2);
}
const file = path.join(import.meta.dirname, "..", "src", "episodes", `${ep}.tsx`);
if (!existsSync(file)) {
  console.error(`scene-check: ${file} not found`);
  process.exit(2);
}
const src = readFileSync(file, "utf8");
const LOOK = { MapZoomScene: "map", SplitScene: "split", TimelineScene: "timeline", FaceScene: "face", NumbersScene: "numbers", BeforeAfterScene: "beforeAfter", PaperScene: "paper", ReliefScene: "relief", RouteScene: "route", CalendarScene: "calendar" };
const re = /<(MapZoomScene|SplitScene|TimelineScene|FaceScene|NumbersScene|BeforeAfterScene|PaperScene|ReliefScene|RouteScene|CalendarScene|Shot)\b([\s\S]*?)\/?>/g;
// scenes nested inside a BeforeAfterScene (its before/after) are part of that scene, not scenes of their own:
// they are written as constants with to={99} (or larger) and "first", so skip shots whose `to` is >= 99
const scenes = [];
for (const m of src.matchAll(re)) {
  const [, name, attrs] = m;
  const to = Number((attrs.match(/\bto=\{([\d.]+)\}/) ?? [])[1]);
  if (to >= 99) continue;
  let look = name === "Shot" ? (attrs.match(/look="(\w+)"/) ?? [])[1] : LOOK[name];
  if (!look) continue;
  if (name === "PaperScene") look = `paper:${(attrs.match(/kind="(\w+)"/) ?? [])[1] ?? "?"}`;
  scenes.push(look);
}
const distinct = new Set(scenes);
const problems = [];
if (scenes.length === 0) problems.push("no scenes from the scene library (src/scenes): use <MapZoomScene>, <SplitScene>, <PaperScene>, ...");
if (distinct.size < 5) problems.push(`only ${distinct.size} different look(s) (${[...distinct].join(", ")}); the rule is 5-7`);
if (distinct.size > 7) problems.push(`${distinct.size} different looks; the rule is 5-7 (fewer, longer scenes read better)`);
scenes.forEach((s, i) => i > 0 && scenes[i - 1] === s && problems.push(`scene ${i} and ${i + 1} have the same look (${s})`));
// Picture matches the words (owner, 6 Dec 2026, kopi luwak test: "hal yg terjadi di videonya gk nyambung dgn apa yg lagi
// di omongin"). The episode exports SHOWS: one entry per scene, in the same order, naming the line(s) the scene is on
// screen for and what the viewer SEES, using at least one word of each of those lines as spoken:
//   export const SHOWS = [{ line: "hook", shows: "cangkir kopi mengepul, luwak mengintip dari balik cangkir" }, ...];
// Every line of SEGMENTS must be covered. A line with only filler words ("Wah, gila ya!") needs no shared word.
const STOP = new Set("yang dari ini itu ternyata sampai sampe tapi juga buat bisa nggak gak tau tahu kamu kita sekarang coba tebak lho padahal katanya terus dengan untuk banyak kalo kalau aja gila berapa namanya hah wah nah sih deh dong ada jadi masih lagi udah sudah pernah berani mana kenapa gimana bukan cuma pada orang".split(" "));
const words = (s) => s.toLowerCase().replace(/[^a-z\s-]/g, " ").split(/[\s-]+/).filter((w) => w.length >= 4 && !STOP.has(w));
const scriptFile = path.join(import.meta.dirname, "..", "src", "episodes", `ep${ep.slice(2)}-script.ts`);
const say = {};
if (existsSync(scriptFile)) for (const m of readFileSync(scriptFile, "utf8").matchAll(/\bid:\s*"(\w+)"[^}]*?\bsay:\s*"([^"]*)"/g)) say[m[1]] = m[2];
const showsBlock = (src.match(/export const SHOWS\b[^=]*=\s*\[([\s\S]*?)\]\s*(?:as const\s*)?;/) ?? [])[1];
if (!Object.keys(say).length) problems.push(`no SEGMENTS found in ${path.basename(scriptFile)} (needed for the SHOWS check)`);
else if (showsBlock === undefined) problems.push("no `export const SHOWS = [...]` in the episode file: name, per scene, the line(s) it shows and what the viewer sees (the picture must match the words)");
else {
  const shows = [...showsBlock.matchAll(/\{\s*line:\s*(\[[^\]]*\]|"[^"]*")\s*,\s*shows:\s*"([^"]*)"\s*\}/g)].map((m) => ({ lines: [...m[1].matchAll(/"(\w+)"/g)].map((x) => x[1]), shows: m[2] }));
  if (shows.length !== scenes.length) problems.push(`SHOWS has ${shows.length} entries but there are ${scenes.length} scenes (one entry per scene, same order)`);
  const covered = new Set();
  shows.forEach((s, i) => {
    const seen = new Set(words(s.shows));
    if (words(s.shows).length < 3) problems.push(`SHOWS ${i + 1}: describe what is on screen in a few words (got "${s.shows}")`);
    for (const id of s.lines) {
      if (!(id in say)) { problems.push(`SHOWS ${i + 1}: unknown line "${id}"`); continue; }
      covered.add(id);
      const need = words(say[id]);
      if (need.length && !need.some((w) => [...seen].some((v) => v.includes(w) || w.includes(v)))) problems.push(`SHOWS ${i + 1} (${scenes[i] ?? "?"}) does not show line "${id}" ("${say[id]}"): the picture must show what is said (one of: ${need.join(", ")}); if the library has no picture for it, draw it (src/scenes, paper style)`);
    }
  });
  for (const id of Object.keys(say)) if (!covered.has(id)) problems.push(`line "${id}" has no scene in SHOWS`);
}
console.log(`scene-check ${ep}: ${scenes.length} scenes, ${distinct.size} looks: ${scenes.join(" > ")}`);
if (problems.length) {
  console.log(`scene-check FAILED: ${problems.join("; ")}`);
  process.exit(1);
}
console.log("scene-check ok");

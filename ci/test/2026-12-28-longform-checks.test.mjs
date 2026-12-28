// 2026-12-28 (owner: "Ya, bangun 2 episode uji Flag Family explained"; OWNER_RULES L1-L5): the long-form script checks
// before anything is voiced, and the upload is private only (the owner OKs before anything goes public).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { longformScriptProblems, LONGFORM_SEC } from "../rules.mjs";

const line = (say, flags, looks) => ({ say, flags: flags.map((iso2) => ({ iso2 })), beats: looks.map((look) => ({ look, screen: "X" })) });
const talk = (n) => ({ type: "talk", chapter: "Part", sources: ["Wikipedia: Flag of the Netherlands"], sentences: Array.from({ length: n }, (_, i) => line("The flag of the Netherlands has three stripes of colour and a long story.", ["nl"], i % 2 ? ["map", "flags"] : ["timeline", "flags"])) });
const ok = { title: "Why These Flags Look Alike", description: "d", parts: [talk(40), { type: "rounds", chapter: "Guess", episode: "lf001q" }, talk(40)] };

test("long-form script: a good script passes, a bad one names every problem", () => {
  assert.deepEqual(longformScriptProblems({ script: ok }), []);
  const bad = structuredClone(ok);
  bad.parts[0].sentences[0].say = "Russia copied it, people say.";
  bad.parts[2].sources = [];
  bad.title = "Most viewed <flags>";
  const p = longformScriptProblems({ script: bad }).join("\n");
  assert.match(p, /Russia/);
  assert.match(p, /source/);
  assert.match(p, /< and >/);
  assert.match(p, /views/);
  const short = { ...ok, parts: [talk(5)] };
  assert.match(longformScriptProblems({ script: short }).join(" "), /min/);
  assert.equal(LONGFORM_SEC[0], 360);
});

test("long-form upload is private only (L1)", () => {
  const src = readFileSync(new URL("../longform.mjs", import.meta.url), "utf8");
  assert.match(src, /"--privacy", "private"/);
  assert.doesNotMatch(src, /publish-at/);
});

// 2026-12-28, lf002 build: the render stopped at part 6 ("country ALA not in countries.json"): a map highlight the
// scene library cannot draw. The script check now refuses it before anything is voiced.
test("2026-12-28 a map highlight must be a country the map can draw", () => {
  const s = structuredClone(ok);
  s.parts[0].sentences[1].beats[0] = { look: "map", target: [20, 60], endKm: 700, highlight: ["ALA", "FIN"] };
  const p = longformScriptProblems({ script: s, mapCodes: new Set(["FIN", "NLD"]) }).join(" ");
  assert.match(p, /ALA/);
});

// G9 (never twice): the upload record in ci-out is only on this laptop; the committed record stops any later session
test("long-form uploads are recorded in the repo and never repeated", () => {
  const src = readFileSync(new URL("../longform.mjs", import.meta.url), "utf8");
  assert.match(src, /longform\/uploads\.json/);
  const rec = JSON.parse(readFileSync(new URL("../../countryballs-video/longform/uploads.json", import.meta.url), "utf8"));
  assert.equal(rec.lf001.privacy, "private");
});

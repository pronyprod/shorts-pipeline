// P-1208-b item 2 (owner 8 Dec 2026): a weekly 16:9 compilation per channel from that week's Shorts.
// v2 (owner feedback 8 Dec 2026 ~20:30 on the first private tests): retention over length (~5-6 min, never 8-10),
// a hype intro of max ~5 s, a countdown but no talk about views, optional extras of 10-15 s that are voiced, moving
// (a new visual every 2-3 s) and pass the WOW rules, every named flag on screen, music that never stops, and no
// FaktaMantra compilation without a voice.
import assert from "node:assert/strict";
import { test } from "node:test";
import { compilationExtraProblems, compilationPlan, compilationScriptProblems, compilationVoice, flagNamesIn, musicGapProblems } from "../rules.mjs";

const rows = [
  { channel: "Countryballs", episode: "Ep023", posted: "2026-11-30", views48h: 2353, views48hExact: 2326, title: "a" },
  { channel: "Countryballs", episode: "Ep024", posted: "2026-12-01", views48h: 3522, views48hExact: 3515, title: "b" },
  { channel: "Countryballs", episode: "Ep026", posted: "2026-12-03", views48h: null, views48hExact: 16374, title: "c" },
  { channel: "Countryballs", episode: "Ep027", posted: "2026-12-04", views48h: null, views48hExact: null, title: "no numbers yet" },
  { channel: "Countryballs", episode: "Ep022", posted: "2026-11-29", views48h: 9000, views48hExact: 9000, title: "older week" },
  { channel: "Fakta Unik", episode: "Ep023", posted: "2026-11-30", views48h: 1328, views48hExact: 1319, title: "other channel" },
];
const sec = { Ep023: 20, Ep024: 22, Ep026: 18 };

test("2026-12-08 P-1208-b: the week's Shorts with numbers, counted down to the best (#1 last)", () => {
  const p = compilationPlan({ rows, channel: "countryballs", from: "2026-11-30", to: "2026-12-06", clipSec: sec });
  assert.deepEqual(p.clips.map((c) => [c.rank, c.episode]), [[3, "Ep023"], [2, "Ep024"], [1, "Ep026"]]);
});

test("2026-12-08 owner compilation v2: retention over length: intro max 5 s, extras 10-15 s, never over 6.5 min", () => {
  const p = compilationPlan({ rows, channel: "countryballs", from: "2026-11-30", to: "2026-12-06", clipSec: sec });
  assert.ok(p.introSec <= 5);
  assert.ok(p.clips.every((c) => c.extraSec >= 10 && c.extraSec <= 15));
  assert.ok(!p.problems.some((x) => /under/.test(x)), "no minimum length any more (owner: drop the 8-10 min target)");
  const long = compilationPlan({ rows, channel: "countryballs", from: "2026-11-30", to: "2026-12-06", clipSec: { Ep023: 140, Ep024: 140, Ep026: 140 } });
  assert.match(long.problems.join(" "), /over 6\.5 min/);
});

test("2026-12-08 owner compilation v2: FaktaMantra never gets silent text segments; no spare Gemini quota = no compilation that week", () => {
  assert.equal(compilationVoice({ channel: "countryballs" }), "kokoro");
  assert.equal(compilationVoice({ channel: "fakta", stockDays: 1, geminiLeft: 10 }), "skip");
  assert.equal(compilationVoice({ channel: "fakta", stockDays: 2, geminiLeft: 5 }), "skip"); // 4 kept for the daily episode
  assert.equal(compilationVoice({ channel: "fakta", stockDays: 2, geminiLeft: 6 }), "gemini");
  assert.equal(compilationVoice({ channel: "whatif", stockDays: 9, geminiLeft: 10 }), "skip");
  assert.match(compilationScriptProblems({ channel: "fakta", voice: "text", script: { intro: { say: "" }, outro: {}, extras: {} } }).join(" "), /silent/);
});

test("2026-12-08 owner compilation v2: background music never stops: a gap over 1 s is a problem", () => {
  assert.deepEqual(musicGapProblems([{ start: 10, end: 10.8 }]), []);
  assert.match(musicGapProblems([{ start: 61.2, end: 62.6 }]).join(" "), /1\.4 s without music at 1:01/);
});

test("2026-12-08 owner compilation v2: country names are found so their flags can be required on screen", () => {
  assert.deepEqual(flagNamesIn("Honduras and El Salvador were one country."), ["hn", "sv"]);
  assert.deepEqual(flagNamesIn("Papua New Guinea is not Guinea; Niger is not Nigeria."), ["pg", "gn", "ne", "ng"]);
  assert.deepEqual(flagNamesIn("Today it's Mexico City, and Czechia kept the triangle."), ["mx", "cz"]);
  assert.deepEqual(flagNamesIn("The Aztecs built a city in a lake."), []);
});

const good = {
  title: "Mali's lost figure",
  sentences: [
    { say: "Mali's flag today is three plain stripes.", flags: [{ iso2: "ml" }], beats: [{ look: "flags", screen: "TODAY: 3 PLAIN STRIPES" }, { look: "map", target: [-2, 17] }] },
    { say: "But in 1959, a black human figure stood in the middle.", flags: [{ iso2: "ml" }], beats: [{ look: "timeline", screen: "1959: A HUMAN FIGURE" }, { look: "flags" }] },
    { say: "Two years later, people objected and it was gone.", flags: [{ iso2: "ml" }], beats: [{ look: "timeline" }, { look: "numbers" }] },
  ],
  wow: { line: 1, guessable: false, keys: ["kanaga", "human figure"], contrast: { line: 0, known: "Mali's flag today is three plain stripes", screen: "TODAY: 3 PLAIN STRIPES" } },
};

test("2026-12-08 owner compilation v2: a short, voiced, moving extra with a framed wow fact passes", () => {
  assert.deepEqual(compilationExtraProblems({ extra: good, past: "Ep023: Mali's kid lay down and got a star" }), []);
});

test("2026-12-08 owner compilation v2: extras that are long, still, flagless, guessable or already told are refused", () => {
  const p = (x, past = "") => compilationExtraProblems({ extra: { ...good, ...x }, past }).join(" | ");
  // too long for 10-15 s
  assert.match(p({ sentences: [...good.sentences, { say: "And then a lot more words came after that one, far too many for a short extra here today.", flags: [], beats: [{ look: "map" }, { look: "flags" }, { look: "timeline" }] }] }), /15 s/);
  // one visual for a whole long sentence (a new visual every 2-3 s)
  assert.match(p({ sentences: [good.sentences[0], good.sentences[1], { ...good.sentences[2], say: "Two years later it was gone, after many objected to it.", beats: [{ look: "timeline" }] }] }), /new visual every 2-3 s/);
  // a named country without its flag on screen
  assert.match(p({ sentences: [good.sentences[0], { ...good.sentences[1], say: "But in 1959, Senegal shared it with a human figure.", flags: [{ iso2: "ml" }] }, good.sentences[2]] }), /Senegal.*flag/);
  // a stand-in flag counts for the country it stands for (Czechoslovakia 1918 looked exactly like Poland)
  assert.deepEqual(compilationExtraProblems({ extra: { ...good, sentences: [{ ...good.sentences[0], say: "Czechia's flag began white and red.", flags: [{ iso2: "pl", as: "cz", label: "1918" }] }, good.sentences[1], good.sentences[2]] } }), []);
  // guessable, or no contrast before the wow
  assert.match(p({ wow: { ...good.wow, guessable: true } }), /guessable/);
  assert.match(p({ wow: { ...good.wow, contrast: { ...good.wow.contrast, line: 2 } } }), /contrast.*before/);
  // the contrast text must be on screen
  assert.match(p({ wow: { ...good.wow, contrast: { ...good.wow.contrast, screen: "NOT SHOWN ANYWHERE" } } }), /not on screen/);
  // already told on the channel (or in an earlier compilation)
  assert.match(p({}, "Ep030 note: the kanaga was removed"), /already told.*kanaga/);
});

test("2026-12-08 owner compilation v2: no talk about views, and a hype intro of max ~5 s", () => {
  const script = {
    title: "Country Flux: this week's best",
    description: "Ranked by your views!",
    intro: { say: "Country Flux, this week's best!" },
    outro: { say: "Which one got you? Tell us below." },
    extras: { Ep023: good },
  };
  assert.match(compilationScriptProblems({ channel: "countryballs", voice: "kokoro", script }).join(" "), /views/);
  const long = { ...script, description: "This week's best.", intro: { say: "Hello and welcome back to Country Flux, today we are counting down this week's seven best flag families for you!" } };
  assert.match(compilationScriptProblems({ channel: "countryballs", voice: "kokoro", script: long }).join(" "), /intro/);
  assert.deepEqual(compilationScriptProblems({ channel: "countryballs", voice: "kokoro", script: { ...script, description: "This week's best." } }), []);
});

test("2026-12-08 owner compilation v2: names with 'and' or a hyphen are one country, not two", () => {
  assert.deepEqual(flagNamesIn("Guinea-Bissau and Bosnia and Herzegovina, then the DR Congo."), ["gw", "ba", "cd"]);
});

test("2026-12-08 compilation v2 build: years are read as 3 words, so a year-heavy extra is caught before the voice (Ep027 extra came out 17.6 s)", () => {
  const ep027 = {
    ...good,
    sentences: [
      { say: "Poland's flag is white and red.", flags: [{ iso2: "pl" }], beats: [{ look: "flags", screen: "TODAY: 3 PLAIN STRIPES" }] },
      { say: "In 1918, Czechoslovakia used exactly the same flag.", flags: [{ iso2: "pl", as: "cz" }], beats: [{ look: "map" }] },
      { say: "So in 1920, it added a blue triangle.", flags: [{ iso2: "cz" }], beats: [{ look: "timeline" }] },
      { say: "In 1993, Czechia kept it, against the deal.", flags: [{ iso2: "cz" }], beats: [{ look: "flags" }] },
    ],
  };
  assert.match(compilationExtraProblems({ extra: ep027 }).join(" "), /about 1[6-9]\.\d s of voice/);
});

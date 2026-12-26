// P-1208-b item 2 (owner 8 Dec 2026): a weekly 16:9 compilation per channel from that week's Shorts.
// v2 (owner feedback 8 Dec 2026 ~20:30 on the first private tests): retention over length (~5-6 min, never 8-10),
// a hype intro of max ~5 s, a countdown but no talk about views, optional extras of 10-15 s that are voiced, moving
// (a new visual every 2-3 s) and pass the WOW rules, every named flag on screen, music that never stops, and no
// FaktaMantra compilation without a voice.
import assert from "node:assert/strict";
import { test } from "node:test";
import { COMPILATION_CARD_SEC, compilationExtraProblems, compilationPlan, compilationScriptProblems, compilationTitle, compilationTitleProblems, compilationVoice, flagNamesIn, musicGapProblems } from "../rules.mjs";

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
  const long = compilationPlan({ rows, channel: "countryballs", from: "2026-11-30", to: "2026-12-06", clipSec: { Ep023: 130, Ep024: 130, Ep026: 130 } });
  assert.match(long.problems.join(" "), /over 6\.5 min/);
});

test("2026-12-08 owner compilation v2: FaktaMantra never gets silent text segments; no spare Gemini quota = no compilation that week", () => {
  assert.equal(compilationVoice({ channel: "countryballs" }), "kokoro");
  // every good voice out (3.8 is PomProds' own while it runs): skip, never silent
  assert.equal(compilationVoice({ channel: "fakta", stockDays: 1, left31: 10, left38: 10, whatifPaused: false }), "skip");
  assert.equal(compilationVoice({ channel: "fakta", stockDays: 2, left31: 7, left38: 3, whatifPaused: true }), "skip"); // 4 kept for the daily episode
  assert.equal(compilationVoice({ channel: "whatif", stockDays: 9, left31: 10, left38: 10 }), "skip");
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
    hook: "Countries That Secretly Look Related",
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

test("2026-12-08 P-1208-c voice policy: a FaktaMantra compilation uses voice A, else any good voice with quota (3.8), never waits", () => {
  const A = "gemini-3.1-flash-tts-preview", B = "gemini-3.8-flash-tts";
  assert.equal(compilationVoice({ channel: "fakta", faktaEmergency: 1, stockDays: 2, left31: 10, left38: 10, whatifPaused: true }), A); // best fit first
  // 8 Dec evening: 3.1 has 2 left, 3.8 is idle: voice B, and 4 stay free on 3.8 for tomorrow's episode
  assert.equal(compilationVoice({ channel: "fakta", faktaEmergency: 1, stockDays: 1, left31: 2, left38: 10, whatifPaused: true }), B);
  assert.equal(compilationVoice({ channel: "fakta", faktaEmergency: 1, stockDays: 1, left31: 2, left38: 7, whatifPaused: true }), "skip");
  // under 2 days of stock, 3.1 stays for the daily episodes even when it has room: 3.8 takes the compilation
  assert.equal(compilationVoice({ channel: "fakta", faktaEmergency: 1, stockDays: 1, left31: 10, left38: 4, whatifPaused: true }), B);
  assert.match(compilationScriptProblems({ channel: "fakta", voice: B, script: { hook: "Fakta yang bikin kaget", intro: { say: "" }, outro: {}, extras: {} } }).join(" ") || "ok", /^ok$/);
});

test("2026-12-08 owner K8: the title is a numbered series with a hook, never 'this week'", () => {
  assert.equal(compilationTitle({ channel: "countryballs", n: 1, hook: "Countries That Secretly Look Related" }), "Flag Family #1: Countries That Secretly Look Related");
  assert.equal(compilationTitle({ channel: "fakta", n: 3, hook: "Danau di bawah laut" }), "Kompilasi FaktaMantra #3: Danau di bawah laut");
  assert.deepEqual(compilationTitleProblems({ channel: "countryballs", n: 2, hook: "Countries That Secretly Look Related" }), []);
  assert.match(compilationTitleProblems({ channel: "countryballs", n: 2, hook: "This Week's Best Flag Families" }).join(" "), /this week/i);
  assert.match(compilationTitleProblems({ channel: "fakta", n: 2, hook: "Fakta minggu ini" }).join(" "), /minggu ini/);
  assert.match(compilationTitleProblems({ channel: "countryballs", n: 0, hook: "Countries That Secretly Look Related" }).join(" "), /series number/);
  assert.match(compilationTitleProblems({ channel: "countryballs", n: 1, hook: "" }).join(" "), /hook/);
  assert.match(compilationScriptProblems({ channel: "countryballs", voice: "kokoro", script: { hook: "This week's best", intro: { say: "Go!" }, outro: {}, extras: {} } }).join(" "), /this week/i);
});

test("2026-12-08 owner K9 + K3: a ~1 s countdown card before every clip; extras optional, only as many as fit ~6 min", () => {
  assert.ok(COMPILATION_CARD_SEC >= 0.8 && COMPILATION_CARD_SEC <= 1.3);
  const fk = ["Ep023", "Ep024", "Ep025", "Ep026", "Ep027", "Ep028", "Ep029"];
  const r = fk.map((e, i) => ({ channel: "Fakta Unik", episode: e, posted: `2026-12-0${i + 1}`, views48h: 100 + i, title: e }));
  const p = compilationPlan({ rows: r, channel: "fakta", from: "2026-12-01", to: "2026-12-07", clipSec: Object.fromEntries(fk.map((e) => [e, 42])) });
  assert.deepEqual(p.problems, []); // 7 clips of 42 s fit, without extras
  assert.equal(p.extras, 5); // 5 + 7 + 294 + 8 = 314 s; (390 - 314) / 13 = 5 extras
  assert.ok(p.totalSec <= 390);
});

test("2026-12-08 owner K8: a live upload counts the series up once and records its wow facts; tests are not recorded", async () => {
  const { compilationRecord } = await import("../rules.mjs");
  const plan = { from: "2026-12-03", to: "2026-12-09", voice: "kokoro" };
  const script = { extras: { Ep026: { sentences: [{ say: "a" }, { say: "Mexico City sits on a lake." }], wow: { line: 1, keys: ["Tenochtitlan"] } } } };
  const upload = { id: "abc", url: "u", title: "Flag Family #1: x", publishAt: "2026-12-12T18:00:00+07:00" };
  const r1 = compilationRecord({ series: {}, channel: "countryballs", upload, plan, script });
  assert.equal(r1.series.countryballs.published.length, 1);
  assert.equal(r1.series.countryballs.published[0].n, 1);
  assert.match(r1.facts[0], /Flag Family #1 \(abc\), after Ep026: Mexico City sits on a lake\. \[keys: Tenochtitlan\]/);
  const again = compilationRecord({ series: r1.series, channel: "countryballs", upload, plan, script });
  assert.equal(again.series.countryballs.published.length, 1); // the same video twice: no change
  assert.deepEqual(again.facts, []);
  const r2 = compilationRecord({ series: r1.series, channel: "countryballs", upload: { ...upload, id: "def" }, plan, script });
  assert.equal(r2.series.countryballs.published[1].n, 2); // next week: #2
});

test("2026-12-09 owner: a compilation may use voice B's last requests only when tomorrow's daily Fakta episode is already covered", () => {
  const base = { channel: "fakta", faktaEmergency: 1, left31: 2, left38: 5, whatifPaused: true };
  assert.equal(compilationVoice(base), "skip"); // the daily may still need 3.8 today
  assert.equal(compilationVoice({ ...base, dailyCovered: true }), "gemini-3.8-flash-tts");
  assert.equal(compilationVoice({ ...base, left38: 3, dailyCovered: true }), "skip"); // not enough for the take
  assert.equal(compilationVoice({ ...base, whatifPaused: false, dailyCovered: true }), "skip"); // 3.8 belongs to PomProds
});

test("2026-12-09 door: tomorrow's daily Fakta counts as covered only when a queued row publishes on tomorrow's WIB date", async () => {
  const { faktaTomorrowCovered } = await import("../rules.mjs");
  const now = new Date("2026-12-09T08:30:00+07:00");
  const row = (ep, at) => [ep, "", "", "url", at];
  assert.equal(faktaTomorrowCovered([row("Ep033", "2026-12-10T18:00:00+07:00")], now), true);
  assert.equal(faktaTomorrowCovered([row("Ep032", "2026-12-09T18:00:00+07:00")], now), false);
  assert.equal(faktaTomorrowCovered([row("Ep033", "2026-12-10T00:30:00+07:00")], new Date("2026-12-09T23:50:00+07:00")), true);
  assert.equal(faktaTomorrowCovered([], now), false);
});

test("2026-12-09 owner: until FaktaMantra has an emergency episode, its compilation takes no voice quota", async () => {
  const { compilationVoice, FAKTA_FALLBACK_MODEL } = await import("../rules.mjs");
  const base = { channel: "fakta", stockDays: 0, left31: 10, left38: 10, whatifPaused: true, dailyCovered: true, requests: 4 };
  assert.equal(compilationVoice({ ...base, faktaEmergency: 0 }), "skip");
  assert.equal(compilationVoice({ ...base }), "skip"); // unknown = none
  assert.equal(compilationVoice({ ...base, faktaEmergency: 1 }), FAKTA_FALLBACK_MODEL);
  assert.equal(compilationVoice({ ...base, channel: "countryballs", faktaEmergency: 0 }), "kokoro");
});

test("2026-12-09 owner quality gate in compilations: FaktaMantra clips with a failing frame are left out (Country Flux: reported only)", async () => {
  const { compilationClipGate } = await import("../rules.mjs");
  const ok = [{ t: 1.5, problems: [] }, { t: 4.5, problems: [] }];
  const bad = [{ t: 1.5, problems: [] }, { t: 4.5, problems: ["flat or empty background: 80%"] }];
  assert.deepEqual(compilationClipGate({ channel: "fakta", frames: ok }), { keep: true, failing: 0 });
  assert.equal(compilationClipGate({ channel: "fakta", frames: bad }).keep, false);
  assert.equal(compilationClipGate({ channel: "countryballs", frames: bad }).keep, true);
  assert.equal(compilationClipGate({ channel: "countryballs", frames: bad }).failing, 1);
});

test("2026-12-26 weekly compilation countryballs: an extra estimated at ~9.7 s was voiced at 9.1 s and failed the build; the script check keeps a margin", () => {
  const say = Array.from({ length: 20 }, () => "word").join(" "); // estimate 9.65 s: was accepted (lower bound 9.5), real voice 9.1 s (< 9.5 at build)
  const short = { ...good, sentences: [{ ...good.sentences[0], say, beats: [{ look: "flags" }, { look: "map" }, { look: "timeline" }, { look: "numbers" }] }] };
  assert.match(compilationExtraProblems({ extra: short }).join(" | "), /10-15 s/);
});

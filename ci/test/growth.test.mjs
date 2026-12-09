// P-1209-b (owner 9 Dec 2026): subscribers. Rules for the end-CTA A/B test, cliffhanger pairs, Shorts series titles,
// the subs-per-1,000-views column and the growth report.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ctaArm, ctaDecision, pairPart, seriesTitle, subsPer1kCells, CTA_LINES } from "../rules.mjs";
import { growthReport, per1k, bar, yppFor } from "../growth.mjs";

test("2026-12-09 CTA arm: off = none; ab = even numbers; a pair's Part 1 always gets the part-2 CTA", () => {
  assert.equal(ctaArm({ channel: "countryballs", n: 36 }), "none");
  assert.equal(ctaArm({ channel: "countryballs", n: 36, mode: "ab" }), "cta");
  assert.equal(ctaArm({ channel: "countryballs", n: 37, mode: "ab" }), "none");
  assert.equal(ctaArm({ channel: "countryballs", n: 37, mode: "cta" }), "cta");
  assert.equal(ctaArm({ channel: "countryballs", n: 37, mode: "none" }), "none");
  assert.equal(ctaArm({ channel: "countryballs", n: 43, mode: "ab", pairs: "on" }), "part2");
  assert.equal(ctaArm({ channel: "countryballs", n: 43, mode: "ab", pairs: "off" }), "none");
  assert.equal(ctaArm({ channel: "fakta", n: 38, mode: "off", pairs: "on" }), "part2");
});

test("2026-12-09 pairs: one per window, never on a reserved slot (CF timely /5, Fakta old-format %8 0/5)", () => {
  const cf = [];
  const fk = [];
  for (let n = 30; n < 100; n++) {
    const p = pairPart({ channel: "countryballs", n });
    if (p) cf.push([n, p]);
    const q = pairPart({ channel: "fakta", n });
    if (q) fk.push([n, q]);
  }
  for (const [n] of cf) assert.notEqual(n % 5, 0, `CF pair on timely slot ${n}`);
  for (const [n] of fk) assert.ok(![0, 5].includes(n % 8), `Fakta pair on old-format slot ${n}`);
  for (const list of [cf, fk]) for (let i = 0; i < list.length; i += 2) assert.deepEqual([list[i][1], list[i + 1]?.[1], list[i + 1]?.[0] - list[i][0]], [1, 2, 1]);
  assert.deepEqual(cf.slice(0, 4), [[31, 1], [32, 2], [43, 1], [44, 2]]);
  assert.deepEqual(fk.filter(([n]) => n >= 35).slice(0, 2), [[38, 1], [39, 2]]);
  assert.equal(pairPart({ channel: "whatif", n: 37 }), 0);
});

test("2026-12-09 series tag goes at the end and never pushes a title over 100 characters", () => {
  assert.equal(seriesTitle("Their kid went GREEN 🟢 Guess the flag", "Flag Family", 34), "Their kid went GREEN 🟢 Guess the flag | Flag Family #34");
  assert.equal(seriesTitle("x".repeat(90), "Flag Family", 34), "x".repeat(90));
  assert.equal(seriesTitle("abc", null, 3), "abc");
});

test("2026-12-09 CTA lines stay short enough to say in about 1-2 s", () => {
  for (const ch of Object.values(CTA_LINES)) for (const l of Object.values(ch)) assert.ok(l.say.split(/\s+/).length <= 5, l.say);
});

test("2026-12-09 CTA decision: waits for 14 days and 6 videos per arm; CTA wins only without a views drop", () => {
  const rec = (cta, views48h, subs, posted = "2026-12-12") => ({ cta, views48h, subs, posted });
  const base = [...Array(6)].flatMap(() => [rec(true, 10000, 20), rec(false, 10000, 10)]);
  assert.equal(ctaDecision({ records: base, since: "2026-12-10", today: "2026-12-20" }).decided, false);
  assert.match(ctaDecision({ records: base.slice(0, 10), since: "2026-12-10", today: "2026-12-27" }).why, /need 6/);
  const d = ctaDecision({ records: base, since: "2026-12-10", today: "2026-12-27" });
  assert.deepEqual([d.decided, d.winner, d.numbers.cta.per1k, d.numbers.none.per1k], [true, "cta", 2, 1]);
  const drop = [...Array(6)].flatMap(() => [rec(true, 5000, 20), rec(false, 10000, 10)]);
  const e = ctaDecision({ records: drop, since: "2026-12-10", today: "2026-12-27" });
  assert.equal(e.winner, "none");
  assert.match(e.why, /views drop 50%/);
  const old = [...base, ...[...Array(10)].map(() => rec(false, 100000, 0, "2026-12-01"))];
  assert.equal(ctaDecision({ records: old, since: "2026-12-10", today: "2026-12-27" }).winner, "cta", "videos before the test start do not count");
});

test("2026-12-09 subs per 1,000 views fills only empty U cells of live rows with numbers", () => {
  const tracking = [["h"], ["2026-12-01", "Countryballs", "Ep030", "YouTube", "16,374", "", "95%", "41"], ["2026-12-01", "Fakta Unik", "Ep030", "YouTube", "", "", "", ""], ["2026-12-01", "Countryballs", "Ep031", "TikTok", "500", "", "", "3"]];
  const U = Array(20).fill("");
  const uploads = [["Channel"], ["Countryballs", "Ep030", ...U.slice(2)], ["Fakta Unik", "Ep030", ...U.slice(2)], ["Countryballs", "Ep031", ...U.slice(2)], ["Countryballs", "Ep030x", ...U.slice(2), "1.2"]];
  assert.deepEqual(subsPer1kCells(tracking, uploads, { Countryballs: true, "Fakta Unik": true }), [["Uploads!U2", 2.5]]);
  const removed = [["Channel"], ["Countryballs", "Ep030", "", "", "", "", "", "", "", "REMOVED"]];
  assert.deepEqual(subsPer1kCells(tracking, removed, { Countryballs: true }), []);
});

test("2026-12-09 growth report: Shorts vs long-form, progress bars, the 1 Feb 2027 rules", () => {
  assert.equal(per1k(5, 2000), 2.5);
  assert.equal(per1k(5, 0), null);
  assert.equal(bar(500, 1000, 10), "[#####-----] 50%");
  assert.equal(yppFor("2027-02-01").shortsViews90, 20_000_000);
  const { json, md } = growthReport({
    date: "2026-12-09",
    channels: {
      countryballs: {
        name: "Country Flux", handle: "@countryflux", subscribers: 371, totalViews: 1, videos: 1,
        byType90: [{ creatorContentType: "SHORTS", views: 293030 }, { creatorContentType: "VIDEO_ON_DEMAND", views: 10 }],
        byType365: [{ creatorContentType: "videoOnDemand", views: 10, estimatedMinutesWatched: 600 }, { creatorContentType: "shorts", views: 5, estimatedMinutesWatched: 9999 }],
        week: { subscribersGained: 37, subscribersLost: 12, views: 43852 }, prevWeek: {},
        videos28: [{ video: "a", views: 1000, subscribersGained: 3 }],
      },
    },
  });
  const c = json.channels.countryballs;
  assert.deepEqual([c.shortsViews90, c.longWatchHours365, c.week.net, c.week.subsPer1k, c.videos28[0].subsPer1k], [293030, 10, 25, 0.8, 3]);
  assert.match(md, /from 2027-02-01/);
});

test("2026-12-09 series playlists: every past Short lands in the right playlist; the description names it", async () => {
  const { playlistKeysFor, playlistLine } = await import("../rules.mjs");
  const cf = (topic, title = "") => playlistKeysFor({ channel: "countryballs", topic, title });
  const fk = (topic, title = "") => playlistKeysFor({ channel: "fakta", topic, title });
  assert.deepEqual(cf("JP→KR, DK→SE, CU→PR, NZ→TV", "Japan's kid ADDED FOUR SYMBOLS 🇰🇷 Guess the flag"), ["family"]);
  assert.deepEqual(cf("Reverse quiz: AR→UY, HU→TJ", "Hungary's kid got a CROWN 👑 Guess the parents"), ["family"]);
  assert.deepEqual(cf("HN→SV, HU→IR, CI→NE, MD→AD (twins)", "x"), ["twins"]);
  assert.deepEqual(cf("NO→FO, PL→MC, BO→GH, US→MY", "Norway's kid PAINTED THE WALLS WHITE 🇫🇴 Spot the twin"), ["twins"]);
  assert.deepEqual(cf("Size duel: TH vs ES", "Greenland is SMALLER"), []);
  assert.deepEqual(cf("Words: glove, turkey", "Germany calls a glove"), []);
  assert.deepEqual(cf("", "Flag Family #1: The kid who stole a star"), ["compilations"]);
  assert.deepEqual(fk("Kebun Raya Bogor lebih tua dari kebun raya Singapura (history, bank D12)"), ["sejarah", "vsdunia"]);
  assert.deepEqual(fk("Pulau Papua hampir sama luas dengan Turki (vs dunia, bank D1)"), ["vsdunia"]);
  assert.deepEqual(fk("Kenapa pipa wastafel melengkung (Kenapa, bank K3)"), ["kenapa"]);
  assert.deepEqual(fk("Bendera Indonesia vs Monako: nyaris kembar, siapa lebih tua? (Kenapa, bank V10)"), ["vsdunia", "kenapa"]);
  assert.deepEqual(fk("Danau Matano: dasar di bawah permukaan laut (geography, bank D17)"), ["alam"]);
  assert.deepEqual(fk("Rafflesia: bunga terbesar di dunia (records, bank V9)"), ["vsdunia"], "'di dunia' is a world comparison");
  assert.deepEqual(fk("Kuntilanak menurut cerita rakyat (horor, bank H2)"), ["misteri"]);
  assert.deepEqual(fk("Indonesia lebih lebar dari Amerika"), ["vsdunia"]);
  assert.equal(playlistLine({ channel: "fakta", topic: "Sunda Kelapa lebih tua dari Jakarta (history, bank V15)" }, { sejarah: "PLx" }), "▶ Semua episode Sejarah yang Gak Diajarin: https://www.youtube.com/playlist?list=PLx");
  assert.equal(playlistLine({ channel: "countryballs", topic: "Size duel: TH vs ES" }, { family: "PLy" }), "");
  assert.equal(playlistLine({ channel: "countryballs", topic: "JP→KR" }, {}), "", "no playlist id yet: no line");
});

test("2026-12-09 Reels captions name the YouTube handle once, before the AI line; captions stay valid", async () => {
  const { withYouTubeLine } = await import("../rules.mjs");
  const fb = "Japan's kid ADDED FOUR SYMBOLS\nHow many did you guess?\n\nVoiceover: AI\n\n#flags";
  const out = withYouTubeLine(fb, "countryballs");
  assert.equal(out, "Japan's kid ADDED FOUR SYMBOLS\nHow many did you guess?\nA new flag family every day on YouTube: @countryflux\n\nVoiceover: AI\n\n#flags");
  assert.equal(withYouTubeLine(out, "countryballs"), out, "never twice");
  assert.match(withYouTubeLine("Fakta\nTulis di komentar?", "fakta"), /\n\nLanjut tiap hari di YouTube: @faktamantra$/);
  assert.equal(withYouTubeLine("x", "whatif"), "x");
  assert.doesNotMatch(out, /https?:/);
});

test("2026-12-09 Fakta end CTA line: optional, the very last line, after the question, at most 5 words", async () => {
  const { ctaLineProblems } = await import("../rules.mjs");
  const base = [{ id: "hook", part: "hook", say: "Hah?! Tau gak sih, x?" }, { id: "question", part: "question", say: "Kamu dari pulau mana?" }];
  assert.deepEqual(ctaLineProblems(base), []);
  assert.deepEqual(ctaLineProblems([...base, { id: "follow", part: "cta", say: "Follow biar gak ketinggalan!" }]), []);
  assert.match(ctaLineProblems([base[0], { id: "follow", part: "cta", say: "Follow ya!" }, base[1]]).join(), /last line/);
  assert.match(ctaLineProblems([...base, { id: "follow", part: "cta", say: "Follow biar gak ketinggalan fakta seru besok ya!" }]).join(), /5 words/);
  assert.match(ctaLineProblems([base[0], { id: "follow", part: "cta", say: "Follow ya!" }]).join(), /after the question/);
});

test("2026-12-09 A/B record: does an episode really have the end CTA? (read from its own files)", async () => {
  const { hasEndCta } = await import("../rules.mjs");
  assert.equal(hasEndCta("countryballs", 'export const ep036 = { rounds: [], cta: { say: "Follow for more!", show: "X" } };'), true);
  assert.equal(hasEndCta("countryballs", "export const ep036 = { rounds: [], take: \"cta: none\" };"), false);
  assert.equal(hasEndCta("fakta", '{ id: "follow", part: "cta", say: "Follow biar gak ketinggalan!" }'), true);
  assert.equal(hasEndCta("fakta", '{ id: "question", part: "question", say: "Follow?" }'), false);
  assert.equal(hasEndCta("fakta", ""), null, "no file: unknown");
});

test("2026-12-09 Country Flux quiz titles must not carry the answer's flag emoji", async () => {
  const { titleSpoiler } = await import("../rules.mjs");
  assert.match(titleSpoiler("Russia's kid SWAPPED BLUE FOR GREEN 🇧🇬 Guess the flag"), /BG/);
  assert.match(titleSpoiler("Poland's kid GOT A MEDAL 🇲🇹 Guess the flag"), /MT/);
  assert.equal(titleSpoiler("Mexico's kid DROPPED THE EAGLE 🦅 Guess the flag"), "");
  assert.equal(titleSpoiler("This kid learned CHESS ♟️ Guess the flag"), "");
  assert.equal(titleSpoiler("Flag Family #1 🇺🇸 compilation"), ""); // not a quiz title
});

// Regression tests for the pipeline's decision rules (reliability plan, owner 7 Dec 2026). Run: node --test ci/test/
// Every bug fixed in a decision gets a test here FIRST, named after the day it happened, so it can never come back.
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
  canMakeDeadline, geminiLeft, geminiResetAt, geminiUsed, isQuotaStop, pacificDay, redoDue, redoPublishAt, resumedRedoEpisode,
} from "../rules.mjs";
import { isControl } from "../fakta-format.mjs";
import { isLimit, resetAt } from "../claude-limit.mjs";
import { nextSlot, publishAtResumed } from "../sheet.mjs";

const T = (s) => new Date(s);
// the real state file of the Bogor redo on 7 Dec 2026 (shape kept, text shortened)
const bogor = { episode: "Ep030", redo: true, step: 5, status: "waiting-quota", publishAt: "2026-12-07T19:30:00+07:00" };

test("7 Dec 2026: a resumed redo keeps its queued slot (was moved to 8 Dec because its own row looked 'taken')", () => {
  assert.equal(resumedRedoEpisode(bogor), "Ep030");
  // the plain resume rule DOES move it (that is why the redo rule must be used for a redo state)
  const moved = publishAtResumed(bogor.publishAt, ["2026-12-07T19:30:00+07:00"], T("2026-12-06T17:44:00Z"), ["18:00"]);
  assert.equal(moved.kept, false);
  const r = redoPublishAt("2026-12-07T19:30:00+07:00", T("2026-12-06T17:44:00Z"), () => "NEXT");
  assert.deepEqual(r, { publishAt: "2026-12-07T19:30:00+07:00", kept: true });
});

test("resumedRedoEpisode: only a real redo state", () => {
  assert.equal(resumedRedoEpisode({ episode: "Ep031", step: 3 }), "");
  assert.equal(resumedRedoEpisode({ episode: "Ep031", redo: "true" }), "");
  assert.equal(resumedRedoEpisode({ redo: true }), "");
  assert.equal(resumedRedoEpisode(null), "");
});

test("redoPublishAt: a passed or too-close queued time gets the next slot", () => {
  assert.deepEqual(redoPublishAt("2026-12-07T19:30:00+07:00", T("2026-12-07T12:00:00Z"), () => "NEXT"), { publishAt: "NEXT", kept: false });
  assert.deepEqual(redoPublishAt("2026-12-07T19:30:00+07:00", T("2026-12-07T13:00:00Z"), () => "NEXT"), { publishAt: "NEXT", kept: false });
});

test("7 Dec 2026: the health catch-up restarts a quota-stopped redo due today, after the Gemini reset only", () => {
  assert.equal(redoDue(bogor, "fakta", T("2026-12-07T08:10:00Z")), true); // 15:10 WIB
  assert.equal(redoDue(bogor, "fakta", T("2026-12-07T03:00:00Z")), false); // 10:00 WIB: quota still used up
  assert.equal(redoDue(bogor, "fakta", T("2026-12-07T12:00:00Z")), false); // 19:00 WIB: less than 1 h left
  assert.equal(redoDue(bogor, "countryballs", T("2026-12-07T03:00:00Z")), true); // no Gemini: any time
  assert.equal(redoDue({ ...bogor, status: "check-needed" }, "fakta", T("2026-12-07T08:10:00Z")), false);
  assert.equal(redoDue({ ...bogor, redo: false }, "fakta", T("2026-12-07T08:10:00Z")), false);
  assert.equal(redoDue({ ...bogor, publishAt: "2026-12-08T19:30:00+07:00" }, "fakta", T("2026-12-07T08:10:00Z")), false);
});

test("isQuotaStop: quota and per-run cap stops are 'waiting-quota', other stops are not", () => {
  assert.equal(isQuotaStop("line 10 (question) 3.12 words/s after the pace fix (limit 3.0); the 4-request run cap was used up."), true);
  assert.equal(isQuotaStop("Gemini quota: 9 of 10 requests used for the Pacific day"), true);
  assert.equal(isQuotaStop("HTTP 429 RESOURCE_EXHAUSTED"), true);
  assert.equal(isQuotaStop("story-check fails: line 3 rushed"), false);
  assert.equal(isQuotaStop(undefined), false);
});

test("Gemini day and reset: Pacific midnight = 15:00 WIB in winter, 14:00 WIB in summer", () => {
  assert.equal(pacificDay(T("2026-12-06T17:44:00Z")), "2026-12-06");
  assert.equal(geminiResetAt(T("2026-12-06T17:44:00Z")).toISOString(), "2026-12-07T08:00:00.000Z");
  assert.equal(geminiResetAt(T("2026-07-01T00:00:00Z")).toISOString(), "2026-07-01T07:00:00.000Z");
});

test("Gemini requests left: summed over every channel's counter file", () => {
  const root = mkdtempSync(path.join(tmpdir(), "quota-"));
  for (const [p, n] of [["fakta-video", 9], ["whatif-video", 0]]) {
    mkdirSync(path.join(root, p));
    writeFileSync(path.join(root, p, ".tts-quota.json"), JSON.stringify({ days: { "2026-12-06": { "gemini-3.1-flash-tts-preview": { used: n } } } }));
  }
  const now = T("2026-12-06T17:44:00Z");
  assert.equal(geminiUsed("gemini-3.1-flash-tts-preview", now, root), 9);
  assert.equal(geminiLeft("fakta-video", now, root), 1);
  assert.equal(geminiLeft("fakta-video", T("2026-12-07T08:10:00Z"), root), 10); // new Pacific day
});

test("6 Dec 2026: deadline check - a quota-stopped redo can still make 19:30 only after the 15:00 reset", () => {
  const ok = canMakeDeadline(bogor, "fakta", T("2026-12-06T17:45:00Z"), 1); // 1 Gemini request left
  assert.equal(ok.ok, true);
  assert.equal(ok.waits, true);
  const late = canMakeDeadline({ ...bogor, publishAt: "2026-12-07T16:00:00+07:00" }, "fakta", T("2026-12-06T17:45:00Z"), 1);
  assert.equal(late.ok, false);
  assert.equal(canMakeDeadline({ episode: "Ep031", publishAt: "2026-12-07T07:30:00+07:00" }, "countryballs", T("2026-12-06T23:00:00Z")).ok, true);
});

test("Fakta format mix: 25% old, never two old in a row (P-1206-g)", () => {
  for (const n of [32, 37, 40, 45, 48]) assert.equal(isControl(n), true, `Ep${n}`);
  for (const n of [30, 31, 33, 34, 35, 36, 38, 39]) assert.equal(isControl(n), false, `Ep${n}`);
  let old = 0;
  for (let n = 1; n <= 400; n++) {
    if (isControl(n)) old++;
    assert.ok(!(isControl(n) && isControl(n + 1)), `Ep${n} and Ep${n + 1} both old`);
  }
  assert.equal(old, 100);
});

test("3 Dec 2026: Claude usage limits are recognised and never confused with episode notes", () => {
  assert.equal(isLimit("You've hit your 5-hour limit · resets 6:40pm (Asia/Jakarta)"), true);
  assert.equal(isLimit("speed limit sign in the scene"), false);
  assert.equal(isLimit("Gemini tts quota limit reached"), false);
  const r = resetAt("You've hit your 5-hour limit · resets 6:40pm (Asia/Jakarta)", Date.parse("2026-12-02T08:00:00Z"));
  assert.equal(r, "2026-12-02T11:40:00.000Z");
});

test("nextSlot: today's slot only when it is 3+ h after the run start; never before the latest queued one", () => {
  assert.equal(nextSlot(["2026-12-06T19:30:00+07:00"], T("2026-12-07T02:00:00Z"), ["19:30"]), "2026-12-07T19:30:00+07:00");
  assert.equal(nextSlot(["2026-12-06T19:30:00+07:00"], T("2026-12-07T10:00:00Z"), ["19:30"]), "2026-12-08T19:30:00+07:00");
  assert.equal(nextSlot(["2026-12-08T19:30:00+07:00"], T("2026-12-07T02:00:00Z"), ["19:30"]), "2026-12-09T19:30:00+07:00");
});

test("publishAtResumed: keeps a future, free state time; replaces a passed one", () => {
  assert.equal(publishAtResumed("2026-12-09T19:30:00+07:00", ["2026-12-08T19:30:00+07:00"], T("2026-12-07T02:00:00Z"), ["19:30"]).kept, true);
  const r = publishAtResumed("2026-12-06T19:30:00+07:00", ["2026-12-08T19:30:00+07:00"], T("2026-12-07T02:00:00Z"), ["19:30"]);
  assert.equal(r.kept, false);
  assert.equal(r.publishAt, "2026-12-09T19:30:00+07:00");
});

test("7 Dec 2026: auto-fix starts only outside 17:30-23:30 WIB, twice per problem at most, 6 h apart", async () => {
  const { autofixWindowOpen, autofixPick, autofixable } = await import("../rules.mjs");
  assert.equal(autofixWindowOpen(T("2026-12-07T03:00:00Z")), true); // 10:00 WIB
  assert.equal(autofixWindowOpen(T("2026-12-07T10:29:00Z")), true); // 17:29 WIB
  assert.equal(autofixWindowOpen(T("2026-12-07T10:31:00Z")), false); // 17:31 WIB
  assert.equal(autofixWindowOpen(T("2026-12-07T16:29:00Z")), false); // 23:29 WIB
  assert.equal(autofixWindowOpen(T("2026-12-07T16:31:00Z")), true); // 23:31 WIB
  assert.equal(autofixable("run:123"), true);
  assert.equal(autofixable("var:FAKTA_SCENES:on"), false);
  assert.equal(autofixable("redo-late:fakta:Ep030:x"), false);
  const now = T("2026-12-07T03:00:00Z");
  const alerts = [{ key: "run:1" }, { key: "run:2" }, { key: "run:3" }, { key: "var:X:y" }];
  const attempts = { "run:2": { n: 1, at: "2026-12-07T01:00:00Z" }, "run:3": { n: 2, at: "2026-12-06T01:00:00Z" } };
  assert.deepEqual(autofixPick(alerts, attempts, now).map((a) => a.key), ["run:1"]);
  assert.deepEqual(autofixPick(alerts, attempts, T("2026-12-07T08:00:00Z")).map((a) => a.key), ["run:1", "run:2"]);
});

test("7 Dec 2026: watch mails - a redo's new MP4 and a requested test, never daily episodes or the weekly self-test", async () => {
  const { watchItems } = await import("../rules.mjs");
  const rel = (tag, at, pre = false, body = "") => ({ tag_name: tag, prerelease: pre, body, assets: [{ name: "x.mp4", updated_at: at, browser_download_url: `u/${tag}` }, { name: "x-reels.mp4", updated_at: at }] });
  const seen = { "fakta-Ep030": "2026-12-06T09:15:48Z" };
  const r = watchItems([
    rel("fakta-Ep030", "2026-12-07T09:20:00Z", false, "Queued for 2026-12-07T19:30:00+07:00. Redo: x"),
    rel("countryballs-Ep034", "2026-12-07T13:00:00Z"),
    rel("test-countryballs-Ep035-r111", "2026-12-07T12:00:00Z", true),
    rel("test-countryballs-Ep032-r999", "2026-12-07T12:00:00Z", true),
  ], seen, [111]);
  assert.deepEqual(r.mail.map((m) => [m.tag, m.kind]), [["fakta-Ep030", "redo"], ["test-countryballs-Ep035-r111", "test"]]);
  assert.equal(r.mail[0].publishAt, "2026-12-07T19:30:00+07:00");
  assert.equal(r.seen["countryballs-Ep034"], "2026-12-07T13:00:00Z");
  assert.deepEqual(watchItems([rel("fakta-Ep030", "2026-12-07T09:20:00Z")], r.seen, [111]).mail, []); // mailed once only
});

test("7 Dec 2026 15:09: after the Gemini reset a quota-stopped redo does NOT wait another day (false 'cannot be ready' alert)", () => {
  const d = canMakeDeadline(bogor, "fakta", T("2026-12-07T08:09:00Z"), 10); // 15:09 WIB, quota fresh
  assert.equal(d.waits, false);
  assert.equal(d.ok, true);
  assert.equal(canMakeDeadline(bogor, "fakta", T("2026-12-06T17:45:00Z"), 1).waits, true); // before the reset, 1 left
});

test("7 Dec 2026: a redo is delivered as <tag>-v2: it counts as the redo (watch mail) and meets the redo promise", async () => {
  const { watchItems, releaseMatches } = await import("../rules.mjs");
  const rel = { tag_name: "fakta-Ep030-v2", prerelease: false, body: "Queued for 2026-12-07T19:30:00+07:00. Redo: x", assets: [{ name: "Fakta_Ep030.mp4", updated_at: "2026-12-07T08:34:06Z", browser_download_url: "u" }] };
  const r = watchItems([rel], { "fakta-Ep030": "2026-12-06T09:15:48Z" }, []);
  assert.deepEqual(r.mail.map((m) => [m.tag, m.kind, m.publishAt]), [["fakta-Ep030-v2", "redo", "2026-12-07T19:30:00+07:00"]]);
  assert.equal(releaseMatches("fakta-Ep030", "fakta-Ep030-v2"), true);
  assert.equal(releaseMatches("fakta-Ep030", "fakta-Ep030"), true);
  assert.equal(releaseMatches("fakta-Ep030", "fakta-Ep0301"), false);
});

// 7 Dec 2026 19:30 WIB: BOTH Bogor videos went public on FaktaMantra (old y3Pr-MnkLe4 and the redo et7yOVDA6i4): the
// redo marked the old queue row REMOVED, but the old upload was already scheduled on YouTube and nobody unscheduled it.
// For a scheduled video YouTube reports the UPLOAD time in snippet.publishedAt (= snippetAt here).
const bogorTitle = "Kebun Raya Bogor lebih tua dari Singapura?";
const bogorQueue = [
  { ep: "Ep029", title: "Other", added: "2026-12-05 16:00 (Claude)" },
  { ep: "Ep030 (REMOVED 7 Dec, scene-format redo)", title: bogorTitle, added: "2026-12-06 16:15 (Claude)" },
  { ep: "Ep030", title: bogorTitle, added: "2026-12-07 15:34 (Claude)" },
];
const oldUp = { id: "y3Pr-MnkLe4", title: bogorTitle, privacy: "private", publishAt: "2026-12-07T12:30:00Z", snippetAt: "2026-12-06T09:31:00Z" };
const newUp = { id: "et7yOVDA6i4", title: bogorTitle, privacy: "private", publishAt: "2026-12-07T12:30:00Z", snippetAt: "2026-12-07T08:47:00Z" };
const otherUp = { id: "other000001", title: "Other", privacy: "private", publishAt: "2026-12-08T11:00:00Z", snippetAt: "2026-12-05T09:20:00Z" };

test("7 Dec 2026: the old upload of a redone episode is unscheduled, the redo's own upload never", async () => {
  const { oldRedoUploads } = await import("../rules.mjs");
  assert.deepEqual(oldRedoUploads([newUp, oldUp, otherUp], bogorQueue).map((v) => v.id), ["y3Pr-MnkLe4"]);
  assert.deepEqual(oldRedoUploads([oldUp, otherUp], bogorQueue).map((v) => v.id), ["y3Pr-MnkLe4"]); // before Zapier uploads the redo
  assert.deepEqual(oldRedoUploads([newUp, { ...oldUp, publishAt: null }], bogorQueue), []); // already unscheduled: nothing twice
  assert.deepEqual(oldRedoUploads([newUp, { ...oldUp, privacy: "public", publishAt: null }], bogorQueue), []); // public: only the owner decides
  assert.deepEqual(oldRedoUploads([newUp, oldUp], bogorQueue.filter((r) => !/REMOVED/.test(r.ep))), []); // no redo, nothing
});

test("7 Dec 2026: the upload watchdog does not count the OLD upload as the redo's upload", async () => {
  const { queueRowVideo } = await import("../rules.mjs");
  const row = bogorQueue[2];
  const at = "2026-12-07T19:30:00+07:00";
  assert.equal(queueRowVideo([oldUp, otherUp], { ...row, at }), null); // redo not uploaded yet = missing
  assert.equal(queueRowVideo([newUp, oldUp], { ...row, at })?.id, "et7yOVDA6i4");
  assert.equal(queueRowVideo([{ ...newUp, privacy: "public", publishAt: null, snippetAt: "2026-12-07T12:30:22Z" }], { ...row, at })?.id, "et7yOVDA6i4");
  assert.equal(queueRowVideo([{ ...newUp, publishAt: null }], { ...row, at }), null); // private, not scheduled: not the live upload
  assert.equal(queueRowVideo([otherUp], { ep: "Ep029", title: "Renamed on YouTube", added: "2026-12-05 16:00 (Claude)", at: "2026-12-08T18:00:00+07:00" })?.id, "other000001"); // by publish time
});

test("7 Dec 2026: two PUBLIC videos with the same title on a channel are reported", async () => {
  const { publicDuplicates } = await import("../rules.mjs");
  const pub = (v, at) => ({ ...v, privacy: "public", publishAt: null, snippetAt: at });
  const d = publicDuplicates([pub(newUp, "2026-12-07T12:30:22Z"), pub(oldUp, "2026-12-07T12:30:34Z"), pub(otherUp, "2026-12-07T11:00:00Z")]);
  assert.deepEqual(d.map((x) => x.ids.sort()), [["et7yOVDA6i4", "y3Pr-MnkLe4"]]);
  assert.deepEqual(publicDuplicates([pub(newUp, "2026-12-07T12:30:22Z"), oldUp]), []); // one public, one scheduled: the cleanup's job
  assert.deepEqual(publicDuplicates([pub(newUp, "2026-12-07T12:30:22Z"), pub(oldUp, "2026-11-01T12:30:00Z")]), []); // a month apart: a reused title
});

test("7 Dec 2026: a public duplicate is the owner's call, never auto-fixed", async () => {
  const { autofixable } = await import("../rules.mjs");
  assert.equal(autofixable("dup:fakta:et7yOVDA6i4,y3Pr-MnkLe4"), false);
  assert.equal(autofixable("unschedule:fakta:y3Pr-MnkLe4"), true);
});

test("7 Dec 2026: 'lho' is never in a Fakta voice line (owner: the voice says it oddly; F9)", async () => {
  const { faktaVoiceProblems } = await import("../rules.mjs");
  const ep030 = `{ id: "hook", part: "hook", pause: 0.35, say: "Hah? Kebun Raya Bogor ternyata lebih tua dari kebun raya Singapura lho!" },\n  { id: "kok", part: "hook", pause: 0.6, say: "Kok bisa?" },`;
  assert.equal(faktaVoiceProblems(ep030).length, 1);
  assert.match(faktaVoiceProblems(ep030)[0], /lho/);
  assert.deepEqual(faktaVoiceProblems(`{ id: "hook", say: "Hah? Bendera Polandia itu Merah Putih kita yang dibalik!" },\n{ id: "kok", say: "Kok bisa mirip?" },`), []);
  assert.deepEqual(faktaVoiceProblems(`{ id: "x", say: "Kota Lhokseumawe di Aceh!" }`), []); // a place name is fine
  assert.equal(faktaVoiceProblems(`{ id: "x", say: 'Lho, kok gitu?' }`).length, 1);
});

test("8 Dec 2026: the comment job picks the PUBLIC redo, not the old Bogor upload made private (same title, same day)", async () => {
  const { findVideo } = await import("../rules.mjs");
  const oldPriv = { id: "y3Pr-MnkLe4", title: bogorTitle, privacy: "private", publishedAt: "2026-12-07T12:30:34Z" };
  const newPub = { id: "et7yOVDA6i4", title: bogorTitle, privacy: "public", publishedAt: "2026-12-07T12:30:22Z" };
  const row = { title: bogorTitle, date: "2026-12-07", link: "" };
  assert.equal(findVideo([oldPriv, newPub], row).video.id, "et7yOVDA6i4");
  assert.equal(findVideo([newPub, oldPriv], row).video.id, "et7yOVDA6i4");
  assert.equal(findVideo([oldPriv], row).video.id, "y3Pr-MnkLe4"); // only one: still found (the job then waits for it)
  assert.equal(findVideo([oldPriv, newPub], { ...row, link: "https://youtube.com/shorts/y3Pr-MnkLe4" }).how, "link"); // a typed link wins
});

test("8 Dec 2026: Country Flux cast goes live (owner 'Yes, go live'): half the episodes, both slot parities, stops on 'cast dropped:'", async () => {
  const { cfCast } = await import("../rules.mjs");
  for (let a = 30; a < 60; a++) {
    const four = [a, a + 1, a + 2, a + 3].filter((n) => cfCast(n, ""));
    assert.equal(four.length, 2, `episodes ${a}-${a + 3}`); // 1 of 2 a day on average
    assert.equal(new Set(four.map((n) => n % 2)).size, 2, `episodes ${a}-${a + 3}`); // one odd, one even: morning and evening both get it
  }
  assert.equal(cfCast(35, "## Log\n- (none yet)"), true);
  assert.equal(cfCast(35, "## Log\n- cast dropped: median views 31% lower over 7 cast episodes"), false); // the weekly review's drop
  assert.equal(cfCast(37, ""), false);
});

test("2026-12-08 P-1208-a A2: a Fakta test waits until Fakta has 2 days of stock", async () => {
  const { testStockOk } = await import("../rules.mjs");
  assert.equal(testStockOk("fakta", 0), false);
  assert.equal(testStockOk("fakta", 1), false);
  assert.equal(testStockOk("fakta", 2, 1), true); // and one emergency episode (owner 21 Dec 2026)
  assert.equal(testStockOk("countryballs", 0), true);
});

test("2026-12-08 P-1208-a A1: Fakta voice falls back to gemini-3.8 only when 3.1 is short and fallback is allowed", async () => {
  const { faktaVoiceModel, FAKTA_MAIN_MODEL: M, FAKTA_FALLBACK_MODEL: F } = await import("../rules.mjs");
  // 3.1 has room: always the main voice (voice A)
  assert.equal(faktaVoiceModel({ left31: 10, left38: 10, fallback: true }).model, M);
  assert.equal(faktaVoiceModel({ left31: 4, left38: 10, fallback: true }).model, M);
  // 3.1 short, episode needed (fallback allowed), 3.8 has room: fallback
  const fb = faktaVoiceModel({ left31: 2, left38: 10, fallback: true });
  assert.equal(fb.model, F);
  assert.equal(fb.fallback, true);
  // 3.1 short but fallback not allowed (not needed / test / PomProds active): main, the normal quota stop
  assert.equal(faktaVoiceModel({ left31: 2, left38: 10, fallback: false }).model, M);
  // both short: P-1208-c picks the one with the most left (was: main, a quota stop)
  assert.equal(faktaVoiceModel({ left31: 1, left38: 3, fallback: true }).model, F);
  // never two models in one episode: a choice already made, or takes already made with 3.1, is kept
  assert.equal(faktaVoiceModel({ chosen: F, left31: 10, left38: 0, fallback: false }).model, F);
  assert.equal(faktaVoiceModel({ hasTake: true, left31: 0, left38: 10, fallback: true }).model, M);
  // nothing else is ever chosen
  assert.equal(faktaVoiceModel({ chosen: "gemini-2.5-pro-tts", left31: 10, left38: 10, fallback: true }).model, M);
});

test("2026-12-08 P-1208-c (was P-1208-a A1/A3): the 3.8 fallback is allowed for every Fakta video while PomProds is paused", async () => {
  const { faktaFallbackAllowed, faktaVoiceModel } = await import("../rules.mjs");
  const base = { test: false, whatifPaused: true, ahead: 0, round: 1, level: 0 };
  assert.equal(faktaFallbackAllowed(base), true); // live episode needed for tomorrow
  assert.equal(faktaFallbackAllowed({ ...base, test: true }), true); // tests too (owner: everything that needs a voice)
  assert.equal(faktaFallbackAllowed({ ...base, ahead: 3, round: 1 }), true); // tomorrow covered: still never wait
  assert.equal(faktaFallbackAllowed({ ...base, ahead: 3, round: 2, level: 3 }), true);
  assert.equal(faktaFallbackAllowed({ ...base, whatifPaused: false }), false); // 3.8 is PomProds' own when it runs
  // both short: the voice with the most left, so a run waits only when every good voice is out
  assert.equal(faktaVoiceModel({ left31: 1, left38: 3, fallback: true }).model, "gemini-3.8-flash-tts");
  assert.equal(faktaVoiceModel({ left31: 3, left38: 3, fallback: true }).model, "gemini-3.1-flash-tts-preview");
  assert.equal(faktaVoiceModel({ left31: 1, left38: 3, fallback: false }).model, "gemini-3.1-flash-tts-preview");
});

test("2026-12-08 P-1208-a A3: a second Fakta episode as stock until Fakta has 2 days", async () => {
  const { faktaStockRound } = await import("../rules.mjs");
  const q = { "gemini-3.1-flash-tts-preview": 5, "gemini-3.8-flash-tts": 0 };
  // 3.1 left after the live episode is not enough (5 used + 4 + 2 spare > 10), 3.8 idle: make it, with 3.8
  assert.deepEqual(faktaStockRound({ level: 1, used: q, whatifPaused: true }), { make: true, viaFallback: true });
  // 3.1 still has room: make it with 3.1
  assert.deepEqual(faktaStockRound({ level: 1, used: { ...q, "gemini-3.1-flash-tts-preview": 2 }, whatifPaused: true }), { make: true, viaFallback: false });
  // at 3 days: not this path (P-1208-b: was 2; the normal stock rules decide)
  assert.equal(faktaStockRound({ level: 3, used: q, whatifPaused: true }).make, false);
  // PomProds running: 3.8 is not spare
  assert.equal(faktaStockRound({ level: 1, used: q, whatifPaused: false }).make, false);
  // both models short: no
  assert.equal(faktaStockRound({ level: 0, used: { "gemini-3.1-flash-tts-preview": 9, "gemini-3.8-flash-tts": 7 }, whatifPaused: true }).make, false);
});

// P-1208-a B3-B6 (owner via the planning chat, 8 Dec 2026): Fakta Ep031 (Poland vs Indonesia flags) restated the
// obvious ("merah di atas, putih di bawah"), asked "Kok bisa mirip?" and never answered it, and its "tebak" was plain
// subtraction (1945 - 1919). The script must name its wow facts and the hook's payoff before any Gemini request.
const EP031 = [
  { id: "hook", part: "hook", say: "Hah? Bendera Polandia itu Merah Putih kita yang dibalik!" },
  { id: "kok", part: "hook", say: "Kok bisa mirip?" },
  { id: "ina", part: "context", say: "Bendera kita merah di atas, putih di bawah." },
  { id: "pol", part: "context", say: "Polandia kebalikannya, putih di atas, merah di bawah." },
  { id: "sing", part: "story", say: "Polandia menetapkan bendera itu tahun seribu sembilan ratus sembilan belas." },
  { id: "tebak", part: "twist", say: "Coba tebak, bedanya berapa tahun?" },
  { id: "reveal", part: "twist", reveal: true, say: "Dua puluh enam tahun, Polandia lebih dulu!" },
  { id: "question", part: "question", say: "Kamu hafal bendera negara mana?" },
];
test("2026-12-08 P-1208-a B3/B4/B5: the old Ep031 script (no wow fact, unanswered hook, obvious tebak) is refused", async () => {
  const { faktaWowProblems } = await import("../rules.mjs");
  const p = faktaWowProblems({ segments: EP031 });
  assert.ok(p.some((x) => /WOW/.test(x)), p.join("\n"));
  assert.ok(p.some((x) => /PAYOFF/.test(x)), p.join("\n"));
  // a wow fact the viewer could guess, or one pointing at no line, is refused too
  const guessable = faktaWowProblems({ segments: EP031, wow: [{ line: "ina", fact: "Bendera kita merah di atas putih di bawah", guessable: true, why: "semua orang Indonesia sudah tahu ini" }], payoff: { question: "Kok bisa mirip?", asks: "kok", answers: ["sing"] } });
  assert.ok(guessable.some((x) => /guessable/.test(x)), guessable.join("\n"));
  // the tebak's reveal must itself be a wow fact (no obvious maths)
  assert.ok(guessable.some((x) => /reveal/.test(x)), guessable.join("\n"));
});
test("2026-12-08 P-1208-a B3/B4/B5: a script with real wow facts and an answered hook passes", async () => {
  const { faktaWowProblems } = await import("../rules.mjs");
  const segs = [
    { id: "hook", part: "hook", say: "Bendera Polandia itu Merah Putih kita yang dibalik!" },
    { id: "kok", part: "hook", say: "Kok bisa mirip?" },
    { id: "majapahit", part: "context", say: "Merah putih kita asalnya dari panji Majapahit, tujuh ratus tahun lalu." },
    { id: "elang", part: "story", say: "Polandia ambil warnanya dari lambang elang putih di atas perisai merah." },
    { id: "tebak", part: "twist", say: "Coba tebak, negara mana yang protes?" },
    { id: "monaco", part: "twist", reveal: true, say: "MONACO, benderanya sama persis dengan punya kita!" },
    { id: "question", part: "question", say: "Kamu tim merah putih?" },
  ];
  const ok = faktaWowProblems({
    segments: segs,
    wow: [
      { line: "elang", fact: "Warna Polandia berasal dari elang putih di perisai merah", guessable: false, why: "orang tidak bisa menebak asal warnanya tanpa membaca sejarah lambang Polandia" },
      { line: "monaco", fact: "Monaco protes karena benderanya sama persis dengan Indonesia", guessable: false, why: "hampir tidak ada yang tahu Monaco pernah protes ke Indonesia soal bendera" },
    ],
    payoff: { question: "Kok bisa mirip?", asks: "kok", answers: ["majapahit", "elang"] },
  });
  assert.deepEqual(ok, []);
});
test("2026-12-08 P-1208-a B6: the format follows the topic shape", async () => {
  const { faktaShapeProblems } = await import("../rules.mjs");
  assert.deepEqual(faktaShapeProblems("history", ["MapZoomScene", "TimelineScene", "PaperScene"]), []);
  assert.equal(faktaShapeProblems("history", ["MapZoomScene", "PaperScene", "FaceScene"]).length, 1);
  assert.deepEqual(faktaShapeProblems("comparison", ["SplitScene", "MapZoomScene"]), []);
  assert.equal(faktaShapeProblems(undefined, ["SplitScene"]).length, 1); // SHAPE must be named
  assert.equal(faktaShapeProblems("weird", ["SplitScene"]).length, 1);
});

// Owner, 8 Dec 2026 ("Yes, use it" + notes): WOW facts must be new to the channel. The Ep031 rewrite revealed
// "MONAKO", but the Monaco flag twin was Ep018 (a winner): returning viewers are not surprised. A winner's TOPIC may
// come back; its WOW fact may not, unless a clearly new fact is added on top.
const EP018 = { ep: "Ep018", headline: "Bendera kita nyaris kembar sama Monako? Bendera Indonesia hampir sama persis dengan bendera Monako!",
  text: "Bendera Indonesia hampir sama persis dengan bendera Monako! Monako resmi memakainya sejak tahun 1881. Warna merah putih sudah dipakai sejak zaman Majapahit, abad ketiga belas! Kalau dibalik jadi bendera Polandia. Satu desain, tiga negara. Monaco flag adopted 4 April 1881, Grimaldi colours since 1339." };
const REWRITE = [
  { id: "hook", part: "hook", say: "Bendera Polandia itu persis Merah Putih kita, cuma kebalik!" },
  { id: "kok", part: "hook", say: "Kok bisa mirip banget?" },
  { id: "gula", part: "context", say: "Namanya gula kelapa, merah kayak gula aren, putih kayak kelapa!" },
  { id: "elang", part: "story", say: "Polandia beda cerita, warnanya dari lambang elang putih di atas perisai merah." },
  { id: "tebak", part: "twist", say: "Tapi coba tebak, siapa yang pernah protes?" },
  { id: "monako", part: "twist", reveal: true, say: "MONAKO, tahun 1952 mereka minta kita ganti bendera!" },
];
const REWRITE_WOW = [
  { line: "gula", fact: "Merah putih Majapahit dijuluki gula kelapa, merah gula aren dan putih kelapa", guessable: false, why: "julukan gula kelapa hampir nggak pernah diajarkan di sekolah" },
  { line: "elang", fact: "Warna Polandia berasal dari lambang elang putih di atas perisai merah", guessable: false, why: "asal warna Polandia butuh sejarah lambang negaranya" },
  { line: "monako", fact: "Monako minta Indonesia ganti bendera karena sama persis", guessable: false, why: "protes Monako hampir tidak diketahui orang" },
];
test("2026-12-08 owner F17: a reveal that a winner already told (Monaco twin, Ep018) is refused", async () => {
  const { faktaWowRepeats } = await import("../rules.mjs");
  const p = faktaWowRepeats({ segments: REWRITE, wow: REWRITE_WOW, earlier: [EP018] });
  assert.ok(p.some((x) => /MONAKO/.test(x) && /Ep018/.test(x)), p.join("\n"));
  // the new facts (gula kelapa, the eagle) are not flagged
  assert.ok(!p.some((x) => /WOW 1|WOW 2/.test(x)), p.join("\n"));
});
test("2026-12-08 owner F17: a WOW fact an earlier episode already told does not count; new facts on top are fine", async () => {
  const { faktaWowRepeats } = await import("../rules.mjs");
  const old = { ep: "Ep018", headline: "x", text: EP018.text };
  // only repeated WOW facts: refused
  const onlyOld = faktaWowRepeats({ segments: REWRITE, wow: [{ line: "elang", fact: "Bendera Monako resmi sejak tahun 1881, warna Grimaldi sejak 1339", guessable: false, why: "x x x x x" }], earlier: [old] });
  assert.ok(onlyOld.some((x) => /Ep018/.test(x) && /no WOW fact is new/.test(x)), onlyOld.join("\n"));
  // one repeated + one new: fine (a clearly new fact on top)
  const mixed = faktaWowRepeats({ segments: REWRITE.slice(0, 4), wow: [REWRITE_WOW[0], { line: "elang", fact: "Bendera Monako resmi sejak tahun 1881, warna Grimaldi sejak 1339", guessable: false, why: "x x x x x" }], earlier: [old] });
  assert.ok(!mixed.some((x) => /no WOW fact is new/.test(x)), mixed.join("\n"));
  // nothing earlier: nothing to repeat
  assert.deepEqual(faktaWowRepeats({ segments: REWRITE, wow: REWRITE_WOW, earlier: [] }), []);
});
test("2026-12-08 owner F18: years are spoken in full unless the decade is obvious from the line", async () => {
  const { faktaYearProblems } = await import("../rules.mjs");
  assert.equal(faktaYearProblems("MONAKO, tahun lima puluh dua mereka minta kita ganti bendera!").length, 1);
  assert.equal(faktaYearProblems("Tahun empat lima, arek-arek Surabaya nyobek bendera.").length, 1);
  assert.equal(faktaYearProblems("Tahun 52 Monako protes.").length, 1);
  assert.deepEqual(faktaYearProblems("Tahun seribu sembilan ratus lima puluh dua, Monako protes!"), []);
  assert.deepEqual(faktaYearProblems("Tahun dua ribu tiga, orang-orang pada nyoba bikin ulang kapalnya."), []);
  assert.deepEqual(faktaYearProblems("Lebih dari tujuh ratus tahun lalu, enam bulan penuh berlayar."), []);
  // the decade is obvious: a full year earlier in the same line
  assert.deepEqual(faktaYearProblems("Dari tahun seribu sembilan ratus empat puluh lima sampai tahun lima puluhan."), []);
});

test("2026-12-08 owner F17: a reveal word that an unrelated episode named (Malaysia in Ep011 Kalimantan) is not a repeat", async () => {
  const { faktaWowRepeats } = await import("../rules.mjs");
  const EP011 = { ep: "Ep011", headline: "Kalimantan, satu pulau tiga negara: Indonesia, Malaysia, Brunei",
    text: "Kalimantan pulau terbesar ketiga di dunia, dibagi tiga negara: Indonesia, Malaysia dan Brunei. Luasnya 743.330 km persegi." };
  const segs = [...REWRITE.slice(0, 5), { id: "malaysia", part: "twist", reveal: true, say: "MALAYSIA, di buku SEA Games bendera kita dicetak kebalik!" }];
  const wow = [REWRITE_WOW[0], REWRITE_WOW[1], { line: "malaysia", fact: "Tahun 2017 Malaysia salah cetak bendera Indonesia kebalik di buku SEA Games, jadi bendera Polandia", guessable: false, why: "x x x x x" }];
  assert.deepEqual(faktaWowRepeats({ segments: segs, wow, earlier: [EP011, EP018] }), []);
});

// Owner 8 Dec 2026, after Ep032 (Danau Matano): "the fact is rare, but the video didn't make it feel rare; isn't every
// lake like that?". A wow fact is framed with a contrast the viewer already knows, said and shown before the reveal.
const MATANO = [
  { id: "hook", part: "hook", say: "Hah? Ada danau di gunung yang dasarnya di bawah laut?" },
  { id: "toba", part: "context", say: "Danau Toba aja permukaannya sembilan ratus meter di atas laut." },
  { id: "tobabottom", part: "context", say: "Dasarnya pun masih empat ratus meter di atas laut." },
  { id: "matano", part: "twist", say: "Danau Matano juga di pegunungan, tapi dasarnya dua ratus meter di bawah laut!", reveal: true },
  { id: "today", part: "today", say: "Sekarang airnya masih jernih banget." },
  { id: "q", part: "question", say: "Kamu pernah ke Sulawesi?" },
];
const MATANO_WOW = { line: "matano", fact: "dasar Danau Matano dua ratus meter di bawah laut", guessable: false, why: "danau di gunung biasanya dasarnya tetap di atas laut" };
test("2026-12-08 owner Ep032 lesson: a wow fact framed with a known contrast before it, shown on screen, passes", async () => {
  const { faktaContrastProblems, faktaContrastOnScreen } = await import("../rules.mjs");
  const wow = [{ ...MATANO_WOW, contrast: { line: "tobabottom", known: "dasar Danau Toba masih empat ratus meter di atas laut", screen: "TOBA: +400 m" } }];
  assert.deepEqual(faktaContrastProblems({ segments: MATANO, wow }), []);
  assert.deepEqual(faktaContrastOnScreen(wow, `<Pill text="TOBA: +400 m" />`), []);
});
test("2026-12-08 owner Ep032 lesson: a wow fact without a contrast, or with the contrast after it, is refused", async () => {
  const { faktaContrastProblems } = await import("../rules.mjs");
  assert.match(faktaContrastProblems({ segments: MATANO, wow: [MATANO_WOW] }).join(" "), /contrast/);
  const late = [{ ...MATANO_WOW, contrast: { line: "today", known: "air danau biasanya keruh dan coklat", screen: "TOBA" } }];
  assert.match(faktaContrastProblems({ segments: MATANO, wow: late }).join(" "), /before/);
  const unsaid = [{ ...MATANO_WOW, contrast: { line: "toba", known: "Gunung Everest tinggi sekali di Nepal sana", screen: "EVEREST" } }];
  assert.match(faktaContrastProblems({ segments: MATANO, wow: unsaid }).join(" "), /does not say/);
  const noScreen = [{ ...MATANO_WOW, contrast: { line: "tobabottom", known: "dasar Danau Toba masih empat ratus meter di atas laut" } }];
  assert.match(faktaContrastProblems({ segments: MATANO, wow: noScreen }).join(" "), /screen/);
});
test("2026-12-08 owner Ep032 lesson: the contrast's on-screen text must really be in the episode", async () => {
  const { faktaContrastOnScreen } = await import("../rules.mjs");
  const wow = [{ ...MATANO_WOW, contrast: { line: "tobabottom", known: "x", screen: "TOBA: +400 m" } }];
  assert.match(faktaContrastOnScreen(wow, `<Pill text="MATANO -200 m" />`).join(" "), /not on screen/);
});

// P-1208-b item 3 (owner 8 Dec 2026): FaktaMantra 2/day only after 3 days of stock for 3 days in a row; until then all
// spare quota builds stock; the gate is REPORTED when it opens, never switched on without the owner's yes.
test("2026-12-08 P-1208-b: the Fakta 2/day gate opens after 3 days in a row with 3+ days of stock, counted once a day", async () => {
  const { faktaDoubleGate } = await import("../rules.mjs");
  let g = { streak: 0, date: "" };
  g = faktaDoubleGate({ prev: g, today: "2026-12-09", stockDays: 3 });
  assert.deepEqual([g.streak, g.open, g.opened], [1, false, false]);
  assert.equal(faktaDoubleGate({ prev: g, today: "2026-12-09", stockDays: 3 }).streak, 1); // same day: not counted twice
  g = faktaDoubleGate({ prev: g, today: "2026-12-10", stockDays: 4 });
  g = faktaDoubleGate({ prev: g, today: "2026-12-11", stockDays: 3 });
  assert.deepEqual([g.streak, g.open, g.opened], [3, true, true]); // opened today: report once
  g = faktaDoubleGate({ prev: g, today: "2026-12-12", stockDays: 3 });
  assert.deepEqual([g.streak, g.open, g.opened], [4, true, false]);
  assert.deepEqual(faktaDoubleGate({ prev: g, today: "2026-12-13", stockDays: 2 }).streak, 0); // a short day resets
  assert.equal(faktaDoubleGate({ prev: { streak: 2, date: "2026-12-09" }, today: "2026-12-11", stockDays: 3 }).streak, 1); // a missed day breaks the row
});
test("2026-12-08 P-1208-b: until the gate, spare quota builds Fakta stock up to 3 days (was 2)", async () => {
  const { faktaStockRound, faktaFallbackAllowed } = await import("../rules.mjs");
  assert.equal(faktaStockRound({ level: 2, used: { "gemini-3.1-flash-tts-preview": 4 }, whatifPaused: true }).make, true);
  assert.equal(faktaStockRound({ level: 3, used: {}, whatifPaused: true }).make, false);
  assert.equal(faktaFallbackAllowed({ test: false, whatifPaused: true, ahead: 2, round: 2, level: 2 }), true);
  assert.equal(faktaFallbackAllowed({ test: false, whatifPaused: false, ahead: 2, round: 2, level: 3 }), false);
});

test("2026-12-08 P-1208-b: a long-form compilation is never matched to a Short's Uploads row (same publish day)", async () => {
  const { findVideo } = await import("../rules.mjs");
  const row = { title: "Mexico's kid DROPPED THE EAGLE", date: "2026-12-12", link: "" };
  const short = { id: "short1", title: "Mexico kid dropped the eagle (renamed)", publishedAt: "2026-12-12T11:30:00Z", privacy: "public", durationSec: 58 };
  const comp = { id: "comp1", title: "Flag Family: This Week's Top 7", publishedAt: "2026-12-12T03:00:00Z", privacy: "public", durationSec: 550 };
  // the Short's title differs on YouTube, so the publish day decides: the compilation must not count
  assert.equal(findVideo([comp, short], row).video?.id, "short1");
  // only the compilation that day: no match (never the compilation)
  assert.equal(findVideo([comp], row).video, null);
  // a compilation with the same title as a row is still not a Short
  assert.equal(findVideo([{ ...comp, title: row.title }], row).video, null);
  // videos without a known length still match as before
  assert.equal(findVideo([{ ...short, durationSec: undefined }], row).video?.id, "short1");
});

test("2026-12-08 expectation for a workflow not pushed yet: a 404 on its runs means 'not met yet', not a failed check", async () => {
  const { runOkMet } = await import("../rules.mjs");
  const after = "2026-12-12T03:00:00.000Z";
  assert.equal(runOkMet({ runs: null, error: new Error("GitHub GET /actions/workflows/compilation.yml/runs?per_page=20: HTTP 404 Not Found"), after }), false);
  assert.throws(() => runOkMet({ runs: null, error: new Error("GitHub GET /x: HTTP 500"), after }), /HTTP 500/);
  assert.equal(runOkMet({ runs: [{ created_at: "2026-12-12T03:10:00Z", conclusion: "success" }], after }), true);
  assert.equal(runOkMet({ runs: [{ created_at: "2026-12-11T03:10:00Z", conclusion: "success" }, { created_at: "2026-12-12T03:10:00Z", conclusion: "failure" }], after }), false);
});

test("2026-12-08 tracking run 48072697041: a one-off YouTube HTTP 500 is retried (twice, with a wait), a quota or auth error is not", async () => {
  const { googleRetryWait } = await import("../rules.mjs");
  assert.ok(googleRetryWait(500, 0) > 0);
  assert.ok(googleRetryWait(503, 1) > googleRetryWait(503, 0));
  assert.equal(googleRetryWait(500, 2), null);
  for (const s of [400, 401, 403, 404, 429]) assert.equal(googleRetryWait(s, 0), null);
});

test("2026-12-09 owner Bogor v2 verdict 'kurang SERU': every wow line and the reveal get fast visual changes, a big moment and an SFX hit", async () => {
  const { faktaEnergyProblems } = await import("../rules.mjs");
  const lines = [{ id: "hook", start: 0, end: 2 }, { id: "wow", start: 10, end: 13 }, { id: "reveal", start: 20, end: 22 }];
  const good = {
    lines, wowIds: ["wow"],
    beats: [{ t: 10.1, why: "Pill \"x\"" }, { t: 11.5, why: "Stamp \"WAH!\"" }, { t: 20, why: "SplitScene starts" }, { t: 21, why: "overlay move" }],
    sfx: [{ at: 11.5, name: "impact" }, { at: 20, name: "ding" }],
  };
  assert.deepEqual(faktaEnergyProblems(good), []);
  // flat wow line: one pill, no big moment, no hit
  const flat = faktaEnergyProblems({ ...good, beats: [{ t: 10.1, why: "Pill \"x\"" }, ...good.beats.slice(2)], sfx: [{ at: 20, name: "ding" }] });
  assert.equal(flat.length, 3);
  assert.ok(flat.every((p) => /wow/.test(p)));
  // a wow id that is not in the timing is reported, not ignored
  assert.equal(faktaEnergyProblems({ ...good, wowIds: ["nope"] }).length, 1);
});

test("2026-12-09 Ep033 resume: the door asks no Gemini quota for a stopped episode whose voice is done (step 5+, not a redo)", async () => {
  const { resumeGeminiNeed } = await import("../rules.mjs");
  assert.equal(resumeGeminiNeed({ episode: "Ep033", step: 5, status: "check-needed", redo: false }), 0);
  assert.equal(resumeGeminiNeed({ episode: "Ep033", step: 3, status: "waiting-quota" }), 2);
  assert.equal(resumeGeminiNeed({ episode: "Ep030", step: 5, status: "check-needed", redo: true }), 5); // a redo may re-voice
  assert.equal(resumeGeminiNeed({ episode: "Ep034", step: 2, status: "check-needed" }), 5);
  assert.equal(resumeGeminiNeed(null), 5); // a new episode
});

test("2026-12-10 Ep033 redo stopped ONLY on the picture check (voice 12/12 passed): the door asks no Gemini quota", async () => {
  // run 48351619334: every check passed except "the same picture for 18.5 s"; voice A was at 0 until 15:00 WIB and
  // the door refused the re-render (it budgeted 5 requests for any redo), with the owner's 16:00 WIB deadline.
  const { resumeGeminiNeed } = await import("../rules.mjs");
  const st = { episode: "Ep033", step: 5, status: "check-needed", redo: true, reason: "workflow check: picture: the same picture for 18.5 s (max 9 s) (ci/video-looks.mjs)" };
  assert.equal(resumeGeminiNeed(st), 0);
  assert.equal(resumeGeminiNeed({ ...st, reason: "workflow check: scene variety: only 3 looks" }), 0);
  // anything that may touch the voice still budgets a full redo
  assert.equal(resumeGeminiNeed({ ...st, reason: "workflow check: voice: line 8 not matched" }), 5);
  assert.equal(resumeGeminiNeed({ ...st, reason: "workflow check: picture: x; voice: y" }), 5);
  assert.equal(resumeGeminiNeed({ ...st, reason: "" }), 5);
  assert.equal(resumeGeminiNeed({ ...st, step: 3 }), 5);
});

test("2026-12-09 gate Q2: Indonesian number words are read as numbers", async () => {
  const { idNumbers } = await import("../rules.mjs");
  assert.deepEqual(idNumbers("umurnya minimal enam puluh tujuh ribu tahun!"), [67000]);
  assert.deepEqual(idNumbers("cuma sekitar dua puluh ribu tahun"), [20000]);
  assert.deepEqual(idNumbers("Tiga sampai empat kali lebih tua!"), [3, 4]);
  assert.deepEqual(idNumbers("seribu sembilan ratus empat puluh lima, dan 1.200 km"), [1945, 1200]);
  assert.deepEqual(idNumbers("sebelas pulau dan seratus dua belas orang"), [11, 112]);
  assert.deepEqual(idNumbers("Wah, gila ya!"), []);
});

test("2026-12-09 owner Ep033: a tebak whose answer can be computed from what was already said is refused (Q2)", async () => {
  const { faktaTebakComputable } = await import("../rules.mjs");
  const ep033 = [
    { id: "umur", say: "Hasilnya, umur cap tangan itu minimal enam puluh tujuh ribu tahun!" },
    { id: "prancis", say: "Gua Lascaux di Prancis yang terkenal itu cuma sekitar dua puluh ribu tahun." },
    { id: "tebak", say: "Coba tebak, kita lebih tua berapa kali?" },
    { id: "reveal", reveal: true, say: "Tiga sampai empat kali lebih tua!" },
  ];
  const p = faktaTebakComputable(ep033);
  assert.ok(p.length >= 1 && p.some((x) => /computed|hitung/i.test(x)), p.join(" | "));
  // a real surprise: the answer is new information, nothing to compute it from
  const ok = [
    { id: "a", say: "Cap tangan ini umurnya minimal enam puluh tujuh ribu tahun." },
    { id: "tebak", say: "Coba tebak, cat merahnya dibuat dari apa?" },
    { id: "reveal", reveal: true, say: "Dari batu oker yang ditumbuk halus!" },
  ];
  assert.deepEqual(faktaTebakComputable(ok), []);
  // a difference question with both numbers given is computable too
  const diff = [
    { id: "a", say: "Bogor dibuka tahun seribu delapan ratus tujuh belas." },
    { id: "b", say: "Singapura tahun seribu delapan ratus lima puluh sembilan." },
    { id: "tebak", say: "Coba tebak, selisihnya berapa tahun?" },
    { id: "reveal", reveal: true, say: "Empat puluh dua tahun!" },
  ];
  assert.ok(faktaTebakComputable(diff).length >= 1);
});

test("2026-12-09 owner Ep033: the opening reaction is one quick word flowing into the hook (Q1)", async () => {
  const { faktaOpeningProblems, faktaOpeningTiming } = await import("../rules.mjs");
  assert.deepEqual(faktaOpeningProblems([{ id: "hook", say: "Hah?! Tau gak sih, cap tangan tertua di dunia ada di Indonesia?!" }]), []);
  assert.deepEqual(faktaOpeningProblems([{ id: "hook", say: "Tau gak sih, cap tangan tertua di dunia ada di Indonesia?!" }]), []); // no reaction is fine
  assert.equal(faktaOpeningProblems([{ id: "hook", say: "Haaaah?! Tau gak sih, ada yang aneh?!" }]).length, 1); // drawn out
  assert.equal(faktaOpeningProblems([{ id: "hook", say: "Hah... Tau gak sih, ada yang aneh?!" }]).length, 1); // trailing pause
  assert.equal(faktaOpeningProblems([{ id: "hook", say: "Hah?!" }, { id: "h2", say: "Tau gak sih?" }]).length, 1); // alone on its line
  assert.equal(faktaOpeningProblems([{ id: "hook", say: "Wah gila banget sih?! Tau gak, ada yang aneh?!" }]).length, 1); // too long
  // timing on the real voice: the reaction word at most 0.6 s, then the hook within 0.3 s
  const w = (text, a, b) => ({ text, startMs: a, endMs: b });
  assert.deepEqual(faktaOpeningTiming([w("Hah?!", 0, 420), w("Tau", 560, 700)]), []);
  assert.equal(faktaOpeningTiming([w("Hah?", 0, 900), w("Tau", 1000, 1200)]).length, 1);
  assert.equal(faktaOpeningTiming([w("Hah?", 0, 400), w("Tau", 1100, 1300)]).length, 1);
  assert.deepEqual(faktaOpeningTiming([w("Tau", 0, 300), w("gak", 320, 500)]), []); // no reaction word
});

test("2026-12-09 owner Ep033: labels sit on the layout grid, never in a random corner (Q5)", async () => {
  const { faktaLayoutProblems } = await import("../rules.mjs");
  const o = (name, x, y, from = 0, to = 2, text = "X") => ({ name, props: { x, y, from, to }, text });
  // Ep033's overlays: centred, or a symmetric pair on the same row
  assert.deepEqual(faktaLayoutProblems([o("Headline", 540, 230), o("Pill", 540, 200), o("Stamp", 540, 1180), o("Pill", 300, 1300, 5, 8), o("Pill", 780, 1300, 5.2, 8), o("Stamp", 540, 560)]), []);
  assert.equal(faktaLayoutProblems([o("Pill", 140, 200)]).length, 1); // a lone pill near the left edge
  assert.equal(faktaLayoutProblems([o("Pill", 540, 800)]).length, 1); // over the subject (picture band)
  assert.equal(faktaLayoutProblems([o("Stamp", 540, 1560)]).length, 1); // in the bottom 20 %
  assert.equal(faktaLayoutProblems([o("Pill", 300, 1300, 0, 2), o("Pill", 700, 1300, 0, 2)]).length, 2); // pair not symmetric
  assert.deepEqual(faktaLayoutProblems([o("MapLabel", 140, 800)]), []); // map labels follow their pin
});

test("2026-12-09 owner quality gate: scored key frames, every item >= 4, rebuilds <= 2 (Q8, Q10)", async () => {
  const { gateProblems, GATE_ITEMS } = await import("../rules.mjs");
  assert.deepEqual(GATE_ITEMS, ["prop", "background", "layout", "polish", "words"]);
  const f = (t, kind, s = 5) => ({ t, kind, scores: { prop: s, background: s, layout: s, polish: s, words: s } });
  const good = { pass: true, rebuilds: 1, frames: [f(0.4, "hook"), f(3, "every3s"), f(6, "wow"), f(9, "every3s"), f(12, "tebak"), f(14, "reveal"), f(17, "every3s"), f(19.5, "ending")] };
  assert.deepEqual(gateProblems(good, 20), []);
  assert.ok(gateProblems(undefined, 20).some((p) => /no "gate"/.test(p)));
  assert.ok(gateProblems({ ...good, frames: good.frames.map((x, i) => (i === 2 ? f(6, "wow", 3) : x)) }, 20).some((p) => /6(\.0)? s.*below 4/.test(p)));
  assert.ok(gateProblems({ ...good, frames: good.frames.filter((x) => x.kind !== "reveal") }, 20).some((p) => /reveal/.test(p)));
  assert.ok(gateProblems({ ...good, frames: good.frames.filter((x) => x.t !== 9) }, 20).some((p) => /gap/.test(p)));
  assert.ok(gateProblems({ ...good, frames: [...good.frames.slice(0, 1), { t: 2, kind: "every3s", scores: { prop: 5 } }, ...good.frames.slice(1)] }, 20).some((p) => /background/.test(p)));
  assert.ok(gateProblems({ ...good, pass: false }, 20).some((p) => /pass/.test(p)));
  // the workflow's own measurement fails a frame Claude scored well (a flat panel)
  assert.ok(gateProblems(good, 20, [{ t: 7.5, problems: ["flat or empty background: 80%"] }]).some((p) => /7\.5 s.*flat/.test(p)));
});

test("2026-12-09 owner Ep033 redo: a redo never replaces the queued video within 2 h of its publish time (the old one stays as the fallback)", async () => {
  const { redoTooLate } = await import("../rules.mjs");
  const pub = "2026-12-10T18:00:00+07:00";
  assert.equal(redoTooLate({ publishAt: pub, now: new Date("2026-12-10T15:59:00+07:00") }), false);
  assert.equal(redoTooLate({ publishAt: pub, now: new Date("2026-12-10T16:00:01+07:00") }), true);
  assert.equal(redoTooLate({ publishAt: pub, now: new Date("2026-12-10T19:00:00+07:00") }), true);
  assert.equal(redoTooLate({ publishAt: "", now: new Date() }), false); // unknown publish time: not blocked here
});

test("2026-12-09 owner: an emergency FaktaMantra episode uses voice B first (voice A stays for the dailies)", async () => {
  const { faktaVoiceModel, FAKTA_FALLBACK_MODEL, FAKTA_MAIN_MODEL } = await import("../rules.mjs");
  assert.equal(faktaVoiceModel({ left31: 10, left38: 8, preferB: true }).model, FAKTA_FALLBACK_MODEL);
  assert.equal(faktaVoiceModel({ left31: 10, left38: 2, preferB: true }).model, FAKTA_MAIN_MODEL); // B short: A as usual
  assert.equal(faktaVoiceModel({ left31: 10, left38: 8 }).model, FAKTA_MAIN_MODEL); // normal episodes unchanged
  assert.equal(faktaVoiceModel({ chosen: FAKTA_MAIN_MODEL, left31: 10, left38: 8, preferB: true }).model, FAKTA_MAIN_MODEL); // kept
});

test("2026-12-09 owner: FaktaMantra emergency episodes come first once voice B is proven (before stock and the compilation)", async () => {
  const { faktaEmergencyRound } = await import("../rules.mjs");
  const base = { emergency: 0, voiceBProven: true, left38: 8, test: false, whatifPaused: true };
  assert.equal(faktaEmergencyRound(base).make, true);
  assert.equal(faktaEmergencyRound({ ...base, voiceBProven: false }).make, false);
  assert.equal(faktaEmergencyRound({ ...base, left38: 3 }).make, false);
  assert.equal(faktaEmergencyRound({ ...base, emergency: 2 }).make, false);
  assert.equal(faktaEmergencyRound({ ...base, emergency: 1 }).make, true);
  assert.equal(faktaEmergencyRound({ ...base, test: true }).make, false);
  assert.equal(faktaEmergencyRound({ ...base, whatifPaused: false }).make, false);
});

test("2026-12-10 voice B suspended (ad-libs at the start of takes parked Ep034, 11 Dec uncovered): no automatic voice B; emergency episode with voice A", async () => {
  // owner 10 Dec 19:20: "until its ad-lib problem is fixed and proven, don't use it as the automatic fallback for
  // daily episodes"; "build the first emergency episode with voice A when quota allows". Switch: FAKTA_VOICE_B (off).
  const { faktaFallbackAllowed, faktaEmergencyRound } = await import("../rules.mjs");
  const base = { test: false, whatifPaused: true, ahead: 0, round: 1, level: 0 };
  assert.equal(faktaFallbackAllowed({ ...base, voiceB: "off" }), false);
  assert.equal(faktaFallbackAllowed({ ...base, voiceB: "on" }), true);
  const er = { emergency: 0, voiceBProven: true, left38: 6, whatifPaused: true };
  // voice B off: voice A when it has an episode's worth left, else nothing
  assert.deepEqual(pick(faktaEmergencyRound({ ...er, voiceB: "off", left31: 6 })), { make: true, voice: "A" });
  assert.deepEqual(pick(faktaEmergencyRound({ ...er, voiceB: "off", left31: 3 })), { make: false, voice: undefined });
  // voice B on (after a proven fix): B first, as before; A when B is short
  assert.deepEqual(pick(faktaEmergencyRound({ ...er, voiceB: "on", left31: 6 })), { make: true, voice: "B" });
  assert.deepEqual(pick(faktaEmergencyRound({ ...er, voiceB: "on", left38: 2, left31: 6 })), { make: true, voice: "A" });
  // the stock round never takes voice B's idle quota while B is off
  const { faktaStockRound, FAKTA_MAIN_MODEL: M, FAKTA_FALLBACK_MODEL: F } = await import("../rules.mjs");
  assert.equal(faktaStockRound({ level: 0, used: { [M]: 8, [F]: 0 }, whatifPaused: true, voiceB: "off" }).make, false);
  assert.equal(faktaStockRound({ level: 0, used: { [M]: 8, [F]: 0 }, whatifPaused: true, voiceB: "on" }).viaFallback, true);
  // unchanged: tests and the target
  assert.equal(faktaEmergencyRound({ ...er, voiceB: "off", left31: 10, test: true }).make, false);
  assert.equal(faktaEmergencyRound({ ...er, voiceB: "off", left31: 10, emergency: 2 }).make, false);
});
const pick = (r) => ({ make: r.make, voice: r.voice });

import { playlistAddAlreadyDone } from "../rules.mjs";
test("13 Dec 2026: playlist add answering 409 alreadyExists counts as added (run 49117410151 stopped on it)", () => {
  assert.equal(playlistAddAlreadyDone(409, "alreadyExists"), true);
  assert.equal(playlistAddAlreadyDone(404, "playlistNotFound"), false);
  assert.equal(playlistAddAlreadyDone(500, ""), false);
});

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
  assert.equal(testStockOk("fakta", 2), true);
  assert.equal(testStockOk("countryballs", 0), true);
});

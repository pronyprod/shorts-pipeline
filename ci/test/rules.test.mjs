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
  const ok = canMakeDeadline(bogor, "fakta", T("2026-12-06T17:45:00Z"));
  assert.equal(ok.ok, true);
  assert.equal(ok.waits, true);
  const late = canMakeDeadline({ ...bogor, publishAt: "2026-12-07T16:00:00+07:00" }, "fakta", T("2026-12-06T17:45:00Z"));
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

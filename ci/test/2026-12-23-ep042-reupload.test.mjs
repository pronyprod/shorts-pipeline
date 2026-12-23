// 23 Dec 2026: FaktaMantra Ep042 stayed at 0 views. Owner: "set the old video private and upload it again once as a
// new video with a fresh title and hook ... if another video gets 0 views, investigate the cause instead of re-uploading."
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { privateStatus, ZERO_VIEWS_ACTION, zeroViews } from "../rules.mjs";

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const row = (ep, day, t, status = "Ready") => { const r = Array(20).fill(""); r[0] = "Fakta Unik"; r[1] = ep; r[4] = "t"; r[9] = status; r[10] = day; r[19] = t; return r; };

test("making a video private keeps its other settings and drops any publish time", () => {
  const st = { privacyStatus: "public", license: "youtube", embeddable: true, publicStatsViewable: true, selfDeclaredMadeForKids: false, madeForKids: false, publishAt: "2026-12-26T11:00:00Z", uploadStatus: "processed" };
  assert.deepEqual(privateStatus(st), { privacyStatus: "private", license: "youtube", embeddable: true, publicStatsViewable: true, selfDeclaredMadeForKids: false });
  assert.equal(privateStatus({ ...st, containsSyntheticMedia: true }).containsSyntheticMedia, true);
  assert.ok(src("youtube.mjs").includes("privateStatus(v.status)"), "the redo cleanup uses the same fields");
});

test("a removed (re-uploaded) episode is not reported for 0 views again", () => {
  const now = new Date("2026-12-23T03:00:00Z");
  assert.deepEqual(zeroViews([row("Ep042", "2026-12-18", "0 @49h", "Removed (re-upload: 0 views, 23 Dec)")], now), []);
  assert.equal(zeroViews([row("Ep042", "2026-12-18", "0 @49h")], now).length, 1);
});

test("the next 0-view video gets a cause investigation, not a re-upload", () => {
  assert.match(ZERO_VIEWS_ACTION, /investigat/i);
  assert.doesNotMatch(ZERO_VIEWS_ACTION, /upload it again/i);
  assert.ok(src("doctor.mjs").includes("ZERO_VIEWS_ACTION"));
});

test("making a public video private on the laptop needs the owner's words", () => {
  const s = src("youtube.mjs");
  assert.ok(s.includes('cmd === "make-private"'));
  assert.ok(s.includes('opt("owner-ok")'), "refuses without --owner-ok");
});

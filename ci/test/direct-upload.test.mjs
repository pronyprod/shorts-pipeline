// 16-18 Dec 2026: Zapier did not upload three queued videos (FaktaMantra had nothing on 16 and 17 Dec). Owner 21 Dec:
// every channel uploads directly through the YouTube API (UPLOAD_PATH=api), Zapier only as a fallback, never twice.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { existingUpload, uploadAction, uploadRecord, uploadStuck, watchdogSince } from "../rules.mjs";
import { CHANNELS } from "../sheet.mjs";

const src = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
const now = Date.parse("2026-12-21T10:00:00Z");
const at = "2026-12-22T18:00:00+07:00";
const act = (record, o = {}) => uploadAction({ record, at, now, mode: "api", ...o });

test("a new row is uploaded directly; an uploaded or handed-over row never again", () => {
  assert.equal(act("").do, "upload");
  assert.equal(act("api abcdefghijk 2026-12-21T09:00:00Z").do, "done");
  assert.equal(act("found abcdefghijk 2026-12-21T09:00:00Z").do, "done");
  assert.equal(act("zapier 2026-12-21T09:00:00Z").do, "done");
  assert.equal(act("some text a person typed").do, "done", "unknown text: never risk a second upload");
});
test("two jobs at once: a fresh claim blocks the other; a dead claim counts as a failed try", () => {
  assert.equal(act("claim run1-ab 1 2026-12-21T09:50:00Z").do, "busy");
  assert.deepEqual(act("claim run1-ab 1 2026-12-21T09:00:00Z"), { do: "upload", tries: 1 });
});
test("Zapier is the fallback: after 2 failed tries, or 1 when the slot is under 4 h away, or with the switch off", () => {
  assert.deepEqual(act("failed 1 2026-12-21T09:00:00Z HTTP 503"), { do: "upload", tries: 1 });
  assert.equal(act("failed 2 2026-12-21T09:00:00Z HTTP 503").do, "zapier");
  assert.equal(act("failed 1 2026-12-21T09:00:00Z HTTP 503", { at: "2026-12-21T19:30:00+07:00" }).do, "zapier");
  assert.equal(act("", { mode: "zapier" }).do, "zapier");
  assert.equal(act("", { mode: "" }).do, "zapier", "variable missing: the old path");
  assert.equal(act("api abcdefghijk 2026-12-21T09:00:00Z", { mode: "zapier" }).do, "done");
});
test("records are read back exactly", () => {
  assert.deepEqual(uploadRecord("api abcdefghijk 2026-12-21T09:00:00Z"), { kind: "api", id: "abcdefghijk", ms: Date.parse("2026-12-21T09:00:00Z") });
  assert.equal(uploadRecord("").kind, "");
});

const v = (o) => ({ id: "x", title: "Kota Ini", privacy: "private", publishAt: "2026-12-22T11:00:00Z", snippetAt: "2026-12-20T02:00:00Z", ...o });
const row = { ep: "Ep046", title: "Kota Ini", at, added: "2026-12-21 16:30 (Claude)" };
test("already on the channel (Zapier was only late, a re-queued episode): found, not uploaded again", () => {
  assert.equal(existingUpload([v({})], row, [row])?.id, "x", "uploaded a day before the row was re-queued");
  assert.equal(existingUpload([v({ publishAt: null })], row, [row]), null, "a private draft is not an upload");
  assert.equal(existingUpload([v({ title: "Lain", publishAt: "2026-12-22T11:00:00Z" })], row, [row]), null, "another video in the same slot is not this one");
});
test("a redo: the OLD upload with the same title does not count, the new one does", () => {
  const rows = [{ ep: "Ep046 (REMOVED 21 Dec, owner: fixed version, new upload)", title: "Kota Ini", at: "", added: "2026-12-20 08:00 (Claude)" }, row];
  assert.equal(existingUpload([v({})], row, rows), null);
  assert.equal(existingUpload([v({ snippetAt: "2026-12-21T09:40:00Z" })], row, rows)?.id, "x");
});
test("the watchdog counts Zapier's 3 hours from the hand-over; rows the direct upload still owns are not 'throttled'", () => {
  const added = "2026-12-21 08:00 (Claude)";
  assert.equal(watchdogSince({ added, record: "zapier 2026-12-21T09:00:00Z" }), Date.parse("2026-12-21T09:00:00Z"));
  assert.equal(watchdogSince({ added, record: "failed 1 2026-12-21T09:00:00Z x" }), null);
  assert.equal(watchdogSince({ added, record: "" }), null);
  assert.equal(watchdogSince({ added, record: "zapier" }), Date.parse("2026-12-21T01:00:00Z"));
});
test("the doctor reports a row that is still not uploaded after 2 hours", () => {
  assert.equal(uploadStuck({ added: "2026-12-21 14:00 (Claude)", record: "failed 1 2026-12-21T09:00:00Z x", at, now }), true);
  assert.equal(uploadStuck({ added: "2026-12-21 16:30 (Claude)", record: "", at, now }), false);
  assert.equal(uploadStuck({ added: "2026-12-21 08:00 (Claude)", record: "api abcdefghijk 2026-12-21T09:00:00Z", at, now }), false);
});
test("Zapier never sees a direct-upload row: the queue tab is not the tab Zapier watches", () => {
  for (const [k, c] of Object.entries(CHANNELS)) {
    assert.ok(c.zapierTab && c.queueTab !== c.zapierTab, k);
  }
  const q = src("ci/yt-queue.mjs");
  assert.match(q, /existingUpload\(/);
  assert.ok(q.indexOf("existingUpload(") < q.indexOf("yt-upload.mjs\""), "the channel is checked before the upload");
});
test("the upload step runs after every place that queues a row, and hourly", () => {
  for (const f of ["episode", "queue-later", "health"]) {
    const y = src(`.github/workflows/${f}.yml`);
    assert.match(y, /ci\/yt-queue\.mjs/, f);
    assert.match(y, /YT_REFRESH_FAKTA/, f);
    assert.match(y, /UPLOAD_PATH/, f);
  }
});
test("dailies keep what worked with Zapier: Comedy for Country Flux, Education for FaktaMantra", () => {
  const q = src("ci/yt-queue.mjs");
  assert.match(q, /countryballs: "23"/);
  assert.match(q, /fakta: "27"/);
});

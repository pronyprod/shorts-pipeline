// 18-20 Dec 2026: FaktaMantra's stock fell to 0 and 22 Dec had nothing. GitHub started every evening run after midnight
// (01:35-02:02 WIB) and a late run skipped itself when TODAY was queued, so three days of voice A quota (30 requests)
// went unused; on 21 Dec 03:38 the weekly self-test then used voice A with 0 days of stock. The doctor said "all fine".
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { emergencyFirst, emptyTomorrow, faktaStockCatchup, lateRunSkip, testStockOk, zeroViews } from "../rules.mjs";

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("20 Dec 01:35: late run, today queued but 0 days ahead: it makes an episode", () => {
  assert.equal(lateRunSkip({ scheduled: true, test: false, lateNight: true, needed: false, level: 0 }), false);
  assert.equal(lateRunSkip({ scheduled: true, test: false, lateNight: true, needed: false, level: 1 }), false);
});
test("a late run still makes nothing once 2 days are ready (no double episode, no Claude spend)", () => {
  assert.equal(lateRunSkip({ scheduled: true, test: false, lateNight: true, needed: false, level: 2 }), true);
  assert.equal(lateRunSkip({ scheduled: false, test: false, lateNight: true, needed: false, level: 5 }), false, "a manual run always runs");
  assert.equal(lateRunSkip({ scheduled: true, test: false, lateNight: false, needed: false, level: 5 }), false);
  assert.equal(lateRunSkip({ scheduled: true, test: false, lateNight: true, needed: true, level: 5 }), false);
});

test("stock catch-up: after the 15:00 reset spare voice A builds stock even when tomorrow is covered", () => {
  const b = { level: 1, emergency: 0, left31: 10, hour: 15.2 };
  assert.equal(faktaStockCatchup(b).start, true);
  assert.equal(faktaStockCatchup({ ...b, hour: 1 }).start, true, "the same quota day until 06:00");
  assert.equal(faktaStockCatchup({ ...b, hour: 10 }).start, false, "before the reset the requests are kept for the daily");
  assert.equal(faktaStockCatchup({ ...b, left31: 5 }).start, false, "4 for the episode + 2 spare");
  assert.equal(faktaStockCatchup({ ...b, level: 2 }).start, true, "2 days of stock but no emergency episode yet");
  assert.equal(faktaStockCatchup({ ...b, level: 2, emergency: 1 }).start, false);
});

test("FaktaMantra tests wait for 2 days of stock AND one emergency episode", () => {
  assert.equal(testStockOk("fakta", 2, 0), false);
  assert.equal(testStockOk("fakta", 1, 1), false);
  assert.equal(testStockOk("fakta", 2, 1), true);
  assert.equal(testStockOk("countryballs", 0, 0), true);
});

test("the round-2 plan: stock to 2 days first, then the emergency episode; self-tests are held back too", () => {
  const s = src("stock.mjs");
  assert.match(s, /channel === "fakta" && level\(channel\) >= FAKTA_STOCK_MIN\)/);
  assert.match(s, /"test-waits"/);
  assert.match(s, /lateRunSkip\(/);
  assert.match(src("health.mjs"), /faktaStockCatchup\(/);
});

test("21 Dec 08:25: nothing for tomorrow is a doctor problem, not 'all checks fine'", () => {
  assert.match(emptyTomorrow({ name: "FaktaMantra", day: "2026-12-22", covered: false, hour: 17.2 }), /nothing for 2026-12-22/);
  assert.equal(emptyTomorrow({ name: "FaktaMantra", day: "2026-12-22", covered: false, hour: 9 }), "", "the cloud waits for the afternoon run before it emails");
  assert.match(emptyTomorrow({ name: "FaktaMantra", day: "2026-12-22", covered: false, hour: 9, local: true }), /nothing for/, "a session always sees it");
  assert.equal(emptyTomorrow({ name: "FaktaMantra", day: "2026-12-22", covered: true, hour: 20, local: true }), "");
  assert.match(src("doctor.mjs"), /emptyTomorrow\(/);
});

test("Ep042: a public video with 0 views after two days is reported", () => {
  const row = (ep, date, exact) => ["Fakta Unik", ep, "", "", "Kota hantu", "", "", "", "", "Ready", date, "", "https://youtube.com/shorts/idGbCD3FGdM", "", "", "", "", "", "18:00", exact];
  const now = new Date("2026-12-21T01:30:00Z");
  assert.deepEqual(zeroViews([row("Ep042", "2026-12-18", "0 @49h"), row("Ep041", "2026-12-17", "1120 @48h")], now).map((z) => z.episode), ["Ep042"]);
  assert.deepEqual(zeroViews([row("Ep042", "2026-12-01", "0 @49h")], now), [], "old rows are not reported again");
});
test("21 Dec, 2 days of stock and no emergency episode: the FIRST round makes the emergency episode, not a third day", () => {
  const b = { channel: "fakta", test: false, stockOn: true, ahead: 1, level: 2, emergency: 0, left31: 10 };
  assert.equal(emergencyFirst(b), true);
  assert.equal(emergencyFirst({ ...b, level: 1 }), false, "stock to 2 days comes first");
  assert.equal(emergencyFirst({ ...b, ahead: 0 }), false, "tomorrow comes first");
  assert.equal(emergencyFirst({ ...b, emergency: 1 }), false);
  assert.equal(emergencyFirst({ ...b, left31: 3 }), false);
  assert.equal(emergencyFirst({ ...b, channel: "countryballs" }), false);
  const s = src("stock.mjs");
  assert.ok(s.indexOf("emergencyFirst({") > 0 && s.indexOf("emergencyFirst({") < s.indexOf('decide(true, "daily"'), "decided in round 1, before the usual episode");
});

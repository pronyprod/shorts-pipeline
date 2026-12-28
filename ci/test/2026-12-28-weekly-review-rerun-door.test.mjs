// 2026-12-28: the 27 Dec weekly review (run 52078754299) failed at the allowed-files check; the autofix (7f502e9) fixed
// the instructions but nothing started the review again, and the door had no way to start it. The door now has
// `review`: pre-flight (no review, episode or Reels run going, no Claude limit), then it starts the weekly review.
import assert from "node:assert/strict";
import { test } from "node:test";
import { dispatchBadOptions, reviewPreflight } from "../rules.mjs";

test("2026-12-28 weekly review rerun goes through the door with a pre-flight", () => {
  assert.deepEqual(dispatchBadOptions("review", ["--test"]), []);
  assert.deepEqual(dispatchBadOptions("review", ["--live"]), ["--live"]);
  assert.deepEqual(reviewPreflight({ reviewBusy: 0, episodeBusy: 0, reelsBusy: 0, limit: null }), []);
  const p = reviewPreflight({ reviewBusy: 1, episodeBusy: 2, reelsBusy: 1, limit: { until: "2026-12-28T10:00:00Z" } });
  assert.equal(p.length, 4);
  assert.match(p.join(" "), /review run/);
  assert.match(p.join(" "), /episode run/);
  assert.match(p.join(" "), /Reels run/);
  assert.match(p.join(" "), /Claude usage limit/);
});

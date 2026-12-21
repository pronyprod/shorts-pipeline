// 21 Dec 2026: Daily episode run 50709387815 (fakta round 2) built Ep046, then `git pull --rebase` conflicted in
// ci/stock/held.json (queue-later had removed two entries meanwhile) and the run failed, losing the episode.
// Rule: held.json merges three-way by channel+episode: upstream removals stay removed, my additions are kept.
import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeHeld } from "../rules.mjs";

const e = (channel, episode) => ({ channel, episode });

test("2026-12-21 held.json: upstream removed two entries, run added one -> only the new one is left", () => {
  const base = [e("countryballs", "Ep046"), e("fakta", "Ep044")];
  const upstream = [];
  const mine = [...base, e("fakta", "Ep046")];
  assert.deepEqual(mergeHeld({ base, upstream, mine }), [e("fakta", "Ep046")]);
});

test("2026-12-21 held.json: entries I removed stay removed, upstream additions are kept, no duplicates", () => {
  const base = [e("a", "Ep1"), e("a", "Ep2")];
  const upstream = [e("a", "Ep1"), e("a", "Ep2"), e("b", "Ep9")];
  const mine = [e("a", "Ep2"), e("b", "Ep9")];
  assert.deepEqual(mergeHeld({ base, upstream, mine }), [e("a", "Ep2"), e("b", "Ep9")]);
});

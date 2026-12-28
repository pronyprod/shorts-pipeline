// 2026-12-28, first long-form build (lf001): 2.0 s without music at 2:53, where "Sand Castle" (178.0 s) loops: its
// last 4.1 s are silent. The loop now uses only the audible part. Also: Kokoro read lf001 at 355.8 s against an estimate
// of about 382 s (0.93x), so the script check now asks for an estimate with that margin over 6 min.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LONGFORM_EST_MIN, musicLoopRange } from "../rules.mjs";

test("2026-12-28 music loop skips the track's silent tail and lead-in", () => {
  assert.deepEqual(musicLoopRange(177.99, [{ start: 173.85, end: 177.99 }]), { from: 0, to: 173.85 });
  assert.deepEqual(musicLoopRange(174.46, [{ start: 0, end: 0.4 }, { start: 172.9, end: 174.46 }]), { from: 0.4, to: 172.9 });
  // a quiet passage in the middle is kept
  assert.deepEqual(musicLoopRange(120, [{ start: 60, end: 61 }]), { from: 0, to: 120 });
});

test("2026-12-28 lf001 came out at 5:55 from a 6:22 estimate: the estimate needs a margin", () => {
  assert.ok(LONGFORM_EST_MIN >= 382);
});

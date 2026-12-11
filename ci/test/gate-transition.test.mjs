// 2026-12-11 Ep036: the owner asked (11 Dec) that a frame sampled in the MIDDLE of a scene transition (the 0.5 s eased
// cross-over of src/scenes/shot.tsx) does not fail on contrast by itself; the settled frames before and after the
// transition are judged instead. Everything else stays strict: a flat background still fails, a frame outside a
// transition still fails (Ep036's 25.5 s frame was 0.41 s after its cut at 25.09 s: a settled, too-dark frame).
import assert from "node:assert/strict";
import { test } from "node:test";
import { judgeSampled, settledTimes, transitionAt } from "../frame-gate.mjs";

const LOW = "low contrast: luminance spread 19 (min 28)";
const FLAT = "flat or empty background: 60% of the picture band has no detail (max 40%; add texture, depth, light, layers)";

test("2026-12-11 Ep036: a frame in the middle of a transition is judged by the settled frames", () => {
  const cuts = [25.09, 28.11];
  assert.equal(transitionAt(28.2, cuts), 28.11);
  assert.deepEqual(settledTimes(28.11).map((x) => Number(x.toFixed(2))), [27.66, 28.56]);
  const seen = [];
  const r = judgeSampled({ t: 28.2, problems: [LOW] }, cuts, (t) => (seen.push(t), []));
  assert.deepEqual(r.problems, []);
  assert.equal(seen.length, 2);
  assert.match(r.note, /transition at 28\.11 s/);
});

test("2026-12-11 Ep036: a dark settled frame next to the transition still fails, with its own time", () => {
  const r = judgeSampled({ t: 28.2, problems: [LOW] }, [28.11], (t) => (t > 28.3 ? [LOW] : []));
  assert.equal(r.problems.length, 1);
  assert.match(r.problems[0], /settled frame 28\.56 s/);
  assert.match(r.problems[0], /low contrast/);
});

test("2026-12-11 Ep036: the 25.5 s frame (0.41 s after its cut) is NOT a transition frame and still fails", () => {
  const r = judgeSampled({ t: 25.5, problems: [LOW] }, [25.09, 28.11], () => assert.fail("must not measure"));
  assert.deepEqual(r.problems, [LOW]);
});

test("2026-12-11 Ep036: a flat background in a transition still fails (only contrast is excused)", () => {
  const r = judgeSampled({ t: 28.2, problems: [FLAT, LOW] }, [28.11], () => []);
  assert.deepEqual(r.problems, [FLAT, LOW]);
});

test("2026-12-11 Ep036: without cuts (old format) nothing changes; a passing frame is never re-measured", () => {
  assert.deepEqual(judgeSampled({ t: 28.2, problems: [LOW] }, [], () => []).problems, [LOW]);
  assert.deepEqual(judgeSampled({ t: 28.2, problems: [] }, [28.11], () => assert.fail("must not measure")).problems, []);
});

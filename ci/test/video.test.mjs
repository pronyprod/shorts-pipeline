// The picture check (ci/video-looks.mjs) on synthetic frames: one flat picture fails, varied scenes pass.
import assert from "node:assert/strict";
import { test } from "node:test";
import { H, W, lookStats, looksProblem } from "../video-looks.mjs";

const frame = (r, g, b) => Buffer.alloc(W * H * 3).map((_, i) => [r, g, b][i % 3]);
const repeat = (f, n) => Array.from({ length: n }, () => f);

test("6 Dec 2026: one flat green picture for 42 s (old Bogor Ep030) is caught", () => {
  const s = lookStats(repeat(frame(40, 120, 60), 84));
  assert.deepEqual(s, { looks: 1, longestSeconds: 42, samples: 84 });
  assert.match(looksProblem(s), /only 1 different look/);
});

test("varied scenes, a new look every 3 s, pass", () => {
  const colours = [[200, 30, 30], [30, 200, 30], [30, 30, 200], [200, 200, 30], [30, 200, 200], [200, 30, 200]];
  const frames = [];
  for (let i = 0; i < 14; i++) frames.push(...repeat(frame(...colours[i % colours.length]), 6));
  const s = lookStats(frames);
  assert.equal(s.looks, 6);
  assert.equal(s.longestSeconds, 3);
  assert.equal(looksProblem(s), "");
});

test("enough looks but one held for 12 s is caught", () => {
  const frames = [...repeat(frame(200, 30, 30), 24), ...[[30, 200, 30], [30, 30, 200], [200, 200, 30], [30, 200, 200]].flatMap((c) => repeat(frame(...c), 4))];
  assert.match(looksProblem(lookStats(frames)), /same picture for 12 s/);
});

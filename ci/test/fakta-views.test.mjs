// 15-17 Dec 2026: good FaktaMantra episodes (Ep041, Ep042, Ep044) were parked because one scene held the same picture
// for 10-14 s (rule: max 9 s, ci/video-looks.mjs). A scene (<Shot>) over 6.5 s now gets a new view by design.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MAX_VIEW, viewAt, viewCuts, viewLight } from "../../fakta-video/src/scenes/views.ts";
import { lookProblem7, lookRuns } from "../video-looks.mjs";

const longest = (from, to, cuts) => {
  const p = [from, ...cuts, to];
  return Math.max(...p.slice(1).map((x, i) => x - p[i]));
};

test("Ep044: the 10.3 s bars scene (15.6-25.9 s) is cut into views of at most 6.5 s", () => {
  const c = viewCuts(15.6, 25.9);
  assert.equal(c.length, 1);
  assert.ok(longest(15.6, 25.9, c) <= MAX_VIEW);
});

test("every scene length up to 30 s never holds one view over 6.5 s, and no view is a flash", () => {
  for (let len = 2; len <= 30; len += 0.1) {
    const c = viewCuts(10, 10 + len);
    assert.ok(longest(10, 10 + len, c) <= MAX_VIEW + 1e-9, `${len}`);
    if (c.length) assert.ok(Math.min(...[10, ...c, 10 + len].slice(1).map((x, i) => x - [10, ...c][i])) >= 3, `${len}`);
  }
});

test("a short scene keeps one view (nothing changes)", () => {
  assert.deepEqual(viewCuts(0, 6.4), []);
  assert.deepEqual(viewAt(3, []), { i: 0, k: 1 });
});

test("the episode may place the cuts on words; gaps that stay too long are still cut", () => {
  assert.deepEqual(viewCuts(10, 20, [15.2]), [15.2]);
  const c = viewCuts(10, 26, [13]);
  assert.ok(c.includes(13));
  assert.ok(longest(10, 26, c) <= MAX_VIEW);
  assert.deepEqual(viewCuts(10, 14, [10.2, 13.9, 40]), [], "cuts at the very edge or outside the scene are ignored");
});

test("two views next to each other never have the same light", () => {
  for (let i = 0; i < 8; i++) assert.notEqual(viewLight(i), viewLight(i + 1));
});

test("the picture check says WHERE the picture stands still, and warns from 7 s", () => {
  const flat = (v) => new Uint8Array(18 * 32 * 3).fill(v);
  const frames = [...Array(6).fill(flat(10)), ...Array(16).fill(flat(90)), ...Array(6).fill(flat(200))]; // 3 s, 8 s, 3 s
  assert.deepEqual(lookRuns(frames).map((r) => [r.from, r.to]), [[0, 3], [3, 11], [11, 14]]);
  assert.match(lookProblem7(frames), /3-11 s.*8 s/);
  assert.equal(lookProblem7([...Array(12).fill(flat(10)), ...Array(12).fill(flat(90))]), "");
});

test("cloud Claude runs the picture check itself before it finishes (gate-check)", () => {
  const src = readFileSync(new URL("../gate-check.mjs", import.meta.url), "utf8");
  assert.match(src, /lookProblem7/);
});

test("Shot uses the views (the kit, not the episode, guarantees them)", () => {
  const src = readFileSync(new URL("../../fakta-video/src/scenes/shot.tsx", import.meta.url), "utf8");
  assert.match(src, /viewCuts\(from, to, cuts\)/);
});

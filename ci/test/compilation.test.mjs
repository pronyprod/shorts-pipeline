// P-1208-b item 2 (owner 8 Dec 2026): a weekly 8-10 min 16:9 compilation per channel from that week's Shorts, ranked by
// 48 h views, made long enough with NEW narration around each clip (owner: "More new narration"). FaktaMantra voices
// it with Gemini only when it has 2+ days of stock and the daily episode's requests are left; else on-screen text.
import assert from "node:assert/strict";
import { test } from "node:test";
import { compilationPlan, compilationVoice } from "../rules.mjs";

const rows = [
  { channel: "Countryballs", episode: "Ep023", posted: "2026-11-30", views48h: 2353, views48hExact: 2326, title: "a" },
  { channel: "Countryballs", episode: "Ep024", posted: "2026-12-01", views48h: 3522, views48hExact: 3515, title: "b" },
  { channel: "Countryballs", episode: "Ep026", posted: "2026-12-03", views48h: null, views48hExact: 16374, title: "c" },
  { channel: "Countryballs", episode: "Ep027", posted: "2026-12-04", views48h: null, views48hExact: null, title: "no numbers yet" },
  { channel: "Countryballs", episode: "Ep022", posted: "2026-11-29", views48h: 9000, views48hExact: 9000, title: "older week" },
  { channel: "Fakta Unik", episode: "Ep023", posted: "2026-11-30", views48h: 1328, views48hExact: 1319, title: "other channel" },
];
const sec = { Ep023: 20, Ep024: 22, Ep026: 18 };

test("2026-12-08 P-1208-b: the week's Shorts with numbers, ranked by 48 h views, best last (#1)", () => {
  const p = compilationPlan({ rows, channel: "countryballs", from: "2026-11-30", to: "2026-12-06", clipSec: sec });
  assert.deepEqual(p.clips.map((c) => [c.rank, c.episode]), [[3, "Ep023"], [2, "Ep024"], [1, "Ep026"]]);
});
test("2026-12-08 P-1208-b: new segments fill the video to the target length, within 12-75 s each", () => {
  const p = compilationPlan({ rows, channel: "countryballs", from: "2026-11-30", to: "2026-12-06", clipSec: sec, targetSec: 300, minSec: 300 });
  // 300 - intro 25 - outro 20 - clips 60 = 195 s of new segments over 3 clips = 65 s each
  assert.equal(p.clips[0].segSec, 65);
  assert.equal(p.totalSec, 300);
  assert.deepEqual(p.problems, []);
  const short = compilationPlan({ rows, channel: "countryballs", from: "2026-11-30", to: "2026-12-06", clipSec: sec, targetSec: 510 });
  assert.equal(short.clips[0].segSec, 75);
  assert.match(short.problems.join(" "), /under 8 min/);
});
test("2026-12-08 P-1208-b: new material is never less than the clips (not 'reused content')", () => {
  const p = compilationPlan({ rows, channel: "countryballs", from: "2026-11-30", to: "2026-12-06", clipSec: { Ep023: 200, Ep024: 200, Ep026: 200 }, targetSec: 540 });
  assert.match(p.problems.join(" "), /new material/);
});
test("2026-12-08 owner: Fakta's compilation is voiced only with 2+ days of stock and quota left after the daily episode", () => {
  assert.equal(compilationVoice({ channel: "countryballs" }), "kokoro");
  assert.equal(compilationVoice({ channel: "fakta", stockDays: 1, geminiLeft: 10 }), "text");
  assert.equal(compilationVoice({ channel: "fakta", stockDays: 2, geminiLeft: 5 }), "text"); // 4 kept for the daily episode
  assert.equal(compilationVoice({ channel: "fakta", stockDays: 2, geminiLeft: 6 }), "gemini");
  assert.equal(compilationVoice({ channel: "whatif", stockDays: 9, geminiLeft: 10 }), "text");
});
test("2026-12-08 P-1208-b: long clips (Fakta) push the target up to keep the new part at least as long, up to 10 min", () => {
  const fs = { Ep023: 40.3, Ep024: 40.9, Ep026: 40.3 };
  const r = rows.map((x) => ({ ...x, channel: "Fakta Unik" }));
  const p = compilationPlan({ rows: r, channel: "fakta", from: "2026-11-30", to: "2026-12-06", clipSec: fs, minSec: 0 });
  assert.ok(p.newSec >= p.clipTotal, `${p.newSec} < ${p.clipTotal}`);
  assert.ok(!p.problems.some((x) => /new material/.test(x)));
});

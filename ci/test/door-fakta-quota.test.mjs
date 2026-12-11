// 2026-12-11: the door said "Gemini: 6 of 10 left" for FaktaMantra while voice A (3.1) had 0 left: projectModel takes
// the first model used that Pacific day, which on 10 Dec was voice B (3.8, used first by the 12:06 run). With voice B
// off (FAKTA_VOICE_B, owner 10 Dec) voice A is the only voice, so the door must count voice A; with voice B on, the
// better of the two. Other projects keep the old count.
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { FAKTA_FALLBACK_MODEL, FAKTA_MAIN_MODEL, geminiLeft, pacificDay } from "../rules.mjs";

test("2026-12-11 the door counted voice B's quota for FaktaMantra while voice B is off", () => {
  const root = mkdtempSync(path.join(tmpdir(), "door-q-"));
  const now = new Date("2026-12-10T14:00:00Z"); // 21:00 WIB 10 Dec = Pacific 10 Dec
  mkdirSync(path.join(root, "fakta-video"));
  writeFileSync(path.join(root, "fakta-video", ".tts-quota.json"), JSON.stringify({ days: { [pacificDay(now)]: { [FAKTA_FALLBACK_MODEL]: { used: 4 }, [FAKTA_MAIN_MODEL]: { used: 10 } } } }));
  assert.equal(geminiLeft("fakta-video", now, root), 6, "old count (first model of the day) kept when no voiceB is given");
  assert.equal(geminiLeft("fakta-video", now, root, { voiceB: "off" }), 0);
  assert.equal(geminiLeft("fakta-video", now, root, { voiceB: "on" }), 6);
});

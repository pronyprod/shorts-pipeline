// 2026-12-11 (owner): "until FaktaMantra has 2 days of stock, every spare voice A request goes to stock/emergency
// episodes, before compilations or tests". Compilations never take voice A below 2 days (compilationVoice), and with
// voice B off (FAKTA_VOICE_B, owner 10 Dec) they take no voice B either. The door refuses a FaktaMantra TEST episode
// (it spends voice requests) while fewer than 2 days are queued ahead, unless --force.
import assert from "node:assert/strict";
import { test } from "node:test";
import { compilationVoice, faktaDaysAhead, faktaTestVoiceProblem } from "../rules.mjs";

test("2026-12-11 compilations follow the voice B switch", () => {
  const v = { channel: "fakta", stockDays: 0, left31: 10, left38: 10, whatifPaused: true, dailyCovered: true, faktaEmergency: 1 };
  assert.equal(compilationVoice({ ...v, voiceB: "on" }), "gemini-3.8-flash-tts");
  assert.equal(compilationVoice({ ...v, voiceB: "off" }), "skip");
  assert.equal(compilationVoice({ ...v, stockDays: 2, voiceB: "off" }), "gemini-3.1-flash-tts-preview", "voice A only with 2 days of stock");
});

test("2026-12-11 days of FaktaMantra stock ahead = consecutive queued days from tomorrow", () => {
  const now = new Date("2026-12-11T03:00:00Z"); // 10:00 WIB 11 Dec
  const row = (ep, day) => [ep, "", "", "", `${day}T19:30:00+07:00`];
  assert.equal(faktaDaysAhead([row("Ep036", "2026-12-11"), row("Ep037", "2026-12-12"), row("Ep038", "2026-12-13")], now), 2);
  assert.equal(faktaDaysAhead([row("Ep037", "2026-12-13")], now), 0, "a gap tomorrow = 0 days");
  assert.equal(faktaDaysAhead([], now), 0);
});

test("2026-12-11 the door holds a FaktaMantra test while stock is under 2 days", () => {
  assert.match(faktaTestVoiceProblem({ channel: "fakta", test: true, daysAhead: 1 }), /2 days/);
  assert.equal(faktaTestVoiceProblem({ channel: "fakta", test: true, daysAhead: 2 }), "");
  assert.equal(faktaTestVoiceProblem({ channel: "fakta", test: false, daysAhead: 0 }), "");
  assert.equal(faktaTestVoiceProblem({ channel: "countryballs", test: true, daysAhead: 0 }), "");
});

// 2026-12-09 FaktaMantra compilation run 48204527406: voice B (gemini-3.8) split wrongly. Cause, found on the cached
// 8 Dec voice B take (0 requests): voice B READ the bracketed directions aloud ("amazed, punch on the surprising part",
// "friendly and curious, inviting an answer"), so the extra words moved the cut points. Voice A's prompt must stay
// byte-identical (owner: "don't change voice A's behaviour").
import assert from "node:assert/strict";
import { test } from "node:test";

const persona = "Speak warmly. Read the lines in order with a clear one-second pause between lines and no long pauses inside a line. Read only the Indonesian lines; never read the directions in parentheses.";
const styles = { a: "excited, warm", b: "amazed, punch on the surprising part" };
const segs = [{ id: "a", say: "Kompilasi FaktaMantra, fakta paling seru minggu ini!" }, { id: "b", say: "Tapi penduduk Jawa lebih banyak dari seluruh Rusia!" }];

test("2026-12-09 voice A prompts are unchanged (take, single-line retry, slower retry)", async () => {
  const { voicePrompt } = await import("../../fakta-video/scripts/voice-prompt.mjs");
  const A = "gemini-3.1-flash-tts-preview";
  assert.equal(voicePrompt({ model: A, persona, styles, segs }), `${persona}\n\n(excited, warm) Kompilasi FaktaMantra, fakta paling seru minggu ini!\n(amazed, punch on the surprising part) Tapi penduduk Jawa lebih banyak dari seluruh Rusia!\n`);
  assert.equal(voicePrompt({ model: A, persona, styles, segs: [segs[1]], single: true }), `${persona.replace(" with a clear one-second pause between lines", "")}\n\n(amazed, punch on the surprising part) Tapi penduduk Jawa lebih banyak dari seluruh Rusia!\n`);
  assert.equal(voicePrompt({ model: A, persona, styles, segs: [segs[1]], single: true, extra: "lebih pelan" }), `${persona}\n\n(amazed, punch on the surprising part; lebih pelan) Tapi penduduk Jawa lebih banyak dari seluruh Rusia!\n`);
});

test("2026-12-09 voice B prompts keep the directions out of the transcript it reads", async () => {
  const { voicePrompt, transcriptOf } = await import("../../fakta-video/scripts/voice-prompt.mjs");
  const B = "gemini-3.8-flash-tts";
  for (const p of [voicePrompt({ model: B, persona, styles, segs }), voicePrompt({ model: B, persona, styles, segs: [segs[1]], single: true }), voicePrompt({ model: B, persona, styles, segs: [segs[1]], single: true, extra: "lebih pelan" })]) {
    const t = transcriptOf(p);
    assert.ok(t.length >= 1);
    for (const line of t) assert.ok(segs.some((s) => s.say === line), `transcript line is exactly a script line: ${line}`);
    assert.ok(!/\(|amazed|excited|pelan/.test(t.join(" ")), "no direction in the transcript");
    assert.ok(!/parentheses/.test(p));
  }
  assert.ok(/amazed, punch/.test(voicePrompt({ model: B, persona, styles, segs })), "directions are still given");
});

test("2026-12-09 voice B split: the cut goes into the real pause even when whisper puts the next word's start early", async () => {
  const { pickCut } = await import("../../fakta-video/scripts/voice-prompt.mjs");
  // comp26120699 lines 4/5: line 4's last word ends ~18.95 s, real pause 19.0-19.6 s, whisper says line 5 starts 18.9
  const sil = [{ a: 12.0, b: 12.3, mid: 12.15, len: 0.3 }, { a: 19.0, b: 19.6, mid: 19.3, len: 0.6 }];
  const lo = 18.7 - 0.2, hi = 18.9 + 0.4, prev = 14.48, fallback = 18.8;
  assert.equal(pickCut({ sil, lo, hi, prev, fallback, overlap: true }), 19.3); // voice B: the pause that overlaps
  assert.equal(pickCut({ sil, lo, hi, prev, fallback, overlap: false }), 18.8); // voice A: unchanged rule (mid inside)
  // a pause whose mid lies inside the window wins for both
  const sil2 = [{ a: 19.0, b: 19.2, mid: 19.1, len: 0.2 }];
  assert.equal(pickCut({ sil: sil2, lo, hi, prev, fallback, overlap: true }), 19.1);
  assert.equal(pickCut({ sil: sil2, lo, hi, prev, fallback, overlap: false }), 19.1);
});

test("2026-12-10 voice B ad-libs before the line (Ep034 hook parked): trim the take just before the first scripted words", async () => {
  const { leadTrimAt } = await import("../../fakta-video/scripts/voice-prompt.mjs");
  const say = "Hah?! Tau gak sih, kitab Majapahit hampir ikut terbakar di sebuah istana?!";
  const w = (x, start) => ({ w: x, start, end: start + 0.3 });
  // voice B added "Oke, kita mulai." before the line
  const heard = [w("Oke,", 0.1), w("kita", 0.5), w("mulai.", 0.8), w("Hah?!", 1.6), w("Tau", 2.1), w("gak", 2.3), w("sih,", 2.5), w("kitab", 2.9)];
  assert.equal(leadTrimAt(say, heard), 1.5); // 0.1 s before "Hah"
  // nothing extra at the start: no trim
  assert.equal(leadTrimAt(say, heard.slice(3)), null);
  // the script's first words never heard (a different problem): no trim
  assert.equal(leadTrimAt(say, [w("Oke", 0.1), w("kitab", 0.6)]), null);
  // the first scripted word misheard but the second and third heard: trim before them is NOT done (could cut the line)
  assert.equal(leadTrimAt(say, [w("Oke", 0.1), w("Ha", 0.9), w("Tau", 1.3), w("gak", 1.5)]), null);
  // extras long after the start are not a lead ad-lib (> 4 s): no trim
  assert.equal(leadTrimAt(say, [w("eh", 0.1), w("Hah", 4.6), w("Tau", 5), w("gak", 5.2)]), null);
});

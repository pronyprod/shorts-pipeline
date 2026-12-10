// Gemini TTS prompts for FaktaMantra (scripts/gemini-voice.mts; tested in ci/test/voiceprompt.test.mjs).
// Voice A (gemini-3.1): the proven format, unchanged: persona, then "(direction) line" per line.
// Voice B (gemini-3.8), since 9 Dec 2026: it sometimes READ the bracketed directions aloud (compilation run 48204527406
// and the cached 8 Dec take: "amazed, punch on the surprising part" spoken before a line), which moved the cut points
// of the line split. For voice B the directions go in their own block, and the transcript it reads holds only the
// script lines, after a fixed marker.
export const VOICE_B = "gemini-3.8-flash-tts";
export const TRANSCRIPT_MARK = "TRANSCRIPT (say exactly these Indonesian words and nothing else):";
const PAUSE = " with a clear one-second pause between lines";
const PARENS = / ?Read only the Indonesian lines; never read the directions in parentheses\./;

const firstWords = (say) => say.split(/\s+/).slice(0, 3).join(" ");

// segs = [{ id, say }], styles = { id: direction }; single = a one-line re-take; extra = a direction added to every line
export const voicePrompt = ({ model, persona, styles, segs, single = false, extra = "" }) => {
  const dir = (s) => `${styles[s.id]}${extra ? `; ${extra}` : ""}`;
  if (model !== VOICE_B) {
    // the exact strings gemini-voice used before 9 Dec 2026 (the slower re-take kept the pause phrase)
    const head = single && !extra ? persona.replace(PAUSE, "") : persona;
    return `${head}\n\n${segs.map((s) => `(${dir(s)}) ${s.say}`).join("\n")}\n`;
  }
  const head = (single ? persona.replace(PAUSE, "") : persona).replace(PARENS, "").trim();
  const how = segs.map((s, i) => `- ${segs.length > 1 ? `line ${i + 1} ("${firstWords(s.say)} ...")` : "the line"}: ${dir(s)}`).join("\n");
  const order = segs.length > 1 ? "Say the transcript lines in order, with a clear one-second pause between lines." : "Say the transcript line once.";
  return `${head}\n\nHow it should sound (these directions are for you only: never say them aloud):\n${how}\n${order}\n\n${TRANSCRIPT_MARK}\n${segs.map((s) => s.say).join("\n")}\n`;
};
// the lines the model is asked to say (voice B prompts)
export const transcriptOf = (prompt) => {
  const i = prompt.indexOf(TRANSCRIPT_MARK);
  return i < 0 ? [] : prompt.slice(i + TRANSCRIPT_MARK.length).split("\n").map((l) => l.trim()).filter(Boolean);
};

// Where to cut the whole take between two lines (gemini-voice.mts). sil = silencedetect pauses [{ a, b, mid, len }];
// lo/hi = the window from whisper (last word of this line - 0.2 s, first word of the next + 0.4 s); prev = the
// previous cut. Voice A (overlap false): the longest pause whose MIDDLE lies in the window, the proven rule.
// Voice B (overlap true, 9 Dec 2026): whisper often puts the next line's first word at the end of the previous word, so
// the real pause's middle falls after the window and the cut landed inside the last word (comp26120699 lines 4 and 7):
// any pause that OVERLAPS the window counts; the cut goes to its middle.
export const pickCut = ({ sil, lo, hi, prev, fallback, overlap = false }) => {
  const from = Math.max(lo, prev + 0.5);
  const inside = sil.filter((s) => s.mid > from && s.mid < hi);
  const pool = inside.length || !overlap ? inside : sil.filter((s) => s.b > from && s.a < hi && s.mid > prev + 0.5);
  const c = [...pool].sort((x, y) => y.len - x.len)[0];
  return c ? c.mid : fallback;
};

// Voice B ad-libs (10 Dec 2026: Ep034 parked; voice B said extra words BEFORE the hook, whisper failed). When the
// script's first two words are heard in order (the first within 4 s of the clip start) and something was heard before
// them, return the time to cut at (0.1 s before the first scripted word); else null. The caller cuts, hears the clip
// again and keeps it only if it then passes. Voice B only: voice A's behaviour is unchanged.
const plainWord = (t) => String(t).toLowerCase().replace(/[^\p{L}\d]/gu, "");
export const leadTrimAt = (say, heard) => {
  const want = String(say).split(/\s+/).map(plainWord).filter(Boolean).slice(0, 2);
  const got = (heard ?? []).map((h) => ({ ...h, p: plainWord(h.w) })).filter((h) => h.p);
  if (want.length < 2) return null;
  const i = got.findIndex((h, k) => h.p === want[0] && got[k + 1]?.p === want[1]);
  if (i <= 0 || got[i].start > 4) return null;
  return Math.max(0, Math.round((got[i].start - 0.1) * 100) / 100);
};

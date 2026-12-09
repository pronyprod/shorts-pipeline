import type { Reaction } from "./types";

// Recurring cast (planning prompt P-1206-c, 6 Dec 2026): a few fixed personalities that show up as ONE short beat
// (at most 3 s) inside the classic Flag Family format, plus the running gags in shared/CF_CAST_BANK.md. Our own
// characters and jokes, nothing copied from other channels. Optional: an episode without `cast` renders exactly as
// before. Voices are kokoro-js voices (local, free).
export type CastId = "referee" | "minimalist" | "oddone" | "hypefan";

export const CAST: Record<CastId, { flag: string; name: string; voice: string; reaction: Reaction }> = {
  // Switzerland: square flag, neutral, rates every family. Gag: the resemblance score.
  referee: { flag: "ch", name: "THE REFEREE", voice: "bm_george", reaction: "smug" },
  // Japan: one circle, judges busy flags. Gag: "Too busy."
  minimalist: { flag: "jp", name: "THE MINIMALIST", voice: "bf_emma", reaction: "squint" },
  // Nepal: the only non-rectangular flag, always proud of it.
  oddone: { flag: "np", name: "THE ODD ONE", voice: "am_puck", reaction: "proud" },
  // Brazil: cheers every reveal far too loudly.
  hypefan: { flag: "br", name: "THE HYPE FAN", voice: "am_fenrir", reaction: "laughing" },
};

// Timing (seconds). The beat is the voice line + padding, 1.8-3 s; the take card is fixed.
export const CAST_LEAD = 0.25;
export const CAST_MAX = 2.8;
export const CAST_MIN = 1.8;
export const TAKE_SECONDS = 1.6;
// End CTA (P-1209-b): the card lasts the voice line + padding, 1-1.5 s; the line itself may be at most 1.35 s ("Follow for more!" ~1.1 s, "Follow for part 2!" ~1.3 s).
export const CTA_LEAD = 0.1;
export const CTA_VOICE_MAX = 1.35;
export const ctaSeconds = (voice: number) => Math.min(1.5, Math.max(1.0, CTA_LEAD + voice + 0.2));
export const castSeconds = (voice: number) => Math.min(CAST_MAX, Math.max(CAST_MIN, CAST_LEAD + voice + 0.45));

// Loads an episode's script module from a version id: "ep002" -> src/episodes/ep002-script.ts,
// "ep001v3" -> src/episodes/ep001-script.ts. Each module exports VERSIONS (and VOICE for Gemini).
import path from "node:path";
import { pathToFileURL } from "node:url";

export type Segment = { id: string; say: string; pause?: number; part?: string; reveal?: boolean };
export const loadEpisode = async (id: string) => {
  // a weekly compilation's new lines (ci/compilation.mjs writes data/tts/compYYMMDD/script.json: segments + styles),
  // spoken by the channel narrator like an episode (owner K7: FaktaMantra is never silent)
  if (/^comp\d{3,8}$/.test(id)) {
    const { readFileSync } = await import("node:fs");
    const { CHANNEL_VOICE } = await import("../src/voice.ts");
    const j = JSON.parse(readFileSync(path.resolve(import.meta.dirname, "..", "data", "tts", id, "script.json"), "utf8"));
    return { segments: j.segments as readonly Segment[], voice: { ...CHANNEL_VOICE, styles: j.styles ?? {} }, edge: undefined };
  }
  const base = id.match(/^ep\d{3}/)?.[0];
  if (!base) throw new Error(`bad episode id "${id}" (expected ep002, ep001v3, ...)`);
  const mod = await import(pathToFileURL(path.resolve(import.meta.dirname, "..", "src", "episodes", `${base}-script.ts`)).href);
  const segments: readonly Segment[] | undefined = mod.VERSIONS?.[id];
  if (!segments) throw new Error(`no VERSIONS["${id}"] in ${base}-script.ts`);
  return { segments, voice: mod.VOICE ?? mod.VOICE_V3, edge: mod.EP };
};

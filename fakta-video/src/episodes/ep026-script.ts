// EPISODE 26 (geography, V17): Danau Toba lebih luas dari Singapura. Not a timely slot (26), no series (newFormats off).
// Every fact: SOURCES and episodes/Ep026.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", say: "Danau Toba lebih luas dari satu negara! Negara apa?" },
  { id: "lake", say: "Luas danau ini seribu seratus tiga puluh kilometer persegi. Panjangnya sekitar seratus kilometer." },
  { id: "sing", say: "Singapura cuma tujuh ratus empat puluh empat kilometer persegi." },
  { id: "twist", say: "Tapi tunggu... di tengah danau ada Pulau Samosir. Luasnya enam ratus tiga puluh kilometer persegi, hampir sebesar Singapura!" },
  { id: "tebak", say: "Tebak dulu di komentar: Toba berapa kali lipat Singapura?" },
  { id: "reveal", say: "Sekitar satu setengah kali!" },
  { id: "question", say: "Kamu pernah ke Danau Toba? Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep026: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["Danau Toba", "lebih luas"],
  lake: ["seribu seratus tiga puluh kilometer persegi"],
  sing: ["tujuh ratus empat puluh empat kilometer persegi"],
  twist: ["Pulau Samosir", "hampir sebesar Singapura"],
  tebak: ["berapa kali lipat"],
  reveal: ["satu setengah kali"],
  question: ["Danau Toba"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "curious and intriguing, light punch on 'lebih luas'",
    lake: "storytelling, clear and steady, small lift on the big number",
    sing: "clear and steady, slightly dry, a beat of surprise",
    twist: "a small pause after 'Tapi tunggu', then surprised and clear",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on 'satu setengah kali'",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { tobaKm2: 1130, singaporeKm2: 744.3, samosirKm2: 630, ratio: 1.52 };

export const SOURCES = [
  { fact: "Danau Toba: luas permukaan 1.130 km2, panjang maks ~100 km", source: "Wikipedia 'Lake Toba' (infobox, mengutip LakeNet; diakses 2 Des 2026)" },
  { fact: "Singapura: luas daratan 744,3 km2 (akhir Des 2025)", source: "SingStat e-book Environment (via pencarian 2 Des 2026); Wikipedia 'Singapore' 744,3 km2" },
  { fact: "Pulau Samosir: 630 km2, pulau di tengah Danau Toba", source: "Wikipedia 'Samosir' (2 Des 2026)" },
  { fact: "1130 / 744,3 = 1,52; 630 / 744,3 = 0,85", source: "Dihitung: scripts/facts-ep026.mjs" },
];

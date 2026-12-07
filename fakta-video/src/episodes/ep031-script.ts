// EPISODE 31 (Kenapa/flag, bank V21): bendera Polandia = Merah Putih kita dibalik. Not a timely slot; no series (newFormats off).
// Every fact: SOURCES and episodes/Ep031.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.35, say: "Hah? Bendera Polandia itu Merah Putih kita yang dibalik lho!" },
  { id: "kok", part: "hook", pause: 0.6, say: "Kok bisa mirip?" },
  { id: "ina", part: "context", pause: 0.4, say: "Bendera kita merah di atas, putih di bawah." },
  { id: "pol", part: "context", pause: 0.6, say: "Polandia kebalikannya, putih di atas, merah di bawah." },
  { id: "sing", part: "story", pause: 0.5, say: "Polandia menetapkan bendera itu tahun seribu sembilan ratus sembilan belas." },
  { id: "kita", part: "story", pause: 0.8, say: "Merah Putih kita baru dikibarkan tahun seribu sembilan ratus empat puluh lima." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, bedanya berapa tahun?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.6, say: "Dua puluh enam tahun, Polandia lebih dulu!" },
  { id: "rasio", part: "today", pause: 0.7, say: "Ukurannya juga beda, dua banding tiga lawan lima banding delapan." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu hafal bendera negara mana?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep031: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["Bendera Polandia", "dibalik"],
  kok: ["Kok bisa"],
  ina: ["merah di atas"],
  pol: ["putih di atas"],
  sing: ["seribu sembilan ratus sembilan belas"],
  kita: ["seribu sembilan ratus empat puluh lima"],
  tebak: ["berapa tahun"],
  reveal: ["Dua puluh enam tahun"],
  rasio: ["dua banding tiga", "lima banding delapan"],
  question: ["bendera negara mana"],
  tulis: ["Tulis di komentar"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "surprised like a friend sharing a fun fact, curious, punch on 'dibalik'",
    kok: "curious, short and punchy, a little slower at the end",
    ina: "clear and steady, relaxed",
    pol: "clear, a small surprised lift on 'kebalikannya'",
    sing: "storytelling, clear and steady, small lift on the year",
    kita: "clear and steady, a hint of 'but listen' at the year",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on 'Dua puluh enam'",
    rasio: "friendly and clear, a little amused",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { polandYear: 1919, indoYear: 1945, gap: 26 };

export const SOURCES = [
  { fact: "Bendera Indonesia: merah di atas, putih di bawah, rasio 2:3; pertama dikibarkan saat proklamasi 17 Agustus 1945", source: "Wikipedia 'Flag of Indonesia' (diakses 7 Des 2026)" },
  { fact: "Bendera Polandia: putih di atas, merah di bawah, rasio 5:8; Sejm menetapkannya sebagai bendera nasional 1 Agustus 1919", source: "Wikipedia 'Flag of Poland' (diakses 7 Des 2026)" },
  { fact: "1945 - 1919 = 26 tahun", source: "hitungan" },
];

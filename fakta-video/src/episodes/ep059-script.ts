// EPISODE 59 (geografi, bank V19): Pulau Sebatik, satu pulau dua negara, dan tidak ada pagar.
// Not timely; no series. Every fact: SOURCES and episodes/Ep059.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, ada satu pulau yang dibagi dua negara?!" },
  { id: "context", part: "context", pause: 0.5, say: "Namanya Pulau Sebatik, di ujung Kalimantan Utara, dekat kota Tawau." },
  { id: "garis", part: "story", pause: 0.5, say: "Garisnya ditarik Belanda dan Inggris, tahun seribu delapan ratus sembilan puluh satu." },
  { id: "biasa", part: "story", pause: 0.8, say: "Biasanya, perbatasan negara dijaga pagar dan kantor imigrasi." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, apa yang jaga garisnya?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Cuma tugu beton, tanpa pagar!" },
  { id: "tugu", part: "twist", pause: 0.6, say: "Di pulau ini nggak ada kantor imigrasi." },
  { id: "warga", part: "today", pause: 0.6, say: "Di sisi Indonesia, sekarang ada sekitar lima puluh tujuh ribu warga." },
  { id: "today", part: "today", pause: 0.6, say: "Satu pulau kecil, dua negara." },
  { id: "question", part: "question", pause: 0.4, say: "Pernah ke perbatasan?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep059: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["dua negara"],
  context: ["Pulau Sebatik"],
  garis: ["Belanda dan Inggris"],
  biasa: ["pagar"],
  tebak: ["apa yang jaga"],
  reveal: ["tanpa pagar"],
  tugu: ["kantor imigrasi"],
  warga: ["lima puluh tujuh ribu"],
  today: ["dua negara"],
  question: ["Pernah"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Pulau Sebatik terbelah dua negara, tapi di pulau itu tidak ada pagar perbatasan, tembok, atau kantor imigrasi; hanya tugu beton penanda garis",
    guessable: false,
    why: "orang mengira perbatasan antar negara selalu berpagar dan berpos imigrasi; tidak bisa dihitung dari yang disebut sebelumnya",
    contrast: { line: "biasa", known: "Biasanya perbatasan negara dijaga pagar dan kantor imigrasi", screen: "Biasanya: pagar + imigrasi" },
  },
];
export const PAYOFF = {
  question: "Pulau apa yang dibagi dua negara, siapa yang membaginya, dan seperti apa perbatasannya?",
  asks: "hook",
  answers: ["context", "garis", "reveal"],
};
export const SHAPE = "place";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a very short surprised 'Hah?!' and NO pause after it, the next word 'Tau' follows immediately in the same breath, like a friend sharing a fun fact, punch on 'dua negara'",
    context: "clear and steady, informative, a little curious",
    garis: "clear and steady, matter-of-fact",
    biasa: "light, matter-of-fact, setting up a contrast",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear amazed reveal at a steady natural pace, punch on 'tanpa pagar'",
    tugu: "amazed but clear and steady",
    warga: "clear and steady, a little warm",
    today: "thoughtful and steady, a little wondering",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { year: 1891, areaKm2: 452, population: 57597 };

export const SOURCES = [
  { fact: "Sebatik dibagi Indonesia (selatan, Kalimantan Utara) dan Malaysia (utara, Sabah); dekat Tawau", source: "Wikipedia 'Sebatik Island' (diakses 31 Des 2026)" },
  { fact: "Perjanjian Inggris-Belanda 20 Juni 1891 menetapkan batas melintasi pulau di 4°10' LU; diperkuat persetujuan 1915", source: "seasia.co 'Small in size, why is Sebatik Island divided...' (4 Feb 2026); Wikipedia 'Indonesia–Malaysia border'" },
  { fact: "Tidak ada kantor imigrasi, bea cukai, pagar kawat atau tembok di pulau; hanya tugu/pilar beton penanda", source: "Wikipedia 'Sebatik Island'" },
  { fact: "Penduduk sisi Indonesia sekitar 57.597 (perkiraan 2025)", source: "Wikipedia 'Sebatik Island'" },
];

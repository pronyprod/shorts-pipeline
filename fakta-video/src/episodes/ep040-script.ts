// EPISODE 40 (sejarah/geografi, evergreen emergency): Jan Carstensz 1623 melihat salju di dekat khatulistiwa dan ditertawakan; gunungnya Puncak Jaya.
// Not timely (evergreen), no series. Every fact: SOURCES and episodes/Ep040.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau nggak sih, ada pelaut yang ditertawakan gara-gara ngelihat gunung di Papua?!" },
  { id: "nama", part: "context", pause: 0.5, say: "Namanya Jan Carstensz, pelaut Belanda yang berlayar menyusuri pantai Papua." },
  { id: "tahun", part: "story", pause: 0.4, say: "Tahun seribu enam ratus dua puluh tiga, dia ngelihat puncak putih berkilau dari kapalnya." },
  { id: "panas", part: "story", pause: 0.4, say: "Padahal Papua itu daerah tropis, tempat yang panas banget!" },
  { id: "tawa", part: "story", pause: 0.6, say: "Orang Eropa nggak percaya, katanya mana mungkin ada salju di sana." },
  { id: "jaya", part: "twist", pause: 0.5, say: "Gunung itu sekarang namanya Puncak Jaya." },
  { id: "alpen", part: "twist", pause: 0.8, say: "Pegunungan Alpen di Eropa aja terkenal tinggi dan bersalju." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, rekor dunia gunung itu apa?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Gunung tertinggi di dunia yang berdiri di sebuah pulau!" },
  { id: "tinggi", part: "today", pause: 0.6, say: "Tingginya empat ribu delapan ratus delapan puluh empat meter, di atas puncak Alpen!" },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah main salju?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep040: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["ditertawakan", "gunung di Papua"],
  nama: ["Jan Carstensz", "pelaut Belanda"],
  tahun: ["seribu enam ratus dua puluh tiga", "puncak putih"],
  panas: ["daerah tropis", "panas banget"],
  tawa: ["nggak percaya", "salju"],
  jaya: ["Puncak Jaya"],
  alpen: ["Pegunungan Alpen", "bersalju"],
  tebak: ["rekor dunia"],
  reveal: ["tertinggi di dunia", "sebuah pulau"],
  tinggi: ["empat ribu delapan ratus delapan puluh empat meter"],
  question: ["main salju"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Puncak Jaya (4.884 m) adalah gunung tertinggi di dunia yang berdiri di sebuah pulau (Pulau Papua/Nugini), lebih tinggi dari puncak tertinggi Pegunungan Alpen",
    guessable: false,
    why: "orang tahu Puncak Jaya itu tinggi di Indonesia, tapi tidak tahu rekor dunianya sebagai gunung tertinggi di sebuah pulau; angkanya tidak bisa dihitung dari yang sudah disebut",
    contrast: { line: "alpen", known: "Pegunungan Alpen terkenal tinggi dan bersalju", screen: "Alpen: tinggi & bersalju" },
  },
];
export const PAYOFF = {
  question: "Kenapa pelaut itu ditertawakan?",
  asks: "hook",
  answers: ["tahun", "panas", "tawa", "jaya"],
};
export const SHAPE = "place";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a very short, sharp, surprised 'Hah?!' with NO pause after it, the next word follows immediately, like a friend sharing a story, punch on 'ditertawakan'",
    nama: "clear and steady, storytelling",
    tahun: "storytelling, a touch of wonder, clear and steady",
    panas: "surprised, clear and steady, no laughing",
    tawa: "matter-of-fact with a wry smile, clear and steady",
    jaya: "calm, clear and steady, a small build-up",
    alpen: "clear and steady, setting up a contrast",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear proud reveal at a steady natural pace, punch on 'tertinggi'",
    tinggi: "impressed, clear and steady",
    question: "warm, friendly and direct, inviting the viewer to answer",
    tulis: "warm, friendly, a smile in the voice",
  } as Record<SegmentId, string>,
};

export const NUM = { year: 1623, heightM: 4884 };

export const SOURCES = [
  { fact: "Jan Carstenszoon (Carstensz), pelaut Belanda, menyusuri pantai Nugini 1623 dan melihat puncak bersalju pada hari yang cerah; ditertawakan di Eropa karena katanya melihat salju dekat khatulistiwa", source: "Wikipedia 'Puncak Jaya' (en), diakses 13 Des 2026; Wikipedia 'Jan Carstenszoon'" },
  { fact: "Puncak Jaya 4.884 m, 4°04'S (sekitar empat derajat dari khatulistiwa), 'highest mountain peak of an island on Earth'", source: "Wikipedia 'Puncak Jaya' (en)" },
  { fact: "Puncak tertinggi Alpen (Mont Blanc) sekitar 4.806 m (ukuran 2021: 4.805,59 m), di bawah 4.884 m", source: "Wikipedia 'Mont Blanc'; di layar tanpa angka Alpen" },
  { fact: "Papua panas: dekat khatulistiwa (tropis)", source: "lintang 4°S dari Wikipedia 'Puncak Jaya'" },
];

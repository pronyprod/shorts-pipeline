// EPISODE 44 (vs dunia, bank D18): Raja Ampat punya sekitar 75% jenis karang dunia, lebih banyak dari Great Barrier Reef. Not timely (44); no series (newFormats off).
// Every fact: SOURCES and episodes/Ep044.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, kepulauan kecil di Papua punya karang lebih banyak dari Great Barrier Reef?!" },
  { id: "nama", part: "context", pause: 0.5, say: "Namanya Raja Ampat, gugusan pulau di ujung barat Papua." },
  { id: "gbr", part: "story", pause: 0.5, say: "Great Barrier Reef di Australia itu terumbu karang terbesar di dunia." },
  { id: "isi", part: "story", pause: 0.6, say: "Isinya sekitar empat ratus lima puluh jenis karang." },
  { id: "ampat", part: "story", pause: 0.8, say: "Raja Ampat jauh lebih kecil, tapi isinya lebih dari lima ratus jenis!" },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, itu berapa persen karang dunia?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Tujuh puluh lima persen jenis karang di bumi!" },
  { id: "today", part: "today", pause: 0.6, say: "Dan semuanya ada di laut Indonesia kita sendiri." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pengen nyelam di mana?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep044: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["lebih banyak"],
  nama: ["Raja Ampat"],
  gbr: ["terbesar di dunia"],
  isi: ["empat ratus lima puluh"],
  ampat: ["jauh lebih kecil", "lima ratus"],
  tebak: ["berapa persen"],
  reveal: ["Tujuh puluh lima persen"],
  today: ["Indonesia"],
  question: ["nyelam"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Raja Ampat punya lebih dari 550 jenis karang keras, sekitar 75% dari semua jenis karang yang dikenal di dunia, lebih banyak dari Great Barrier Reef (sekitar 450 jenis)",
    guessable: false,
    why: "persen karang dunia di Raja Ampat tidak bisa dihitung dari angka 450 dan 500 yang disebut, dan orang kira terumbu terbesar pasti paling kaya",
    contrast: { line: "isi", known: "Great Barrier Reef terumbu terbesar di dunia, sekitar 450 jenis karang", screen: "GREAT BARRIER REEF 450 JENIS" },
  },
];
export const PAYOFF = {
  question: "Benarkah Raja Ampat punya karang lebih banyak dari Great Barrier Reef?",
  asks: "hook",
  answers: ["isi", "ampat", "reveal"],
};
export const SHAPE = "place";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'lebih banyak'",
    nama: "clear and steady, storytelling",
    gbr: "clear and steady, respectful of the big reef",
    isi: "matter-of-fact, clear and steady",
    ampat: "building excitement, a small contrast on 'jauh lebih kecil', punch on 'lebih dari lima ratus'",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, punch on 'tujuh puluh lima persen'",
    kali: "amused, a little incredulous, short",
    today: "light, lively and natural, a friendly conversational rhythm, proud of the sea",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and relaxed, taking a moment on each word, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { gbrSpecies: 450, ampatSpecies: 550, ampatShare: 75 };

export const SOURCES = [
  { fact: "Raja Ampat: lebih dari 550 jenis karang, sekitar 75% dari jenis karang dunia yang dikenal (angka berbeda per survei: 537 sampai 600+)", source: "Wikipedia 'Raja Ampat Islands' (600+, 75%; 537 survei); Conservation International / TNC via Divernet 'Raja Ampat marine biodiversity' (550+); National Geographic (574, 75%); diakses 17 Des 2026" },
  { fact: "Great Barrier Reef: sekitar 450 jenis karang keras, terumbu terbesar di dunia (344.400 km²)", source: "GBRMPA 'Coral' (sekitar 450); studi PMC5947040 (410+); eAtlas 405; Wikipedia 'Great Barrier Reef' (344.400 km², 400 jenis); angka 'sekitar 450' dipilih sebagai angka yang tinggi untuk GBR, sehingga perbandingan tetap adil" },
  { fact: "Raja Ampat gugusan pulau di ujung barat Papua (Papua Barat Daya)", source: "Wikipedia 'Raja Ampat Islands'" },
  { fact: "Raja Ampat jauh lebih kecil dari GBR (kabupaten sekitar 70.000 km² darat dan laut vs 344.400 km²)", source: "Wikipedia 'Raja Ampat Islands', 'Great Barrier Reef'" },
];

// EPISODE 46 (vs dunia / sejarah, bank D5): Borobudur is about three centuries older than Angkor Wat.
// Not timely (46), no series (46 does not end in 7). Every fact: SOURCES and episodes/Ep046.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, ada candi di Indonesia yang lebih tua dari Angkor Wat?" },
  { id: "angkor", part: "context", pause: 0.5, say: "Angkor Wat di Kamboja itu terkenal banget, kompleks keagamaan terbesar di dunia." },
  { id: "kita", part: "story", pause: 0.4, say: "Tapi Candi Borobudur kita juga raksasa, candi Buddha terbesar di dunia." },
  { id: "isi", part: "story", pause: 0.8, say: "Isinya lima ratus empat patung Buddha dan lebih dari dua ribu panel relief." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, mana yang dibangun duluan?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "BOROBUDUR, sekitar tiga abad lebih dulu dari Angkor Wat!" },
  { id: "today", part: "today", pause: 0.6, say: "Jadi candi senior itu ada di Magelang, Jawa Tengah." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu udah pernah ke Borobudur?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep046: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["lebih tua", "Angkor Wat"],
  angkor: ["terkenal banget", "terbesar di dunia"],
  kita: ["Candi Borobudur", "candi Buddha terbesar"],
  isi: ["lima ratus empat patung Buddha", "dua ribu panel relief"],
  tebak: ["mana yang dibangun duluan"],
  reveal: ["BOROBUDUR", "tiga abad"],
  today: ["Magelang", "Jawa Tengah"],
  question: ["pernah ke Borobudur"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Borobudur (abad ke-9, Dinasti Sailendra) dibangun sekitar tiga abad sebelum Angkor Wat (1113-1150, Suryavarman II)",
    guessable: false,
    why: "Angkor Wat jauh lebih terkenal di dunia, jadi orang menganggapnya lebih tua; urutan dua candi tidak bisa dihitung dari angka yang disebut (tidak ada tahun disebut sebelum reveal)",
    contrast: { line: "angkor", known: "Angkor Wat terkenal, kompleks keagamaan terbesar di dunia", screen: "Angkor Wat: terbesar" },
  },
];
export const PAYOFF = {
  question: "Candi Indonesia mana yang lebih tua dari Angkor Wat?",
  asks: "hook",
  answers: ["kita", "reveal"],
};
export const SHAPE = "history";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a very short, sharp, surprised 'Hah?!' with NO pause after it, the next word follows immediately, like a friend sharing a story, punch on 'lebih tua'",
    angkor: "clear and steady, a little impressed, setting up what everybody knows",
    kita: "proud and warm, clear and steady, punch on 'Candi Borobudur kita'",
    isi: "storytelling, impressed, clear and steady, a small build before the guess",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear proud reveal at a steady natural pace, punch on 'BOROBUDUR'",
    today: "amused and proud, clear and steady",
    question: "warm, friendly and direct, inviting the viewer to answer",
    tulis: "warm, friendly, a smile in the voice",
  } as Record<SegmentId, string>,
};

export const NUM = { century: 9 };

export const SOURCES = [
  { fact: "Borobudur dibangun abad ke-9 pada masa Dinasti Sailendra (perkiraan Dumarcay: mulai sekitar 780, tahap kelima sekitar 833)", source: "Wikipedia 'Borobudur' (infobox, History); UNESCO World Heritage 592" },
  { fact: "Borobudur adalah candi Buddha terbesar di dunia (Guinness, Juni 2012)", source: "Wikipedia 'Borobudur' (lead)" },
  { fact: "Borobudur punya 504 patung Buddha dan 2.672 panel relief", source: "Wikipedia 'Borobudur' (lead, Reliefs)" },
  { fact: "Angkor Wat dibangun raja Khmer Suryavarman II (memerintah 1113-sekitar 1150), antara 1113 dan 1150", source: "Wikipedia 'Angkor Wat' (lead, History); UNESCO World Heritage 668" },
  { fact: "Angkor Wat kompleks keagamaan terbesar di dunia (162,6 hektare; Guinness)", source: "Wikipedia 'Angkor Wat' (lead, Architecture)" },
  { fact: "Selisih: abad 12 dikurangi abad 9 = sekitar tiga abad (sekitar 825 vs 1113-1150: 290-325 tahun)", source: "dihitung dari dua sumber di atas" },
  { fact: "Borobudur ada di Kabupaten Magelang, Jawa Tengah", source: "Wikipedia 'Borobudur'; UNESCO 592" },
];

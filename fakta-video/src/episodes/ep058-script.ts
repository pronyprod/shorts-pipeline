// EPISODE 58 (sejarah/sains, bank S11): Homo floresiensis, manusia purba mungil dari Liang Bua, Flores.
// Not timely; no series (newFormats off). Every fact: SOURCES and episodes/Ep058.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, ada manusia purba mungil yang ditemukan di Flores?!" },
  { id: "context", part: "context", pause: 0.5, say: "Namanya Homo floresiensis, ketemu di Gua Liang Bua, tahun dua ribu tiga." },
  { id: "tim", part: "story", pause: 0.5, say: "Penelitinya tim gabungan dari Indonesia dan Australia." },
  { id: "biasa", part: "story", pause: 0.8, say: "Orang dewasa biasanya lebih dari satu setengah meter." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, setinggi apa dia waktu dewasa?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Cuma sekitar satu meter!" },
  { id: "otak", part: "twist", pause: 0.6, say: "Otaknya pun kurang dari sepertiga otak kita." },
  { id: "hidup", part: "today", pause: 0.6, say: "Mereka hidup sampai enam puluh ribu tahun lalu." },
  { id: "today", part: "today", pause: 0.6, say: "Padahal manusia modern sudah ada sejak lama." },
  { id: "question", part: "question", pause: 0.4, say: "Pernah ke Flores?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep058: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["manusia purba mungil", "Flores"],
  context: ["Gua Liang Bua"],
  tim: ["Indonesia dan Australia"],
  biasa: ["satu setengah meter"],
  tebak: ["setinggi apa"],
  reveal: ["satu meter"],
  otak: ["sepertiga"],
  hidup: ["enam puluh ribu tahun lalu"],
  today: ["manusia modern"],
  question: ["Pernah"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Orang dewasa Homo floresiensis (kerangka LB1) tingginya sekitar 1,06 meter, dengan otak sekitar 380 cm3 dan tulang termuda sekitar 60.000 tahun",
    guessable: false,
    why: "orang tidak menduga ada spesies manusia dewasa setinggi anak kecil; angka tingginya tidak bisa dihitung dari yang disebut sebelumnya",
    contrast: { line: "biasa", known: "Orang dewasa biasanya lebih dari satu setengah meter", screen: "Dewasa: 150+ cm" },
  },
];
export const PAYOFF = {
  question: "Manusia purba mungil apa yang ditemukan di Flores, dan seberapa kecil dia?",
  asks: "hook",
  answers: ["context", "reveal", "otak"],
};
export const SHAPE = "place";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a very short surprised 'Hah?!' and NO pause after it, the next word 'Tau' follows immediately in the same breath, like a friend sharing a fun fact, punch on 'manusia purba mungil'",
    context: "clear and steady, informative, a little curious",
    tim: "clear and steady, matter-of-fact",
    biasa: "light, matter-of-fact, setting up a contrast",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear amazed reveal at a steady natural pace, punch on 'satu meter'",
    otak: "amazed but clear and steady",
    hidup: "clear and steady, a little awed",
    today: "thoughtful and steady, a little wondering",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { year: 2003, heightM: 1.06, brainCc: 380 };

export const SOURCES = [
  { fact: "Ditemukan 2 September 2003 di Gua Liang Bua, Flores, oleh tim gabungan Australia-Indonesia (Thomas Sutikna, Mike Morwood)", source: "Wikipedia 'Homo floresiensis' (diakses 31 Des 2026)" },
  { fact: "Tinggi LB1 diperkirakan 1,06 meter", source: "Wikipedia 'Homo floresiensis' (diakses 31 Des 2026); Brown et al. 2004, Nature" },
  { fact: "Volume otak LB1 sekitar 380 cm3 (otak manusia modern rata-rata sekitar 1.300-1.400 cm3: kurang dari sepertiga)", source: "Wikipedia 'Homo floresiensis'; Wikipedia 'Brain size'" },
  { fact: "Tulang termuda di Liang Bua sekitar 60.000 tahun; alat batu termuda sekitar 50.000 tahun (perkiraan lama 12.000 tahun dikoreksi)", source: "Wikipedia 'Homo floresiensis'; Sutikna et al. 2016, Nature" },
  { fact: "Homo sapiens sudah ada sekitar 300.000 tahun", source: "Wikipedia 'Homo sapiens'; Hublin et al. 2017" },
];

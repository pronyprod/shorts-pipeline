// EPISODE 38 (sejarah, bank S13): Jalan Raya Pos Daendels, Batavia-Surabaya dari empat puluh hari jadi sekitar seminggu.
// Not a timely slot (38); no series (newFormats off). Every fact: SOURCES and episodes/Ep038.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, jalan mudik Pantura itu sebagian dibangun lebih dari dua ratus tahun lalu?!" },
  { id: "nama", part: "context", pause: 0.5, say: "Namanya Jalan Raya Pos, dari Anyer sampai Panarukan, panjangnya sekitar seribu kilometer." },
  { id: "daendels", part: "story", pause: 0.5, say: "Gubernur Jenderal Daendels memerintahkannya tahun seribu delapan ratus delapan." },
  { id: "sekarang", part: "story", pause: 0.8, say: "Sekarang Jakarta sampai Surabaya, naik mobil cukup sehari." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, dulu butuh berapa hari?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Empat puluh hari!" },
  { id: "pos", part: "twist", pause: 0.5, say: "Setelah jalan jadi, perjalanan pos itu cuma sekitar seminggu." },
  { id: "pantura", part: "today", pause: 0.6, say: "Sebagian jalurnya sekarang jadi Pantura, jalan mudik langganan tiap Lebaran." },
  { id: "wah", part: "today", pause: 0.6, say: "Wah, gila ya!" },
  { id: "question", part: "question", pause: 0.4, say: "Kamu mudik lewat Pantura?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep038: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["jalan mudik Pantura", "dua ratus tahun"],
  nama: ["Jalan Raya Pos", "seribu kilometer"],
  daendels: ["Daendels", "seribu delapan ratus delapan"],
  sekarang: ["cukup sehari"],
  tebak: ["berapa hari"],
  reveal: ["Empat puluh hari"],
  pos: ["sekitar seminggu"],
  pantura: ["Pantura", "jalan mudik"],
  wah: ["gila ya"],
  question: ["lewat Pantura"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "sebelum Jalan Raya Pos, perjalanan Batavia ke Surabaya memakan sekitar 40 hari; sesudahnya sekitar seminggu",
    guessable: false,
    why: "orang tahu jalan itu tua, tapi tidak bisa menebak bahwa dulu menempuh Jawa butuh lebih dari sebulan; angkanya tidak bisa dihitung dari yang sudah disebut",
    contrast: { line: "sekarang", known: "sekarang Jakarta ke Surabaya cukup sehari naik mobil", screen: "Sekarang: 1 hari" },
  },
];
export const PAYOFF = {
  question: "Jalan mudik Pantura itu dari mana asalnya?",
  asks: "hook",
  answers: ["nama", "daendels", "reveal", "pos"],
};
export const SHAPE = "journey";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'dua ratus tahun'",
    nama: "clear and steady, relaxed, a little proud",
    daendels: "storytelling, curious, clear and steady",
    sekarang: "casual, matter of fact, setting up the contrast",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, punch on 'empat puluh'",
    pos: "impressed, clear, steady",
    pantura: "warm and familiar, a smile, clear and steady",
    wah: "amazed and amused, short",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { lengthKm: 1000, orderYear: 1808, daysBefore: 40, daysAfter: 7 };

export const SOURCES = [
  { fact: "Jalan Raya Pos: Anyer di barat sampai Panarukan di timur, dibangun masa pemerintahan Daendels 1808-1811 (kemudian diperpanjang sampai Banyuwangi)", source: "Wikipedia 'Great Post Road' (diakses 12 Des 2026)" },
  { fact: "Panjang sekitar 1.000 km; perintah (besluit) Daendels dikeluarkan di Semarang 5 Mei 1808", source: "Wikipedia id 'Jalan Raya Pos' (diakses 12 Des 2026)" },
  { fact: "Perjalanan dari Batavia (ke Surabaya) yang sebelumnya 40 hari dipangkas jadi sekitar seminggu (tujuh hari)", source: "Republika 21 Jun 2018 'Jalan Daendels yang mulai terlupakan'; Viva 'Jalan darah membawa berkah' (diakses 12 Des 2026)" },
  { fact: "Jalan Pantura sebagian besar mengikuti rute lama (tidak seluruhnya)", source: "Wikipedia 'Great Post Road'; Wikipedia id 'Jalan Raya Pos'" },
  { fact: "Jakarta-Surabaya naik kendaraan bermotor bisa ditempuh dalam kurang dari sehari (rekor motor sekitar 10 jam)", source: "detikOto 'Pria Ini Pegang Rekor Touring Jakarta-Surabaya Naik Motor 10 Jam'" },
];

// EPISODE 35 (Kenapa/flag, bank V22): Bendera Pusaka asli vs salinan yang dikibarkan tiap 17 Agustus. No timely topic found
// (the solstice 22 Dec was already Ep025). Not a series (newFormats off). Every fact: SOURCES and episodes/Ep035.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, bendera yang berkibar tiap tujuh belas Agustus itu bukan bendera aslinya?!" },
  { id: "pusaka", part: "context", pause: 0.5, say: "Bendera aslinya namanya Bendera Pusaka, dijahit tangan oleh Ibu Fatmawati." },
  { id: "jahit", part: "story", pause: 0.5, say: "Kain katun merah dan putih dijahit jadi satu, tahun seribu sembilan ratus empat puluh empat." },
  { id: "proklamasi", part: "story", pause: 0.5, say: "Bendera itu pertama berkibar saat proklamasi kemerdekaan." },
  { id: "belanda", part: "story", pause: 0.8, say: "Waktu Belanda masuk Yogyakarta, bendera itu harus disembunyikan." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, bendera itu diapakan?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Dipisah antara merah dan putih, lalu dibawa di tas yang berbeda!" },
  { id: "sambung", part: "twist", pause: 0.5, say: "Setelah situasi aman, pemuda yang membawanya menjahitnya kembali." },
  { id: "rapuh", part: "twist", pause: 0.6, say: "Karena kainnya sudah rapuh, sekarang yang dikibarkan tiap tahun adalah salinannya." },
  { id: "today", part: "today", pause: 0.5, say: "Jadi bendera aslinya dijaga, nggak lagi dikibarkan." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah ikut upacara bendera?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep035: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["tujuh belas Agustus", "bukan bendera aslinya"],
  pusaka: ["Bendera Pusaka", "Ibu Fatmawati"],
  jahit: ["merah dan putih"],
  proklamasi: ["proklamasi kemerdekaan"],
  belanda: ["Yogyakarta", "disembunyikan"],
  tebak: ["diapakan"],
  reveal: ["Dipisah antara merah dan putih", "tas yang berbeda"],
  sambung: ["menjahitnya kembali"],
  rapuh: ["rapuh", "salinannya"],
  today: ["dijaga"],
  question: ["upacara bendera"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "saat Belanda masuk Yogyakarta (Desember 1948), Bendera Pusaka dipisah jadi dua bagian, merah dan putih, dibawa Husein Mutahar di dua tas berbeda, lalu dijahit kembali setelah aman",
    guessable: false,
    why: "orang tahu bendera disembunyikan, tapi tidak ada yang menebak benderanya dipisah jadi dua dan dibawa dalam dua tas; tidak ada di pelajaran sekolah",
    contrast: { line: "jahit", known: "Bendera Pusaka itu dua kain yang dijahit jadi satu lembar utuh", screen: "SATU LEMBAR UTUH" },
  },
];
export const PAYOFF = {
  question: "Kenapa bendera 17 Agustus bukan yang asli?",
  asks: "hook",
  answers: ["pusaka", "belanda", "reveal", "rapuh"],
};
export const SHAPE = "history";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!' that flows with no pause into 'Tau gak sih', then on like a friend sharing a gripping fact, punch on 'bukan bendera aslinya'",
    pusaka: "clear and steady, relaxed, a little proud",
    jahit: "storytelling, clear and steady, warm",
    proklamasi: "clear, proud and steady",
    belanda: "a little tense, clear and steady, slowing slightly at the end",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, each word flowing into the next (not drawn out), punch on 'Dipisah'",
    sambung: "relieved, clear and steady",
    rapuh: "clear, a little sympathetic, steady, a lift on 'salinannya'",
    today: "calm, thoughtful and clear",
    question: "warm, friendly and direct, inviting the viewer to answer",
    tulis: "warm, friendly, a smile in the voice",
  } as Record<SegmentId, string>,
};

export const NUM = { sewnYear: 1944 };

export const SOURCES = [
  { fact: "Bendera Pusaka dijahit tangan oleh Fatmawati dari dua blok kain katun merah dan putih yang diterima Oktober 1944 (dari pihak Jepang)", source: "Setneg 'Bendera Pusaka, Harta Berharga yang Harus Dijaga'; Wikipedia 'Bendera Pusaka'" },
  { fact: "Pertama dikibarkan 17 Agustus 1945 di Pegangsaan Timur 56, Jakarta, setelah proklamasi", source: "Setneg; Wikipedia 'Bendera Pusaka'" },
  { fact: "Saat Belanda menguasai Yogyakarta (Operatie Kraai, 19 Des 1948) Husein Mutahar dipercaya melindungi bendera; bendera dipisah jadi dua bagian (merah dan putih) dibawa di dua tas berbeda, kemudian dijahit kembali dan diserahkan ke Soedjono untuk dikembalikan ke Sukarno di Bangka", source: "Wikipedia 'Bendera Pusaka' (cut in half, Mutahar, Soedjono); Tirto 'Husein Mutahar, penyelamat Bendera Pusaka'; Kompas TV (Juni 1949)" },
  { fact: "Bendera asli rapuh, jadi upacara memakai salinan (duplikat); salinan pertama 1969 (pewarna merah asli tidak cocok, dipakai wol Inggris), dipakai sampai 1984; salinan kedua 1985; ketiga 2015", source: "Setneg; detik 'Kisah Bendera Pusaka dan Replikanya'; NU Online 'Kisah duplikat bendera merah putih di Istana Negara'" },
];

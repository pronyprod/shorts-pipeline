// EPISODE 41 (Kenapa/flag, bank V22; new script for the topic of dropped Ep035, never released): Bendera Pusaka, kainnya dari Jepang; asli vs salinan 17 Agustus.
// Not timely, not a series. Every fact: SOURCES and episodes/Ep041.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau nggak sih, bendera yang berkibar tiap tujuh belas Agustus itu bukan bendera aslinya?!" },
  { id: "pusaka", part: "context", pause: 0.5, say: "Bendera aslinya namanya Bendera Pusaka, dijahit tangan oleh Ibu Fatmawati." },
  { id: "simbol", part: "story", pause: 0.8, say: "Bendera ini simbol bangsa kita lepas dari penjajahan." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, kainnya dikasih siapa?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.6, say: "Orang JEPANG, tahun seribu sembilan ratus empat puluh empat!" },
  { id: "janji", part: "twist", pause: 0.5, say: "Waktu itu Jepang baru berjanji mau memberi kemerdekaan." },
  { id: "proklamasi", part: "twist", pause: 0.5, say: "Setahun kemudian bendera itu berkibar saat proklamasi." },
  { id: "belanda", part: "twist", pause: 0.5, say: "Tahun seribu sembilan ratus empat puluh delapan, benderanya dipisah jadi dua, dibawa di dua tas!" },
  { id: "sambung", part: "twist", pause: 0.6, say: "Setelah aman, benderanya dijahit lagi." },
  { id: "rapuh", part: "today", pause: 0.5, say: "Karena rapuh, yang dikibarkan sekarang cuma salinannya." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah ikut upacara bendera?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep041: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["tujuh belas Agustus", "bukan bendera aslinya"],
  pusaka: ["Bendera Pusaka", "Ibu Fatmawati"],
  simbol: ["lepas dari penjajahan"],
  tebak: ["dikasih siapa"],
  reveal: ["JEPANG", "seribu sembilan ratus empat puluh empat"],
  janji: ["berjanji", "kemerdekaan"],
  proklamasi: ["proklamasi"],
  belanda: ["dipisah jadi dua", "dua tas"],
  sambung: ["dijahit lagi"],
  rapuh: ["rapuh", "salinannya"],
  question: ["upacara bendera"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "kain merah putih untuk Bendera Pusaka diberikan pihak Jepang (Hitoshi Shimizu, pimpinan Barisan Propaganda Jepang, lewat Chairul Basri) pada Oktober 1944, setelah janji kemerdekaan PM Koiso September 1944",
    guessable: false,
    why: "bendera kemerdekaan identik dengan perlawanan pada penjajah, jadi orang tidak menyangka kainnya pemberian Jepang; tidak ada di angka atau hal yang sudah disebut",
    contrast: { line: "simbol", known: "bendera ini simbol bangsa kita lepas dari penjajahan", screen: "SIMBOL MERDEKA" },
  },
];
export const PAYOFF = {
  question: "Kenapa bendera 17 Agustus bukan yang asli?",
  asks: "hook",
  answers: ["belanda", "sambung"],
};
export const SHAPE = "history";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!' that flows with no pause into 'Tau nggak sih', then on like a friend sharing a gripping fact, punch on 'bukan bendera aslinya'",
    pusaka: "clear and steady, relaxed, a little proud",
    simbol: "proud, clear and steady, setting up a contrast",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear surprised reveal at a steady natural pace, each word flowing into the next (not drawn out), punch on 'JEPANG'",
    janji: "matter-of-fact, clear and steady",
    proklamasi: "clear, proud and steady",
    belanda: "a little tense, clear and steady, slowing slightly at the end",
    sambung: "relieved, clear and steady",
    rapuh: "clear, a little sympathetic, steady, a lift on 'salinannya'",
    question: "warm, friendly and direct, inviting the viewer to answer",
    tulis: "warm, friendly, a smile in the voice",
  } as Record<SegmentId, string>,
};

export const NUM = { clothYear: 1944, proclamation: 1945, split: 1948 };

export const SOURCES = [
  { fact: "Kain katun merah dan putih diberikan Hitoshi Shimizu (pimpinan Barisan Propaganda Jepang) lewat Chairul Basri, Oktober 1944, setelah janji kemerdekaan PM Koiso September 1944; dijahit tangan oleh Fatmawati", source: "Setneg 'Bendera Pusaka, Harta Berharga yang Harus Dijaga' (catatan Fatmawati); Wikipedia 'Bendera Pusaka'" },
  { fact: "Pertama dikibarkan 17 Agustus 1945 di Pegangsaan Timur 56, Jakarta, saat proklamasi", source: "Setneg; Wikipedia 'Bendera Pusaka' (id/en)" },
  { fact: "Saat Belanda menguasai Yogyakarta (Operatie Kraai, 19 Des 1948) Husein Mutahar dipercaya melindungi bendera; bendera dipisah jadi dua bagian dibawa di dua tas, lalu dijahit kembali dan diserahkan ke Soedjono untuk dikembalikan ke Sukarno di Bangka", source: "Wikipedia 'Bendera Pusaka' (cut in half, Mutahar, Soedjono); Wikipedia 'Operation Kraai' (19 Des 1948); Tirto 'Husein Mutahar, penyelamat Bendera Pusaka'" },
  { fact: "Bendera asli rapuh, jadi yang dikibarkan di upacara adalah salinan (salinan pertama, kedua 1985, ketiga 2015)", source: "Setneg; Wikipedia 'Bendera Pusaka' (id): salinan sutra karena rapuh" },
];

// EPISODE 56 (mitos, bank M5): kamar 308 Hotel Samudra Beach dikhususkan buat Nyi Roro Kidul; Sukarno ikut menentukan lokasinya.
// Legend is told as "konon / dalam legenda". Not timely; no series (newFormats off). Every fact: SOURCES and episodes/Ep056.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, ada hotel yang menyimpan satu kamar khusus buat Nyi Roro Kidul, sang ratu laut?!" },
  { id: "context", part: "context", pause: 0.5, say: "Namanya Hotel Samudra Beach, di Pelabuhan Ratu, Jawa Barat." },
  { id: "legenda", part: "story", pause: 0.6, say: "Konon, sang ratu menguasai laut selatan Jawa dan suka warna hijau." },
  { id: "kamar", part: "story", pause: 0.6, say: "Kamar nomor tiga ratus delapan dihias serba hijau, khusus buat dia." },
  { id: "biasa", part: "twist", pause: 0.7, say: "Hotel biasa pasti ingin semua kamarnya laku disewa." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, siapa ikut memilih lokasi hotelnya?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Presiden Sukarno sendiri!" },
  { id: "lukisan", part: "today", pause: 0.6, say: "Di kamar itu ada lukisan sang ratu karya Basuki Abdullah." },
  { id: "today", part: "today", pause: 0.6, say: "Sampai sekarang, pengunjung pantai selatan diingatkan jangan pakai baju hijau." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu berani nginap di kamar itu?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep056: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["Nyi Roro Kidul", "satu kamar khusus"],
  context: ["Pelabuhan Ratu"],
  legenda: ["warna hijau"],
  kamar: ["tiga ratus delapan"],
  biasa: ["semua kamarnya"],
  tebak: ["siapa"],
  reveal: ["Presiden Sukarno"],
  lukisan: ["Basuki Abdullah"],
  today: ["jangan pakai baju hijau"],
  question: ["nginap"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Presiden Sukarno terlibat dalam penentuan lokasi dan gagasan Hotel Samudra Beach; kamar 308 dihias hijau dan dikhususkan untuk Nyai Roro Kidul, dengan lukisan karya Basuki Abdullah",
    guessable: false,
    why: "orang mengira kamar angker itu cuma gimmick hotel; keterlibatan presiden pertama dalam lokasi hotelnya tidak bisa ditebak",
    contrast: { line: "biasa", known: "Hotel biasa pasti ingin semua kamarnya laku disewa", screen: "Semua kamar harus laku" },
  },
];
export const PAYOFF = {
  question: "Hotel mana yang menyimpan kamar khusus buat Nyi Roro Kidul, dan siapa di balik lokasinya?",
  asks: "hook",
  answers: ["context", "kamar", "reveal"],
};
export const SHAPE = "legend";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a very short surprised 'Hah?!' and NO pause after it, the next word 'Tau' follows immediately in the same breath, like a friend sharing a fun fact, punch on 'Nyi Roro Kidul'",
    context: "clear and steady, informative, a little curious",
    legenda: "storytelling, clear and steady, a little mysterious, 'Konon' like a folk tale",
    kamar: "clear and steady, slight emphasis on 'tiga ratus delapan'",
    biasa: "light, matter-of-fact, setting up a contrast",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear amazed reveal at a steady natural pace, punch on 'Presiden Sukarno'",
    lukisan: "clear and steady, curious",
    today: "light and a little spooky, clear and steady",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { room: 308 };

export const SOURCES = [
  { fact: "Hotel Samudra Beach, Palabuhanratu, Jawa Barat, menyimpan kamar 308 yang dihias hijau dan dikhususkan untuk Nyai Roro Kidul", source: "Wikipedia 'Nyai Roro Kidul', bagian Samudra Beach Hotel (diakses 28 Des 2026)" },
  { fact: "Kamar 308 memajang lukisan sang ratu karya Basuki Abdullah", source: "Wikipedia 'Nyai Roro Kidul' (diakses 28 Des 2026)" },
  { fact: "Presiden Sukarno terlibat dalam lokasi persis dan gagasan hotel", source: "Wikipedia 'Nyai Roro Kidul' (diakses 28 Des 2026)" },
  { fact: "Hijau dipercaya warna kesukaannya; pengunjung pantai selatan Jawa diperingatkan jangan memakai hijau (kepercayaan)", source: "Wikipedia 'Nyai Roro Kidul' (diakses 28 Des 2026)" },
  { fact: "Legenda: penguasa laut selatan Jawa", source: "Wikipedia 'Nyai Roro Kidul'" },
];

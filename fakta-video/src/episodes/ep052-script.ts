// EPISODE 52 (geografi, emergency/evergreen): Selat Sunda (24 km) lebih sempit dari Selat Dover (33 km); dangkal, dulu daratan.
// Not timely; no series (newFormats off). Every fact: SOURCES and episodes/Ep052.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, selat antara Jawa dan Sumatra ternyata lebih sempit dari Selat Dover?!" },
  { id: "dover", part: "context", pause: 0.5, say: "Selat Dover itu penyeberangan laut terkenal antara Inggris dan Prancis." },
  { id: "lebar", part: "story", pause: 0.8, say: "Lebarnya paling sempit sekitar tiga puluh tiga kilometer." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, selat kita selebar berapa?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Cuma dua puluh empat kilometer, lebih pendek!" },
  { id: "dangkal", part: "twist", pause: 0.5, say: "Lautnya juga dangkal, di bagian tertentu cuma dua puluh meter." },
  { id: "zamanes", part: "twist", pause: 0.5, say: "Waktu zaman es, permukaan laut turun sekitar seratus dua puluh meter." },
  { id: "nyambung", part: "twist", pause: 0.6, say: "Jadi dulu Jawa dan Sumatra nyambung lewat daratan!" },
  { id: "today", part: "today", pause: 0.6, say: "Sekarang, feri Merak ke Bakauheni butuh dua sampai tiga jam." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah nyeberang Selat Sunda?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep052: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["Jawa dan Sumatra", "lebih sempit"],
  dover: ["Inggris dan Prancis"],
  lebar: ["tiga puluh tiga kilometer"],
  tebak: ["selebar berapa"],
  reveal: ["dua puluh empat kilometer"],
  dangkal: ["dua puluh meter"],
  zamanes: ["seratus dua puluh meter"],
  nyambung: ["nyambung lewat daratan"],
  today: ["dua sampai tiga jam"],
  question: ["Selat Sunda"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Selat Sunda (Jawa-Sumatra) hanya selebar 24 km di titik tersempit, lebih sempit dari Selat Dover (sekitar 33 km); dangkal (minimum sekitar 20 m) sehingga saat zaman es (laut turun ~120 m) Jawa dan Sumatra tersambung daratan",
    guessable: false,
    why: "orang mengira selat yang dilayari feri berjam-jam itu lebar; ukuran 24 km dan fakta dulu daratan tidak bisa ditebak",
    contrast: { line: "lebar", known: "Selat Dover terkenal sempit, sekitar 33 km", screen: "Dover: 33 km" },
  },
];
export const PAYOFF = {
  question: "Benarkah selat Jawa-Sumatra lebih sempit dari Selat Dover?",
  asks: "hook",
  answers: ["lebar", "reveal", "dangkal", "zamanes", "nyambung"],
};
export const SHAPE = "numbers";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'lebih sempit'",
    dover: "clear and steady, informative, a little curious",
    lebar: "clear and steady, setting up the comparison, slight emphasis on 'tiga puluh tiga'",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, punch on 'dua puluh empat'",
    dangkal: "curious, clear and steady, a little amazed",
    zamanes: "storytelling, clear and steady, slightly mysterious",
    nyambung: "amazed, a clear exclamation at a steady natural pace",
    today: "light and relaxed, clear and steady",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { dover: 33, sunda: 24, depth: 20, drop: 120 };

export const SOURCES = [
  { fact: "Selat Sunda: lebar minimum 24 km (antara Tanjung Tua di Sumatra dan Tanjung Pujat di Jawa); kedalaman minimum hanya 20 m di ujung timur laut", source: "Wikipedia 'Sunda Strait' (diakses 25 Des 2026)" },
  { fact: "Selat Dover: jarak terpendek 20,6 mil = 33,2 km (kotak info: 33,0 km); kedalaman maksimum 68 m", source: "Wikipedia 'Strait of Dover' (diakses 25 Des 2026)" },
  { fact: "Selat Dover memisahkan Inggris dan Prancis", source: "Wikipedia 'Strait of Dover'" },
  { fact: "Saat Last Glacial Maximum permukaan laut turun sekitar 120 m dan seluruh Paparan Sunda terbuka; daratan menyambung Kalimantan, Jawa, Sumatra dengan Semenanjung Malaya", source: "Wikipedia 'Sundaland' (diakses 25 Des 2026)" },
  { fact: "Penyeberangan feri Merak-Bakauheni (Jawa-Sumatra, Selat Sunda) sekitar 2-3 jam untuk feri reguler", source: "Wikipedia Indonesia 'Pelabuhan Merak' (diakses 25 Des 2026)" },
  { fact: "Hitungan sendiri: kedalaman 20 m jauh di bawah 120 m penurunan laut, jadi dasar selat terbuka saat zaman es", source: "dihitung dari dua angka di atas" },
];

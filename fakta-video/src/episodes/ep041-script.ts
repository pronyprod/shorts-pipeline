// EPISODE 41 (vs dunia, bank D2): Sumatra lebih luas dari Swedia, tapi penduduknya lebih dari lima kali lipat. Not timely (41); no series (newFormats off).
// Every fact: SOURCES and episodes/Ep041.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, Pulau Sumatra ternyata lebih luas dari negara Swedia?!" },
  { id: "nama", part: "context", pause: 0.5, say: "Swedia itu negara besar di Eropa utara, tempat asal IKEA." },
  { id: "luas", part: "story", pause: 0.5, say: "Sumatra luasnya hampir lima ratus ribu kilometer persegi." },
  { id: "swedia", part: "story", pause: 0.8, say: "Swedia cuma empat ratus lima puluh ribu, isinya sepuluh juta orang." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, penduduk Sumatra berapa juta?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Lima puluh delapan juta orang!" },
  { id: "kali", part: "twist", pause: 0.6, say: "Itu lebih dari lima kali penduduk Swedia!" },
  { id: "today", part: "today", pause: 0.6, say: "Dari ujung Aceh sampai Lampung, pulaunya ramai banget." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu tinggal di pulau mana?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep041: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["lebih luas"],
  nama: ["IKEA"],
  luas: ["lima ratus ribu"],
  swedia: ["empat ratus lima puluh ribu", "sepuluh juta"],
  tebak: ["berapa juta"],
  reveal: ["Lima puluh delapan juta"],
  kali: ["lima kali"],
  today: ["Aceh", "Lampung"],
  question: ["pulau mana"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Sumatra berpenduduk 58,6 juta (sensus 2020), lebih dari lima kali Swedia yang luasnya hampir sama (Swedia sekitar 10,6 juta)",
    guessable: false,
    why: "angka penduduk Sumatra tidak bisa dihitung dari luasnya atau dari angka Swedia yang disebut; kebanyakan orang tidak tahu pulau seluas satu negara Eropa dihuni 58 juta orang",
    contrast: { line: "swedia", known: "Swedia seluas Sumatra cuma berisi sepuluh juta orang", screen: "SWEDIA 450.000 km²" },
  },
];
export const PAYOFF = {
  question: "Benarkah Sumatra lebih luas dari Swedia?",
  asks: "hook",
  answers: ["luas", "swedia", "reveal", "kali"],
};
export const SHAPE = "place";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'lebih luas'",
    nama: "clear and steady, storytelling",
    luas: "clear and steady, a little proud",
    swedia: "matter-of-fact, clear and steady, a small contrast on 'cuma'",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, punch on 'lima puluh delapan'",
    kali: "amused, a little incredulous, short",
    today: "light, lively and natural, a friendly conversational rhythm, proud of the island",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and relaxed, taking a moment on each word, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { sumatraKm2: 482287, swedenKm2: 450295, sumatraPop: 58557211, swedenPop: 10600000 };

export const SOURCES = [
  { fact: "Sumatra 482.286 km² (473.481 km² pulau utama), pulau terbesar keenam di dunia; Swedia 450.295 km² (total)", source: "Wikipedia 'Sumatra' dan 'Sweden' (en), diakses 15 Des 2026; Sumatra dengan pulau sekitarnya; selisih juga dicek pada peta Natural Earth (471.000 vs 443.000 km², rasio 1,06)" },
  { fact: "Penduduk Sumatra 58.557.211 (sensus 2020, BPS)", source: "Wikipedia 'Sumatra' (tabel provinsi, sensus 2020); BPS Sensus Penduduk 2020" },
  { fact: "Penduduk Swedia sekitar 10,6 juta (perkiraan terbaru)", source: "Wikipedia 'Sweden' (10.613.531, perkiraan Juli 2026); SCB Statistics Sweden" },
  { fact: "Swedia di Eropa utara; IKEA berasal dari Swedia", source: "Wikipedia 'Sweden', 'IKEA' (didirikan 1943 di Älmhult, Swedia)" },
  { fact: "58.557.211 / 10.613.531 = 5,5 (lebih dari lima kali)", source: "hitungan" },
  { fact: "Sumatra dari Aceh sampai Lampung (ujung utara dan selatan pulau)", source: "Wikipedia 'Sumatra' (provinsi Aceh dan Lampung)" },
];

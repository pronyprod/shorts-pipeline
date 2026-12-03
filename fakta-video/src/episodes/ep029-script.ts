// EPISODE 29 (sejarah, bank S7): Samudra Raksa, kapal relief Borobudur berlayar ke Afrika. Mini story, scene library. Not timely, no series (29).
// Every fact: SOURCES and episodes/Ep029.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", say: "Kapal di relief Borobudur ini ternyata bisa berlayar! Bahkan sampai Afrika." },
  { id: "build", say: "Lalu tahun dua ribu tiga, sekelompok orang membuatnya lagi. Panjangnya sembilan belas meter. Namanya Samudra Raksa." },
  { id: "route", say: "Dari Jakarta, kapal ini lewat Madagaskar, Afrika Selatan, sampai Ghana!" },
  { id: "tebak", say: "Tebak dulu di komentar: berapa bulan perjalanannya?" },
  { id: "reveal", say: "Sekitar enam bulan! Mereka tiba di Ghana bulan Februari dua ribu empat." },
  { id: "today", say: "Sekarang kapalnya dipajang di museum, dekat Borobudur." },
  { id: "question", say: "Kamu pernah ke Borobudur? Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep029: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["relief Borobudur", "Afrika"],
  build: ["dua ribu tiga", "sembilan belas meter", "Samudra Raksa"],
  route: ["Madagaskar", "Ghana"],
  tebak: ["berapa bulan"],
  reveal: ["enam bulan", "Februari dua ribu empat"],
  today: ["museum"],
  question: ["Borobudur"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "curious and intriguing, punch on 'bisa berlayar' and a small lift on 'Afrika'",
    build: "a small pause after 'Lalu', then building, punch on 'Samudra Raksa'",
    route: "adventurous and excited, punch on 'Ghana'",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on 'enam bulan'",
    today: "warm, calm and proud",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { lengthM: 19, startYear: 2003, months: 6, arrive: "2004-02-23" };

export const SOURCES = [
  { fact: "Samudra Raksa: replika kapal berdasarkan relief kapal di Candi Borobudur, dibuat 2003, panjang 19 m", source: "Wikipedia 'Samudra Raksa' (diakses 4 Des 2026)" },
  { fact: "Relief Borobudur menggambarkan kapal kayu bercadik ganda, abad ke-8 sampai ke-9, layar tanja", source: "Wikipedia 'Borobudur ship' (diakses 4 Des 2026)" },
  { fact: "Ekspedisi Agustus 2003 sampai Februari 2004: berangkat Tanjung Priok 30 Agustus 2003, tiba Tema/Accra, Ghana 23 Februari 2004 (sekitar 6 bulan); lewat Madagaskar dan Afrika Selatan", source: "Wikipedia 'Samudra Raksa'; Philip Beale, ZIFF Journal 3 (2006) 17-24 via 'Borobudur ship'" },
  { fact: "Rute 'Jalur Kayu Manis' (Cinnamon Route)", source: "Wikipedia 'Samudra Raksa'" },
  { fact: "Kapal dipajang di Museum Samudra Raksa, di Taman Arkeologi Borobudur (dibuka 31 Agustus 2005)", source: "Wikipedia 'Samudra Raksa'" },
];

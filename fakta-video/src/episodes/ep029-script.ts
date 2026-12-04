// EPISODE 29 (sejarah, bank S7; TEST remake with the 4 Dec 2026 story rules): kapal relief Borobudur, Samudra Raksa, Jakarta -> Ghana 2003-2004.
// Every fact: SOURCES and episodes/Ep029.md. Not a series (29 does not end in 7/8), timely slot is 30.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.5, say: "Hah?? Tau gak sih, ada kapal dari zaman Borobudur yang bisa sampai Afrika?!" },
  { id: "context", part: "context", pause: 0.6, say: "Kapal itu terukir di relief Borobudur, bukti nenek moyang kita pelaut ulung." },
  { id: "build", part: "story", pause: 0.4, say: "Tahun dua ribu tiga, orang membangunnya lagi untuk menguji: sanggupkah menyeberangi samudra?" },
  { id: "danger", part: "story", pause: 0.7, say: "Apalagi harus melewati Tanjung Harapan, yang dulu dijuluki Tanjung Badai." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Tebak dulu di komentar: berapa bulan mereka di tengah laut?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.6, say: "Hampir enam bulan, lalu mendarat di Ghana!" },
  { id: "today", part: "today", pause: 0.6, say: "Sekarang kapalnya dipajang di museum dekat Borobudur." },
  { id: "question", part: "question", say: "Kalau kamu pernah ke Borobudur, tulis di komentar ya!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep029: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["kapal", "Afrika"],
  context: ["relief Borobudur"],
  build: ["membangunnya lagi"],
  danger: ["Tanjung Badai"],
  tebak: ["berapa bulan"],
  reveal: ["Hampir enam bulan", "Ghana"],
  today: ["museum"],
  question: ["Borobudur"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "shocked and excited like a friend who just heard something unbelievable, punch on 'Hah' and 'Afrika'",
    context: "curious, explaining warmly, proud on 'pelaut ulung'",
    build: "storytelling, serious and curious, a lift on 'sanggupkah'",
    danger: "tense and a little worried, slowing on 'Tanjung Badai'",
    tebak: "playful challenge to the viewer, a beat of anticipation at the end",
    reveal: "the key line: relieved and proud, a clear happy reveal, punch on 'Ghana'",
    today: "warm and calm, a little proud",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { year: 2003, months: 6, centuryRelief: 8 };

export const SOURCES = [
  { fact: "Kapal di relief Borobudur (abad ke-8 Jawa); Samudra Raksa = replika untuk menguji apakah pelayaran jarak jauh/perdagangan kuno mungkin", source: "Wikipedia 'Samudra Raksa' (dibaca 4 Des 2026)" },
  { fact: "Dibangun 2003 di Kepulauan Kangean, diresmikan 15 Juli 2003 di Benoa; berangkat dari Jakarta Agustus 2003", source: "Wikipedia 'Samudra Raksa' (tanggal berangkat berbeda antar sumber: 15 atau 30 Agustus; tidak disebut di suara)" },
  { fact: "Lewat Seychelles, Madagaskar, Tanjung Harapan, tiba di Tema/Accra, Ghana 23 Februari 2004 (±6 bulan)", source: "Wikipedia 'Samudra Raksa'; Arab News 'Borobudur Ship Follows Ancient Spice Route'" },
  { fact: "Tanjung Harapan awalnya dinamai Cabo das Tormentas (Tanjung Badai) oleh Bartolomeu Dias", source: "Wikipedia 'Cape of Good Hope'" },
  { fact: "Kapal dipajang di Museum Samudra Raksa, beberapa ratus meter utara Candi Borobudur (dibuka 31 Agustus 2005)", source: "Wikipedia 'Samudra Raksa' / 'Samudra Raksa Museum'" },
];

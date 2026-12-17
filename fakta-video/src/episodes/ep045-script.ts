// EPISODE 45 (geografi, evergreen emergency, old-format control): Cina selebar Indonesia tapi cuma satu zona waktu; di ujung barat matahari terbit jam 10 pagi.
// Not timely, no series. Every fact: SOURCES and episodes/Ep045.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau nggak sih, ada negara selebar Indonesia yang cuma punya satu jam?!" },
  { id: "cina", part: "context", pause: 0.5, say: "Negara itu Cina, lebarnya hampir lima ribu kilometer." },
  { id: "tiga", part: "story", pause: 0.4, say: "Indonesia dari Sabang sampai Merauke aja punya tiga zona waktu." },
  { id: "satu", part: "story", pause: 0.4, say: "Tapi seluruh Cina cuma pakai satu jam yang sama." },
  { id: "jauh", part: "story", pause: 0.8, say: "Orang di ujung barat ikut jam yang sama, ribuan kilometer dari ibu kotanya." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, matahari terbitnya jam berapa?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Jam sepuluh pagi, kalau lagi musim dingin!" },
  { id: "toko", part: "today", pause: 0.5, say: "Makanya toko di sana baru buka sekitar jam sepuluh." },
  { id: "jam", part: "today", pause: 0.6, say: "Sebagian warga sampai pakai jam sendiri, yang lebih lambat dua jam." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu biasa bangun jam berapa?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep045: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["satu jam"],
  cina: ["hampir lima ribu kilometer"],
  tiga: ["tiga zona waktu"],
  satu: ["satu jam"],
  jauh: ["ujung barat"],
  tebak: ["matahari terbitnya"],
  reveal: ["Jam sepuluh pagi", "musim dingin"],
  toko: ["baru buka"],
  jam: ["jam sendiri", "dua jam"],
  question: ["bangun"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Di ujung barat Cina (Xinjiang), yang ikut jam Beijing, matahari terbit sekitar jam 10 pagi di musim dingin (Akto, 1 Januari: 10:16 waktu Beijing)",
    guessable: false,
    why: "orang tahu Cina cuma satu zona waktu, tapi tidak tahu efeknya: matahari baru terbit jam sepuluh pagi, tokonya baru buka jam sepuluh; jamnya tidak bisa dihitung dari yang sudah disebut",
    contrast: { line: "tiga", known: "Indonesia selebar itu punya tiga zona waktu", screen: "Indonesia: 3 zona waktu" },
  },
];
export const PAYOFF = {
  question: "Apa akibatnya satu jam untuk negara selebar itu?",
  asks: "hook",
  answers: ["reveal"],
};
export const SHAPE = "numbers";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a very short, sharp, surprised 'Hah?!' with NO pause after it, the next word follows immediately, like a friend sharing a story, punch on 'satu jam'",
    cina: "clear and steady, storytelling",
    tiga: "clear and steady, setting up a contrast",
    satu: "surprised, clear and steady",
    jauh: "clear and steady, a little disbelief, building up",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear proud reveal at a steady natural pace, punch on 'sepuluh'",
    toko: "matter-of-fact with a wry smile, clear and steady",
    jam: "amused, clear and steady",
    question: "warm, friendly and direct, inviting the viewer to answer",
    tulis: "warm, friendly, a smile in the voice",
  } as Record<SegmentId, string>,
};

export const NUM = { chinaWidthKm: 4890, indonesiaZones: 3, chinaZones: 1, sunriseHour: 10 };

export const SOURCES = [
  { fact: "Cina memakai satu waktu standar nasional, UTC+8 (waktu Beijing)", source: "Wikipedia 'Time in China' (en), diakses 17 Des 2026" },
  { fact: "Lebar Cina dari ujung barat ke timur hampir lima ribu kilometer (73°26'E-134°46'E; dihitung haversine antar titik ekstrem, sekitar 4.890 km)", source: "Wikipedia 'Time in China' (bujur); dihitung dengan skrip (R 6371,0088 km)" },
  { fact: "Indonesia punya tiga zona waktu: WIB UTC+7, WITA UTC+8, WIT UTC+9", source: "Wikipedia 'Time in Indonesia'; Keppres 41/1987 (lihat Ep001.md)" },
  { fact: "Akto (kabupaten paling barat Xinjiang): 1 Januari matahari terbit 10:16 (waktu Beijing), terbenam 19:44; 1 Juli 07:34-22:26", source: "Wikipedia 'Time in China' (en), bagian daylight hours" },
  { fact: "Toko dan kantor di Xinjiang umumnya buka 10:00-19:00 waktu Beijing = 08:00-17:00 waktu Urumqi", source: "Wikipedia 'Time in China' (en)" },
  { fact: "Xinjiang Time (Urumqi Time) UTC+6, tidak resmi, dipakai berdampingan oleh sebagian pihak setempat; dua jam lebih lambat dari waktu Beijing", source: "Wikipedia 'Time in China' (en)" },
];

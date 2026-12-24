// EPISODE 50 (timely slot, geography/waktu): Tahun Baru 2027 masuk Kiribati jam lima sore WIB, Pulau Baker 26 jam kemudian.
// Timely source: timeanddate.com "When Year 2027 Starts Around the World" (read 25 Dec 2026). No series. Facts: SOURCES and episodes/Ep050.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, ada tempat yang udah tahun baru, pas kita masih sore?!" },
  { id: "umum", part: "context", pause: 0.5, say: "Di Indonesia aja, Papua udah tahun baruan duluan sebelum Jakarta." },
  { id: "kiri", part: "story", pause: 0.4, say: "Tapi yang paling duluan itu negara kecil di Pasifik, namanya Kiribati." },
  { id: "terbelah", part: "story", pause: 0.4, say: "Dulu negara itu terbelah dua hari yang beda." },
  { id: "geser", part: "story", pause: 0.5, say: "Tahun seribu sembilan ratus sembilan puluh empat, mereka menggeser garis tanggal." },
  { id: "duluan", part: "story", pause: 0.8, say: "Sekarang Pulau Kiritimati duluan masuk tahun dua ribu dua puluh tujuh." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, Jakarta jam berapa saat itu?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Jam lima sore, tujuh jam sebelum kita!" },
  { id: "baker", part: "twist", pause: 0.5, say: "Pulau Baker yang kosong baru masuk dua puluh enam jam kemudian!" },
  { id: "today", part: "today", pause: 0.6, say: "Pas kembang api di Jakarta, di Pulau Baker masih jam lima pagi, hari kemarin." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu tahun baruan di mana?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep050: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["tahun baru"],
  umum: ["Papua", "duluan"],
  kiri: ["Kiribati"],
  terbelah: ["dua hari"],
  geser: ["garis tanggal"],
  duluan: ["Pulau Kiritimati"],
  tebak: ["Jakarta jam berapa"],
  reveal: ["Jam lima sore", "tujuh jam"],
  baker: ["Pulau Baker", "dua puluh enam jam"],
  today: ["kembang api", "jam lima pagi"],
  question: ["tahun baruan"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Kiritimati (Kiribati, UTC+14) masuk tahun 2027 pukul 17.00 WIB tanggal 31 Desember 2026, tujuh jam sebelum Jakarta; Pulau Baker (UTC-12) 26 jam setelahnya",
    guessable: false,
    why: "orang tahu Kiribati duluan, tapi bukan jam berapa di Jakarta saat itu, dan bahwa pulau terakhir masih jam lima pagi ketika Jakarta berkembang api; tidak bisa dihitung dari angka yang disebut sebelumnya",
    contrast: { line: "umum", known: "Indonesia sendiri: Papua tahun baru duluan, cuma selisih dua jam dari Jakarta", screen: "WIB ke WIT: beda 2 jam" },
  },
];
export const PAYOFF = {
  question: "Tempat mana yang sudah tahun baru saat kita masih sore?",
  asks: "hook",
  answers: ["duluan", "reveal"],
};
export const SHAPE = "place";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a very short, sharp, surprised 'Hah?!' with NO pause after it, the next word follows immediately, like a friend sharing a story, punch on 'tahun baru'",
    umum: "clear and steady, storytelling",
    kiri: "clear and steady, building curiosity",
    terbelah: "matter-of-fact, clear and steady",
    geser: "clear and steady, a little amazed, punch on 'garis tanggal'",
    duluan: "clear and steady, setting up the question, slowing slightly at the end",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear proud reveal at a steady natural pace, punch on 'jam lima sore'",
    baker: "surprised and delighted, clear and steady, punch on 'dua puluh enam jam'",
    today: "amazed, clear and steady, a friendly smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
    tulis: "warm, friendly, a smile in the voice",
  } as Record<SegmentId, string>,
};

export const NUM = { kiritimatiUtc: 14, jakartaUtc: 7, bakerUtc: -12, hoursSpan: 26, jakartaAhead: 7, bakerClockAtJakartaMidnight: "05.00 pagi (31 Des)" };

export const SOURCES = [
  { fact: "Tahun 2027 mulai di Kiritimati (UTC+14) pukul 10.00 UTC 31 Des 2026 = 17.00 WIB; terakhir Pulau Baker dan Howland (UTC-12) 12.00 UTC 1 Jan 2027 = 19.00 WIB 1 Jan; 26 jam dari awal sampai akhir. Tanggal sumber: dibaca 25 Des 2026 (kurang dari 30 hari)", source: "timeanddate.com 'When Year 2027 Starts Around the World' (counter, dibaca 25 Des 2026)" },
  { fact: "Kiribati mengumumkan 23 Des 1994, berlaku 31 Des 1994: garis tanggal internasional digeser lebih dari 1.000 km ke timur sehingga seluruh negara di sisi barat; sebelumnya negara itu terbelah di dua hari berbeda; Line Islands UTC+14", source: "Wikipedia 'Line Islands' / 'International Date Line'" },
  { fact: "Indonesia tiga zona: WIB UTC+7, WITA UTC+8, WIT UTC+9; WIT dua jam di depan WIB, dipakai di Maluku dan Papua", source: "Wikipedia 'Time in Indonesia'" },
  { fact: "Pulau Baker: atol tak berpenghuni (populasi 0), UTC-12; tengah malam WIB 1 Jan (= 17.00 UTC 31 Des) = 05.00 pagi 31 Des di UTC-12 (hitung sendiri)", source: "Wikipedia 'Baker Island'; hitung sendiri dari selisih UTC" },
];

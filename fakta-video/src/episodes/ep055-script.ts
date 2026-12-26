// EPISODE 55 (Kenapa/flag-history, bank V27 variant): Hotel Yamato Surabaya, 19 September 1945: the blue of a Dutch flag
// was torn off and the rest raised as Merah Putih. Timely slot, but no timely source found: normal episode.
// No series (newFormats off). Every fact: SOURCES and episodes/Ep055.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, Merah Putih pernah dibuat dari bendera Belanda?!" },
  { id: "context", part: "context", pause: 0.5, say: "Ceritanya di sebuah hotel di Surabaya, bulan September tahun seribu sembilan ratus empat puluh lima." },
  { id: "baru", part: "story", pause: 0.5, say: "Indonesia baru lewat sebulan merdeka." },
  { id: "atap", part: "story", pause: 0.6, say: "Tapi di atas hotel itu, bendera Belanda masih berkibar." },
  { id: "tiga", part: "story", pause: 0.8, say: "Bendera Belanda itu punya tiga warna: merah, putih, dan biru." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, apa yang dilakukan para pemuda?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Mereka sobek warna birunya, jadi Merah Putih!" },
  { id: "ganti", part: "today", pause: 0.6, say: "Setelah itu, hotelnya diganti nama jadi Hotel Merdeka." },
  { id: "today", part: "today", pause: 0.6, say: "Sekarang namanya Hotel Majapahit." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah ke Surabaya?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep055: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["bendera Belanda"],
  context: ["Surabaya"],
  baru: ["sebulan merdeka"],
  atap: ["bendera Belanda"],
  tiga: ["tiga warna"],
  tebak: ["para pemuda"],
  reveal: ["sobek warna birunya"],
  ganti: ["Hotel Merdeka"],
  today: ["Hotel Majapahit"],
  question: ["Surabaya"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "19 September 1945, Hotel Yamato (kini Hotel Majapahit) Surabaya: pemuda merobek bagian biru bendera Belanda yang berkibar di atas hotel, lalu mengibarkan sisanya sebagai bendera merah putih Indonesia",
    guessable: false,
    why: "kebanyakan orang tidak tahu bendera itu hasil sobekan bendera Belanda, atau bahwa hotelnya sekarang bernama Majapahit",
    contrast: { line: "tiga", known: "bendera Belanda punya tiga warna: merah, putih, biru", screen: "Belanda: merah putih biru" },
  },
];
export const PAYOFF = {
  question: "Bagaimana Merah Putih bisa dibuat dari bendera Belanda?",
  asks: "hook",
  answers: ["atap", "tiga", "reveal"],
};
export const SHAPE = "history";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'bendera Belanda'",
    context: "clear and steady, storytelling, a little curious",
    baru: "clear and steady, a bit proud",
    atap: "tense, clear and steady, a slight 'but' in the voice",
    tiga: "clear and steady, setting the scene, slowing slightly at the end",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear amazed reveal at a steady natural pace, punch on 'sobek'",
    ganti: "clear and steady, a little warm",
    today: "light, a smile in the voice, a small surprise on 'Majapahit'",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { year: 1945, month: "September", day: 19 };

export const SOURCES = [
  { fact: "Hotel Yamato Incident, 19 September 1945: pemuda nasionalis Indonesia merobek bagian biru bendera Belanda yang berkibar di atas hotel, untuk dijadikan bendera merah putih Indonesia; hotel lalu dinamai Hotel Merdeka", source: "Wikipedia 'Hotel Majapahit' (diakses 27 Des 2026)" },
  { fact: "Pemuda merobek biru bendera Belanda dan mengibarkannya sebagai bendera Indonesia di Surabaya (akhir 1945)", source: "Wikipedia 'Flag of Indonesia' (diakses 27 Des 2026)" },
  { fact: "Proklamasi dan bendera dikibarkan di depan umum 17 Agustus 1945, Jakarta (19 Sep = lewat sebulan)", source: "Wikipedia 'Flag of Indonesia' (diakses 27 Des 2026)" },
  { fact: "Hotel bernama Oranje, Yamato, Merdeka, ..., Majapahit (1969; nama sekarang Hotel Majapahit)", source: "Wikipedia 'Hotel Majapahit' (diakses 27 Des 2026)" },
  { fact: "Bendera Belanda: merah, putih, biru (tiga warna)", source: "pengetahuan umum; Wikipedia 'Flag of the Netherlands'" },
];

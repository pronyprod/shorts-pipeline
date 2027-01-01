// EPISODE 60 (Kenapa/flag, bank V28): the Dutch flag was orange-white-blue (Prinsenvlag) before red replaced the orange.
// Timely slot (60 % 5 = 0): no timely topic found (Ep050 already did the New Year / Kiribati angle). No series (newFormats off).
// Every fact: SOURCES and episodes/Ep060.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, bendera Belanda dulu nggak merah putih biru?!" },
  { id: "context", part: "context", pause: 0.5, say: "Bendera itu bendera tiga warna tertua yang masih dipakai sampai sekarang." },
  { id: "warna", part: "story", pause: 0.8, say: "Sekarang warnanya merah, putih, dan biru." },
  { id: "awal", part: "story", pause: 0.8, say: "Gambar pertamanya sudah ada tahun seribu lima ratus tujuh puluh lima." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, strip atasnya dulu warna apa?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Oranye, bukan merah!" },
  { id: "ganti", part: "twist", pause: 0.6, say: "Merahnya pelan-pelan menggantikan oranye, mulai sekitar tahun seribu enam ratus tiga puluh." },
  { id: "resmi", part: "twist", pause: 0.6, say: "Baru tahun seribu sembilan ratus tiga puluh tujuh, merah ditetapkan secara resmi." },
  { id: "today", part: "today", pause: 0.6, say: "Sama kayak bendera kita, bendera mereka juga punya merah dan putih." },
  { id: "question", part: "question", pause: 0.4, say: "Bendera negara mana favoritmu?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep060: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["bendera Belanda"],
  context: ["tiga warna tertua"],
  warna: ["merah, putih, dan biru"],
  awal: ["seribu lima ratus tujuh puluh lima"],
  tebak: ["strip atasnya"],
  reveal: ["Oranye"],
  ganti: ["seribu enam ratus tiga puluh"],
  resmi: ["seribu sembilan ratus tiga puluh tujuh"],
  today: ["merah dan putih"],
  question: ["favoritmu"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Bendera Belanda awalnya oranye-putih-biru (Prinsenvlag, gambar penuh-warna tertua 1575); merah baru menggantikan oranye sekitar 1630-1660, dan merah-putih-biru baru ditetapkan resmi dengan dekret Ratu Wilhelmina 19 Februari 1937",
    guessable: false,
    why: "orang mengira bendera Belanda selalu merah putih biru; strip atas yang dulu oranye dan tanggal resmi 1937 tidak bisa dihitung atau ditebak dari yang disebut sebelumnya",
    contrast: { line: "warna", known: "Sekarang warnanya merah, putih, dan biru", screen: "Sekarang: merah-putih-biru" },
  },
];
export const PAYOFF = {
  question: "Dulu bendera Belanda warna apa, dan kapan jadi merah?",
  asks: "hook",
  answers: ["reveal", "ganti", "resmi"],
};
export const SHAPE = "history";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a very short surprised 'Hah?!' and NO pause after it, the next word 'Tau' follows immediately in the same breath, like a friend sharing a fun fact, punch on 'bendera Belanda'",
    context: "clear and steady, informative, a little curious",
    warna: "light, matter-of-fact, setting up a contrast",
    awal: "clear and steady, a little curious",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear amazed reveal at a steady natural pace, punch on 'Oranye'",
    ganti: "clear and steady, storytelling",
    resmi: "amazed but clear and steady",
    today: "thoughtful and steady, a little wondering",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { first: 1575, red: 1630, decree: 1937 };

export const SOURCES = [
  { fact: "Bendera oranye-putih-biru (Prinsenvlag) dari warna Willem van Oranje; gambar penuh-warna tertua 1575", source: "Wikipedia 'Flag of the Netherlands' (diakses 1 Jan 2027)" },
  { fact: "Merah muncul sejak 1597 tetapi lebih sering setelah sekitar 1630; perlahan menggantikan oranye sekitar 1630-1660", source: "Wikipedia 'Flag of the Netherlands' (diakses 1 Jan 2027)" },
  { fact: "Dekret Ratu Wilhelmina 19 Februari 1937: warna bendera Kerajaan Belanda merah, putih, biru", source: "Wikipedia 'Flag of the Netherlands' (diakses 1 Jan 2027)" },
  { fact: "Bendera Belanda: bendera tiga warna tertua yang dipakai terus-menerus", source: "Wikipedia 'Flag of the Netherlands' (diakses 1 Jan 2027)" },
  { fact: "Bendera Indonesia merah dan putih", source: "Wikipedia 'Flag of Indonesia'" },
];

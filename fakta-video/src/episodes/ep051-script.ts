// EPISODE 51 (mitos, bank M1): legenda Malin Kundang vs batu di Pantai Air Manis yang ternyata dipahat tahun 1980-an.
// Not timely (51 is not divisible by 5); no series (newFormats off). Every fact: SOURCES and episodes/Ep051.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, batu Malin Kundang yang katanya kutukan itu ternyata bukan batu biasa?!" },
  { id: "legenda", part: "context", pause: 0.5, say: "Konon, Malin Kundang anak miskin dari Padang yang merantau dan jadi kaya." },
  { id: "pulang", part: "story", pause: 0.5, say: "Konon, waktu pulang, dia malu mengakui ibunya yang sudah tua." },
  { id: "badai", part: "story", pause: 0.6, say: "Konon, sang ibu murka, badai datang, dan Malin berubah jadi batu." },
  { id: "batu", part: "story", pause: 0.8, say: "Sampai sekarang, batu orang bersujud di Pantai Air Manis dianggap Malin Kundang." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, siapa yang bikin batu itu?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Dua seniman, tahun seribu sembilan ratus delapan puluhan!" },
  { id: "pahat", part: "twist", pause: 0.5, say: "Jadi batunya dipahat manusia, bukan hasil kutukan." },
  { id: "mirip", part: "today", pause: 0.6, say: "Cerita mirip ternyata ada juga di Malaysia dan Brunei." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu percaya legenda ini?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep051: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["batu Malin Kundang", "bukan batu biasa"],
  legenda: ["anak miskin", "jadi kaya"],
  pulang: ["malu mengakui"],
  badai: ["badai datang", "jadi batu"],
  batu: ["Pantai Air Manis"],
  tebak: ["siapa yang bikin"],
  reveal: ["Dua seniman"],
  pahat: ["dipahat manusia"],
  mirip: ["Malaysia dan Brunei"],
  question: ["percaya legenda"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Batu Malin Kundang di Pantai Air Manis, Padang, bukan batu alam: dua seniman (Dasril Bayras dan Ibenzani Usman) memahatnya pada tahun 1980-an sebagai objek wisata",
    guessable: false,
    why: "semua orang mengira batu itu bukti kutukan atau batu alam; siapa pembuatnya dan kapan tidak bisa ditebak dari cerita",
    contrast: { line: "batu", known: "orang menganggap batu bersujud itu Malin Kundang yang dikutuk", screen: "Batu kutukan?" },
  },
];
export const PAYOFF = {
  question: "Benarkah batu Malin Kundang bukan batu biasa?",
  asks: "hook",
  answers: ["batu", "reveal", "pahat"],
};
export const SHAPE = "legend";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'bukan batu biasa'",
    legenda: "clear and steady, storytelling, a little mysterious",
    pulang: "storytelling, a bit sad and tense, clear and steady",
    badai: "storytelling, building tension, clear and steady",
    batu: "curious, clear and steady, slight emphasis on 'dianggap'",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, punch on 'dua seniman'",
    pahat: "amused, a little incredulous, short",
    mirip: "storytelling, light and curious, clear and steady",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { sculptedDecade: 1980 };

export const SOURCES = [
  { fact: "Legenda Malin Kundang: anak Minang miskin merantau, kaya, pulang tapi menolak mengakui ibunya, sang ibu mengutuk, badai, Malin jadi batu (cerita rakyat, selalu 'konon')", source: "Wikipedia 'Malin Kundang' (diakses 25 Des 2026)" },
  { fact: "Batu bersujud di Pantai Air Manis, Padang (sekitar 10 km selatan pusat kota) dikaitkan dengan legenda", source: "CNN Indonesia 16 Apr 2024 'Pantai Air Manis: Pesona Alam dan Legenda Malin Kundang'; Viva 'Pantai Air Manis'" },
  { fact: "Batu itu buatan manusia: dipahat pada 1980-an oleh Dasril Bayras dan Ibenzani Usman, untuk daya tarik wisata; bukan batu alam", source: "Wikipedia 'Malin Kundang'; Kumparan 'Apakah Batu Malin Kundang Asli? Ini Jawabannya'" },
  { fact: "Cerita serupa ada di Malaysia (Si Tanggang, dikaitkan dengan Batu Caves) dan Brunei (Nakhoda Manis, Jong Batu)", source: "Wikipedia 'Malin Kundang' (bagian versi lain)" },
];

// EPISODE 37 (mitos, bank M4): legenda seribu candi Roro Jonggrang vs Candi Sewu yang aslinya 249 bangunan. Not timely (37); no series (newFormats off).
// Every fact: SOURCES and episodes/Ep037.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, konon seribu candi hampir jadi dalam satu malam?!" },
  { id: "legenda", part: "context", pause: 0.5, say: "Ini legenda Roro Jonggrang, putri yang minta seribu candi sebelum pagi." },
  { id: "bangun", part: "story", pause: 0.5, say: "Konon, dibantu makhluk gaib, Bandung Bondowoso sudah membangun sembilan ratus sembilan puluh sembilan." },
  { id: "tipu", part: "story", pause: 0.6, say: "Lalu sang putri menyuruh perempuan menumbuk padi dan membakar jerami, supaya ayam berkokok." },
  { id: "sewu", part: "story", pause: 0.8, say: "Konon hasilnya Candi Sewu di dekat Prambanan, yang namanya berarti seribu." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, isinya sebenarnya ada berapa candi?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Dua ratus empat puluh sembilan!" },
  { id: "kecil", part: "twist", pause: 0.5, say: "Cuma seperempat dari seribu." },
  { id: "durga", part: "today", pause: 0.6, say: "Dan patung Durga di Prambanan, konon, wujud sang putri yang jadi batu." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah ke Prambanan?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep037: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["seribu candi", "satu malam"],
  legenda: ["Roro Jonggrang", "seribu candi"],
  bangun: ["sembilan ratus sembilan puluh sembilan"],
  tipu: ["menumbuk padi", "ayam berkokok"],
  sewu: ["Candi Sewu", "berarti seribu"],
  tebak: ["berapa candi"],
  reveal: ["Dua ratus empat puluh sembilan"],
  kecil: ["seperempat"],
  durga: ["patung Durga", "jadi batu"],
  question: ["ke Prambanan"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Dua ratus empat puluh sembilan (249): Candi Sewu, yang namanya berarti 'seribu', menurut denah aslinya hanya punya 249 bangunan (1 induk, 8 apit, 240 perwara), seperempat dari seribu",
    guessable: false,
    why: "legenda dan nama 'Sewu' membuat orang mengira candinya seribu; angka 249 tidak bisa dihitung dari yang sudah disebut",
    contrast: { line: "sewu", known: "Candi Sewu namanya berarti seribu", screen: "Sewu = seribu" },
  },
];
export const PAYOFF = {
  question: "Benarkah ada seribu candi dalam semalam?",
  asks: "hook",
  answers: ["legenda", "bangun", "tipu", "sewu", "reveal", "kecil"],
};
export const SHAPE = "legend";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'seribu candi'",
    legenda: "clear and steady, storytelling, a little mysterious",
    bangun: "storytelling, building tension, clear and steady, small lift on the number",
    tipu: "playful, a sly smile in the voice, clear and steady",
    sewu: "curious, clear and steady, slight emphasis on 'seribu'",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, punch on 'dua ratus'",
    kecil: "amused, a little incredulous, short",
    durga: "storytelling, a touch of mystery, clear and steady",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { legendTemples: 1000, builtTemples: 999, sewuTotal: 249, sewuMain: 1, sewuApit: 8, sewuPerwara: 240 };

export const SOURCES = [
  { fact: "Legenda: Roro Jonggrang minta seribu candi dalam satu malam; Bandung Bondowoso dengan bantuan roh membangun 999; putri dan dayang menumbuk padi dan menyalakan api di timur, ayam berkokok, roh kabur, candi ke-1000 tak selesai; sang putri dikutuk jadi batu", source: "Wikipedia 'Roro Jonggrang' dan 'Prambanan' (diakses 11 Des 2026); cerita rakyat Jawa Tengah, disusun belakangan (kemungkinan era Mataram)" },
  { fact: "Patung Durga di bilik utara candi Siwa Prambanan diyakini sebagai arca sang putri (dikenal 'Rara Jonggrang')", source: "Wikipedia 'Prambanan', 'Roro Jonggrang'" },
  { fact: "Candi Sewu dekat Prambanan (sekitar 800 m di utara); 'sewu' = seribu (bahasa Jawa); legenda menyebutnya candi ke-1000", source: "Wikipedia 'Candi Sewu' (id dan en)" },
  { fact: "Denah asli Candi Sewu: 249 bangunan = 1 induk + 8 apit + 240 perwara", source: "Wikipedia id 'Candi Sewu' (diakses 11 Des 2026)" },
  { fact: "249 / 1000 = 24,9%, jadi 'seperempat dari seribu'", source: "hitungan" },
];

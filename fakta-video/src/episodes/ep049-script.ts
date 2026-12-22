// EPISODE 49 (Kenapa/flag, evergreen emergency, bank V24): only two national flags are perfectly square (Swiss, Vatikan).
// Not timely, no series. Every fact: SOURCES and episodes/Ep049.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, ada bendera negara yang bentuknya persegi sempurna?!" },
  { id: "umum", part: "context", pause: 0.5, say: "Hampir semua bendera di dunia itu persegi panjang, lebih lebar daripada tinggi." },
  { id: "kita", part: "story", pause: 0.4, say: "Merah Putih kita dua banding tiga, dan itu diatur undang-undang." },
  { id: "monako", part: "story", pause: 0.8, say: "Bendera Monako yang mirip banget sama kita, ukurannya empat banding lima, hampir kotak." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, negara mana benderanya kotak?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Cuma Swiss dan Vatikan di seluruh dunia!" },
  { id: "swiss", part: "twist", pause: 0.5, say: "Kotaknya Swiss berasal dari panji pasukan mereka zaman dulu." },
  { id: "nepal", part: "today", pause: 0.6, say: "Dan bendera Nepal malah bukan persegi panjang, bentuknya dua segitiga!" },
  { id: "question", part: "question", pause: 0.4, say: "Kamu paling hafal bendera negara mana?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep049: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["persegi sempurna"],
  umum: ["persegi panjang"],
  kita: ["dua banding tiga", "undang-undang"],
  monako: ["empat banding lima", "hampir kotak"],
  tebak: ["benderanya kotak"],
  reveal: ["Swiss dan Vatikan"],
  swiss: ["panji pasukan"],
  nepal: ["dua segitiga"],
  question: ["bendera negara mana"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Hanya dua bendera negara berdaulat yang berbentuk persegi 1:1: Swiss dan Vatikan",
    guessable: false,
    why: "orang mengira beberapa negara punya bendera persegi; hanya dua, dan Vatikan jarang terpikir; tidak bisa dihitung dari angka yang disebut",
    contrast: { line: "monako", known: "bendera kita dua banding tiga, Monako empat banding lima: hampir semua bendera persegi panjang", screen: "Bentuk bendera umumnya" },
  },
];
export const PAYOFF = {
  question: "Bendera negara mana yang persegi sempurna?",
  asks: "hook",
  answers: ["reveal"],
};
export const SHAPE = "comparison";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a very short, sharp, surprised 'Hah?!' with NO pause after it, the next word follows immediately, like a friend sharing a story, punch on 'persegi sempurna'",
    umum: "clear and steady, storytelling",
    kita: "clear and steady, a little proud",
    monako: "clear and steady, setting up a contrast, punch on 'hampir kotak'",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear proud reveal at a steady natural pace, punch on 'Swiss dan Vatikan'",
    swiss: "matter-of-fact, clear and steady",
    nepal: "surprised and delighted, clear and steady, punch on 'dua segitiga'",
    question: "warm, friendly and direct, inviting the viewer to answer",
    tulis: "warm, friendly, a smile in the voice",
  } as Record<SegmentId, string>,
};

export const NUM = { idRatio: "2:3", monacoRatio: "4:5", squareRatio: "1:1", squareFlags: 2 };

export const SOURCES = [
  { fact: "Bendera Indonesia rasio 2:3; UU 24/2009 Pasal 4: persegi panjang dengan lebar dua pertiga dari panjang", source: "Wikipedia 'Flag of Indonesia'; UU No. 24 Tahun 2009 Pasal 4 (peraturan.go.id)" },
  { fact: "Bendera Monako rasio 4:5", source: "Wikipedia 'Flag of Monaco'" },
  { fact: "Bendera Swiss persegi 1:1, 'instead of the rectangular shape typical for national flags'; Vatikan satu-satunya bendera nasional lain; asal bentuk dari bendera perang infanteri akhir abad pertengahan; UU bendera 2017: 'Swiss cross on a square background'", source: "Wikipedia 'Flag of Switzerland'" },
  { fact: "Bendera Vatikan 1:1, 'one of only two national flags that use a 1:1 aspect ratio, along with Switzerland'", source: "Wikipedia 'Flag of Vatican City'" },
  { fact: "Bendera Nepal 'the only non-rectangular national flag in the world', dua panji segitiga bersusun (double pennon)", source: "Wikipedia 'Flag of Nepal'" },
];

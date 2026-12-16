// EPISODE 43 (Kenapa/flag, sejarah, bank V22): Bendera Pusaka. The flag raised every 17 August is a duplicate since 1969.
// Not timely (43), no series (newFormats off). Every fact: SOURCES and episodes/Ep043.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, bendera Singapura hampir nggak kayak sekarang, gara-gara bendera negara lain?!" },
  { id: "nama", part: "context", pause: 0.5, say: "Tahun seribu sembilan ratus lima puluh sembilan, Singapura baru dapat pemerintahan sendiri dan butuh bendera." },
  { id: "kira", part: "story", pause: 0.4, say: "Benderanya sekarang merah putih juga, plus bulan sabit dan lima bintang." },
  { id: "tolak", part: "story", pause: 0.8, say: "Tapi Toh Chin Chye, pembuatnya, nolak merah putih polos." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, kenapa ditolak?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Katanya terlalu mirip bendera Indonesia dan Polandia!" },
  { id: "ukuran", part: "today", pause: 0.6, say: "Ukurannya malah sama persis kayak bendera kita, dua banding tiga." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu hafal bendera tetangga yang mana?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep043: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["bendera Singapura", "bendera negara lain"],
  nama: ["seribu sembilan ratus lima puluh sembilan", "butuh bendera"],
  kira: ["bulan sabit", "lima bintang"],
  tolak: ["Toh Chin Chye", "merah putih polos"],
  tebak: ["kenapa ditolak"],
  reveal: ["terlalu mirip", "Indonesia dan Polandia"],
  ukuran: ["dua banding tiga"],
  question: ["bendera tetangga"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Pembuat bendera Singapura, Toh Chin Chye, menolak desain merah putih polos karena terlalu mirip bendera Indonesia (merah di atas putih) dan Polandia (putih di atas merah)",
    guessable: false,
    why: "orang tahu bendera Singapura merah putih dengan bulan sabit dan bintang, tapi tidak tahu desain polosnya ditolak karena mirip bendera kita dan Polandia; tidak bisa dihitung dari angka yang disebut",
    contrast: { line: "kira", known: "bendera Singapura sekarang merah putih juga, plus bulan sabit dan lima bintang", screen: "Singapura: merah putih juga" },
  },
];
export const PAYOFF = {
  question: "Kenapa bendera Singapura nggak jadi merah putih polos?",
  asks: "hook",
  answers: ["tolak", "reveal"],
};
export const SHAPE = "history";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a very short, sharp, surprised 'Hah?!' with NO pause after it, the next word follows immediately, like a friend sharing a story, punch on 'gara-gara bendera negara lain'",
    nama: "clear and steady, storytelling",
    kira: "clear and steady, a little knowing, setting up a contrast",
    tolak: "storytelling, a small build of tension, clear and steady",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear proud reveal at a steady natural pace, punch on 'terlalu mirip'",
    ukuran: "amused, clear and steady",
    question: "warm, friendly and direct, inviting the viewer to answer",
    tulis: "warm, friendly, a smile in the voice",
  } as Record<SegmentId, string>,
};

export const NUM = { year: 1959 };

export const SOURCES = [
  { fact: "Bendera Singapura diresmikan 3 Desember 1959, setelah Singapura mendapat pemerintahan sendiri 3 Juni 1959; rasio 2:3", source: "Wikipedia 'Flag of Singapore' (en); NHB Singapore 'national flag'" },
  { fact: "Bendera sekarang: merah putih dengan bulan sabit dan lima bintang", source: "Wikipedia 'Flag of Singapore'; NHB Singapore" },
  { fact: "Toh Chin Chye (wakil perdana menteri, ketua panitia desain) menolak desain merah putih polos karena terlalu mirip bendera Indonesia (merah di atas putih) dan Polandia (putih di atas merah)", source: "Wikipedia 'Flag of Singapore' (citing Toh's account); NHB Singapore 'national flag' (Toh's 1989 account)" },
  { fact: "Bendera Indonesia rasio 2:3, sama dengan Singapura", source: "Wikipedia 'Flag of Indonesia'; Setneg (2:3)" },
];

// EPISODE 57 (Kenapa/flag, bank V26 variant): the flag of Greenland (white over red, a disc shifted to the hoist) is the
// same motif as the flag of a small Danish rowing club (HEI Rosport); noticed in 1985, the club allowed the use.
// No series (newFormats off), no timely slot (57 % 5 != 0). Every fact: SOURCES and episodes/Ep057.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, bendera pulau terbesar di dunia ternyata kembar sama bendera klub dayung?!" },
  { id: "context", part: "context", pause: 0.5, say: "Pulau itu namanya Greenland, pulau es raksasa di dekat Kutub Utara." },
  { id: "warna", part: "story", pause: 0.5, say: "Benderanya merah putih kayak kita, tapi putihnya ada di atas." },
  { id: "arti", part: "story", pause: 0.6, say: "Putihnya itu es, yang menutupi lebih dari delapan puluh persen pulau." },
  { id: "unik", part: "story", pause: 0.8, say: "Bendera sebuah negeri itu biasanya unik, nggak ada yang kembar." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, kembarannya milik siapa?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Sebuah klub dayung kecil di Denmark!" },
  { id: "today", part: "today", pause: 0.6, say: "Tahun seribu sembilan ratus delapan puluh lima, baru ketahuan benderanya sama persis." },
  { id: "izin", part: "today", pause: 0.6, say: "Klub dayungnya santai, mereka kasih izin benderanya dipakai." },
  { id: "question", part: "question", pause: 0.4, say: "Bendera mana yang paling kamu suka?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep057: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["klub dayung"],
  context: ["Greenland"],
  warna: ["merah putih"],
  arti: ["delapan puluh persen"],
  unik: ["biasanya unik"],
  tebak: ["kembarannya"],
  reveal: ["klub dayung kecil"],
  today: ["sama persis"],
  izin: ["kasih izin"],
  question: ["paling kamu suka"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "bendera Greenland (resmi 21 Juni 1985) ternyata motifnya sama persis dengan bendera klub dayung Denmark HEI Rosport, yang sudah ada lebih dulu; tahun 1985 hal itu dilaporkan dan klub memberi izin Greenland memakainya",
    guessable: false,
    why: "tidak ada yang menduga bendera sebuah pulau sebesar itu kembar dengan bendera klub dayung kecil, dan sumbernya bahkan tidak memastikan apakah ini tiru atau kebetulan",
    contrast: { line: "unik", known: "bendera sebuah negeri biasanya unik, tidak ada yang kembar", screen: "Bendera = unik" },
  },
];
export const PAYOFF = {
  question: "Bendera pulau terbesar di dunia kembar dengan bendera siapa?",
  asks: "hook",
  answers: ["tebak", "reveal"],
};
export const SHAPE = "place";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'klub dayung'",
    context: "clear and steady, storytelling, a little curious",
    warna: "clear and steady, a bit playful",
    arti: "clear and steady, a little impressed",
    unik: "clear and steady, setting up a contrast, slowing slightly at the end",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear amazed reveal at a steady natural pace, punch on 'klub dayung'",
    today: "clear and steady, a small surprise on 'sama persis'",
    izin: "light, a smile in the voice",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { year: 1985 };

export const SOURCES = [
  { fact: "Bendera Greenland resmi 21 Juni 1985, dirancang Thue Christiansen; putih = gletser dan lapisan es, merah = laut, lingkaran merah = matahari yang setengah tenggelam di laut, setengah putih = gunung es", source: "Wikipedia 'Flag of Greenland' (diakses 31 Des 2026)" },
  { fact: "Lapisan es Greenland menutupi sekitar 81% wilayahnya (lebih dari 80%); Greenland pulau terbesar di dunia, sekitar 2,166 juta km²", source: "Wikipedia 'Greenland' (diakses 31 Des 2026)" },
  { fact: "Tahun 1985 dilaporkan motif bendera Greenland sama persis dengan bendera klub dayung Denmark HEI Rosport, yang didirikan lebih dulu; klub memberi izin Greenland memakainya; apakah tiru atau kebetulan tidak jelas", source: "Wikipedia 'Flag of Greenland' (diakses 31 Des 2026); Yukon News 'The not-quite plagiarized flag'; crwflags.com (FOTW) HEI Rosport" },
  { fact: "Bendera Indonesia: merah di atas, putih di bawah", source: "Wikipedia 'Flag of Indonesia'; pengetahuan umum" },
];

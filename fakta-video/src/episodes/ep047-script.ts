// EPISODE 47 (sejarah, bank S14, evergreen emergency): kapal Victoria pulang dari Tidore bawa cengkih yang menutup ongkos seluruh ekspedisi Magellan.
// Not timely, no series. Every fact: SOURCES and episodes/Ep047.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, kapal pertama yang keliling dunia ternyata cari rempah di Maluku?!" },
  { id: "kapal", part: "context", pause: 0.5, say: "Lima kapal berangkat dari Spanyol tahun seribu lima ratus sembilan belas." },
  { id: "biasa", part: "story", pause: 0.5, say: "Buat kita, cengkih itu cuma bumbu dapur dan campuran rokok kretek." },
  { id: "mahal", part: "story", pause: 0.5, say: "Tapi dulu cengkih cuma tumbuh di Maluku, dan di Eropa harganya mahal banget." },
  { id: "tiba", part: "story", pause: 0.8, say: "Dua tahun kemudian, kapal Victoria tiba di Tidore dan memborong cengkih sampai penuh." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, cukup buat bayar apa?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Ongkos seluruh ekspedisi, langsung tertutup!" },
  { id: "pulang", part: "today", pause: 0.6, say: "Victoria mendarat di Spanyol tahun seribu lima ratus dua puluh dua." },
  { id: "question", part: "question", pause: 0.4, say: "Bumbu dapur favoritmu apa?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep047: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["keliling dunia", "rempah"],
  kapal: ["Lima kapal"],
  biasa: ["bumbu dapur"],
  mahal: ["cuma tumbuh di Maluku", "mahal banget"],
  tiba: ["Tidore", "cengkih"],
  tebak: ["bayar apa"],
  reveal: ["Ongkos seluruh ekspedisi"],
  pulang: ["Victoria"],
  question: ["favoritmu"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Muatan cengkih Victoria dari Tidore (sekitar 26 ton) menutup seluruh ongkos ekspedisi Magellan, walau hanya satu dari lima kapal yang menyelesaikan pelayaran",
    guessable: false,
    why: "orang tahu Magellan keliling dunia, tapi tidak tahu bahwa muatan satu kapal cengkih sudah cukup membayar seluruh ekspedisi; tidak bisa dihitung dari yang sudah disebut",
    contrast: { line: "biasa", known: "cengkih buat kita cuma bumbu dapur dan campuran kretek", screen: "Cengkih: bumbu dapur" },
  },
];
export const PAYOFF = {
  question: "Kenapa kapal keliling dunia cari rempah di Maluku?",
  asks: "hook",
  answers: ["mahal", "tiba", "reveal"],
};
export const SHAPE = "journey";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a very short, sharp, surprised 'Hah?!' with NO pause after it, the next word follows immediately, like a friend sharing a story, punch on 'keliling dunia'",
    kapal: "clear and steady, storytelling",
    biasa: "casual, matter of fact, setting up the contrast",
    mahal: "clear and steady, a little surprised, building up",
    tiba: "storytelling, impressed, clear and steady",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear proud reveal at a steady natural pace, punch on 'seluruh'",
    pulang: "calm, clear and steady, a quiet sense of achievement",
    question: "warm, friendly and direct, inviting the viewer to answer",
    tulis: "warm, friendly, a smile in the voice",
  } as Record<SegmentId, string>,
};

export const NUM = { departYear: 1519, arriveTidore: "1521-11-08", returnYear: 1522, ships: 5, crewHome: 18, cloveTons: 26 };

export const SOURCES = [
  { fact: "Lima kapal berangkat dari Sanlúcar de Barrameda (Spanyol) 20 September 1519, tujuan: Kepulauan Rempah (Maluku) lewat barat", source: "Wikipedia 'Magellan–Elcano circumnavigation' (diakses 21 Des 2026)" },
  { fact: "Sampai masa kolonial, cengkih hanya tumbuh di Kepulauan Maluku (Ternate, Tidore, Moti, Makian, Bacan)", source: "Wikipedia 'Clove' (diakses 21 Des 2026)" },
  { fact: "Armada tiba di Tidore 8 November 1521; Victoria membeli cengkih sampai 60 quintal harus ditinggal karena kapal terlalu penuh", source: "Wikipedia 'Magellan–Elcano circumnavigation'; ANU Press 'The ends of the voyage: Victoria and Trinidad' (ch02s08)" },
  { fact: "Victoria membawa sekitar 26 ton rempah (cengkih dan kayu manis); jumlah lain dalam sumber berbeda (524 quintal), jadi hanya 'sampai penuh' diucapkan", source: "Wikipedia 'Magellan–Elcano circumnavigation'; sumber lain berbeda (524 quintal)" },
  { fact: "Muatan rempah Victoria cukup untuk membayar seluruh ongkos ekspedisi kepada Mahkota Spanyol (ada sumber: untung kecil sesudah semua ongkos dan kerugian)", source: "ANU Press 'Stalemate at Badajoz' (ch02s09): rempah Victoria 'covered the expedition's costs and losses' dan masih untung 'moderate profit' (diakses 21 Des 2026)" },
  { fact: "Victoria mendarat di Sanlúcar de Barrameda 6 September 1522 dengan 18 awak; kapal pertama yang menyelesaikan keliling dunia", source: "Wikipedia 'Magellan–Elcano circumnavigation'; ANU Press ch02s08 (delapan belas)" },
];

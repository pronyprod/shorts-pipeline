// EPISODE 23 (records): "Emas di puncak Monas beratnya berapa kilogram?" (FAKTA_BANK V11)
// Every fact: SOURCES and episodes/Ep023.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", say: "Di puncak Monas ada emas! Tapi berapa berat emasnya?" },
  { id: "height", say: "Monas tingginya seratus tiga puluh dua meter. Emasnya melapisi lidah api di paling atas." },
  { id: "first", say: "Waktu pertama dibangun, emasnya cuma tiga puluh lima kilogram." },
  { id: "tebak", say: "Tebak dulu di komentar: sekarang jadi berapa kilogram?" },
  { id: "reveal", say: "Lima puluh kilogram! Ditambah lima belas, waktu Indonesia berulang tahun ke lima puluh." },
  { id: "cube", say: "Kalau dilebur jadi satu kubus, sisinya sekitar empat belas sentimeter. Muat di ransel!" },
  { id: "flame", say: "Padahal lidah apinya sendiri tinggi empat belas meter." },
  { id: "question", say: "Kamu pernah naik ke Monas? Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep023: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["emas"],
  height: ["Monas", "lidah api"],
  first: ["tiga puluh lima kilogram"],
  tebak: ["berapa kilogram"],
  reveal: ["Lima puluh kilogram", "lima belas"],
  cube: ["empat belas sentimeter", "ransel"],
  flame: ["empat belas meter"],
  question: ["naik ke Monas"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "curious and intriguing, light punch on 'emas'",
    height: "clear and steady, matter-of-fact",
    first: "calm, a little understated, clear on the number",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on 'Lima puluh kilogram'",
    cube: "amused and surprised, light punch on 'ransel'",
    flame: "impressed and clear, steady",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { first: 35, now: 50, added: 15, heightM: 132, flameM: 14, cubeCm: 13.7 };

export const SOURCES = [
  { fact: "Monas setinggi 132 m", source: "Wikipedia 'National Monument (Indonesia)' (diakses 29 Nov 2026)" },
  { fact: "Lidah api perunggu setinggi 14 m (diameter 6 m), di puncak; dilapisi emas", source: "Wikipedia 'National Monument (Indonesia)'" },
  { fact: "Emas lidah api awalnya 35 kg", source: "Antara, 'Emas lapisi lidah api Tugu Monas', 13 Jul 2026; Wikipedia 'National Monument (Indonesia)'" },
  { fact: "Jadi 50 kg (tambah 15 kg) untuk HUT ke-50 RI (1995)", source: "Antara 13 Jul 2026 (sumber dalam 30 hari); Wikipedia; Detik (2014/2020): tambah 15 kg" },
  { fact: "50 kg emas = 2.588 cm3 (massa jenis emas 19,32 g/cm3) = kubus sisi 13,7 cm (dibulatkan 'sekitar empat belas')", source: "Dihitung (scripts/facts-ep023.mjs); massa jenis emas: Wikipedia 'Gold'" },
];

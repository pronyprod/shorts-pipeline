// EPISODE 24 (history): "Pelabuhan Sunda Kelapa lebih tua dari Jakarta?" (FAKTA_BANK V15)
// Every fact: SOURCES and episodes/Ep024.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", say: "Jakarta pernah punya empat nama! Yang pertama: Sunda Kelapa." },
  { id: "old", say: "Dulu ini pelabuhan utama Kerajaan Sunda, sejak abad ketiga belas." },
  { id: "tebak", say: "Tebak dulu di komentar: tahun berapa namanya jadi Jayakarta?" },
  { id: "reveal", say: "Seribu lima ratus dua puluh tujuh! Tanggal dua puluh dua Juni itu kita rayakan sebagai ulang tahun Jakarta." },
  { id: "next", say: "Tahun depan, Jakarta genap lima ratus tahun!" },
  { id: "batavia", say: "Lalu Belanda datang, namanya jadi Batavia. Baru di tahun seribu sembilan ratus empat puluh dua, jadi Jakarta." },
  { id: "pinisi", say: "Dan sampai sekarang, pelabuhan tua itu masih dipakai kapal pinisi!" },
  { id: "ship", say: "Pinisi itu kapal kayu bertiang dua, pengangkut barang antar pulau." },
  { id: "question", say: "Kamu tinggal di kota mana? Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep024: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["empat nama", "Sunda Kelapa"],
  old: ["pelabuhan utama"],
  tebak: ["tahun berapa"],
  reveal: ["ulang tahun Jakarta"],
  batavia: ["Batavia"],
  pinisi: ["kapal pinisi"],
  ship: ["antar pulau"],
  question: ["kota mana"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "curious and intriguing, light punch on 'empat nama'",
    old: "clear and steady, storytelling",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on the year",
    next: "excited, a bright upbeat announcement",
    batavia: "clear, a little amused, steady",
    pinisi: "warm and impressed, punch on 'pinisi'",
    ship: "clear and steady, matter-of-fact",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { year1: 1527, batavia: 1621, jakarta: 1942, century: 13 };

export const SOURCES = [
  { fact: "Sunda Kelapa: pelabuhan utama Kerajaan Sunda dari abad ke-13 sampai ke-16", source: "Wikipedia 'Sunda Kelapa' (diakses 30 Nov 2026)" },
  { fact: "22 Juni 1527 Fatahillah (Demak) merebut pelabuhan dari Portugis; diganti nama Jayakarta", source: "Wikipedia 'Sunda Kelapa'; Wikipedia 'History of Jakarta'" },
  { fact: "22 Juni dirayakan sebagai HUT Jakarta; 2026 = HUT ke-499", source: "Metro TV, 'Pramono Pimpin Upacara HUT ke-499 Jakarta di Monas' (22 Jun 2026); Detik 'Selamat Ulang Tahun ke-499 Jakarta' (Jun 2026)" },
  { fact: "Tahun depan (2027) Jakarta genap 500 tahun (1527 + 500)", source: "Dihitung dari 1527; RRI 'HUT Ke-499 ... Jakarta Lima Abad' (Jun 2026)" },
  { fact: "Belanda merebut Jayakarta 1619, kota dinamai Batavia (resmi 18 Jan 1621)", source: "Wikipedia 'History of Jakarta'; Wikipedia 'Sunda Kelapa'" },
  { fact: "Batavia diganti nama Jakarta pada masa pendudukan Jepang, 1942", source: "Wikipedia 'History of Jakarta'" },
  { fact: "Hari ini pelabuhan lama hanya menampung kapal pinisi", source: "Wikipedia 'Sunda Kelapa'" },
  { fact: "Pinisi: kapal layar kayu bertiang dua untuk angkutan barang antar pulau", source: "Wikipedia 'Sunda Kelapa' (deskripsi pinisi)" },
];

// EPISODE 29 (vs dunia, D1): Pulau Papua hampir sama luas dengan Turki. Not a timely slot (29), no series (newFormats off).
// Every fact: SOURCES and episodes/Ep029.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", say: "Ada pulau yang hampir sama luas dengan seluruh negara Turki! Pulau apa?" },
  { id: "papua", say: "Namanya Pulau Papua, atau Nugini. Luasnya sekitar tujuh ratus delapan puluh ribu kilometer persegi." },
  { id: "turki", say: "Luas Turki sekitar tujuh ratus delapan puluh ribu kilometer persegi." },
  { id: "twist", say: "Tapi tunggu... separuh pulau ini wilayah Indonesia, di sisi barat!" },
  { id: "tebak", say: "Tebak dulu di komentar: pulau ini nomor berapa di dunia?" },
  { id: "reveal", say: "Nomor dua, setelah Greenland!" },
  { id: "question", say: "Kamu pernah ke Papua? Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep029: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["hampir sama luas", "Turki"],
  papua: ["Pulau Papua", "tujuh ratus delapan puluh ribu kilometer persegi"],
  turki: ["tujuh ratus delapan puluh ribu kilometer persegi"],
  twist: ["separuh pulau", "Indonesia"],
  tebak: ["nomor berapa"],
  reveal: ["Nomor dua"],
  question: ["Papua"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "curious and intriguing, light punch on 'hampir sama luas'",
    papua: "storytelling, clear and steady, small lift on the big number",
    turki: "clear and steady, slightly dry, a beat of surprise",
    twist: "a small pause after 'Tapi tunggu', then proud and clear",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on 'Nomor dua'",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { newGuineaKm2: 785753, turkeyKm2: 783562, rank: 2 };

export const SOURCES = [
  { fact: "Pulau Nugini (Papua): luas 785.753 km2; pulau terbesar nomor dua di dunia", source: "Wikipedia 'New Guinea' (infobox, diakses 5 Des 2026)" },
  { fact: "Turki: luas total 783.562 km2 (termasuk perairan 2,03%)", source: "Wikipedia 'Turkey' (infobox, diakses 5 Des 2026)" },
  { fact: "Separuh barat pulau (barat 141°BT) wilayah Indonesia, separuh timur Papua Nugini", source: "Wikipedia 'New Guinea' (pembagian 'roughly equal halves')" },
  { fact: "Sumber lain (daftar pulau menurut luas) memberi Nugini 773.751 km2, jadi dikatakan 'hampir sama' dengan Turki, bukan 'lebih luas'", source: "Wikipedia 'List of islands by area' (5 Des 2026)" },
  { fact: "Greenland pulau terbesar di dunia (nomor satu)", source: "Wikipedia 'List of islands by area'" },
  { fact: "Selisih 2.191 km2 = 0,28%; sisi kotak 886,4 / 885,2", source: "Dihitung: scripts/facts-ep029.mjs" },
];

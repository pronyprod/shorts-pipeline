// EPISODE 28 (geography, bank V18): Pulau Jawa 7 persen luas, 56 persen penduduk. Not timely (28), series not enabled (newFormats false).
// Every fact: SOURCES and episodes/Ep028.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", say: "Pulau Jawa kecil banget dibanding Indonesia! Cuma satu dari ribuan pulau. Tapi isinya berapa orang?" },
  { id: "land", say: "Luas Jawa cuma sekitar tujuh persen dari seluruh Indonesia. Tujuh dari seratus bagian. Sisanya Sumatra, Kalimantan, Papua, dan pulau lain." },
  { id: "people", say: "Indonesia dihuni sekitar dua ratus tujuh puluh juta orang." },
  { id: "twist", say: "Tapi tunggu... di pulau kecil ini tinggal seratus lima puluh satu juta orang! Padat sekali." },
  { id: "tebak", say: "Tebak dulu di komentar: berapa persen orang Indonesia tinggal di Jawa?" },
  { id: "reveal", say: "Lima puluh enam persen! Lebih dari separuh orang Indonesia tinggal di Jawa!" },
  { id: "question", say: "Kamu tinggal di pulau apa? Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep028: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["Pulau Jawa", "berapa orang"],
  land: ["tujuh persen"],
  people: ["dua ratus tujuh puluh juta orang"],
  twist: ["seratus lima puluh satu juta orang", "Padat sekali"],
  tebak: ["berapa persen"],
  reveal: ["Lima puluh enam persen", "Lebih dari separuh"],
  question: ["pulau apa"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "curious and intriguing, light punch on 'kecil banget'",
    land: "storytelling, clear and steady, small lift on 'tujuh persen'",
    people: "clear and steady, a beat of anticipation",
    twist: "a small pause after 'Tapi tunggu', then surprised, punch on 'seratus lima puluh satu juta'",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on 'lima puluh enam persen'",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { javaKm2: 132600, indoKm2: 1904569, javaPop: 151.59, indoPop: 270.2, areaPct: 7, popPct: 56 };

export const SOURCES = [
  { fact: "Luas Pulau Jawa (termasuk Madura) ±132.600 km2, sekitar 7% luas Indonesia", source: "Wikipedia 'Java' (infobox; diakses 3 Des 2026)" },
  { fact: "Luas total Indonesia 1.904.569 km2", source: "Wikipedia 'Indonesia' infobox, mengutip CIA World Factbook 2025 (3 Des 2026)" },
  { fact: "Penduduk Indonesia Sensus 2020: 270.203.917", source: "BPS Sensus Penduduk 2020 via Wikipedia 'Indonesia' / 'Demographics of Indonesia'" },
  { fact: "Penduduk enam provinsi di Jawa 2020: 151.591.260 (56,1%)", source: "BPS Sensus 2020 via Wikipedia 'Java' dan 'Demographics of Indonesia'" },
  { fact: "132.600 / 1.904.569 = 6,96%; 151,59 / 270,20 = 56,1%", source: "Dihitung: scripts/facts-ep028.mjs" },
];

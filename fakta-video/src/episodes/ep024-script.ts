// EPISODE 24 (history, V15): Pelabuhan Sunda Kelapa lebih tua dari Jakarta. Not a timely slot (24), no series (newFormats off).
// Every fact: SOURCES and episodes/Ep024.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", say: "Pelabuhan Sunda Kelapa lebih tua dari Jakarta! Kok bisa?" },
  { id: "port", say: "Dulu ini pelabuhan utama Kerajaan Sunda. Kapal dagang sudah keluar masuk di sini." },
  { id: "treaty", say: "Tahun seribu lima ratus dua puluh dua, orang Portugis membuat perjanjian dengan Kerajaan Sunda untuk membangun benteng di sini." },
  { id: "rename", say: "Lima tahun kemudian, Fatahillah merebut pelabuhan ini dan menamainya Jayakarta. Tanggalnya dua puluh dua Juni." },
  { id: "twist", say: "Tapi tunggu... tanggal itu baru dipakai jadi hari ulang tahun Jakarta, jauh setelahnya." },
  { id: "tebak", say: "Tebak dulu di komentar: tahun berapa tanggal itu ditetapkan?" },
  { id: "reveal", say: "Seribu sembilan ratus lima puluh enam!" },
  { id: "question", say: "Kamu pernah main ke Kota Tua? Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep024: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["Sunda Kelapa", "lebih tua"],
  port: ["pelabuhan utama"],
  treaty: ["seribu lima ratus dua puluh dua", "benteng"],
  rename: ["Lima tahun kemudian", "Jayakarta"],
  twist: ["hari ulang tahun Jakarta"],
  tebak: ["tahun berapa"],
  reveal: ["Seribu sembilan ratus lima puluh enam"],
  question: ["Kota Tua"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "curious and intriguing, light punch on 'lebih tua'",
    port: "storytelling, clear and steady",
    treaty: "clear and steady, small lift on the year",
    rename: "a little dramatic, clear on 'Jayakarta'",
    twist: "a small pause after 'Tapi tunggu', then surprised and clear",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on 'Seribu sembilan ratus lima puluh enam'",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { treatyYear: 1522, renameYear: 1527, anniversarySetYear: 1956, yearsBetween: 5 };

export const SOURCES = [
  { fact: "Sunda Kelapa = pelabuhan utama Kerajaan Sunda (melayani ibu kota Pakuan Pajajaran)", source: "Wikipedia 'Sunda Kelapa' (diakses 30 Nov 2026)" },
  { fact: "1522: perjanjian Portugis (Henrique Leme) dengan Kerajaan Sunda, hak membangun benteng", source: "Wikipedia 'Conquest of Sunda Kelapa' dan 'Sunda Kelapa' (30 Nov 2026)" },
  { fact: "22 Juni 1527: Fatahillah (untuk Demak) merebut Sunda Kelapa dan menamainya Jayakarta; 1527 - 1522 = 5 tahun", source: "Wikipedia 'Sunda Kelapa', 'Conquest of Sunda Kelapa'; tanggal tradisional (Sukanto mengusulkan Februari 1527: Tirto.id)" },
  { fact: "1956: Soediro menetapkan tanggal itu sebagai hari ulang tahun Jakarta; dirayakan tiap 22 Juni", source: "Wikipedia 'Conquest of Sunda Kelapa' (kutipan: 'In 1956, Soediro set ... as Jakarta's birthday')" },
];

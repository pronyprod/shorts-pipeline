// EPISODE 25 (science, TIMELY): titik balik Matahari Desember 2026 (22 Des 03:49 WIB): siang di London vs Jakarta.
// Timely source: CNN Indonesia, 1 Des 2026. Every fact: SOURCES and episodes/Ep025.md. Numbers: scripts/facts-ep025.mjs -> data/ep025-facts.json.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", say: "Tanggal dua puluh dua Desember nanti, ada titik balik Matahari!" },
  { id: "north", say: "Di belahan utara, itu hari paling pendek dalam setahun. Di London, siangnya kurang dari delapan jam." },
  { id: "twist", say: "Tapi di Jakarta, siangnya lebih dari dua belas jam!" },
  { id: "tebak", say: "Tebak dulu di komentar: selisih hari terpanjang dan terpendek di Jakarta, berapa menit?" },
  { id: "reveal", say: "Hanya empat puluh tiga menit! Di London, selisihnya lebih dari delapan jam." },
  { id: "south", say: "Makin ke selatan, siangnya makin panjang. Di Kupang, lebih dari dua belas setengah jam." },
  { id: "why", say: "Karena kita dekat khatulistiwa, siang dan malam hampir selalu sama panjang. Jadi jam Matahari terbit dan terbenam hampir sama sepanjang tahun." },
  { id: "question", say: "Kamu tinggal di kota mana? Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep025: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["dua puluh dua Desember", "titik balik Matahari"],
  north: ["hari paling pendek", "kurang dari delapan jam"],
  twist: ["lebih dari dua belas jam"],
  tebak: ["berapa menit"],
  reveal: ["empat puluh tiga menit", "lebih dari delapan jam"],
  south: ["Kupang", "dua belas setengah jam"],
  why: ["dekat khatulistiwa"],
  question: ["kota mana"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "curious and bright, light punch on the key words",
    north: "clear storytelling, small emphasis on the hours",
    twist: "pleasantly surprised",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on the number of minutes, then calm",
    south: "clear and steady, a little lift on Kupang",
    why: "warm and explaining, a little satisfied",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { solsticeDay: 22, londonDecMin: 470, jakartaDecMin: 749, jakartaSpreadMin: 43, londonSpreadMin: 529, osloDecMin: 354, meraukeDecMin: 757 };

export const SOURCES = [
  { fact: "Titik balik Matahari Desember: 21 Des 2026 20:49 UTC = 22 Des 03:49 WIB; awal musim dingin di belahan utara (TIMELY)", source: "CNN Indonesia, 'Daftar Fenomena Astronomi Desember 2026, Hujan Meteor hingga Supermoon', terbit Selasa 1 Des 2026 15:00 WIB" },
  { fact: "Panjang siang London 22 Des ~7 j 50 m (470 mnt), Jakarta ~12 j 29 m (749 mnt), selisih setahun Jakarta 43 mnt, London 529 mnt; Oslo 5 j 54 m, Merauke 12 j 37 m (layar)", source: "Dihitung: scripts/facts-ep025.mjs (rumus posisi Matahari NOAA, Matahari terbit/terbenam = pusat -0,833 derajat)" },
  { fact: "Dekat khatulistiwa: siang dan malam hampir sama panjang sepanjang tahun (rumus yang sama, lintang -6,2)", source: "Dihitung: scripts/facts-ep025.mjs; NOAA Global Monitoring Laboratory, 'Solar Calculation Details'" },
];

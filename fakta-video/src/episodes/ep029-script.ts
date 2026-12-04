// EPISODE 29 (geography, bank D1, TEST with the 4 Dec 2026 rules): Pulau Papua (New Guinea) hampir sebesar Turki.
// Every fact: SOURCES and episodes/Ep029.md. Not a series (29), timely slot is 30.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.5, say: "Hah?? Tau gak sih, satu pulau di Indonesia hampir sebesar negara Turki?!" },
  { id: "context", part: "context", pause: 0.4, say: "Namanya Pulau Papua, pulau terbesar kedua di dunia." },
  { id: "owners", part: "context", pause: 0.6, say: "Separuh baratnya milik Indonesia, separuh timurnya Papua Nugini." },
  { id: "measure", part: "story", pause: 0.8, say: "Sekarang kita taruh bentuk pulaunya di atas negara Turki, dengan skala yang sama persis." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Tebak dulu di komentar... mana yang lebih luas?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.6, say: "Pulau Papua menang tipis, selisihnya cuma sekitar dua ribu kilometer persegi!" },
  { id: "today", part: "today", pause: 0.6, say: "Jadi separuh dari pulau raksasa ini ada di tanah Papua kita." },
  { id: "question", part: "question", say: "Kamu pernah ke Papua... ceritakan di komentar ya!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep029: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["satu pulau", "negara Turki"],
  context: ["terbesar kedua"],
  owners: ["Indonesia"],
  measure: ["skala yang sama"],
  tebak: ["mana yang lebih luas"],
  reveal: ["menang tipis", "dua ribu kilometer persegi"],
  today: ["tanah Papua"],
  question: ["Papua"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "shocked and excited like a friend who just heard something unbelievable, punch on 'Hah' and 'Turki'",
    context: "curious, explaining warmly, a little proud on 'terbesar kedua'",
    owners: "clear and steady, friendly",
    measure: "storytelling, curious, a lift on 'skala yang sama persis'",
    tebak: "playful challenge to the viewer, a beat of anticipation at the end",
    reveal: "the key line: a clear happy reveal, punch on 'menang tipis'",
    today: "warm, calm and a little proud",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { newGuineaKm2: 785753, turkeyKm2: 783562, diffKm2: 2191, ratio: 1.0028 };

export const SOURCES = [
  { fact: "Pulau New Guinea (Papua) luas 785.753 km2, pulau terbesar ke-2 di dunia", source: "Wikipedia 'New Guinea' (infobox; dibaca 4 Des 2026)" },
  { fact: "Barat pulau = Indonesia (Papua Barat/Western New Guinea), timur = negara Papua Nugini", source: "Wikipedia 'New Guinea'" },
  { fact: "Luas Turki 783.562 km2", source: "Wikipedia 'Turkey' (infobox; dibaca 4 Des 2026)" },
  { fact: "Selisih 785.753 - 783.562 = 2.191 km2 (rasio 1,003); bentuk peta (Natural Earth) memberi 783.964 vs 779.828 km2, rasio 1,005", source: "Dihitung: scripts/facts-ep029.mjs" },
];

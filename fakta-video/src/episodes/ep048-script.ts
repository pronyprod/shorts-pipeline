// EPISODE 48 (geografi, evergreen emergency, old-format control): Pulau Miangas lebih dekat ke Filipina daripada ke Manado, tapi milik kita
// karena putusan arbitrase 1928: dekat doang nggak cukup. Not timely, no series. Every fact: SOURCES and episodes/Ep048.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, ada pulau kita yang lebih dekat ke Filipina daripada ke Manado?!" },
  { id: "miangas", part: "context", pause: 0.5, say: "Namanya Miangas, pulau kecil di ujung utara kita." },
  { id: "manado", part: "story", pause: 0.4, say: "Ke Manado jaraknya sekitar lima ratus kilometer." },
  { id: "filipina", part: "story", pause: 0.5, say: "Tapi ke Filipina, kurang dari seratus kilometer!" },
  { id: "bendera", part: "story", pause: 0.4, say: "Tahun seribu sembilan ratus enam, Amerika yang pegang Filipina nemuin bendera Belanda di sana." },
  { id: "klaim", part: "story", pause: 0.4, say: "Amerika bilang pulau itu milik mereka, karena lebih dekat." },
  { id: "haag", part: "story", pause: 0.8, say: "Kasusnya dibawa ke pengadilan arbitrase di Den Haag." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, apa kata hakimnya?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Dekat doang nggak cukup buat jadi milik, kata hakim!" },
  { id: "bukti", part: "twist", pause: 0.5, say: "Belanda bisa buktiin udah ngurus pulau itu ratusan tahun." },
  { id: "sekarang", part: "today", pause: 0.6, say: "Sampai sekarang, Miangas tetap bagian dari Indonesia." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah ke pulau terluar?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep048: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["Filipina"],
  miangas: ["pulau kecil"],
  manado: ["lima ratus kilometer"],
  filipina: ["kurang dari seratus kilometer"],
  bendera: ["bendera Belanda"],
  klaim: ["lebih dekat"],
  haag: ["Den Haag"],
  tebak: ["kata hakimnya"],
  reveal: ["Dekat doang", "nggak cukup"],
  bukti: ["ratusan tahun"],
  sekarang: ["tetap bagian"],
  question: ["pulau terluar"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Pulau Palmas/Miangas, yang jauh lebih dekat ke Filipina (kurang dari 100 km) daripada ke Manado (sekitar 500 km), diputuskan milik Belanda (kini Indonesia) oleh arbiter Max Huber, 4 April 1928: kedekatan saja bukan dasar yang cukup untuk memiliki pulau, yang menentukan adalah siapa yang benar-benar menjalankan kekuasaan di sana",
    guessable: false,
    why: "orang mengira pulau yang sedekat itu ke Filipina pasti milik Filipina; tidak ada yang tahu bahwa pengadilan internasional menolak 'dekat' sebagai alasan, dan jawaban tebak tidak bisa dihitung dari angka yang sudah disebut",
    contrast: { line: "klaim", known: "Amerika bilang pulau itu milik mereka karena lebih dekat", screen: "Lebih dekat = milik?" },
  },
];
export const PAYOFF = {
  question: "Kenapa pulau sedekat itu ke Filipina tetap milik kita?",
  asks: "hook",
  answers: ["reveal", "bukti"],
};
export const SHAPE = "place";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a very short, sharp, surprised 'Hah?!' with NO pause after it, the next word follows immediately, like a friend sharing a story, punch on 'Filipina'",
    miangas: "clear and steady, storytelling",
    manado: "clear and steady, setting up a contrast",
    filipina: "surprised, clear and steady, punch on 'seratus'",
    bendera: "curious, clear and steady, storytelling",
    klaim: "clear and steady, a little tense",
    haag: "serious and steady, building up",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear proud reveal at a steady natural pace, punch on 'Dekat doang'",
    bukti: "matter-of-fact, clear and steady",
    sekarang: "relieved and proud, clear and steady",
    question: "warm, friendly and direct, inviting the viewer to answer",
    tulis: "warm, friendly, a smile in the voice",
  } as Record<SegmentId, string>,
};

export const NUM = { toManadoKm: 494, toMindanaoKm: 92, areaKm2: 3.15, awardYear: 1928 };

export const SOURCES = [
  { fact: "Miangas (Palmas), 5°33′47″LU 126°35′21″BT, luas sekitar 3,15 km²; Manado 521 km menurut sumber, 494 km garis lurus dihitung dari koordinat; Mindanao 87 km menurut sumber (dihitung ±92 km ke tanjung terdekat)", source: "Wikipedia 'Miangas' (diakses 22 Des 2026); dihitung haversine R 6371,0088 km" },
  { fact: "Gubernur Leonard Wood mengunjungi 21 Januari 1906 dan mendapati bendera Belanda berkibar; AS tahu Belanda juga mengklaim pulau itu", source: "Wikipedia 'Miangas'; Wikipedia 'Island of Palmas Case'" },
  { fact: "AS mengklaim lewat penyerahan Filipina oleh Spanyol (Perjanjian Paris 1898), penemuan Spanyol dan kedekatan geografis", source: "Wikipedia 'Island of Palmas Case'; PCA case 94" },
  { fact: "Kasus dibawa ke arbitrase (Permanent Court of Arbitration, Den Haag), perjanjian 23 Januari 1925, arbiter tunggal Max Huber", source: "PCA case 94 'Island of Palmas (or Miangas)'; Wikipedia 'Island of Palmas Case'" },
  { fact: "Putusan 4 April 1928: pulau 'forms in its entirety a part of Netherlands territory'; Huber menolak kedekatan sebagai dasar cukup ('mere proximity was not an adequate claim'); penemuan hanya hak awal, kalah dari kekuasaan yang terus-menerus dan damai", source: "PCA case 94; Wikipedia 'Island of Palmas Case'" },
  { fact: "Belanda menjalankan kekuasaan di pulau sejak 1677 (mungkin 1648) lewat perjanjian dengan penguasa setempat", source: "Wikipedia 'Island of Palmas Case'" },
];

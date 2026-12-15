// EPISODE 42 (horor, bank H2): Pontianak, kota yang konon namanya dari kuntilanak; peluru meriam jatuh di pertemuan dua sungai. Not timely (42); no series (newFormats off).
// Every fact: SOURCES and episodes/Ep042.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, ada kota di Indonesia yang namanya dari hantu?!" },
  { id: "biasa", part: "context", pause: 0.4, say: "Biasanya kota dinamai dari sungai atau tokoh." },
  { id: "nama", part: "context", pause: 0.5, say: "Tapi Pontianak, ibu kota Kalimantan Barat, konon namanya dari kuntilanak." },
  { id: "cerita", part: "story", pause: 0.5, say: "Konon, pendiri kotanya terus diganggu kuntilanak di Sungai Kapuas." },
  { id: "meriam", part: "story", pause: 0.8, say: "Dia pun menembakkan meriam buat mengusirnya." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, pelurunya jatuh di mana?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Di pertemuan dua sungai, dan di situ istananya dibangun!" },
  { id: "tahun", part: "today", pause: 0.6, say: "Kotanya resmi berdiri tahun seribu tujuh ratus tujuh puluh satu." },
  { id: "masjid", part: "today", pause: 0.6, say: "Sekarang, lebih dari enam ratus ribu orang tinggal di sana." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu berani lewat Sungai Kapuas malam-malam?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep042: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["namanya dari hantu"],
  biasa: ["sungai atau tokoh"],
  nama: ["Pontianak", "kuntilanak"],
  cerita: ["diganggu"],
  meriam: ["meriam"],
  tebak: ["di mana"],
  reveal: ["pertemuan dua sungai"],
  tahun: ["seribu tujuh ratus tujuh puluh satu"],
  masjid: ["enam ratus ribu orang"],
  question: ["berani"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Menurut legenda, peluru meriam sang pendiri jatuh di pertemuan Sungai Kapuas dan Sungai Landak (sekarang Kampung Beting), dan di situlah istana serta kota Pontianak dibangun",
    guessable: false,
    why: "lokasi jatuhnya peluru dan bahwa letak istana ditentukan olehnya tidak bisa ditebak dari yang sudah disebut",
    contrast: { line: "biasa", known: "kota biasanya dinamai dari sungai atau tokoh", screen: "Biasanya: sungai / tokoh" },
  },
];
export const PAYOFF = {
  question: "Kenapa kota ini bernama dari hantu?",
  asks: "hook",
  answers: ["nama", "cerita", "meriam", "reveal"],
};
export const SHAPE = "place";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'hantu'",
    biasa: "clear and steady, matter-of-fact",
    nama: "storytelling, a little mysterious, clear and steady",
    cerita: "storytelling, a touch of mystery, clear and steady",
    meriam: "tense but calm, short, clear and steady",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, punch on 'pertemuan dua sungai'",
    tahun: "clear and steady, storytelling",
    masjid: "calm, clear and steady",
    question: "warm, friendly and direct, inviting the viewer to answer",
    tulis: "warm, friendly, a smile in the voice",
  } as Record<SegmentId, string>,
};

export const NUM = { founded: 1771 };

export const SOURCES = [
  { fact: "Nama Pontianak dikaitkan dengan legenda kuntilanak; Syarif Abdurrahman Alkadrie diganggu hantu saat menyusuri Sungai Kapuas dan mengusirnya dengan tembakan meriam (legenda, selalu 'konon')", source: "Wikipedia en 'Pontianak, West Kalimantan' (Etymology and legend); Wikipedia id 'Kota Pontianak' (Sejarah nama), diakses 15 Des 2026" },
  { fact: "Peluru meriam jatuh dekat pertemuan Sungai Kapuas dan Sungai Landak (kini Kampung Beting), dianggap lokasi wilayah kesultanan", source: "Wikipedia id 'Kota Pontianak'" },
  { fact: "Masjid Jami' (kini Masjid Sultan Syarif Abdurrahman) dan Istana Kadariah menandai pusat pemerintahan; masjid dan istana jadi bangunan pertama", source: "Wikipedia id 'Kota Pontianak'; Wikipedia en (mosque and palace first buildings)" },
  { fact: "Kota didirikan Rabu, 23 Oktober 1771", source: "Wikipedia id 'Kota Pontianak'; Wikipedia en (Etymology: 23 October 1771)" },
  { fact: "Penduduk kota 658.685 pada Sensus 2020 (lebih dari enam ratus ribu)", source: "Wikipedia en (2020 Census 658,685)" },
  { fact: "Pontianak ibu kota Provinsi Kalimantan Barat", source: "Wikipedia en/id 'Pontianak'" },
];

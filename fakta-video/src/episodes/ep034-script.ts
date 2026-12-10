// EPISODE 34 (kasus, bank K1): kitab Nagarakretagama (Majapahit) diselamatkan dari perpustakaan istana Lombok, 1894.
// Not a timely slot; no series (newFormats off). Every fact: SOURCES and episodes/Ep034.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, kitab kejayaan Majapahit hampir ikut terbakar di sebuah istana?!" },
  { id: "nagara", part: "context", pause: 0.5, say: "Namanya Nagarakretagama, puisi kuno tentang Majapahit di zaman raja Hayam Wuruk." },
  { id: "prapanca", part: "context", pause: 0.6, say: "Ditulis tahun seribu tiga ratus enam puluh lima oleh seorang pendeta bernama Prapanca." },
  { id: "jawa", part: "story", pause: 0.5, say: "Majapahit itu kerajaan di Jawa Timur, jadi kitabnya pasti dicari di Jawa." },
  { id: "masuk", part: "story", pause: 0.5, say: "Tapi tahun seribu delapan ratus sembilan puluh empat, pasukan Belanda masuk ke sebuah istana." },
  { id: "brandes", part: "story", pause: 0.8, say: "Seorang sarjana bernama Brandes ikut, dan katanya dia menyelamatkan perpustakaan istana sebelum terbakar." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, istananya ada di pulau mana?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "LOMBOK, kitab Majapahit itu tersimpan di istana Lombok!" },
  { id: "lontar", part: "twist", pause: 0.6, say: "Naskah daun lontar itu berisi data sejarah yang nggak ada di sumber lain." },
  { id: "pulang", part: "today", pause: 0.5, say: "Sekarang naskah aslinya sudah pulang dan disimpan di Perpustakaan Nasional." },
  { id: "wah", part: "today", pause: 0.6, say: "Wah, gila ya!" },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah ke Lombok?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep034: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["kitab kejayaan Majapahit", "terbakar"],
  nagara: ["Nagarakretagama"],
  prapanca: ["Prapanca"],
  jawa: ["Jawa Timur"],
  masuk: ["pasukan Belanda"],
  brandes: ["Brandes", "menyelamatkan"],
  tebak: ["pulau mana"],
  reveal: ["LOMBOK"],
  lontar: ["daun lontar"],
  pulang: ["Perpustakaan Nasional"],
  wah: ["gila"],
  question: ["ke Lombok"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "naskah Nagarakretagama (kitab tentang Majapahit di Jawa Timur) ditemukan tahun 1894 di perpustakaan istana Cakranegara, Lombok, bukan di Jawa; J.L.A. Brandes dipercaya menyelamatkannya sebelum istana dibakar",
    guessable: false,
    why: "orang mengira kitab Majapahit ditemukan di Jawa; tempat penemuannya (Lombok) tidak bisa ditebak dan tidak ada di pelajaran sekolah",
    contrast: { line: "jawa", known: "Majapahit itu kerajaan di Jawa Timur, jadi kitabnya dikira ada di Jawa", screen: "MAJAPAHIT: JAWA TIMUR" },
  },
];
export const PAYOFF = {
  question: "Kitab kejayaan Majapahit hampir ikut terbakar di mana, dan kenapa nyaris hilang?",
  asks: "hook",
  answers: ["masuk", "brandes", "reveal", "lontar"],
};
export const SHAPE = "history";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a gripping story, punch on 'terbakar'",
    nagara: "clear and steady, relaxed, a little proud",
    prapanca: "storytelling, clear and steady, curious",
    jawa: "calm and sure, setting up an expectation",
    masuk: "a turn in the story: tense, low and steady, a small pause before 'sebuah istana'",
    brandes: "tense then relieved, clear, lift on 'menyelamatkan'",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, each word flowing into the next, punch on 'LOMBOK'",
    lontar: "clear, impressed, steady",
    pulang: "warm, relieved, proud, steady",
    wah: "amazed and amused, short",
    question: "warm, friendly and direct, inviting the viewer to answer",
    tulis: "warm, friendly, a smile in the voice",
  } as Record<SegmentId, string>,
};

export const NUM = { writtenYear: 1365, lombokYear: 1894 };

export const SOURCES = [
  { fact: "Nagarakretagama (Desawarnana): kakawin ditulis tahun 1365 M (1287 Saka) oleh Prapanca, pendeta Buddha, memuji raja Hayam Wuruk (memerintah 1350-1389) dari Majapahit", source: "Wikipedia 'Nagarakretagama' (en, id) dicek 10 Des 2026; UNESCO Silk Roads page 'Nagarakretagama or Description of the Country (1365 AD)'" },
  { fact: "Majapahit berpusat di Jawa Timur", source: "Wikipedia 'Majapahit'; Nagarakretagama (en) menyebut ibu kota Majapahit dan daerah Jawa bagian timur" },
  { fact: "1894: ekspedisi militer Hindia Belanda ke istana Mataram-Cakranegara, Lombok; naskah masuk 'harta Lombok' (rampasan); J.L.A. Brandes ikut ekspedisi dan dipercaya menyelamatkan isi perpustakaan raja sebelum istana dibakar", source: "Wikipedia 'Nagarakretagama' (en) dan id.wikipedia 'Dia dipercaya menyelamatkan isi perpustakaan Raja Lombok'; ANU 'Violence in the Library: The Precolonial History of Looted Manuscripts from Lombok'" },
  { fact: "Ditulis di daun lontar; memuat banyak data sejarah yang tidak ditemukan di sumber lain", source: "id.wikipedia 'Nagarakretagama' ('paling banyak diteliti karena mengandung banyak data sejarah yang tidak ditemukan di sumber lain'); en.wikipedia (lontar)" },
  { fact: "Naskah asli disimpan di Leiden (L Or 5.023) lalu diserahkan kembali ke Indonesia, kini di Perpustakaan Nasional RI (NB 9). Tahun penyerahan TIDAK disebut di video (en.wikipedia: 1970, kunjungan Soeharto; id.wikipedia: 1973, kunjungan Ratu Juliana)", source: "Wikipedia en/id 'Nagarakretagama'" },
];

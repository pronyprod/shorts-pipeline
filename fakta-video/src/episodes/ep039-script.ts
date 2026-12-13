// EPISODE 39 (horor, bank H1): Lawang Sewu, "seribu pintu" tapi pintunya 928; aslinya kantor kereta api. Not timely (39); no series (newFormats off).
// Every fact: SOURCES and episodes/Ep039.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, gedung seribu pintu di Semarang ternyata pintunya nggak sampai seribu?!" },
  { id: "nama", part: "context", pause: 0.5, say: "Namanya Lawang Sewu, artinya seribu pintu, dan konon gedungnya berhantu." },
  { id: "kantor", part: "story", pause: 0.5, say: "Padahal aslinya cuma kantor kereta api zaman Belanda, penuh jendela besar yang mirip pintu." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, pintunya sebenarnya ada berapa?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Sembilan ratus dua puluh delapan pintu!" },
  { id: "kurang", part: "twist", pause: 0.6, say: "Kurang dikit dari seribu." },
  { id: "tahun", part: "today", pause: 0.6, say: "Gedungnya mulai dibangun tahun seribu sembilan ratus empat." },
  { id: "hantu", part: "today", pause: 0.6, say: "Cerita hantunya konon baru ramai setelah gedungnya lama terbengkalai." },
  { id: "museum", part: "today", pause: 0.6, say: "Sekarang gedungnya jadi museum yang bisa dikunjungi." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu berani masuk ke sana?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep039: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["seribu pintu", "nggak sampai seribu"],
  nama: ["Lawang Sewu", "berhantu"],
  kantor: ["kantor kereta api", "mirip pintu"],
  tahun: ["seribu sembilan ratus empat"],
  tebak: ["berapa"],
  reveal: ["Sembilan ratus dua puluh delapan"],
  kurang: ["Kurang dikit"],
  hantu: ["terbengkalai"],
  museum: ["museum"],
  question: ["berani masuk"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Sembilan ratus dua puluh delapan (928): jumlah pintu Lawang Sewu menurut hitungan yang dikutip media dan Wikipedia Indonesia, kurang dari seribu, padahal namanya berarti seribu pintu",
    guessable: false,
    why: "nama 'seribu pintu' membuat orang mengira pintunya seribu; angka 928 tidak bisa dihitung dari yang sudah disebut",
    contrast: { line: "nama", known: "Lawang Sewu artinya seribu pintu", screen: "Sewu = seribu" },
  },
];
export const PAYOFF = {
  question: "Benarkah Lawang Sewu punya seribu pintu?",
  asks: "hook",
  answers: ["nama", "kantor", "reveal", "kurang"],
};
export const SHAPE = "place";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'seribu pintu'",
    nama: "clear and steady, storytelling, a little mysterious",
    kantor: "matter-of-fact with a small smile, clear and steady",
    tahun: "clear and steady, storytelling",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, punch on 'sembilan ratus'",
    kurang: "amused, a little incredulous, short",
    hantu: "storytelling, a touch of mystery, clear and steady",
    museum: "calm, clear and steady",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { doorsClaimed: 1000, doorsActual: 928, buildStart: 1904 };

export const SOURCES = [
  { fact: "Lawang Sewu di Semarang, nama Jawa berarti 'seribu pintu'; dibangun untuk Nederlandsch-Indische Spoorweg Maatschappij (NIS), perusahaan kereta api swasta Hindia Belanda, sebagai kantor pusat", source: "Wikipedia 'Lawang Sewu' (en, id), diakses 13 Des 2026; Kumparan Travel '5 fakta unik Lawang Sewu'" },
  { fact: "Pembangunan dimulai 1904; gedung A selesai 1907; seluruh kompleks 1919", source: "Wikipedia 'Lawang Sewu' (en, id)" },
  { fact: "Jendela besar yang banyak sering dikira pintu (nama 'seribu pintu' dari kesan banyaknya pintu/lengkung)", source: "Wikipedia 'Lawang Sewu' (en: ~600 jendela besar; id: sekitar seribu jendela sering dikira pintu); GNFI; Kumparan" },
  { fact: "Jumlah pintu 928 (daun pintu), kurang 72 dari seribu", source: "Wikipedia id 'Lawang Sewu' ('hanya berjumlah 928 buah'); Kumparan Travel (total 928 daun pintu); detik.com, iNews.id. Catatan: cara hitung (daun pintu) tidak resmi, jadi di layar tanpa kata 'resmi'" },
  { fact: "Cerita hantu berkembang saat gedung lama terbengkalai (puluhan tahun) dan dipopulerkan film 2007", source: "Wikipedia 'Lawang Sewu' (en: 'decades of neglect'); sumber hantu = cerita rakyat, selalu 'konon'" },
  { fact: "Setelah restorasi diresmikan 5 Juli 2011; sekarang museum kereta api", source: "Wikipedia 'Lawang Sewu'; Kumparan Travel" },
  { fact: "1000 - 928 = 72", source: "hitungan" },
];

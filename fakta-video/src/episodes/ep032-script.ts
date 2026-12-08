// EPISODE 32 (geography, bank D17): Danau Matano, dasarnya di bawah permukaan laut. Not a timely slot; no series (newFormats off).
// Every fact: SOURCES and episodes/Ep032.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.4, say: "Hah? Ada danau di Sulawesi yang dasarnya lebih rendah dari permukaan laut!" },
  { id: "nama", part: "context", pause: 0.6, say: "Namanya Danau Matano, danau paling dalam di Indonesia." },
  { id: "atas", part: "story", pause: 0.5, say: "Permukaan airnya sekitar tiga ratus delapan puluh meter di atas laut." },
  { id: "dalam", part: "story", pause: 0.5, say: "Tapi kedalamannya lima ratus sembilan puluh meter!" },
  { id: "eiffel", part: "story", pause: 0.8, say: "Hampir dua kali tinggi Menara Eiffel!" },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, dasarnya di bawah laut berapa?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Sekitar dua ratus meter di bawah permukaan laut!" },
  { id: "ikan", part: "today", pause: 0.5, say: "Di dalamnya hidup ikan dan udang yang nggak ada di tempat lain." },
  { id: "wah", part: "today", pause: 0.6, say: "Wah, gila ya!" },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah ke Sulawesi Selatan?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep032: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["lebih rendah", "permukaan laut"],
  nama: ["Danau Matano"],
  atas: ["di atas laut"],
  dalam: ["lima ratus sembilan puluh meter"],
  eiffel: ["Menara Eiffel"],
  tebak: ["di bawah laut"],
  reveal: ["dua ratus meter"],
  ikan: ["nggak ada di tempat lain"],
  wah: ["gila"],
  question: ["Sulawesi Selatan"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  { line: "reveal", fact: "dasar Danau Matano sekitar dua ratus meter di bawah permukaan laut, padahal permukaannya di atas laut", guessable: false, why: "orang mengira danau gunung pasti dasarnya di atas laut; cuma danau ini yang begitu di Indonesia dan jarang diketahui" },
  { line: "dalam", fact: "kedalaman Danau Matano lima ratus sembilan puluh meter, hampir dua kali Menara Eiffel", guessable: false, why: "tidak ada yang menebak danau di Sulawesi sedalam itu tanpa mencarinya" },
];
export const PAYOFF = {
  question: "Ada danau yang dasarnya lebih rendah dari permukaan laut?",
  asks: "hook",
  answers: ["atas", "dalam", "reveal"],
};
export const SHAPE = "numbers";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "surprised like a friend sharing a fun fact, curious, punch on 'lebih rendah'",
    nama: "clear and steady, relaxed, a little proud",
    atas: "storytelling, clear and steady, small lift on the number",
    dalam: "a hint of 'but listen', clear lift on 'Tapi'",
    eiffel: "impressed, clear, a small pause feel before the last word",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on 'dua ratus meter'",
    ikan: "friendly storytelling, curious",
    wah: "amazed and amused, short",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { depth: 590, surface: 382, bottom: 208, eiffel: 330 };

export const SOURCES = [
  { fact: "Danau Matano: kedalaman maksimum 590 m, danau terdalam di Indonesia, di Kabupaten Luwu Timur, Sulawesi Selatan", source: "Wikipedia 'Lake Matano' (diakses 8 Des 2026)" },
  { fact: "Permukaan sekitar 382 m di atas permukaan laut; bagian terdalam di bawah permukaan laut (cryptodepression); satu-satunya di Indonesia. Sumber lain (Lakepedia) 394 m, jadi dibulatkan 'sekitar 380' dan 'sekitar 200 m' di bawah laut", source: "Wikipedia 'Lake Matano'; Lakepedia 'Lake Matano'" },
  { fact: "590 - 382 = 208 m di bawah permukaan laut (dengan 394: 196 m); dibulatkan sekitar 200 m", source: "hitungan" },
  { fact: "Menara Eiffel 330 m termasuk antena; 590 / 330 = 1,79, jadi hampir dua kali", source: "Wikipedia 'Eiffel Tower' (diakses 8 Des 2026); hitungan" },
  { fact: "Ikan, udang, kepiting dan siput endemik di Danau Matano (mis. Glossogobius matanensis, Oryzias matanensis, udang Caridina, siput Tylomelania)", source: "Wikipedia 'Lake Matano'" },
];

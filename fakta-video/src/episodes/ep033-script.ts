// EPISODE 33 (sejarah, bank S16): cap tangan tertua di dunia ada di gua Pulau Muna. Not a timely slot; no series (newFormats off).
// Every fact: SOURCES and episodes/Ep033.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, lukisan gua tertua di dunia ternyata ada di Indonesia?!" },
  { id: "muna", part: "context", pause: 0.5, say: "Letaknya di gua Pulau Muna, dekat Sulawesi." },
  { id: "tangan", part: "context", pause: 0.6, say: "Bentuknya cap tangan, dibuat dengan meniup cat ke tangan yang menempel di dinding." },
  { id: "laser", part: "story", pause: 0.5, say: "Para peneliti menembak kerak batu di atasnya pakai laser." },
  { id: "umur", part: "story", pause: 0.6, say: "Hasilnya, umur cap tangan itu minimal enam puluh tujuh ribu tahun!" },
  { id: "jari", part: "story", pause: 0.8, say: "Ada yang ujung jarinya dibuat runcing, gaya yang cuma ditemukan di Sulawesi." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, lukisan gua Sulawesi lainnya apa?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Tiga sosok mirip manusia dengan seekor babi hutan!" },
  { id: "tua", part: "twist", pause: 0.6, say: "Itu cerita bergambar tertua di dunia, umurnya minimal lima puluh satu ribu tahun." },
  { id: "wah", part: "today", pause: 0.6, say: "Wah, gila ya!" },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah masuk gua?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep033: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["lukisan gua tertua", "Indonesia"],
  muna: ["Pulau Muna"],
  tangan: ["cap tangan"],
  laser: ["laser"],
  umur: ["enam puluh tujuh ribu tahun"],
  jari: ["ujung jarinya"],
  tebak: ["lukisan gua Sulawesi lainnya"],
  reveal: ["Tiga sosok mirip manusia"],
  tua: ["cerita bergambar tertua"],
  wah: ["gila"],
  question: ["masuk gua"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  { line: "umur", fact: "cap tangan di gua Pulau Muna berumur minimal 67.800 tahun, seni cadas tertua yang diketahui di dunia (Nature, Januari 2026)", guessable: false, why: "penemuannya baru Januari 2026; orang mengira lukisan gua tertua ada di Eropa (Prancis, Spanyol)" },
  { line: "reveal", fact: "di Leang Karampuang (Maros-Pangkep, Sulawesi Selatan) ada lukisan tiga sosok mirip manusia dengan seekor babi hutan, umur minimal 51.200 tahun, cerita bergambar tertua yang diketahui (Nature 2024)", guessable: false, why: "jawabannya informasi baru: apa yang digambar, bukan angka yang bisa dihitung" },
];
export const PAYOFF = {
  question: "Di mana lukisan gua tertua di dunia?",
  asks: "hook",
  answers: ["muna", "tangan", "umur", "reveal", "tua"],
};
export const SHAPE = "history";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'tertua'",
    muna: "clear and steady, relaxed, a little proud",
    tangan: "storytelling, clear and steady, curious",
    laser: "clear, a little intrigued, steady",
    umur: "the big number: clear lift on 'enam puluh tujuh ribu tahun', impressed",
    tua: "clear, impressed, steady, a lift on 'tertua di dunia'",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, each word flowing into the next (not drawn out), punch on 'Tiga sosok'",
    jari: "friendly storytelling, curious, small lift on 'runcing'",
    wah: "amazed and amused, short",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { stencilYears: 67800, narrativeYears: 51200 };

export const SOURCES = [
  { fact: "Cap tangan di gua Liang Metanduno, Pulau Muna (Sulawesi Tenggara), umur minimal 67.800 tahun; seni cadas tertua yang diketahui; dilaporkan di jurnal Nature, 22 Januari 2026 (Aubert, Brumm, Oktaviana dkk.)", source: "Al Jazeera 22 Jan 2026; NBC News; Scientific American; Archaeology.org 22 Jan 2026" },
  { fact: "Dibuat dengan meniup pigmen ke tangan yang ditempelkan di dinding gua (stensil)", source: "Al Jazeera 22 Jan 2026" },
  { fact: "Umur diukur dengan penanggalan uranium-thorium pada kerak kalsit di atas pigmen, sampel diambil dengan laser", source: "Al Jazeera; Scientific American" },
  { fact: "Beberapa ujung jari dibentuk runcing, gaya yang sejauh ini hanya ditemukan di Sulawesi", source: "Al Jazeera; Scientific American" },
  { fact: "Leang Karampuang (Maros-Pangkep, Sulawesi Selatan): lukisan tiga sosok mirip manusia dan seekor babi hutan, umur minimal 51.200 tahun, kisah bergambar (naratif) tertua yang diketahui; Oktaviana dkk., Nature 631:814-818, 2024", source: "Nature 631:814-818 (Juli 2024); Euronews 4 Jul 2024; Live Science; CNN 4 Jul 2024 (dicek ulang 9 Des 2026)" },
];

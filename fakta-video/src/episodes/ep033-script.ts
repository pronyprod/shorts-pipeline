// EPISODE 33 (sejarah, bank S16): cap tangan tertua di dunia ada di gua Pulau Muna. Not a timely slot; no series (newFormats off).
// Every fact: SOURCES and episodes/Ep033.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.5, say: "Hah? Tau gak sih, lukisan gua tertua di dunia ternyata ada di Indonesia?!" },
  { id: "muna", part: "context", pause: 0.5, say: "Letaknya di gua Pulau Muna, dekat Sulawesi." },
  { id: "tangan", part: "context", pause: 0.6, say: "Bentuknya cap tangan, dibuat dengan meniup cat ke tangan yang menempel di dinding." },
  { id: "laser", part: "story", pause: 0.5, say: "Para peneliti menembak kerak batu di atasnya pakai laser." },
  { id: "umur", part: "story", pause: 0.6, say: "Hasilnya, umur cap tangan itu minimal enam puluh tujuh ribu tahun!" },
  { id: "prancis", part: "story", pause: 0.8, say: "Gua Lascaux di Prancis yang terkenal itu cuma sekitar dua puluh ribu tahun." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, kita lebih tua berapa kali?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Tiga sampai empat kali lebih tua!" },
  { id: "jari", part: "today", pause: 0.6, say: "Ada yang ujung jarinya dibuat runcing, gaya yang cuma ditemukan di Sulawesi." },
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
  prancis: ["Lascaux"],
  tebak: ["berapa kali"],
  reveal: ["Tiga sampai empat kali"],
  jari: ["ujung jarinya"],
  wah: ["gila"],
  question: ["masuk gua"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  { line: "umur", fact: "cap tangan di gua Pulau Muna berumur minimal 67.800 tahun, seni cadas tertua yang diketahui di dunia (Nature, Januari 2026)", guessable: false, why: "penemuannya baru Januari 2026; orang mengira lukisan gua tertua ada di Eropa (Prancis, Spanyol)" },
  { line: "reveal", fact: "cap tangan Muna jauh lebih tua dari lukisan gua Lascaux Prancis: tiga sampai empat kali umurnya", guessable: false, why: "rasio itu hasil hitungan yang tidak ada di pengetahuan umum" },
];
export const PAYOFF = {
  question: "Di mana lukisan gua tertua di dunia?",
  asks: "hook",
  answers: ["muna", "tangan", "umur", "reveal"],
};
export const SHAPE = "history";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "surprised like a friend sharing a fun fact, curious, punch on 'tertua'",
    muna: "clear and steady, relaxed, a little proud",
    tangan: "storytelling, clear and steady, curious",
    laser: "clear, a little intrigued, steady",
    umur: "the big number: clear lift on 'enam puluh tujuh ribu tahun', impressed",
    prancis: "clear and steady, a hint of 'now compare', small smile",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on 'Tiga sampai empat kali'",
    jari: "friendly storytelling, curious, small lift on 'runcing'",
    wah: "amazed and amused, short",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { stencilYears: 67800, lascauxYears: 20000 };

export const SOURCES = [
  { fact: "Cap tangan di gua Liang Metanduno, Pulau Muna (Sulawesi Tenggara), umur minimal 67.800 tahun; seni cadas tertua yang diketahui; dilaporkan di jurnal Nature, 22 Januari 2026 (Aubert, Brumm, Oktaviana dkk.)", source: "Al Jazeera 22 Jan 2026; NBC News; Scientific American; Archaeology.org 22 Jan 2026" },
  { fact: "Dibuat dengan meniup pigmen ke tangan yang ditempelkan di dinding gua (stensil)", source: "Al Jazeera 22 Jan 2026" },
  { fact: "Umur diukur dengan penanggalan uranium-thorium pada kerak kalsit di atas pigmen, sampel diambil dengan laser", source: "Al Jazeera; Scientific American" },
  { fact: "Beberapa ujung jari dibentuk runcing, gaya yang sejauh ini hanya ditemukan di Sulawesi", source: "Al Jazeera; Scientific American" },
  { fact: "Lukisan gua Lascaux, Prancis, sekitar 17.000 sampai 22.000 tahun (dibulatkan 'sekitar dua puluh ribu')", source: "Wikipedia 'Lascaux' (diakses 8 Des 2026)" },
  { fact: "67.800 / 22.000 = 3,1; 67.800 / 17.000 = 4,0: 'tiga sampai empat kali lebih tua'", source: "hitungan" },
];

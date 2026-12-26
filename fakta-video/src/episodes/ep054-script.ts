// EPISODE 54 (sejarah, bank S3): Prambanan dulu 240 candi; hanya sedikit yang dibangun ulang (aturan 75% batu asli).
// Not timely; no series (newFormats off). Every fact: SOURCES and episodes/Ep054.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, Prambanan dulu punya dua ratus empat puluh candi, tapi hampir semuanya masih tumpukan batu?!" },
  { id: "context", part: "context", pause: 0.5, say: "Prambanan itu kompleks candi Hindu dekat Yogyakarta." },
  { id: "siwa", part: "story", pause: 0.6, say: "Candi Siwa-nya setinggi empat puluh tujuh meter, dibangun di abad kesembilan." },
  { id: "gempa", part: "story", pause: 0.8, say: "Lalu gempa besar meruntuhkan hampir semuanya, sekitar abad keenam belas." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, berapa candi kecilnya yang berdiri?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Cuma enam candi kecil yang berdiri lagi!" },
  { id: "aturan", part: "twist", pause: 0.6, say: "Aturannya, candi dibangun ulang kalau batu aslinya masih ada tujuh puluh lima persen." },
  { id: "selesai", part: "today", pause: 0.6, say: "Candi Siwa selesai dibangun ulang tahun seribu sembilan ratus lima puluh tiga." },
  { id: "today", part: "today", pause: 0.6, say: "Sisanya sekarang cuma pondasi batu di tanah." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah ke Prambanan?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep054: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["dua ratus empat puluh candi", "tumpukan batu"],
  context: ["Yogyakarta"],
  siwa: ["empat puluh tujuh meter"],
  gempa: ["gempa besar"],
  tebak: ["candi kecilnya"],
  reveal: ["Cuma enam"],
  aturan: ["tujuh puluh lima persen"],
  selesai: ["seribu sembilan ratus lima puluh tiga"],
  today: ["pondasi batu"],
  question: ["Prambanan"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Dari 224 candi perwara (kecil) Prambanan, hanya 6 yang sudah dibangun ulang penuh (per Feb 2023); aturan anastilosis: candi hanya dibangun ulang bila minimal 75% batu aslinya tersedia",
    guessable: false,
    why: "orang mengira Prambanan utuh dibangun ulang semua; angka 6 dari 224 dan aturan 75% tidak bisa ditebak",
    contrast: { line: "siwa", known: "Candi Siwa megah setinggi 47 meter yang difoto semua turis", screen: "Candi Siwa: 47 meter" },
  },
];
export const PAYOFF = {
  question: "Kenapa hampir semua dari 240 candi Prambanan masih tumpukan batu?",
  asks: "hook",
  answers: ["gempa", "reveal", "aturan"],
};
export const SHAPE = "history";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'tumpukan batu'",
    context: "clear and steady, informative, a little curious",
    siwa: "clear and steady, a bit proud, slight emphasis on 'empat puluh tujuh'",
    gempa: "storytelling, clear and steady, slightly dramatic",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear amazed reveal at a steady natural pace, punch on 'Cuma enam'",
    aturan: "curious, clear and steady, explaining",
    selesai: "clear and steady, a little warm",
    today: "light and relaxed, clear and steady",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { total: 240, small: 224, rebuilt: 6, rule: 75, siwa: 47 };

export const SOURCES = [
  { fact: "Prambanan awalnya 240 candi; candi Siwa tinggi 47 m; dibangun pertengahan abad ke-9 (prasasti Siwagrha 856); kompleks candi Hindu dekat Yogyakarta", source: "Wikipedia 'Prambanan' (diakses 27 Des 2026)" },
  { fact: "Candi runtuh akibat gempa besar abad ke-16", source: "Wikipedia 'Prambanan' (diakses 27 Des 2026)" },
  { fact: "Hanya 6 dari 224 candi perwara yang dibangun ulang penuh (Feb 2023); sebagian besar candi kecil tinggal pondasi", source: "Wikipedia 'Prambanan' (diakses 27 Des 2026)" },
  { fact: "Pemugaran memakai anastilosis; candi dibangun ulang hanya bila minimal 75% batu aslinya tersedia", source: "Wikipedia 'Prambanan' (diakses 27 Des 2026)" },
  { fact: "Candi Siwa selesai dipugar 1953, diresmikan Sukarno", source: "Wikipedia 'Prambanan' (diakses 27 Des 2026)" },
];

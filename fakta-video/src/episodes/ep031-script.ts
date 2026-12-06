// EPISODE 31 (test brief, owner style of CLAUDE.md 2b): kopi luwak, the world's priciest coffee. Scene library + story rules of 4 Dec 2026.
// Every fact: SOURCES and episodes/Ep031.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.5, say: "Hah? Tau gak sih, kopi termahal di dunia ternyata dari kotoran luwak??" },
  { id: "context", part: "context", pause: 0.4, say: "Namanya kopi luwak, dan terkenal sampai luar negeri lho!" },
  { id: "luwak", part: "context", pause: 0.6, say: "Luwak itu hewan mirip musang yang doyan buah kopi merah." },
  { id: "utuh", part: "story", pause: 0.4, say: "Bijinya nggak ikut hancur, ternyata keluar utuh lho!" },
  { id: "proses", part: "story", pause: 0.8, say: "Nah, bijinya dikumpulin, dicuci bersih, terus disangrai." },
  { id: "tebak", part: "twist", pause: 0.9, say: "Coba tebak, secangkir di Amerika berapa?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.6, say: "Sampai DELAPAN PULUH DOLAR, buat secangkir aja!" },
  { id: "today", part: "today", pause: 0.5, say: "Sekarang banyak luwak dikurung, padahal yang liar katanya lebih bagus." },
  { id: "wah", part: "today", pause: 0.6, say: "Wah, gila ya!" },
  { id: "question", part: "question", say: "Kamu berani nyoba nggak??" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep031: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["kopi termahal", "kotoran luwak"],
  context: ["kopi luwak"],
  luwak: ["mirip musang"],
  utuh: ["keluar utuh"],
  proses: ["dicuci bersih"],
  tebak: ["secangkir"],
  reveal: ["DELAPAN PULUH DOLAR"],
  today: ["dikurung", "yang liar"],
  question: ["nyoba"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "shocked and excited like a friend sharing amazing news, strong punch on 'Hah', then curious",
    context: "storytelling, clear and warm, a little proud",
    luwak: "friendly and clear, steady, like explaining to a friend",
    utuh: "surprised and amused, clear and steady",
    proses: "calm and steady, clear, one step after another",
    tebak: "calm and unhurried, a playful challenge to the viewer, speaking each word slowly and clearly",
    reveal: "the key line: a clear amazed reveal, punch on 'delapan puluh dolar'",
    today: "calm and a bit concerned, warm and clear, steady",
    wah: "amazed and warm, a short reaction, calm",
    question: "calm, warm and unhurried, a friendly invitation, speaking slowly",
  } as Record<SegmentId, string>,
};

export const NUM = { cupUsd: 80 };

export const SOURCES = [
  { fact: "Kopi luwak dibuat dari buah kopi yang dimakan luwak (musang luwak Asia, Paradoxurus hermaphroditus); biji dikumpulkan dari kotorannya, dibersihkan, lalu disangrai", source: "Wikipedia 'Kopi luwak' (dibaca 6 Des 2026); National Geographic 29 Apr 2016" },
  { fact: "Luwak memilih buah kopi terbaik (yang matang); enzim pencernaan mengubah protein biji dan mengurangi asam", source: "National Geographic 29 Apr 2016 'The Disturbing Secret Behind the World's Most Expensive Coffee'; Wikipedia 'Kopi luwak'" },
  { fact: "Secangkir kopi luwak bisa dijual sampai 80 dolar AS di Amerika Serikat", source: "National Geographic 29 Apr 2016 ('as much as $80 in the United States'); Wikipedia 'Kopi luwak' (kafe khusus 35-80 dolar per cangkir)" },
  { fact: "Banyak luwak kini dikurung di kandang kecil; hampir semua luwak berkandang ditangkap dari alam liar", source: "Mongabay 2016 / Carder et al., Animal Welfare 2016 (48 luwak di 16 perkebunan Bali); National Geographic 2016" },
  { fact: "Luwak liar memilih buah terbaik, yang dikurung diberi buah apa saja, jadi kualitas dianggap lebih rendah; kata ahli, kini tidak ada cara membedakan kopi liar dan kopi kandang. 'Katanya' di suara = pendapat ahli, bukan klaim pasti (satu peneliti menilai rasanya biasa saja)", source: "National Geographic 2016; Mongabay 2016 (D'Cruze)" },
  { fact: "Terkenal sampai luar negeri: dijual dan dikenal di AS dan London dengan harga puluhan sampai seratus dolar per cangkir", source: "Mongabay 2016 ($30-$100 per cangkir di AS)" },
];

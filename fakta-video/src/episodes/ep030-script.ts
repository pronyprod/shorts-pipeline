// EPISODE 30 (sejarah S7 remake, test brief): Samudra Raksa, kapal relief Borobudur berlayar sampai Ghana.
// Story rules of 4 Dec 2026. Every fact: SOURCES and episodes/Ep030.md. (Ep029 is the live Papua episode, so this takes 030.)

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.5, say: "Hah?? Tau gak sih, ada kapal Borobudur yang sampai Afrika?!" },
  { id: "context", part: "context", pause: 0.6, say: "Kapal ini terpahat di relief Borobudur, bukti leluhur kita berlayar jauh." },
  { id: "why", part: "story", pause: 0.4, say: "Tahun dua ribu tiga, orang membuatnya lagi untuk membuktikan itu." },
  { id: "model", part: "story", pause: 0.4, say: "Cuma bermodal ukiran batu, tanpa gambar rancangan." },
  { id: "sea", part: "story", pause: 0.4, say: "Kapal kayu sembilan belas meter menyeberangi Samudra Hindia." },
  { id: "months", part: "story", pause: 0.8, say: "Enam bulan lamanya di laut lepas." },
  { id: "tebak", part: "twist", pause: 0.9, say: "Tebak dulu: tiba di negara mana?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.6, say: "Ghana, di Afrika Barat!" },
  { id: "today", part: "today", pause: 0.6, say: "Sekarang kapalnya dipajang di museum dekat Borobudur." },
  { id: "question", part: "question", say: "Kamu berani naik kapal ini?" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep030: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["kapal Borobudur", "Afrika"],
  context: ["relief Borobudur"],
  why: ["dua ribu tiga"],
  model: ["ukiran batu"],
  sea: ["sembilan belas meter"],
  months: ["Enam bulan"],
  tebak: ["negara mana"],
  reveal: ["Ghana"],
  today: ["museum"],
  question: ["naik kapal"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "shocked and excited like a friend sharing amazing news, strong punch on 'Hah', then curious",
    context: "storytelling, clear and warm, a little proud on 'berlayar jauh'",
    why: "curious and steady, like telling a story",
    model: "impressed, steady and clear, a small beat before 'tanpa'",
    sea: "tense and serious, clear and steady, a little slower on 'Samudra Hindia'",
    months: "tense, steady and calm, slightly slower",
    tebak: "calm and unhurried, a playful challenge to the viewer, speaking each word slowly and clearly",
    reveal: "the key line: a clear happy reveal, punch on 'Ghana'",
    today: "relieved and proud, warm and clear",
    question: "calm, warm and unhurried, a friendly invitation, speaking slowly",
  } as Record<SegmentId, string>,
};

export const NUM = { months: 6, lengthM: 19 };

export const SOURCES = [
  { fact: "Kapal bercadik terpahat di relief Borobudur, abad ke-8 sampai ke-9 (tujuh kapal, lima bercadik)", source: "Wikipedia 'Borobudur ship' (dibaca 5 Des 2026)" },
  { fact: "Samudra Raksa dibuat 2003 sebagai tiruan kapal relief; Philip Beale terinspirasi relief Borobudur dan ingin membuktikan jalur dagang kuno Indonesia-Afrika ('Cinnamon route')", source: "Wikipedia 'Samudra Raksa'; Al Jazeera 6 Jul 2003" },
  { fact: "Tidak ada gambar rancangan dan tidak ada kapal serupa yang masih ada; contoh hanya ukiran relief (lima ukiran)", source: "Al Jazeera 6 Jul 2003 (Burningham: 'no blueprint'); Wikipedia 'Samudra Raksa' (five stone carvings)" },
  { fact: "Panjang kapal sekitar 19 meter, kayu (bungor, dek jati)", source: "Wikipedia 'Samudra Raksa' (overall length ~19 m)" },
  { fact: "Rute Jakarta - Seychelles - Madagaskar - Afrika Selatan - Ghana, Agustus 2003 sampai Februari 2004 (sekitar enam bulan); tiba di Tema, Accra, 23 Februari 2004", source: "Wikipedia 'Samudra Raksa'; Wikipedia 'Borobudur ship'" },
  { fact: "Tanggal berangkat berbeda antar sumber (15 atau 30 Agustus 2003), jadi hanya bulan yang ditulis", source: "Al Jazeera (rencana 15 Agu) vs Wikipedia (30 Agu)" },
  { fact: "Kapal dipajang di Museum Samudra Raksa, dekat Borobudur, dibuka 31 Agustus 2005", source: "Wikipedia 'Samudra Raksa'" },
];

// EPISODE 53 (Indonesia vs dunia, bank D4): Jabodetabek (31 juta, sensus 2020) punya lebih banyak penduduk dari seluruh Australia (28 juta),
// tapi luasnya cuma sedikit di atas Pulau Bali. Not timely; no series (newFormats off). Every fact: SOURCES and episodes/Ep053.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, Jabodetabek isinya lebih banyak orang dari seluruh Australia?!" },
  { id: "jabo", part: "context", pause: 0.5, say: "Jabodetabek itu Jakarta, ditambah Bogor, Depok, Tangerang, dan Bekasi." },
  { id: "aus", part: "story", pause: 0.5, say: "Australia itu negara sebesar benua, luasnya kira-kira empat kali Indonesia." },
  { id: "aupop", part: "story", pause: 0.5, say: "Penduduknya sekitar dua puluh delapan juta orang." },
  { id: "jabopop", part: "story", pause: 0.8, say: "Jabodetabek malah lebih dari tiga puluh juta orang." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, seluas apa Jabodetabek?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Cuma sedikit lebih luas dari Pulau Bali!" },
  { id: "seribu", part: "twist", pause: 0.6, say: "Australia lebih dari seribu kali lebih luas!" },
  { id: "today", part: "today", pause: 0.6, say: "Pantesan KRL dan jalanan tiap pagi penuh banget." },
  { id: "question", part: "question", pause: 0.4, say: "Kamu tinggal di Jabodetabek?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep053: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["lebih banyak orang", "seluruh Australia"],
  jabo: ["Bogor, Depok, Tangerang"],
  aus: ["empat kali Indonesia"],
  aupop: ["dua puluh delapan juta"],
  jabopop: ["tiga puluh juta"],
  tebak: ["seluas apa"],
  reveal: ["Pulau Bali"],
  today: ["penuh banget"],
  question: ["Jabodetabek"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "Jabodetabek (sekitar 6.822 km persegi) cuma sedikit lebih luas dari Pulau Bali (sekitar 5.583 km persegi), padahal penduduknya (31 juta, sensus 2020) lebih banyak dari seluruh Australia (28 juta) yang luasnya lebih dari seribu kali lipat (7,69 juta km persegi)",
    guessable: false,
    why: "orang tahu Jakarta padat, tapi tidak tahu seluas apa kawasannya: sepetak seukuran Bali menampung lebih banyak orang dari satu negara-benua",
    contrast: { line: "aus", known: "Australia negara sebesar benua, empat kali luas Indonesia", screen: "Australia: 4x Indonesia" },
  },
];
export const PAYOFF = {
  question: "Bagaimana Jabodetabek bisa memuat lebih banyak orang dari seluruh Australia?",
  asks: "hook",
  answers: ["aupop", "jabopop", "reveal", "seribu"],
};
export const SHAPE = "numbers";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'lebih banyak orang'",
    jabo: "clear and steady, informative, a little curious",
    aus: "clear and steady, setting up the comparison, slight emphasis on 'empat kali'",
    aupop: "clear and steady, matter of fact",
    jabopop: "building surprise, clear and steady, slight emphasis on 'malah'",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, punch on 'Pulau Bali'",
    seribu: "amazed, a clear exclamation at a steady natural pace",
    today: "light and relaxed, a smile in the voice, clear and steady",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { aus: 28, jabo: 31, jaboArea: 6822, bali: 5583 };

export const SOURCES = [
  { fact: "Jabodetabek (Jakarta metropolitan area): luas sekitar 6.822 km persegi; penduduk 31,24 juta menurut Sensus 2020 (estimasi BPS pertengahan 2024: 32,3 juta)", source: "Wikipedia 'Jakarta metropolitan area' (diakses 26 Des 2026), mengutip BPS" },
  { fact: "Australia: luas total 7.688.287 km persegi; penduduk sekitar 28,0 juta (estimasi Juni 2026, ABS)", source: "Wikipedia 'Australia' (diakses 26 Des 2026), mengutip ABS" },
  { fact: "Pulau Bali (provinsi): luas sekitar 5.583 km persegi (5.590 km persegi dengan Nusa Penida)", source: "Wikipedia 'Bali' (diakses 26 Des 2026)" },
  { fact: "Indonesia: luas total sekitar 1.905 ribu km persegi, jadi Australia sekitar 4,0 kali", source: "Wikipedia 'Indonesia'; hitungan sendiri 7.688.287 / 1.904.569" },
  { fact: "Hitungan sendiri: 7.688.287 / 6.822 = sekitar 1.127, jadi Australia lebih dari seribu kali lebih luas; 6.822 / 5.583 = 1,22, jadi sedikit lebih luas dari Bali", source: "dihitung" },
  { fact: "Jabodetabek = Jakarta + Bogor, Depok, Tangerang, Bekasi (nama singkatan)", source: "Wikipedia 'Jakarta metropolitan area'" },
];

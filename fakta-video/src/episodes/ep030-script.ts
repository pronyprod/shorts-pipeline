// EPISODE 30 (history, bank D12): Kebun Raya Bogor lebih tua dari kebun raya Singapura. Timely slot (30) but no timely topic found; no series (newFormats off).
// Every fact: SOURCES and episodes/Ep030.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.35, say: "Hah? Kebun Raya Bogor ternyata lebih tua dari kebun raya Singapura lho!" },
  { id: "kok", part: "hook", pause: 0.6, say: "Kok bisa?" },
  { id: "bogor", part: "context", pause: 0.5, say: "Kebun Raya Bogor didirikan tahun seribu delapan ratus tujuh belas, oleh ahli tumbuhan bernama Reinwardt." },
  { id: "size", part: "story", pause: 0.5, say: "Sekarang luasnya delapan puluh tujuh hektare, lebih dari seratus lapangan bola." },
  { id: "sing", part: "story", pause: 0.8, say: "Nah, kebun raya Singapura baru berdiri di tempatnya yang sekarang tahun seribu delapan ratus lima puluh sembilan." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, selisihnya berapa tahun?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.6, say: "Empat puluh dua tahun!" },
  { id: "tapi", part: "twist", pause: 0.5, say: "Tapi tunggu..." },
  { id: "twist", part: "today", pause: 0.7, say: "kebun percobaan pertama Singapura, tahun seribu delapan ratus dua puluh dua, pun masih lima tahun lebih muda!" },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah main ke Kebun Raya Bogor?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep030: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["Kebun Raya Bogor", "lebih tua"],
  kok: ["Kok bisa"],
  bogor: ["seribu delapan ratus tujuh belas", "Reinwardt"],
  size: ["delapan puluh tujuh hektare"],
  sing: ["seribu delapan ratus lima puluh sembilan"],
  tebak: ["berapa tahun"],
  reveal: ["Empat puluh dua tahun"],
  tapi: ["Tapi tunggu"],
  twist: ["seribu delapan ratus dua puluh dua", "lima tahun"],
  question: ["Kebun Raya Bogor"],
  tulis: ["Tulis di komentar"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "surprised like a friend sharing a fun fact, curious, punch on 'lebih tua'",
    bogor: "storytelling, clear and steady, small lift on the year",
    size: "clear and impressed, steady",
    sing: "clear and steady, a hint of 'but listen' at the year",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on 'Empat puluh dua'",
    kok: "curious, short and punchy, a little slower at the end",
    tapi: "a surprised beat, short, a slight rise",
    twist: "surprised and clear, punch on 'lima tahun'",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { bogorYear: 1817, singaporeYear: 1859, raffles: 1822, gap: 42, gapRaffles: 5, hectares: 87 };

export const SOURCES = [
  { fact: "Kebun Raya Bogor resmi didirikan 18 Mei 1817 oleh Caspar Reinwardt (ahli tumbuhan, direktur pertama)", source: "Wikipedia 'Bogor Botanical Gardens'; Antara 'Ini awal mula berdirinya Kebun Raya Bogor'; Republika 18 Mei 2017 (diakses 6 Des 2026)" },
  { fact: "Luas 87 hektare; 1 lapangan bola FIFA 105 x 68 m = 0,714 ha, jadi 87 / 0,714 = ~122 lapangan (> 100)", source: "Wikipedia 'Bogor Botanical Gardens'; Britannica 'Indonesia Botanical Gardens'; hitungan sendiri" },
  { fact: "Singapore Botanic Gardens didirikan di lokasi sekarang (Tanglin) tahun 1859 oleh Agri-Horticultural Society", source: "NParks 'Our History' (sbg.nparks.gov.sg); NLB Infopedia; Wikipedia 'Singapore Botanic Gardens'" },
  { fact: "1859 - 1817 = 42 tahun", source: "hitungan" },
  { fact: "Kebun percobaan pertama Singapura dibuat Raffles tahun 1822 (Government Hill / Fort Canning); 1822 - 1817 = 5 tahun", source: "NParks '1822: Raffles and his Vision of a Botanical and Experimental Garden'; NLB Infopedia" },
];

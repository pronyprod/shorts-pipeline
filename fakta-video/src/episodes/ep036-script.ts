// EPISODE 36 (geography, bank V20): Sulawesi seluas Kamboja, tapi garis pantainya lebih dari dua belas kali lipat. Not a timely slot; no series (newFormats off).
// Every fact: SOURCES and episodes/Ep036.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", part: "hook", pause: 0.3, say: "Hah?! Tau gak sih, Pulau Sulawesi seluas satu negara Kamboja?!" },
  { id: "huruf", part: "context", pause: 0.5, say: "Pulau berbentuk huruf K ini terbesar kesebelas di dunia." },
  { id: "luas", part: "story", pause: 0.5, say: "Luasnya seratus delapan puluh enam ribu kilometer persegi, sedikit lebih luas dari negara Kamboja." },
  { id: "tabrak", part: "story", pause: 0.8, say: "Pulaunya gabungan potongan kerak bumi yang bertabrakan, lalu muncul empat semenanjung." },
  { id: "tebak", part: "twist", pause: 0.8, say: "Coba tebak, garis pantai Sulawesi berapa kilometer?" },
  { id: "reveal", part: "twist", reveal: true, pause: 0.7, say: "Lebih dari lima ribu kilometer!" },
  { id: "kamboja", part: "twist", pause: 0.5, say: "Padahal pantai Kamboja cuma empat ratus empat puluh tiga kilometer." },
  { id: "sabang", part: "today", pause: 0.6, say: "Itu lebih jauh dari jarak Sabang sampai Merauke." },
  { id: "wah", part: "today", pause: 0.6, say: "Wow, gila banget!" },
  { id: "question", part: "question", pause: 0.4, say: "Kamu pernah ke Sulawesi?" },
  { id: "tulis", part: "question", pause: 0.3, say: "Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep036: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["Pulau Sulawesi", "satu negara Kamboja"],
  huruf: ["huruf K", "terbesar kesebelas"],
  luas: ["seratus delapan puluh enam ribu kilometer persegi"],
  tabrak: ["bertabrakan", "empat semenanjung"],
  tebak: ["garis pantai Sulawesi"],
  reveal: ["Lebih dari lima ribu kilometer"],
  kamboja: ["empat ratus empat puluh tiga kilometer"],
  sabang: ["Sabang sampai Merauke"],
  wah: ["gila banget"],
  question: ["ke Sulawesi"],
  tulis: ["Tulis di komentar"],
};

export const WOW = [
  {
    line: "reveal",
    fact: "garis pantai Sulawesi lebih dari 5.000 km (Britannica ~5.478 km, WorldAtlas ~6.000 km), lebih dari 12 kali garis pantai Kamboja (443 km), padahal luas keduanya hampir sama",
    guessable: false,
    why: "orang mengira pulau seluas satu negara punya pantai sepanjang negara itu; bentuk huruf K dengan empat semenanjung membuat pantainya jauh lebih panjang, dan angkanya tidak bisa dihitung dari yang sudah disebut",
    contrast: { line: "luas", known: "sedikit lebih luas dari negara Kamboja", screen: "Sama luas" },
  },
];
export const PAYOFF = {
  question: "Seberapa besar Sulawesi dibanding satu negara?",
  asks: "hook",
  answers: ["huruf", "luas", "reveal", "kamboja"],
};
export const SHAPE = "place";

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "a short, sharp, surprised 'Hah?!', then straight on like a friend sharing a fun fact, punch on 'Kamboja'",
    huruf: "clear and steady, relaxed, a little proud",
    luas: "clear and steady, small lift on the number",
    tabrak: "storytelling, curious, clear and steady",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal at a steady natural pace, punch on 'lima ribu'",
    kamboja: "a hint of 'but look', clear lift on 'Padahal', impressed",
    sabang: "impressed, clear, steady",
    wah: "amazed and amused, short",
    tulis: "warm, friendly, a smile in the voice",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { sulawesiKm2: 186064, cambodiaKm2: 181035, coastKm: 5478, cambodiaCoastKm: 443, sabangMeraukeKm: 5247 };

export const SOURCES = [
  { fact: "Luas Sulawesi 186.064 km² (termasuk pulau kecil di sekitarnya); pulau terbesar ke-11 di dunia; empat semenanjung (Minahasa, Timur, Selatan, Tenggara)", source: "Wikipedia 'Sulawesi' (diakses 10 Des 2026)" },
  { fact: "Pulau komposit di zona tabrakan Asia-Australia, terbentuk dari potongan kerak (terrane) lempeng Asia dan Australia serta busur pulau Pasifik", source: "Wikipedia 'Sulawesi' (diakses 10 Des 2026)" },
  { fact: "Luas Kamboja 181.035 km²; garis pantai 443 km (Teluk Thailand)", source: "Wikipedia 'Cambodia' (diakses 10 Des 2026; angka CIA World Factbook)" },
  { fact: "Garis pantai Sulawesi: Britannica 3.404 mil (~5.478 km); WorldAtlas ~6.000 km. Pengukuran berbeda (paradoks garis pantai), jadi diucapkan 'lebih dari lima ribu kilometer'", source: "Britannica 'Sulawesi' via hasil pencarian 10 Des 2026; WorldAtlas 'Sulawesi'" },
  { fact: "5.478 / 443 = 12,4 (dengan 6.000: 13,5), jadi 'lebih dari dua belas kali'", source: "hitungan" },
  { fact: "Jarak garis lurus Sabang (5,89 LU 95,32 BT) ke Merauke (8,47 LS 140,40 BT) = 5.247 km (rumus haversine); sumber lain 5.200-5.300 km", source: "hitungan; goodnewsfromindonesia.id; rome2rio" },
];

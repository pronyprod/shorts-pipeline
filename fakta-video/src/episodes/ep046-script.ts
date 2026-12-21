// EPISODE 46 (vs dunia, bank D5): Borobudur berdiri 1.200 tahun tanpa semen, 3 abad sebelum Angkor Wat.
// Records rebuilt on 21 Dec 2026 from the released video (run 50709387815's commit was lost in a rebase conflict; the picture source is not kept).
export const SEGMENTS = [
  { id: "hook", part: "hook", say: "Hah?! Tau gak sih, kok bisa Borobudur berdiri seribu dua ratus tahun?" },
  { id: "candi", part: "context", say: "Ini candi Buddha terbesar di dunia, di dekat Yogyakarta." },
  { id: "biasa", part: "context", say: "Bangunan batu biasanya ditempel semen biar nggak goyang." },
  { id: "isi", part: "story", say: "Tapi Borobudur ditumpuk dari sekitar lima puluh lima ribu meter kubik batu." },
  { id: "tebak", part: "twist", say: "Coba tebak, apa yang nempelin batunya?" },
  { id: "reveal", part: "twist", reveal: true, say: "Nggak ada, batunya cuma saling mengunci pake tonjolan dan lekukan!" },
  { id: "angkor", part: "twist", say: "Itu sekitar tiga abad sebelum Angkor Wat di Kamboja dibangun." },
  { id: "today", part: "today", say: "Karya nenek moyang kita, masih berdiri sampai sekarang." },
  { id: "question", part: "question", say: "Kamu udah pernah ke Borobudur?" },
  { id: "tulis", part: "question", say: "Tulis di komentar!" },
] as const;
export const WOW = [
  { line: "reveal", fact: "Borobudur's 55.000 cubic metres of stone stand without mortar: the blocks interlock with knobs and indentations", guessable: false, why: "rebuilt record" },
];

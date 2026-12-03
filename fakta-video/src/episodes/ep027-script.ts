// EPISODE 27 (Kenapa, bank K3): kenapa pipa wastafel melengkung kayak leher angsa.
// Not a timely slot (27), series not enabled (newFormats false). Every fact: SOURCES and episodes/Ep027.md.

import { CHANNEL_VOICE } from "../voice.ts";

export const SEGMENTS = [
  { id: "hook", say: "Kenapa pipa di bawah wastafel melengkung kayak leher angsa?" },
  { id: "why", say: "Di lengkungan itu, air selalu tertinggal dan jadi sumbat. Sumbat air ini menahan bau selokan supaya nggak naik ke rumah. Kalau pipanya lurus, sumbat itu nggak akan ada." },
  { id: "twist", say: "Tapi tunggu... kalau rumah lama ditinggal, sumbat air itu menguap habis, dan bau selokan langsung masuk!" },
  { id: "fix", say: "Obatnya gampang: nyalakan keran sebentar, dan sumbat air terisi lagi. Bau pun hilang." },
  { id: "tebak", say: "Tebak dulu di komentar: berapa sentimeter tebal sumbat air itu?" },
  { id: "reveal", say: "Minimal sekitar lima sentimeter!" },
  { id: "question", say: "Wastafel di rumahmu ada di mana? Tulis di komentar!" },
] as const;
export type SegmentId = (typeof SEGMENTS)[number]["id"];
export const VERSIONS: Record<string, readonly { id: SegmentId; say: string }[]> = { ep027: SEGMENTS };

export const KEYS: Partial<Record<SegmentId, string[]>> = {
  hook: ["leher angsa"],
  why: ["sumbat", "bau selokan"],
  twist: ["menguap habis", "bau selokan"],
  fix: ["nyalakan keran"],
  tebak: ["berapa sentimeter"],
  reveal: ["lima sentimeter"],
  question: ["di mana"],
};

export const VOICE = {
  ...CHANNEL_VOICE,
  styles: {
    hook: "curious and intriguing, light punch on 'leher angsa'",
    why: "explaining, friendly and clear, small lift on 'sumbat'",
    twist: "a small pause after 'Tapi tunggu', then surprised, punch on 'bau selokan langsung masuk'",
    fix: "relaxed and reassuring, a simple tip",
    tebak: "playful challenge to the viewer, slowing slightly at the end",
    reveal: "the key line: a clear happy reveal, punch on 'lima sentimeter'",
    question: "warm, friendly and direct, inviting the viewer to answer",
  } as Record<SegmentId, string>,
};

export const NUM = { sealCm: 5 };

export const SOURCES = [
  { fact: "Perangkap (trap) menahan air yang membentuk segel udara dan mencegah gas dari pipa pembuangan masuk ke bangunan", source: "Wikipedia 'Trap (plumbing)'; ICC 'An overview of plumbing trap requirements under the International Plumbing Code'" },
  { fact: "Segel air minimal 2 inci (≈5,08 cm), maksimal 4 inci", source: "International Plumbing Code (ICC overview); 24 CFR 3280.605; Minn. R. 4715.0950" },
  { fact: "Segel air bisa hilang karena penguapan (rumah/kamar jarang dipakai); kode menyebut penguapan sebagai risiko", source: "Illinois Plumbing Code 890.410; Chicago Plumbing Code (deep-seal trap / trap primer)" },
];

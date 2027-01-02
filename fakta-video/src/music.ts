// Music for the fakta channel: the track list, the rotation rule and the mix levels.
// Tracks: YouTube Audio Library downloads (owner, 30 Oct 2026) in public/music; the loudness-normalised
// copies used in the videos are made by scripts/prepare-music.mjs (public/music/norm/<id>.m4a).
// peta-pulse.wav (our old generated loop) is retired and not in this list.

export type Track = {
  id: string;
  title: string;
  artist: string;
  source: string; // original file in public/music
  seconds: number;
  maxEpisodeSec?: number; // only for episodes shorter than this
  needsApproval?: boolean; // skipped until the owner approves it (add the id to APPROVED)
};

export const MUSIC_LUFS = -16; // every normalised copy
export const VOICE_LUFS = -16; // the voice track is brought to this level in the mix
export const DUCK_DB = 19; // music sits this far below the voice while someone is talking (rule: 18-20 dB)
export const OPEN_DB = 9; // ... and this far below in gaps longer than ~0.6 s

export const TRACKS: Track[] = [
  { id: "brain-trust", title: "Brain Trust", artist: "Wayne Jones", source: "Brain Trust - Wayne Jones.mp3", seconds: 105.5 },
  { id: "cooper-ave", title: "Cooper Ave", artist: "The Westerlies", source: "Cooper Ave - The Westerlies.mp3", seconds: 95.6 },
  { id: "dog-park", title: "Dog Park", artist: "Silent Partner", source: "Dog Park - Silent Partner.mp3", seconds: 92.8 },
  { id: "dog-and-pony-show", title: "Dog and Pony Show", artist: "Silent Partner", source: "Dog and Pony Show - Silent Partner.mp3", seconds: 93.2 },
  { id: "good-starts", title: "Good Starts", artist: "Jingle Punks", source: "Good Starts - Jingle Punks.mp3", seconds: 69.9, maxEpisodeSec: 58 }, // music ends ~60 s
  { id: "mr-sunny-face", title: "Mr. Sunny Face", artist: "Wayne Jones", source: "Mr. Sunny Face - Wayne Jones.mp3", seconds: 104.4 },
  { id: "sad-eyed-waltz", title: "Sad Eyed Waltz", artist: "Telecasted", source: "Sad Eyed Waltz - Telecasted.mp3", seconds: 128.8, needsApproval: true },
  { id: "sneaky-business", title: "Sneaky Business", artist: "Biz Baz Studio", source: "Sneaky Business - Biz Baz Studio.mp3", seconds: 97.7 },
  { id: "the-curious-kitten", title: "The Curious Kitten", artist: "Aaron Kenny", source: "The Curious Kitten - Aaron Kenny.mp3", seconds: 99.4 }, // very quiet original (-30.6 LUFS)
];

export const APPROVED: string[] = []; // e.g. ["sad-eyed-waltz"] once the owner OKs it

const eligible = (seconds: number) =>
  TRACKS.filter((t) => (!t.needsApproval || APPROVED.includes(t.id)) && (t.maxEpisodeSec === undefined || seconds < t.maxEpisodeSec) && t.seconds >= seconds + 1);

// Which episode used which track. Add a line when an episode is published (also in CREDITS.md).
export const USED: Record<number, string> = {
  1: "brain-trust", // Ep001 (V3, Gemini voice)
  2: "cooper-ave", // Ep002 coastline (64.1 s)
  3: "dog-park", // Ep003 Krakatau (54.8 s): first never-used track in list order
  4: "dog-and-pony-show", // Ep004 Run/Manhattan (64.8 s)
  5: "good-starts", // Ep005 Kenapa bahasa Jawa (56.2 s, under the 58 s limit)
  6: "mr-sunny-face", // Ep006 Wallace Line (65.6 s)
  7: "sneaky-business", // Ep007 Borobudur (78.4 s)
  8: "the-curious-kitten", // Ep008 hari tanpa bayangan (72.4 s)
  9: "brain-trust", // Ep009 Komodo 5 pulau (60.0 s): least recently used (Ep001)
  10: "cooper-ave", // Ep010 Leonid (51.4 s): least recently used (Ep002)
  11: "dog-park", // Ep011 Kalimantan tiga negara (47.4 s): least recently used (Ep003)
  12: "dog-and-pony-show", // Ep012 cenderawasih tanpa kaki (47.4 s): least recently used (Ep004)
  13: "good-starts", // Ep013 Selat Malaka (52.3 s, under the 58 s limit): least recently used (Ep005)
  14: "mr-sunny-face", // Ep014 bahasa daerah (48.0 s): least recently used (Ep006)
  15: "sneaky-business", // Ep015 supermoon (40.4 s): least recently used (Ep007)
  16: "the-curious-kitten", // Ep016 kopi java (42.4 s): least recently used (Ep008)
  17: "brain-trust", // Ep017 rafflesia (43.8 s): least recently used (Ep009)
  18: "cooper-ave", // Ep018 bendera Monako (41.6 s): least recently used (Ep010)
  19: "dog-park", // Ep019 pulau Indonesia (44.8 s): least recently used (Ep011)
  20: "dog-and-pony-show", // Ep020 Geminid (42.7 s): least recently used (Ep012)
  21: "good-starts", // Ep021 Makassan trepang (46.7 s, under the 58 s limit): least recently used (Ep013)
  22: "mr-sunny-face", // Ep022 rice cooker (43.7 s): least recently used (Ep014)
  23: "sneaky-business", // Ep023 Monas gold: least recently used (Ep015)
  24: "the-curious-kitten", // Ep024 Sunda Kelapa (41.3 s): least recently used (Ep016)
  25: "brain-trust", // Ep025 titik balik Matahari (45.4 s): least recently used (Ep017)
  26: "cooper-ave", // Ep026 Danau Toba vs Singapura (40.6 s): least recently used (Ep018)
  27: "dog-park", // Ep027 pipa wastafel (40.3 s): least recently used
  28: "dog-and-pony-show", // Ep028 Jawa 7% luas 56% penduduk (46.3 s): least recently used (Ep020)
  29: "good-starts", // Ep029 Pulau Papua vs Turki (40.3 s, under the 58 s limit): least recently used (Ep021)
  30: "mr-sunny-face", // Ep030 Kebun Raya Bogor vs Singapura (42.2 s): least recently used (Ep022)
  31: "sneaky-business", // Ep031 bendera Polandia vs Indonesia (40 s): least recently used (Ep023)
  32: "the-curious-kitten", // Ep032 Danau Matano (40.5 s): least recently used (Ep024)
  33: "brain-trust", // Ep033 cap tangan Muna (56 s): least recently used (Ep025)
  35: "mr-sunny-face", // Ep035 Bendera Pusaka (52 s): least recently used (Ep030)
  36: "cooper-ave", // Ep036 Sulawesi vs Kamboja (45 s): least recently used (Ep026)
  37: "brain-trust", // Ep037 Roro Jonggrang vs Candi Sewu: least recently used (Ep033)
  38: "dog-park", // Ep038 Jalan Raya Pos Daendels: least recently used (Ep027)
  39: "dog-and-pony-show", // Ep039 Lawang Sewu: least recently used (Ep028)
  41: "good-starts", // Ep041 Sumatra vs Swedia (40 s): least recently used
  40: "the-curious-kitten", // Ep040 Carstensz Puncak Jaya: least recently used (Ep032)
  42: "sneaky-business", // Ep042 Pontianak kuntilanak (34 s): least recently used
  43: "mr-sunny-face", // Ep043 bendera Singapura (38 s): least recently used (Ep035)
  44: "cooper-ave", // Ep044 Raja Ampat karang (41 s): least recently used (Ep036)
  45: "brain-trust", // Ep045 Cina satu zona waktu: least recently used (Ep037)
  46: "dog-park", // Ep046 Borobudur tanpa semen (41 s): least recently used (Ep038)
  47: "dog-and-pony-show", // Ep047 Victoria cengkih (45 s): least recently used (Ep004)
  48: "the-curious-kitten", // Ep048 Pulau Miangas (51 s): least recently used (Ep040)
  49: "good-starts", // Ep049 bendera persegi (43 s): least recently used (Ep041)
  51: "sneaky-business", // Ep051 batu Malin Kundang (48 s): least recently used
  52: "mr-sunny-face", // Ep052 Selat Sunda vs Dover (44 s): least recently used
  53: "cooper-ave", // Ep053 Jabodetabek vs Australia (43 s): least recently used
  54: "brain-trust", // Ep054 Prambanan 240 candi (48 s): least recently used
  55: "dog-park", // Ep055 Hotel Yamato bendera (43 s): least recently used
  56: "dog-and-pony-show", // Ep056 kamar 308 Nyi Roro Kidul (51 s): least recently used
  57: "the-curious-kitten", // Ep057 bendera Greenland kembar klub dayung (43 s): least recently used
  58: "good-starts", // Ep058 Homo floresiensis (39 s): least recently used
  59: "dog-and-pony-show", // Ep059 Pulau Sebatik (41 s): not the same track as Ep060 the next day
  60: "sneaky-business", // Ep060 bendera Belanda dulu oranye (43 s): least recently used
};

// Rotation: an episode that already has a track keeps it. A new episode takes the eligible track that was
// used longest ago (never-used tracks first, in list order), so no track repeats until all have played.
export const pickTrack = (episode: number, seconds: number): Track => {
  const list = eligible(seconds);
  if (!list.length) throw new Error(`no music track is long enough for ${seconds.toFixed(1)} s`);
  const fixed = list.find((t) => t.id === USED[episode]);
  if (fixed) return fixed;
  const lastUse = (id: string) => Math.max(0, ...Object.entries(USED).filter(([e, t]) => t === id && +e < episode).map(([e]) => +e));
  return [...list].sort((x, y) => lastUse(x.id) - lastUse(y.id))[0];
};

export const musicFile = (t: Track) => `music/norm/${t.id}.m4a`;
export const creditLine = (t: Track) => `Music: "${t.title}" by ${t.artist} (YouTube Audio Library)`;

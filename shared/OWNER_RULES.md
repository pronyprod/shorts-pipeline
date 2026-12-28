# Owner rules: everything the owner ever rejected (checked on every video before release)

Owner, 7 Dec 2026: problems must never again be found by the owner first. The episode's Claude step checks EVERY line
that applies on the stills of the FINAL MP4 and the episode files, and writes `checks.ownerRules` (ci/CLOUD_RULES.md);
`ci/verify.mjs` refuses a release that lists a broken rule. Lines marked **[machine]** are also measured by a script.
A new owner complaint = a new line here the same day (with the date and the owner's words), plus a machine check where
one is possible. Never delete a line; a rule the owner lifts gets "(lifted DATE)".

## G: every channel
- G1. Nothing on screen that is factually wrong for the setting or the script (18 Nov 2026, cactuses on Mars).
- G2. Never a number on screen that contradicts the voice; only sourced values (18 Nov 2026).
- G3. Text: spelled right, nothing cut off, nothing important in the top 10% or bottom 20% (platform buttons).
- G4. Motion in the very first frame; no intro, no logo.
- G5. Loudness about -14 LUFS, true peak <= -1 dB, no silence over 1 s **[machine: verify.mjs]**.
- G6. Never other people's footage, art, characters, jokes or catchphrases; only our own pictures.
- G7. The video is not "generic or repetitive" (YouTube policy, P-1206-c): no detail copied from the last episodes
  (Country Flux: `node ci/sameness.mjs countryballs EpNNN`).
- G8. Voice policy (owner 8 Dec 2026, P-1208-c: "bodo amat, pake suara yang ada, asal masih bagus"): everything that
  needs a voice (daily, stock, compilations, tests) uses the best-fitting voice first (FaktaMantra: voice A, 3.1), and
  when its quota is short the next GOOD voice with quota (voice B, 3.8, idle while PomProds is paused) without asking.
  One voice per video. "Good" = passes the existing checks (whisper words, pace, ring-out, loudness). Never stop, wait
  or go silent while another good voice has quota; wait only when all are out. Every video's voice is logged
  (fakta-video/voice-models.json); the weekly review shows views per voice, information only
  **[machine: rules.mjs faktaVoiceModel / faktaFallbackAllowed / compilationVoice]**.
- G8b. Voice B suspended (owner 10 Dec 2026: voice B ad-libbed extra words before the line, Ep034 parked, 11 Dec had
  nothing): voice B is NOT an automatic fallback for any FaktaMantra video (daily, stock, compilation, emergency)
  until its ad-lib fix is proven on non-urgent work and the owner switches it back on; emergency episodes use voice A
  **[machine: repository variable FAKTA_VOICE_B "off"; rules.mjs faktaFallbackAllowed / faktaStockRound /
  faktaEmergencyRound]**.
- G9. Uploads go straight to YouTube (owner 21 Dec 2026), never twice: the channel is checked before every upload,
  Zapier only after 2 failed direct uploads **[machine: UPLOAD_PATH=api, ci/yt-queue.mjs, rules.mjs existingUpload]**.
- G10. A public video stuck at 0 views two days after publishing (owner 23 Dec 2026, Ep042 re-uploaded once): the next
  one is NOT re-uploaded; a session investigates the cause (processing, restrictions, duplicate or claim, title and
  first frame, Studio traffic sources) and reports it **[machine: doctor "zero views", rules.mjs ZERO_VIEWS_ACTION]**.

## F: FaktaMantra
- F1. No round icon badges at all (owner 6 Dec 2026: "simbol bulet ... gausah pake itu aja"; `<Icon>` draws nothing).
- F2. Never the same words as caption and on-screen label at the same time (owner 4-6 Dec 2026; kopi luwak "US$ 80"
  label + "80 DOLAR" caption).
- F3. The picture shows what the line talks about, in every scene (owner 6 Dec 2026, kopi luwak: "hal yg terjadi di
  videonya gk nyambung dgn apa yg lagi di omongin"): the animal, object or place the voice names is visible; a map pin
  sits on the right country/place **[machine: scene-check SHOWS]**.
- F4. Scene format: no flat, static background; 5-7 different looks, a new visual every 2-3 s, never the same look twice
  in a row (owner 6 Dec 2026, Bogor Ep030: "videonya jelek") **[machine: video-looks.mjs, 5+ looks, max 9 s same picture]**.
  By design at least every ~7 s a new view (owner 21 Dec 2026) **[machine: src/scenes/views.ts cuts every scene over 6.5 s;
  gate-check lists holds over 7 s to cloud Claude before it finishes]**.
  Old-format control episodes (P-1206-g) keep their look but still follow F1-F3 and F5-F8.
- F5. The same scene is not repeated again and again (planning chat, kopi luwak: the same village in 8 of 13 frames).
- F6. Spoken style = the owner's everyday Indonesian (fakta-video/CLAUDE.md 2b), not textbook; myths always as
  "legenda / konon".
- F7. Voice never rushed: no line faster than 3.0 words/s, never sped past 1.05x (owner 12 Nov and 4 Dec 2026)
  **[machine: story-check]**.
- F8. Years without dots (2004, never 2.004); countries keep their real shape (rotated on the sphere, never flat-shifted).
- F9. No "lho" in any voice line: the voice says it oddly. The one reaction is "Kok bisa ...?", and never "lho" plus
  "kok bisa" back to back (owner 7 Dec 2026, Bogor Ep030: "voicenya rada aneh, terutama pas ngomong 'lho' dan 'kok
  bisa', mending pilih 'kok bisa' aja") **[machine: ci/rules.mjs faktaVoiceProblems in verify]**.
- F10. The topic itself must grab an ordinary Indonesian viewer: the payoff has to matter to them (something they use,
  see, eat, fear or brag about) or be truly jaw-dropping. A dry "X is older/bigger than Y" ranking nobody cares about
  is not a topic (owner 7 Dec 2026, Bogor Ep030: "siapa yg peduli kalo kebun raya singapura lebih tua dari kebun raya
  bogor? ... videonya harus menarik!"). Test before scripting: would a friend say "serius?!" and send it on?

- F11. Let words ring out: the last word of a line (e.g. "lho") must never sound cut off; keep ~0.15-0.25 s of natural
  decay after every line's last word (owner via planning chat P-1208-a, 8 Dec 2026, Ep031) **[machine: voice-clean.mjs
  keeps the decay and pads a short ending that has already faded with silence; the join check fails a line that rings
  out under 0.12 s AND is still audible at its very end (a real cut); gemini-voice re-takes a line whose last word
  whisper misses]**.
- F12. Length serves the payoff: up to ~55-60 s when the story needs it; never cut the explanation to hit 30-45 s
  (P-1208-a, 8 Dec 2026) **[machine: verify allows 30-61 s]**.
- F13. WOW rule (most important): every video gives at least one fact the viewer could NOT guess alone or find in a
  5-second search; restating the obvious ("Indonesia merah di atas, Polandia putih di atas") is not content
  (P-1208-a, 8 Dec 2026, Ep031) **[machine: story-check --script needs WOW with guessable: false, from Ep033]**.
- F14. Pay off the hook: a hook that asks "kok bisa?" must be answered with the real story (why, when, by whom)
  (P-1208-a, 8 Dec 2026: Ep031 never said why the flags look alike) **[machine: PAYOFF lists the asking line and the
  answering lines, from Ep033]**.
- F15. Questions and numbers must surprise: a "tebak" only with a surprising answer, a calculation only with a
  surprising result; no filler questions or obvious maths (P-1208-a, 8 Dec 2026: Ep031 "bedanya berapa tahun?")
  **[machine: the reveal after a tebak must be a WOW line, from Ep033]**.
- F16. Format follows the topic (history = timeline/characters, comparison = split, place = map/paper), dynamic, never
  one template for everything, and still good (P-1208-a, 8 Dec 2026) **[machine: SHAPE + the matching scene, from
  Ep033]**.

- F17. WOW facts must be new to the channel: check them against every earlier FaktaMantra episode (titles, scripts,
  episode notes, bank rows). A winner's TOPIC may come back; its WOW fact may not, unless the new video adds a clearly
  new fact on top; the reveal's answer is never what an earlier episode was about (owner 8 Dec 2026: the Ep031 rewrite
  revealed Monaco, but the Monaco flag twin was Ep018, a winner: "returning viewers won't be surprised and it reads as
  repetitive") **[machine: story-check --script, ci/rules.mjs faktaWowRepeats, from Ep033]**.
- F18. Years are spoken in full ("tahun seribu sembilan ratus lima puluh dua", never "tahun lima puluh dua") unless the
  decade is obvious from the line (owner 8 Dec 2026) **[machine: faktaYearProblems in story-check --script, from Ep033]**.
- F19. A wow fact must FEEL rare: frame it with a contrast the viewer already knows, said and shown on screen BEFORE
  the reveal (owner 8 Dec 2026, Ep032 Danau Matano: "the fact is rare, but the video didn't make it feel rare; isn't
  every lake like that?"). E.g. Toba: surface ~900 m up, its bottom still ~400 m ABOVE sea level; Matano sits in the
  mountains too, yet its bottom is ~200 m BELOW sea level. **[machine: every WOW entry has contrast { line, known,
  screen }: the line comes before the wow line and says it (story-check --script, before any Gemini request), and the
  screen text is in the episode file (full story-check, scene-library episodes); from Ep034]**.
- F20. Make it SERU: energy on the key moments, always matching the words (owner 9 Dec 2026, Bogor redo Ep030 v2: "the
  picture matches the words, but kurang SERU"). On every wow fact and the reveal: faster visual changes (2+ new things
  while the line is said), a bigger reveal (scene change, Stamp, Counter, overlay move, wipe), a camera move and an SFX
  hit on the wow word, and reactions (a face/crew mood, a speech bubble, a "WAH!" stamp) where they fit. **[machine:
  story-check "energy": every WOW line and the reveal have 2+ visual beats, one big moment and an SFX hit
  (SFX_EXTRA exported, reveal ding counted); enforced from Ep035]**.

## Q: quality gate, every FaktaMantra video (owner 9 Dec 2026, after Ep033: a drawn-out "Hah", a computable tebak, crude blocky hands, plain backgrounds, "GAYA KHAS" floating in a corner)
Applies to daily, stock, compilation and test videos; the visual items (Q3-Q6) also to Country Flux where they fit.
A video that fails is never released. Full guide: fakta-video/STYLE_GUIDE.md.
- Q1. The opening reaction is short and snappy: one quick word ("Hah?!", 0.3-0.5 s) in the same line, straight into
  the hook; never drawn out. **[machine: story-check --script (one word, no stretched letters or "...", not alone on
  its line) and the full story-check (reaction word <= 0.6 s, hook within 0.3 s, from the captions)]**.
- Q2. A tebak's answer is never computable or guessable from what was already said or shown (giving both ages, then
  "berapa kali lebih tua?" is banned); the reveal is a real WOW fact (F11-F20 still apply). **[machine: story-check
  --script, before any Gemini request: the reveal's numbers vs ratios/differences/sums of the numbers said before, and
  comparison questions after 2+ numbers]**.
- Q3. Props look good and are instantly recognizable (a cave hand stencil = a real hand silhouette with soft sprayed
  edges, ochre on rock; never crude blocky shapes or spikes). [scored: "prop"]
- Q4. No plain or empty backgrounds: every frame has a rich, on-topic background (texture, depth, light,
  layers/parallax); a flat gradient alone fails. **[machine: ci/frame-gate.mjs in verify, a frame every 3 s: max 40%
  of the picture band without detail; every scene Shot gets the textured <Backdrop> floor]**. [scored: "background"]
- Q5. One clean layout grid: labels, stamps and captions on fixed rows (top y 140-600, lower y 1120-1320, captions
  1390-1467), centred or as a symmetric pair, safe margins, clear hierarchy; nothing in a random corner, nothing over
  the subject. **[machine: story-check "gate" layout check on every Pill/Stamp/Headline]**. [scored: "layout"]
- Q6. Every frame polished, consistent and eye-catching: strong colour and contrast, one clear focal point.
  **[machine: frame-gate contrast >= 28]**. [scored: "polish"]
- Q7. fakta-video/STYLE_GUIDE.md is the reference (layout grid, backgrounds, props, colour, good vs bad examples).
- Q8. Before release, score key frames (hook, every WOW fact, the tebak, the reveal, the ending, plus one every ~3 s)
  1-5 on prop, background, layout, polish, matches the words; any frame below 4 = rebuild that shot and re-check.
  Scores go into result.json `checks.gate` and the run summary. **[machine: verify.mjs refuses a missing or low gate]**.
- Q9. Machine checks where possible: flat/empty background, labels off the grid, text over the subject, low contrast,
  the same picture too long (video-looks, 9 s).
- Q10. Still failing after 2 rebuilds: not released; stock or the emergency episode covers the slot; the video is
  parked and the owner alerted once. Never release a failed video, never leave a day empty. **[machine: verify.mjs
  parks it (stop-retry) when the gate fails with rebuilds >= 2]**.
- Q11. The weekly review reports gate scores and rebuild counts (the GATE lines in PROJECT_LOG).

## C: Country Flux
- C1. Flags and emblems exactly right (colours, order, nothing mirrored); eyes never cover an emblem.
- C2. Captions big, readable, max 6 words, never over the child ball.
- C3. Reactions match the punchline; never the same reaction in two rounds in a row.
- C4. Never the same music track in two episodes in a row; the video loops cleanly into a near-black end.
- C5. Length 15-25 s **[machine: verify.mjs]**; cast line max 6 words, take max 8 (only while the cast test runs).
- C6. Since 3 Dec 2026 only classic Flag Family and Twins (WEEKLY_REVIEW section 0).

## K: weekly compilations (owner, 8 Dec 2026 ~20:30 and ~22:00, feedback on the private tests; ci/compilation.mjs)
- K1. Don't sell it as "ranked by views": a hype intro of max ~5 s ("Country Flux: this week's best!"), then straight
  into the first clip. A countdown to #1 is fine; no talk about views anywhere **[machine: compilationScriptProblems]**.
- K2. Retention over length: ~5-6 min, never padded to 8-10 min **[machine: compilationPlan, over 6.5 min = problem]**.
- K3. Extras between clips are optional; when used: 10-15 s, clear, VOICED, never boring, real moving visuals from the
  scene library (map zooms, flag reveals, timelines, numbers), a new visual every 2-3 s; never a still card on a
  blurred background **[machine: compilationExtraProblems]**.
- K4. Country Flux: whenever a flag is named, that flag is on screen at that moment, big and clear **[machine:
  flagNamesIn per line]**.
- K5. Background music never stops: intro, extras and outro keep music under the voice (ducked); no gap without music
  over 1 s **[machine: silencedetect on the finished video, musicGapProblems]**.
- K6. Extras pass the same WOW rules as episodes (F13/F17/F19: new to the channel, not guessable, a known contrast
  first). "Jawa pulau terpadat" and "Tugu Khatulistiwa di Pontianak" are not wow **[machine: wow.guessable, contrast
  before the wow and on screen, wow.keys checked against every episode of the channel]**.
- K7. FaktaMantra: never silent text segments. No spare Gemini quota = no Fakta compilation that week (or only clips
  with a short voiced intro/outro when quota allows) **[machine: compilationVoice "skip"]**. With G8: any good voice with
  quota counts (voice B when voice A is short); skip only when every good voice is out.
- K8. (owner verdict on v2, 8 Dec 2026 ~22:00) Title: never "this week"; a numbered series plus a hook from that week's
  best story: "Flag Family #N: <hook>" (e.g. "Flag Family #1: Countries That Secretly Look Related"), FaktaMantra
  "Kompilasi FaktaMantra #N: <hook>". N counts up with every published compilation (ci/compilation-series.json; private
  tests do not count) **[machine: compilationTitleProblems, compilationRecord]**.
- K9. (same verdict) Countdown transition: before each clip (#7, #6 ... #1) the screen blurs and a big number pops in
  (~1 s, whoosh/pop SFX, music continues, no voice), then the clip. Order: number card, clip, short extra, next card
  **[machine: the build fails without a 0.8-1.3 s card before every clip]**.

## L: original long-form, "Flag Family explained" (owner, 28 Dec 2026: "Ya, bangun 2 episode uji")
- L1. Uploaded PRIVATE first; the session sends the owner the links and waits for the owner's OK before anything goes
  public (no publish time set at upload) **[machine: ci/longform.mjs uploads with --privacy private only]**.
- L2. The daily episodes and FaktaMantra stock come first: no long-form build while an episode run is active, and it
  never uses Gemini quota (Kokoro voice, Country Flux).
- L3. Free tools only; the push window (no push 18:30-23:30 WIB) holds; stop at ~70% weekly Claude usage and say so.
- L4. Nothing from other channels (characters, jokes, catchphrases, music); every flag fact checked against a source,
  sources listed in the description **[machine: longformScriptProblems: every line names its flags, every part has
  sources]**.
- L5. Test of 2 episodes (Netherlands family, Nordic cross). Win = either reaches 50% average viewed and 1,000 views at
  7 days, or 10+ watch hours in its first 14 days. Stop = both under 25% average viewed after 7 days, or under 200 views
  each.

## P: PomProds (paused)
- P1. Growth and scale must be visible (29 Oct 2026); things in the right size order (30 Nov 2026, water cube vs pyramid).
- P2. No "You see" **[machine: verify.mjs]**; lines join without loops (26 Nov 2026, Ep020) **[machine: line-join check]**.

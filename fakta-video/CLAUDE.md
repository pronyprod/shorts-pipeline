> **TEMPLATE (unlocked for visuals by the owner, 3 Dec 2026):** when `ci-out/context.json` has `"scenes": true` (test runs,
> and live runs once the owner has approved the test episodes) the picture is built from the scene library
> (`src/scenes`, section "Scene library and story rules" below). The voice (Puck, 3.1), captions v2, SFX v2, music
> system, palette, font, layout rules and finalize settings stay as they are. Published episodes are never changed.
>
> **Quota rule:** voice A = `gemini-3.1-flash-tts` (API id `gemini-3.1-flash-tts-preview`), the main voice; episode files always declare it. Never call 3.8 yourself and never touch the what-if project. **3.8 fallback (P-1208-a, 8 Dec 2026):** `scripts/gemini-voice.mts` itself switches a whole episode to `gemini-3.8-flash-tts` (voice B) when 3.1 has under 4 requests left, for EVERY Fakta video (daily, stock, compilation, test; P-1208-c voice policy, owner 8 Dec 2026: never wait while another good voice has quota) while PomProds is paused; when both are short, the one with more left. Check at the start with `node ../ci/fakta-voice.mjs epNNN`: stop as `waiting-quota` only when it says so. Every video's voice (A or B) is listed in `voice-models.json` automatically; name the voice in the log entry ("voice B, 3.8 fallback"). At most **10 requests per day** (Pacific day; resets 15:00 WIB, 14:00 WIB in US summer time), at least **20 s between calls**. Each request is counted in `.tts-quota.json`.

# Fakta video channel: style guide and working rules

Indonesian "fakta unik" Shorts told with ORIGINAL animated maps and infographics.
Built from two studies in `C:\Users\<user>\claude video\`: `breakdowns.txt` (video 1, Andai Peta, 2.69M views on a 7K-sub
channel with original map animation) and `breakdowns2.txt` (Format B lessons: the winners re-voice other people's footage,
which we never do; we take their story arcs, dense VO and constant music instead).

This project is separate from `my-video` (countryballs) and `whatif-video`. Never edit those from here.

## Owner and working rules
- The owner is not a coder. Explain simply; run commands yourself.
- Free tools only. No paid APIs.
- Every fact is checked and has a source in the episode file. If a number can't be sourced or computed, cut it.
- After each render, report: length, loudness (LUFS + true peak) and every measured number with its source.

## Format (non-negotiable)
| item | rule |
|---|---|
| language | Indonesian, casual register ("nggak", "nyemplung", "ayo"), telegraphic: one fact per clause |
| frame | vertical 1080x1920, 30 fps |
| length | 30-45 s usually, **up to ~55-60 s when the story needs it** (P-1208-a B2, 8 Dec 2026: length serves the payoff; never cut the explanation or rush to hit 30-45 s), with the scene library ("scenes": true); else 40-60 s |
| visuals | ONLY our own: animated maps, infographics, icons, counters, flags. NEVER other people's footage, clips, photos of real people or re-uploaded animation |
| map base | NASA Blue Marble (public domain) and/or Natural Earth (public domain). Every source goes in `CREDITS.md` |
| hook | a number or a question on screen in the FIRST SECOND, no intro, no logo |
| arc | a story, not a list: question -> measure -> test -> result -> twist -> second test -> twist -> local payoff -> question to the viewer |
| twists | a new reveal or setback every 5-8 s ("Tapi tunggu...", "Bahkan...", "Satu lagi...") |
| variety | no two consecutive episodes in the same category (geography, history, animals, language, science, food, records, Kenapa). Topics and the episode log are in `claude video\FAKTA_BANK.md`. "Kenapa…?" = a surprising fact with a payoff, not a how-it-works lesson |
| tebak dulu (Ep004+) | a "Tebak dulu di komentar…" line right before the big number, with "?" on screen, then the reveal |
| identity question (Ep004+) | the ending question is about the viewer ("Kamu dari pulau mana?", "Bahasa daerahmu apa?") with example answers as pills |
| local comparison | always tie the scale to Indonesia (Sabang–Merauke, Jakarta–Surabaya, Jawa, WIB/WITA/WIT…) |
| ending | a question that is easy to answer in one word, + "Tulis di komentar". The question is on screen **2-3 s** in total (spoken line ~2.5 s + 0.3 s end hold); show the answer options as pills instead of reading them out |
| voice | Indonesian VO by **Gemini TTS** (no human recordings: owner's decision, 29 Oct). Model `gemini-3.1-flash-tts-preview` (voice A; 3.8 only as the automatic fallback, see the quota rule at the top). Clear and unhurried, punch on the key line (owner, 12 Nov 2026): about 2.3 words per second written, the voice never sped up past 1.05x, 0.3 s between lines. Put "Voiceover: AI" in the description; never remove the SynthID watermark |
| captions | Indonesian, synced with Whisper.cpp word timestamps, max 3 words / 22 characters per line, 70 px, top at y = 1390 (bottom ≈ 1467) |
| music | YouTube Audio Library tracks in `public/music`, **one per episode, rotated** (`pickTrack` in `src/music.ts`: least recently used first; record each episode in `USED` and in CREDITS.md). Never `peta-pulse.wav` (retired). "Sad Eyed Waltz" only once the owner approves it (`APPROVED`). "Good Starts" only for episodes under 58 s. Use the normalised copies (`npm run music`, −16 LUFS). Mix with `<Soundtrack>`: music **19 dB under the voice** while talking (rule 18-20 dB), 9 dB under in gaps over 0.6 s, 0.6 s fade-in, 1.2 s fade-out; never silent |
| loudness | final mix ~ -14 LUFS integrated, true peak <= -1.5 dBTP (`scripts/finalize.mjs`) |
| sources | every fact listed in the episode's `SOURCES` array and in `episodes/EpNNN.md` |
| file size | final MP4 **15-30 MB for ~70 s**: render a near-lossless master (CRF 14), then `finalize.mjs --target-mb=26` (x264 two-pass, preset slow). Check that SSIM vs the master is >= 0.98 (no visible loss) |
| voiceover script | every episode gets a line list with timing (line number, time in video, length, text, pronunciation notes for the TTS direction) in `VOICEOVER_SCRIPT.md` or the episode file |

## Visual vocabulary (learned from Andai Peta; our own design and colours)
Use the same *kinds* of elements, never their look:
- **Route lines**: self-drawing great-circle lines in turmeric `kunyit` (#FFB000) with an ink under-stroke and soft glow (`<Route>`).
  The comparison country's line is `toska`.
- **Pop-in pills / chips**: cream pills with ink text (`<Pill>`), spring pop-in; map labels follow the projection (`<MapLabel>`).
- **Stamps**: rotated outlined boxes that slam in (1.6x -> 1x) for twists ("TANPA TRIK", "TETAP KALAH") (`<Stamp>`).
- **Number counters**: big numbers ticking up with an Indonesian thousands dot: 5.240 KM (`<Counter>`, `fmt()`).
- **Flag rows**: flags appearing one by one (`<FlagRow>`, flag-icons SVGs in `public/flags`).
- **Continuous camera**: no hard cuts. Up to Ep027: ONE map shot per video (`camera(t)`). With "scenes": true: several scenes from the scene library with eased transitions and an always-moving camera (see "Scene library and story rules").
- **Infographics**: bars and squares that are TO SCALE (bar length ∝ km, square side ∝ √area).

### Design system (ours, do not copy Andai Peta's navy/yellow/red)
| token | hex | use |
|---|---|---|
| kunyit (turmeric) | #FFB000 | routes, key numbers, the spoken caption word |
| koral | #FF5D73 | Indonesia shape, stamps, warnings |
| toska | #3DDBD9 | the "other" country being compared |
| krim | #FFF4E0 | pill background |
| tinta (ink) | #1B1028 | text on pills, outlines, shadows |
| angkasa | #07060D | space around the globe |
- Font: **Plus Jakarta Sans** 800/600 (OFL; designed in Indonesia), uppercase for labels and captions.
- Captions: white uppercase, 70 px, 14 px ink outline, current word turmeric, no box, top at y = 1390 (V1 used 1470, which reached into the bottom 20%).
### Phone readability (from V2 of Ep001; these override older numbers)
- **Zoom:** the main country (and the shape laid over another country) fills **~85-90% of the frame width**. For Indonesia (5.366 km) that is a camera `widthKm` of ~6.200-6.300. Zoom out only *during* a drag (the "hop"), never for a held shot.
- **Text size:** every pill, label, bar label and caption is **>= 54 px font size** (capital letters ≈ 40 px tall at 1080 width). Headlines 90-116 px, counters 160 px. Shorten the text rather than shrinking it: one fact per pill, about 20 characters max at 54 px.
- **Bottom 20% is empty:** nothing below **y = 1536**, because the YouTube/TikTok UI covers it. Map labels use `<MapLabel clamp maxY={1516}>`, which keeps the whole pill inside the frame (28 px margin) and above that line.
- **Layout:**
  - headline/counters/bars: y 110-560
  - map: centred at y = 900
  - stamps/pills: y ≈ 1150-1300
  - captions: y 1390-1467
- **Labels on the same map at the same time:** put them on opposite sides of their pin (one above with `dy ≈ -80`, one below with `dy ≈ +85`) so they never overlap. Remove a label as soon as its beat is over.
- **Animated rows** (flags etc.) must finish popping in at least 0.5 s before the scene ends. With 12 flags, use a step of about 0.07 s.
- **Check before rendering:** render a contact sheet of ~12 frames with a line drawn at y = 1536, and look for overlaps and clipped text.
- Map grade: Blue Marble slightly darkened and cooled (`grade()` in `MapView.tsx`) so overlays pop.

## Scene library and story rules (owner, 3 Dec 2026: "keep the identity, make it more varied and richer")
The identity stays: surprising Indonesia facts, maps, the casual Indonesian voice (Puck), captions v2, SFX v2, the
palette and font. What changes when `ci-out/context.json` has `"scenes": true`: the picture is built from SCENES of
`src/scenes` instead of one static background, the episode is 30-45 s, and the story rules below apply. Without it,
make the episode the old way (40-60 s, the Ep026 style) and pick a topic that suits a map/infographic episode.

**Scenes** (`import { ... } from "../scenes"`; example with every scene: `src/episodes/SceneShowcase.tsx`):
| scene | look | use it for |
|---|---|---|
| `<MapZoomScene target endKm highlight pins>` | map | where it is: from space down to the place (Blue Marble), glowing country, pins with labels |
| `<SplitScene left right overlayAt vertical>` | split | Indonesia vs another country/object: two sides, shapes TO SCALE (`shape: "IDN"`, ISO3, `"USA48"`) or `bar`, counters; `overlayAt` slides the right shape onto the left at the same scale |
| `<TimelineScene events>` | timeline | history: the camera travels along the years, a big year counter ticks between events (negative year = SM) |
| `<PaperScene kind light erupt ships>` | paper:<kind> | 2.5D paper cut-out places (PomProds style-D paper look): `sea` (pinisi ships), `harbour`, `temple` (stupa terraces), `candi` (spires), `volcano` (`erupt` = time), `city`, `village`; `light={["day","dusk"]}` changes the light over the shot (dawn/day/dusk/night) |
| `<FaceScene shape moods says>` | face | a map shape with a face reacting (happy, shocked, smug, sad, neutral) and a speech bubble |
| `<NumbersScene bars grid>` | numbers | animated numbers and diagrams: bars to scale, or a dot grid ("1 dari 10") |
| `<BeforeAfterScene at before after>` | beforeAfter | then vs now: a glowing wipe from one picture to the other (before/after = scene constants with `from={0} to={99} first`) |
Rules (checked by `node scripts/scene-check.mjs EpNNN`, which the workflow runs; a failure stops the delivery):
- **5-7 different looks per episode (owner 4 Dec 2026; was 4-6), never the same look twice in a row** (two PaperScenes of different kinds are different looks). Write the scenes in the file in time order. New storytelling pieces (relief, route, calendar, storm + sailors): see "Story, voice, on-screen text and visuals".
- **No hard static cuts:** consecutive scenes share their boundary (`to` of one = `from` of the next); the library adds an eased 0.5 s transition. Vary `enter` (zoom, slide, rise, wipe, iris, fade) and `move` (push, pull, panL, panR, rise, drift). The first scene has `first`.
- **Always moving:** every scene has a moving camera plus parallax layers; objects move (ships, smoke, cars, waves, counters). Use light changes where they fit the story (dusk for an ending, an eruption turning the sky red).
- Text (Headline, Pill, Stamp, MapLabel) stays OUTSIDE the scenes, on the fixed layout (headline y 110-560, pills/stamps 1150-1300, nothing below 1536), so it is readable while the picture moves. One scene per beat, cut on the beat's first word (`at(segment, word)`).
- New scene types or paper kinds may be added to `src/scenes` (keep the paper look, the palette and the API style), never by copying anyone's footage or art.

**Story shape** (owner 4 Dec 2026: see "Story, voice, on-screen text and visuals" below, which replaces the 3 Dec shape):
hook -> context (what it is, why it matters) -> story with stakes -> twist -> today -> question, for every topic.
History, myths, ghost stories and cases tell the conflict / mystery in the story part; fact topics put the measure
there. Still one "Tebak dulu" before the big reveal when there is a number or an answer to guess.
- Length 30-45 s (about 60-85 spoken words), up to ~55-60 s (about 120 words) when the story needs it to pay off (P-1208-a B2); Gemini reads ~105-115 wpm; never speed past 1.05x.

**New categories (owner, 3 Dec 2026), mixed into the rotation:** horor, mitos (myths and folk tales), sejarah, kasus.
- Myths, legends and ghost stories are ALWAYS framed as "legenda / konon / menurut cerita rakyat", never as fact (in the voice and on screen).
- Scary is fine; no gore, blood or graphic violence, in words or pictures.
- Kasus: only old, well-documented or court-decided cases, sourced; no names of victims in recent cases, no speculation about guilt, nothing about fresh tragedies.
- The TTS safety rule still applies (no numbers of people who died in the voice; such facts go on screen as text, or are left out).

## Format mix 75/25 (planning prompt P-1206-g, owner 6 Dec 2026)
With FAKTA_SCENES=mix, 3 of every 4 live episodes use the scene library and 1 uses the OLD format as the control
(ci/fakta-format.mjs: episode number % 8 = 0 or 5 is old; context.json has no "scenes" then). Old-format episodes keep
every fix the owner asked for: the owner's spoken style (2b), never the same words as caption and label at once (3:
hide the caption page or show a different word), no round icon badges, a picture that shows what is said (4b in
spirit: the map/infographic must be about the line). Only the visual format differs. Give both formats a similar
topic mix: the old-format episode also gets proven-winner-type topics (geography, Indonesia vs dunia, Kenapa/flag).
After 3 weeks the weekly review compares them (ci/WEEKLY_REVIEW.md 2e).

## WOW, payoff and format (owner via the planning chat P-1208-a, 8 Dec 2026, after Ep031 Poland vs Indonesia)
Ep031 told the viewer what they already knew ("merah di atas, putih di bawah"), asked "Kok bisa mirip?" and never
answered it, and its "tebak" was 1945 - 1919. Never again. These come FIRST, before the story rules below:
1. **WOW rule (most important).** Every video gives at least one fact that makes the viewer say "wow, I didn't know
   that": something they could NOT work out by thinking or a 5-second search. Restating the obvious is not content.
   Before writing lines, name the wow fact(s) and ask: "Could a viewer guess this alone?" If yes, dig deeper or pick
   another angle. The script file exports `WOW = [{ line, fact, guessable: false, why }]` (`line` = the SEGMENTS id
   that says it; `why` = why a viewer could not guess it or find it in 5 seconds).
2. **Pay off the hook.** If the hook asks ("Kok bisa?", "Kenapa?", any "?"), the video actually answers WHY with the
   real story (who chose what, when, why; what happened next). Export `PAYOFF = { question, asks, answers: [ids] }`:
   the hook line that asks and the line(s) that answer it (context/story/twist).
3. **Questions and numbers must surprise.** A "tebak" only when the answer surprises (its reveal line is a WOW line);
   a calculation only when the result surprises. No filler questions, no obvious maths.
4. **Length serves the payoff:** up to ~55-60 s when the story needs it (see Format).
5. **Format follows the topic.** Pick scenes and pacing that fit the story; never one template for everything. Export
   `SHAPE`: `history` (timeline / calendar / before-after, characters), `comparison` (split), `place` (map zoom /
   paper / route), `journey` (route), `legend` (paper / relief / face), `numbers` (numbers / split). The episode
   must use a scene of its shape, plus the 5-7 looks rule.
6. **WOW facts are new to the channel** (owner 8 Dec 2026, F17): before writing, read the earlier episodes on the
   same theme (`episodes/EpNNN.md`, `uploads/EpNNN.txt`, FAKTA_BANK rows). A winner's topic may come back, its WOW
   fact only with a clearly new fact on top, and the reveal's answer is never what an earlier episode was about (the
   Monaco flag twin was Ep018). The check compares the WOW facts and the reveal with every earlier episode.
7. **Years in full** (F18): "tahun seribu sembilan ratus lima puluh dua", never "tahun lima puluh dua", unless a full
   year earlier in the same line makes the decade obvious.
8. **Let words ring out** (voice): the last word of every line keeps 0.15-0.25 s of natural decay before the pause
   (scripts/voice-clean.mjs does it, and pads an ending that has already faded with silence; the join check fails a line
   that is still audible where it stops, and gemini-voice re-takes a line
   whose last word whisper does not hear). Don't end a line on a word the voice tends to swallow.
9. **Make the wow FEEL rare: contrast first** (owner 8 Dec 2026, F19, after Ep032 Danau Matano: a rare fact told
   flat makes the viewer think "isn't every lake like that?"). Before each wow fact, say AND show (pill, label, bars,
   split) what the viewer already knows as normal; then the reveal breaks it. Example: "Danau Toba aja dasarnya masih
   empat ratus meter di ATAS laut" (pill "TOBA: +400 m") -> "Danau Matano juga di gunung, tapi dasarnya dua ratus meter
   di BAWAH laut!" Each WOW entry gets `contrast: { line, known, screen }`: `line` = the SEGMENTS id that says the
   familiar thing (before the wow line), `known` = what the viewer already knows, `screen` = the exact on-screen text
   that shows it (it must appear in EpNNN.tsx). From Ep034.
10. **Make it SERU on the key moments** (owner 9 Dec 2026, F20, after the Bogor redo Ep030 v2: the picture matched the
   words but was "kurang SERU"). On every WOW line and the reveal: 2+ quick visual changes while the line is said, one
   BIG moment (scene change, `<Stamp>`, `<Counter>`, `overlayAt`, wipe, a reaction: FaceScene mood, crew mood, speech
   bubble), a camera push on the wow word, and an SFX hit (impact/whoosh/hit/boing) on the wow word in `SFX_EXTRA`.
   Always about what is being said: energy never means unrelated effects. Export `SFX_EXTRA` (the list you give
   `<SfxLayer2 extra>`). Applies from Ep034; the full story-check ("energy") enforces it from Ep035.
Checked from Ep033 on by `scripts/story-check.mjs EpNNN --script` (before any Gemini request: WOW, PAYOFF, tebak, new to
the channel, years in full; the contrast from Ep034) and
the full story-check (SHAPE; the contrast text on screen). Example: the Ep031 rewrite in `episodes/Ep031-rewrite-dryrun.md`.

## QUALITY GATE (owner 9 Dec 2026, permanent; shared/OWNER_RULES.md Q1-Q11; read STYLE_GUIDE.md before every video)
Every FaktaMantra video (daily, stock, compilation, test) passes this before release; a failing video is never released.
1. Opening: ONE quick reaction word in the hook line ("Hah?! Tau gak sih, ..."), 0.3-0.5 s, straight into the hook.
2. Tebak: the answer is never computable or guessable from what was said or shown (no ratio/difference of numbers
   already given); the reveal is a real, verified WOW fact. Items 1-2 are checked by `story-check --script` before
   any Gemini request (from Ep033).
3. Props instantly recognizable and well drawn (a hand stencil = a real hand silhouette, sprayed edges, ochre on rock).
4. No plain/empty backgrounds: rich, on-topic, textured, with depth and light. Every Shot with `bg` gets `<Backdrop>`
   (the floor); draw the topic's own world on top.
5. One layout grid (STYLE_GUIDE.md section 3): text on the top rows (y 140-600) or the lower row (1120-1320), centred
   or as a mirrored pair; the picture band 600-1120 belongs to the subject. Checked by story-check "gate".
6. Every frame polished, high contrast, one focal point.
7. After the final render: key frames (hook, every WOW, tebak, reveal, ending, one every ~3 s), scored 1-5 on prop,
   background, layout, polish, words; any < 4 = rebuild the shot; write `checks.gate` (CLOUD_RULES.md). Max 2
   rebuilds, then stop: verify parks it, the slot is covered by stock/emergency.

## Story, voice, on-screen text and visuals (owner, 4 Dec 2026, after test Ep029 was NOT approved)
These apply to EVERY Fakta script (the checks run automatically on scene-library episodes: `node scripts/story-check.mjs EpNNN`,
which the workflow runs; a failure stops the delivery).

**1. Story: explain before details.** Each line in `SEGMENTS` gets a `part`, in this order (all six present):
- `hook` (first 1.5 s): a curiosity-gap line said like a shocked friend, with a strong matching picture from frame 1.
  E.g. "Hah?? Tau gak sih, ada kapal dari zaman Borobudur yang bisa sampai Afrika?!"
- `context`: WHAT it is and WHY it matters (e.g. the ship carved on Borobudur's reliefs, 8th-9th century: proof our
  ancestors sailed far). No fact appears before the viewer knows what it is about.
- `story`: the story WITH STAKES (why people in 2003 rebuilt it, how dangerous the voyage was). For fact topics: the
  measure / test.
- `twist`: the payoff or surprise (the "Tebak dulu" + reveal usually sits here).
- `today`: the link to today (where it is now, what it means for us).
- `question`: the identity / comment question.
Every fact must answer "so what?" for the viewer; cut facts that don't. Names and dates come AFTER the viewer knows why
they should care (not "Lalu tahun 2003, sekelompok orang..." before saying what the ship is).

**2. Voice: one sentence per line, natural pauses.**
- ONE sentence per line in `SEGMENTS` (a short interjection like "Hah??" may share the line). The take is still one
  request with a clear pause between lines; Whisper cuts it per line, so every sentence is timed on its own.
- Each line sets `pause` = seconds of silence AFTER it: 0.3-0.6 s between sentences, 0.4-0.7 s between parts; mark the
  reveal line `reveal: true` and give the line before it `pause: 0.8` (0.6-1.3 s). make-voice.mts uses these.
- Casual and expressive (a friend telling a story, not a reader): per-line `styles` say the feeling (shocked, curious,
  tense, relieved, proud), never a speed. No rushing or dragging.
- The check: each sentence 1.6-3.0 words per second (lines of 4+ words), pauses as above, no silence over 0.75 s inside
  a sentence. If it fails, fix the script (shorter or longer sentence, pause values) or re-take; never speed past 1.05x.
- Automatic repair (owner, 4 Dec 2026, "no more errors"): gemini-voice.mts re-takes a line spoken faster than 3.25
  words/s with a slower direction (after the wrong-word lines, within the request cap), and gives the whole take one
  second try when Gemini answers with no audio or a cut-off take (not on a quota answer); make-voice.mts slows any line still over 2.75 words/s
  on its own, down to x0.85 (log "PACE-FIX"). Write short lines anyway: the Tebak line and the closing question at most
  7 words (in the first try of the Ep029 remake both were too fast).
- Script pre-check (owner, 4 Dec 2026): before its first Gemini request, gemini-voice.mts runs
  `node scripts/story-check.mjs EpNNN --script` (story order, one sentence per line, Tebak/question at most 7 words,
  at most 18 words a line) and stops WITHOUT sending a request when it fails: fix the lines it names, then run it again.

**2b. Words: everyday spoken Indonesian, the owner's own style (owner, 5 Dec 2026, rewrote the Ep029 remake script).**
Write like the owner TALKS to a friend, not like a textbook. From the owner's rewrite:
- Spoken words, not written ones: "kalo", "sampe", "deket", "nggak", "ngeliatin", "bikin", "orang-orang pada nyoba",
  "cuma modal ...", "nenek moyang kita" (not "leluhur"), "ujungnya" (not "akhirnya tiba di"). Never chat abbreviations
  ("yg", "gk"): the voice reads the line, so write the full spoken word ("yang", "nggak").
- Particles and reactions carry the feeling: "ternyata", "Wah, gila ya!", "coba tebak", "kamu berani nggak ...??".
  **Never "lho"** (owner 7 Dec 2026, Bogor Ep030: the voice says "lho" oddly): end the hook on "!" or "?" instead, and
  the one reaction line is "Kok bisa ...?" (shared/OWNER_RULES.md F9; verify fails a script with "lho"). The owner's
  older reference below still has a "lho": drop it when copying the style.
  One short reaction line before the question is welcome ("Wah, gila ya!").
- Lines link like one story told out loud: point back with "itu" / "kapalnya" and keep the thread
  ("Kapal kayu sembilan belas meter itu ..."), instead of separate encyclopedia facts.
- The reveal is shouted with its meaning: "GHANA, kapal itu berlayar sejauh Afrika Barat!" (caps only on the reveal word).
- The owner's version of the Ep029 remake (the reference; each line one sentence, rules of section 2 still apply):
  1 hook "Hah? Tau gak sih, ada kapal dari Borobudur yang bisa berlayar sampai Afrika??"
  2 context "Kapal ini terpahat di relief Candi Borobudur, bukti nenek moyang kita ternyata bisa berlayar jauh lho!"
  3 story "Tahun dua ribu tiga, orang-orang pada nyoba bikin ulang kapalnya, cuma modal ngeliatin ukiran batu!"
  4 story "Tanpa gambar rancangan sama sekali!"
  5 story "Kapal kayu sembilan belas meter itu menyeberangi Samudra Hindia dari Indonesia!"
  6 story "Enam bulan penuh berlayar di laut lepas!"
  7 twist "Coba tebak, ujungnya sampe mana?"  8 twist (reveal) "GHANA, kapal itu berlayar sejauh Afrika Barat!"
  9 today "Sekarang kapalnya dipajang di museum, deket Borobudur."  10 today "Wah, gila ya!"
  11 question "Kamu berani nggak naik kapal ini??"

**3. On-screen text: never the same words twice at once.**
- The caption OR the label, never both: when a Headline / Pill / Stamp / pin / bubble shows words the narrator is saying,
  hide that caption page with `hideCaptions(plan, [[from, to]])` (components/LiveCaptions2), or show a DIFFERENT word
  in the label (the number while the caption says the sentence is fine only if the caption page is hidden).
- Numbers: years without separators (2004, never 2.004; the captions never count years up), Indonesian thousands dots
  for big numbers (5.240 km, 785.750 km²), units spelled out (19 meter, 6 bulan; km, kg, cm are fine).

**4. Visuals: a new visual idea every 2-3 s, no static hold over 3 s.** Something new must appear at least every 3 s
(a scene change, a pill popping in, a pin, a wipe, a counter, a mood change, lightning, a calendar flip, the
route tip passing a stop). Use infographics and the storytelling pieces. NO round icon badges (owner, 6 Dec 2026:
"simbol bulet ... gausah pake itu aja"): `<Icon>` draws nothing; use a pill, pin, counter or scene change instead.
| piece | look | use it for |
|---|---|---|
| `<ReliefScene liftAt>` | relief | a carved stone relief close up; at `liftAt` the carving comes alive (glows, lifts out, colour fills in, waves move) |
| `<RouteScene path draw stops vehicle>` | route | a route line drawing itself across the map (waypoints over the sea) with a ship/plane riding the tip; stops pop in as the tip passes (set `dy` so labels don't overlap) |
| `<CalendarScene start end flip>` | calendar | a calendar flipping month by month ("6 bulan" made visible) |
| `<PaperScene kind="storm" flashes crew>` | paper:storm | danger at sea: dark sky, rain, lightning at `flashes`, big waves |
| `crew={[{ at, mood }]}` on a sea/storm PaperScene | (same) | three little sailors on the ship reacting: happy, scared, shocked, cheer, neutral |
| `<BeforeAfterScene>` | beforeAfter | then vs now |
Example of all of them: `src/episodes/StoryShowcase.tsx`. **5-7 different looks per episode** (was 4-6), never the
same look twice in a row.

**4b. The picture shows what is said (owner, 6 Dec 2026, kopi luwak test: "hal yg terjadi di videonya gk nyambung dgn apa
yg lagi di omongin").** In that test the voice spoke about coffee, a civet, beans, a cup in America and cages while the
screen showed a globe, a paper village, a city and a talking Indonesia map: the library had no coffee, animal or cage,
so generic scenes were used. Never again:
- While a line is spoken, the main picture shows THE THING IT TALKS ABOUT (the animal, the object, the place, the
  action). A generic place, a map or a talking map shape is only right when the line is about that place or map.
- If the library has no picture for it, DRAW it: add a paper kind or a prop to `src/scenes/paper.tsx` (or a new scene
  in `src/scenes`) in the same paper cut-out style and palette (simple shapes, ink outline, soft shadow, gentle motion),
  e.g. a coffee cup with steam, a civet on a branch picking red cherries, a cage, a tree-lined garden path. Reuse what
  earlier episodes added. If it truly cannot be drawn well, change the topic, never show something unrelated.
- Labels and stamps must fit the line they appear on (no "MAHAL!" over a line about cages).
- The episode exports `SHOWS`, one entry per scene in the same order: the line id(s) the scene is on screen for and what
  the viewer sees, in Indonesian, using at least one word of each line as spoken. Every line must be covered. Be honest:
  describe what is really drawn. `scripts/scene-check.mjs` fails without it or when an entry shares no word with its line.
  `export const SHOWS = [{ line: ["hook", "context"], shows: "cangkir kopi luwak mengepul, luwak mengintip" }, { line: "luwak", shows: "hewan luwak mirip musang memetik buah kopi merah" }];`

**Episode file for the check:** export `Scenes` and `Overlays` (plain components without hooks: all scenes in `Scenes`,
all text and icons in `Overlays`) and `PLAN` (the caption plan the episode renders, after `hideCaptions`), e.g.
`export const PLAN = hideCaptions(planCaptions2(captions, segments, KEYS, BOUNCE), [[at("build", "dua"), E.build]]);`
and use `PLAN` in the component instead of a `useMemo`.

## Honest maps (important for "true size" topics)
- Moving a country = **rotating it on the sphere** (`moveGeo` in `src/lib/geo.ts`), never shifting it on a flat map.
- Everything in a frame is drawn with ONE projection: Lambert azimuthal equal-area centred on the camera, ONE scale.
  The raster (Blue Marble) and the vectors (Natural Earth) use the same maths (`MapView.tsx`).
- Distances: great-circle (haversine, R = 6371.0088 km) with a WGS84 Vincenty cross-check (`scripts/distances.mjs`).
- Narration about where things land (e.g. "Merauke masuk Laut Kaspia") must come from `scripts/probe-placement.mts`, not from eyeballing.

## Pipeline (per episode)
1. Research facts -> `data/epNNN-facts.json` via a script; list sources in `src/episodes/epNNN-script.ts` (`SOURCES`).
2. Write the script lines (`SEGMENTS`), numbers written out as words for the TTS.
3. `node scripts/make-voice.mts --ep=<version>` -> voice + `<version>-timing.json` (today: edge-tts placeholder `id-ID-ArdiNeural`; Gemini goes here once the owner picks a voice).
   Versions (script line sets) are listed in `VERSIONS` in the episode script file, e.g. `ep001`, `ep001v2`.
   Write `VOICEOVER_SCRIPT.md` from the timing file (per line: number, file name, time, length, text).
   The joined voice is normalised to −16 LUFS (`VOICE_LUFS`), which the music levels assume.
   **Voice = Gemini TTS, narrator Puck** (owner's pick, 30 Oct; edge-tts is retired; owner recordings are cancelled):
   - One command per episode version, e.g. `npm run voice:v3`, which runs:
     1. `scripts/gemini-voice.mts --ep=<version>`: ONE request for the whole episode (persona + one direction per line in the script file, e.g. `VOICE_V3`). Then local Whisper splits the take into lines and checks every word and every number. Only wrong lines are re-generated (1 request each). Responses are cached in `data/tts/<version>/raw/`, so re-runs are free.
     2. `make-voice.mts --own --tts`: trims the lines, speeds them up towards ~138 wpm but never past 1.05× (too long = cut words), cleans every line the same way (scripts/voice-clean.mjs), runs the join check, joins them with 0.3 s gaps, and normalises to −16 LUFS.
     3. `make-captions.mts`.
   - **TTS safety rule:** Gemini blocks some text (`finishReason: SAFETY`) and each block costs a request. In spoken text avoid: war-like wording, imagined explosions in real places, weapon comparisons, numbers of people who died, and comparisons of ethnic groups ("kelompok berkuasa", "dikalahkan"). Keep such facts on screen as text. Neutral directions only.
   - A line with a wrong NUMBER is never accepted. One stray word is tolerated, because Whisper mishears names.
   - Voice test (choosing a voice): `scripts/voice-test-gemini.mjs` writes `tests/id_<Voice>.wav`.
   - API key: only from the `GEMINI_API_KEY` environment variable. Never print it, pass it as an argument, or save it.
   - Free tier: 10 requests per day per model, shared by ALL channels (one Google project); resets ~14:00 WIB. Wait 20 s between requests (3 per minute). Count each request in `.tts-quota.json`; only READ the other projects' counters.
   - Gemini speaks Indonesian slower than edge-tts (~105-115 wpm in the 30 Oct test). Do NOT ask for a fast pace and do not speed up past 1.05× (owner, 12 Nov 2026: fast voices lose scrollers); write fewer words instead.
   Because every beat is keyed to spoken words (`at(segment, word)`), the video re-times itself to a new voice.
4. `node scripts/make-captions.mts --ep=<version>` -> Whisper.cpp (small, multilingual, `language: id`) word timestamps, aligned to the script spelling.
5. Build the timeline in `src/episodes/EpNNN.tsx`; time beats to spoken words with `at(segment, word)`.
6. Render a contact sheet of check frames, then 4 stills for review (`npx remotion still ...`), then render.
   For example, `npm run render:ep001v2` does a CRF 14 master, then x264 two-pass to ~26 MB, then loudness finalize.
7. Report length, loudness, file size, SSIM and the sourced numbers.
8. A new version of an episode is a new composition and file (`EpNNNV2.tsx`). Never change a published version's file, voice or captions.

Studio: `npm run dev` -> http://localhost:3001 (port 3001 so it never clashes with `my-video` on 3000).

## Files
- `src/episodes/ep001-script.ts`: script, numbers, placements, SOURCES (single source of truth)
- `src/episodes/Ep001.tsx`: the V1 video timeline (frozen). `src/episodes/Ep001V2.tsx`: V2 (phone readability). `src/episodes/Ep001V3.tsx`: V3 = V2 picture + Puck voice + Brain Trust music (the version to publish)
- `VOICEOVER_SCRIPT.md`: lines + timing (owner recording cancelled; reference only)
- `src/music.ts`: track list, rotation, mix levels. `src/components/Soundtrack.tsx`: voice + ducked music. `scripts/prepare-music.mjs`: normalised copies
- `tests/`: voice tests and mix previews (not used in renders)
- `PRODUCTION_NOTES.md`: problems, workarounds, improvements, effort
- `src/components/MapView.tsx`: projection, Blue Marble re-projection, `<Geo>`, `<Route>`
- `src/components/ui.tsx`: Pill, Stamp, Counter, FlagRow, Pin, MapLabel, Captions
- `src/lib/geo.ts`: true-size rotation helpers
- `scripts/`: distances, map data, placement probe, voice, captions, music/SFX, finalize
- `episodes/Ep001.md`: human-readable script + sources
- `CREDITS.md`: every external asset and its licence
- `src/voice.ts`: the locked narrator (Puck, 3.1) shared by every episode; `scripts/episode.mts`: loads `src/episodes/epNNN-script.ts` for the voice/caption scripts
- `uploads/EpNNN.txt`: per episode, exactly 5 labelled lines in Indonesian: `Title:` (hook, < 60 chars), `Hook line:` (one short sentence), `Episode hashtags:` (1-2; the spreadsheet adds the core hashtags and builds the description), `Music:` ("Title" by Artist), `Pinned comment:` (a guess or identity question; no begging for likes or shares)
- Episodes: Ep001 (V3), Ep002 coastline, Ep003 Krakatau, Ep004 Run/Manhattan, Ep005 Kenapa bahasa Jawa; facts for 2-3 computed by `scripts/facts-ep002-003.mjs`

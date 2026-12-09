# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-09 ~17:00 WIB (Wed)

## NOW
- 2026-12-09 18:00 WIB: **Ep033 redo: two runs, not finished yet; it finishes in tonight's 21:20 run.** Run
  48281417215 (17:28) rewrote the script (new tebak: the Leang Karampuang picture story, Nature 2024; Lascaux out of
  the title) and the scenes (cave.tsx); lines 9-11 failed whisper after the 4-request cap. The automatic retry was
  started at once through the door (run 48283158619, 17:40, so tonight's run would not spend round 1 on it): lines 9-11
  now pass, but line 8 (reveal) is too slow (1.51 words/s), and the run's 4-request cap was used. Voice A has 2
  requests left until 15:00 WIB 10 Dec; the door refused a third run now (it budgets ~5), correctly not forced.
  Tonight 21:20: round 1 re-takes line 8 (1 request), renders, scores the gate and releases fakta-Ep033-v2 if it
  passes (deadline 16:00 WIB 10 Dec, else the current version airs); round 2 can make the voice B emergency episode.
  Ep034 (11 Dec) is then made 10 Dec 21:20 with a full voice quota (no buffer day; the emergency episode is the net).
- 2026-12-09 17:00 WIB: **[P-1209-c] monetization: items 1-3 built and live; first Facebook fact post 19:40 WIB.**
  - **Why Country Flux views fell after 15 Nov** (YouTube Analytics, new read-only `youtube.mjs diagnose`): Ep001-010
    (5-15 Nov, laptop-made, all classic "This kid ..." titles) averaged ~19,000 views and ~43 subs per video. From
    16 Nov (the cloud pipeline's first day) videos got ~1,000-5,000: first the formats that are now paused (Words
    1,100-1,600 views at 81-88% viewed, Reverse quiz, Size duel), then classic episodes built on pairs most viewers
    don't know (Mali/Ghana 2,437; Russia/Bulgaria 3,049; Honduras/El Salvador 2,227). The two later hits used flags
    US/European viewers know: Mexico/Italy 26,481 and Denmark/Norway 18,489. Traffic mix did not change (95% Shorts
    feed before and after), so it is the videos, not a channel penalty (the 16-23 Nov AI-channel sweep may add to it;
    it can't be separated). US share of views went 29% -> 38%. Also: since 16 Nov titles carry the answer's flag
    emoji ("Russia's kid SWAPPED BLUE FOR GREEN 🇧🇬 Guess the flag").
  - **Done:** round 1 of every classic episode (title, hook, cast) now uses a pair both flags of which US/UK/European
    viewers know; 12 ready pairs added (#98-#109: US->Puerto Rico, US->Chile, US->Greece, US->Uruguay, UK->Scotland,
    Scotland->Jamaica, Ireland->India, Mexico->Ireland, ...; shared/FLAG_PAIR_BANK.md); titles use an object emoji,
    never a flag (ci/CLOUD_RULES.md; verify reports a flag emoji in a quiz title, test in ci/test/growth.test.mjs).
    Ep034/Ep035 (already built) still have flag emoji titles (🇰🇷, 🇲🇹); left as they are.
  - **Long-form (item 1b):** the proposal for an original Country Flux long format comes after 2 weeks of compilation
    data (first compilation Sat 12 Dec -> proposal ~26 Dec).
  - **Facebook fact posts (item 2), built and tested locally:** one of our published FaktaMantra episodes a day
    becomes a photo post on the Page: the video's frame at its question ("TEBAK DULU DI KOMENTAR ???" over the map)
    + a caption made from that episode's own script (its hook, facts, question; the answer below "Jawabannya:"),
    numbers as digits, no "lho", dated episodes (Ep010/020/025) skipped, wording of the ask rotates. First in line:
    Ep014 (718 bahasa daerah, "Indonesia nomor berapa di dunia?"). 11:40 WIB (FB_POSTS_PER_DAY=1; 2 later), oldest
    first, never twice. Workflow fb-posts.yml; door `dispatch fbposts`. Cloud test PASSED (Ep014 uploaded unpublished to the Page and
    deleted again); SWITCHED ON 17:00 WIB: first post today 19:40 WIB (Ep014), then 11:40 WIB daily (undo: door
    `var FB_FACT_POSTS off`). Page followers / reach / engagement are read twice a day into ci/stock/fb-page.json.
  - **Weekly "money paths" (item 3):** the weekly review's growth report now ends with Country Flux YPP (full and the
    lower fan-funding tier), FaktaMantra Facebook followers + the date it reaches 500 (Stars), fact posts, and the
    running experiments (ci/stock/growth.json) with what each should move. The review on/after 26 Dec writes the
    long-form proposal (original 6-10 min Country Flux format + test plan; proposal only).
- 2026-12-09 14:45 WIB: **[P-1209-b] subscribers part 1 LIVE** (details: PROJECT_LOG 9 Dec 14:45). Real numbers:
  Country Flux 371 subs, Shorts 90 d 293,030 (2.9% of 10M), watch hours 0; FaktaMantra 78 subs. Playlists made
  (CF "Flag Family", "Flag Twins"; Fakta "Indonesia vs Dunia", "Sejarah yang Gak Diajarin", "Kenapa? ...", "Fakta Alam
  & Rekor"), 58 Shorts sorted, new videos added automatically, descriptions link their playlist. About texts and
  sections set (undo: `node tools/yt-local.mjs channel-page restore`). **End-CTA A/B:** even episode numbers get a
  1-1.5 s "Follow for more!" + FOLLOW card at the very end, odd none; LIVE for Country Flux from Ep036; FaktaMantra
  built, OFF until Ep034 passes the gate; after 14 days and 6+ videos per arm the weekly review keeps the winner
  (more subs per 1,000 views AND median views not >15% lower). Uploads column U "Subs per 1,000 views"; weekly review
  "Growth to monetization" part; Reels captions name the YouTube handle. Series names: CF "Flag Family", "Flag
  Twins"; Fakta "Indonesia vs Dunia", "Sejarah yang Gak Diajarin", "Misteri Nusantara" ("#N" in Shorts titles OFF:
  clashes with the "Flag Family #N" compilations). Cliffhanger pairs built, OFF: first slots CF Ep043/044, Fakta
  Ep038/039. Ep033 redo moved to after the 16:30 Claude reset.
## OWNER DECISIONS (newest first)
- 2026-12-09 ~14:00 (owner via the planning chat, P-1209-b/c): subscribers "gaspol menuju monetisasi" (end-CTA A/B,
  subs per video, series, playlists/sections/About, comment replies, Reels line, weekly growth part), then the
  monetization strategy. Usage may be spent; guard: keep enough Claude usage for the evening runs.
- 2026-12-09 morning (owner): "FaktaMantra has no stock and no emergency episode, and the stricter gate makes a
  rejected video more likely." After the redo and Ep034: (1) once the voice B split is fixed and proven on real audio,
  use voice B's remaining quota for 1-2 evergreen EMERGENCY Fakta episodes (winner-ordered bank, full gate), before
  the weekly Fakta compilation; (2) until 1 exists, the Fakta compilation never takes quota an emergency or stock
  episode could use; (3) add the quality gate to the weekly compilations. Report here when the first one exists.
- 2026-12-09 ~09:00 WIB (owner, answer + new work): voice B fix: "yes, after the 15:02 re-run fix the voice B split
  from its real audio, test first; don't change voice A's behaviour; prove both A and B pass on real takes before
  pushing"; until then a daily that falls back to B and fails its checks is not released. NEW permanent quality gate
  for all FaktaMantra videos (Q1-Q11). Redo Ep033 under the gate before 10 Dec 18:00 (current version = fallback if
  the redo isn't ready by 16:00 WIB 10 Dec), voice A if possible, a short "Hah" into "Tau gak sih...", a new verified
  surprising cave-art tebak instead of "berapa kali lebih tua? 3-4 kali!", a proper hand stencil, a rich cave wall,
  labels on the grid; send the link + 4 key frames with gate scores.
- 2026-12-09 ~08:00 WIB (owner verdicts): Bogor redo Ep030 v2 "the picture matches the words well enough" (scene format
  stays) but "kurang SERU" (rule F20: more energy on the key moments, always matched to the words); Country Flux
  compilation v3 0bZlzdEOfk0 "good enough", weekly from Sat 12 Dec as planned; FaktaMantra compilation test
  D-FIGbXvtvg "good enough": "Yes, FaktaMantra weekly too" (K1-K9, G8; daily episodes always get the voice quota first).
- 2026-12-08 ~22:00 WIB (planning chat [P-1208-c], owner: "bodo amat, pake suara yang ada, asal masih bagus"): voice
  policy for everything with a voice, all channels: best-fitting voice first, then the next GOOD voice with quota
  without asking, one voice per video, never stop/wait/go silent while a good voice has quota; log the voice per video.
- 2026-12-08 ~22:00 WIB (compilation v2 verdict): "very good, two changes": title "Flag Family #N: <hook>" (never "this
  week"; FaktaMantra "Kompilasi FaktaMantra #N: <hook>") and a ~1 s blurred countdown number card before each clip.
  "If it passes the checks and only these two things changed, the weekly Country Flux compilation can go live from
  this weekend." Then: a voiced FaktaMantra compilation test with whatever good voice has quota, private.
- 2026-12-08 ~20:30 WIB (compilations, with the planning chat): "Not good enough to go weekly yet." Don't sell it as
  ranked by views; hype intro max ~5 s; ~5-6 min (retention over length); extras optional, 10-15 s, voiced, moving
  scene-library visuals every 2-3 s, never a still card; CF: a named flag is on screen; music never stops (check: no gap
  over 1 s); extras pass the WOW rules; Fakta: never silent text, skip the week without spare quota. Rebuild CF, send
  the new private link; Fakta waits for a voiced version. (Replaces the 18:10 "8-10 min, more narration" decision.)
- 2026-12-08 ~18:10 WIB (P-1208-b item 2): compilations reach 8-10 min with MORE NEW NARRATION (a longer new segment
  before each clip: an extra fact / the story behind it, plus a fresh intro and outro), not with older clips. Condition:
  FaktaMantra's 1-2 Gemini requests for it only when Fakta has at least 2 days of stock; otherwise that week's new
  segments are on-screen text (no voice). Daily episodes always come first.
- 2026-12-08 ~17:35 WIB: the Ep032 lesson -> OWNER_RULES F19 (contrast before the wow, said and shown); built.
- Standing rules (owner): no push 18:30-23:30 WIB or while an episode/Reels run is active; every change reversible and
  logged with its undo; don't break what works; owner effort zero (only logins/payments/legal); free tools only;
  watch Claude usage (stop at ~70% weekly and say so); PomProds (whatif) stays paused.

## OPEN QUESTIONS for the owner
- The Facebook API reports **0 followers** on the FaktaMantra Page (and 8-9 media views a day). Is that what the Page
  shows you? If it shows more, the token can't read followers and the 500 date will be wrong until it can.
- For you to click (the API cannot): (1) a channel trailer for visitors: Studio > Customisation > Layout > "Channel
  trailer for people who haven't subscribed"; we can make a 30-45 s "best moments" video for it when you want. (2)
  Community posts: 2 ready-to-paste posts per channel per week will come here (polls: "which flag next?") once the
  next part is built. (3) Banner and profile picture: no change needed for the new promise.
- Optional, not blocking: a free healthchecks.io check (secret HEALTHCHECKS_URL) would email the owner if GitHub
  stops running the health job entirely. Needs the owner's signup.

## PROMPTS RECEIVED
- [P-1209-b] (9 Dec ~14:00) subscribers: PARTLY. Done: cleanup of the misplaced session's edits, items 1 (CTA A/B,
  Country Flux live), 2 (subs per 1,000 + growth report), 4 (playlists, sections, About), 6 (Reels line, playlist in
  descriptions), 7 (weekly review part). Left: FaktaMantra CTA switch-on, cliffhanger pair topics, comment replies
  (item 5: needs Claude per day; plan: max 10 per channel per day in the comment job), Community posts, trailer.
- [P-1209-c] (9 Dec ~14:00, rest resent ~16:40) monetization strategy: PARTLY. Done: item 1 Country Flux view drop
  (cause + Western-known round 1 + title rule). Left: long-form proposal (~26 Dec, after 2 weeks of compilation data),
  item 2 live (first post 19:40 WIB 9 Dec), item 3 built (first weekly review with it: Sun 13 Dec).
- [P-1208-c] (8 Dec ~22:00) voice policy: DONE (rules.mjs faktaVoiceModel/faktaFallbackAllowed/compilationVoice,
  fakta-voice.mjs logs every video, OWNER_RULES G8; FaktaMantra compilation test used voice B).
- [P-1208-b] (8 Dec ~17:35, via the owner) productivity: 1 Claude usage per run + move code-able steps out of Claude;
  2 weekly long-form compilation per channel (private test first); 3 Fakta 2/day gate (3 days of stock for 3 days in a
  row, report only). Status: partly. 1 measuring live (moves out of Claude wait for per-activity data); 2 Country Flux
  weekly LIVE from 12 Dec (v3, K1-K9), FaktaMantra weekly LIVE from 12 Dec too (owner 9 Dec); 3 built (gate
  counting + report, never switches on).
- [P-1208-a] done (8 Dec 15:05 WIB): A1 3.8 fallback, A2 tests wait for 2 days of stock, A3 stock episode from spare
  quota, B1-B6 rules + machine checks (F11-F16), Ep031 script-only dry run in NOW. Waiting: first real run, owner verdict. (from the planning chat)
- [P-1206-g] Fakta 75/25 scene vs old-format control: DONE (FAKTA_SCENES=mix, ci/fakta-format.mjs; weekly review 2e
  compares 48 h views after 3 weeks, min 4 old episodes).
- [P-1206-e] Read shared/PLANNING.md first, never edit it, no freelance files: DONE (root CLAUDE.md). One earlier
  PLANNING.md line was changed to drop a laptop path that blocked the secrets scan; please keep it without that path.
- [P-1206-d] Direct YouTube API uploads: PARTLY. Tokens allow uploads; ci/yt-upload.mjs built (8 Dec, used by the
  compilations); left: Zapier fallback and the UPLOAD_PATH switch for Shorts (details in git history / PROJECT_LOG).
- [P-1206-c] Anti-repetitive layer: PARTLY. Country Flux cast + "our take" + sameness guard done, cast LIVE 8 Dec;
  left: Community posts, FaktaMantra items 2-4 (after its format approval).
- (no ID, 2026-12-06) Coordination rule + shared/HANDOFF.md + first summary: done (this file, root CLAUDE.md).

## NEXT
- 11 Dec after Ep034's GATE line: switch the FaktaMantra CTA on; pick the first pair topics; comment replies.
- 10-11 Dec: first Country Flux episodes with the end CTA (Ep036 and every even number); check the card.
- 9 Dec 21:20 WIB: Fakta run round 1 finishes the Ep033 redo (line 8 re-take, render, gate); send the owner the
  link + 4 key frames (hook, hand stencil, new tebak reveal, ending) with their gate scores. Round 2: the first
  emergency episode (voice B) if the plan allows; report here when it exists (ci/stock/emergency.json).
- 9 Dec 19:40 WIB: first FaktaMantra Facebook fact post (Ep014); check it on the Page.
- 10 Dec 21:20 WIB: daily Fakta Ep034 for 11 Dec, the first daily under the gate; check its GATE line.
- 10 Dec 18:00 WIB: Ep033 publishes (the redo if it passes in time, else the current version).
- Compilations: scored key frames (gate items 7) are not yet in the compilation build; machine checks are.
- Sat 12 Dec 10:30 WIB: first weekly compilations (Flag Family #1, then Kompilasi FaktaMantra #1; Shorts 3-9 Dec),
  public 18:00 WIB; check both runs and videos; the doctor alerts if the run has not succeeded by 16:00.
- Planning chat (PLANNING.md): after the Bogor approval, next are FaktaMantra 2/day (gate counting) and P-1206-c
  items 2-4 for Fakta; waiting for a prompt.
- P-1208-b item 1: after a few episode runs with the "where Claude spent it" table, move the code-able steps out of
  Claude and report the cost per episode before/after.
- First Fakta episode under F20 (Ep034 by rule, Ep035 machine-checked): check its key moments.
- ~22 Dec 2026: 2-week cast review (weekly review, WEEKLY_REVIEW 2d).
- Add a doctor check: an unfinished NON-redo episode vs its publish slot (deadline), like the redo check.

## DONE (older; full text with undo steps in shared/PROJECT_LOG.md and this file's git history)
- 9 Dec 2026 11:50: voice B split fixed and proven on a real take (its own prompt without spoken directions, cut in
  the real pause, burst + noise-floor fixes; voice A unchanged); emergency Fakta episodes in round 2 while fewer than
  2 exist (voice B first); Fakta compilation takes no voice until 1 exists; machine gate checks in the compilations.
- 9 Dec 2026 09:20: quality gate Q1-Q11 built for every FaktaMantra video (script checks before Gemini, layout grid,
  frame measurement, scored key frames, max 2 rebuilds then parked); Ep033 redo planned under it (voice A, new
  Leang Karampuang tebak, cave wall + real hand stencil).
- 9 Dec 2026 morning: Ep033 (cap tangan Muna) resumed and queued for 10 Dec (0 Gemini requests; door: a resume past
  the voice needs no quota); owner verdicts (Bogor v2 picture OK but "kurang SERU" -> F20; Country Flux and FaktaMantra
  compilations weekly from 12 Dec); cloud compilation test: Country Flux passed (private 3Yx_sSnzyz8), FaktaMantra
  failed at voice B's split (fixed 11:50, above); pipefail/record-step/voice-artifact fixes; push at 00:25 (all of
  8 Dec on origin).
- 8 Dec 2026 evening: doctor follow-up (YouTube 5xx retry, test first); compilation v3 (K8 numbered title, K9
  countdown cards) and the weekly Country Flux compilation live from Sat 12 Dec; P-1208-c voice policy (voice B
  fallback for every Fakta video, voice logged per video, G8); FaktaMantra compilation test D-FIGbXvtvg; make-voice
  cuts a trailing noise burst (cutTrailingBurst, test first).
- 8 Dec 2026 owner decisions: ~15:35 leave Ep032 to the cloud doctor; ~15:20 the Ep031 rewrite is the content level
  (F17 new-to-the-channel WOW facts, F18 years in full); ~10:00 Country Flux cast live (review ~22 Dec).
- 8 Dec 2026 daytime: P-1208-a built (3.8 fallback, stock gate, F11-F16); Ep032 voice-check fix and delivery; Tests
  workflow ffmpeg fix; P-1208-b items 1-3 (Claude usage measured; Fakta 2/day counting; compilation tests A8NVMPIcEZE,
  kdAeKO6Xftg, pJGU0A7HvIA, rules K1-K7).
- 4-7 Dec 2026: reliability system (doctor, check.sh, dispatch door, auto-fix, OWNER_RULES on every video, watch
  emails); Bogor Ep030 redo delivered; kopi luwak lesson (rule 4b + SHOWS); no round badges; FAKTA_SCENES live; the
  owner's spoken style (2b); F9/F10 (no "lho"); voice A kept.

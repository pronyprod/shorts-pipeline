# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-09 ~09:20 WIB (Wed)

## NOW
- 2026-12-09 09:20 WIB: **owner's new work (9 Dec), in the owner's order: (1) Ep033 redo, (2) the daily Fakta episode,
  (3) the voice B fix, (4) the compilation re-test.**
  - **Quality gate built (permanent, every FaktaMantra video):** OWNER_RULES Q1-Q11, fakta-video/STYLE_GUIDE.md (the
    Ep033 "GAYA KHAS" hand frame is the BAD example, fakta-video/style/), fakta CLAUDE.md, CLOUD_RULES `checks.gate`,
    WEEKLY_REVIEW 2h. Machine checks (tests first): short opening reaction and non-computable tebak before any Gemini
    request (the current Ep033 fails both, as the owner said); layout grid; flat-background and contrast measurement
    of a frame every 3 s in verify; scored key frames (all >= 4) with the table in the run summary; max 2 rebuilds,
    then parked, never released. Every scene now gets a textured background floor; new cave wall + real hand stencil
    pieces for the redo (checked on stills: 0% flat, contrast 32-38).
  - **Ep033 redo:** scheduled through the door for 15:05 WIB (after the Gemini reset; voice A), deadline 16:00 WIB
    10 Dec. A redo that finishes later than 2 h before the slot now never replaces the queued video (deliver.mjs), so
    the current Ep033 stays as the fallback. Its new tebak: the Leang Karampuang painting (Sulawesi, at least 51.200
    years, three human-like figures with a wild pig: the oldest known picture story; Nature 631, 2024); the cloud run
    verifies it again. Report to the owner: link + 4 key frames with gate scores.
  - Voice A after 15:00 WIB: 10 requests = the redo (~5) + tonight's daily Ep034 (~5). The compilation re-run (15:02)
    uses voice B only (no Fakta stock, so never voice A). Owner: a daily that falls back to voice B and fails its
    checks is not released until the B fix is proven.
  - Risk: FaktaMantra has no stock and no emergency episode, so a video stopped by the gate leaves only the catch-up run.
- 2026-12-09 08:40 WIB: **cloud private test of the weekly compilation** (owner: so Saturday is not the first cloud
  run; private, not counted in the series; Fakta voice B only if tomorrow's daily is covered: it was, Ep033 is queued
  for 10 Dec). Started through the door (new `dispatch compilation`).
  - **Country Flux: PASSED.** Run 48204496775, 9 min: plan, Claude's script, build 3:31 (4 extras 12.2-13.9 s), private
    upload 3Yx_sSnzyz8 (checked on YouTube: private, processed, 3:32, "Flag Family #1: Flag Kids Who Changed One Tiny
    Detail"); series counter untouched. Saturday's Country Flux compilation is ready.
  - **FaktaMantra: FAILED at the voice, no video.** Run 48204527406: voice B's full take was split into lines at the
    wrong places (line 4's last word missing, line 5 starting with it); 5 of 8 lines failed the join check (ends cut
    off, clicks). 4 voice B requests used. Not yet understood: the raw audio was not kept.
  - Found and fixed (tests first, pushed): a failed build reported "success" (pipe into tee without pipefail; 3 steps in
    all workflows fixed) and the upload then ran; the record step never committed the Gemini counter (one `git add` of
    4 paths failed on a file that only exists after a live run; counter corrected by hand: voice B 1 left until 15:00
    WIB); the Fakta voice files are now kept 7 days as an artifact.
  - Next: the Fakta test re-runs by itself after the 15:00 WIB quota reset (door `schedule --action compilation`, run
    by the hourly cloud doctor; tomorrow's daily is covered), to capture the audio; then the split is fixed from it.
    **Auto-fix: change nothing for run 48204527406** (handled by this session; the voice code is shared with the daily
    episodes and must not be changed without the captured audio).
    If Saturday's Fakta voice still fails, only that compilation is skipped (the build now stops cleanly; Country
    Flux is not affected).
- 2026-12-09 08:30 WIB: **owner verdicts (9 Dec)** acted on. (1) Bogor redo Ep030 v2: picture matches -> question
  closed, the scene format stays; "kurang SERU" -> new rule F20 (OWNER_RULES; fakta-video/CLAUDE.md rule 10): every
  WOW line and the reveal get 2+ quick visual changes, a big moment, a camera push + SFX hit on the wow word, reactions
  where they fit, always matching the words; machine check story-check "energy" (rules.mjs faktaEnergyProblems, test)
  enforced from Ep035 (Ep034 may already be in progress). (2) Country Flux compilation weekly from Sat 12 Dec as
  planned. (3) FaktaMantra weekly too: COMPILATIONS=countryballs,fakta set via the door; same rules K1-K9 + G8, voice B
  (3.8) only, voice A stays for the daily episodes (compilationVoice keeps the daily need). Saturday's run builds both
  one after the other; expectation: run succeeds by 16:00 WIB 12 Dec. Pushed 08:10 WIB.
- 2026-12-09 08:05 WIB: **Ep033 (cap tangan Muna) delivered**, queued for 10 Dec 18:00 WIB (Queue Fakta row 38). The
  scheduled Fakta run 48199566908 (07:50 WIB) resumed it at the failed picture check: a sandstone panel and two light
  changes behind the hands (longest same look 10.5 -> 7.5 s), re-rendered, all checks pass; 47.4 s, -14.0 LUFS,
  -1.5 dBTP; voice unchanged, 0 Gemini requests. Door fix (test first): a resume past the voice (step 5+, not a redo)
  needs no Gemini quota (rules.mjs resumeGeminiNeed); before, the door would have refused until the 15:00 WIB reset.
- 2026-12-09 00:25 WIB: **push done.** Everything is on origin/main: P-1208-b items 2-3 (local 1449741, pushed at
  23:31 as 614b7c6 after the rebase, same changes), compilation v3 + P-1208-c (55bcc88), YouTube 5xx retry (11f47dc).
  check.sh passed (scan clean, 75 tests); no episode/Reels run was active (only the hourly Keeper). The Tests run on
  11f47dc passed. Doctor: 5 PROBLEM lines, all from 8 Dec and explained: Tests 48020177970 (fixed, later runs pass),
  tracking 48072697041 (one YouTube HTTP 500, retry added), two morning tracking runs (fixed earlier), Daily episode
  48020225240 (Ep033 verify stop; its expectation is met by the next successful episode run, due 19:30 WIB today).
  The compilation expectation is back (exp-mxex2dvt, Sat 12 Dec 13:30 WIB).

## OWNER DECISIONS (newest first)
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
- Optional, not blocking: a free healthchecks.io check (secret HEALTHCHECKS_URL) would email the owner if GitHub
  stops running the health job entirely. Needs the owner's signup.

## PROMPTS RECEIVED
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
- 9 Dec 15:05 WIB: Ep033 redo run (door schedule); check it against the gate, send the owner the link + 4 key frames.
- 9 Dec after 15:02 WIB: the scheduled Fakta compilation test re-run; read its voice artifact, fix the voice B split
  (test first, voice A unchanged, prove A and B on real takes before pushing).
- 9 Dec 21:20 WIB: daily Fakta Ep034 for 11 Dec: the first under the gate; check its GATE line.
- 10 Dec 18:00 WIB: Ep033 publishes (the redo if it passes in time, else the current version).
- Compilations: the gate's machine checks are not yet in compilation.yml (their clips are released episodes).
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
- Tests made: test-fakta-Ep030-r47508984237 (Borobudur remake), test-fakta-Ep031-r47632260780 (kopi luwak),
  test-fakta-Ep029-r47184240522 (first Ep029 remake, not approved).

# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-10 ~20:00 WIB (Thu)

## NOW
- 2026-12-10 20:00 WIB: **Ep035 parked; 3rd try for 11 Dec running.** Retry 48547809620 failed on voice A itself:
  "voice line joins failed (lines 7-9 last word cut off) after the whole-block re-take; per-run cap of 4 Gemini
  requests used" (no background problem this time; nothing released). Voice A now has 4 left until 15:00 WIB 11 Dec.
  The health job's catch-up started run 48550248253 at 19:53 (next topic, voice A, 4 requests). If it stops, the
  15:00 WIB 11 Dec catch-up retries with voice A's fresh quota, still before the 19:30 slot. If 11 Dec ends up
  uncovered I write it here.
- 2026-12-10 19:45 WIB: **11 Dec run 1 stopped; retry 48547809620 running (started 19:40).** Run 48545365734 made
  Ep035 "Bendera Pusaka asli vs salinan" with voice A (2 requests), but the cloud Claude started the voice take in
  the BACKGROUND, waited with Monitor and ended its session, so the take was killed (no result; work in progress
  saved). The retry resumes Ep035 (voice A, 8 left). Risk: it still runs on the old workflow; a second stop parks
  Ep035, then after the 23:30 push a new run makes the next topic with voice A.
  - Fix (test first, committed locally, push after 23:30): every cloud Claude step runs with background tasks off
    (CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1), Monitor disallowed, Bash up to 45 min; CLOUD_RULES updated. Test
    ci/test/workflow-claude-background.test.mjs. Undo: `git revert` the commit.
  - Also found: the door ignored an unknown `--dry-run` (its flag is `--dry`) and STARTED the retry I meant to
    dry-run (the start was wanted anyway). Fix: the door refuses unknown options (test dispatch-options).
- 2026-12-10 19:40 WIB: **URGENT 11 Dec FaktaMantra (owner 19:20): being made now with voice A.**
  - Why 11 Dec was empty: the daily run fired 12:06 WIB, BEFORE voice A's reset (15:00 WIB), so the policy took voice
    B; voice B ad-libbed extra words at the start of lines 1 and 13, whisper failed, the 15:42 retry kept voice B
    (one voice per video) and failed the same way, so Ep034 was parked (2 stops). Nothing was released (gate held).
  - Dispatched through the door 19:25 WIB: episode run 48545365734 (expectation recorded, due 23:25 WIB). Ep034 is
    parked and its voice cache pins B, so this run makes the NEXT topic; voice A has 10 of 10 left (Pacific 10 Dec),
    so the policy picks voice A. Full gate as always. STOCK set "off" for tonight so round 2 can't spend voice A on
    a stock episode (undo: `bash tools/doctor.sh dispatch var STOCK on`). If it fails, one more voice A try tonight;
    if 11 Dec can't be covered I say so here.
  - **Voice B off as automatic fallback (built, test first; push after 23:30):** new repository variable
    FAKTA_VOICE_B (default "off"): no voice B fallback for dailies, stock or compilations, and the emergency
    episode uses voice A (needs 4 voice A requests left after the daily; B only when FAKTA_VOICE_B=on). Test
    "2026-12-10 voice B suspended". Undo: `bash tools/doctor.sh dispatch var FAKTA_VOICE_B on` (code: revert the commit).
  - **Voice B ad-lib fix proposed + built, voice B only (not used until proven):** (1) the stricter transcript line
    stays ("say exactly these Indonesian words and nothing else"); (2) NEW trim: when a voice B line fails and the
    script's first two words are heard after extra words (within 4 s), the clip is cut 0.1 s before the first
    scripted word, heard again, and kept only if it then passes (voice-prompt.mjs leadTrimAt, test "voice B ad-libs").
    Proof plan, non-urgent only: re-check Ep034's cached voice B takes (0 requests) on a test run, then one voice B
    compilation/test take; FAKTA_VOICE_B goes "on" only after the owner sees both pass.
  - **Fact post 10 Dec was NOT missed: false alarm from my own check.** The fb-posts schedule fired at 10:38 WIB and
    posted Ep014 (ci/meta/fb-posts.json, quiz photo); my expectation only accepted a run started after 11:00 WIB, so
    the doctor said MISSED at 13:46 and the health job correctly said "1 of 1 posted today". Fix (test first, test
    "2026-12-10 fact post 'MISSED' was a false alarm"): the doctor now reads the real record: a daily check alerts
    only if no fact post exists for the WIB day by 22:00, and the door has an `fbpost --day` expectation type.
    Stale expectations dropped.
  - Then (owner item 4): first emergency episode with voice A when quota allows: the next daily run's round 2
    (after the daily, needs 4 voice A requests left), once the code is pushed tonight after 23:30.
- 2026-12-10 08:25 WIB: **Facebook test B LIVE (owner: "Only B first").** The next 5 FaktaMantra Facebook Reels
  are published with content category ENTERTAINMENT (was OTHER); the Page category stays "Education" (one thing at
  a time). Draft check passed first (run 48447882465: test Reel took ENTERTAINMENT, then deleted). Switch:
  repository variable META_FB_CATEGORY_TEST=fakta:ENTERTAINMENT:5 (rules fbReelCategory stops by itself after 5;
  each post records its category in ci/meta/posted.json, the 48 h plays are stored there automatically).
  **Undo:** `bash tools/doctor.sh dispatch var META_FB_CATEGORY_TEST ""` (code: `git revert fe671ed`).
  **Read-out:** baseline = last 8 Reels 0, 0, 0, 1, 1, 2, 7, 17 plays (median 1). "Clearly helps" = median of the 5
  test Reels at 48 h >= 50 plays, or 3 of 5 above 17. Pace ~2 Reels a day (Ep033 fresh tonight, then the backlog),
  so all 5 have 48 h numbers ~14-15 Dec. If not clearly better: tell the owner and run test A (owner posts one
  Reel by hand from Meta Business Suite).

## OWNER DECISIONS (newest first)
- 2026-12-10 ~19:20 WIB (owner, urgent): "Make tomorrow's FaktaMantra video now with voice A (3.1) ... Dispatch
  through the door now ... It must still pass the quality gate. If it can't be ready in time for 11 Dec, say so in
  HANDOFF." Voice B: "until its ad-lib problem is fixed and proven, don't use it as the automatic fallback for daily
  episodes"; propose a fix, test on non-urgent work only. Fact post "MISSED again": find why, fix, test first. After
  11 Dec is covered: first emergency episode with voice A when quota allows. No code push 18:30-23:30.
- 2026-12-10 ~08:20 WIB (owner): "Only B first: publish the next 5 FaktaMantra Reels with content category
  ENTERTAINMENT (draft check first), compare 48 h plays with the last 8 (median 1). Keep the Page category as it is
  for now so we test one thing at a time. If B doesn't clearly help after those 5 Reels, tell me and we run test A."
- 2026-12-10 morning (owner): FaktaMantra Facebook Page is clean ("no issues", no violations, "no restrictions",
  Recommendations ACTIVE, monetization eligible, no age/country limits). Next: compare Reels and Page setup with
  PomProds/Country Flux field by field (read-only), propose 1-2 small tests (owner can post one Reel by hand);
  keep the daily fact photo post running.
- 2026-12-09 ~23:30 WIB (owner, going to sleep): "work through this overnight; don't wait for my answers, take the
  most reasonable reading and note it in HANDOFF; nothing irreversible or public-facing beyond the normal pipeline
  without my OK." Tasks: Ep033 redo by 16:00 10 Dec if the quota allows (else the current one airs); why the first
  fact post was MISSED (fix, test first); cover 11 Dec (voice B per G8); Facebook investigation read-only first
  (0 followers, ~8-9 media views a day): Reels or plain video, plays per post, vs Country Flux/PomProds Pages,
  limits, Instagram plays; numbers + cause + fixes here, no big builds.
- 2026-12-09 ~14:00 (owner via the planning chat, P-1209-b/c): subscribers "gaspol menuju monetisasi" (end-CTA A/B,
  subs per video, series, playlists/sections/About, comment replies, Reels line, weekly growth part), then the
  monetization strategy. Usage may be spent; guard: keep enough Claude usage for the evening runs.
- 2026-12-09 (owner, details in git history): emergency Fakta episodes once voice B is proven (1-2 evergreen, full
  gate); quality gate Q1-Q11 for every FaktaMantra video; Ep033 redo; Bogor v2 ok but "kurang SERU" (F20); weekly
  compilations for both channels from 12 Dec (K1-K9, G8; dailies get the voice quota first).
- 8 Dec 2026 (owner, details in DONE and PROJECT_LOG): voice policy P-1208-c (best good voice with quota, one voice
  per video, never silent); compilations: numbered titles, countdown cards, ~5-6 min, never a still card, weekly from
  12 Dec; Ep032 lesson F19.
- Standing rules (owner): no push 18:30-23:30 WIB or while an episode/Reels run is active; every change reversible and
  logged with its undo; don't break what works; owner effort zero (only logins/payments/legal); free tools only;
  watch Claude usage (stop at ~70% weekly and say so); PomProds (whatif) stays paused.

## OPEN QUESTIONS for the owner
- For you to click (the API cannot): (1) a channel trailer for visitors: Studio > Customisation > Layout > "Channel
  trailer for people who haven't subscribed"; we can make a 30-45 s "best moments" video for it when you want. (2)
  Community posts: 2 ready-to-paste posts per channel per week will come here (polls: "which flag next?") once the
  next part is built. (3) Banner and profile picture: no change needed for the new promise.
- Optional, not blocking: a free healthchecks.io check (secret HEALTHCHECKS_URL) would email the owner if GitHub
  stops running the health job entirely. Needs the owner's signup.

## PROMPTS RECEIVED
- (owner, 10 Dec ~19:20, no ID) urgent 11 Dec: PARTLY. 1 run 48545365734 stopped (Claude ended with the voice take in
  the background), retry 48547809620 running (voice A); 2 voice B off +
  trim fix built and tested locally (push after 23:30); 3 cause found (my expectation window; the post happened
  10:38), real-outcome check built + test; 4 emergency with voice A built, runs after the push.
- (owner, 9 Dec ~23:30, no ID) overnight list: PARTLY. Done: fact-post miss cause + fix, Reels record bug, Ep033
  retry path (door fix), 11 Dec expectation. Ep033 v2 released 03:49; Facebook audit + cause in NOW. Owner's Page check:
  clean (10 Dec).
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
- Older prompts (P-1206-c/d/e/g, P-1208-a): see this file's git history (all done or partly, left items in NEXT).

## NEXT
- Tonight: run 48545365734 (11 Dec FaktaMantra, voice A) -> gate, release, queued for 11 Dec 18:00; retry once if
  it fails. After 23:30: push (check.sh) the voice B switch, trim fix, fact-post check; STOCK back "on" after the
  run; then the emergency episode with voice A in the next daily run's round 2.
- Voice B proof (non-urgent): cached Ep034 voice B takes through the new trim (0 requests), then one voice B test
  take; report to the owner before FAKTA_VOICE_B=on. Ep034 (parked) gets its voice A repair only when tomorrow is
  covered (one per day, dropped after 3 days).
- ~14-15 Dec: Facebook test B read-out (5 FaktaMantra Reels with ENTERTAINMENT, 48 h plays vs median 1); report
  here; if not clearly better, ask the owner to run test A.
- Keep the gate's per-frame scores (checks.gate) with each delivery (PROJECT_LOG or a file) so the owner's
  "4 key frames with gate scores" can be answered exactly (today only "22 frames, lowest 4" is kept).
- Round 2 after a DELIVERED redo skips as "first-failed" (run 48379917677: "the first episode did not deliver"):
  proposal, test first: a delivered redo counts as delivered, so round 2 makes tomorrow's episode / the emergency
  episode. Not changed tonight (Claude weekly 90% until 16:00 WIB 10 Dec; the live runs come first).
- 11 Dec after Ep034's GATE line: switch the FaktaMantra CTA on; pick the first pair topics; comment replies.
- 10-11 Dec: first Country Flux episodes with the end CTA (Ep036 and every even number); check the card.
- 10 Dec 18:00 WIB: Ep033 v2 publishes; check that only v2 goes public (a scheduled v1 upload is unscheduled by
  youtube.mjs/doctor oldRedoUploads; the doctor reports any duplicate).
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
- 10 Dec 2026 08:15: FaktaMantra Facebook field-by-field comparison (audit run 48446943864): same endpoint, specs,
  thumbnails, captions, privacy on all Pages; different: Page category Education -> Reel category OTHER (others
  ENTERTAINMENT), language, posting time 18-22 WIB. Last 8 Reels 0-17 plays (median 1), same videos on Instagram
  104-508. Tests proposed: A (owner posts one Reel by hand), B (ENTERTAINMENT category); owner chose B.
- 9-10 Dec 2026 overnight (owner asleep): GitHub fired none of the evening episode/fact-post schedules (9-12 h
  late). Ep033 redo: forced start 23:38; round 1 failed only the "same picture 18.5 s" check (brown cave wall);
  door fix (redo stopped only by a picture check needs 0 voice requests, test); re-render 01:57-03:49 released
  fakta-Ep033-v2 (https://github.com/pronyprod/shorts-pipeline/releases/download/fakta-Ep033-v2/Fakta_Ep033.mp4),
  cave wall colour per scene, 0 Gemini requests. Fact post: hourly health job starts it when due (fbPostDue, test).
  Reels job never committed posted.json after 22 Nov (git add of a missing file hidden by `|| true`): fixed in 4
  workflows + test. Round 2 skipped as "first-failed" after the delivered redo (proposal in NEXT).
- 9 Dec 2026: [P-1209-c] Country Flux view drop explained (weak formats/little-known pairs since 16 Nov; Western-known
  pairs now), fact posts on; [P-1209-b] subscribers part 1 (playlists, About, end-CTA A/B, Subs per 1,000); voice B
  split fixed and proven (11:50), emergency Fakta episodes in round 2, compilation gate checks.
- 4-9 Dec 2026 (details in PROJECT_LOG and this file's git history): 9 Dec quality gate Q1-Q11 + Ep033 resume;
  8 Dec P-1208-a/b/c (3.8 fallback, stock gate, F11-F20, compilations v1-v3 + weekly from 12 Dec, voice policy G8,
  Country Flux cast live); 4-7 Dec reliability system (doctor, check.sh, door, auto-fix, OWNER_RULES), Bogor Ep030
  redo, FAKTA_SCENES live, voice A kept.

# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-11 ~10:20 WIB (Fri)

## NOW
- 2026-12-11 10:10 WIB: **Ep036 RELEASED and queued for TODAY 19:30 WIB (11 Dec covered).** Try 2, run 48701965710
  (resume, 0 Gemini requests, no rebuild): quality gate 18 key frames all >= 4, 15 measured frames ok, rebuilds 0;
  release fakta-Ep036 downloads without login; Queue Fakta row 40, Uploads row 104. Round 2 made nothing (voice A
  0 left until 15:00). Next: 12 Dec (Ep037) after the 15:00 WIB reset by the hourly catch-up, then a stock
  episode from the spare voice A (STOCK on); expectation set for 12 Dec 15:00 WIB.
- 2026-12-11 10:05 WIB: **Ep036 rescue try 1 passed every check but was parked on a scoring gap; try 2 started.**
  Run 48696519364: voice, loudness (-13.9 LUFS / -1.9 dBTP), facts, owner rules Q1-Q11, story/scene checks and every
  frame the workflow measured PASSED (the picture fix worked). The only failure: cloud Claude's scored key frames
  had a 4.1 s gap (0.4-4.5 s; max 3.6 s), and with its rebuild count at 2 verify parked it. Nothing was released.
  - Fix (test first, gate-selfcheck): `node ci/gate-check.mjs` runs verify's own scoring rules on result.json; CLOUD_RULES
    makes cloud Claude run it before finishing, so a missing frame is scored instead of parking a good video.
  - Try 2 (door, 0 Gemini requests, no rebuild): the note tells Claude to reuse or re-render the same video, score one
    more frame at ~2.5 s and run the self-check. Ready ~11:00 WIB, for today's 19:30 slot.
- 2026-12-11 09:25 WIB: **Items 2-4 of the 11 Dec prompt built (tests first, committed; pushed after the rescue run).**
  - Item 2, gate tuning: story-check now writes each scene's start time (data/epNNN-cuts.json); a frame the
    workflow samples inside a 0.5 s transition (cut +/- 0.25 s) that fails ONLY on contrast is judged by the settled
    frames 0.2 s before and after the transition instead. A flat background still fails, and so does a frame outside the
    window: Ep036's 25.5 s frame (0.41 s after its cut) would still have failed, correctly. CLOUD_RULES: Claude scores
    settled frames. Test gate-transition. Undo: `git revert` the commit.
  - Item 3, spare voice A: compilations already never take voice A below 2 days of stock (the workflow passes
    --stock-days 0); now they also take no voice B while FAKTA_VOICE_B is off. The door refuses a FaktaMantra TEST run
    while fewer than 2 days are queued ahead (--force overrides). Round 2 with STOCK on already gives spare voice A to
    a stock episode after the daily (4 + 4 + 2 reserve). Door bug found and fixed: for FaktaMantra it counted voice B's
    quota ("6 of 10 left" while voice A had 0); it now counts voice A while voice B is off. Tests
    fakta-spare-voice, door-fakta-quota.
  - 12 Dec: after the 15:00 WIB reset the hourly catch-up starts the next episode (Ep037) with voice A; expectation
    recorded (queued by 12 Dec 15:00 WIB), so the hourly doctor alerts early.
  - Item 4: STOCK is "on" again (door, read back).
- 2026-12-11 09:15 WIB: **Ep036 same-day rescue for TODAY 19:30 (owner 11 Dec prompt, item 1).** Run 48696519364
  (door, 09:13; resumes Ep036, 0 Gemini requests; expectation: queued for 19:30 by 17:30 WIB).
  - What failed on 10 Dec: NOT the cross-fades. The two sampled frames (25.5 s, 28.5 s) sit 0.16 s AFTER the 0.5 s
    transitions, in the first second of the next scene, which was still almost empty: a dimmed dark map with only
    the outline (reveal scene, the coast line had not started unrolling) and a dark backdrop with no bar yet
    (numbers scene). I reproduced the cloud numbers locally with the gate's own formula (24.4 and 18.8 vs 25/19).
  - Fix (src/episodes/Ep036.tsx, picture only): the unroll line and its ticks start with the scene, no dim layer,
    an extra contrast overlay, the Sulawesi shape filled gold; the Sulawesi bar is a third grown from the first frame,
    brighter backdrop, light contrast overlay, Cambodia outline with its pill. Measured locally on 13 frames 25.2-32.5 s:
    lowest 32.3 (min 28), the two failing frames now 34.6 and 37.7; scene-check and story-check pass.
  - The state file gives Ep036 one fresh try (maintainer note: resume at the render, 0 Gemini requests, full gate
    fresh). Dispatched through the door after the push; if it passes it is queued for today 19:30 WIB (its slot).
    If it fails again it is parked and 12 Dec comes from the 15:00 WIB voice A reset (item 3).
  - **My miss last night:** the 23:30 push and this rescue were planned for 23:30-00:00, but my watcher ended
    and I did not act until the owner's prompt this morning. So nothing ran overnight, and the waiting fixes
    (voice B off, door options, no background tasks in cloud Claude, fact-post check) were only pushed at 09:10.
- 2026-12-10 (summary; details in git history of this file and PROJECT_LOG): 11 Dec was missed. Ep034 was parked
  after two voice B ad-lib failures (the daily fired 12:06, before voice A's reset). Ep035 (voice A) stopped once
  because cloud Claude put the voice take in the background (fixed: background tasks and Monitor off in every cloud
  Claude step), then parked after voice A cut off words at the line joins. Ep036 (voice A, 4 requests) failed the
  gate on 2 frames (above). Voice B is off as the automatic fallback (FAKTA_VOICE_B=off; trim fix built, proof on
  non-urgent work only). The "fact post MISSED" was my own false alarm (posted 10:38); the doctor now checks the
  real record. The door now refuses unknown options (`--dry-run` had started a real run).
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
- 2026-12-11 ~09:00 WIB (owner, via planning chat): "Rescue Ep036 (Sulawesi) TODAY ... Fix those transitions
  (brighter cross-fade or a cut instead of a dark dip), re-render (0 Gemini requests), re-check ... queue it for
  TODAY's slot via the same-day rescue (or 12 Dec ...). Dispatch through the door now." 2: gate tuning, frames in the
  middle of a transition do not fail on contrast by themselves (test first). 3: 12 Dec after the 15:00 reset; until
  2 days of stock, every spare voice A request goes to stock/emergency before compilations or tests. 4: STOCK "on".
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
- (owner, 11 Dec ~09:00, no ID) Ep036 rescue / gate tuning / 12 Dec / STOCK on: PARTLY. 1 DONE (Ep036 queued for
  11 Dec 19:30, run 48701965710); 2 DONE (pushed); 3 rules pushed, the 12 Dec episode comes after 15:00; 4 DONE.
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
- Today 19:30 WIB: Ep036 publishes (check YouTube + Reels). 15:00 WIB+: the catch-up makes Ep037 (12 Dec) with voice A,
  round 2 a stock episode; I check both runs.
- 15:00 WIB reset: the 12 Dec episode with voice A (daily/catch-up), then stock/emergency with the spare requests.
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
- 10-11 Dec: first Country Flux episodes with the end CTA (Ep036 and every even number); check the card.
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
- 10 Dec: Facebook field-by-field comparison (Reel category OTHER vs ENTERTAINMENT elsewhere; last 8 Reels median 1
  play); owner chose test B.
- 9-10 Dec overnight: GitHub skipped the evening schedules; Ep033 v2 released 03:49 (cave wall fix, 0 Gemini);
  fact posts started by the hourly health job; Reels posted.json commit fixed.
- 9 Dec: Country Flux view-drop cause + title rule; subscribers part 1; voice B split fix; emergency episodes in
  round 2; compilation gate checks. 4-9 Dec: quality gate Q1-Q11, P-1208-a/b/c, reliability system, Bogor redo.

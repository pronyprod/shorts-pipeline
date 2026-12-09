# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-10 ~04:00 WIB (Thu)

## NOW
- 2026-12-10 04:00 WIB: **Ep033 v2 RELEASED and queued for 10 Dec 18:00** (fakta-Ep033-v2, run 48379917677,
  03:49 WIB): https://github.com/pronyprod/shorts-pipeline/releases/download/fakta-Ep033-v2/Fakta_Ep033.mp4 .
  All checks pass; gate 22 key frames scored, all >= 4 (lowest 4), 2 rebuilds; picture fix = the cave wall changes
  colour per scene (brown hand stencil, blue umur, blue->purple->pink Leang Karampuang reveal), longest single look
  8 s; voice A unchanged; 0 Gemini requests. Old row 38 marked REMOVED. Key frames (hook "REKOR DUNIA?! Tau gak",
  hand stencil "CETAKAN! di dinding", new tebak reveal "Leang Karampuang, umur terbaru, REKOR DUNIA!", ending
  "Kamu pernah masuk gua? SUDAH/BELUM") were sent to the owner as a picture; per-frame gate scores are not kept
  anywhere readable (only "lowest 4"): see NEXT.
- 2026-12-10 02:15 WIB: **overnight work (owner asleep: "don't wait for my answers, take the most reasonable
  reading, note it here; nothing irreversible or public-facing beyond the normal pipeline").**
  - **Ep033 redo: why it was not released.** Not a failure of the plan: GitHub fired none of tonight's episode
    crons (19:20/20:20/21:20 WIB; the last "schedule" runs came 9-12 h late, e.g. 8 Dec 09:19 and 9 Dec 06:38 WIB),
    so the 21:20 run that was to finish the redo never ran, and the catch-up skips Gemini channels between 06:00 and
    15:00. Decision (mine, reasonable reading of "finish the redo if the quota allows"): started it through the door
    with --force at 23:38 (run 48351619334). The door refused only because it budgets ~5 requests for a
    "check-needed" resume; the state file needs 1 (retake line 8, reword once if it still drags) and voice A has 2.
    Result: round 1 ran 2 h 13 min (23:38-01:52 WIB): line 8 retaken (voice A now 0 left until 15:00), voice 12/12, gate 21 key frames all >= 4, every check
    passed EXCEPT verify's picture check: "the same picture for 18.5 s (max 9 s)". Not released (correct: never a
    failed video). My look at the render: the picture does change every 2-4 s (hand stencil, laser, 67.800, stylus,
    Leang Karampuang figures, pig, labels) but all on the same brown cave wall, which the 18x32-pixel check counts
    as one look; ~39-51 s is the same figure scene with only labels changing, so a re-render with more variety is
    fair. Door fix (test first): a redo stopped ONLY by a picture/scene check needs 0 voice requests (it budgeted
    5 and refused). Retry (re-render only) started 01:57 WIB through the door (run 48379917677). (Released 03:49, above.) Round 2 skipped (round 1 unfinished): no emergency episode yet.
  - **Missed first Facebook fact post (Ep014, 19:40): cause** = the same GitHub schedule delay (fb-posts.yml's crons
    never fired once). **Fix (test first):** the hourly health job, which does run, now starts the post when one is
    due (11:00-22:00 WIB, under FB_POSTS_PER_DAY today, 4 h gap, no post run going). Pushed 01:56 WIB 10 Dec; the first post goes out when due from 11:00 WIB today.
  - **Found on the way (not reported by anyone):** the Reels job has not saved its record (ci/meta/posted.json)
    since 22 Nov: its commit line named a file that doesn't exist, git added nothing, `|| true` hid it. So no Reels
    plays/reach were ever measured after 22 Nov and the Reels safety brake had no data. Posts themselves were fine
    (12 FaktaMantra Reels went out; the Uploads sheet links stop double posts). Fixed in all 4 workflows with that
    pattern + a test.
  - **Facebook investigation (read-only audit, run 48379977866, 02:00 WIB 10 Dec): the FaktaMantra Page gets
    almost no Facebook distribution, and it is the Page, not the videos, the followers or the method.**
    - Our FaktaMantra Facebook videos ARE Reels (video_reels endpoint, facebook.com/reel/..., 12 since 19 Nov).
    - FaktaMantra Page: 0 followers; 28 days: 40 media views, 5 video views, 0 engagements. Last 8 Reels: plays
      0, 2, 0, 17, 0, 1, 7, 1 (four with ZERO plays).
    - The SAME videos on Instagram @faktamantra (7 followers): 104-508 views each (median ~175).
    - PomProds Page (same pipeline, same endpoint, only 3 followers): 235-5,137 plays per Reel; 28 days 7,870
      media views. Country Flux Page (340 followers): 467-18,681 plays per Reel; 28 days 320,345 media views,
      +347 follows. So 0 followers is not the cause (PomProds has 3 and gets hundreds per Reel).
    - Likely cause: a Page-level limit on FaktaMantra (not eligible for recommendations / a restriction on the
      Page; Reels with 0 plays are typical when Facebook shows them to nobody). The API does not show the
      recommendation status. Less likely: the Page being new with no activity; the "Education" category.
    - Proposed fixes (nothing changed yet): (1) OWNER, 2 min, only you can see it: Facebook > FaktaMantra Page >
      Professional dashboard > "Account status" (or Meta Business Suite > Account status / "Page quality"): any
      "can't be recommended" / restricted content? Also Settings > Privacy/"Page setup": country or age
      restrictions should be none; if anything is flagged, request a review there. (2) Me, read-only, next push:
      add Page settings (published, restrictions) and per-Reel status/privacy to the audit. (3) If the Page is
      clean: one small test, Reels caption in plain Indonesian without the YouTube-style "Voiceover/Music" lines,
      and compare 1 week. Fact photo posts keep going (they also show whether the Page reaches anyone).
    - Extended audit (run 48402676413, 04:00 WIB): nothing visible to the API explains it. All 3 Pages: published,
      new Pages experience, not verified; every Reel public (EVERYONE), processed and published, copyright check
      complete with no matches. Only difference: FaktaMantra Reels get content category OTHER (the Page category is
      "Education"); PomProds and Country Flux get ENTERTAINMENT. So the owner's "Account status" check is the next
      step; a cheap test after that: set the Reel content category (API field) to ENTERTAINMENT/EDUCATION.
  - **11 Dec (Ep034):** nothing queued yet. Voice A resets 15:00 WIB; from 15:00 the hourly catch-up
    starts the Fakta run (Ep034 in round 1, voice B fallback per G8 if A runs short, 2 requests per voice line
    budgeted), unless GitHub's late 21:20 cron fires first. The doctor alerts if Ep034 is not queued by 20:00 WIB
    10 Dec (expectation recorded). Emergency episode: still none; round 2 of that run makes it (owner plan).
- 2026-12-09 17:00 WIB: **[P-1209-c] items 1-3 live** (details in DONE): Country Flux view drop explained (weak
  formats and little-known pairs since 16 Nov; round 1 now Western-known pairs, no flag emoji in titles); Facebook
  fact posts on; weekly "money paths"; long-form proposal ~26 Dec.

## OWNER DECISIONS (newest first)
- 2026-12-09 ~23:30 WIB (owner, going to sleep): "work through this overnight; don't wait for my answers, take the
  most reasonable reading and note it in HANDOFF; nothing irreversible or public-facing beyond the normal pipeline
  without my OK." Tasks: Ep033 redo by 16:00 10 Dec if the quota allows (else the current one airs); why the first
  fact post was MISSED (fix, test first); cover 11 Dec (voice B per G8); Facebook investigation read-only first
  (0 followers, ~8-9 media views a day): Reels or plain video, plays per post, vs Country Flux/PomProds Pages,
  limits, Instagram plays; numbers + cause + fixes here, no big builds.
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
- 8 Dec 2026 (owner, details in DONE and PROJECT_LOG): voice policy P-1208-c (best good voice with quota, one voice
  per video, never silent); compilations: numbered titles, countdown cards, ~5-6 min, never a still card, weekly from
  12 Dec; Ep032 lesson F19.
- Standing rules (owner): no push 18:30-23:30 WIB or while an episode/Reels run is active; every change reversible and
  logged with its undo; don't break what works; owner effort zero (only logins/payments/legal); free tools only;
  watch Claude usage (stop at ~70% weekly and say so); PomProds (whatif) stays paused.

## OPEN QUESTIONS for the owner
- **FaktaMantra Facebook (2 min):** please open the Page's Professional dashboard > "Account status" (or Meta
  Business Suite > Account status) and say whether anything is "not recommended"/restricted, and whether the Page has
  country or age restrictions. Its Reels get 0-17 plays while the same videos get 100-500 on Instagram and PomProds'
  Page (3 followers) gets hundreds per Reel (NOW, audit).
- For you to click (the API cannot): (1) a channel trailer for visitors: Studio > Customisation > Layout > "Channel
  trailer for people who haven't subscribed"; we can make a 30-45 s "best moments" video for it when you want. (2)
  Community posts: 2 ready-to-paste posts per channel per week will come here (polls: "which flag next?") once the
  next part is built. (3) Banner and profile picture: no change needed for the new promise.
- Optional, not blocking: a free healthchecks.io check (secret HEALTHCHECKS_URL) would email the owner if GitHub
  stops running the health job entirely. Needs the owner's signup.

## PROMPTS RECEIVED
- (owner, 9 Dec ~23:30, no ID) overnight list: PARTLY. Done: fact-post miss cause + fix, Reels record bug, Ep033
  retry path (door fix), 11 Dec expectation. Ep033 v2 released 03:49; Facebook audit + cause in NOW. Waiting: owner's Page
  "Account status" check (OPEN QUESTIONS).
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
- [P-1206-c/d/e/g] (6 Dec): e DONE (PLANNING.md first, never edited); g DONE (Fakta 75/25 scene vs old format,
  weekly review 2e); d PARTLY (ci/yt-upload.mjs; left: Zapier fallback, UPLOAD_PATH for Shorts); c PARTLY (Country
  Flux cast + take live; left: Community posts, FaktaMantra items 2-4). Coordination rule + HANDOFF: done.

## NEXT
- Keep the gate's per-frame scores (checks.gate) with each delivery (PROJECT_LOG or a file) so the owner's
  "4 key frames with gate scores" can be answered exactly (today only "22 frames, lowest 4" is kept).
- Round 2 after a DELIVERED redo skips as "first-failed" (run 48379917677: "the first episode did not deliver"):
  proposal, test first: a delivered redo counts as delivered, so round 2 makes tomorrow's episode / the emergency
  episode. Not changed tonight (Claude weekly 90% until 16:00 WIB 10 Dec; the live runs come first).
- 11 Dec after Ep034's GATE line: switch the FaktaMantra CTA on; pick the first pair topics; comment replies.
- 10-11 Dec: first Country Flux episodes with the end CTA (Ep036 and every even number); check the card.
- 10 Dec 18:00 WIB: Ep033 v2 publishes; check that only v2 goes public (a scheduled v1 upload is unscheduled by
  youtube.mjs/doctor oldRedoUploads; the doctor reports any duplicate).
- 10 Dec 11:00-22:00 WIB: first FaktaMantra Facebook fact post (Ep014) through the health job; check it on the Page.
- 10 Dec from 15:00 WIB: Fakta Ep034 for 11 Dec (catch-up), the first daily under the gate; check its GATE line.
- Facebook audit numbers -> NOW (cause + proposed fixes), then the owner decides on any change.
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
- 9 Dec 2026 17:00 [P-1209-c]: Ep001-010 ~19,000 views/~43 subs per video; from 16 Nov ~1,000-5,000 (paused
  formats, then pairs like Mali/Ghana 2,437); hits with Western-known flags (Mexico/Italy 26,481, Denmark/Norway
  18,489); Shorts feed 95% before and after (no penalty). 12 new pairs #98-#109; titles object emoji (verify warns).
  Fact posts: frame at the episode's question + caption from its script, oldest first from Ep014; FB_FACT_POSTS on.
- 9 Dec 2026 14:45: [P-1209-b] subscribers part 1 live: playlists (CF "Flag Family", "Flag Twins"; Fakta 4), About
  texts and sections, end-CTA A/B (Country Flux live from Ep036, even numbers; FaktaMantra off until Ep034 passes the
  gate), Uploads column U "Subs per 1,000 views", Reels captions name the handle; real numbers then: Country Flux 371
  subs, 293,030 Shorts views in 90 d; FaktaMantra 78 subs.
- 9 Dec 2026 11:50: voice B split fixed and proven on a real take (its own prompt without spoken directions, cut in
  the real pause, burst + noise-floor fixes; voice A unchanged); emergency Fakta episodes in round 2 while fewer than
  2 exist (voice B first); Fakta compilation takes no voice until 1 exists; machine gate checks in the compilations.
- 4-9 Dec 2026 (details in PROJECT_LOG and this file's git history): 9 Dec quality gate Q1-Q11 + Ep033 resume;
  8 Dec P-1208-a/b/c (3.8 fallback, stock gate, F11-F20, compilations v1-v3 + weekly from 12 Dec, voice policy G8,
  Country Flux cast live); 4-7 Dec reliability system (doctor, check.sh, door, auto-fix, OWNER_RULES), Bogor Ep030
  redo, FAKTA_SCENES live, voice A kept.

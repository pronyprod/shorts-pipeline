# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-10 ~08:25 WIB (Thu)

## NOW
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
- 2026-12-10 08:15 WIB: **FaktaMantra Facebook, field-by-field comparison (owner: Page is clean, Recommendations
  ACTIVE, monetization eligible, no restrictions).** Read-only audit run 48446943864 + the Reels files.
  - SAME on all three Pages: endpoint (video_reels, one code path, system-user token), Reel published/public
    (EVERYONE), 1080x1920 30 fps H.264 + AAC 48 kHz, 11 auto thumbnails (one preferred), caption 235-340 chars with
    2-5 hashtags and "Voiceover: AI", title = YouTube title, posted to Instagram in the same run, crossposting
    eligible, new Pages experience, not verified, profile picture + cover set, Instagram linked.
  - DIFFERENT: (1) **Page category "Education"** -> every FaktaMantra Reel gets content category **OTHER**;
    PomProds and Country Flux ("Arts and entertainment") get **ENTERTAINMENT** (Facebook has no "education" Reel
    category). (2) Language: Indonesian vs English. (3) Time: FaktaMantra Reels all went out 18:00-22:00 WIB;
    PomProds/Country Flux mixed (their evening Reels still get 746-19,027 plays, so time alone isn't it).
    (4) Length 40-46 s (PomProds 45-54 s, so not length). (5) Bitrate 4.9 Mbps vs ~2 Mbps (harmless).
  - Numbers stay: FaktaMantra last 8 Reels 0, 2, 0, 17, 0, 1, 7, 1 plays (28 d: 40 media views); same videos on
    Instagram 104-508 views; PomProds (3 followers) 235-5,137; Country Flux 746-19,027.
  - **Proposed tests (owner chose B first, ~08:20; A only if B doesn't clearly help):**
    - **Test A (owner, 1 Reel by hand, today):** after Ep033 v2 airs (18:00), post its Reels file from Meta
      Business Suite as a Reel on the FaktaMantra Page (file:
      https://github.com/pronyprod/shorts-pipeline/releases/download/fakta-Ep033-v2/Fakta_Ep033-reels.mp4 ; caption
      in OPEN QUESTIONS). I mark Ep033's Facebook cell in the Uploads sheet first so the pipeline does not post it
      too (Instagram still goes automatically). Read at 24/48 h: plays >> 17 -> the API path is the problem for
      this Page; ~0 again -> Page/category/audience.
    - **Test B (pipeline, small):** the next 5 FaktaMantra Reels are published with content category
      ENTERTAINMENT (one field on the API call, tried as a draft first); compare plays at 48 h with the last 8
      (median 1). Undo = remove the field. Alternative the owner can do instead: add "Arts and entertainment" as a
      second Page category (Page settings) and keep Education.
  - Daily fact photo post: keeps running (first one due after 11:00 WIB today via the health job; doctor checks).
- 2026-12-10 04:00 WIB: **overnight list done** (details in DONE and PROJECT_LOG): Ep033 v2 released 03:49 and
  queued for 10 Dec 18:00 (gate 22 frames all >= 4; link + key frames sent to the owner); fact-post miss fixed (health
  job starts it; first post due after 11:00 today); Reels record bug fixed; Ep034 for 11 Dec from the 15:00 WIB
  catch-up (doctor alerts if not queued by 20:00).
- 2026-12-09 17:00 WIB: **[P-1209-c] items 1-3 live** (details in DONE): Country Flux view drop explained (weak
  formats and little-known pairs since 16 Nov; round 1 now Western-known pairs, no flag emoji in titles); Facebook
  fact posts on; weekly "money paths"; long-form proposal ~26 Dec.

## OWNER DECISIONS (newest first)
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
- For you to click (the API cannot): (1) a channel trailer for visitors: Studio > Customisation > Layout > "Channel
  trailer for people who haven't subscribed"; we can make a 30-45 s "best moments" video for it when you want. (2)
  Community posts: 2 ready-to-paste posts per channel per week will come here (polls: "which flag next?") once the
  next part is built. (3) Banner and profile picture: no change needed for the new promise.
- Optional, not blocking: a free healthchecks.io check (secret HEALTHCHECKS_URL) would email the owner if GitHub
  stops running the health job entirely. Needs the owner's signup.

## PROMPTS RECEIVED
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
- [P-1208-a] done (8 Dec 15:05 WIB): A1 3.8 fallback, A2 tests wait for 2 days of stock, A3 stock episode from spare
  quota, B1-B6 rules + machine checks (F11-F16), Ep031 script-only dry run in NOW. Waiting: first real run, owner verdict. (from the planning chat)
- [P-1206-c/d/e/g] (6 Dec): e DONE (PLANNING.md first, never edited); g DONE (Fakta 75/25 scene vs old format,
  weekly review 2e); d PARTLY (ci/yt-upload.mjs; left: Zapier fallback, UPLOAD_PATH for Shorts); c PARTLY (Country
  Flux cast + take live; left: Community posts, FaktaMantra items 2-4). Coordination rule + HANDOFF: done.

## NEXT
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
- 9-10 Dec 2026 overnight (owner asleep): GitHub fired none of the evening episode/fact-post schedules (9-12 h
  late). Ep033 redo: forced start 23:38; round 1 failed only the "same picture 18.5 s" check (brown cave wall);
  door fix (redo stopped only by a picture check needs 0 voice requests, test); re-render 01:57-03:49 released
  fakta-Ep033-v2 (https://github.com/pronyprod/shorts-pipeline/releases/download/fakta-Ep033-v2/Fakta_Ep033.mp4),
  cave wall colour per scene, 0 Gemini requests. Fact post: hourly health job starts it when due (fbPostDue, test).
  Reels job never committed posted.json after 22 Nov (git add of a missing file hidden by `|| true`): fixed in 4
  workflows + test. Round 2 skipped as "first-failed" after the delivered redo (proposal in NEXT).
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

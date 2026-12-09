# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-09 ~14:45 WIB (Wed)

## NOW
- 2026-12-09 14:45 WIB: **[P-1209-b] subscribers: first part built, tested and LIVE; [P-1209-c] not started.**
  - **Cleanup (0):** the half-finished edits the remotion-studio session left were reviewed. Kept: the CTA rules and
    A/B decision, the growth report, the Country Flux CTA card, the FaktaMantra FollowCta, the subs-per-1,000 column,
    7 tests. Fixed: the upload description called a function that did not exist (every delivery would have failed);
    a growth-check crash would have stopped a delivery. Nothing of it had touched YouTube (only read-only Analytics).
  - **Live numbers (API, 9 Dec):** Country Flux **371 subscribers** (not ~500), Shorts views 90 d 293,030 (2.9% of
    10M), long-form watch hours 0 of 4,000; last week +37/-12, 0.8 subs per 1,000 views (week before 2.3).
    FaktaMantra **78 subscribers**, Shorts 90 d 83,123, 0.5 subs per 1,000 views. Best converters: CF 2.5-3.3 per
    1,000, Fakta 1.1-2.7. No new OAuth scope needed (the logins already allow playlists, sections, replies).
  - **Playlists made (item 4)** and the 58 past Shorts sorted into them: Country Flux "Flag Family 🏳️ Guess the Flag"
    (21), "Flag Twins 👯 Spot the Twin" (4); FaktaMantra "Indonesia vs Dunia" (14), "Sejarah yang Gak Diajarin" (5),
    "Kenapa? Jawabannya Bikin Kaget" (6), "Fakta Alam & Rekor Indonesia" (8). Made when they get a first video:
    "Misteri Nusantara (legenda & horor)", "Flag Family Compilations", "Kompilasi FaktaMantra". New videos are added
    automatically after every comment run (youtube.yml); every new description gets a "▶ All Flag Family episodes:
    <playlist>" line.
  - **Channel pages:** new About texts ("A new flag family every day." / "Fakta Indonesia yang bikin kaget, tiap
    hari.") with the schedule; sections: popular uploads + the series playlists. Old texts saved
    (ci/stock/channel-page-backup-*.json; undo `node tools/yt-local.mjs channel-page restore`).
  - **End-CTA A/B test plan (item 1):** even episode numbers get a 1-1.5 s follow moment at the very end (after the
    last round / the question, before the loop fade), odd numbers none. Country Flux: the kid says "Follow for more!"
    with "NEW FLAG FAMILY EVERY DAY" + a FOLLOW button (on the "our take" card when there is one: no extra length);
    rendered and checked on Ep034/Ep035 data (stills in ci-out/cta-test-sheet.png, local). **LIVE for Country Flux
    from Ep036** (ci/stock/growth.json). FaktaMantra ("Follow biar gak ketinggalan!", last line of the same Gemini
    take + FollowCta) is built but OFF until Ep034 passed the gate (not two new things in one night). After 14 days
    and 6+ videos per arm the weekly review keeps the winner automatically: more subs per 1,000 views AND median views
    not more than 15% lower. A CTA that differs from the plan never stops a delivery (reported only).
  - **Measuring (item 2):** Uploads column U "Subs per 1,000 views" (filled by the daily track job), the weekly review
    gets a "Growth to monetization" part (progress bars vs 1,000 subs / 10M Shorts / 4,000 h and the 1 Feb 2027 rules)
    and orders the banks by views AND subscribers (WEEKLY_REVIEW 2i).
  - **Reels (item 6):** every IG/FB caption gets "A new flag family every day on YouTube: @countryflux" / "Lanjut tiap
    hari di YouTube: @faktamantra" (no links). The pinned comment already has a follow line + the next episode.
  - **Series names (item 3):** Country Flux "Flag Family" + "Flag Twins"; FaktaMantra "Indonesia vs Dunia",
    "Sejarah yang Gak Diajarin", "Misteri Nusantara". Shown through playlists and description lines now. A "#N" in
    Shorts titles is built but OFF: the weekly long-form is already "Flag Family #N", so numbered Shorts would clash.
  - **Cliffhanger pairs:** rule built (one pair a week per channel, never on a timely or old-format slot): first
    slots Country Flux Ep043/Ep044, FaktaMantra Ep038/Ep039. OFF until the topics are picked from the banks.
  - **Ep033 redo moved to 16:40 WIB** (door; was 15:05): this session had used 81% of the Claude 5-hour window,
    which the cloud runs share; it resets 16:30. The deadline (16:00 WIB 10 Dec) is unchanged.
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
- P-1209-c arrived cut off (it ends at "Long-form watch hours are the"): please resend the rest; nothing of P-1209-c
  is started yet.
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
- [P-1209-c] (9 Dec ~14:00) monetization strategy: NOT STARTED (the prompt arrived cut off; after P-1209-b).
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
- 10 Dec after Ep034's GATE line: switch the FaktaMantra CTA on; pick the first pair topics; comment replies.
- 10-11 Dec: first Country Flux episodes with the end CTA (Ep036 and every even number); check the card.
- 9 Dec 16:40 WIB: Ep033 redo run (door schedule, moved from 15:05); check it against the gate, send the owner the
  link + 4 key frames.
- 9 Dec 21:20 WIB: daily Fakta Ep034 for 11 Dec: the first under the gate; check its GATE line. Round 2: the first
  emergency episode (voice B); report here when it exists (ci/stock/emergency.json).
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

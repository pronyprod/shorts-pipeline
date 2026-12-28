# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-28 ~11:15 WIB (Mon)

## NOW
- 2026-12-28 11:10 WIB: **Long-form test "Flag Family explained": both episodes built and uploaded PRIVATE, waiting for
  the owner's OK before anything goes public (L1).** lf001 "Why So Many Flags Look Like the Dutch Flag | Flag Family
  Explained" (6:20) https://www.youtube.com/watch?v=_HRlL7_L09I ; lf002 "Why the Nordic Countries All Have a Cross on
  Their Flag | Flag Family Explained" (6:28) https://www.youtube.com/watch?v=2-b5LttxC0Q . Both private, no publish
  time, read back. Built on the laptop with free tools only (Kokoro voice, the scene library, our countryballs for the
  closing quiz, YouTube Audio Library music; 0 Gemini requests). Every flag fact checked against a source; the sources
  are in each description. Code: ci/longform.mjs (check/build/upload; upload is private only and recorded in
  countryballs-video/longform/uploads.json so it never happens twice), rules longformScriptProblems. Found on the way and
  fixed with tests: the flag-name check read "Serbia" as an old code; a music track's silent tail made a gap at the
  loop point; a map country the scene library cannot draw now fails the script check.
- 2026-12-28 08:45 WIB: **Weekly review 27 Dec: DONE (rerun).** The Sunday run (52078754299) failed at the
  allowed-files check; the autofix (7f502e9) fixed the instructions but nothing restarted it. The door now has
  `dispatch review` (pre-flight: no review/episode/Reels run, no Claude limit; test 2026-12-28-weekly-review-rerun-door);
  rerun 52202584589 succeeded at 08:36 (commit "weekly review 2026-12-28"). Claude usage at the start: 5 h 19%, weekly 11%.
  Verdicts: (1) **Long-form proposal** (proposal only, waits for the owner): "Flag Family explained", original 6-10 min
  Country Flux deep dives, one flag family per video, 3 acts; test 2 episodes (Netherlands family, Nordic cross) at
  07:30; win = 50% avg viewed and 1,000 views at 7 days, or 10+ watch hours in 14 days; stop = both under 25% or under
  200 views. (2) **Cast beat stays:** 6 cast episodes median 2,050.5 views vs 1,860 for 7 no-cast (drop rule not met).
  (3) **End CTA (Country Flux) not decided** (needs 6 videos per side): CTA 5 videos, 2.4 subs per 1,000 vs 1.7, median
  views 1,844 vs 2,073; early sign it converts. FaktaMantra CTA test is off.
- **Ep042 (new, 9Qf4tA1z7-g):** public since 26 Dec 18:00, 1,416 views after ~38 h (28 Dec 08:30 WIB): not 0, so
  no investigation needed. The official 48 h number comes 28 Dec 18:00.
- Doctor: 3 old failed runs listed, all recovered (weekly review rerun ok; health 503 once; daily resumed, Ep056 queued
  29 Dec, Ep055 parked). FaktaMantra has 1 day queued + 1 emergency episode.
## OWNER DECISIONS (newest first)
- 2026-12-28 ~09:00 WIB (owner): "Ya, bangun 2 episode uji 'Flag Family explained' (Belanda, salib Nordik). Syarat: (1)
  upload private dulu, kirim linknya, tunggu OK saya sebelum publik; (2) episode harian dan stok FaktaMantra tetap
  prioritas; (3) hanya tool gratis, ikuti jam larangan push, stop di ~70% usage mingguan; (4) jangan tiru karakter,
  lelucon, atau musik channel lain; cek fakta benderanya dari sumber; (5) pakai kriteria berhasil/berhenti yang kamu
  usulkan." Now OWNER_RULES L1-L5.
- 2026-12-23 ~08:15 WIB (owner): "Ep042 (0 views): yes, set the old video private and upload it again once as a new video
  with a fresh title and hook, at a normal FaktaMantra slot, through the direct API path. Log it; if another video gets
  0 views, investigate the cause instead of re-uploading."
- 2026-12-21 ~08:25 WIB (owner, back after a week off): 1 FaktaMantra 22 Dec today, "then rebuild stock to 2 days and the
  first emergency episode before any compilation or test uses voice quota". 2 "Switch ALL channels to the direct YouTube
  API upload path ... with Zapier only as a fallback; prove it on the next real episode of each channel and confirm no
  video is uploaded twice." 3 Vary the picture "at least every ~7 s by design ... Keep the 9 s rule." 4 Facebook test B:
  "If not clearly better, stop investing in the FaktaMantra Facebook Page (keep the automatic Reels/fact posts running
  at zero effort)". Outcome: not better, so STOPPED (test A is not run either).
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
- Long-form: the 2 private videos (links in NOW 28 Dec 11:10): OK to make them public, and at which slot? (Proposal:
  07:30 WIB on two different weekdays, no Short of the same topic that day.) Nothing goes public without this OK.
- For you to click (the API cannot): (1) a channel trailer for visitors: Studio > Customisation > Layout > "Channel
  trailer for people who haven't subscribed"; we can make a 30-45 s "best moments" video for it when you want. (2)
  Community posts: 2 ready-to-paste posts per channel per week will come here (polls: "which flag next?") once the
  next part is built. (3) Banner and profile picture: no change needed for the new promise.
- Optional, not blocking: a free healthchecks.io check (secret HEALTHCHECKS_URL) would email the owner if GitHub
  stops running the health job entirely. Needs the owner's signup.

## PROMPTS RECEIVED
- (owner, 28 Dec ~09:00, no ID) build the 2 long-form test episodes: DONE up to the owner's OK (both private, links
  sent); public + the 7/14-day measurement wait for the OK.
- (owner, 28 Dec ~08:25, no ID) status check: weekly review rerun DONE, verdicts in NOW; Ep042 48 h views: 1,416 at
  ~38 h, not 0; HANDOFF updated.
- (owner, 23 Dec ~08:15, no ID) Ep042 re-upload: DONE (old private; new 9Qf4tA1z7-g scheduled 26 Dec 18:00).
- (owner, 21 Dec ~08:25, no ID) five items after the week off: DONE. 1 stock + emergency Ep048. 2 direct upload proven on
  Country Flux and FaktaMantra (PomProds paused). 3 DONE. 4 DONE (stopped).
- (owner, 11 Dec ~09:00, no ID) Ep036 rescue / gate tuning / 12 Dec / STOCK on: DONE.
- (owner, 10 Dec ~19:20, no ID) urgent 11 Dec: DONE except the voice B proof (still off, non-urgent).
- (owner, 9 Dec ~23:30, no ID) overnight list: PARTLY. Done: fact-post miss cause + fix, Reels record bug, Ep033
  retry path (door fix), 11 Dec expectation. Ep033 v2 released 03:49; Facebook audit + cause in NOW. Owner's Page check:
  clean (10 Dec).
- [P-1209-b] (9 Dec ~14:00) subscribers: PARTLY. Done: cleanup of the misplaced session's edits, items 1 (CTA A/B,
  Country Flux live), 2 (subs per 1,000 + growth report), 4 (playlists, sections, About), 6 (Reels line, playlist in
  descriptions), 7 (weekly review part). Left: FaktaMantra CTA switch-on, cliffhanger pair topics, comment replies
  (item 5: needs Claude per day; plan: max 10 per channel per day in the comment job), Community posts, trailer.
- [P-1209-c] (9 Dec ~14:00, rest resent ~16:40) monetization strategy: PARTLY. Done: item 1 Country Flux view drop
  (cause + Western-known round 1 + title rule). Left: long-form proposal written 28 Dec (waits for the owner's yes),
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
- After the owner's OK: publish lf001/lf002 at the agreed slots (laptop: tools/yt-local.mjs, status only); then
  measure per L5: 7 days (average % viewed, views) and 14 days (watch hours). Win = 50% + 1,000 views at 7 days or 10+
  watch hours in 14 days; stop = both under 25% or under 200 views.
- 28 Dec 18:00: Ep042 (new) official 48 h views (1,416 at 38 h).
- 29 Dec: FaktaMantra format mix 3 weeks complete (scenes 1,139 vs old 1,160 median); next review decides.
- CTA A/B: decided automatically once 6 videos per side have numbers.
- Voice B proof (non-urgent): cached Ep034 voice B takes through the new trim (0 requests), then one voice B test
  take; report to the owner before FAKTA_VOICE_B=on. Ep034 (parked) gets its voice A repair only when tomorrow is
  covered (one per day, dropped after 3 days).
- Keep the gate's per-frame scores (checks.gate) with each delivery (PROJECT_LOG or a file) so the owner's
  "4 key frames with gate scores" can be answered exactly (today only "22 frames, lowest 4" is kept).
- Round 2 after a DELIVERED redo skips as "first-failed" (run 48379917677: "the first episode did not deliver"):
  proposal, test first: a delivered redo counts as delivered, so round 2 makes tomorrow's episode / the emergency
  episode. Not changed tonight (Claude weekly 90% until 16:00 WIB 10 Dec; the live runs come first).
- Compilations: scored key frames (gate items 7) are not yet in the compilation build; machine checks are.
- Planning chat (PLANNING.md): after the Bogor approval, next are FaktaMantra 2/day (gate counting) and P-1206-c
  items 2-4 for Fakta; waiting for a prompt.
- P-1208-b item 1: after a few episode runs with the "where Claude spent it" table, move the code-able steps out of
  Claude and report the cost per episode before/after.
- First Fakta episode under F20 (Ep034 by rule, Ep035 machine-checked): check its key moments.
- Add a doctor check: an unfinished NON-redo episode vs its publish slot (deadline), like the redo check.

## DONE (older; full text with undo steps in shared/PROJECT_LOG.md and this file's git history)
- 21-23 Dec: direct YouTube upload proven on Country Flux and FaktaMantra (each daily once, Zapier only fallback);
  stock + first emergency episode (Fakta Ep048); Ep042 re-uploaded once (old private, new 9Qf4tA1z7-g; rule G10).
- 10-11 Dec: 11 Dec was missed at first (voice B ad-libs parked Ep034, Ep035 parked on cut words), then rescued the same day
  with Ep036; transition frames are judged by their settled neighbours; spare voice A goes to stock before tests and
  compilations; voice B off; STOCK on. Facebook test B set up (10 Dec) and read out (21 Dec, see NOW).
- 10 Dec: Facebook field-by-field comparison (Reel category OTHER vs ENTERTAINMENT elsewhere; last 8 Reels median 1
  play); owner chose test B.
- 9-10 Dec overnight: GitHub skipped the evening schedules; Ep033 v2 released 03:49 (cave wall fix, 0 Gemini);
  fact posts started by the hourly health job; Reels posted.json commit fixed.
- 9 Dec: Country Flux view-drop cause + title rule; subscribers part 1; voice B split fix; emergency episodes in
  round 2; compilation gate checks. 4-9 Dec: quality gate Q1-Q11, P-1208-a/b/c, reliability system, Bogor redo.

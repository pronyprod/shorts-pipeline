# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-09 ~00:25 WIB (Wed)

## NOW
- 2026-12-09 00:25 WIB: **push done.** Everything is on origin/main: P-1208-b items 2-3 (local 1449741, pushed at
  23:31 as 614b7c6 after the rebase, same changes), compilation v3 + P-1208-c (55bcc88), YouTube 5xx retry (11f47dc).
  check.sh passed (scan clean, 75 tests); no episode/Reels run was active (only the hourly Keeper). The Tests run on
  11f47dc passed. Doctor: 5 PROBLEM lines, all from 8 Dec and explained: Tests 48020177970 (fixed, later runs pass),
  tracking 48072697041 (one YouTube HTTP 500, retry added), two morning tracking runs (fixed earlier), Daily episode
  48020225240 (Ep033 verify stop; its expectation is met by the next successful episode run, due 19:30 WIB today).
  The compilation expectation is back (exp-mxex2dvt, Sat 12 Dec 13:30 WIB).
- 2026-12-08 22:30 WIB: doctor follow-up: the 20:40 tracking failure was one YouTube HTTP 500; YouTube API calls now
  retry a server error twice (test first). Everything is committed locally; the push waits for 23:30 WIB, then the
  compilation expectation is re-added.
- 2026-12-08 22:30 WIB: **compilation v3 + P-1208-c voice policy** (owner verdict on v2: "very good, two changes").
  K8 title = numbered series + hook ("Flag Family #1: Countries That Secretly Look Related"; counter in
  ci/compilation-series.json, only published ones count), K9 countdown card before every clip (~1 s, the clip's first
  frame blurred, a big "#N" pops in, whoosh/pop, music runs on, no voice). Country Flux rebuilt: 4:19, all checks pass
  (cards 1.0 s each, no music gap over 1 s, -14.2 LUFS, extras 13-15 s); PRIVATE test 0bZlzdEOfk0, link sent.
  **Weekly Country Flux compilation is LIVE from Sat 12 Dec** (owner: live if it passes the checks and only these two
  things changed): .github/workflows/compilation.yml, Saturday 10:30 WIB build (Shorts Thu..Wed), Claude writes only
  script.json (ci/COMPILATION.md, `compilation.mjs check`), upload private with publish 18:00 WIB, then `record`
  (series +1, facts told -> shared/COMPILATION_FACTS.md). Variable COMPILATIONS=countryballs set via the door;
  expectation: the 12 Dec run succeeds by 13:30 WIB (hourly doctor; dropped at 22:10 and re-added after the push,
  because the doctor stopped on the 404 of the not-yet-pushed workflow; fixed: a 404 now means "not met yet",
  rules.mjs runOkMet, test first; new `dispatch drop --id`). The workflow is pushed after 23:30 tonight; its
  first real run is Saturday (no cloud dry run before; a manual private test run can be started any time).
  **P-1208-c:** every Fakta video (daily, stock, compilation, test) falls back to voice B (3.8) when voice A is short
  while PomProds is paused; when both are short the one with more left; every video's voice logged in
  voice-models.json (OWNER_RULES G8, 4 tests). **FaktaMantra compilation test** (voice B, 3.1 had 2 requests left):
  "Kompilasi FaktaMantra #1: Pulau Kecil yang Penduduknya Lebih Banyak dari Rusia", 7 clips + 3 voiced extras (Papua
  has 1,000+ languages vs Turkey; Toba's ash reached India; Java has more people than Russia). 5 voice B requests used
  (5 left today for tomorrow's daily episode). Built 5:48 (7 clips with countdown cards, extras 14.4/13.4/10.8 s,
  -14.0 LUFS, peak -1.8 dB, all checks pass); PRIVATE test D-FIGbXvtvg uploaded 22:20, link sent, waiting for the
  verdict (a weekly FaktaMantra compilation needs the owner's yes, like Country Flux). Found and fixed on the way: voice B single-line re-takes end with a
  noise burst (with a dropout) after the last word, which failed the join check; make-voice now cuts it
  (voice-clean cutTrailingBurst, test first; 178 older voice A lines untouched).
- 2026-12-08 21:00 WIB: **compilation v2** after the owner's verdict on the first private tests ("not good enough to go
  weekly yet"; weekly workflow stays OFF until approved). Rules K1-K7 in OWNER_RULES (hype intro max ~5 s, no talk about
  views, ~5-6 min, optional VOICED 10-15 s extras with scene-library visuals and every named flag on screen, music
  never stops, extras pass the WOW rules, Fakta never silent) with machine checks (ci/rules.mjs, 9 tests). Country Flux
  rebuilt: 4:12, 7 voiced extras of 13-15 s (fakta-video CompilationExtra, wide: scene in the middle, named flags big
  left, key words right), all checks pass (no music gap over 1 s, -14.2 LUFS). PRIVATE test pJGU0A7HvIA (21:12),
  link sent; waiting for the verdict. 4:12 not 5-6 min: the week has only ~2.5 min of CF Shorts and padding is out
  (K2). FaktaMantra waits until its quota allows a voiced version. v1 tests A8NVMPIcEZE/kdAeKO6Xftg stay private.
- 2026-12-08 20:00 WIB: P-1208-b. **Item 3 built (local, pushed after 23:30):** until FaktaMantra held 3+ days of
  stock for 3 days in a row, all spare quota builds Fakta stock (the spare-quota stock round now runs up to 3 days, was
  2). The daily health check counts the days in a row and shows it; on the 3rd day it logs READY and opens one issue
  asking the owner. Nothing switches on by itself. **Item 2:** the compilation builder (ci/compilation.mjs), the direct
  upload (ci/yt-upload.mjs) and both test compilations are made locally (Country Flux ~9 min with Kokoro narration,
  FaktaMantra 9:50 with on-screen text because Fakta stock is under 2 days). PRIVATE test uploads done 19:54/19:59:
  Country Flux A8NVMPIcEZE (9:10, Kokoro), FaktaMantra kdAeKO6Xftg; links sent to the owner, waiting for the verdict.
  Guard added: a video over 3 min is never matched to a Short's Uploads row (comments, 48 h numbers).
  Comment job: the two morning failures were the old private Bogor Ep030 upload matched (runs before the 09:45 fix and
  before the redo went public); the 18:11 run commented on the redo; tonight's runs are green (no fix needed).

## OWNER DECISIONS (newest first)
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
- 2026-12-08 ~15:35 WIB: "Leave the Ep032 run to the cloud doctor meanwhile; check its result when the laptop is back
  (~18:00) and update HANDOFF." Laptop hours corrected in PLANNING.md (weekdays on 08-16 and 18-06 WIB).
- 2026-12-08 ~15:20 WIB: "Yes, use it": the Ep031 rewrite is the content level the owner wants. Two rule notes: (1) WOW
  facts must be new to the channel: check them against all earlier FaktaMantra episodes (titles, scripts, banks);
  reusing a winner TOPIC is fine, reusing its WOW fact is not unless a clearly new fact is added (the Monaco twin was
  Ep018, a winner); (2) years spoken in full ("tahun 1952", not "tahun lima puluh dua") unless the decade is obvious
  from the line. -> OWNER_RULES F17, F18 with machine checks.
- 2026-12-08 ~10:00 WIB: "Yes, go live": the Country Flux cast (test Ep032/Ep033) goes live in 1 of the 2 daily videos
  for 2 weeks (P-1206-c item 5).
- 2026-12-07 ~20:50 WIB: "Let it run": Fakta Ep031 (8 Dec 18:00) is re-taken tonight as it is ("lho" in the hook);
  F9 applies from Ep032 on (after the 8 Dec push).
- 2026-12-07 ~20:25 WIB: Bogor video left as is ("gausah di apa-apain"); lessons: no "lho", only "kok bisa" ("voicenya
  rada aneh ... mending pilih 'kok bisa' aja deh lain kali"); topics must be interesting ("siapa yg peduli kalo kebun
  raya singapura lebih tua dari kebun raya bogor? ... videonya harus menarik!") -> OWNER_RULES F9, F10.
- 2026-12-07 ~20:20 WIB: "Yes, make private": the old Bogor video y3Pr-MnkLe4 is now private (undo: public again in
  Studio).
- 2026-12-07 ~13:30 WIB: "Yes, email me": GitHub emails the owner a watch link whenever a video for them is ready.
- 2026-12-07 ~02:30 WIB: "jangan sampe ada eror, dan eror itu baru diperbaiki kalo saya ngeprompt" -> auto-fix
  workflow (see NOW).
- 2026-12-07 ~01:10 WIB: "selalu jadi kesalahan ... kesalahan itu selalu baru keliatan tiap kali GW yang nge prompt ...
  bikinlah sistem ini sistem yang tidak akan terjadi kesalahan." -> design written: shared/RELIABILITY_PLAN.md (5 layers:
  regression tests + CI, hourly doctor with expectations, one safe dispatch door, final video check against every
  owner complaint, session rules). Build waits for the owner's go (weekly Claude usage 68%, cap ~70%).
- 2026-12-07 ~01:20 WIB: "Bikin aja semuanya sekarang. Saya bisa full reset weekly usagenya kali ini." -> built in
  full the same night (the ~70% usage cap lifted for this job by the owner).
- Standing rules (owner): no push 18:30-23:30 WIB or while an episode/Reels run is active; every change reversible and
  logged with its undo; don't break what works; owner effort zero (only logins/payments/legal); free tools only;
  watch Claude usage (stop at ~70% weekly and say so); PomProds (whatif) stays paused.

## OPEN QUESTIONS for the owner
- After the Bogor redo: does the picture now match the words? (if yes, the scene format stays live as is)
- Optional, not blocking: a free healthchecks.io check (secret HEALTHCHECKS_URL) would email the owner if GitHub
  stops running the health job entirely. Needs the owner's signup.

## PROMPTS RECEIVED
- [P-1208-c] (8 Dec ~22:00) voice policy: DONE (rules.mjs faktaVoiceModel/faktaFallbackAllowed/compilationVoice,
  fakta-voice.mjs logs every video, OWNER_RULES G8; FaktaMantra compilation test used voice B).
- [P-1208-b] (8 Dec ~17:35, via the owner) productivity: 1 Claude usage per run + move code-able steps out of Claude;
  2 weekly long-form compilation per channel (private test first); 3 Fakta 2/day gate (3 days of stock for 3 days in a
  row, report only). Status: partly. 1 measuring live (moves out of Claude wait for per-activity data); 2 Country Flux
  weekly LIVE from 12 Dec (v3, K1-K9), FaktaMantra private test waiting for the owner's verdict; 3 built (gate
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
- 8 Dec ~18:00 WIB (laptop back): read run 48020225240's result; then Fakta Ep032 resume (make-voice on the cached takes, no Gemini request), then captions,
  render, checks; due 9 Dec 19:30 WIB. Watch the run; the hourly doctor also checks it against its deadline.
- The first stock episode (Ep033, first under WOW/PAYOFF/F17/F18; 3.1 or the 3.8 fallback) when quota allows.
- Fakta test fakta-reliability-gates now waits until Fakta has 2 days of stock (A2).
- Tonight after 23:30 WIB: push everything since 64b689f (P-1208-b items 2/3, compilation v2/v3, weekly workflow,
  P-1208-c, the voice B burst fix), check.sh first, no active run.
- Sat 12 Dec 10:30 WIB: first weekly Country Flux compilation (Flag Family #1, Shorts 3-9 Dec), public 18:00 WIB; check
  the run and the video; the hourly doctor alerts if it has not succeeded by 13:30.
- FaktaMantra compilation: owner verdict on the private test; weekly only after approval (add fakta to COMPILATIONS).
- P-1208-b item 1: after a few episode runs with the "where Claude spent it" table, move the code-able steps out of
  Claude and report the cost per episode before/after.
- First cast episode Ep035 (next Country Flux run): check its log (cast line, take, sameness guard).
- ~22 Dec 2026: 2-week cast review (weekly review, WEEKLY_REVIEW 2d).
- Add a doctor check: an unfinished NON-redo episode vs its publish slot (deadline), like the redo check.
- If the owner wants: re-test kopi luwak with rule 4b (not planned).

## DONE (older)
- Owner decisions 4-6 Dec 2026 (full text in git history of this file and PROJECT_LOG): API test video deleted; this
  coordination file; kopi luwak lesson -> rule 4b + SHOWS check; Bogor Ep030 redo in the scene format; no round icon
  badges; FAKTA_SCENES live; owner's spoken style (2b, Borobudur reference); Papua vs Turki test dropped; keeper job;
  voice A kept; all 4 Dec reliability items.
- 8 Dec 2026 17:45-18:15: Ep032 delivered (run 48020225240; round 2 stock Ep033 stopped by verify, continues next
  run); P-1208-b item 1 measuring live (80222e0; per episode Fakta 2.15, Country Flux 0.88 API-equivalent US$).
- 8 Dec 2026 15:35-17:45: Fakta Ep032 voice-check fix (94695cd, resumed, delivered); Tests run 48020177970 fixed
  (ffmpeg installed in the Tests workflow, skip without ffmpeg).
- 8 Dec 2026 morning-15:40 (details in PROJECT_LOG): P-1208-a built and pushed 15:05 (3.8 fallback voice, tests wait
  for 2 days of Fakta stock, spare-quota stock episode, B1-B6 rules F11-F16); make-voice tail-cut fix; owner notes
  F17/F18 with checks (pushed 15:35); Ep031 rewrite dry run v2 (fakta-video/episodes/Ep031-rewrite-dryrun.md); Country
  Flux cast LIVE 10:15 (from Ep035, review ~22 Dec); 09:45 push of the 7 Dec fixes incl. the comment-job fix.
- 6-7 Dec 2026 (details with undo steps in shared/PROJECT_LOG.md): Bogor Ep030 redo delivered 7 Dec (old upload set
  private, redo cleanup + duplicate alert built); reliability system built (doctor, check.sh, dispatch door, auto-fix,
  OWNER_RULES checked on every video, watch emails); three monitoring bugs fixed; Fakta Ep031 re-taken and queued for
  8 Dec 18:00; Country Flux cast test Ep032/Ep033 made (owner: "Yes, go live").

- Tests made: test-fakta-Ep030-r47508984237 (Borobudur remake, scene format), test-fakta-Ep031-r47632260780 (kopi
  luwak, owner style; picture mismatch found), test-fakta-Ep029-r47184240522 (first Ep029 remake, not approved 4 Dec).
- Keeper running since 5 Dec; health job now runs about hourly.

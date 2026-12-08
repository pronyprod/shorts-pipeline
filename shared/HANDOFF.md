# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-08 ~21:00 WIB (Tue)

## NOW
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
- 2026-12-08 18:15 WIB: P-1208-b. Item 1 measuring is live (pushed 80222e0): baseline last 7 days, API-equivalent US$
  (nothing billed): total 33.78; per finished episode Fakta 2.15, Country Flux 0.88, PomProds 1.22. Fakta needed 23
  Claude rounds for 9 episodes (stops and resumes are over half its cost). The "where Claude spent it" table appears in
  every episode run from now on; the moves out of Claude come from that data (after a few runs). Item 2 (compilation)
  being built now. Last week's Shorts with 48 h views: Country Flux 7 (~2.5 min of clips), Fakta 7 (~5 min).
- 2026-12-08 17:45 WIB: **Ep032 result:** run 48020225240 round 1 delivered FaktaMantra Ep032 (release downloadable,
  queued for 9 Dec 19:30 WIB). Round 2 built the first stock episode Ep033 (first under WOW/PAYOFF/F17/F18: its
  script checks passed) but verify stopped it: "the same picture for 10.5 s (max 9 s)"; state check-needed, the next
  Fakta run continues it (no new Gemini request for the voice). The run shows "failure" only because of round 2.

## OWNER DECISIONS (newest first)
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
- 2026-12-06: "Ya, hapus": the private API test video NgdXHmPeDNU on Country Flux deleted.
- 2026-12-06: Coordination: "sy butuh semua sesi untuk berkoordinasi scr sempurna" -> this file + root CLAUDE.md rule.
- 2026-12-06: Kopi luwak test: picture often did not match the words ("hal yg terjadi di videonya gk nyambung dgn apa
  yg lagi di omongin"). Approved the fix "ya, kerjakan": rule 4b in fakta-video/CLAUDE.md + SHOWS check in scene-check.
- 2026-12-06: Fakta Ep030 Kebun Raya Bogor (old format, live for 7 Dec): "skripnya udh oke, tpi videonya jelek"
  (flat green background, same words as caption and label at once) -> redo in the scene format (see NOW).
- 2026-12-06: No round icon badges ("simbol bulet ... gausah pake itu aja"): `<Icon>` draws nothing.
- 2026-12-06: Kopi luwak test video seen -> "Ya, pakai live": FAKTA_SCENES=on (applied at 23:30 WIB, see NOW).
- 2026-12-05: "Test once more first": one more scene-format test in the owner's style before live (= kopi luwak test).
- 2026-12-05: Fakta scripts in the owner's everyday spoken Indonesian: the owner rewrote the Borobudur script;
  it is the reference in fakta-video/CLAUDE.md section 2b.
- 2026-12-05: Scene format (Ep029 remake, Borobudur ship to Africa): "sudah sangat bagus", but more everyday language.
- 2026-12-05: "Drop it": the Papua vs Turki test removed (the live Ep029 for 6 Dec already covers it, old format).
- 2026-12-05: "Yes, build it": keeper job (.github/workflows/keeper.yml) starts the health job every hour, because
  GitHub drops most scheduled runs ("masalahnya keulang mulu").
- 2026-12-04: Voice A kept (gemini-3.1 with the current prompt) after the A/B samples.
- 2026-12-04: "Kerjakan semuanya": all reliability items done (script pre-check before Gemini, quota sync, waiting-quota
  is green, STATUS.md page, heartbeat step, test queue).
- Standing rules (owner): no push 18:30-23:30 WIB or while an episode/Reels run is active; every change reversible and
  logged with its undo; don't break what works; owner effort zero (only logins/payments/legal); free tools only;
  watch Claude usage (stop at ~70% weekly and say so); PomProds (whatif) stays paused.

## OPEN QUESTIONS for the owner
- After the Bogor redo: does the picture now match the words? (if yes, the scene format stays live as is)
- Optional, not blocking: a free healthchecks.io check (secret HEALTHCHECKS_URL) would email the owner if GitHub
  stops running the health job entirely. Needs the owner's signup.

## PROMPTS RECEIVED
- [P-1208-b] (8 Dec ~17:35, via the owner) productivity: 1 Claude usage per run + move code-able steps out of Claude;
  2 weekly long-form compilation per channel (private test first); 3 Fakta 2/day gate (3 days of stock for 3 days in a
  row, report only). Status: partly. 1 measuring live (moves out of Claude wait for per-activity data); 2 v1 private
  tests rejected by the owner 20:30, v2 (rules K1-K7) being tested, weekly workflow off until approved; 3 built (gate
  counting + report, never switches on).
- [P-1208-a] done (8 Dec 15:05 WIB): A1 3.8 fallback, A2 tests wait for 2 days of stock, A3 stock episode from spare
  quota, B1-B6 rules + machine checks (F11-F16), Ep031 script-only dry run in NOW. Waiting: first real run, owner verdict. (from the planning chat)
- [P-1206-g] Fakta 75/25 scene vs old-format control: DONE (FAKTA_SCENES=mix, ci/fakta-format.mjs; weekly review 2e
  compares 48 h views after 3 weeks, min 4 old episodes).
- [P-1206-e] Read shared/PLANNING.md first, never edit it, no freelance files: DONE (root CLAUDE.md). One earlier
  PLANNING.md line was changed to drop a laptop path that blocked the secrets scan; please keep it without that path.
- [P-1206-d] (2026-12-06 ~22:45 WIB) Direct YouTube API uploads instead of Zapier: PARTLY (steps 1 and 3 done).
  1: the existing refresh tokens of all three channels have youtube.force-ssl (upload allowed): no re-authorization.
  3/5: one private test upload on Country Flux (video NgdXHmPeDNU, title "TEST upload, please ignore", now PRIVATE):
  accepted; switching it to unlisted worked before and after processing, so the API project does NOT seem to lock
  uploads as private (final proof: the first scheduled publish actually going public). Note for the script: a status
  update must resend every status field (containsSyntheticMedia, embeddable) or they are reset.
  Test video deleted 6 Dec (owner: "Ya, hapus"; API answered 204, the video is gone). Not started: 2 ci/yt-upload.mjs, 4 fallback to Zapier,
  5 UPLOAD_PATH switch (weekly Claude usage 64%, cap ~70%; proposed after the 10 Dec reset; the Zapier fields and
  description must be copied exactly, they live partly in the sheet/Zapier).
- [P-1206-c] (2026-12-06, full text received ~21:30 WIB) Lower the "generic/repetitive" demonetization risk without
  hurting the winners: PARTLY DONE (Country Flux, test only; weekly usage 63% when done).
  Done: 1 cast + gags (shared/CF_CAST_BANK.md, optional episode data `cast`, beat max 2.8 s after round 2);
  2 "our take" for Country Flux (optional `take`, 1.6 s card before the loop fade; Fakta later, after its format
  approval); 3 sameness guard ci/sameness.mjs (Country Flux; report + rewrite details in test runs); 5 WEEKLY_REVIEW
  section 2d (repetition risk + cast vs no-cast auto-drop rule). Test queued: "cf-cast-take-sameness" 7 Dec 09:00 WIB.
  Left: 4 Community posts (2/week/channel) in the My Tasks tab (pinned comments already exist on every video; the API
  cannot pin, the owner taps pin); the live 50/50 cast schedule with alternating slots (after the owner approves the
  test); FaktaMantra items 2-4 (after its format approval). "FaktaMantra 2/day" not changed (no owner decision here).
- (no ID, 2026-12-06) Coordination rule + shared/HANDOFF.md + first summary: done (this file, root CLAUDE.md).

## NEXT
- 8 Dec ~18:00 WIB (laptop back): read run 48020225240's result; then Fakta Ep032 resume (make-voice on the cached takes, no Gemini request), then captions,
  render, checks; due 9 Dec 19:30 WIB. Watch the run; the hourly doctor also checks it against its deadline.
- The first stock episode (Ep033, first under WOW/PAYOFF/F17/F18; 3.1 or the 3.8 fallback) when quota allows.
- Fakta test fakta-reliability-gates now waits until Fakta has 2 days of stock (A2).
- Tonight after 23:30 WIB: push P-1208-b items 2 and 3 (check.sh first, no active run).
- Compilations: after the owner's verdict on the private tests, a weekly workflow (built Fri, scheduled for Sat) and
  the Gemini voice for Fakta when it has 2+ days of stock (owner condition).
- P-1208-b item 1: after a few episode runs with the "where Claude spent it" table, move the code-able steps out of
  Claude and report the cost per episode before/after.
- First cast episode Ep035 (next Country Flux run): check its log (cast line, take, sameness guard).
- ~22 Dec 2026: 2-week cast review (weekly review, WEEKLY_REVIEW 2d).
- Add a doctor check: an unfinished NON-redo episode vs its publish slot (deadline), like the redo check.
- If the owner wants: re-test kopi luwak with rule 4b (not planned).

## DONE (older)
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

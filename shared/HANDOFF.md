# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-08 ~17:45 WIB (Tue)

## NOW
- 2026-12-08 17:45 WIB: **Ep032 result:** run 48020225240 round 1 delivered FaktaMantra Ep032 (release downloadable,
  queued for 9 Dec 19:30 WIB). Round 2 built the first stock episode Ep033 (first under WOW/PAYOFF/F17/F18: its
  script checks passed) but verify stopped it: "the same picture for 10.5 s (max 9 s)"; state check-needed, the next
  Fakta run continues it (no new Gemini request for the voice). The run shows "failure" only because of round 2.
- 2026-12-08 17:45 WIB: **Tests run 48020177970 failed on my push 94695cd**: the 4 new Ep032 voice tests run ffmpeg,
  which the Tests runner did not have. Auto-fix did not start (its limit of 3 runs in 24 h was used). Fixed: the Tests
  workflow installs ffmpeg (so the older ffmpeg test, skipped there until now, also runs) and a machine without ffmpeg
  skips those tests instead of failing. Working on P-1208-b and the owner's Ep032 lesson (contrast before the reveal).
- 2026-12-08 15:35 WIB: **Fakta Ep032 (for 9 Dec 19:30) stopped because of my own new check, now fixed.** Run
  48016981322 stopped at the voice join check ("last word cut off: only 0.12 s") and used its 4 Gemini requests. Cause:
  the B1 ring-out check counted natural endings as cuts (each line clip ends in the middle of a short pause, then is
  sped up slightly). Fix: a short ending that has already faded is padded with silence; only a line that is still
  audible where it stops counts as cut. 4 new tests, 48 pass; real cut clips are still caught. The Ep032 takes are
  cached, so the resume needs NO new Gemini request. Pushed (94695cd) and resumed via the door: run 48020225240
  (started ~15:32, expected ready ~17:15; expectation "run succeeds" recorded for the hourly cloud doctor).
- 2026-12-08 15:40 WIB: laptop closed 16:00-18:00 (owner's corrected hours, PLANNING.md): the cloud doctor watches
  run 48020225240 meanwhile; this session reads its result when the laptop is back (~18:00) and updates this file.
- 2026-12-08 15:05 WIB: P-1208-a built and pushed (A1 3.8 fallback voice, A2 tests wait for 2 days of Fakta stock, A3
  Fakta stock episode from spare quota, B1-B6 owner rules + checks; OWNER_RULES F11-F16). Found the real cause of the
  cut-off "lho": make-voice cut every line's tail at -45 dB (all Ep013 lines end 0.01-0.06 s after the last loud
  sound); fixed and checked. Ep032 (today's Fakta run) gets the voice fix; WOW/PAYOFF checks start at Ep033 (today's
  stock episode if the quota allows). Not yet seen in a real run: the first Fakta run after 15:07 is the test.
- **Ep031 rewrite dry run, version 2** (owner approved the level of v1 "Yes, use it"; v2 follows the owner's notes
  F17/F18): fakta-video/episodes/Ep031-rewrite-dryrun.md. Lines 1-6 as approved (gula kelapa, elang putih, kebetulan);
  the Monaco part (Ep018 already told it) is replaced: 7 "Coba tebak, siapa yang pernah salah cetak?" 8 reveal
  "MALAYSIA, di buku SEA Games bendera kita dicetak kebalik!" 9 "Tahun dua ribu tujuh belas, jadinya malah bendera
  Polandia!" 10 "Indonesia protes keras, dan Malaysia akhirnya minta maaf." 11 "Jadi hati-hati, dibalik dikit aja udah
  jadi negara lain!" 12-13 question. Checks: v2 ok; v1 refused (MONAKO = Ep018, "tahun lima puluh dua").
- 2026-12-08 ~15:20 WIB: owner notes F17 (WOW facts new to the channel, checked against all
  earlier episodes) and F18 (years in full) built with machine checks in story-check --script; pushed 15:35.
- 2026-12-08 10:15 WIB: Country Flux cast LIVE (CF_CAST=on): 2 of every 4 live episodes (from Ep035) get the cast beat
  + "our take" + sameness guard; review after 2 weeks (~22 Dec weekly review, auto-drop rule in WEEKLY_REVIEW 2d).
- 2026-12-08 09:45 WIB: pushed the 7 Dec fixes (redo cleanup, monitoring fixes, F9 "lho" check, F10 interest test) and
  the comment-job fix (it picked the private old Bogor video). Ep031 queued for today 18:00 (hook still has "lho", owner
  "Let it run"). Cast test Ep032/Ep033 done and mailed 02:46 WIB: waiting for the owner's verdict. Fakta for 9 Dec:
  after the 15:00 Gemini reset (1 request left now), then the fakta-reliability-gates test at 15:05.

## OWNER DECISIONS (newest first)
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
  row, report only). Status: started (A tests fix first, then B, then C1).
- [P-1208-a] done (8 Dec 15:05 WIB): A1 3.8 fallback, A2 tests wait for 2 days of stock, A3 stock episode from spare
  quota, B1-B6 rules + machine checks (F11-F16), Ep031 script-only dry run in NOW. Waiting: first real run, owner verdict. (from the planning chat)
- [P-1206-g] (2026-12-06 ~22:10 WIB) Fakta 75/25 scene vs old-format control, views decide: DONE (goes live at the
  23:30 push). Instead of FAKTA_SCENES=on the variable becomes FAKTA_SCENES=mix: ci/fakta-format.mjs makes every episode
  whose number % 8 is 0 or 5 old-format (Ep032, 037, 040, 045, 048...: 25%, never two in a row, parity alternates for
  the 2/day slots), the rest scenes; the Bogor redo Ep030 = scenes as planned. Old-format episodes keep the owner's
  fixes (fakta-video/CLAUDE.md "Format mix"; for the old format this is a written rule, not a machine check). Weekly
  review 2e compares 48 h views after 3 weeks (min 4 old episodes): scene within 15% or better -> HANDOFF asks a
  session to set FAKTA_SCENES=on; scene 15%+ worse -> owner question with numbers, no switch.
- [P-1206-e] (2026-12-06 ~23:00 WIB) Read shared/PLANNING.md before acting on any prompt; never edit it; don't read
  the freelance files: DONE (rule in the root CLAUDE.md, saved in this session's memory). Note: before this rule, this
  session changed ONE line of PLANNING.md (the freelance HANDOFF path was written as a laptop path with the Windows
  user name, and tools/scan.sh blocked every push on it); please keep that line without the laptop path. The planning
  chat's kopi luwak notes (globe pin, repeated village, no luwak/beans, US$ 80 label + caption) are covered by rule 4b
  + the SHOWS check, rule 3 (never the same words twice) and the removed icon badges.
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
- First cast episode Ep035 (next Country Flux run): check its log (cast line, take, sameness guard).
- ~22 Dec 2026: 2-week cast review (weekly review, WEEKLY_REVIEW 2d).
- Add a doctor check: an unfinished NON-redo episode vs its publish slot (deadline), like the redo check.
- If the owner wants: re-test kopi luwak with rule 4b (not planned).

## DONE (older)
- 6-7 Dec 2026 (details with undo steps in shared/PROJECT_LOG.md): Bogor Ep030 redo delivered 7 Dec (old upload set
  private, redo cleanup + duplicate alert built); reliability system built (doctor, check.sh, dispatch door, auto-fix,
  OWNER_RULES checked on every video, watch emails); three monitoring bugs fixed; Fakta Ep031 re-taken and queued for
  8 Dec 18:00; Country Flux cast test Ep032/Ep033 made (owner: "Yes, go live").

- Tests made: test-fakta-Ep030-r47508984237 (Borobudur remake, scene format), test-fakta-Ep031-r47632260780 (kopi
  luwak, owner style; picture mismatch found), test-fakta-Ep029-r47184240522 (first Ep029 remake, not approved 4 Dec).
- Keeper running since 5 Dec; health job now runs about hourly.

# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-08 ~15:05 WIB (Tue)

## NOW
- 2026-12-08 15:05 WIB: P-1208-a built and pushed (A1 3.8 fallback voice, A2 tests wait for 2 days of Fakta stock, A3
  Fakta stock episode from spare quota, B1-B6 owner rules + checks; OWNER_RULES F11-F16). Found the real cause of the
  cut-off "lho": make-voice cut every line's tail at -45 dB (all Ep013 lines end 0.01-0.06 s after the last loud
  sound); fixed and checked. Ep032 (today's Fakta run) gets the voice fix; WOW/PAYOFF checks start at Ep033 (today's
  stock episode if the quota allows). Not yet seen in a real run: the first Fakta run after 15:07 is the test.
- **Ep031 rewrite, SCRIPT-ONLY DRY RUN (P-1208-a test; no Gemini, no render) for the owner to judge:** full version with
  WOW facts, scene plan and sources in fakta-video/episodes/Ep031-rewrite-dryrun.md. The lines (13, 109 words, ~55 s):
  1 hook "Bendera Polandia itu persis Merah Putih kita, cuma kebalik!" 2 hook "Kok bisa mirip banget?"
  3 context "Merah putih kita asalnya dari panji Majapahit, lebih dari tujuh ratus tahun lalu."
  4 context "Namanya gula kelapa, merah kayak gula aren, putih kayak kelapa!" (WOW)
  5 story "Polandia beda cerita, warnanya dari lambang elang putih di atas perisai merah." (WOW)
  6 story "Jadi miripnya cuma kebetulan, asal-usulnya beda jauh banget." (answers "kok bisa")
  7 twist "Tapi coba tebak, siapa yang pernah protes?" 8 twist/reveal "MONAKO, tahun lima puluh dua mereka minta kita
  ganti bendera!" (WOW) 9 twist "Soalnya bendera Monako sama persis, merah di atas putih." 10 twist "Indonesia nolak,
  merah putih kita udah ada dari zaman Majapahit!" 11 today "Sampai sekarang bedanya cuma ukuran, bendera Monako lebih
  kotak." 12 question "Kamu baru tahu yang mana?" (pills) 13 "Tulis di komentar!"
  Format (SHAPE history): split flip -> timeline to Majapahit -> paper palm sugar + coconut -> eagle shield -> map zoom
  to Monaco + 1952 letter -> to-scale 2:3 vs 4:5. Checks: rewrite passes; the original Ep031 is refused 4 times.
- 2026-12-08 10:15 WIB: Country Flux cast LIVE (CF_CAST=on): 2 of every 4 live episodes (from Ep035) get the cast beat
  + "our take" + sameness guard; review after 2 weeks (~22 Dec weekly review, auto-drop rule in WEEKLY_REVIEW 2d).
- 2026-12-08 09:45 WIB: pushed the 7 Dec fixes (redo cleanup, monitoring fixes, F9 "lho" check, F10 interest test) and
  the comment-job fix (it picked the private old Bogor video). Ep031 queued for today 18:00 (hook still has "lho", owner
  "Let it run"). Cast test Ep032/Ep033 done and mailed 02:46 WIB: waiting for the owner's verdict. Fakta for 9 Dec:
  after the 15:00 Gemini reset (1 request left now), then the fakta-reliability-gates test at 15:05.
- 2026-12-07 20:45 WIB (local, push 8 Dec 08:00-16:00): redo cleanup built + tested (the watchdog unschedules a redone
  episode's old upload; doctor alert on two public videos with one title); owner feedback F9/F10 written into the rules
  with a machine check for "lho". 28 tests pass.
- Fakta Ep031 (Poland vs Indonesia flags, slot 8 Dec 18:00) stopped "check-needed" at 20:08 (voice take too long,
  4-request cap); script shortened, the next catch-up (~21:00) re-takes it (5 Gemini requests left). Its hook still has
  "lho" (made before F9). Gap noted: the doctor only reports an unfinished NON-redo episode as info, without checking
  its deadline; add that check next.
- 2026-12-07 20:20 WIB: old Bogor video y3Pr-MnkLe4 set to PRIVATE (owner approved); only the redo et7yOVDA6i4 is
  public on Fakta now.
- 2026-12-07 20:10 WIB: Bogor redo DONE (released 15:34 WIB as fakta-Ep030-v2, sent to the owner). PROBLEM found by
  this session, not by the owner: BOTH Bogor videos went public on Fakta at 19:30 (old y3Pr-MnkLe4 and new
  et7yOVDA6i4), because the redo flow never unschedules the old YouTube upload. Asked the owner whether to set the old
  one private (reversible). Next: redo cleanup (unschedule the old upload when a redo is delivered) + a doctor check
  for two public videos with the same title; tests first.
- 2026-12-07 20:00 WIB: three monitoring bugs fixed locally with tests (23 pass), NOT pushed (no-push window): false
  "cannot be ready" alert at 15:09 (canMakeDeadline read the old quota text), false AT RISK / MISSED alerts and no
  watch email because the redo came out as a "-v2" release (releaseMatches). Push 8 Dec 08:00-16:00 WIB.
- Country Flux cast test cf-cast-take-sameness: still waiting in the test queue behind the Fakta catch-up run
  47825698379 (queued 19:59 WIB); a watch email comes when its video is ready.
- 2026-12-07 13:35 WIB: watch emails built (owner "Yes, email me"): "Watch: ..." issues with the MP4 link for a redo or a
  requested test video. First ones expected today: Bogor redo (~16:30), Country Flux cast test (evening).
- 2026-12-07 13:25 WIB: read the planning chat's PLANNING.md update (owner's laptop hours: weekdays 08:00-16:00, closed
  16:00-18:00/19:00 and 23:00-08:00). Consequence noted: the Bogor redo (~16:00-16:30) and the cast test (evening) are
  ready while the laptop is closed; the owner watches them by the release link on the phone.
- 2026-12-07 09:20 WIB: doctor all fine. The weekly self-test (06:00 WIB) made Country Flux test Ep032/Ep033 under the new
  gates: ownerRules 13 checked, 0 failed (G1-G7, C1-C6), picture 8 looks / longest 2.5 s, sameness clean after one hook
  rewrite. Its Fakta test waited for the quota (expected). Bogor redo still due after 15:00 WIB.
- 2026-12-07 ~02:40 WIB: AUTO-FIX added (owner: errors must be fixed without the owner's prompt): the doctor and the
  tests start .github/workflows/autofix.yml (Claude, ci/AUTOFIX_RULES.md); results as comments on the alert issue and
  AUTO-FIX lines in PROJECT_LOG. Not possible for it: workflow files, repository variables (a session does those).
  Drill 2 (run 47686834057) passed end to end in the cloud.
- 2026-12-07 ~03:00 WIB: reliability system BUILT and pushed (shared/RELIABILITY_PLAN.md "Built"): regression tests on
  every push, hourly doctor in the health job ("Doctor alert" issue), ci/dispatch.mjs as the only door for starts /
  later starts / promises / variables, shared/OWNER_RULES.md checked on every video (checks.ownerRules mandatory),
  picture check for scene-format Fakta. Sessions: read the new "Reliability rules" in the root CLAUDE.md.
- Bogor redo Ep030: restarts by itself after 15:00 WIB 7 Dec (health catch-up); promise recorded for the doctor
  (released before 19:00 WIB, else an early alert). It is the first live episode under the new gates.
- 2026-12-07 00:55 WIB: the resume run 47680889332 also stopped (quota rule: 1 request left, needs 2) and moved the
  publishAt to 8 Dec; fixed (ci/sheet.mjs: a resumed redo keeps its queued slot 7 Dec 19:30). Next: plain fakta run
  dispatched after 15:00 WIB 7 Dec (Gemini reset).
- 2026-12-07 00:45 WIB: the Bogor redo run 47674062839 stopped half-way (waiting-quota: line 10 read too fast,
  4-request run cap used; picture rebuilt in scene format, scene-check ok, no render). Resume run 47680889332
  dispatched 00:44 WIB (plain fakta run, resumes the state file; 1 Gemini request left in the Pacific day). If it
  stops again: dispatch again after 15:00 WIB (Gemini reset). The OLD Ep030 stays queued for 19:30 WIB until the redo
  replaces its release files.
- 2026-12-06 23:36 WIB: pushed everything (FAKTA_SCENES=mix set; the icon removal, rule 4b + SHOWS check, P-1206-c
  test-only code, P-1206-g mix, coordination files). The Fakta Ep030 (Kebun Raya Bogor) REDO run 47674062839 started
  (same script, scene format, rule 4b). Expected done ~00:30-01:30 WIB 7 Dec; it will be sent to the owner.
- 7 Dec 09:00 WIB: Country Flux test cf-cast-take-sameness (P-1206-c) starts from the test queue.

## OWNER DECISIONS (newest first)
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
- 2026-12-08: Ep031 rewrite dry run (NOW, above): is this the level of content you want? Approve or say what to change
  before it becomes the model for new Fakta scripts.
- After the Bogor redo: does the picture now match the words? (if yes, the scene format stays live as is)
- Optional, not blocking: a free healthchecks.io check (secret HEALTHCHECKS_URL) would email the owner if GitHub
  stops running the health job entirely. Needs the owner's signup.

## PROMPTS RECEIVED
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
- 2026-12-08 15:00-16:30 WIB: Fakta for 9 Dec (after the Gemini reset), first live run under F9/F10.
- 2026-12-08 15:05 WIB: Fakta test fakta-reliability-gates (test queue) checks the new gates on a Fakta test episode.
- First cast episode Ep035 (next Country Flux run): check its log (cast line, take, sameness guard).
- ~22 Dec 2026: 2-week cast review (weekly review, WEEKLY_REVIEW 2d).
- Add a doctor check: an unfinished NON-redo episode vs its publish slot (deadline), like the redo check.
- If the owner wants: re-test kopi luwak with rule 4b (not planned).

## DONE (older)
- Tests made: test-fakta-Ep030-r47508984237 (Borobudur remake, scene format), test-fakta-Ep031-r47632260780 (kopi
  luwak, owner style; picture mismatch found), test-fakta-Ep029-r47184240522 (first Ep029 remake, not approved 4 Dec).
- Keeper running since 5 Dec; health job now runs about hourly.

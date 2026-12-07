# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-07 ~13:35 WIB (Mon)

## NOW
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
- After the Country Flux cast/take test (7 Dec): go live with the cast in one of the two daily videos for 2 weeks?
- Optional, not blocking: a free healthchecks.io check (secret HEALTHCHECKS_URL) would email the owner if GitHub
  stops running the health job entirely. Needs the owner's signup.

## PROMPTS RECEIVED (from the planning chat)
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
- 2026-12-07 09:00 WIB: Country Flux test cf-cast-take-sameness = also the first run under the new gates (ownerRules).
- 2026-12-07 15:00-16:30 WIB: Bogor redo finishes -> sent to the owner for a verdict.
- 2026-12-08 15:05 WIB: Fakta test fakta-reliability-gates (test queue) checks the new gates on a Fakta test episode.
- 2026-12-07 ~00:30-01:30 WIB: Bogor redo video -> owner verdict.
- From then: every new live Fakta episode is in the scene format, owner style, no icon badges, SHOWS check.
- 2026-12-07 from 09:00 WIB: Country Flux test cf-cast-take-sameness (cast beat + our take + sameness report) -> owner verdict.
- If the owner wants: re-test kopi luwak with rule 4b (not planned).

## DONE (older)
- Tests made: test-fakta-Ep030-r47508984237 (Borobudur remake, scene format), test-fakta-Ep031-r47632260780 (kopi
  luwak, owner style; picture mismatch found), test-fakta-Ep029-r47184240522 (first Ep029 remake, not approved 4 Dec).
- Keeper running since 5 Dec; health job now runs about hourly.

# Handoff for the owner's planning chat

The planning chat can only read the repo, so this page is how it learns what the working sessions did. Newest first.
Updated after every exchange with the owner where something is decided, asked, tested, approved or rejected (rule in
the root CLAUDE.md). The full history with undo steps is in shared/PROJECT_LOG.md; the live state (channels, quota,
tests) is in STATUS.md.

Last update: 2026-12-06 ~21:00 WIB (Sun)

## NOW
- Waiting for 23:30 WIB (no pushes 18:30-23:30). Then, from the laptop, automatically:
  1. set the repo variable FAKTA_SCENES=on (live Fakta episodes switch to the scene format) and push the local commits:
     "no round icon badges", "the picture must show what is said (rule 4b + SHOWS check)", this file and the root CLAUDE.md;
  2. once those are on main, start a REDO of Fakta Ep030 (Kebun Raya Bogor, queued for 7 Dec): same script, new
     picture in the scene format with the new rules. Expected done ~00:30-01:30 WIB 7 Dec; it will be sent to the owner.
- Needs the laptop on (or opened again) after 23:30.

## OWNER DECISIONS (newest first)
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

## PROMPTS RECEIVED (from the planning chat)
- [P-1206-c] (2026-12-06 ~21:10 WIB) Lower the "generic/repetitive" demonetization risk without hurting the winners
  (1 recurring cast + running gag for Country Flux, 2 "our take" line, 3 sameness guard, 4 pinned creator comment ...):
  NOT STARTED. (a) The pasted text was cut off in item 4 ("via the"); the full text is needed. (b) Claude weekly usage
  was 62% (owner cap ~70%, resets 10 Dec 16:00 WIB) and this is a multi-part job. Proposed: start after the weekly
  reset, one item at a time in test mode. Also note: "FaktaMantra going to 2/day" is not an owner decision recorded
  here yet; nothing changed for it.
- (no ID, 2026-12-06) Coordination rule + shared/HANDOFF.md + first summary: done (this file, root CLAUDE.md).

## NEXT
- 2026-12-07 ~00:30-01:30 WIB: Bogor redo video -> owner verdict.
- From then: every new live Fakta episode is in the scene format, owner style, no icon badges, SHOWS check.
- If the owner wants: re-test kopi luwak with rule 4b (not planned).

## DONE (older)
- Tests made: test-fakta-Ep030-r47508984237 (Borobudur remake, scene format), test-fakta-Ep031-r47632260780 (kopi
  luwak, owner style; picture mismatch found), test-fakta-Ep029-r47184240522 (first Ep029 remake, not approved 4 Dec).
- Keeper running since 5 Dec; health job now runs about hourly.

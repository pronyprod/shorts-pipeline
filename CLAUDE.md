# shorts-pipeline: rules for every Claude session

Each channel has its own CLAUDE.md (countryballs-video/, fakta-video/, whatif-video/). This file holds the rules that
apply to every session working in this repository.

## Coordination with the owner's planning chat (owner, 6 Dec 2026, permanent)
The owner also plans in a separate chat that can only read the repo, not our conversation. Keep `shared/HANDOFF.md`
current so it never works from out-of-date information:
- After every exchange with the owner where something is decided, asked, tested, approved or rejected, update it:
  newest on top, under ~150 lines, older items moved to the "DONE" section. Sections:
  - **NOW**: what this session is working on right now and what it waits for.
  - **OWNER DECISIONS**: date + short quote of what the owner decided, approved or rejected.
  - **OPEN QUESTIONS** for the owner.
  - **PROMPTS RECEIVED**: each prompt from the planning chat (they start with an ID like `[P-1206-a]`) with its status:
    done / partly (what is left) / not started / dropped (why).
  - **NEXT**: planned tests and when.
- Commit it with the next normal push. The push rules still apply: no push 18:30-23:30 WIB or while an episode/Reels
  run is active; if a push must wait, still write the file locally so it goes in the next push.
- No secrets, tokens or personal information in it (no email addresses, no names beyond "the owner").
- Unattended cloud runs (the episode, health and other workflows) do not edit it; only sessions that talk with the owner.
- **Before acting on any new prompt or owner decision, read `shared/PLANNING.md`** (P-1206-e, owner, 6 Dec 2026). The
  planning chat writes it: owner priorities, the prompts it sent and why, its review notes. Never edit it; commit it
  with the next normal push (if the safety scan ever blocks it, tell the owner and the planning chat via HANDOFF
  instead of changing it). Don't read the freelance session's files: the planning chat passes on anything relevant
  through PLANNING.md.
- Read HANDOFF.md at the start of a session too: it is the quickest summary of where things stand.

## Reliability rules (owner, 7 Dec 2026, permanent: "kesalahan itu selalu baru keliatan tiap kali GW yang nge prompt")
The owner must never be the one who finds a problem. Design: shared/RELIABILITY_PLAN.md.
- **Start of a session and before saying "done":** `bash tools/doctor.sh` (report only). Fix or report every PROBLEM it
  lists; open "Doctor alert" / "Health alert" / "Tests failed" issues are yours to resolve (read the
  auto-fix comments on them first: `.github/workflows/autofix.yml` repairs most problems by itself, ci/AUTOFIX_RULES.md).
- **Before every push:** `bash tools/check.sh` (secrets scan + regression tests + the 18:30-23:30 rule), and no
  episode/Reels run active. Never push with a failing test.
- **Every bug fix starts with a test** in `ci/test/` that fails before the fix and passes after (named after the date
  and what happened). Decision logic goes into `ci/rules.mjs` (pure, testable), not inline in a CLI.
- **Production actions only through the door:** start runs, schedule later starts, record promises and change
  repository variables with `bash tools/doctor.sh dispatch episode|schedule|expect|var ...` (ci/dispatch.mjs: pre-flight
  for active runs, Claude limit, Gemini quota, state file, deadline). Never raw curl, never a laptop background script
  that changes production (sleep-and-act scripts die or linger; 6 Dec). Something that must happen later = `schedule`
  (the hourly cloud doctor runs it; the laptop may be off). Watching from the laptop is read-only and watches the REAL
  outcome (the run's result, the release asset's update time), never a proxy.
- **Every promise to the owner gets an expectation** (`dispatch expect ...`, or automatically from `dispatch episode`),
  so the hourly doctor alerts early if it is at risk, even when no session is open.
- **Every new owner complaint** becomes a line in shared/OWNER_RULES.md the same day (plus a machine check where
  possible); the cloud checks every video against that list before release.
- **Quality gate (owner, 9 Dec 2026):** no FaktaMantra video is released without passing the gate (shared/OWNER_RULES.md
  Q1-Q11, fakta-video/STYLE_GUIDE.md): script checks before any Gemini request, layout and frame checks, scored key
  frames in `checks.gate` (all >= 4), max 2 rebuilds, then parked; never a failed video released, never an empty day.

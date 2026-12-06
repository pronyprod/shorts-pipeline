# Reliability plan: the system finds its own problems (owner, 7 Dec 2026)

Owner, 7 Dec 2026 ~01:10 WIB: "selalu jadi kesalahan ... kesalahan itu selalu baru keliatan tiap kali GW yang nge prompt
... bikinlah sistem ini sistem yang tidak akan terjadi kesalahan."

Honest target: zero errors cannot be promised (GitHub, Gemini, YouTube and Claude limits fail on their own). What CAN be
promised: (1) an error that happened once never happens again, (2) the system finds an error before the owner does and
repairs it or warns early enough, (3) the owner never has to discover a problem themselves.

## Why problems kept reaching the owner (root causes, from the log 23 Nov - 7 Dec)
| # | What happened | Root cause | Kind |
|---|---------------|-----------|------|
| 1 | Missed days 23-27 Nov | GitHub drops/delays crons | platform (fixed: keeper + catch-up) |
| 2 | Bogor redo stopped half-way 6 Dec | dispatched with the Gemini quota half used and no check against the 19:30 deadline | no pre-flight, no deadline check |
| 3 | Resumed redo moved to 8 Dec | a code path (resume of a redo) that was never tested | no regression tests |
| 4 | health.yml broken by ": " (4 Dec), catch-up bug (26 Nov) | changes pushed without automatic tests | no regression tests |
| 5 | FAKTA_SCENES=on instead of mix, duplicate redo scripts (6 Dec) | laptop background scripts doing production actions; TaskStop leaves them running | ad-hoc laptop actions |
| 6 | Watcher waited for a release that was only updated | watched a proxy, not the real outcome | outcome not verified |
| 7 | Green run that delivered nothing | "waiting for quota" is green by design; nobody compares outcome with intent | no expectation check |
| 8 | Icons, flat background, same words twice, picture not matching words, Ep020 loop, water cube | owner rules are prose; the final MP4 is never looked at against them | no final visual check |

## The design: five layers
1. **Regression tests + CI (no Claude, free).** `ci/test/*.test.mjs` with fixtures and simulated clocks for the logic
   that decides things: publish-at (new / resumed / redo / resumed redo), fakta-format, stock plan, catch-up and
   redoDue, deliver's quota classification, sameness, YAML of every workflow. A workflow runs them on every push and
   `tools/scan.sh` runs them before every local push. Rule: every bug fixed gets a test first (so it cannot return).
2. **Doctor (hourly, inside the health job, no Claude).** `ci/doctor.mjs` checks invariants, not hopes:
   - every channel: today and tomorrow have a queued row whose release MP4 exists and downloads;
   - every unfinished/redo state: its publishAt equals the sheet row; it can still finish before its slot (quota
     reset time + run length); if not -> act (restart after the reset) or warn the owner EARLY (GitHub issue = email);
   - repository variables equal `ci/expected-vars.json` (catches a wrong FAKTA_SCENES);
   - a "success" run that delivered nothing and has no planned reason -> alert;
   - `ci/expectations.json`: promises a session makes ("Ep030 redo replaces the release before 2026-12-07 19:00 WIB")
     are checked every hour until met; missed -> alert + HANDOFF.
3. **One safe door for production actions.** `ci/dispatch.mjs` (and later variable changes) does the pre-flight:
   no active run, not 18:30-23:30 for pushes, Gemini quota left >= what the job needs, Claude limit not hit, deadline
   reachable; it writes the expectation and the log line. Sessions never dispatch or change variables with raw curl or
   laptop background scripts. Laptop watchers only read and watch the real outcome (the run's result/state, not a proxy).
4. **Final video check against every owner complaint.** `shared/OWNER_RULES.md`: one numbered line per thing the owner
   ever rejected (icons, flat static background, same words in caption and label, picture not matching the line,
   loops, wrong scale, rushed lines...). Machine checks where possible (free: ffmpeg static-frame detection, caption vs
   on-screen-text overlap from the timing data, length, loudness); the rest checked by the episode's own Claude step on
   frames of the FINAL MP4 before delivery. A new owner complaint = a new line + a check, same day.
5. **Session rules (root CLAUDE.md).** Before saying "done": run `node ci/doctor.mjs --local`. After any production
   action: verify the real outcome. Never rely on a background script that changes production.

## Order of work
Layer 1 and 2 first (they would have caught #2, #3, #4, #6, #7 automatically), then 3, then 4 (costs some Claude per
episode, so the frame check stays inside the existing Claude step). Usage: weekly Claude usage was 68% on 7 Dec 01:00
WIB (owner cap ~70%; the cloud episode runs use the same account), so the build waits for the owner's go or the 10 Dec
16:00 WIB reset.

## Built (7 Dec 2026, ~01:20-03:00 WIB; owner: "Bikin aja semuanya sekarang")
- Layer 1: `ci/rules.mjs` (pure decision rules), `ci/test/*.test.mjs` (19 tests: the 3, 4, 6 and 7 Dec bugs, publish
  slots, quota, format mix, Claude limits, every workflow file, every script, state files, picture check),
  `.github/workflows/tests.yml` (every push; "Tests failed" issue), `tools/check.sh` (before every session push).
- Layer 2: `ci/doctor.mjs` in the hourly health job (step 5c; "Doctor alert" issue; STATUS.md "Doctor" section),
  `ci/expected-vars.json`, `tools/doctor.sh` (local report).
- Layer 3: `ci/ops.mjs` (pre-flight + start), `ci/dispatch.mjs` (episode / schedule / expect / var / list; the
  repository variables EXPECTATIONS and SCHEDULED hold promises and later starts, writable without a push).
- Layer 4: `shared/OWNER_RULES.md` (every owner complaint, numbered), `checks.ownerRules` required by ci/verify.mjs,
  `ci/video-looks.mjs` (scene-format Fakta: 5+ looks, max 9 s the same picture; the old Bogor video had 1 look for 42 s).
- Layer 5: root CLAUDE.md "Reliability rules".
- Layer 6 (owner 7 Dec 2026, "jangan sampe ada eror, dan eror itu baru diperbaiki kalo saya ngeprompt"): auto-fix.
  The doctor (and a failing tests run) starts `.github/workflows/autofix.yml`: Claude in the cloud follows
  `ci/AUTOFIX_RULES.md` (root cause, a test first, the fix, tools/check.sh, push, AUTO-FIX log entry) and reports on the
  alert issue. Limits (ci/rules.mjs): only outside 17:30-23:30 WIB, max 3 runs in 24 h, each problem twice at most.
  It cannot change workflow files or repository variables (GitHub refuses the workflow token): those stay for a session.

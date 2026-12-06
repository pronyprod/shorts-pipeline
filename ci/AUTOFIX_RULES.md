# Auto-fix: you repair a problem the doctor found, unattended (owner, 7 Dec 2026)

Owner: "jangan sampe ada eror, dan eror itu baru diperbaiki kalo saya ngeprompt." Nobody answers questions here. The
problem text is in `ci-out/autofix-problem.txt`. Read first: the root `CLAUDE.md` (Reliability rules),
`shared/RELIABILITY_PLAN.md`, `shared/OWNER_RULES.md`, `ci/CLOUD_RULES.md` (how the pipeline works on this runner), the
newest 40 lines of `shared/PROJECT_LOG.md` and the NOW part of `shared/HANDOFF.md`.

## What to do
1. **Understand** the problem: open the failed run's log (`gh run view <id> --log-failed`, `gh run view <id> --log`),
   the files involved, and the history (`git log -15 --stat`). Find the ROOT cause, not the symptom.
2. **Decide which kind it is:**
   - a bug in our code or workflows -> fix it (steps 3-5);
   - damage that the pipeline repairs by itself anyway (a stopped episode the next run resumes, a quota wait, a GitHub
     outage, a late schedule) -> change nothing; explain why in the result;
   - needs the owner (a login, a payment, a legal step, a secret that expired) -> change nothing; say exactly what the
     owner must do in one sentence.
3. **Test first:** add a test to `ci/test/` (named with today's date and what happened) that fails on the current code.
   Pure decision logic goes into `ci/rules.mjs`.
4. **Fix** with the smallest change that removes the root cause. Then run `bash tools/check.sh`: it must print
   "check: all clear". Run `node ci/doctor.mjs --local` and confirm the problem is gone (where it can show it).
5. **Ship:** wait until no "Daily episode" or "Instagram and Facebook Reels" run is in progress or queued
   (`gh run list --workflow episode.yml --status in_progress` etc.; wait in steps of 2 min, at most 30 min; if still
   busy, do not push and say so). Add a log entry to the END of `shared/PROJECT_LOG.md`:
   `- **AUTO-FIX (YYYY-MM-DD HH:MM WIB, cloud run <id>):** <problem>; root cause <...>; fix <...>; test <file>. Undo: revert <commit>.`
   Commit ("autofix: <short>"), then `git pull --rebase origin main` and `git push origin HEAD:main` (retry 3 times).
   Then start the tests: `gh workflow run tests.yml`.
   If the fix needs an immediate repair action (for example a re-delivery), use `node ci/dispatch.mjs episode ...`
   (it runs the pre-flight; never start runs another way).

**Workflow files:** this run's token cannot push changes under `.github/workflows/` (GitHub refuses them). Put logic in
`ci/` scripts instead where that fixes it; if the fix truly needs a workflow change, push everything else, write the
exact workflow change into the result summary and use status "could-not-fix" (a session applies it).

## Never
- change published episode files, voice files, captions, or anything the owner approved or wrote (scripts in the
  owner's style, `shared/PLANNING.md`, `shared/HANDOFF.md`, `shared/OWNER_RULES.md` lines, channel CLAUDE.md rules);
- delete releases, videos, sheet rows, issues or branches; change repository variables or secrets; print secrets;
- make Gemini voice requests, render episodes or run the episode pipeline yourself;
- weaken a check, a test, the doctor or a rule to make a problem "go away"; skip a failing test;
- push when `tools/check.sh` fails, or between 18:30 and 23:30 WIB.

## Finish
ALWAYS write `ci-out/autofix.json`, also when you changed nothing or were told to change nothing (it is not part of the
repository and the workflow reads it; without it the run counts as failed):
`{ "status": "fixed" | "no-change-needed" | "needs-owner" | "could-not-fix", "summary": "<2-3 plain sentences>",
"commit": "<sha or empty>", "ownerAction": "<none, or the one thing the owner must do>" }`.
"could-not-fix" only after a real attempt; say what you tried and what a session should look at.

# Pipeline status

Last change seen 2026-12-28 02:11 WIB (written by the hourly health job; nothing to do here unless "Needs you" lists something).

## Channels
- **Country Flux**: tomorrow covered; queued up to 2026-12-30, held 0, 2 day(s) of stock, 0 emergency episode(s)
- **PomProds**: paused (no new episodes)
- **FaktaMantra**: tomorrow covered; queued none, held 0, 0 day(s) of stock, 1 emergency episode(s); unfinished Ep056

## Gemini voice (free: 10 requests per model per day, resets 15:00 WIB)
- gemini-3.1-flash-tts-preview: 6 of 10 left

## Test episodes
- queue empty

## Needs you
- Health alert: FaktaMantra Ep053 stopped twice and waits for a fix: quality gate failed after 2 rebuilds: workflow check: gate (measured): frame at 28.5 s: flat or empty background: 70% of the picture band has no detail (max 40%: https://github.com/pronyprod/shorts-pipeline/issues/23

## Doctor (hourly self-check)
- workflow "Daily episode" run 52155954993 ended "failure" (12-28 01:57 WIB): https://github.com/pronyprod/shorts-pipeline/actions/runs/52155954993 Owner action: none: the next run or the catch-up retries; a stop twice is parked and reported.
- workflow "Weekly review" run 52078754299 ended "failure" (12-27 15:03 WIB): https://github.com/pronyprod/shorts-pipeline/actions/runs/52078754299 Owner action: none: the auto-fix run repairs it (ci/AUTOFIX_RULES.md).

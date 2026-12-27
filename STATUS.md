# Pipeline status

Last change seen 2026-12-27 16:03 WIB (written by the hourly health job; nothing to do here unless "Needs you" lists something).

## Channels
- **Country Flux**: tomorrow covered; queued up to 2026-12-29, held 0, 2 day(s) of stock, 0 emergency episode(s)
- **PomProds**: paused (no new episodes)
- **FaktaMantra**: tomorrow covered; queued up to 2026-12-28, held 0, 1 day(s) of stock, 1 emergency episode(s); unfinished Ep055

## Gemini voice (free: 10 requests per model per day, resets 15:00 WIB)
- nothing used yet today

## Test episodes
- queue empty
- video test-fakta-Ep046-r50677033014: https://github.com/pronyprod/shorts-pipeline/releases/download/test-fakta-Ep046-r50677033014/Fakta_Ep046.mp4
- video test-countryballs-Ep046-r50675500571: https://github.com/pronyprod/shorts-pipeline/releases/download/test-countryballs-Ep046-r50675500571/Ep046.mp4
- video test-countryballs-Ep045-r50675500571: https://github.com/pronyprod/shorts-pipeline/releases/download/test-countryballs-Ep045-r50675500571/Ep045.mp4

## Needs you
- Health alert: FaktaMantra Ep053 stopped twice and waits for a fix: quality gate failed after 2 rebuilds: workflow check: gate (measured): frame at 28.5 s: flat or empty background: 70% of the picture band has no detail (max 40%: https://github.com/pronyprod/shorts-pipeline/issues/23

## Doctor (hourly self-check)
- workflow "Weekly review" run 52078754299 ended "failure" (12-27 15:03 WIB): https://github.com/pronyprod/shorts-pipeline/actions/runs/52078754299 Owner action: none: the auto-fix run repairs it (ci/AUTOFIX_RULES.md).
- workflow "Daily episode" run 51993350646 ended "failure" (12-27 01:57 WIB): https://github.com/pronyprod/shorts-pipeline/actions/runs/51993350646 Owner action: none: the next run or the catch-up retries; a stop twice is parked and reported.
- workflow "Weekly compilation" run 51934774022 ended "failure" (12-26 17:28 WIB): https://github.com/pronyprod/shorts-pipeline/actions/runs/51934774022 Owner action: none: the auto-fix run repairs it (ci/AUTOFIX_RULES.md).

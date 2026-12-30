# Country Flux recurring cast and running gags (P-1206-c, 6 Dec 2026)

Goal: a recognisable, human-made feel (lower "generic/repetitive" risk) WITHOUT changing the winning Flag Family
format. The cast is a thin layer: ONE beat of at most 3 s, after round 2 (never before round 1, never instead of a
round), in at most one of the two daily videos (see "Measuring" below). Our own characters and jokes; nothing copied
from other channels. Code: countryballs-video/src/countryballs/cast.ts (episode data `cast` + `take`).

## Cast (fixed personalities)
| id | ball | name tag | personality | voice (kokoro) |
|---|---|---|---|---|
| referee | Switzerland (ch) | THE REFEREE | neutral, dry, rates every family | bm_george |
| minimalist | Japan (jp) | THE MINIMALIST | one circle, finds every busy flag too much | bf_emma |
| oddone | Nepal (np) | THE ODD ONE | the only non-rectangular flag, proud of it | am_puck |
| hypefan | Brazil (br) | THE HYPE FAN | cheers every reveal far too loudly | am_fenrir |

## Running gags (the beat uses one of them)
1. **The Referee's score**: rates the family resemblance of the round just seen, out of ten.
   "Seven out of ten." / "Nine out of ten. Twins." (always a number, never the same score twice in a row; "Resemblance: seven out of ten." took 2.23 s, too long)
2. **"Too busy."**: the Minimalist reacts to a flag with an emblem, a star field or a coat of arms.
   "Too busy. Needs one circle." / "Still too busy."
Secondary (sparingly): the Odd One "Rectangles. How boring." when every flag in the episode is a rectangle; the Hype
Fan "THAT'S MY FAVOURITE!" on the most surprising reveal.

## Rules for a cast line
- At most 6 words (in practice 3-5), spoken in at most 2.1 s (the render refuses longer; the beat is at most 2.8 s; the whole video stays within 15-25 s).
- About the round just played (name the country or the detail), so it is not a generic sticker.
- Rotate the cast member: never the same member in two consecutive cast episodes.
- Deadpan and friendly; never mocking a country's people, religion or history; no politics.

## "Our take" line (item 2; every Country Flux script once approved, test first)
One short opinion or so-what line, at most 8 words, on a 1.6 s card before the loop fade (`take` in the episode
data). It never replaces the hook and never sits at the start. E.g. "Slovenia wins: mountains beat everything."

## Measuring (item 5, after the owner approves the test)
The cast beat goes in ONE of the two daily videos for 2 weeks, alternating the slot each day (so the posting-time
test stays fair). The weekly review compares cast vs no-cast views; if cast videos are clearly worse after 2 weeks,
the cast is dropped automatically and the reason logged.
**LIVE since 8 Dec 2026 (owner: "Yes, go live").** Repository variable CF_CAST=on; ci/cf-cast.mjs marks the episodes
whose number % 4 is 0 or 3 (from Ep035): 2 of every 4, one odd and one even, so both time slots get cast and no-cast
videos even when held stock shifts episodes between slots. The 2-week review falls on the weekly review of about
22 Dec 2026. To DROP the cast (ci/WEEKLY_REVIEW.md 2d): add a line starting "- cast dropped: <numbers>" under the log
below; ci/cf-cast.mjs then marks no more episodes (no session needed). Undo/stop by hand: CF_CAST=off.

## Log of cast beats used (newest first)
- Ep056 (2026-12-31): hypefan, "Faroes! Love that red cross!" after round 2; take "Chile's lone star beats fifty."
- Ep055 (2026-12-30): minimalist, "Mexico's eagle? Too busy." after round 2; take "Ghana's black star beats any crest."
- Ep052 (2026-12-27): referee, "Bulgaria. Seven points." after round 2; take "Czechia's blue triangle steals the show."
- Ep048 (2026-12-23): referee, "Nine out of ten." after round 2; take "One colour swap makes a whole new country."
- Ep047 (2026-12-22): oddone, "All rectangles. How boring." after round 2; take "Luxembourg proves one shade changes everything."
- Ep044 (2026-12-19): minimalist, "Fifteen stars? Too busy." after round 2; take "Indonesia proves two stripes are enough."
- Ep043 (2026-12-19): referee, "Denmark. Seven points." after round 2; take "Uruguay's sun beats fifty stars."
- Ep040 (2026-12-14): hypefan, "Indonesia! Love that red!" after round 2; take "Italy proves one stripe changes everything."
- Ep039 (2026-12-13): minimalist, "Cuba. Still too busy." after round 2; take "Puerto Rico kept one star, nailed it."
- Ep036 (2026-12-10): oddone, "Rectangles. How boring." after round 2; take "Lying down suits flags surprisingly well."
- Ep035 (2026-12-09): referee, "Malta. Eight out of ten." after round 2; take "Malta's medal beats every crest."

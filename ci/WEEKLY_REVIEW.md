# Weekly review (GitHub Actions, Sundays): what works, and lean the banks towards it

Owner, 22 Nov 2026: more views, zero daily work. You run unattended on a Linux runner; nobody answers questions.

## Input
- `ci-out/review/episodes.json` (and `.csv`): one record per YouTube episode: channel, episode, posted date, views at
  48 h, average % viewed, subscribers gained, average view duration (s), title, topic, hook, hashtags, pinned comment.
  Rows without numbers are too new (YouTube Analytics is 2-3 days behind): skip them.
- The repo: each channel's episode files (PomProds: `whatif-video/src/whatif/episodes/epNNN.ts` and the kit
  file's `style`; Fakta: `fakta-video/src/episodes/`; Countryballs: `countryballs-video/src/countryballs/episodes/` and
  the format in the bank), the banks `shared/FLAG_PAIR_BANK.md`, `shared/WHATIF_BANK.md`, `shared/FAKTA_BANK.md`, and the
  previous `shared/WHAT_WORKS.md` if it exists.
- `ci-out/context.json`: `{ "test": true|false, "date": "YYYY-MM-DD" }`.
- `ci-out/review/slots.md` and the `slot` / `views48hExact` fields: the posting-time test (owner, 1 Dec 2026; slots in
  `ci/slot-test.json`). Tracking's "views at 48 h" counts whole Analytics days, so it favours morning slots; compare slots
  with `views48hExact` (public view count ~48 h after the real publish time) and average % viewed.

## 0. Country Flux format rule (owner, 1 Dec 2026; stricter 3 Dec 2026)
Since 3 Dec 2026 ONLY classic Flag Family and Twins are made (timely rounds in classic style); report classic vs twins
(views at 48 h, average % viewed) and suggest the classic:twins ratio, but never add another format to the order.
Earlier rule, kept for the record: at least 4 of every 5 Country Flux episodes are classic Flag Family or Twins. Any other format whose episodes since
17 Nov 2026 average under 3,000 views at 48 h is PAUSED (no slot in the order). Recompute these averages every week,
name the paused formats in WHAT_WORKS.md, and keep the order in `shared/FLAG_PAIR_BANK.md` within this rule; a paused
format comes back for one test slot only when its last episode reached 3,000.

## 1. Write `shared/WHAT_WORKS.md` (replace it every week)
Per channel (Country Flux = Countryballs, PomProds (called "What If" before 22 Nov 2026), Fakta Unik):
- A table of the episodes with numbers, best first by views at 48 h, with average % viewed, subs, and what the episode
  was (format / category / style, hook type, title pattern).
- **What works** and **what does not**, for: topics/categories, hooks (the first line), styles (PomProds: A/B/D/P),
  formats (Countryballs sub-formats), title patterns (question, number, CAPS word, emoji, "What if you ..."), length.
  Name the episodes behind each claim. With fewer than 3 episodes behind a pattern, say "early sign", not a rule.
  Views and average % viewed can disagree: report both (reach vs retention).
- **Next 2 weeks:** 3-5 concrete instructions for that channel (e.g. "more Real survivor in style D", "title with a
  number in the first 3 words", "drop Kenapa how-it-works").
- At the top: the date, the data window, and a 3-line summary for the owner.
- At the end, a machine-readable block the pipeline can use later, exactly in this shape:

```json
{ "date": "YYYY-MM-DD", "ranking": ["countryballs", "fakta", "whatif"], "medianViews": { "countryballs": 0, "whatif": 0, "fakta": 0 }, "medianAvgPctViewed": { "countryballs": 0, "whatif": 0, "fakta": 0 } }
```

## 2. Lean each bank towards what works
For each of the three banks:
- Re-order only the UNUSED items (never touch rows marked DONE/used, never renumber items, never delete an item; move
  a weak one to the end and mark it `(deprioritised YYYY-MM-DD: reason)`). Where the bank has an **Order:** line or a
  suggested-episodes list, rewrite that so the next 14 episodes lean towards what works, while keeping each bank's
  own rotation rules (no category twice in a row, timely slot, style rules, monetisation guardrails, owner rules).
- Add 3-6 NEW ideas per channel in the same direction, in the bank's own table format, marked
  `(added by weekly review YYYY-MM-DD)`. Every idea needs its anchors to verify; facts are checked again when the
  episode is made. Nothing political, tragic, graphic or unsafe; nothing another channel's characters or catchphrases.
- Never change a table's shape: every row keeps its number of cells; put markers like `(deprioritised ...)` INSIDE an
  existing cell (the premise/title cell), never as a new cell.
- Respect the standing slot rules when you write an order: timely slot (episode numbers divisible by 5), series slot
  (Part 1 on numbers ending in 7, Part 2 on the next), PomProds Stories (about 2 a week).
- Keep everything the owner wrote. If the evidence is too thin (fewer than 5 episodes with numbers for a channel),
  change nothing in that bank's order, add only 2 ideas, and say so.

## 2b. Posting-time test
In WHAT_WORKS.md add a short "Posting time" part per channel: per slot the episodes, median `views48hExact` and median
average % viewed (from slots.md). Early sign below 4 episodes per slot. The decision itself is automatic
(`ci/slot-test.mjs decide`, 3 days after the test end); just report it.

## 2c. FaktaMantra categories (owner, 3 Dec 2026)
In WHAT_WORKS.md add a "FaktaMantra by category" table: per category (sejarah, vs dunia, Kenapa/flag, geography, horor,
mitos, kasus, science, language, timely; the category is in the episode log of shared/FAKTA_BANK.md) the episodes, median
views at 48 h and median average % viewed. Then re-order the next 10 slots of "Order for Ep..." in FAKTA_BANK.md so the
two best categories get more slots (keep: no category twice in a row, timely slots, science/language at most 1 in 10, a
new category gets at least 2 episodes before it is judged).

## 2d. Repetition risk (planning prompt P-1206-c, 6 Dec 2026)
YouTube demonetized "generic or repetitive" AI/faceless channels (16-23 Nov 2026). In WHAT_WORKS.md add a
"Repetition risk" part per channel:
- Country Flux: run `node ci/sameness.mjs countryballs EpNNN` for every episode of the last 7 days and list its
  "TOO SIMILAR" lines (detail, like which episode). Name the detail that repeats most (e.g. the same hook line) as one
  instruction for next week's episodes. Details only: never suggest changing the winning format.
- Cast vs no-cast (only once episodes have a `cast` beat, shared/CF_CAST_BANK.md): median `views48hExact` and average %
  viewed of cast vs no-cast Country Flux episodes of the same weeks and slots. After 2 full weeks of the cast test, if
  cast episodes are clearly worse (median views at least 20% lower over at least 6 cast episodes), drop the cast: log
  "cast dropped: <numbers>" and note it in shared/CF_CAST_BANK.md and shared/HANDOFF.md (NOW + OWNER DECISIONS).
- FaktaMantra: added after the owner approves its format tests.

## 2e. FaktaMantra format mix (planning prompt P-1206-g, owner 6 Dec 2026)
Live Fakta runs 75/25 since Ep031 (FAKTA_SCENES=mix; old-format control = episode number % 8 is 0 or 5, see
ci/fakta-format.mjs; Ep030 Bogor redo = scenes). In WHAT_WORKS.md add "FaktaMantra: scene vs old": per format the
episodes, median `views48hExact` and median average % viewed (when available). Until 3 weeks have passed (and at least 4
old-format episodes), report only. After that: if the scene format is not worse than the old one (within 15%) or
better, log "format mix decided: scenes, <numbers>" and add to shared/HANDOFF.md NOW: "set FAKTA_SCENES=on (100% scenes)" (the
workflow token cannot change repository variables; the next working session does it). If
the scene format is 15%+ worse, do NOT switch: open an owner note in shared/HANDOFF.md (OPEN QUESTIONS) with the
numbers and a proposal, and log it.

## 2f. FaktaMantra voice A vs voice B (planning prompt P-1208-a, 8 Dec 2026)
Voice A = gemini-3.1 (Puck), the main voice. Voice B = gemini-3.8, used automatically when 3.1 was short (P-1208-c,
8 Dec 2026: for every Fakta video, information only, no automatic changes); from 9 Dec 2026 every video is listed in
`fakta-video/voice-models.json` with its voice (before that only voice B episodes; an older episode not listed used A). In WHAT_WORKS.md add "FaktaMantra: voice A vs B": per voice the
episodes, median `views48hExact` and median average % viewed (when available). Report only, until at least 4 voice B
episodes exist; then, if voice B is 15%+ worse, add an owner note to shared/HANDOFF.md (OPEN QUESTIONS) with the
numbers (e.g. "keep voice B only as a last resort / build stock earlier instead").

## 2g. Claude usage per run (planning prompt P-1208-b, 8 Dec 2026)
The workflow measured it before you started: `ci-out/review/claude-usage.md` (ci/claude-usage.mjs: every Claude
call of the last 7 days from the run logs; cost = API-equivalent US$, a measure of the usage limit, nothing is billed).
Copy that table as it is into WHAT_WORKS.md under "Claude usage (week of YYYY-MM-DD)", keep the last 4 weeks there
(delete older ones), and add one line comparing the cost per episode per channel with the week before. If the file
is missing, write "Claude usage: not measured this week" instead. Never estimate the numbers.

## 2h. Quality gate (owner 9 Dec 2026, OWNER_RULES Q11)
From the `GATE:` lines of the week in `shared/PROJECT_LOG.md` (ci/verify.mjs writes one per FaktaMantra video): a
table in WHAT_WORKS.md under "Quality gate (week of YYYY-MM-DD)": per video pass/FAIL, frames scored, lowest score,
rebuilds, measured frames ok; then the totals (videos, passed first time, rebuilds, parked) and, if a gate item
(prop, background, layout, polish, words) failed more than once, one line on what to fix in the scene library. Keep
the last 4 weeks. No GATE lines = "Quality gate: no videos this week". Never estimate.

## 2i. Growth to monetization (planning prompt P-1209-b, owner 9 Dec 2026: "gaspol menuju monetisasi")
In WHAT_WORKS.md, right after the 3-line summary at the top, add a "Growth to monetization" part:
- Copy `ci-out/review/growth.md` (per channel: subscribers with a progress bar to 1,000, gained/lost this week and the
  week before, Shorts views last 90 days vs 10M, long-form watch hours last 365 days vs 4,000, and the 1 Feb 2027 rules
  20M / 8,000 h). Say in one line per channel which path is closer and what would move it most.
- **Subs per 1,000 views** per episode: `subs` / `views48h` x 1000 from episodes.json (also the Uploads column "Subs
  per 1,000 views"). Add it to each channel's episode table, and name the 3 topics/formats that convert viewers into
  subscribers best and worst (3+ episodes behind a claim, else "early sign").
- **Experiments and subscribers:** end CTA vs none (`cta` in episodes.json; the automatic decision is in
  `ci-out/review/cta-decision.json`: report it, never change ci/stock/growth.json yourself), cast vs no-cast (2d),
  cliffhanger pairs and series once they run: median subs per 1,000 views and median views of each side.
- **Bank order uses views AND subscribers:** when you re-order (section 2), a topic type that is in the top third for
  subs per 1,000 views and not in the bottom third for views moves up; one that gets views but no subscribers stays,
  but is not added more often. Name the subscriber-converting topics in "Next 2 weeks".
- **Money paths (P-1209-c, owner 9 Dec 2026):** `ci-out/review/growth.md` ends with a "Money paths" part (Country Flux
  YPP full and lower tier, FaktaMantra Facebook followers / reach / engagement and the date it reaches 500 followers,
  the fact posts, the running experiments from ci/stock/growth.json). Copy it into WHAT_WORKS.md under "Growth to
  monetization" and add one line per experiment: which number it moved since its start date, with the numbers
  ("early sign" under 3 data points; "no effect yet" is a fine answer).
- **Long-form proposal (P-1209-c item 1):** in the first review on or after 2026-12-26 (two weekly compilations
  measured), add a "Long-form proposal" part to WHAT_WORKS.md: an ORIGINAL 6-10 min Country Flux format (e.g. "Flag
  Family explained" deep dives built from our scene library and flag pairs, not re-cut Shorts), why (the compilations'
  watch hours, average view duration and retention from growth.json), and a test plan (2 episodes, what counts as a
  win, what stops it). Proposal only: nothing is built until the owner says yes.

## 3. Log
Append to `shared/PROJECT_LOG.md` one entry: `- **Weekly review (YYYY-MM-DD, cloud):**` with 2-4 lines: best and worst
per channel with numbers, what changed in each bank (moved/added counts), and the top instruction per channel.
In a test run start it with `TEST RUN (cloud):`.

## Rules
- Do not commit or push, and do not touch `.github/`, `ci/` or `tools/`, the episode files, or anything else. Only
  `shared/WHAT_WORKS.md`, the three banks and the log. The workflow commits.
- Numbers only from the input file; never invent or estimate a number. Quote them with the episode they belong to.
- Finish with `ci-out/review/result.json`: `{ "status": "done", "changed": ["shared/WHAT_WORKS.md", ...] }`.

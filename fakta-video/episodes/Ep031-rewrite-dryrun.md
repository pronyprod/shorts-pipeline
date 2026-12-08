# Ep031 rewrite (Poland vs Indonesia flags): SCRIPT-ONLY DRY RUN (P-1208-a, 8 Dec 2026)

Not voiced, not rendered, no Gemini request. Written under the 8 Dec rules (fakta-video/CLAUDE.md "WOW, payoff and
format"; shared/OWNER_RULES.md F11-F16) so the owner can judge the content first. The published Ep031 stays as it is.

## What was wrong with Ep031
- It told the viewer what they already knew: "merah di atas, putih di bawah" / "Polandia kebalikannya".
- It asked "Kok bisa mirip?" and never answered why.
- Its "tebak" was plain maths (1945 - 1919 = 26), and the ratio line (2:3 vs 5:8) was filler.
- The new script check (`story-check --script`) refuses the old script 4 times: "lho", no WOW, no PAYOFF, a tebak whose
  answer is not a wow fact.

## The rewrite (13 lines, 109 words, about 53-57 s)
| # | part | line (spoken) | pause after |
|---|---|---|---|
| 1 | hook | Bendera Polandia itu persis Merah Putih kita, cuma kebalik! | 0.35 |
| 2 | hook | Kok bisa mirip banget? | 0.6 |
| 3 | context | Merah putih kita asalnya dari panji Majapahit, lebih dari tujuh ratus tahun lalu. | 0.4 |
| 4 | context | Namanya gula kelapa, merah kayak gula aren, putih kayak kelapa! | 0.6 |
| 5 | story | Polandia beda cerita, warnanya dari lambang elang putih di atas perisai merah. | 0.4 |
| 6 | story | Jadi miripnya cuma kebetulan, asal-usulnya beda jauh banget. | 0.6 |
| 7 | twist | Tapi coba tebak, siapa yang pernah protes? | 0.9 |
| 8 | twist (reveal) | MONAKO, tahun lima puluh dua mereka minta kita ganti bendera! | 0.5 |
| 9 | twist | Soalnya bendera Monako sama persis, merah di atas putih. | 0.4 |
| 10 | twist | Indonesia nolak, merah putih kita udah ada dari zaman Majapahit! | 0.6 |
| 11 | today | Sampai sekarang bedanya cuma ukuran, bendera Monako lebih kotak. | 0.6 |
| 12 | question | Kamu baru tahu yang mana? (pills: GULA KELAPA / ELANG POLANDIA / PROTES MONAKO) | 0.4 |
| 13 | question | Tulis di komentar! | 0.3 |

## WOW facts (the self-check: "could a viewer guess this alone?" -> no)
1. Line 4: the Majapahit red-white was called "gula kelapa" (red like palm sugar, white like coconut). Hardly taught;
   nobody guesses it from the colours.
2. Line 5: Poland's white-red comes from its coat of arms, a white eagle on a red shield. You need the history of the
   arms, not a look at the flag.
3. Line 8 (the reveal): in 1952 Monaco asked Indonesia to change its flag. Almost nobody knows it; it is the answer to
   the "tebak", so the guess has a surprising answer (no maths).

## Hook payoff
"Kok bisa mirip banget?" (line 2) is answered by lines 3-6: Indonesia's colours come from Majapahit's banner, Poland's
from its eagle-on-red arms; two different origins, the likeness is coincidence. Lines 8-10 add what happened when
someone noticed (Monaco 1952, Indonesia refused).

## Format (follows the topic: SHAPE = history)
| lines | scene | what the viewer sees |
|---|---|---|
| 1-2 | SplitScene | Poland's flag flips upside down and lands on Indonesia's: a perfect match, "?" pops |
| 3 | TimelineScene | the camera travels back to about 1294: a Majapahit war banner with red-white stripes waves |
| 4 | PaperScene (new prop) | a block of red palm sugar and a split white coconut slide together into a red-white flag |
| 5 | SplitScene / paper | the white eagle on a red shield; the shield's colours slide into the Polish flag |
| 6 | NumbersScene | two arrows from two far-apart origins meeting at the same two colours, "KEBETULAN" stamp |
| 7-9 | MapZoomScene | zoom from Indonesia to tiny Monaco on the Riviera; its red-over-white flag pops up, a letter "1952" |
| 10 | TimelineScene | back to Majapahit (1294) vs Monaco's flag date, Indonesia's banner far older |
| 11 | SplitScene | the two flags side by side to scale: 2:3 vs Monaco's squarer 4:5 |
| 12-13 | question card with three pills |
Six different looks, never the same twice in a row; a new visual every 2-3 s.

## Sources (checked 8 Dec 2026)
- Majapahit red-white banner, "gula kelapa", Kudadu inscription (1294): https://en.wikipedia.org/wiki/Flags_and_emblems_of_Majapahit
- Indonesia's flag and the Monaco dispute (29 April 1952, International Hydrographic Congress; proportions 2:3 vs 4:5): https://en.wikipedia.org/wiki/Flag_of_Indonesia , https://en.wikipedia.org/wiki/Indonesia%E2%80%93Monaco_relations
- Poland's colours from the coat of arms (white eagle on a red field), national colours since 1831: https://en.wikipedia.org/wiki/Flag_of_Poland
- Note: sources differ on how the Monaco dispute ended (an agreement on proportions vs no formal resolution), so the
  script only says Indonesia refused to change and that the proportions differ, both of which are undisputed.

## Machine checks run (8 Dec 2026, laptop, no Gemini)
- `node scripts/story-check.mjs <copy> --script`: **ok** (story order, one sentence per line, Tebak/question <= 7
  words, <= 18 words a line, no "lho", WOW, PAYOFF, the tebak's reveal is a WOW line).
- The same script with the Monaco WOW entry removed: **refused** ("the reveal after the tebak is not a WOW fact").
- The original Ep031 script: **refused** 4 times (lho, no WOW, no PAYOFF, obvious tebak).

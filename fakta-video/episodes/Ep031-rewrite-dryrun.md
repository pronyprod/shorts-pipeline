# Ep031 rewrite (Poland vs Indonesia flags): SCRIPT-ONLY DRY RUN (P-1208-a, 8 Dec 2026), version 2

Not voiced, not rendered, no Gemini request. Written under the 8 Dec rules (fakta-video/CLAUDE.md "WOW, payoff and
format"; shared/OWNER_RULES.md F11-F18) so the owner can judge the content first. The published Ep031 stays as it is.
Owner, 8 Dec 2026 on version 1: "Yes, use it" (this is the content level), with two rule notes: WOW facts must be new to
the channel (version 1 revealed Monaco, but the Monaco flag twin was Ep018, a winner) and years are spoken in full.
Version 2 keeps everything the owner approved and replaces the Monaco part (lines 7-11) with a fact new to the channel.

## What was wrong with Ep031
- It told the viewer what they already knew: "merah di atas, putih di bawah" / "Polandia kebalikannya".
- It asked "Kok bisa mirip?" and never answered why.
- Its "tebak" was plain maths (1945 - 1919 = 26), and the ratio line (2:3 vs 5:8) was filler.
- The new script check (`story-check --script`) refuses the old script 4 times: "lho", no WOW, no PAYOFF, a tebak whose
  answer is not a wow fact.

## The rewrite, version 2 (13 lines, 106 words, about 53-57 s)
| # | part | line (spoken) | pause after |
|---|---|---|---|
| 1 | hook | Bendera Polandia itu persis Merah Putih kita, cuma kebalik! | 0.35 |
| 2 | hook | Kok bisa mirip banget? | 0.6 |
| 3 | context | Merah putih kita asalnya dari panji Majapahit, lebih dari tujuh ratus tahun lalu. | 0.4 |
| 4 | context | Namanya gula kelapa, merah kayak gula aren, putih kayak kelapa! | 0.6 |
| 5 | story | Polandia beda cerita, warnanya dari lambang elang putih di atas perisai merah. | 0.4 |
| 6 | story | Jadi miripnya cuma kebetulan, asal-usulnya beda jauh banget. | 0.6 |
| 7 | twist | Coba tebak, siapa yang pernah salah cetak? | 0.9 |
| 8 | twist (reveal) | MALAYSIA, di buku SEA Games bendera kita dicetak kebalik! | 0.5 |
| 9 | twist | Tahun dua ribu tujuh belas, jadinya malah bendera Polandia! | 0.4 |
| 10 | twist | Indonesia protes keras, dan Malaysia akhirnya minta maaf. | 0.6 |
| 11 | today | Jadi hati-hati, dibalik dikit aja udah jadi negara lain! | 0.6 |
| 12 | question | Kamu baru tahu yang mana? (pills: GULA KELAPA / ELANG POLANDIA / SALAH CETAK) | 0.4 |
| 13 | question | Tulis di komentar! | 0.3 |

## WOW facts (the self-check: "could a viewer guess this alone?" -> no; "new to the channel?" -> yes)
1. Line 4: the Majapahit red-white was called "gula kelapa" (red like palm sugar, white like coconut). Hardly taught;
   nobody guesses it from the colours. No earlier episode said it.
2. Line 5: Poland's white-red comes from its coat of arms, a white eagle on a red shield. You need the history of the
   arms, not a look at the flag. Ep018 only said Poland is our flag reversed, not why.
3. Line 8-9 (the reveal): in August 2017 the SEA Games souvenir booklet in Kuala Lumpur printed our flag upside down,
   which made it Poland's flag; Indonesia protested and Malaysia apologised. It ties straight back to the hook (upside
   down = Poland). Few remember it, and almost nobody links it to Poland. Never on the channel.
- Repeated on purpose, as background only (not WOW): Majapahit as the origin (Ep018 said it in one line). The topic
  (flag twins) is a winner's topic, which the owner allows; every WOW fact is new.
- Contrast (F19, owner's Ep032 note of 8 Dec; required from Ep034): the reveal (line 8) is framed by line 1, "Polandia =
  Merah Putih kebalik", shown as the two flags side by side, so "printed upside down" instantly reads as "became
  Poland". For gula kelapa (line 4) a real episode would add the school version first ("Di sekolah kita belajar merah
  itu berani, putih itu suci", pill "BERANI + SUCI?"), so the palm-sugar name feels new.

## Hook payoff
"Kok bisa mirip banget?" (line 2) is answered by lines 3-6: Indonesia's colours come from Majapahit's banner, Poland's
from its eagle-on-red arms; two different origins, the likeness is coincidence. Lines 7-10 show what that likeness
did in real life (the 2017 printing error).

## Format (follows the topic: SHAPE = history)
| lines | scene | what the viewer sees |
|---|---|---|
| 1-2 | SplitScene | Poland's flag flips upside down and lands on Indonesia's: a perfect match, "?" pops |
| 3 | TimelineScene | the camera travels back to about 1294: a Majapahit war banner with red-white stripes waves |
| 4 | PaperScene (new prop) | a block of red palm sugar and a split white coconut slide together into a red-white flag |
| 5 | PaperScene (new prop) | the white eagle on a red shield; the shield's colours slide into the Polish flag |
| 6 | NumbersScene | two arrows from two far-apart origins meeting at the same two colours, "KEBETULAN" stamp |
| 7-9 | MapZoomScene + paper booklet | zoom to Kuala Lumpur, a SEA Games booklet opens: our flag printed upside down, a Polish eagle shield pops beside it, "2017" |
| 10 | PaperScene | a stamped letter "MAAF" slides across; the booklet is reprinted with the flag the right way up |
| 11 | SplitScene | the flag flips back and forth: Indonesia / Poland, "HATI-HATI" stamp |
| 12-13 | question card with three pills |
Six different looks, never the same twice in a row; a new visual every 2-3 s.

## Sources (checked 8 Dec 2026)
- Majapahit red-white banner, "gula kelapa", Kudadu inscription (1294): https://en.wikipedia.org/wiki/Flags_and_emblems_of_Majapahit
- Poland's colours from the coat of arms (white eagle on a red field), national colours since 1831: https://en.wikipedia.org/wiki/Flag_of_Poland
- SEA Games 2017 booklet with Indonesia's flag upside down, Malaysia's apology (20-21 Aug 2017), booklet withdrawn and
  reprinted: https://setkab.go.id/en/malaysia-apologizes-for-sea-gamess-indonesian-flag-blunder ,
  https://www.aljazeera.com/news/2017/8/20/indonesia-in-flag-flap-with-malaysia-at-games ,
  https://newsinfo.inquirer.net/?p=924223 ("showing Indonesia's flag as Poland's"),
  https://www.scmp.com/news/asia/southeast-asia/article/2107518/malaysia-says-sorry-indonesia-over-upside-down-flag-blunder
- Earlier episodes compared: all Ep001-Ep030 (story-check reads episodes/EpNNN.md, uploads/EpNNN.txt, the scripts and
  the FAKTA_BANK rows); nothing on "SEA Games", "salah cetak", "gula kelapa" or the Polish eagle.

## Machine checks run (8 Dec 2026, laptop, no Gemini)
- Version 2 through `node scripts/story-check.mjs <copy> --script`: **ok** (story order, one sentence per line,
  Tebak/question <= 7 words, <= 18 words a line, no "lho", WOW, PAYOFF, the tebak's reveal is a WOW line, WOW facts and
  reveal new to the channel, years in full).
- Version 1: **refused** twice: the reveal MONAKO was what Ep018 was about; "tahun lima puluh dua" is not a full year.
- The original Ep031 script: **refused** 4 times (lho, no WOW, no PAYOFF, obvious tebak).

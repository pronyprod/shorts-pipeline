# Fakta unik content bank (Indonesian channel, original map and infographic visuals)
Created 2026-10-29. Every topic fits the format:
- an animated map or infographic (never other people's footage);
- a hook number or question in the first second;
- a twist every 5–8 seconds;
- a local comparison (e.g. Sabang–Merauke);
- a question to viewers at the end.

The topic test from breakdowns3: viewers should feel smart or surprised, never depressed, and there must be a clear payoff.

**Interest test (owner, 7 Dec 2026, shared/OWNER_RULES.md F10):** "siapa yg peduli kalo kebun raya singapura lebih tua
dari kebun raya bogor? ... videonya harus menarik!" A ranking or "older/bigger than" comparison is NOT enough on its own.
Before picking a topic, write one line in `episodes/EpNNN.md`: "Why an ordinary Indonesian viewer cares: ...". It must
touch their life (something they use, see, eat, fear or brag about) or be truly jaw-dropping (a friend would say
"serius?!" and share it). If that line is weak, pick another topic. Bank entries that fail this test are skipped.

**Facts rule:** the anchors below are starting points ONLY. The fakta session must find a source for each, write it in `episodes/EpNNN.md`, and drop or rephrase anything it can't verify. Some topics are marked ⚠ because the science is disputed: present those carefully or skip them.

**Timely slot (owner, 2026-11-10):** about 1 in 5 episodes is timely: every episode number divisible by 5 (Ep010, Ep015, …).
- Tied to something in the news or a current date/event that fits this channel (Indonesia-related fakta).
- The timely fact needs at least one source **published in the last 30 days**; write its date next to it in SOURCES and `episodes/EpNNN.md`. Older sources are fine for background facts.
- **Nothing political** (elections, parties, politicians, government decisions, disputes between countries, protests, war) and **nothing tragic** (deaths, disasters with victims, accidents, crime, disease outbreaks).
- It must still be true and worth watching when it publishes 1–3 days later; skip news that is still changing.
- All the normal rules still apply (category rotation, sources, payoff, nothing depressing).
- Timely topics are researched when the episode is made, not stored ahead. When one is used, add it to the episode log with "Timely" and the source date. If nothing passes, make a normal episode and write "no timely topic found" in the log line and the report.

**Hook test (from breakdowns3):** try the second-person "Kamu adalah X, dan kamu punya masalah…" opening on 2 of these episodes, and the normal question hook on the rest.

| # | Title idea (hook) | Map / visual idea | Twists | Anchors to verify |
|---|---|---|---|---|
| 1 | "Garis pantai Indonesia bisa melilit Bumi 2,5 kali?" | Indonesia's coastline "unrolled" into a line that wraps the globe | #2 longest coastline in the world (behind Canada); a coastline measures longer the closer you measure (coastline paradox) | Coastline ~99,093 km (BIG, 2013) vs Earth's circumference 40,075 km → ~2.47×; check other figures (CIA 54,716 km) and explain why they differ |
| 2 | "Krakatau 1883: suaranya terdengar sampai 4.800 km!" | Sound rings spreading from Krakatau across the globe; dot at Rodrigues Island | Heard ~4,800 km away; the pressure wave circled Earth several times; Jakarta's barometers recorded it | Rodrigues Island report (~4,800 km); pressure wave circled the Earth ~3–4 times (Royal Society report 1888) |
| 3 | "Bali dan Lombok cuma 35 km, tapi hewannya beda dunia" **(DONE: Ep006)** | The Wallace Line drawn on the map; animal icons on each side | Deep water was never land; Alfred Wallace 1859; Asian vs Australian animals | Lombok Strait ~35 km wide, deep; Wallace Line (1859) |
| 4 | "Kenapa Cina selebar itu cuma punya 1 zona waktu, Indonesia 3?" | China overlaid on Indonesia at true scale; time-zone bands | China ~5,000 km wide uses one time zone (UTC+8); sunrise in Kashgar is very late | China's single time zone since 1949; check the width figure |
| 5 | "Kalimantan: satu pulau, tiga negara" **(DONE: Ep011)** | Borneo at true scale over Europe; borders for Indonesia, Malaysia, Brunei | 3rd largest island in the world; bigger than France? (check) | Borneo ~743,330 km²; France ~551,695 km² (metropolitan, check) |
| 6 | "Salju di garis khatulistiwa… dan hampir hilang" | Zoom to Puncak Jaya; glacier area shrinking over a timeline | Snow on the equator; the glacier is shrinking fast. Payoff: what scientists are doing / why it matters (avoid doom framing) | Puncak Jaya 4,884 m; glacier area decline (BMKG / research papers; check latest status) |
| 7 | "Selat Malaka: jalan tol laut tersibuk di dunia?" **(DONE: Ep013)** | Ships flowing through the strait; trade arrows | Narrowest point ~2.7 km (Phillips Channel); share of world trade | Narrowest point (Phillips Channel ~2.7 km wide, check); trade-share figures vary: use a sourced number |
| 8 | "127 gunung api aktif: Indonesia di Cincin Api" | The Ring of Fire drawn around the Pacific; volcano pins on Indonesia | Most active volcanoes of any country? (check); why the soil is so fertile (payoff) | Indonesia ~127 active volcanoes (PVMBG / Smithsonian GVP; check wording) |
| 9 ⚠ | "Letusan Toba 74.000 tahun lalu, sebesar apa?" | Toba caldera at true scale over Jakarta; an ash cloud spreading | Lake Toba is the caldera; the eruption's size vs Krakatau or Tambora | VEI 8, ~74,000 years ago. The human "bottleneck" theory is DISPUTED: mention it only as debated or skip it |
| 10 | "Tambora 1815: tahun tanpa musim panas" | Ash and climate effect spreading to Europe and America | Biggest eruption in recorded history; "1816, the year without a summer" in Europe | Tambora April 1815, VEI 7; 1816 crop failures (check sources) |

**Suggested first 5 for the buffer:** #1 coastline, #2 Krakatau sound, #3 Wallace Line, #4 China time zone, #5 Kalimantan.
Ep001 (Indonesia wider than the US) is already made and uses the time-zone twist briefly. Make sure #4 adds new information and doesn't repeat it.
The owner records the voice for each script (VOICEOVER_SCRIPT format); Gemini TTS is only the stand-in until he records.

---

## New category: "Kenapa…? (cara kerja)" (added 2026-11-05)
**Why:** ID scan of 5 Nov (`results\2026-11-05_ID_kenapa\`). The query "kenapa", filtered to explainer uploads only (n=29), had a typical median of **27,862** views with **83% >10k**; new channels (n=10) had a median of 26,920 with 70% >10k. That's comparable to fakta unik (28,660 / 76% / 80%) and what-if (37,514 / 69% / 73%). The other phrasings ("cara kerja", "kenapa bisa", "proses pembuatan", "fakta sains", "how it works") were weak (typical medians 199–1,648), so **title every episode as "Kenapa …?"**, never "Cara kerja …".

**Structure (second person, build it from zero):** "Kalau kamu … , kamu sudah punya X. Tapi … (problem) → jadi kamu … (fix) → tapi … (new problem) → …" with 4–6 steps, then the payoff that answers the title question near the end. Use our own closing question and visual world: **no mascot, village diorama or closing line from How Come?**, and none of their topics (roof leak, floor tiles, railway crossing, and the others seen in their latest uploads: brick bonds, jet engine fans, Semanggi interchange, wet sacks on concrete, tripping breakers, curly instant noodles, SUTET lines, fridges after moving).

**2D column:** ✅ = a simple 2D cutaway or diagram in Remotion (shapes, arrows, layers) · 🟡 = 2D but needs a flowing liquid or particle animation (more work).

| # | Title (hook) | Problem → fix chain (each step = one cutaway) | 2D | Anchors to verify |
|---|---|---|---|---|
| K1 | "Kenapa ada celah besi bergerigi di sambungan jembatan?" | A slab over the river → trucks bend it → add beams → hot sun makes the deck grow and it cracks or pushes the abutments → leave a gap → the gap jolts tyres → toothed "finger" joint. Payoff: the "klak-klak" sound when crossing | ✅ | Expansion of steel/concrete ≈ 10–12 mm per 100 m per 10 °C (coefficient ~10–12×10⁻⁶/°C) |
| K2 | "Kenapa ban motor harus ada alurnya?" | A smooth tyre grips best on dry asphalt → rain makes a water layer → the tyre floats (aquaplaning) → grooves channel the water away → grooves wear down → wear-indicator bumps (TWI). Payoff: when to replace | 🟡 | TWI limit 1.6 mm (check the Indonesian rule/SNI); aquaplaning basics |
| K3 | **(DONE: Ep027)** "Kenapa pipa wastafel bentuknya kayak leher angsa?" | A straight pipe down → smells and cockroaches come up from the sewer → a U-bend holds a water plug → a big rush of water can suck the plug out (siphon) → vent pipe. Payoff: why a sink smells after a long holiday (the water evaporated) | ✅ | Trap seal depth (~50 mm typical, check); siphonage and evaporation |
| K4 | **(DONE: Ep022)** "Kenapa rice cooker tahu nasinya sudah matang?" | Pot on a heater → it burns if you forget it → a timer can't know the amount of rice → use water: it stays at 100 °C while water remains → when the water is gone the temperature rises → a magnet loses its pull at that temperature and the switch drops to "warm" | ✅ | Water boils at ~100 °C at sea level (slightly lower in the mountains); magnetic thermostat with a ferrite Curie point ~103 °C (check) |
| K5 | "Kenapa air di termos bisa tetap panas berjam-jam?" | Hot water in a bottle cools → heat escapes 3 ways (conduction, convection, radiation) → a double wall → remove the air between them (vacuum) → a silver coating reflects heat → the cap is the weak spot | ✅ | Dewar flask (James Dewar, 1892); the three ways heat moves |
| K6 | "Kenapa pompa air sumur nggak bisa nyedot dari dalam banget?" | Bucket and rope → hand pump → electric suction pump → stops working beyond ~7–9 m → air pressure can only push water ~10 m in theory → put the pump down in the water (submersible) or use a jet pump | 🟡 | Atmospheric pressure supports a ~10.3 m water column; practical suction lift ~7–8 m (check pump specs) |
| K7 | "Kenapa helm bagian dalamnya busa, bukan cuma batok keras?" | Bare head → a hard shell spreads the blow → but the head still stops too fast → crushable foam (EPS) slows the stop → the foam crushes only once → replace a helmet after a crash. Payoff: SNI label | ✅ | EPS liner role; "replace after an impact" guidance; SNI 1811 for helmets (check number and year) |
| K8 | "Kenapa AC harus punya mesin di luar rumah?" | A fan only moves warm air → evaporation cools (sweat on skin) → refrigerant evaporates inside and takes heat → that heat must go somewhere → the outdoor unit (condenser) dumps it → the compressor pumps the refrigerant around. Payoff: why the outdoor unit blows hot air | ✅ | Basic refrigeration cycle; avoid brand names |
| K9 | "Kenapa motor matic nggak perlu oper gigi?" | One fixed gear → hard to start uphill or slow at top speed → several gears (manual) → you must shift → CVT: two pulleys that change diameter smoothly with a belt. Payoff: the "gredek" sound is often the belt or clutch | ✅ | CVT basics (variator, roller weights, V-belt); keep claims general |
| K10 | "Kenapa jalan di tikungan dibuat miring?" | A flat curve → a fast car slides outward → tyre friction alone isn't enough when it rains → tilt the road inward (superelevation) → too steep is bad for slow trucks → engineers pick a design speed. Payoff: why racetrack banking is extreme | ✅ | Superelevation limits in highway design (often max ~8–10%; check the Indonesian Bina Marga figure) |

**Suggested first 3 (simplest to draw, strongest "aha"):** K4 rice cooker, K3 sink U-bend, K8 AC outdoor unit.
**Caveat:** How Come?'s full back catalogue wasn't checked (only its 13 most recent topics). Search the channel for each title before producing, and drop any overlap.


---

## Variety topics (added 2026-11-05, owner feedback: "all geography so far")
**Rule: no two consecutive episodes in the same category.** Still shown with maps and infographics. "Kenapa…?" topics here are written as **surprising facts with a payoff, not how-it-works lessons** (scan of 5 Nov: "kenapa" titles do well in ID, median 33K views).
**From Ep004 on, every script has:** a "Tebak dulu di komentar…" moment right before the big number, and an identity question at the end ("Kamu dari pulau mana?" or similar).

**Episode log (category):** Ep001 geography · Ep002 geography · Ep003 history/science · Ep004 history (V1) · Ep005 Kenapa + language (V6) · Ep006 animals (#3, Wallace Line) · Ep007 history (V2, Borobudur) · Ep008 science (V7, hari tanpa bayangan) · Ep009 animals (V3, Komodo 5 pulau) · Ep010 science, **Timely** (hujan meteor Leonid, peak 17-18 Nov 2026; source detikINET 2 Nov 2026) **(DONE: Ep010)**. · Ep011 geography (#5, Kalimantan satu pulau tiga negara) **(DONE: Ep011)**; #4 skipped (repeats Ep001 time zones and its ending question). · Ep012 animals (V4, cenderawasih tanpa kaki) **(DONE: Ep012)**; #10 Tambora skipped (same shape as Ep003, depressing aftermath). · Ep013 geography (#7, Selat Malaka) **(DONE: Ep013)**; #6 Puncak Jaya skipped (vanishing-glacier payoff is depressing). · Ep014 language (V5, 718 bahasa) **(DONE: Ep014)** · Ep015 science, **Timely** (supermoon 24 Nov 2026; source detikINET 2 Nov 2026; not from the bank) **(DONE: Ep015)** · Ep016 food (V8, kopi disebut "java") **(DONE: Ep016)**. Next: pick records, history, animals, language or Kenapa (not food) · Ep017 records (V9, Rafflesia bunga terbesar) **(DONE: Ep017)**.  · Ep018 Kenapa (V10, bendera Monako) **(DONE: Ep018)**. · Ep019 geography (V13, jumlah pulau) **(DONE: Ep019)**. · Ep020 science, Timely (Geminid) **(DONE: Ep020)** · Ep021 history (V12, pelaut Makassar dan teripang) **(DONE: Ep021)** · Ep022 Kenapa (K4, penanak nasi) **(DONE: Ep022)** · Ep023 records (V11, emas Monas) **(DONE: Ep023)**; V14 skipped (repeats Ep001 Europe test). · Ep024 history (V15, Sunda Kelapa) **(DONE: Ep024)** · Ep025 science, Timely (titik balik Matahari 22 Des, siang London vs Jakarta; source CNN Indonesia 1 Des 2026) **(DONE: Ep025)** · Ep026 geography (V17, Danau Toba vs Singapura) **(DONE: Ep026)** · Ep027 Kenapa (K3, pipa wastafel) **(DONE: Ep027)**; series Krakatau/Tambora not used (newFormats false) · Ep028 geography (V18, Jawa 7% luas 56% penduduk) **(DONE: Ep028)** · Ep029 vs dunia (D1, Papua vs Turki) **(DONE: Ep029)** · Ep030 history (D12, Kebun Raya Bogor vs Singapura; timely slot, no timely topic found) **(DONE: Ep030)** · Ep033 history (S16, cap tangan tertua di Pulau Muna, 67.800 tahun vs Lascaux) **(DONE: Ep033)** · Ep051 mitos (M1, batu Malin Kundang dipahat 1980-an) **(DONE: Ep051)**

| # | Category | Title (hook) | Map / visual idea | Twists | Tebak dulu + identity question | Anchors to verify |
|---|---|---|---|---|---|---|
| V1 | History | "Manhattan pernah 'ditukar' pulau kecil di Maluku?" **(DONE: Ep004)** | Banda pin; hop over the Arctic between Run and New York; bars | 300× price; Run and Manhattan (Breda 1667); trees moved 1817 end the monopoly; nutmeg on Grenada's flag | Guess the price multiple · "Kamu dari pulau mana?" | See episodes/Ep004.md. Run's area is disputed (1.5–13 km²): use its 3 km length. It wasn't a neat swap: each side kept what it held |
| V2 | History | "Borobudur pernah tertutup ratusan tahun?" **(DONE: Ep007)** | Java map, timeline bar, stupa count infographic | Built ~9th century; covered and forgotten; Raffles' 1814 report; biggest Buddhist temple | Guess how many stupas · "Kamu pernah ke sana?" | Build dates, 1814 survey, 72 stupas / 504 Buddhas (check), UNESCO record; avoid "lost" if locals always knew: say "tertutup" |
| V3 | Animals | "Komodo cuma hidup di 5 pulau di seluruh dunia?" **(DONE: Ep009)** | Zoom to Nusa Tenggara, island pins; size infographic vs a motorbike | World's largest lizard; only these islands; endangered listing | Guess the number of islands · "Kamu dari pulau mana?" | Komodo, Rinca, Flores, Gili Motang, Nusa Kode (check); IUCN status 2021; max length/weight |
| V4 | Animals | "Burung cenderawasih pernah dikira nggak punya kaki?" **(DONE: Ep012)** | Papua map, route of skins to Europe, the Latin name | Traded skins had their feet removed; Europeans believed it never landed; *apoda* = footless | Guess why · "Daerahmu punya hewan khas apa?" | Magellan voyage skins 1522, Linnaeus *Paradisaea apoda* 1758 (check) |
| V5 | Language | "700+ bahasa: Indonesia nomor berapa di dunia?" **(DONE: Ep014)** | Map with language counts by region; Papua highlighted | #2 after Papua New Guinea; Papua alone holds hundreds; some have only a few speakers | Guess the rank · "Bahasa daerahmu apa?" | Ethnologue count (~700+), Badan Bahasa 718 (check year); rank; endangered-language figures |
| V6 | Kenapa | "Kenapa bahasa nasional kita bukan bahasa Jawa?" **(DONE: Ep005)** | Java highlighted; bars 47,8% vs <5%; trade routes from Malacca | Javanese speech levels; Malay the trade language; the 1928 draft said "Melayu" | Guess Malay's share · "Bahasa daerahmu apa?" | See episodes/Ep005.md |
| V7 | Science | "Hari tanpa bayangan di Indonesia?" **(DONE: Ep008)** | Sun path over the equator; Pontianak pin; shadow infographic | Twice a year the sun is straight overhead; the date differs by city | Guess the date for your city · "Kotamu kapan?" | BMKG culmination dates; Pontianak equator monument (kulminasi ~21–23 Mar/Sep) |
| V8 | Food | "Kenapa kopi disebut 'Java'?" **(DONE: Ep016)** | Coffee route Yemen → India → Java → Amsterdam → world | Dutch brought seedlings ~1696/1699; "a cup of java"; Indonesia's rank today | Guess Indonesia's world rank · "Kopi daerahmu apa?" | First seedlings date; origin of the slang; production rank (FAO/ICO, check year) |
| V9 | Records | "Bunga terbesar di dunia tumbuh di Indonesia?" **(DONE: Ep017)** | Sumatra/Bengkulu map; size infographic vs a person | Rafflesia ~1 m, ~10 kg; no leaves or roots of its own; smells of rotting meat | Guess the weight · "Pernah lihat langsung?" | *Rafflesia arnoldii* size record; national "puspa langka"; don't confuse with titan arum |
| V10 | Kenapa | "Kenapa bendera kita hampir sama dengan Monako?" **(DONE: Ep018)** | Flags overlaid at true ratios; Monaco vs Indonesia at true scale on the map | Monaco's dates from 1881; ours from Majapahit colours; 2:3 vs 4:5; flipped = Poland | Guess which is older · "Kamu pilih yang mana?" | Flag adoption dates and ratios; any Monaco protest story needs a real source or gets cut |
| V11 | Records | "Emas di puncak Monas beratnya berapa kilogram?" **(DONE: Ep023)** (added by weekly review 2026-11-22) | Jakarta map, Monas at true height vs known Jakarta towers; weight bar | The flame is covered in gold leaf; compare with a gold bar and with a motorbike | Guess the weight · "Kamu pernah naik ke atas?" | Monas flame gold weight and height (Pemprov DKI / Monas management; figures differ by year, check) |
| V12 | History | "Pelaut Bugis berlayar sampai Australia ratusan tahun lalu?" **(DONE: Ep021)** (added by weekly review 2026-11-22) | Sulawesi to Arnhem Land route on the map; pinisi sketch | Makassan trepang trade with Aboriginal people before Europeans arrived (hidden-history twist like Ep007) | Guess how many km · "Kamu dari suku apa?" | Makassan trepang voyages, from ~1700s (National Museum of Australia, check dates and distance) |
| V13 | Geography | "Indonesia punya berapa pulau, dan berapa yang berpenghuni?" **(DONE: Ep019)** (added by weekly review 2026-11-22) | Archipelago zoomed out; island dots filling the map; a bar of lived-on vs empty | Counts differ by year (17,000+ vs the count submitted to the UN); only about a third are inhabited (check) | Guess the share · "Kamu dari pulau mana?" | BIG / UNGEGN island count with year; inhabited-island share (BPS, check) |
| V14 | Geography | "Sabang sampai Merauke: kalau ditaruh di Eropa, sampai mana?" (added by weekly review 2026-11-22) | The width of Indonesia laid over Europe/Asia at true scale, ends labelled | Distance ~5,000 km; compare with London to a city east of Moscow (compute, check); a local comparison like Ep001 | Guess the end city · "Kamu paling dekat ke mana?" | Sabang-Merauke straight-line distance (compute from coordinates); city coordinates |
| V15 | History | "Pelabuhan Sunda Kelapa lebih tua dari Jakarta?" **(DONE: Ep024)** (added by weekly review 2026-11-29) | Old port on the Jakarta map; timeline bar from the old port to Batavia to Jakarta | The port is older than the city name; the date Jakarta marks as its birthday (22 Jun) comes from a renaming in 1527 (hidden-history twist like Ep007) | Guess how many centuries · "Kamu pernah ke Kota Tua?" | Sunda Kelapa port history (Pemprov DKI / a university history source); 22 Jun 1527 Jayakarta (check) |
| V16 ⚠ | History | "Barus: pelabuhan kapur barus yang sudah dikenal ribuan tahun?" (added by weekly review 2026-11-29) | North Sumatra map, trade routes to the Middle East and Europe | A small coastal town once supplied camphor traded far away; the claim about ancient Egypt is DISPUTED: say only what a source supports | Guess how far it travelled · "Kamu dari Sumatra bagian mana?" | Barus excavations (Lobu Tua; archaeology sources, check dates); camphor trade; avoid the Egypt claim unless sourced |
| V17 | Geography | "Danau Toba lebih luas dari Singapura?" **(DONE: Ep026)** (added by weekly review 2026-11-29) | Lake Toba laid over Singapore at true scale; Samosir island on top | A lake bigger than a whole country; a size bar next to well-known Jakarta areas | Guess the ratio · "Kamu pernah ke Danau Toba?" | Lake Toba area ~1,130 km2 vs Singapore ~735 km2 (BPS / Singapore Department of Statistics, check; lake surface vs total area) |
| V18 | Geography | "Pulau Jawa cuma 7 persen luas Indonesia, tapi isinya berapa persen penduduk?" **(DONE: Ep028)** (added by weekly review 2026-11-29) | Java shrunk beside the archipelago; population dots filling it | A small island with more than half of the people; keep it neutral, no doom framing | Guess the share · "Kamu tinggal di pulau apa?" | BPS land area and Census 2020 population by island (check exact shares) |
| V19 | Geography | "Pulau Sebatik: satu pulau, dibagi dua negara?" (added by weekly review 2026-12-06) | Borneo map zoom to Sebatik; the island split in two, true area bars | A small island shared by Indonesia and Malaysia; fits the Kalimantan winner (Ep011); map facts only, no dispute angle | Guess how big it is · "Kamu pernah ke perbatasan?" | Wikipedia "Sebatik Island" (area, split); BIG / Kemendagri facts; check wording stays neutral |
| V20 **(DONE: Ep036)** | Geography | "Sulawesi berbentuk huruf K: seluas apa dibanding negara lain?" (added by weekly review 2026-12-06) | Sulawesi at true scale over a country outline; the four peninsulas labelled | Island shape and size vs a country (compute from areas); why the shape (tectonics, simple) | Guess which country fits inside · "Kamu dari semenanjung mana?" | Wikipedia "Sulawesi" (area, rank); the compared country area from Wikipedia list |
| V21 **(DONE: Ep031)** | Kenapa/flag | "Kenapa bendera Indonesia dan Polandia sama-sama merah putih, tapi terbalik?" (added by weekly review 2026-12-06) | Both flags at true ratio, one flipped over the other | Ep018 pattern (flag comparison): Poland white over red, Indonesia red over white; Poland Flag Day 2 May; ratios 5:8 vs 2:3 | Guess which is on top · "Bendera mana yang kamu hafal lebih dulu?" | Wikipedia "Flag of Poland", "Flag of Indonesia"; check ratios and Flag Day |
| V22 **(DONE: Ep035)** | Kenapa/flag | "Kenapa bendera yang dikibarkan tiap 17 Agustus bukan Bendera Pusaka yang asli?" (added by weekly review 2026-12-06) | Timeline from 1945 to the replicas; Jakarta map | Hand-sewn 1944-45 (Fatmawati); replicas used since 1969 to protect the original; where the original is kept | Guess the year · "Kamu pernah ikut upacara?" | Wikipedia "Bendera Pusaka"; Setneg / Museum sources (check dates; no political angle) |
| V23 **(DONE: Ep043)** | Kenapa/flag | "Kenapa bendera Indonesia dan Singapura sama-sama merah putih, tapi beda?" (added by weekly review 2026-12-13) | Both flags at true ratio, one over the other; the crescent and five stars of Singapore drawn on top | Ep018 / Ep031 pattern (flag comparison, the best category): both red over white; Singapore adds a crescent and five stars; check what each colour stands for and each ratio | Guess which has the stars · "Kamu hafal bendera tetangga yang mana?" | Wikipedia "Flag of Singapore", "Flag of Indonesia"; check meanings and ratios; flag look only, no politics |
| V24 **(DONE: Ep049, emergency)** | Kenapa/flag | "Kenapa bendera Merah Putih berukuran 2:3, bukan seperti bendera Monako yang hampir persegi?" (added by weekly review 2026-12-13) | Indonesia 2:3 beside Monaco 4:5 and Switzerland 1:1, same height | Follows the Ep018 winner with a new twist: flag ratios differ by country; Indonesia's size rule is in law (check article and year); some flags are square | Guess the ratio · "Bendera mana yang paling kotak?" | Wikipedia "Flag of Indonesia", "Flag of Monaco", "Flag of Switzerland"; UU No. 24 Tahun 2009 on the flag (check the article) |
| V25 | Geography | "Sumatra lebih dari tiga kali luas Jawa, tapi isinya cuma sebagian kecil penduduk?" (added by weekly review 2026-12-13) | Java laid over Sumatra at true scale; population dots on both | Pairs with the Ep028 result (Java 7% of the land, 56% of the people): Sumatra ~473.000 km² vs Java ~128.000 km²; share of people from BPS (check year); keep it neutral, no doom framing | Guess how many Javas fit · "Kamu tinggal di pulau yang mana?" | Wikipedia "Sumatra", "Java"; BPS census population by island (check year) |
| V26 | Kenapa/flag | "Kenapa ada empat bendera yang mirip Merah Putih kita: Monako, Polandia, Singapura, dan Greenland?" (added by weekly review 2026-12-20) | The four flags at true ratio beside ours; red and white areas highlighted | Ep018 / Ep031 / Ep043 pattern (the best category): which flags are exact twins, which are mirrored; check every flag (Greenland is white over red with a disc: say how it differs); no politics | Guess which one is the real twin · "Bendera mana yang kamu kira kembar?" | Wikipedia "Flag of Indonesia", "Flag of Monaco", "Flag of Poland", "Flag of Singapore", "Flag of Greenland" |
| V27 | Kenapa/flag | "Kenapa Merah Putih katanya berasal dari warna gula kelapa? (menurut sejarah lisan)" (added by weekly review 2026-12-20) | Timeline from Majapahit-era red-and-white banners to 1945; the flag on a paper map of Java | Flag comparison shape with a history twist: the "gula kelapa" origin is a tradition, told as "konon / menurut sejarawan"; the 1945 official flag date | Guess the century · "Kamu hafal sejarah benderamu?" | Wikipedia "Flag of Indonesia" (history); Setneg or Arsip Nasional (check wording) |

**Order (weekly review 2026-11-29, Ep023-Ep037; replaced from Ep028 by "Data order and new categories", 3 Dec 2026):** Evidence (`shared/WHAT_WORKS.md`, 2026-11-29): history with a hidden-for-centuries twist (Ep007 19,524) and geography with a size comparison (Ep001 4,968, Ep011 4,864) lead; Kenapa with a flag comparison (Ep018 6,049) is second; animals (Ep009 2,008 at 40.5%, Ep012 1,363) and food (Ep016 1,357) trail; timely is mixed (Ep010 3,602, Ep015 958). No category twice in a row, timely slots Ep025/030/035 (category at make time, not stored ahead).
Ep023 V14 (geography) · Ep024 V15 (history) · Ep025 Timely · Ep026 V17 (geography) · Ep027 Series Part 1: Krakatau 1883 vs Tambora 1815 · Ep028 Series Part 2 · Ep029 V11 (records) · Ep030 Timely · Ep031 V16 (history) · Ep032 K3 (Kenapa, sink) · Ep033 V18 (geography) · Ep034 K8 (Kenapa, AC) · Ep035 Timely · Ep036 #8 (geography, volcanoes) · Ep037 Series Part 1: Garis Wallace (Part 2 = Ep038). Later: #9 Toba (the bottleneck theory stays out; V17 covers the lake). Use Krakatau + Tambora, not the Rempah/Manhattan series (Ep004's angle was weak). No animal topic unless it has a place and a hidden twist; no second-person opening for the next 3 episodes.

## Data order and new categories (owner, 3 Dec 2026: "full gas", more varied)
**Evidence (YouTube, views):** winners: Borobudur hidden for centuries (Ep007, 20.9K), Indonesia wider than the USA
(Ep001, 7.3K), the flag twin with Monaco (Ep018, 7.3K), Kalimantan one island three countries (Ep011, 5.6K). Weak:
science/astronomy (Ep008, Ep010, Ep015, Ep020, Ep025) and language (Ep005, Ep014), 1K-3.6K.
**Rules from now on:**
- Most slots go to the winners' shapes: **sejarah** stories with a hidden/forgotten twist, **Indonesia vs dunia** size or
  number comparisons, flag/Kenapa comparisons, and island/border geography.
- Science/astronomy and language: at most 1 in 10 episodes, and only when it is a strong timely slot.
- New categories mixed into the rotation: **horor** (ghost stories, urban legends), **mitos** (Nusantara myths and folk
  tales), **sejarah** (history stories), **kasus** (famous old cases, historical mysteries). Story rules and limits:
  `fakta-video/CLAUDE.md` "Scene library and story rules" (legends always "legenda / konon / menurut cerita rakyat", never
  fact; no gore; kasus only old, documented or court-decided, no victims' names in recent cases, no speculation about guilt).
- No category twice in a row still holds. The weekly review compares categories (median views at 48 h) and moves slots to
  the winners (`ci/WEEKLY_REVIEW.md` §2c).
- Sources below are where to START: the episode run verifies every fact in its own sources and drops what fails.
  Myth and horror items need sources for the REAL facts in them (place, building, date) and for "this is the legend".

**Order for Ep046-Ep055 (rewritten by weekly review 2026-12-20; Ep045 is made; timely slots Ep050/Ep055 decided at make time):**
Evidence (`shared/WHAT_WORKS.md`, 2026-12-20, "FaktaMantra by category", views at 48 h and subs per 1,000): Kenapa/flag is first (Ep018 6,049, Ep005 3,449, Ep031 2,425; median 3,449; 1.2 subs per 1,000); vs dunia second (Ep001 4,968, Ep029 1,097; median 3,032.5; 1.5 per 1,000, early sign); geography median 1,911 but the lowest conversion (0.5 per 1,000, 7 episodes); sejarah median 1,310 with one outlier (Ep007 19,524) and the most subs in total; timely science 1,306.5; Kenapa how-it-works the lowest (Ep022 262, Ep027 1,103). Horor Ep039 1,007 (2.0 per 1,000) and mitos Ep037 1,206 have one tracked episode each (Ep042 horor and Ep041, Ep043, Ep044 have no numbers yet), kasus none: not judged.
Ep046 D5 vs dunia (Borobudur vs Angkor Wat, the Ep007 winner's topic) · Ep047 V24 Kenapa flag · Ep048 D7 vs dunia (old-format control: map topic) · Ep049 M1 mitos (second mitos before judging) · Ep050 Timely · Ep051 V26 Kenapa flag · Ep052 H3 horor (third horor with Ep042) · Ep053 D3 vs dunia (old-format control: number bars) · Ep054 S3 sejarah (temple with a twist) · Ep055 Timely; then V27 Kenapa flag, D20 vs dunia, V25 geography, K1 kasus (a series Part 1 slot only if newFormats is on), S21 sejarah, D19 vs dunia.
Rules kept: no category twice in a row; timely on Ep050/Ep055 (never science twice in a row; a non-science angle if one exists); science and language at most 1 in 10 (only through the timely slots); a category with fewer than 2 episodes (horor, mitos, kasus) gets at least 2 before it is judged; no Kenapa how-it-works; the old-format control episodes (number % 8 is 0 or 5: Ep048, Ep053) take map or infographic topics. vs dunia 3 of 10 and Kenapa flag 2 of 10: the two best categories get 5 of the 10 slots; geography has 0 of the 10 (views but the lowest conversion; V25 follows right after) and sejarah 1.
While FAKTA_SCENES is off (old style), live episodes take the next topic in this order that suits a map/infographic episode (Kenapa flag, geography, vs dunia) and leave the story topics (kasus, mitos, horor, sejarah) for the scene library. After Ep050: same mix.

### Sejarah: history stories (S1-S20)
| # | Hook | Story beats / scenes | Sources to start from |
|---|---|---|---|
| S1 | "Tahun 671, biksu dari Cina belajar di Sumatra" | I-Tsing sails to Sriwijaya, 1.000+ biksu; map zoom to Palembang, sea + ships, timeline | Wikipedia "Yijing (monk)", "Srivijaya"; I-Tsing's own account |
| S2 | "Sumpah yang menyatukan Nusantara: Palapa" | Gajah Mada 1336, oath not to eat palapa until Nusantara united; map of Majapahit's claimed reach | Wikipedia "Gajah Mada", "Palapa Oath"; Pararaton |
| S3 **(DONE: Ep054)** | "Candi yang dibangun ulang batu demi batu" | Prambanan 9th c., fell in an earthquake, main temple reconstruction finished 1953; before/after | UNESCO "Prambanan Temple Compounds"; Wikipedia "Prambanan" |
| S4 | "Armada raksasa Cheng Ho mampir ke Semarang" | 1405-1433 voyages, ships far bigger than Columbus's; Sam Poo Kong; split ship sizes (⚠ ship size disputed: say "konon" or compare fleet size instead) | Wikipedia "Zheng He", "Sam Poo Kong" |
| S5 | "Tulisan tertua di Indonesia ada di tiang batu" | Kutai Yupa inscriptions ~400 M, Mulawarman; timeline | Wikipedia "Kutai Martadipura", "Yupa"; Museum Nasional |
| S6 | "Raja yang meninggalkan jejak kaki di batu" | Prasasti Ciaruteun, Purnawarman of Tarumanagara, footprints like Wisnu | Wikipedia "Ciaruteun inscription", "Tarumanagara" |
| S7 | "Kapal dari relief Borobudur berlayar sampai Afrika" | 2003-2004 the replica Samudra Raksa sailed Jakarta to Ghana (Cinnamon Route); relief > paper sea > map route > today in museum | Wikipedia "Samudra Raksa"; Borobudur Ship Expedition; Museum Samudra Raksa |
| S8 | "Teks proklamasi diketik malam hari, bukan siang" | 16-17 Aug 1945 at Maeda's house, handwritten draft, typed by Sayuti Melik, read 10:00 at Pegangsaan Timur 56; timeline | Wikipedia "Proclamation of Indonesian Independence"; Museum Perumusan Naskah Proklamasi |
| S9 | "Indonesia Raya pertama kali dimainkan pakai biola" | 28 Oct 1928, W.R. Supratman played it on violin at the Youth Congress; split then/now | Wikipedia "Indonesia Raya", "Wage Rudolf Supratman" |
| S10 | "Surat seorang perempuan yang jadi buku" | Kartini's letters published 1911 ("Door Duisternis tot Licht"), later "Habis Gelap Terbitlah Terang"; timeline | Wikipedia "Kartini" |
| S11 | "Manusia 1 meter dari Flores" | Homo floresiensis found 2003 at Liang Bua; adult about 1,1 m; map zoom + split heights | Brown et al. 2004 Nature; Wikipedia "Homo floresiensis" |
| S12 | "Fosil manusia purba Jawa ada di Belanda" | Dubois found "Java Man" at Trinil 1891; the fossils went to Leiden (Naturalis); check the latest on any return | Wikipedia "Java Man"; Naturalis; news on the Dubois collection |
| S13 **(DONE: Ep038)** | "Jalan 1.000 km yang dibangun dalam 3 tahun" | Jalan Raya Pos Anyer-Panarukan 1808-1811 under Daendels; map route draws itself (keep the forced-labour deaths off the voice) | Wikipedia "Great Post Road" |
| S14 **(DONE: Ep047)** | "Kapal pertama keliling dunia pulang bawa cengkih dari Tidore" | Magellan's expedition: Victoria loaded cloves in Tidore 1521, home 1522; route map + paper sea | Wikipedia "Magellan expedition", "Tidore"; Pigafetta's journal |
| S15 | "Buku tata bahasa Melayu dari pulau kecil" | Raja Ali Haji, Pulau Penyengat, Gurindam Dua Belas 1847, Malay grammar; map zoom to Penyengat | Wikipedia "Raja Ali Haji", "Penyengat" |
| S16 **(DONE: Ep033, Muna hand stencil variant)** | "Lukisan tertua di dunia ada di Sulawesi" | Leang Tedongnge pig ≥45.500 tahun (2021), Leang Karampuang ≥51.200 tahun (2024); timeline vs Lascaux | Brumm et al. 2021 Sci. Adv.; Oktaviana et al. 2024 Nature |
| S17 | "Benteng Belanda di Makassar awalnya milik Gowa" | Benteng Ujung Pandang built by Gowa 1545, taken and renamed Fort Rotterdam 1667; before/after | Wikipedia "Fort Rotterdam" |
| S18 | "29 negara datang ke Bandung" | Konferensi Asia-Afrika April 1955; map with 29 countries lighting up; numbers | Wikipedia "Asian-African Conference"; Museum KAA |
| S19 | "Kapal tanpa gambar teknik, tapi masuk UNESCO" | Pinisi art of boatbuilding, UNESCO intangible heritage 2017; paper harbour | UNESCO ICH "Pinisi, art of boatbuilding in South Sulawesi" |
| S20 | "Kenapa ada Hari Batik tanggal 2 Oktober?" | UNESCO listed batik 2 Oct 2009; timeline + paper village | UNESCO ICH "Indonesian Batik" |
| S21 | "Kapal Borobudur berlayar sampai Ghana" (added by weekly review 2026-12-20) | A ship copied from a Borobudur relief (Samudra Raksa) built 2003 and sailed 2003-2004 to Madagascar and Ghana; timeline + map of the route; fits the Borobudur winner (Ep007) with a new twist | Wikipedia "Samudra Raksa"; Borobudur ship relief sources (check dates and route) |

### Indonesia vs dunia (D1-D15)
| # | Hook | Comparison / scene | Sources |
|---|---|---|---|
| D1 | "Pulau Papua hampir sebesar Turki!" **(DONE: Ep029)** | New Guinea ~785.750 km² vs Turki ~783.560 km²; split overlay to scale | Wikipedia "New Guinea", "Turkey" (areas) |
| D2 | **(DONE: Ep041)** "Sumatra lebih luas dari Swedia" | Sumatra ~473.000 km² vs Swedia ~450.000 km²; split overlay | Wikipedia "Sumatra", "Sweden" |
| D3 | "Penduduk Pulau Jawa lebih banyak dari Rusia" | Jawa ~150+ juta vs Rusia ~146 juta (check years); numbers bars | BPS; UN World Population Prospects |
| D4 **(DONE: Ep053)** | "Jabodetabek vs seluruh Australia" | metro population ~30+ juta vs Australia ~27 juta (check definitions); dot grid | BPS; ABS |
| D5 **(DONE: Ep046)** | "Borobudur 300 tahun lebih tua dari Angkor Wat" | 9th c. vs 12th c.; timeline both | UNESCO pages for both |
| D6 | "17.000 pulau vs Filipina 7.641" | island counts; numbers + map | BIG/Kemendagri island count; NAMRIA (Philippines) |
| D7 | "Gunung api aktif: Indonesia vs Jepang" | ~127 vs ~111 active volcanoes; paper volcano + bars | PVMBG; Japan Meteorological Agency |
| D8 | "Monas lebih tinggi dari Big Ben" | 132 m vs 96 m (Elizabeth Tower); split bars + paper city | Wikipedia "National Monument (Indonesia)", "Big Ben" |
| D9 | "Suramadu 2 kali Golden Gate" | ~5,4 km vs ~2,7 km; split bars | Wikipedia "Suramadu Bridge", "Golden Gate Bridge" |
| D10 | "Pulau Jawa = Inggris?" | Java ~128.300 km² vs England ~130.300 km²; split overlay to scale | Wikipedia "Java", "England" |
| D11 | "Masjid Istiqlal vs Stadion Wembley" | capacity ~200.000 vs 90.000; dot grid | Wikipedia "Istiqlal Mosque", "Wembley Stadium" |
| D12 **(DONE: Ep030)** | "Kebun Raya Bogor lebih tua dari Kebun Raya Singapura" | 1817 vs 1859; timeline + paper | Wikipedia "Bogor Botanical Gardens", "Singapore Botanic Gardens" |
| D13 | "Puncak Jaya lebih tinggi dari puncak Pegunungan Alpen" | 4.884 m vs Mont Blanc ~4.806 m; split bars + map zoom | Wikipedia "Puncak Jaya", "Mont Blanc" |
| D14 | "Bali 8 kali Singapura" | ~5.780 km² vs ~735 km²; split overlay | Wikipedia "Bali", "Singapore" |
| D15 | "Sungai Kapuas 3 kali Sungai Thames" | ~1.143 km vs ~346 km; map + bars | Wikipedia "Kapuas River", "River Thames" |
| D16 | "Selat Sunda lebih sempit dari Selat Dover" (added by weekly review 2026-12-06) | narrowest Sunda Strait ~ 24-28 km vs Dover Strait ~ 33 km (check each narrowest point); split map to scale | Wikipedia "Sunda Strait", "Strait of Dover" |
| D17 **(DONE: Ep032)** | "Danau Matano sedalam hampir dua Menara Eiffel" (added by weekly review 2026-12-06) | Lake Matano depth ~ 590 m vs Eiffel Tower 330 m; vertical bars to scale; deepest lake in Southeast Asia (check) | Wikipedia "Lake Matano", "Eiffel Tower" |
| D18 **(DONE: Ep044)** | "Segitiga Terumbu Karang: Indonesia punya sebagian besar jenis karang dunia" (added by weekly review 2026-12-13) | Coral Triangle outline over the world map; coral species bars Indonesia vs the Caribbean (check numbers) | WWF Coral Triangle; Veron et al. 2009 (species counts, check); Wikipedia "Coral Triangle" |
| D19 | "Borobudur dibangun dari sekitar 2 juta batu, hampir sebanyak Piramida Giza" (added by weekly review 2026-12-13) | Stone-block bars Borobudur vs Great Pyramid; paper temple built up block by block; ties to the Ep007 winner | UNESCO "Borobudur"; Wikipedia "Borobudur", "Great Pyramid of Giza" (block counts are estimates: say "sekitar", check both) |
| D20 | "Kalimantan Indonesia lebih luas dari Jerman" (added by weekly review 2026-12-20) | Indonesian Kalimantan ~539.460 km² vs Germany ~357.600 km² (check each); split overlay to scale; follows the Ep011 Kalimantan winner | Wikipedia "Kalimantan", "Germany" (areas); BPS (check) |

### Horor: ghost stories and urban legends (H1-H10), ALWAYS "legenda / konon / menurut cerita"
| # | Hook | Real facts + the legend | Sources |
|---|---|---|---|
| H1 **(DONE: Ep039)** | "Gedung seribu pintu di Semarang" | Lawang Sewu built 1904-1907 for the NIS rail company; konon haunted; real door count (check, often cited ~400+) | Wikipedia "Lawang Sewu"; KAI heritage |
| H2 | "Kuntilanak: kenapa nama kota Pontianak?" **(DONE: Ep042)** | legend says the sultan chased off kuntilanak when founding the city 1771; real founding date | Wikipedia "Pontianak", "Kuntilanak" |
| H3 | "Kenapa pocong melompat? (menurut cerita)" | the folk explanation (tied shroud); burial custom described respectfully, no corpse imagery | Wikipedia "Pocong"; folklore studies |
| H4 | "Tuyul: tuyul 'pencuri uang' dalam cerita rakyat" | the legend; what it says about old village economies (sourced folklore study) | Wikipedia "Tuyul" |
| H5 | "Leak Bali" | legend of leak; it is also part of Calonarang dance; paper village at night | Wikipedia "Leyak", "Calon Arang" |
| H6 | "Kereta hantu Manggarai" | urban legend; the real Manggarai station history (1918) | Wikipedia "Manggarai railway station"; the 2020s film is NOT a source |
| H7 | "Genderuwo" | Javanese legend; how the stories describe it (no gore) | Wikipedia "Genderuwo" |
| H8 | "Wewe Gombel: hantu yang 'menyembunyikan' anak" | legend of Bukit Gombel, Semarang; a folk warning to keep kids home at dusk | Wikipedia "Wewe Gombel" |
| H9 | "Palasik dari Minangkabau" | legend; Minang folklore context | folklore sources (check) |
| H10 | "Banaspati: bola api dalam cerita Jawa" | legend; possible natural explanations told as possibilities, not fact | folklore sources (check) |

### Mitos: Nusantara myths and folk tales (M1-M10), ALWAYS "legenda / menurut cerita rakyat"
| # | Hook | Legend + the real place | Sources |
|---|---|---|---|
| M1 **(DONE: Ep051)** | "Batu Malin Kundang memang ada di Padang" | the tale; the rock at Pantai Air Manis (a sculpture from the 1980s, check) | Wikipedia "Malin Kundang" |
| M2 | "Gunung yang bentuknya perahu terbalik" | Sangkuriang legend; Tangkuban Perahu's real shape and height (2.084 m) | Wikipedia "Sangkuriang", "Tangkuban Perahu" |
| M3 | "Danau Toba dari seekor ikan?" | the legend of Toba; the real caldera (pairs with Ep026 facts, no repeat of its numbers) | Wikipedia "Lake Toba" (legend section) |
| M4 **(DONE: Ep037)** | "1.000 candi dalam satu malam?" | Roro Jonggrang legend; real Candi Sewu has 249 temples; Prambanan | Wikipedia "Roro Jonggrang", "Sewu" |
| M5 **(DONE: Ep056)** | "Kamar hotel yang disiapkan untuk Nyi Roro Kidul" | legend; Room 308 at Samudra Beach Hotel kept for her (documented) | Wikipedia "Nyai Roro Kidul" |
| M6 | "Kenapa namanya Banyuwangi: air yang harum" | the legend of Sri Tanjung; the real city | Wikipedia "Banyuwangi" |
| M7 | "Timun Mas dan raksasa" | the tale; told with paper scenes | folklore collections |
| M8 | "Batu Menangis dari Kalimantan Barat" | the tale; the real place (check) | folklore collections |
| M9 | "Ande-Ande Lumut" | the tale | folklore collections |
| M10 | "Si Pitung: legenda atau orang nyata?" | the Betawi folk hero; what records show (Dutch newspapers 1890s) vs the legend | Wikipedia "Si Pitung"; Margreet van Till's study |
| M11 | "Danau Rawa Pening: dari tanah yang jadi danau? (menurut legenda)" (added by weekly review 2026-12-20) | the Baru Klinting legend told as legend only; the real lake in Central Java (area, depth: check) | Wikipedia "Rawa Pening", "Baru Klinting" |

### Kasus: famous old cases and historical mysteries (K1-K10), sourced, no speculation about guilt
| # | Hook | Case | Sources |
|---|---|---|---|
| K1 | "Kitab kuno yang dibawa ke Belanda lalu pulang" | Nagarakretagama taken from Lombok 1894, returned to Indonesia 1973 | Wikipedia "Nagarakretagama" |
| K2 | "Tongkat Diponegoro pulang setelah 180 tahun" | Kiai Cokro returned from the Netherlands 2015 | Wikipedia "Diponegoro"; news 2015 |
| K3 | "Keris Diponegoro: asli atau bukan?" | returned 2020; the debate about identification (report both sides, no verdict) | news 2020; Rijksmuseum statements |
| K4 | "Harta karun kapal karam Cirebon" | 10th-century wreck found 2003; the 2010 auction that drew few bids | Wikipedia "Cirebon shipwreck" |
| K5 | "Kapal Arab abad ke-9 penuh keramik Tiongkok di Belitung" | Batu Hitam wreck found 1998, cargo now in Singapore | Wikipedia "Belitung shipwreck" |
| K6 | "Kasus yang melahirkan 'peninjauan kembali'" | Sengkon and Karta (1974-1980): court-decided, led to case review in Indonesian law; no victims' names | Wikipedia "Sengkon dan Karta"; Mahkamah Agung |
| K7 | "Lukisan Raden Saleh yang 'membalas' pelukis Belanda" | "Penangkapan Pangeran Diponegoro" (1857) vs Pieneman's version; came to Indonesia 1978 | Wikipedia "The Arrest of Pangeran Diponegoro" |
| K8 | "Buku yang membongkar Lebak" | Multatuli's Max Havelaar 1860 | Wikipedia "Max Havelaar" |
| K9 | "Kerajaan palsu di Purworejo" | Keraton Agung Sejagat 2020, court-decided (no victims) | news 2020; court ruling |
| K10 | "Arca museum yang diganti palsu" | Museum Radya Pustaka Solo 2007, statues swapped for fakes, court-decided (check details) | news 2007-2008 (check) |

## Series (2-part stories) — owner, 22 Nov 2026
About 1 in 5 episodes: Part 1 on episode numbers ending in 7, Part 2 on the next one (rules in `ci/CLOUD_RULES.md`,
"Series (2-part)"). Pick a topic that honestly has two halves (a story with a turn, a question with a surprising second
answer, a contest with a final). Part 1 ends on a real cliffhanger and "Part 2 tomorrow."; Part 2 opens with a one-line
recap. Titles end in "(Part 1)" / "(Part 2)". Mark used series here: `Series: EpNN7+EpNN8 <story>`.
Series ideas (owner, 22 Nov 2026):
- **Rempah: dari Maluku ke dunia (2 bagian)**: Bagian 1 = cengkih dan pala, harganya di Eropa vs di Banda, kapal-kapal datang; ends "Kenapa Belanda rela menukar Manhattan? Besok." Bagian 2 = Run vs Manhattan (Breda 1667) dan apa yang terjadi pada harga rempah. (Do not repeat Ep004's angle word for word: new numbers, new map route.)
- **Krakatau 1883 vs Tambora 1815 (2 bagian)**: Bagian 1 = Krakatau's sound and pressure wave; ends "Tapi ada letusan yang jauh lebih besar. Besok." Bagian 2 = Tambora, the "year without a summer" in Europe 1816. (Non-tragic framing: science and size, no victim counts.)
- **Garis Wallace (2 bagian)**: Bagian 1 = two islands 35 km apart with different animals; ends on the question why. Bagian 2 = the ice-age sea levels and the deep strait.

## Come-back line (owner, 1 Dec 2026)
Viewers are 98.9-99.8% new on all three channels, so every episode points to the next one. The comment job adds a
last line to the comment it posts at publish time: "Besok: <title of the next episode> Follow biar nggak ketinggalan."
(the next episode's title from its Uploads row; "Berikutnya:" when it is not the next day). So: write the pinned-comment
question so it reads well with that line after it, and write titles that also work as a teaser for yesterday's
viewers. Two more ideas, not yet in use: the 2-part series (already 1 in 5) and a recurring character or running gag.
- **E1 (emergency, DONE: Ep040, 13 Dec 2026):** Jan Carstensz 1623 saw snow near the equator and was laughed at; Puncak Jaya is the highest mountain on any island (sejarah/geografi, evergreen).
- **E2 (emergency, DONE: Ep045, 17 Dec 2026):** Cina selebar Indonesia (hampir 5.000 km) tapi cuma satu zona waktu; di ujung barat (Xinjiang) matahari terbit jam 10 pagi di musim dingin (geografi, evergreen; bank #4 with a new WOW).
- **E3 (emergency, DONE: Ep048, 22 Dec 2026):** Pulau Miangas ~92 km dari Filipina tapi ~500 km dari Manado; arbitrase Palmas 1928 (Huber): dekat saja bukan dasar milik, yang menentukan kuasa nyata (geografi/hukum, evergreen; Sebatik V19 dropped because its border changed in 2026).
- **E4 (emergency, DONE: Ep049, 22 Dec 2026):** cuma dua bendera negara yang persegi sempurna (Swiss dan Vatikan); Merah Putih 2:3 diatur UU 24/2009, Monako 4:5; Nepal satu-satunya bendera bukan persegi panjang (Kenapa/flag, bank V24, evergreen).
- **E5 (emergency, DONE: Ep052, 25 Dec 2026):** Selat Sunda hanya 24 km di titik tersempit, lebih sempit dari Selat Dover (~33 km); dasar dangkal (~20 m) dan laut zaman es turun ~120 m, jadi Jawa dan Sumatra dulu nyambung (geografi, evergreen; bank D16 with a new WOW).

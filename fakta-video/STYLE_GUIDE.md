# FaktaMantra style guide: the quality gate (owner 9 Dec 2026, OWNER_RULES Q1-Q11)

Every FaktaMantra video (daily, stock, compilation, test) must pass this before release. The visual parts apply to
Country Flux where they fit. A video that fails is rebuilt (max 2 rebuilds) or parked: **never released**.
Why it exists: Ep033 (cap tangan Muna) opened with a drawn-out "Hah?", asked a tebak anyone could compute
(67.800 vs 20.000 years, "berapa kali lebih tua?"), drew the hands as blocky shapes with spikes on flat sandstone
panels, and put "GAYA KHAS" in the top-left corner.

## 1. Opening (Q1)
- One quick reaction word in the same line as the hook: `"Hah?! Tau gak sih, ..."`. 0.3-0.5 s, then straight in
  (pause max 0.3 s). No "Haaah", no "Hah...", never alone on its own line. No reaction at all is also fine.
- Direction for the voice: "a quick surprised 'Hah?!', short and sharp, then straight on".

## 2. Tebak (Q2)
- The answer must be NEW information the viewer cannot work out. Never ask for a ratio, difference, sum or
  "lebih ... berapa" after the numbers were already said. Good: "Coba tebak, catnya dibuat dari apa?" -> a surprising
  material. Bad: both ages, then "berapa kali lebih tua?".
- The reveal is a WOW line (F11-F20): verified, sourced, new to the channel.

## 3. Layout grid (Q5), 1080 x 1920
| zone | y | what goes there |
|---|---|---|
| top label row | 140-240 | ONE `<Pill>` (topic / "Tebak dulu di komentar"), centred |
| headline zone | 230-600 | `<Headline>` / `<Counter>` / a `<Stamp>` (max one big text at a time), centred |
| picture band | 600-1120 | THE SUBJECT. No text here (map labels on their pin are the only exception) |
| lower row | 1120-1320 | `<Stamp>` / `<Pill>`, centred, or TWO pills as a symmetric pair (x and 1080 - x, same y) |
| captions | 1390-1467 | the caption line only |
| app UI | below 1536 | nothing |
- Side margin 60 px: no text box closer to the edge. Centred means x = 540; pairs are mirrored (x1 + x2 = 1080).
- Hierarchy: one headline OR one counter at a time; a pill is smaller than the headline; a stamp is the loudest thing
  and appears on the beat word only.
- Scene-internal labels follow the same rows (the before/after tags are centred on the top label row since 9 Dec).
- **BAD:** `style/bad-ep033-gaya-khas.jpg`: "GAYA KHAS" floats in the top-left corner, the "UNIK BANGET!" stamp
  covers the hand, the hand has spikes, the background is a plain sandstone gradient.
- Machine: `story-check` "gate" refuses a Pill/Stamp/Headline off the rows, off-centre without a mirrored twin.

## 4. Backgrounds (Q4)
- Every frame: a rich, ON-TOPIC background with texture, depth, light and layers (parallax). A flat gradient or a
  plain panel alone fails, even with a prop in the middle.
- Every `<Shot bg=...>` gets the `<Backdrop>` floor automatically (soft light blobs, stone/paper grain, contour lines,
  a slow light sweep, a vignette). It is only the floor: put the topic's own world on top: a cave wall (rock grain,
  cracks, torch light falling off into darkness), the sea, a city, a forest, a lab.
- Custom panels in an episode (`HandWall`, cross-sections...) draw their own texture too: use `<Backdrop>` inside
  them, or layered shapes with light and shadow.
- **BAD:** `style/bad-ep033-empty-tebak.jpg`: an almost empty dark frame during the tebak.
- **GOOD:** `style/good-ep033-map.jpg`: real satellite texture, depth, one clear label on the grid.
- Machine: `ci/frame-gate.mjs` (in verify, a frame every 3 s): over 40% of the picture band without detail = fail.

## 5. Props (Q3)
- Instantly recognizable at a glance on a phone, drawn with care: real silhouettes, soft shading, ink outline, the
  palette. A cave hand stencil = a real hand outline (palm, five fingers with joints, thumb) with soft SPRAYED edges
  (blurred ochre halo, speckles), ochre/red on rock, the rock showing through. Never blocky rectangles, never spikes.
- If a prop can't be drawn well, show something else that tells the line (a map, a counter, a scene).
- Ready-made (src/scenes/cave.tsx, stills: composition `CaveShowcase`): `<CaveWall>` (layered rock, strata, cracks,
  torch light, rock edges in front), `<HandStencil>` (a real hand silhouette, sprayed ochre, `spray` 0..1 animates the
  blowing, `pointed` = the Sulawesi narrowed fingertips), `<StencilWall>` (wall + one big stencil + two old faded ones).
  Bar for every new prop: as recognizable as these.

## 6. Colour, contrast, polish (Q6)
- Palette only (kunyit, koral, toska, krim, tinta, angkasa); strong contrast between subject and background
  (luminance spread >= 28 measured, aim 40+); one focal point per frame: the eye knows where to look in 0.3 s.
- Text always on its pill or with the ink shadow; never thin text on a busy background.
- Consistent: the same pill style, the same rows, the same stamp style through the whole video.

## 7. The gate itself (Q8-Q11)
1. After the final render, take key frames: hook (~0.4 s), every WOW line, the tebak, the reveal, the ending, plus one
   every ~3 s (no gap over 3.6 s). `node ../ci/frame-gate.mjs renders/EpNNN.mp4 --times 0.4,3,6,... --out <dir>` saves
   the frames and prints the machine numbers.
2. LOOK at every frame and score 1-5: `prop`, `background`, `layout`, `polish`, `words` (matches what is said at that
   moment). 5 = could be a channel thumbnail; 4 = clean, rich, clear; 3 = something plain, crude, floating or unclear.
3. Any score below 4, or a machine FAIL: rebuild that shot (props, background, positions), re-render, score again.
   Count the rebuilds.
4. Write `checks.gate` into result.json:
   `"gate": { "pass": true, "rebuilds": 1, "frames": [{ "t": 0.4, "kind": "hook", "scores": { "prop": 5, "background": 5, "layout": 5, "polish": 4, "words": 5 }, "note": "globe with glow, headline centred" }, ...] }`
5. `ci/verify.mjs` re-measures its own frame every 3 s, refuses a missing, low or failing gate, writes the score table
   to the run summary and a `GATE:` line to PROJECT_LOG (the weekly review counts them). After 2 rebuilds a failing
   video is parked; stock or the emergency episode covers the slot.

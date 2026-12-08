# Weekly compilation: how script.json is written (v3, owner 8 Dec 2026)

The rules are shared/OWNER_RULES.md K1-K9 (owner feedback on the private tests, 8 Dec 2026) and the voice policy
P-1208-c. Plain code does everything except writing the new words: `node ci/compilation.mjs plan ...` picks the week's
Shorts and the voice, then Claude (or a person) writes `ci-out/compilation/<channel>/script.json`,
`node ci/compilation.mjs check --channel <channel>` checks it (title, words, flags, wow, length estimate; nothing is
voiced or rendered), then `build` makes and checks the video (music gaps, countdown cards, extra lengths, total
length), the workflow uploads it and `record` counts the series up and lists the facts told.

Status: Country Flux is LIVE weekly from 12 Dec 2026 (`.github/workflows/compilation.yml`: Saturday 10:30 WIB build,
public at 18:00 WIB; the repository variable COMPILATIONS lists the live channels). FaktaMantra: private tests only
until the owner approves.

## When the workflow asks you (Claude) to write it
1. Read `ci-out/compilation/<channel>/plan.json`: the clips (#N = rank, #1 last), their episodes and titles, `extras`
   = how many extras fit (~6 min), `voice`.
2. For each clip read what the episode already told (Country Flux: `countryballs-video/src/countryballs/episodes/EpNNN*`
   and `countryballs-video/uploads/EpNNN.txt`; FaktaMantra: `fakta-video/episodes/EpNNN.md` and
   `fakta-video/src/episodes/epNNN-script.ts`) and `shared/COMPILATION_FACTS.md` (facts earlier compilations told).
3. Pick at most `plan.extras` clips that have a REAL wow fact to add (WOW rules F11-F19: new to the channel, not
   guessable, a known contrast said and shown first). No good fact = no extra for that clip; never filler. Fewer,
   better extras beat more (retention).
4. Write script.json (format below), run `node ci/compilation.mjs check --channel <channel>`, fix what it names, repeat
   until it passes. Only facts you are sure of, with a source in `sources` (check them on the web when you can); when
   unsure, drop the extra.
5. Never build, upload, commit or change any other file.

## What the video is
- A hype intro of max ~5 s (a fast montage of the week's clips + "Country Flux: this week's best!" /
  "Kompilasi FaktaMantra, fakta paling seru minggu ini!"), then the countdown #N .. #1. Never talk about views.
- Before each clip a ~1 s countdown card (K9): the clip's first frame blurred, a big "#N" pops in with a whoosh/pop,
  the music runs on, no voice. Order: card, clip, (extra), next card ... The builder makes it; nothing to write.
- About 5-6 min in total; never padded. Over 6.5 min is a problem.
- After a clip, optionally a 10-15 s VOICED extra: one wow fact about that clip's topic, rendered with the fakta scene
  library (`fakta-video/src/episodes/CompilationExtra.tsx`, wide 1920x1080: the scene in the middle, the named flags big
  on the left, the key words big on the right).
- One music track runs on under the intro, cards, extras and outro, ducked under the voice; no gap without music over 1 s.
- Title (K8): a numbered series with a hook, never "this week": `Flag Family #N: <hook>` / `Kompilasi FaktaMantra #N:
  <hook>`. You write only the hook (from the week's best story, 3+ words, e.g. "Countries That Secretly Look Related");
  N comes from `ci/compilation-series.json` (published ones + 1).
- Voice (P-1208-c): Country Flux = Kokoro. FaktaMantra = Gemini, voice A (3.1) when it can spare it, else voice B (3.8,
  idle while PomProds is paused); one voice per video; no good voice with quota = no compilation that week (never silent
  text, K7). The plan picks it; nothing to write.

## script.json
```json
{
  "version": 3,
  "hook": "Countries That Secretly Look Related",
  "thumbnail": "Secret flag families", "voice": "af_bella", "music": "<a music file of the channel>",
  "description": "...", "footer": ["Music: ...", "Flag facts: <sources>", "#flags ..."],
  "chapters": { "intro": "This week's best", "outro": "Which one got you?" },
  "intro": { "say": "Country Flux: this week's best!", "screen": "THIS WEEK'S BEST" },
  "outro": { "say": "Which one surprised you most? Tell us below!", "screen": "WHICH ONE GOT YOU?", "flags": ["gh", "sv"] },
  "extras": {
    "Ep029": {
      "title": "Two flags, one old country",
      "sentences": [
        { "say": "Honduras and El Salvador look alike.", "flags": [{ "iso2": "hn", "label": "Honduras" }, { "iso2": "sv" }],
          "beats": [{ "look": "flags", "screen": "THEY LOOK ALIKE" }] },
        { "say": "From 1823 to 1841, they were one country.", "flags": [...],
          "beats": [{ "look": "map", "target": [-86, 12.8], "endKm": 2200, "highlight": ["GTM", "SLV", "HND", "NIC", "CRI"], "screen": "1823: ONE COUNTRY" },
                    { "look": "timeline", "events": [{ "year": 1823, "text": "One country" }, { "year": 1841, "text": "Split up" }] }] }
      ],
      "wow": { "line": 1, "guessable": false, "keys": ["1823", "Federal Republic of Central America"],
               "contrast": { "line": 0, "known": "Honduras and El Salvador look alike", "screen": "THEY LOOK ALIKE" } },
      "sources": ["Wikipedia: Federal Republic of Central America"]
    }
  }
}
```
- `hook`: the title's hook (K8). Never "this week", "weekly", "minggu ini", never views.
- `say`: one sentence per line. The voice reads ~2.3 spoken words/s (a year = 3 words); the check estimates the length.
  FaktaMantra lines are Indonesian in the channel's spoken style (fakta-video/CLAUDE.md 2b); `style` (optional, per
  sentence) is the voice direction (English, a feeling, never a speed).
- `flags`: every country the line names must be here (flag codes = the flag files, ISO alpha-2). A historical flag
  that looked exactly like another country's may stand in with `as` (`{ "iso2": "pl", "as": "cz", "label": "Czechoslovakia 1918" }`).
- `beats`: the line's visuals, in order, sharing its time: a new one every 2-3 s, never the same look twice in a row.
  Looks: `flags` (big flag reveal), `map` (`target` [lon, lat], `endKm`, `highlight` ISO3), `timeline` (`events`),
  `numbers` (`bars`: text, value, unit). `screen`: short words shown big on the right (max ~20 characters).
- `wow`: the fact a viewer could not guess (`guessable: false`), framed by a `contrast` the viewer already knows, said
  and shown before it (`contrast.screen` must be a beat's `screen`). `keys`: words only this fact uses; the check refuses
  the extra when any key is already in an earlier episode (episode files, uploads, `shared/COMPILATION_FACTS.md`, and
  for FaktaMantra the FAKTA_BANK rows marked DONE).
- Sources go in the footer and in each extra's `sources`. No "<" or ">" in the description or footer (YouTube refuses).
- Music: FaktaMantra one of `fakta-video/public/music/*.m4a` except `sad-eyed-waltz` (not approved); Country Flux a file
  in `countryballs-video/public/music/norm`.

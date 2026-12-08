# Weekly compilation: how script.json is written (v2, owner 8 Dec 2026)

The rules are shared/OWNER_RULES.md K1-K7 (owner feedback on the first private tests, 8 Dec 2026 ~20:30). Plain code
does everything except writing the new words: `node ci/compilation.mjs plan ...` picks the week's Shorts, then a person
or Claude writes `ci-out/compilation/<channel>/script.json`, then `node ci/compilation.mjs build --channel <channel>`
checks it (ci/rules.mjs compilationScriptProblems: nothing is voiced or rendered before it passes), builds the video and
checks the result (music gaps, extra lengths, total length). Status: TEST ONLY; the weekly workflow stays off until the
owner approves a private test.

## What the video is
- A hype intro of max ~5 s (a fast montage of the week's clips + "Country Flux: this week's best!"), then the
  countdown #N .. #1. Never talk about views (title, description, chapters, voice, screen).
- About 5-6 min in total; never padded. Over 6.5 min is a problem.
- After a clip, optionally a 10-15 s VOICED extra: one wow fact about that clip's flags, rendered with the fakta scene
  library (`fakta-video/src/episodes/CompilationExtra.tsx`, wide 1920x1080: the scene in the middle, the named flags big
  on the left, the key words big on the right). Skip the extra when there is no real wow fact.
- One music track runs on under the intro, extras and outro, ducked under the voice; no gap without music over 1 s.
- FaktaMantra: only with a voice (Gemini, 2+ days of stock and spare quota after the daily episode); otherwise no
  compilation that week. The Gemini mode is not built yet.

## script.json
```json
{
  "version": 2,
  "title": "...", "thumbnail": "This week's best", "voice": "af_bella", "music": "<file in public/music/norm>",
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
- `say`: one sentence per line. The voice reads ~2.3 spoken words/s (a year = 3 words); the check estimates the length.
- `flags`: every country the line names must be here (flag codes = the flag files, ISO alpha-2). A historical flag
  that looked exactly like another country's may stand in with `as` (`{ "iso2": "pl", "as": "cz", "label": "Czechoslovakia 1918" }`).
- `beats`: the line's visuals, in order, sharing its time: a new one every 2-3 s, never the same look twice in a row.
  Looks: `flags` (big flag reveal), `map` (`target` [lon, lat], `endKm`, `highlight` ISO3), `timeline` (`events`),
  `numbers` (`bars`: text, value, unit). `screen`: short words shown big on the right (max ~20 characters).
- `wow`: the fact a viewer could not guess (`guessable: false`), framed by a `contrast` the viewer already knows, said
  and shown before it (`contrast.screen` must be a beat's `screen`). `keys`: words only this fact uses; the check refuses
  the extra when any key is already in an earlier episode (episode files, uploads, earlier compilations).
- Sources go in the footer and in each extra's `sources`.

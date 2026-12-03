# Credits: WhatIfEp025 ("What if you stood on a new world beyond Pluto?")

Render: `renders/WhatIf_Ep025.mp4` (53.6 s). Template 3.

## Narration
- Generated with the **Google Gemini API**, model `gemini-3.8-flash-tts`, prebuilt voice **Puck**.
  2 API request(s); tempo 1x (pitch kept), pauses inside lines capped at 0.45s.
  AI-generated voice. Use is subject to the Gemini API Terms of Service. Script and direction: this channel.
  Checked line by line with whisper.cpp (MIT licence, run locally).

## Music
- **"Thumb Piano Man" by Freedom Trail Studio**, from the **YouTube Audio Library**.
  Original: `public/music/Thumb Piano Man - Freedom Trail Studio.mp3`; loudness-normalised copy `public/music/whatif/thumb-piano-man.m4a`.
  Section used: 1:07-2:01 of the track (135s long), ducked about 19 dB under the voice.
  Its build at 1:20 lands on the climax (13.0s into the video).
  Licence: YouTube Audio Library. Before publishing, check this track's licence note in YouTube Studio > Audio Library
  (some tracks require an attribution line in the description). Off YouTube, if a platform mutes it, swap to that platform's library.

## Visuals
- Episodes up to Ep009: original flat SVG shapes made for this channel (`src/whatif/components/`). From Ep010: the
  channel's own style kit (`src/kit/`): original low-poly 3D scenes, the channel character Pom, built in code with
  three.js (MIT) via @remotion/three.
- Font: **Montserrat** (Julieta Ulanovsky and contributors), SIL Open Font License 1.1, via `@remotion/google-fonts`.
  Pixel look: **Silkscreen** (Jason Kottke) and **Pixelify Sans** (Stefie Justprince), SIL Open Font License 1.1.

## Sound effects
- Kit episodes: all sound effects (whoosh, impact, tick, pop, ding, splash, crowd, sizzle, heartbeat, clock, shake, wind, rumble, waves, hum) are generated in code by
  `scripts/make-sfx.mjs` for this channel. No third-party audio; nothing to attribute.

## Facts and sources
- 2026 ED138 is currently about 46 astronomical units from the Sun. It is a CANDIDATE dwarf planet (not confirmed); the script says 'possible'. (Nature World News, 2 Nov 2026; Sky at Night Magazine, 30 Oct 2026 (Minor Planet Center announcement 27 Oct 2026))
- Pluto's average distance from the Sun is about 40 AU. (Sky at Night Magazine, 30 Oct 2026; NASA Pluto fact sheet (39.5 AU))
- Sunlight takes about 499 seconds (8.3 minutes) to travel 1 AU. (NASA Solar System Exploration, 'Sun: Facts' (8 min 20 s); IAU light-time for 1 AU = 499.0 s)
- Preliminary diameter estimate, low end: 600 km. UNCERTAIN: it depends on distance, brightness and an assumed reflectivity; infrared data are still needed. (Sky at Night Magazine, 30 Oct 2026; Nature World News, 2 Nov 2026)
- Preliminary diameter estimate, high end: 1,500 km. UNCERTAIN (see above). (Sky at Night Magazine, 30 Oct 2026; Nature World News, 2 Nov 2026)
- Pluto's mean diameter is 2,377 km ('nearly twenty-four hundred'). (NASA Pluto fact sheet (mean radius 1,188.3 km))
- A bright full Moon gives at most about 0.3 lux; direct sunlight on Earth is about 100,000 lux or more. Used for 'over one hundred times brighter than a full Moon' (computed ratio is about 150 or more, using the most generous Moon value). (Wikipedia 'Orders of magnitude (illuminance)' (full moon 0.05-0.3 lux, direct sunlight 100,000 lux); NOAA/NASA sunlight figures)
- Direct sunlight at Earth, lower end of the usual 100,000-130,000 lux range. (Wikipedia 'Sunlight' / 'Lux' illuminance table)
- Matthew Holman (Harvard & Smithsonian) found the object on 13 Oct 2026 by running Rubin Observatory data through a search code that links detections of moving objects across billions of observations. It lies near the crowded Milky Way, where millions of stars hide faint movers. (Sky at Night Magazine, 30 Oct 2026; Nature World News, 2 Nov 2026)
- Ceres, the dwarf planet in the asteroid belt, has a mean diameter of about 940 km (939.4 km). Shown only as a size comparison ball. (NASA Solar System Exploration, Ceres facts (diameter 939.4 km))
- Reporting says there could be many more such worlds. (Sky at Night Magazine headline, 30 Oct 2026)

## Software
- **Remotion** (free for individuals and teams of up to 3; https://www.remotion.dev/license).

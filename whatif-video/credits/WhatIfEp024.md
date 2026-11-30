# Credits: WhatIfEp024 ("What if everyone poured one glass into one pool?")

Render: `renders/WhatIf_Ep024.mp4` (45.2 s). Template 3.

## Narration
- Generated with the **Google Gemini API**, model `gemini-3.8-flash-tts`, prebuilt voice **Puck**.
  1 API request(s); tempo 1x (pitch kept), pauses inside lines capped at 0.45s.
  AI-generated voice. Use is subject to the Gemini API Terms of Service. Script and direction: this channel.
  Checked line by line with whisper.cpp (MIT licence, run locally).

## Music
- **"The World's Fair" by Godmode**, from the **YouTube Audio Library**.
  Original: `public/music/The World's Fair - Godmode.mp3`; loudness-normalised copy `public/music/whatif/the-worlds-fair.m4a`.
  Sections used: 0:18-0:25 of the track for the opening, then 0:00-0:38 from 6.5s into the video (cross-faded); 123s long, ducked about 19 dB under the voice.
  Its rise at 0:08 (from the track's quiet start) lands on the climax (15.0s into the video).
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
- World population about 8.3 billion in 2026. (UN World Population Prospects 2024 (via PRB 2026 data sheet, Worldometer))
- A drinking glass is taken as 250 ml (a common serving size). ASSUMPTION stated for the maths, not a measured fact. (Assumption for the premise; 250 ml is the standard 'one cup' metric measure)
- An Olympic-size pool is 50 m x 25 m x 2 m minimum depth = 2,500 cubic metres (2.5 million litres). (World Aquatics facility rules (50 m x 25 m, 2 m minimum depth), summarised on Wikipedia 'Olympic-size swimming pool')
- The Great Pyramid of Giza is about 138.5 m tall today (146.6 m originally, before the casing stones were lost). (Britannica 'Great Pyramid'; Wikipedia 'Great Pyramid of Giza' infobox)
- The ocean holds about 1.335 billion cubic kilometres of water (other estimates 1.33 to 1.37 billion). The script says 'about one point three billion'. (NOAA National Ocean Service, 'How much water is in the ocean?' (NGDC); Charette & Smith 2010, Oceanography (1.332 billion))

## Software
- **Remotion** (free for individuals and teams of up to 3; https://www.remotion.dev/license).

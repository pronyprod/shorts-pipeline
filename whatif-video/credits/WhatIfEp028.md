# Credits: WhatIfEp028 ("What if you stood on the Moon at noon?")

Render: `renders/WhatIf_Ep028.mp4` (41.9 s). Template 3.

## Narration
- Generated with the **Google Gemini API**, model `gemini-3.8-flash-tts`, prebuilt voice **Puck**.
  3 API request(s); tempo 1x (pitch kept), pauses inside lines capped at 0.45s.
  AI-generated voice. Use is subject to the Gemini API Terms of Service. Script and direction: this channel.
  Checked line by line with whisper.cpp (MIT licence, run locally).

## Music
- **"Just Dance" by Patrick Patrikios**, from the **YouTube Audio Library**.
  Original: `public/music/Just Dance - Patrick Patrikios.mp3`; loudness-normalised copy `public/music/whatif/just-dance.m4a`.
  Section used: 0:40-1:21 of the track (158s long), ducked about 19 dB under the voice.
  Its build at 0:52 lands on the climax (11.9s into the video).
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
- Moon surface areas heat up to about 260 F (127 C) in daylight. The script says the ground 'can reach' 127. Other sources give about 120 C at the equator (Diviner); APPROXIMATE, and it varies by place. (NASA LRO, 'NASA's LRO finds lunar pits harbor comfortable temperatures' (nasa.gov); Space.com / ESA quote 120-123 C)
- Water boils at 100 C at sea-level pressure on Earth. The script says 'hotter than boiling water' (127 > 100). (NIST / standard reference: boiling point of water 100 C at 1 atm)
- The same surface cools to about minus 280 F (minus 173 C) at night. Permanently shadowed polar craters are colder still (ESA: about minus 233 C). The script says 'drops to minus 173'. (NASA LRO (nasa.gov, lunar pits article))
- A day on the Moon lasts about 15 Earth days of sunlight, followed by about 15 Earth days of night (a full lunar day-night cycle is about 29.5 Earth days). Script: 'a day that lasts about fifteen Earth days'. (NASA Science, Moon facts / NASA LRO)
- Twelve people walked on the Moon, all on Apollo missions 11, 12, 14, 15, 16 and 17 (1969-1972). (NASA, Apollo program; Wikipedia 'List of Apollo astronauts' / 'Apollo program')
- Apollo moonwalkers wore a Liquid Cooling Garment under the suit: underwear with a network of thin water tubes that carried body heat away to the backpack, which vented it to space. (NASA, Apollo Lunar Surface Journal 'Working on the Moon: Thermal Environment'; Smithsonian National Air and Space Museum, Apollo A7L suit)
- Apollo 17's second moonwalk lasted about 7 h 37 min and its first about 7 h 12 min, so 'over seven hours' is true. APPROXIMATE for the others. (NASA, Apollo 17 Mission Report / Apollo Lunar Surface Journal (EVA durations))

## Software
- **Remotion** (free for individuals and teams of up to 3; https://www.remotion.dev/license).

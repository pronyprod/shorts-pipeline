# Credits: WhatIfEp026 ("What if you fell through the clouds of Jupiter?")

Render: `renders/WhatIf_Ep026.mp4` (46.7 s). Template 3.

## Narration
- Generated with the **Google Gemini API**, model `gemini-3.8-flash-tts`, prebuilt voice **Puck**.
  2 API request(s); tempo 1x (pitch kept), pauses inside lines capped at 0.45s.
  AI-generated voice. Use is subject to the Gemini API Terms of Service. Script and direction: this channel.
  Checked line by line with whisper.cpp (MIT licence, run locally).

## Music
- **"Stasis" by TrackTribe**, from the **YouTube Audio Library**.
  Original: `public/music/Stasis - TrackTribe.mp3`; loudness-normalised copy `public/music/whatif/stasis.m4a`.
  Sections used: 0:16-0:25 of the track for the opening, then 0:00-0:37 from 8.8s into the video (cross-faded); 168s long, ducked about 19 dB under the voice.
  Its rise at 0:06 (from the track's quiet start) lands on the climax (15.3s into the video).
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
- The Galileo probe hit Jupiter's atmosphere at about 48 km/s relative to the planet. The script says 'about forty-eight kilometres every second'. It is the probe's speed; a falling person is a stand-in. (Wikipedia 'Galileo (spacecraft)' / 'Galileo Probe' infobox (about 48 km/s, 110,000 mph); NASA Galileo probe mission pages)
- Six instruments collected data through 156 km of descent after the parachute opened (below the cloud-top level where entry ended). (NASA/JPL, 'Galileo probe suggests planetary science reappraisal' (156 km of descent))
- About 22.7 atmospheres (about 23 bar) where the probe's transmitter failed. APPROXIMATE; the script says 'over twenty times' sea-level air pressure on Earth (1 atm). (NASA Galileo probe results (JPL/NASA Science, about 22 bar at the last data))
- The probe returned data for about 58 minutes (NASA mission pages). Contact was lost about 61 minutes after entry (Wikipedia: 61.4 min mission duration). The script says 'about fifty-eight minutes of data'. (NASA Science, Galileo probe pages (58 minutes); Wikipedia infobox 61.4 min)
- The Galileo probe entered Jupiter's atmosphere on 7 December 1995. (NASA Science, Galileo mission; Wikipedia 'Galileo Probe' (22:04:44 UTC, 7 Dec 1995))
- Jupiter is a gas giant with no solid surface to land on. (NASA Science, Jupiter facts)

## Software
- **Remotion** (free for individuals and teams of up to 3; https://www.remotion.dev/license).

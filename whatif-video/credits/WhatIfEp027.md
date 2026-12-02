# Credits: WhatIfEp027 ("What if you counted out loud to one billion?")

Render: `renders/WhatIf_Ep027.mp4` (46.3 s). Template 3.

## Narration
- Generated with the **Google Gemini API**, model `gemini-3.8-flash-tts`, prebuilt voice **Puck**.
  1 API request(s); tempo 1x (pitch kept), pauses inside lines capped at 0.45s.
  AI-generated voice. Use is subject to the Gemini API Terms of Service. Script and direction: this channel.
  Checked line by line with whisper.cpp (MIT licence, run locally).

## Music
- **"Wunderkind" by Freedom Trail Studio**, from the **YouTube Audio Library**.
  Original: `public/music/Wunderkind - Freedom Trail Studio.mp3`; loudness-normalised copy `public/music/whatif/wunderkind.m4a`.
  Section used: 1:13-1:59 of the track (187s long), ducked about 19 dB under the voice.
  Its build at 1:31 lands on the climax (18.0s into the video).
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
- ASSUMPTION of the premise: one number per second, no sleep, no breaks. Real speech is slower for big numbers (the voice says so). (Premise (arithmetic); no external source needed)
- Julian year, 365.25 days x 86,400 s. (IAU/SI convention for the Julian year (NIST SP 811))
- One billion = 1,000,000,000 (short scale, 10^9). (Definition)
- One trillion = 10^12. (Definition)
- Earliest known writing (Sumerian proto-cuneiform) about 3400 BCE = about 5,400 years before 2026. Sources differ (3600-3000 BCE); the voice only says 'almost six times longer', which holds for any date from 3600 to 3000 BCE (self-test checks the 5,000-5,600 year range). (Getty, 'Where did writing come from' (about 3400 BCE, Sumer); Met Museum essay 'The Origins of Writing'; World History Encyclopedia 'Cuneiform')
- Example start age used in the script ('start at age twenty'). (Illustration (arithmetic))

## Software
- **Remotion** (free for individuals and teams of up to 3; https://www.remotion.dev/license).

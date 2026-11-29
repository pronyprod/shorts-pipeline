# Credits: WhatIfEp023 ("What if you ate 100 Carolina Reapers?")

Render: `renders/WhatIf_Ep023.mp4` (52.9 s). Template 3.

## Narration
- Generated with the **Google Gemini API**, model `gemini-3.8-flash-tts`, prebuilt voice **Puck**.
  1 API request(s); tempo 1x (pitch kept), pauses inside lines capped at 0.45s.
  AI-generated voice. Use is subject to the Gemini API Terms of Service. Script and direction: this channel.
  Checked line by line with whisper.cpp (MIT licence, run locally).

## Music
- **"Spring Field" by Godmode**, from the **YouTube Audio Library**.
  Original: `public/music/Spring Field - Godmode.mp3`; loudness-normalised copy `public/music/whatif/spring-field.m4a`.
  Section used: 0:00-0:53 of the track (102s long), ducked about 19 dB under the voice.
  Its build at 0:25 lands on the climax (24.8s into the video).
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
- Carolina Reaper: average 1,641,183 Scoville heat units (Winthrop University tests; Guinness World Records' hottest chilli from 2013 until Pepper X in 2023). APPROXIMATE: individual peppers vary and the script only says 'about one point six million'. The script does NOT claim it is the current record. SIMPLIFICATION: the Scoville scale rates a pepper's concentration, so 'total units' for 100 peppers is an illustrative sum (peppers x 1.64 million), and the voice says 'units' only. (Guinness World Records news, 17 Oct 2023 (Pepper X dethrones Carolina Reaper); Wikipedia 'Carolina Reaper' and 'Pepper X' (1,641,183 SHU, Winthrop University))
- The premise: 100 peppers. Steps shown: 1, 10, 50, 100. (Our own premise (bank #30))
- Capsaicin, the compound in chilli, switches on a heat-and-pain sensor protein called TRPV1, so the burn is a signal, not actual tissue burning. Script line: 'Nothing is actually burning' means the heat is a nerve signal from the sensor, framed as the twist; no claim is made about harm. (NobelPrize.org press release, Physiology or Medicine 2021; UCSF news 2021 (David Julius used capsaicin to find TRPV1; Nature 1997))
- TRPV1 also responds to temperatures above about 110 F, which is about 43 C. APPROXIMATE ('near forty-three degrees Celsius'). (UCSF news, 'David Julius Wins Nobel Prize for Work on Pain Sensation' (greater than 110 F))
- The 2021 Nobel Prize in Physiology or Medicine went to David Julius and Ardem Patapoutian for receptors for temperature and touch; Julius's discovery of TRPV1 started from capsaicin. The script says finding the sensor 'won a Nobel Prize in 2021' (a shared prize; no person is named). (NobelPrize.org, 2021 press release)

## Software
- **Remotion** (free for individuals and teams of up to 3; https://www.remotion.dev/license).

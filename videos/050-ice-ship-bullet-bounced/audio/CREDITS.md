# Sound credits for 050-ice-ship-bullet-bounced ("The Ice Ship a Bullet Bounced Off")

Paste the music line into the video description; the licence requires it.

- Music: "Decisions" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (a continuous bed at one level at both ends, because the video loops; raised under the shots and the ricochet)
- Room tones, the cold-store compressor, trolley wheels, wind, creaks, glass ticks: rubberduck, "100 CC0 SFX #2", CC0. The Atlantic swell, spray, pulp stirred in: rubberduck, "40 CC0 water / splash / slime SFX", CC0 (opengameart.org). Laugh: supergeek, CC0. No credit required.
- Footsteps, glass, metal and wood impacts: Kenney Impact Sounds, CC0. Board flip and click: Kenney RPG Audio, CC0. Pill clicks and confirmation: Kenney Interface Sounds, CC0 (kenney.nl). Whip-pan swish: artisticdude, Swishes Sound Pack, CC0. No credit required.
- Generated (2026-12-03, ElevenLabs `eleven_text_to_sound_v3`, paid account, six requests through the API with the workspace `.env` key, because the signed-in CLI account is out of quota): `sfx/pistol-shot.mp3` (1.5 s, a revolver shot indoors), `sfx/ricochet.mp3` (3 s, a ricochet whine "like an angry bee"), `sfx/torpedo-hit.mp3` (3 s, a distant torpedo hit at sea), `sfx/plane-flyby.mp3` (4 s, a 1940s twin-engine patrol plane droning past), `sfx/ice-shatter.mp3` (2 s, a block of ice shattering; loud from 0.6 s), `sfx/axe-bounce.mp3` (1.5 s, an axe bouncing off a frozen block). Each was checked by its loudness shape only.
- Narration (2026-12-03): ElevenLabs `eleven_v4`, the voice "Factwist Storyteller Bright" (`Ex4Kn9ci7BFQoMq1Chgk`, preset `el_bright`), designed with ElevenLabs Voice Design from a written description (no voice cloned), in the paid account. One request, 1,214 characters; pauses cut to 0.06 s by `narrate.py`, 202 wpm as generated.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 050-ice-ship-bullet-bounced`.

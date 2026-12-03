# Sound credits for 053-fake-head-found-sniper ("The Fake Head That Found the Sniper")

Paste the music line into the video description; the licence requires it.

- Music: "Decisions" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (a continuous bed at one level at both ends, because the video loops; raised under the shot and the officer's gloat)
- Birds at the sniping school: isaiah658, CC0. Open-field ambience: Kresiek The Furry, "AMB Outside 1", CC0. Room tone in the shop, air puffs, wooden footsteps: rubberduck, "100 CC0 SFX #2", CC0. The dugout stove: AntumDeluge, "Fire Crackling", CC0. No credit required.
- Creaks of the stick in its groove: Kenney RPG Audio, CC0. Wood, plank, soft, metal and bell impacts: Kenney Impact Sounds, CC0. Clicks, confirmations, the error on the four missed posts: Kenney Interface Sounds, CC0 (kenney.nl). Whip-pan swishes: artisticdude, Swishes Sound Pack, CC0. No credit required.
- Generated (2026-12-03, ElevenLabs `eleven_text_to_sound_v3`, paid account, two requests through the API with the workspace `.env` key, the signed-in CLI account being out of quota): `sfx/rifle-shot.mp3` (2.5 s, "a single First World War bolt-action rifle shot fired from far away across an open muddy field, a sharp crack followed by a short echo"; loud in its first 0.1 s) and `sfx/front-ambience.mp3` (12 s, "quiet dawn ambience on a First World War front line: a soft cold wind over mud, very distant low artillery rumbles, a faint crow far off").
- Narration (2026-12-03): ElevenLabs `eleven_v4`, the voice "Factwist Storyteller Bright" (`Ex4Kn9ci7BFQoMq1Chgk`, preset `el_bright`), designed with ElevenLabs Voice Design from a written description (no voice cloned), in the paid account. One request, 1,203 characters; pauses cut to 0.06 s by `narrate.py`, 220 wpm as generated.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 053-fake-head-found-sniper`.

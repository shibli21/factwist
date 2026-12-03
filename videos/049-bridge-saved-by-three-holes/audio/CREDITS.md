# Sound credits for 049-bridge-saved-by-three-holes ("The Bridge Saved by Six Holes")

Paste the music line into the video description; the licence requires it.

- Music: "Decisions" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (a continuous bed at one level at both ends, because the video loops; raised under the three falls)
- River and flood water, splashes: rubberduck, "40 CC0 water / splash / slime SFX", CC0 (opengameart.org). Thunder, stones grinding, paper: rubberduck, "100 CC0 SFX #2", CC0. Birds: isaiah658, CC0. Rain: Ylmir, "Rain (loopable)", CC0. Fire in the grate: AntumDeluge, "Fire Crackling", CC0. No credit required.
- Coins, the contract, footsteps: Kenney RPG Audio, CC0. Stone cracks, taps on the board: Kenney Impact Sounds, CC0. Clicks and confirmations (the reveal's pills): Kenney Interface Sounds, CC0 (kenney.nl). Whip-pan swishes: artisticdude, Swishes Sound Pack, CC0. No credit required.
- Generated (2026-12-03, ElevenLabs `eleven_text_to_sound_v3`, paid account, two requests): `sfx/arch-collapse.mp3` (4 s, "a massive stone arch bridge collapsing ... into a river"; loud from 0.25 to 0.75 s) and `sfx/centring-snap.mp3` (3 s, "timber scaffolding cracking and giving way ... stones splashing into a river"; loud from 0.5 to 0.75 s). The signed-in CLI account was out of quota, so both were made through the API with the workspace `.env` key.
- Narration (2026-12-03): ElevenLabs `eleven_v4`, the voice "Factwist Storyteller Bright" (`Ex4Kn9ci7BFQoMq1Chgk`, preset `el_bright`), designed with ElevenLabs Voice Design from a written description (no voice cloned), in the paid account. One request, 1,190 characters; pauses cut to 0.06 s by `narrate.py`, 212 wpm as generated.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 049-bridge-saved-by-three-holes`.

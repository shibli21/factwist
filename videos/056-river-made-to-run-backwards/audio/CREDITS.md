# Sound credits for 056-river-made-to-run-backwards ("The City That Made Its River Run Backwards")

Paste the music line into the video description; the licence requires it.

- Music: "Decisions" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (a continuous bed at one level at both ends, because the video loops; raised under the storm, the farmer and the court fight)
- Lakeside and levee air: Kresiek The Furry, "AMB Outside 1", CC0. Birds: isaiah658, CC0 (opengameart.org).
- Water (lapping, the sip, the sewage, the cut filling, the lake dropping): rubberduck, "40 CC0 water / splash / slime SFX", CC0. Construction site, machine loops (the steam shovel, the steamboat), thunder, stones, water loops: rubberduck, "100 CC0 SFX #2", CC0 (opengameart.org).
- Pick and shovel strikes (impactMining), the lawyer's footsteps, the gavel knock: Kenney Impact Sounds, CC0. The gate creak, the wheels' ratchet, the courthouse door: Kenney RPG Audio, CC0. Pill clicks: Kenney Interface Sounds, CC0 (kenney.nl).
- Rain and the cold wind hiss: Ylmir, "Rain (loopable)", CC0. The farmer's laugh: supergeek, CC0 (opengameart.org; licences in the library's CREDITS.md).
- Whip-pan swishes and the arrows swinging round: artisticdude, Swishes Sound Pack, CC0 (opengameart.org).
- Generated (2026-12-03, ElevenLabs `eleven_text_to_sound_v3`, paid account, two requests, through the API with the workspace `.env` key because the signed-in CLI account is out of quota): `sfx/dynamite-blast.mp3` (3.5 s, "a distant dynamite blast in a rock quarry ... rocks and gravel raining down"; loud from 0.25 s) and `sfx/gate-rush.mp3` (4 s, "water suddenly bursting under a lifted sluice gate ... a powerful roaring torrent"; loud from 0.5 s).
- Narration (2026-12-03, made by the orchestrator): ElevenLabs `eleven_v4`, the voice "Factwist Storyteller Bright" (`Ex4Kn9ci7BFQoMq1Chgk`, preset `el_bright`), designed with ElevenLabs Voice Design from a written description (no voice cloned), in the paid account. One request (about 1,200 characters); pauses cut to 0.06 s by `narrate.py`; 203 wpm as generated (under the 222 cap, so not slowed).

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 056-river-made-to-run-backwards`.

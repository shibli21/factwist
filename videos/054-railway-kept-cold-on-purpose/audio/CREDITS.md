# Sound credits for 054-railway-kept-cold-on-purpose ("The Railway Kept Frozen on Purpose")

Paste the music line into the video description; the licence requires it.

- Music: "Decisions" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (a continuous bed at one level at both ends, because the video loops; raised under the thaw and the sinking track)
- Water, bubbles, slime (melt water, the boiling ammonia, the drops, "soup"): rubberduck, "40 CC0 water / splash / slime SFX", CC0 (opengameart.org). The low rumble of the bank slumping: rubberduck, "100 CC0 SFX #2", CC0. Birds: isaiah658, CC0. Outdoor bed: Kresiek, CC0. No credit required.
- Mallet, the stamp, the crust cracking, digging: Kenney Impact Sounds, CC0. Notebook pages, the rails' creak: Kenney RPG Audio, CC0. Clicks and confirmations (the pills): Kenney Interface Sounds, CC0 (kenney.nl). Whip-pan swishes: artisticdude, Swishes Sound Pack, CC0. No credit required.
- Generated (2026-12-03, ElevenLabs `eleven_text_to_sound_v3`, paid account, two requests through the API with the workspace `.env` key, because the signed-in CLI account is out of quota): `sfx/plateau-wind.mp3` (10 s, looping, "steady cold wind blowing across a vast empty high mountain plateau..."; even, about -45 dB rms as made) and `sfx/train-pass.mp3` (6 s, "a modern passenger train approaching and rushing past at speed on a raised track... no horn"; loudest 2.5 to 3.2 s in).
- Narration (2026-12-03): ElevenLabs `eleven_v4`, the voice "Factwist Storyteller Bright" (`Ex4Kn9ci7BFQoMq1Chgk`, preset `el_bright`), designed with ElevenLabs Voice Design from a written description (no voice cloned), in the paid account. One request (made by the orchestrator), 1,246 characters; pauses cut to 0.06 s by `narrate.py`, about 203 wpm.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 054-railway-kept-cold-on-purpose`.

# Sound credits for 051-tiny-ship-hugged-giant ("The Tiny Ship That Hugged a Giant")

Paste the music line into the video description; the licence requires it.

- Music: "Decisions" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (a continuous bed at one level at both ends, because the video loops; raised under the slam and the broadside)
- Sea wind: kresiek, "amb outdoor 1 loop", CC0. Gulls: isaiah658, CC0. No credit required.
- Coat pats, the halyard blocks, the flag, rigging creaks: Kenney RPG Audio, CC0. Balls, the wheel, feet on the battens, the gun's stop, the hits in the reveal: Kenney Impact Sounds, CC0. Clicks and confirmations (the reveal's pills): Kenney Interface Sounds, CC0 (kenney.nl). Whip-pan swishes: artisticdude, Swishes Sound Pack, CC0. No credit required.
- Generated (2026-12-03, ElevenLabs `eleven_text_to_sound_v3`, paid account, five requests through the API with the workspace `.env` key, because the signed-in CLI account is out of quota):
  - `sfx/broadside.mp3` (4 s, "a broadside from an 18th century sailing warship: sixteen heavy cannons ... rippling volley"; loud at 0 to 0.3 s and again at 1.2 to 1.8 s)
  - `sfx/small-guns.mp3` (3 s, "seven small old ship cannons fire in a quick ragged volley"; one loud blast at 0.3 s)
  - `sfx/sea-hull.mp3` (10 s loop, "calm sea water lapping against a wooden sailing ship's hull, gentle creaking timbers and rigging"; a quiet bed, about -46 dBFS)
  - `sfx/hull-slam.mp3` (2.5 s, "two wooden sailing ships crash together ... heavy wooden crunch"; loud at 0.9 to 1.4 s)
  - `sfx/sail-rip.mp3` (2.5 s, "cannonballs tearing through canvas sails overhead"; loud at 1.5 to 1.7 s)
- Narration (2026-12-03): ElevenLabs `eleven_v4`, the voice "Factwist Storyteller Bright" (`Ex4Kn9ci7BFQoMq1Chgk`, preset `el_bright`), designed with ElevenLabs Voice Design from a written description (no voice cloned), in the paid account. One request, 1,233 characters; pauses cut to 0.06 s by `narrate.py`, 209 wpm as generated.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 051-tiny-ship-hugged-giant`.

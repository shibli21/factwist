# Sound credits for 051-tiny-ship-hugged-giant ("The Tiny Ship That Hugged a Giant")

Paste the music line into the video description; the licence requires it.

- Music: "Marty Gots a Plan" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (the Ricks rebuild of 2026-12-05: a pizzicato bed about 17 dB under the voice, up 3 dB from the slam through the broadside, down under the reveal)
- Sea wind: kresiek, "amb outdoor 1 loop", CC0. Gulls: isaiah658, CC0. No credit required.
- Crowd shouts and cheers: StarNinjas, "Crowd Shouting/Speaking Ambience", CC0. The crew's laugh: Supergeek, "Do you remember laughter?", CC0. The pirate's laugh: Venn Stone, "evil laughter", CC0. Hat pops: aeva, boing, CC0 (all in the stickman skill's library; no credit required).
- Coat pats, the halyard blocks, the flag, rigging creaks: Kenney RPG Audio, CC0. Balls, the wheel, feet on the battens, the gun's stop, the hits in the reveal: Kenney Impact Sounds, CC0. Clicks and confirmations (the reveal's pills): Kenney Interface Sounds, CC0 (kenney.nl). Whip-pan swishes: artisticdude, Swishes Sound Pack, CC0. No credit required.
- Generated (2026-12-03, reused unchanged in the 2026-12-05 rebuild; no new requests were made; ElevenLabs `eleven_text_to_sound_v3`, paid account, five requests through the API with the workspace `.env` key, because the signed-in CLI account is out of quota):
  - `sfx/broadside.mp3` (4 s, "a broadside from an 18th century sailing warship: sixteen heavy cannons ... rippling volley"; loud at 0 to 0.3 s and again at 1.2 to 1.8 s)
  - `sfx/small-guns.mp3` (3 s, "seven small old ship cannons fire in a quick ragged volley"; one loud blast at 0.3 s)
  - `sfx/sea-hull.mp3` (10 s loop, "calm sea water lapping against a wooden sailing ship's hull, gentle creaking timbers and rigging"; a quiet bed, about -46 dBFS)
  - `sfx/hull-slam.mp3` (2.5 s, "two wooden sailing ships crash together ... heavy wooden crunch"; loud at 0.9 to 1.4 s)
  - `sfx/sail-rip.mp3` (2.5 s, "cannonballs tearing through canvas sails overhead"; loud at 1.5 to 1.7 s)
- Narration (script v2, 2026-12-05): ElevenLabs `eleven_v4`, the voice "Factwist Storyteller Bright" (`Ex4Kn9ci7BFQoMq1Chgk`, preset `el_bright_breath`, 0.3 s breaths kept), designed with ElevenLabs Voice Design from a written description (no voice cloned), in the paid account; one request; 57.41 s at 212 wpm. (The v1 take of 2026-12-03 is kept as `voiceover.v1.*`.)

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 051-tiny-ship-hugged-giant` (the full render does this).

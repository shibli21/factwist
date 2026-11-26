# Sound credits for 006-closed-street ("Why Closing a Road Makes Traffic Faster")

Paste the music line into the video description; the licence requires it.

- Music: "Decisions" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (a continuous subtle bed under the whole video; raised a little at "He wasn't" and up to about -17 dB when the puzzle's narrow roads jam, back to -24 for the rest, faded only in the final second)
- City air: kresiek (`amb_outdoor1_loop.ogg`), CC0. Passing cars: Yaroslav_Novikov (`car1.wav`), CC0. Engine start: looneybits (`generic_car_startengine.wav`), CC0. Toy horns: AntumDeluge (`bicycle-horn-1.wav`), CC0.
- Traffic, room tone, building site and water loops: rubberduck (`sfx100v2_loop_highway.ogg`, `sfx100v2_loop_ambient_01.ogg`, `sfx100v2_loop_construction_site.ogg`, `loop_water_01.ogg`), CC0.
- Birds: isaiah658 (`birds-isaiah658_0.ogg`), CC0.
- Impacts, ticks, drops, confirmations and errors, paper: Kenney Impact, Interface and RPG Audio, CC0.
- Whip-pan swishes: artisticdude, Swishes Sound Pack, CC0.
- No generated sound effects; every effect is from the bundled library. None of the library sounds used needs a credit.
- Narration: the Fenrir style (preset `fenrir` in `engine/tools/voices.json`): Gemini `gemini-3.8-flash-tts`, voice Fenrir, one request, raised one semitone, pauses cut to 0.06 s; 57.9 s for 208 words.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 006-closed-street --wav-only` (the central render makes the final file).

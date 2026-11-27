# Sound credits for 029-bird-silenced-bullet-train ("The Bird That Quieted Japan's Bullet Train")

Paste the music line into the video description; the licence requires it.

- Music: "Decisions" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (a continuous subtle bed under the whole video; raised for the tunnel booms, lowered for the reveal, faded only in the final second)
- Trains passing: Yaroslav_Novikov, "Car 1" (`car1.wav`), CC0 (opengameart.org). Cut to 4 s round its loudest moment (`audio/sfx/train-pass.wav`, made with ffmpeg) and used at low level as the rush of a passing train. No credit required.
- Tunnel boom: rubberduck (`sfx100v2_thunder_01.ogg`, the rumble) with a Kenney Impact punch (the thump), both CC0. Window rattle: rubberduck glass (`sfx100v2_glass_*`), CC0. No credit required.
- Air launcher, soft puffs, the reveal's whoosh: rubberduck (`sfx100v2_air_*`), CC0; firing lever: rubberduck (`sfx100v2_switch_01.ogg`), CC0; model into the catcher: Kenney Impact (`impactSoft_*`), CC0. No credit required.
- Kingfisher entering the water: rubberduck water (`splash_03.ogg`, `splash_05.ogg`), CC0. No credit required.
- Beds: isaiah658 birds (`birds-isaiah658_0.ogg`), CC0; Kresiek "AMB Outside 1", CC0; rubberduck machine loop (`sfx100v2_loop_machine_01.ogg`), CC0. No credit required.
- Label pops: Kenney Interface Sounds (`drop_*`, `confirmation_*`), CC0. Whip-pan swishes: artisticdude, Swishes Sound Pack, CC0. No credit required.
- No generated sound effects (library only).
- Narration: the channel's Fenrir style (preset `fenrir` in `engine/tools/voices.json`): Gemini `gemini-3.8-flash-tts`, voice Fenrir, one request (`audio/voiceover.raw.wav`), raised one semitone and pauses cut to 0.06 s by `narrate.py`.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 029-bird-silenced-bullet-train`.

# Sound credits for 007-pointing-drivers ("Why Japanese Train Drivers Point at Nothing")

Paste the music line into the video description; the licence requires it.

- Music: "Decisions" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (a continuous subtle bed under the whole video; level raised toward the red signal, lowered for the reveal, faded only in the final second)
- Train rolling bed: yaroslav (`car1.wav`), CC0. Platform air: kresiek (`amb_outdoor1_loop.ogg`), CC0. Birds: isaiah658, CC0. Laughter: supergeek (`ogalaughter_2.ogg`), CC0. No credit required.
- Swishes: artisticdude, CC0. Camera shutters and pen on paper: owlish home pack, CC0. Ticks, clicks, drops, confirmations and errors: Kenney Interface Sounds, CC0. Tones, phasers and power-ups: Kenney Digital Audio, CC0. Station melody and sting: Kenney Music Jingles, CC0. Crossing bell and footsteps: Kenney Impact Sounds, CC0. Cloth and book: Kenney RPG Audio, CC0. Metal, hits, rail joints, room tone and hum: rubberduck (`sfx100v2_*`), CC0. No credit required.
- No generated sound effects: every effect is from the bundled library.
- Narration: the channel's Fenrir style (preset `fenrir` in `engine/tools/voices.json`): Gemini `gemini-3.8-flash-tts`, voice Fenrir, made on 2026-11-26 (`audio/voiceover.raw.wav`), raised one semitone and pauses cut to 0.06 s by `narrate.py`, then rebuilt from the same take with the cut moved back to the first word's real onset; 219 wpm. An earlier take that dropped "percent" was rejected.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 007-pointing-drivers`.

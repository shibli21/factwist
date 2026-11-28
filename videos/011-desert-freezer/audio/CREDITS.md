# Sound credits for 011-desert-freezer ("The Freezer Built in a Desert")

Paste the music line into the video description; the licence requires it.

- Music: "Decisions" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (used as a continuous subtle bed under the whole video; level raised for the open door and the ice in summer, lowered for the reveal, faded only in the final second)
- Desert air: kresiek (`amb_outdoor1_loop.ogg`), CC0. Market murmur: StarNinjas (`crowd_shouting_0.ogg`), CC0. Laughter: Supergeek, "Do you remember laughter?" (`ogalaughter_2.ogg`), CC0. Fridge hum: LEGIT Audio "The Shop" free samples, CC0.
- Wind, digging (stones), construction, cold air and glass: rubberduck "100 CC0 SFX #2", CC0. Water splash and running water: rubberduck "40 CC0 water / splash / slime SFX", CC0.
- Thumps, ice cracks and the ice block: Kenney Impact Sounds, CC0. Label drops: Kenney Interface Sounds, CC0. Sluice creak, doors, cloth and coins: Kenney RPG Audio, CC0.
- Whip-pan swishes: artisticdude, Swishes Sound Pack, CC0 (opengameart.org).
- No generated sound effects: every effect is from the bundled library (`.claude/skills/directing-stickman-videos/assets/b-audio-library/`, licences as recorded in its `catalog.json`). None of the library sounds used needs a credit; only the music does.
- Narration: the channel's Fenrir style (preset `fenrir` in `engine/tools/voices.json`): Gemini `gemini-3.8-flash-tts`, voice Fenrir, one request (`audio/voiceover.raw.wav`, requested 2026-11-25 21:05 UTC), raised one semitone and pauses cut to 0.06 s by `narrate.py`; slowed to 222 wpm by `narrate.py`. The earlier Puck narration is in git history.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 011-desert-freezer --wav-only`.

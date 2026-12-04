# Sound credits for 101-dug-under-leaning-tower ("The Man Who Dug Under the Leaning Tower")

Paste the music line into the video description; the licence requires it.

- Music: "Sneaky Adventure" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (a pizzicato and mallet bed from the first frame to the last, about 17 dB under the voice, up for the night of Black September, down under the reveal; the user's choice, 2026-12-05)
- Metal impacts (pallets of lead, the gate): Kenney Impact Sounds, CC0. Gate creaks, the board: Kenney RPG Audio, CC0. Ticks and drops: Kenney Interface Sounds, CC0. Metal and wood foley: rubberduck, "100 CC0 SFX #2", CC0. The drawing on the desk: Owlish Media, Home sounds, "Paper & Stationery", CC0 per the library catalog. Swishes: artisticdude, Swishes Sound Pack, CC0. No credit required.
- Generated (2026-12-05, ElevenLabs `eleven_text_to_sound_v3`, the paid account through the workspace `.env` key, 13 requests, each peak-normalised to -1 dBFS before mixing; the originals are in `sfx/orig/`): nitrogen hiss, tower groan, drill, soil into a bucket, saw strokes, crowd groan, crowd cheer, snore, crane winch, and four ambiences (piazza by day, night, cafe, office).
- Narration (2026-12-05): ElevenLabs `eleven_v4`, the voice "Factwist Storyteller Bright" (`Ex4Kn9ci7BFQoMq1Chgk`, preset `el_bright_breath`: pauses kept up to 0.3 s), designed with ElevenLabs Voice Design from a written description (no voice cloned), in the paid account. One request; 205 wpm as generated.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 101-dug-under-leaning-tower`.

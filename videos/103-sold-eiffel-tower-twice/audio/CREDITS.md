# Sound credits for 103-sold-eiffel-tower-twice ("The Man Who Sold the Eiffel Tower Twice")

Paste the music line into the video description; the licence requires it.

- Music: "Investigations" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (the first 61.9 s as a plucked suspense bed from the first frame to the last: -17 dB, up to -13 for the night chase at the tower, -20 under the reveal, cut at the end with a 0.25 s ramp)
- Board slaps, stamp thumps, metal clatter, the iron clang, footsteps on pavement and carpet: Kenney Impact Sounds, CC0 (kenney.nl). Paper, page flips, doors, creaks, cloth, leather, the telephone click: Kenney RPG Audio, CC0. Glass and drops on the x-ray: Kenney Interface Sounds, CC0. No credit required.
- Paper slides, the PAY packet, banknotes: OwlishMedia, "202 More Sound Effects" ("Paper & Stationery", "Money"), CC0 per the library catalog. No credit required.
- Steam hiss, cups, wood tap, tray and lantern rattles: rubberduck, "100 CC0 SFX #2", CC0. The sweat drop: rubberduck, "40 CC0 water / splash / slime SFX", CC0. No credit required.
- Outdoor air: Kresiek The Furry (`amb_outdoor1_loop.ogg`), CC0. Birds: isaiah658, CC0. The cab horse: EZduzziteh (`Trot.ogg`), CC0. No credit required.
- Whip-pan swish and the x-ray whoosh: artisticdude, Swishes Sound Pack, CC0. No credit required.
- Generated earlier with ElevenLabs sound effects (`eleven_text_to_sound_v3`, the paid account) for other Factwist videos and reused here, copied into `sfx/` (no new requests for this video):
  - `cafe-amb.mp3` (from 101, 2026-12-05): cafe murmur and cups, 8 s, looped under the cafe.
  - `clock-room-amb.mp3` (from 101's `office-amb.mp3`, 2026-12-05): a quiet office with a ticking clock, 8 s, looped under the suite and both office scenes.
  - `night-amb.mp3` (from 101, 2026-12-05): night with crickets and a lamp hum, 8 s, under the tower at night.
  - `train-whistle.mp3` (from 102, 2026-12-05): "An old steam locomotive at a station: one short shrill steam whistle, then a big hiss of steam."
  - `police-whistle.mp3` (from 048's `whistle-ft.mp3`, 2026-12-03): a single pea-whistle blast, used as the police whistle.
- No new ElevenLabs requests: on 2026-12-12 the workspace `.env` key `ELEVENLABS_KEY` was refused as "Invalid API key" (one music request and one sound-effect request were rejected before generating anything; nothing was charged).
- Narration: the channel's Fenrir style (preset `fenrir` in `engine/tools/voices.json`): Gemini `gemini-3.8-flash-tts`, voice Fenrir, one request (`audio/voiceover.raw.wav`), cut, pitched and tightened by `narrate.py`.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 103-sold-eiffel-tower-twice`.

# Sound credits for 005-missing-bullet-holes ("The Bullet Holes That Weren't There")

Paste the music line into the video description; the licence requires it.

- Music: "Decisions" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (first 60.15 s used as a continuous subtle bed under the whole video; level raised for the planes that never came back, lowered for the reveal, faded only in the final second)
- Birds: isaiah658 (`birds-isaiah658_0.ogg`), CC0 (opengameart.org). No credit required.
- Metal, plank and punch impacts, footsteps on wood: Kenney Impact Sounds, CC0 (kenney.nl); rubberduck (`sfx100v2_*`), CC0 (opengameart.org). No credit required.
- Ticks and drops: Kenney Interface Sounds, CC0. Paper and book sounds: Kenney RPG Audio, CC0. No credit required.
- Whip-pan swishes: artisticdude, Swishes Sound Pack, CC0 (opengameart.org). No credit required.
- Fire: antum (`fire-1.wav`), CC0 (opengameart.org). No credit required.
- Generated with ElevenLabs sound effects (`eleven_text_to_sound_v3`) on 2026-11-25, five requests, files in `audio/sfx/`: `bomber-drone.mp3`, `flak-bursts.mp3`, `plane-going-down.mp3`, `bullet-hits.mp3`, `bomber-landing.mp3`.
  - `flak-bursts.mp3` was asked for as four bursts and came back as one (measured), so the mix places it once per puff on screen.
  - `plane-going-down.mp3` came back quiet (peak 0.35) and is raised by 1 to 3 dB.
- Narration: the channel's Fenrir style (preset `fenrir` in `engine/tools/voices.json`): Gemini `gemini-3.8-flash-tts`, voice Fenrir, one request on 2026-11-26 (`audio/voiceover.raw.wav`), raised one semitone and pauses cut to 0.06 s by `narrate.py`; the take ran 233 wpm and was slowed (tempo only, x0.952) to the house pace of 222 wpm on 2026-11-28 without a new request. The earlier ElevenLabs Alex narration is in git history.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 005-missing-bullet-holes`.

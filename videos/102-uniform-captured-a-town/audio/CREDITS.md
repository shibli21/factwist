# Sound credits for 102-uniform-captured-a-town ("The Second-Hand Uniform That Captured a Town")

Paste the music line into the video description; the licence requires it.

- Music: "Sneaky Snitch" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (a pizzicato bed from the first frame to the last, about 17 dB under the voice, up about 3 dB for the capture of the town hall, down under the reveal)
- Library effects, no credit required: Kenney Impact Sounds (stamps, the hammer, coins, metal clacks, heels, the cell door, plates, the bell stroke), Kenney RPG Audio (cloth, curtain, bayonets drawn, coins, the receipt pad, the card flip, the lock), Kenney Interface Sounds (the clock tick, plug clicks, glints, the ting on the badge), rubberduck "100 CC0 SFX #2" (room tone, hangers, the cash box), artisticdude Swishes (the whip), all CC0; kresiek outdoor ambience loop, CC0; isaiah658 birds, CC0; starninjas crowd, CC0; Aeva "boing", CC0 per the library catalog; the cab horse's hooves: horse-trotting "Trot", CC0.
- Generated (2026-12-05, ElevenLabs `eleven_text_to_sound_v3`, prompt influence 0.6, the paid account through the workspace `.env` key, 4 requests, one each, none retried; checked by loudness envelope only):
  - `sfx/march-halt.mp3` (3.5 s): "A small squad of soldiers marching in step on cobblestones, heavy leather boots stomping in rhythm, then all halt together with one sharp stomp." Stomps every 0.45 s, the halt at 3.0 s.
  - `sfx/shop-bell.mp3` (1.5 s): "A small brass shop door bell on a curled spring jingling brightly as a shop door opens, a quick tinkling ring."
  - `sfx/train-whistle.mp3` (2.5 s): "An old steam locomotive at a station: one short shrill steam whistle, then a big hiss of steam."
  - `sfx/phone-ring.mp3` (2.0 s, for script v2): "An old 1906 desk telephone with a metal bell ringing urgently: a fast rattling double ring, then a second double ring." One ring of about 0.8 s, placed twice.
- Narration (2026-12-05): ElevenLabs `eleven_v4`, the voice "Factwist Storyteller Bright" (`Ex4Kn9ci7BFQoMq1Chgk`, preset `el_bright_breath`: pauses kept up to 0.3 s), designed with ElevenLabs Voice Design from a written description (no voice cloned), in the paid account. Script v1: one request, 205 wpm (kept as `voiceover.v1.raw.wav`). Script v2 (the film now): one request, made by the coordinator.

Every placed sound, with its time and level, is listed in `audio/mix-log.txt`. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 102-uniform-captured-a-town --wav-only` (the full render runs it without the flag).

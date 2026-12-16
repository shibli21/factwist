# Second Weigh-In

The entire soundtrack uses ElevenLabs recordings made for this episode.

* **Narrator** — Alex, `alex_story`, Eleven Multilingual v2, speed 1.12 and stability 0.32. The original take is `voiceover.raw.wav`. The finished WAV uses the channel pitch and tempo treatment. At 43.24 s the second reading of “lead” uses the vowel of the first one to keep the metal pronunciation. Run `python audio/finish.py` from this folder's parent to rebuild it from the raw take. The edit points are specific to that recording.
* **Score** — Eleven Music v1, a 55-second instrumental chamber cue. The mix follows the scale tests and drops away as the boy attaches the weight.
* **Effects** — ElevenLabs Sound Effects v3. Thirteen recordings including galloping hooves, crowd, tack, wood, the scale stop, the wire, lead, paper, stamp and a horse snort. The three mechanical stops use one sample. The final stamp follows the word “horse”.
* **Mix** — `sounds.py` specifies gain and placement. The mix log lists all 45 entries including the score. The original generation prompts are in `audio/generate.py`, which reuses local files. New generations require ElevenLabs credits and will differ from the cached takes.

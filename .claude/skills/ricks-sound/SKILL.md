---
name: ricks-sound
description: "Plan, build, remix and audit sound effects, ambience and score for Factwist Rick’s style 3D stickman Shorts. Use during script planning, after word timing, or when effects feel thin, arbitrary or buried."
---

# Sound for a travelling story

Use the [listening notes](../../../research/RicksClips3000/story-sound.md) for patterns from the 19 saved stickman stories. Use original synthesis, licensed files or authorized generated assets. Never put reference audio or separated stems in a production.

## Plan before recording

Read the [script beats](../ricks-script/SKILL.md). For each action that earns sound, write the object, first audible motion, contact, consequence, point of view and any line that needs space. Pick one sound a listener will recognize when it returns. A familiar sound behind a closed door can become the clue that explains an earlier scene.

- Open on an identifiable action with the voice. Try a catch releasing, a wheel grinding or a coin rolling. Give an on-screen interruption a physical answer. Leave ordinary narration alone where nothing changes.
- Design each key action as one gesture. A sliding latch has a small release, a textured movement and a hard stop. Use only the layers needed to hear its size and material. Vary timing and pitch with effort and speed. Keep the sharp contact above a softer resonant body.
- Follow the listener through space during long takes. Bring a mechanism forward on approach, soften its high frequencies behind wood, then expose the distinct pieces inside. Carry a tail across a transition if the source continues. Reserve a whoosh for audible movement through air.
- Use contrast. A rapid buildup can stop before a failure. A character reaction can interrupt the machine. One clean payoff should register even at low volume. Clear competing music and repeated clicks where the ending needs the voice. Avoid a generic closing jingle.

## Build against the recorded scene

Use [the starter](../../../engine/template-ricks/sounds.py) and [106's worked mix](../../../videos/106-clockwork-chess/sounds.py). Mark intended words in timing.json and also check the physical contact frame. Use frame / fps for the landing when the action finishes after the noun. Set a hit by its audible onset, a movement by its start and a swell by its apex. Check the engine library catalogue and credits. Credit any music, edits, performers and effects in audio/CREDITS.md and youtube.md.

For a new cue sheet, import Foley from foley and set fx = Foley(m). Use fx.music for the score and fx.hit for licensed paths or mono arrays at m.sr. With this helper the hit level is the loudest 80 ms relative to the complete narration RMS. The helper caps individual peaks. Raw m.place and m.music use file gain, so the same numeric settings mean different things. Start the score around −17 dB relative to voice, then shape it to the story. As a listening trial try −5 to −9 on a featured contact and −12 to −18 for a supporting layer. These are production starting points. The study found substantial differences across stories.

## Review by ear and by measurement

From the workspace root on trusted project code, run

```powershell
python engine/tools/soundcheck.py NNN-slug --preview --out videos/NNN-slug/qa/sound.json
```

This executes the cue sheet and can regenerate its effects. It leaves the MP4 untouched. The three previews under out/.build are check-fx.wav, check-music.wav and check-mix.wav. Music placed via m.music is isolated. Beds and all other non-voice sources are counted with effects. For a remix measure the old sheet first and save the comparison.

1. Listen to effects alone. Can you tell what moved, what stopped and which object returned? Fix generic or repetitive sounds at the source.
2. Listen with narration and music, including on a phone-sized mono playback when available. Choose a few critical contacts. Compare their local voice, music and effects in the report. W windows span 80 ms before through 160 ms after the word and may miss a later contact. A silent word is often intentional. Check the picture before adjusting.
3. If a cue vanishes, clear the competing layer, shorten the tail or change the timbre. If a consonant vanishes, move the buildup or lower the overlapping layer. Recheck every changed passage. Avoid chasing an overall sound count or peak.
4. For a sound-only revision run `python engine/tools/mix.py NNN-slug` to reuse the approved picture and voice. Listen to the full encoded mix and compare event timing, duration, loudness, true peak and video stream hash. Record findings and limits in qa/report.md. Follow [local QA](../factwist-qa/SKILL.md) and remove only your temporary previews after verification.

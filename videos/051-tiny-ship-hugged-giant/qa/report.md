# QA report: 051-tiny-ship-hugged-giant (v2, the Ricks rebuild of 2026-12-06)

The v1 QA (agy, 2 rounds) is in `qa.v1/`.

The automated reviewer could not run on 2026-12-06: `node tools/qa.mjs review` failed twice, because agy returned "Individual quota reached" (HTTP 429, resets in about 61 h). So this round was reviewed by Claude, by eye, from `out/final.mp4` at one frame per second (two 10x3 sheets). Nobody watched it in motion at full length or listened to it.

## Before the render (orchestrator's still review, fixed by the builder)

- The boarders' blackened faces read as dark-skinned characters, not as a soot disguise: they are now their own skin tone with soot smears, and a soot pot and a sooty rag are in the shot.
- The wheel's spokes crossed the doctor's face (45.85 to 48.27 s): he now stands beside the wheel, face to the lens.
- The last landing did not show the payoff: it is now a new angle, with the doctor sharp at the wheel and Cochrane and sooty hands cheering at the Gamo's rail behind him.

## Round 1 (render 1): accepted by eye

No high or medium fault was found on the 1-per-second sheets. Still open (low):
- The doctor in the last shot is about a quarter of the frame's height, smaller than the brief asked; the cheering winners above him carry the payoff.
- At "A sailor tore down the Spanish flag" (about 48 to 50 s) the flag is small at the right edge and the sailor hardly reads.
- At "She slammed into the Gamo's side" the camera is already on the Gamo's gun deck, so the slam itself is only seen in the flight before.
- Smoky shots have a purplish, dusk-like sky.
- The take runs "guns sat" together (29.3 to 30.6 s), and the transcriber hears "doctors steered" at the end: listen before uploading.

## Render time

The picture took about 28 minutes (1.7 to 1.9 s a frame, nearly all of it "the CPU side of issuing draws"), against about 2 minutes for 021 in the same queue. The cause has not been found; the v1 render of 051 was just as slow.

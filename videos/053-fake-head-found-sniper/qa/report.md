# QA report: 053-fake-head-found-sniper

**Status: agy review pending.** agy (Gemini) is out of quota until about 2026-12-08 16:00, so `node tools/qa.mjs review` was not run. The orchestrator runs it later.

## Round 1 (own review, 2026-12-03)

The first full render was held to the reviewer's prompt (`engine/tools/qa/prompt.md`) and the quality bar in `docs/builder-brief.md`, on a sheet of one frame every 2 s of `out/final.mp4` and the render queue's `out/final-sheet.jpg`. Six faults (five medium, one low) were fixed at once and the video was rendered again; one more fix (the soldier walking away from the camera at 36 s, a back of the head) took a third render. The fixes are listed in `qa/fixes-1.md`.

Checks on the final file: 1080x1920, 30 fps, 60.03 s, AAC audio, -14.2 LUFS integrated; `loopcheck.mjs` PASS (picture: mean difference 0.20 between frame 0 and the last frame; voice: starts at 0.02 s, ends 0.12 s before the end); `spatialcheck.mjs` no findings; `flightcheck.mjs` three intended flags (listed in `qa/fixes-1.md`); `measure_pace.py` median motion 0.036 widths/s, 43% still frames, 16 cuts detected.

## Still open

- Nobody has watched the video in motion at full length or listened to it; the mix is placed by word times and loudness only.
- The camera is calmer than the Ricks Clips target (median motion 0.036 against about 0.07).
- Small faults kept (see `youtube.md`, Known faults): a dark out-of-focus wire band along the bottom of the telephoto shot, an arm crossing Hesketh-Prichard's face for a moment at 41 s, a small telescopic sight in the rifle rack.

## Ideas not built

- A soldier in the trench at the periscope's lower glass in the reveal, instead of the glowing eye.
- A slow orbit round the x-ray head while the holes light.

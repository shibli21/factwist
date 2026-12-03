# 057 QA round 1: the builder's own review (agy review pending: quota until about 2026-12-08)

Reviewed `out/final.mp4` of the first full render (2026-12-03 21:55) on a sheet of one frame every 2 s and the render's
`final-sheet.jpg`, against `engine/tools/qa/prompt.md` and the quality bar in `docs/builder-brief.md`. Loudness
-14.1 LUFS integrated; ffprobe 1080x1920, 30 fps, 59.00 s, AAC audio. `loopcheck.mjs`: both PASS.

| # | Time | Severity | Problem | Fix |
|---|---|---|---|---|
| 1 | 6.0 s | medium | Camp: on "Constantinople" Mehmed turns his head far away to the walls, so the close shot shows mostly the back of his turban; the camera ends very close | his head turns only part-way while he points; the camera lands about 0.9 m further back |
| 2 | 26.0 s | medium | Lookout: Mehmed is cut by the left edge as the flight starts | the opening aim moved onto him (`look` x -49.4 to -50.5) |
| 3 | 30.0 to 32.0 s | medium | Dawn: the guard leans over the battlement looking away from the camera (back of the helmet) at "looked down and froze" | he now looks down to the south-west, toward the camera's side, where a seventh galley floats inside the chain below him; his shocked face reads |
| 4 | 10 to 14 s | low | The run along the chain is 4 s of chain and water with nothing new in view | a city patrol boat (purple banner, four oars) now rows along inside the chain across the frame |
| 5 | 0.0 s | low | `spatialcheck`: the aide in the hook stood in a log pile | moved 1.2 m clear of it |
| 6 | 38 s | low | `spatialcheck`: the guard's hand stopped 12 cm short of the chain | he stops nearer the winch and grips the chain higher up, where it rises to the drum |
| 7 | 36.8 s | low | `spatialcheck` (on the second render): the guard's legs crossed the corner of the winch's stone base as he ran | he runs round the corner (a waypoint at 42.7, -6.9); rendered a third time for this alone |

Not changed (judged acceptable): the reveal's turn as the camera follows the galley sliding down (flagged TURN by
`flightcheck`, an intended follow); the push past the guard to the galleys at dawn (SLIDE, intended); the rope crews'
feet 3 to 4 cm off the 24-degree slope while they jog (the stickman's flat shoes on a steep slope); BLOCK where the
galley or the four ships stand in front of the aim point (they are the subject).

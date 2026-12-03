# 052 fixes, round 1 (no agy review)

agy is out of quota until about 2026-12-08 16:00 (HTTP 429), so `qa.mjs review` was not run. In its place I held a sheet of
the first final file, one frame every 2 s, to the reviewer's checklist (`engine/tools/qa/prompt.md`) and the quality bar in
`docs/builder-brief.md`, fixed everything below at once and rendered once more.

- self-1 (medium, 16.3-18 s, club): the rich man showed his bald crown (looking at the model on the far side of the table)
  in the first beat. He now looks toward the model's side of the table but turned to the camera.
- self-2 (medium, 20.4 s, club): on "Stone sinks" his head filled the top of the frame and was cut. The camera holds
  further back, so his face, his hand with the pebble and the glass are all in frame.
- self-3 (medium, 48 s, reveal): LIGHTER THAN THE WATER IT PUSHES ASIDE sat small at the very bottom of the frame, under
  the captions. Anchored above the pontoon (beside the red weight arrow), size 0.038.
- self-4 (low, 54.7 s, reveal): STILL FLOATS was in the top-right corner. Anchored over the holed cell's side.
- self-5 (low, 14.6 s, yard): spatialcheck BLOCK, the model in Hadley's hands in front of the aim point; aim moved 0.4 m
  left. spatialcheck: "no findings".
- Earlier, from my own stills before the first full render: the storm flight now ends high over the near end of the
  bridge looking down its line, so the near pontoons, the open water where half a mile went down, and the far pontoons are
  stacked in the tall frame; captions moved off faces in the yard (Hadley) and on the shore (the old man) by aiming lower.

Not fixed (kept on purpose):
- `flightcheck.mjs` flags two flights: the section (the camera drops down the cut through 200 ft of water, 19 deg/s at
  5.6 s) and the club (the tilt down from the glass to the newspaper, 15 deg/s at 21 s). Both are the intended move.
- The 1940 crowd is small in frame (they are behind the floating pontoons, which are the subject of the beat).

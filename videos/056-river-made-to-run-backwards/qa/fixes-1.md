# 056 fixes, round 1 (no agy review)

agy is out of quota until about 2026-12-08 16:00 (HTTP 429), so `qa.mjs review` was not run. In its place I held a sheet
of the first final file, one frame every 2 s (`qa/sheet-2s.jpg`), and single frames pulled from it, to the reviewer's
checklist (`engine/tools/qa/prompt.md`) and the quality bar in `docs/builder-brief.md`, fixed everything below at once
and rendered once more.

- self-1 (medium, 4.2-5.0 s, mouth s2): the camera began its rise off the woman too early; on "from Lake Michigan" she
  was half out of the left edge and soft. The flight now holds on her until "Lake" (4.6 s) and rises over her toward
  the plume on "sewage" with an extra key, so she leaves the frame by the push, not by a sideways slide (turn max 37 ->
  17 deg/s).
- self-2 (medium, 26-27 s, the cut): the CLAY and SOLID ROCK pills were both clamped into the bottom-left corner,
  overlapping each other in the caption zone ("CLAY ROCK"). One pill, CLAY + SOLID ROCK, anchored in the middle of the
  cut ahead of the camera.
- Earlier, from my own stills before the first full render (two rounds): the gate men were hidden behind upright hand
  wheels (the wheels now lie flat on waist-high pedestals and the men stand behind them, faces clear); the reveal's
  water drew a thin blue skin over the ridge before the dig (removed); the St. Louis flight showed only the courthouse
  front with a pill pointing at an unseen water tower (restaged from the levee, pill now ST. LOUIS on the courthouse;
  the MISSOURI pill leaves before the camera tilts up so it no longer sits in the caption zone); the 1885 storm was a
  flat grey wall seen from water level (now from above the mouth, the brown surge reaching the crib); the canal flight
  now opens on all three diggers; a weed strip ran across the river mouth (removed); the cut flight's aim looped round
  the farmer (look keys made distinct; turn max 76 -> about 20 deg/s).

Not fixed (kept on purpose or out of scope):
- `flightcheck.mjs` still flags SLIDE/PAN on the crane and tilt reveals: the rise from the woman to the lake (s2), the
  rise over the dam (canal), the climb up the cut, the tilt up to the courthouse, the pull back from the gate men to the
  water, the storm run and the reveal's pull back to the whole section. Each is a reveal along or above the line of
  sight, not a pan hunting for a subject.
- `spatialcheck.mjs` keeps two kinds of finding: FEET "nothing under the feet" at the bottom of a pick or shovel blow
  (the kit's `swing` lean drops a foot about 0.2 m for one sample; digger2, navvy0, navvy1) and BLOCK where the aim
  point lies on or inside the subject itself (the promenade railing as the camera rises over it; a far shovel passing
  the aim in the cut).
- The reveal is seen along the section from the lake end; the old river's slight tilt toward the lake is hard to read
  at that angle (the ALMOST LEVEL pill carries it).

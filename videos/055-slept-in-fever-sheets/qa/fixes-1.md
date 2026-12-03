# 055 fixes, round 1 (no agy review)

agy is out of quota until about 2026-12-08 16:00 (HTTP 429), so neither agy nor `qa.mjs review` was run. In its place I
held a sheet of the first `final.mp4`, one frame every 2 s, to the reviewer's checklist (`engine/tools/qa/prompt.md`) and the
quality bar in `docs/builder-brief.md`, fixed what I found at once, and rendered once more.

- self-1 (medium, 3.4-7.1 s, s2 Havana): the doctor holding the patient's sheet stood off the left edge; only the sheet
  showed, large in the foreground. Moved him and the sheet's corner nearer the fire basket (doc1 [-2.25, 1.55], the corner
  at [-1.92, 1.3, 1.98]) and pulled the flight back and left (start [-0.95, 1.72, 7.4], aim x -1.75). The sheet now hangs
  over the flames, lit by them, between the two doctors.
- self-2 (medium, 44-49 s, s7/s7b): the JOHN MORAN, CHRISTMAS DAY · FEVER and RECOVERED pills were cut by the top of the
  frame in the close-ups; anchors lowered from 2.0 m to 1.82 m.
- Checked and left: every other 2 s frame shows faces (front or three-quarter), no clipped heads at a beat, no back of a
  speaker's head except the man running out of the door (1.3 s, the action is the run) and the volunteer stepping
  through the doorway; pills clear of the caption zone; the loop frame matches frame 0 (`loopcheck.mjs` PASS).
- Not fixed: `flightcheck.mjs` flags three intended moves: the crane up over Reed to the huts (s3, SLIDE: a vertical rise),
  the push over Moran's bed to the men behind the screen (s7b, SLIDE 0.40), and the reveal's tilt up from the tiny bed to
  the bite (s8, SLIDE/PAN).

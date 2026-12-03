# QA report: 056-river-made-to-run-backwards

**agy review pending.** agy is out of quota until about 2026-12-08 16:00 (HTTP 429), so no `qa.mjs review` round was
run. In its place one self-review round (2026-12-03):

- Round 1 (self): a sheet of the first `final.mp4`, one frame every 2 s, plus single frames, held to
  `engine/tools/qa/prompt.md` and the quality bar in `docs/builder-brief.md`. Two medium issues found (the woman leaving
  the frame early on "from Lake Michigan"; two pills clamped into one corner over the caption zone in the cut). Both
  fixed, with the fixes from two earlier rounds of stills; see `qa/fixes-1.md`. Rendered once more and checked on a new
  2 s sheet, `out/final-sheet.jpg` and 3 s motion strips of the gate men (39.8 to 42.8 s) and the farmer (31 to 34 s).
- Narration: no retake (the orchestrator made the one take). `wordcheck.py`: 99.1% heard in order; "intakes" heard
  as "intake" (open, see `script.md`).
- Loop: `loopcheck.mjs` PASS (picture: mean difference 0.20; voice from 0.02 s to 0.11 s before the end).
- Still open: what `qa/fixes-1.md` lists under "Not fixed"; the agy review (picture and sound together, which nobody has
  judged); a person watching and listening to the whole video.

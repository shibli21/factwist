# QA report: 052-concrete-boats-bridge-folly

## Round 1: agy review pending

No agy review: agy is out of quota until about 2026-12-08 16:00 (HTTP 429, "Resets in 116h"), so neither agy nor
`qa.mjs review` was called. The builder's own pass over a sheet of the final file every 2 s, and the fixes from it, are in
`fixes-1.md`; the video was rendered once more after them. Run `node tools/qa.mjs review 052-concrete-boats-bridge-folly`
once the quota is back.

Audio: not reviewed (nobody has listened to the mix).

Checks on the final file (2026-12-03): 1080x1920, 30 fps, 63.40 s, AAC audio; loopcheck.mjs PASS (picture and voice);
spatialcheck.mjs no findings; measure_pace.py: 209 wpm, median motion 0.069 widths/s, p90 0.229, 20% nearly still, 11 cuts.

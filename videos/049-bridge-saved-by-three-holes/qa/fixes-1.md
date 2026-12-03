# 049 fixes, round 1 (no agy review)

The agy review failed twice on 2026-12-03 (HTTP 429 "Individual quota reached", for every agy model; it reset about 1 h 40 min later). In its place I looked at a sheet of the final file every 2 s and fixed what I saw:

- self-1: in the flood (13.3-17.7 s) and arch2 (17.7-23.0 s) flights Edwards stood half off the left edge of the frame; moved him to lateral -0.6 m of the camera line (flood [10.55, 4, 26.2], arch2 [11.0, 4, 26.15]); spatialcheck still "no findings". Re-rendered.
- Not fixed: `measure_pace.py` gives a median motion of 0.025 widths/s and 53% nearly still frames (target about 0.07 and 30%): the camera is calmer than Ricks Clips, mostly in the hook, the flood and the reveal.

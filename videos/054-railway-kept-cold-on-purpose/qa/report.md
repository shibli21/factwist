# 054 QA report

**agy review pending.** agy (Gemini Hydrogen) is out of quota until about 2026-12-08 16:00, so `qa.mjs review` was not run. One round of Claude's own review was done instead (see `fixes-1.md`): the first `final.mp4` was checked on its final sheet and on a sheet of one frame every 2 s, against `engine/tools/qa/prompt.md` and the quality bar in `docs/builder-brief.md`; seven faults were fixed at once and the video was rendered again once (2026-12-03).

Checks on the second render: `render-queue.mjs` ok (1080x1920, 30 fps, 66.73 s, AAC audio); `loopcheck.mjs` PASS (picture and voice, run before the render); `spatialcheck.mjs` no findings; `flightcheck.mjs` flags s4 and s8 (intended vertical crane moves); `measure_pace.py` 204 wpm, median motion 0.031 widths/s, 49% still frames.

Still open after round 1 (for the agy review): the labourer's helmet at the bottom left at about 8 to 9 s; the dim winter reveal and its small ammonia pool (48.7 to 52.5 s); the calm camera. Nobody has watched it in motion at full length or listened to it.

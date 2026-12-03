# Fixes after round 1 (no agy review: quota)

`node tools/qa.mjs review` failed twice on 2026-12-03 15:17: agy answered HTTP 429 "Individual quota reached" (it said it resets in about 41 minutes). The builder made its own pass over `out/final-sheet.jpg` and a sheet of one frame every 2 s of `out/final.mp4`, and fixed what it found:

- own-1: in the planning office the word captions ("soared from", "pounds to") sat on the clerk's face under the cost board: the camera's aim at the board lowered by 0.5 m, so his face sits above the caption line (checked on frames at 44.5 to 47.5 s of the re-rendered file).
- own-2: a large warm star and bloom on the model carrier's deck near the lens in the hook and the loop: the frost glints moved back along the deck and made smaller, the desk lamp's light cut from 1.2 to 0.45.
- Looked at and left: the scientists' heads are large in the foreground of the lab's last seconds (the officers are stacked above them in the doorway, as staged); the cost board's flip shows the panel edge-on for a few frames (it is a flip).

QA pending (agy quota): run `node tools/qa.mjs review 050-ice-ship-bullet-bounced` once the quota is back.

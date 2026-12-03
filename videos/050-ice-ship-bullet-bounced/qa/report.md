# QA report: 050-ice-ship-bullet-bounced

Reviewer: agy gemini-4-hydrogen-medium. 0 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: failed (no review)

`node tools/qa.mjs review` failed twice on 2026-12-03: agy answered HTTP 429 "Individual quota reached" (reset in about 41 minutes). Nobody but the builder has reviewed this video. The builder's own pass over the final sheet and a sheet of one frame every 2 s, and its two fixes, are in `fixes-1.md`. QA pending (agy quota): run `node tools/qa.mjs review 050-ice-ship-bullet-bounced` once the quota is back.

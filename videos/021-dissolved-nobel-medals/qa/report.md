# QA report: 021-dissolved-nobel-medals (v2, the Ricks rebuild of 2026-12-06)

The v1 QA (agy, 3 rounds) is in `qa.v1/`.

The automated reviewer could not run on 2026-12-06: `node tools/qa.mjs review` failed twice, because agy returned "Individual quota reached" (HTTP 429, resets in about 61 h). So the rounds were reviewed by Claude, by eye, from `out/final.mp4` at one frame per second, with frames pulled at full size where a detail mattered. Nobody watched it in motion at full length or listened to it.

## Before the render (orchestrator's still review, fixed by the builder)

- The hook did not read in the first second (a tilted head, a tiny medal, no soldiers): Hevesy now faces the lens holding two big gold medals over the jar, with soldiers in the window from frame 0.
- Bohr read as the back of a head; Hevesy's head was huge and cut at the frame edge while placing the jar; the lab was empty on "Hevesy came back"; the ending cut the presenter in half and hid Franck's mouth; the 1943 jar read pink. All fixed.

## Round 1 (render 1): fix

| id | severity | issue | fix |
|---|---|---|---|
| r1-1 | high | The 1943 search (40.5 to 42.85 s), the tension peak, showed no search: one soldier's head at the frame edge, then the jar alone. | Two soldiers whole in frame searching a cabinet and a notebook, papers flying, the orange jar in plain sight between them; the push lands on the jar on "nothing". |

## Round 2 (render 2): accepted by eye

Still open (low):
- The soldiers in the hook's window are small and soft.
- In the search, soldier A is side-on, with half his face under the helmet.
- The final medal is about a sixth of the frame's width, with a big glint.
- The take: the transcriber hears "Cold and acid?" at about 26 s; listen before uploading.

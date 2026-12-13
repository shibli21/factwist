# QA report: 102-uniform-captured-a-town

The automated reviewer could not run on 2026-12-05. `node tools/qa.mjs review` failed twice, because agy returned "Individual quota reached", HTTP 429, on every model (Hydrogen, Neon, Carbon). The quota resets in about 72 h. So this round was reviewed by Claude, by eye, from `final.mp4` at one frame per second, with full-size crops where a detail mattered. Nobody watched it in motion at full length or listened to it.

## Round 1 (render 1): fix

| id | severity | issue | fix |
|---|---|---|---|
| r1-1 | high | The cap's pale "missing badge" patch caught the amber light and read as a gold badge (17.5 s and 52.5–53.5 s), against the punchline. | Now a dark navy circle with 12 light stitch holes and two cut thread stubs (`outfit.js`, `badge: false` caps only). |
| r1-2 | medium | The cell push passed a huge blurred head at the left edge (6.5 s). | Voigt moved left; the push drifts right and up into the tally marks. |
| r1-3 | medium | The EXPELLED FROM BERLIN stamp was printed over NO ADDRESS / NO JOB (12.5 s). | The form has a separate DECISION box; each stamp has its own box. |
| r1-4 | medium | The clerk's head was cut off at the eyes in the desk inserts (9.5–12.5 s). | Now a medium shot with his whole face and the form in frame. |
| r1-5 | medium | At "bayonets" (31.5–32.5 s) the captain was seen from the back and hid the bayonets. | The guards stand behind him and the tips show; he jerks a thumb back with his face three-quarter on. |
| r1-6 | medium | His waving arm covered his face at the train (45.5 s). | Waves with the other hand, facing the lens. |
| r1-7 | medium | The receipt was never legible (41.5–43 s). | Hand off the receipt on "prison"; the camera lands sharp, top-down, on "v. Malzahn / PRISON WARDEN". |
| r1-8 | medium | The cell bars crossed Voigt's face (58.5–60.2 s). | The camera ends outside the bars with his face in one gap; the landing moved to "never". |
| r1-9 | low | Back of the head as the man steps out of the uniform (51.5 s). | He side-steps out facing the lens. |
| r1-10 | low | The cellmate's face was half off the left edge (55.5–57.5 s). | Moved in; he walks off left on "turned". |

Preflight was clean after the fixes, and `bun test` gave 56/56.

## Round 2 (render 2): accepted by eye

All 10 are fixed on the 1-per-second sheets and the crops.

Still open (low):
- The police form is now small in the medium shot. Its four stamp boxes show, but on a phone the words only half read; the narration carries them.
- The empty badge ring is small on the cap.
- At 58.6 s the camera is still approaching the cell, so the bars cross his face until it lands on "never".

## Not done

- The agy review (re-run `node tools/qa.mjs review 102-uniform-captured-a-town` once the quota resets, if wanted).
- A person watching and listening to the final video, including how "Köpenick" is pronounced at 26.9 s.

## Script v2 (2026-12-05, the user's request: "not hooked")

Claude rewrote the script with a new hook, and the user approved it. The video now opens inside the arrest ("This captain is arresting a mayor. But he isn't a captain."), with a ticking threat (the phone call to Berlin) and a new beat (the mayor sent to Berlin under guard). The narration is a new take; v1 is kept as `audio/voiceover.v1.*`. The video is now 57.2 s.

After the builder's rebuild, Claude fixed three things:
- invented prices on the tags (replaced by SECOND-HAND / USED);
- the mayor was only the back of a head in frame 1 (he now looks to the lens);
- a cell bar hid Voigt on "shoemaker" (the camera now goes through the open doorway).

Preflight was skipped for these last edits at the user's request ("skip preflight"); they were checked on stills and on the final render. The builder's last preflight, before them, was clean.

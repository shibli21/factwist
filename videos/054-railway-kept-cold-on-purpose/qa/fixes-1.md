# 054 QA round 1: own review (agy out of quota until about 2026-12-08)

agy was not called (quota). The review below is Claude's own, done on `out/final-sheet.jpg` and a sheet of one frame every 2 s from the first `final.mp4` (`qa/sheet-2s.jpg`), against the checklist in `engine/tools/qa/prompt.md` and the quality bar in `docs/builder-brief.md`. Nobody watched it in motion or listened to it.

| id | sev | when | problem | fix made |
|---|---|---|---|---|
| r1-1 | medium | 8.0–10.0 s (s2) | The camera flew up the stake line and passed right over the labourer: his white helmet filled the bottom left of the frame on "5,072 meters". | The 2001 flight stops short of him (ends at z = -3.6, `fov` 30 on the pass sign) instead of flying past to z = -9.6. |
| r1-2 | medium | 6.0 s (s2) | The surveyor was cut by the right edge while he points up the line. | The flight's aim at "Tibetan Plateau" moves right (x 0.4 to 0.6, camera x 0.85 to 0.95, `fov` 38). |
| r1-3 | low | 22.0 s (s4) | The "550 KM OF FROZEN GROUND" pill sat on top of the buried thermometer. | Pill moved right and up, onto the blue layer clear of the thermometer. |
| r1-4 | medium | 26.0 s (s4) | On "soaks up the summer sun" the camera looked at the layers: the heat arrows over the bank were out of frame and the pill sat in the top right corner. | The aim at "soaks" rises to the bank (y -0.6 to 0.6) so the arrows and the glowing bank are in view; the "SUMMER SUN" pill moved in over the bank. |
| r1-5 | medium | 38.0–40.2 s (s6) | On "Worse" the crew boss turned his head to the thermometer behind him, so the camera saw the side and back of his head. | He keeps his face to the camera (worried) and points back at the thermometer; the camera ends on a two-shot of him and the thermometer. |
| r1-6 | medium | 48.7–52.5 s (s8) | The ammonia read as a thin blue line at the foot of a dark tube; the "AMMONIA" pill pointed at almost nothing. | The pool is deeper (0.75 to 1.1 m) and glows more (emissive 0.6 to 1.3); the inside wall of the cut tube is lighter, so the pool, the bubbles and the drops read. |
| r1-7 | low | 59.0–61.0 s (s9) | "SUMMER: OFF" and "HEAT OUT, NEVER IN" sat at the very top edge of the frame, behind the clock area. | Both pills moved down beside the tube, below the fins. |

Earlier, on stills before the first render (not counted as a QA round): the reveal's soil hid the buried part of the pipe (a slot is now cut round it), the frost halo and ice lenses were too loud, the Alaska bed faced down (flipped), Theroux pointed behind his own back (now up and to the side), the water tower hid the range, the noon flight ended on an empty sky, the camp's rail stack hid the boss's legs.

Left as is (intended moves, written down): `flightcheck.mjs` flags the section flight (s4, SLIDE/PAN at 24.5 s: the camera comes down from the bank into the cut ground and back up) and the winter reveal (s8, SLIDE/PAN at 53.0 s: it pulls back and rises with the gas up the pipe). Both are vertical crane moves through a cutaway, not sideways pans; the push component is there but smaller than the vertical slide.

One re-render after these fixes (`node tools/render-queue.mjs 054-railway-kept-cold-on-purpose`).

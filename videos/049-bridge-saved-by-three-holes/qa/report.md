# QA report: 049-bridge-saved-by-three-holes

Reviewer: agy gemini-4-hydrogen-medium. 2 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: failed

No review: `node tools/qa.mjs review` failed twice on 2026-12-03: agy answered HTTP 429 "Individual quota reached" for every model (it reset about 1 h 40 min later). Nobody but the builder has reviewed this video. The builder's own pass over a sheet of the final file every 2 s, and its one fix, are in `fixes-1.md`. Run `node tools/qa.mjs review 049-bridge-saved-by-three-holes` once the quota is back.

Audio: not reviewed

Flight scores: 


### Fixes after round 1

# 049 fixes, round 1 (no agy review)

The agy review failed twice on 2026-12-03 (HTTP 429 "Individual quota reached", for every agy model; it reset about 1 h 40 min later). In its place I looked at a sheet of the final file every 2 s and fixed what I saw:

- self-1: in the flood (13.3-17.7 s) and arch2 (17.7-23.0 s) flights Edwards stood half off the left edge of the frame; moved him to lateral -0.6 m of the camera line (flood [10.55, 4, 26.2], arch2 [11.0, 4, 26.15]); spatialcheck still "no findings". Re-rendered.
- Not fixed: `measure_pace.py` gives a median motion of 0.025 widths/s and 53% nearly still frames (target about 0.07 and 30%): the camera is calmer than Ricks Clips, mostly in the hook, the flood and the reveal.

## Round 2: fix

Strong narration, music, and reveal physics, but multiple pill labels and side arrows clip frame edges, Edwards is clipped in several shots, flood lacks rising water/debris, and built drags over an empty bridge.

Audio: Clear, lively narration matches script accurately with no clipping. Suspense music bed plays continuously under the voice. Collapse crashes and whip swishes land on cue; adding rushing floodwater and a chuckle at the cottage doorway would enrich it.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | high | 3.5-7 s | s2 | labels | The 1746 (3.5-4.0 s) and WILLIAM EDWARDS, 27 (5.0-7.0 s) pill labels are clipped off the top-right edge of the frame. | Lower the 1746 and WILLIAM EDWARDS, 27 pill anchors into y = 18-22% from top and shift them 180 px left so the full pill stays inside the right edge from 3.5 to 7.0 s. |
| r2-2 | high | 51.5-58.5 s | s8 | labels | Multiple reveal pill labels clip off the top edge of the frame: HEAVY SIDES (51.5-53.0 s), X SQUEEZED UP (56.5 s), and HOLES = LESS WEIGHT (57.0-58.5 s). | Lower the y-offset of HEAVY SIDES, SQUEEZED UP, and HOLES = LESS WEIGHT pills by 120-160 px (to y = 14-22% from top) and pull HEAVY SIDES 120 px right so every pill stays fully inside the frame. |
| r2-3 | medium | 2-2.89 s | s1 | picture | Edwards is pushed off the left edge of the frame by 2.0-2.5 s and faces away from the camera, hiding his face. | Move Edwards 0.6 m right toward the river bank and turn him 35 degrees toward the camera so his face is visible looking up and he stays inside the left margin through 2.89 s. |
| r2-4 | medium | 6-13 s | s2 | camera | Sideways pan across the table clips the left official's hat (6.0 s) and Edwards (6.5-7.0 s), while RIVER TAFF and MUST STAND 7 YEARS pills sit directly on top of the officials' heads (11.0-12.5 s). | Start the table shot slightly wider (fov 47) and staged in depth so the camera pushes forward without panning past Edwards, and raise RIVER TAFF and MUST STAND 7 YEARS pills 100 px above the officials' tricorn hats. |
| r2-5 | medium | 15.8-17.5 s | s3 | story | No visible rising brown floodwater, logs, or debris hit the three-arch bridge when 'a flood swept it away' is spoken; it breaks in calm grey water. | Raise the river water plane +0.8 m and tint it muddy brown between 15.4 and 17.5 s, and float 4-6 logs and branches into the piers at 15.8-16.5 s right before the bridge breaks apart. |
| r2-6 | medium | 21.5-22.95 s | s4 | acting | Camera is nearly static for 5.3 s and falling wooden beams pass through Edwards's space at 22.0-22.5 s while he stands rooted in place. | Move Edwards 0.8 m further left/forward clear of the collapsing centring, animate him stepping back with raised hands at 21.3 s, and add a steady forward push along the bank from 17.67 to 22.95 s. |
| r2-7 | medium | 24.5-25 s | s5 | picture | Edwards is clipped in half at the bottom-left corner of the frame at 24.5 s as the camera slides right. | Keep Edwards 0.6 m further right or adjust the push path from 22.95 to 25.0 s so Edwards exits cleanly without being sliced at the bottom-left corner. |
| r2-8 | medium | 29.5-30.5 s | s6 | picture | Edwards's head is cut off above the eyes at the top edge of the frame at 29.5-30.0 s above the bills. | Tilt the camera up slightly or lower Edwards's position at 29.46-30.50 s so his full head and sad expression are framed above the pile of bills. |
| r2-9 | medium | 33-38.5 s | s6 | camera | Sharp sideways pan between the easel and the doorway (flagged at 34.1 s) feels jerky, and the ROUND HOLES pill at 33.0-33.5 s clips the top edge of the frame. | Stage the easel foreground-left and doorway midground-right so a gentle diagonal push reveals the official without a sharp sideways pan, and lower the ROUND HOLES pill 100 px into frame. |
| r2-10 | medium | 42.5-47.3 s | s7 | camera | The second half of the flight (42.5-47.3 s) drags for nearly 5 seconds pulling back over a completely empty bridge and grey water. | Add a stickman farmer leading a pony or cart across the crown from 42.5 to 47.0 s so the pull-back has visual motion and shows the bridge in use. |
| r2-11 | medium | 51-53 s | s8 | picture | The two large red HEAVY SIDES arrows on the left and right are half-clipped off the left and right edges of the frame at 51.0-53.0 s. | Pull the camera back 15% (or move the side arrows 0.8 m inward toward the haunches) from 50.0 to 53.5 s so both red arrows fit cleanly inside the 9:16 frame. |

Flight scores: s1 3, s2 3, s3 3, s4 3, s5 4, s6 3, s7 3, s8 3, s9 4

- **s1** (3): Low riverbank shot looking up at the finished stone arch bridge with three round holes stepping down its spandrel and green ivy climbing the stone. Camera starts near the water's edge and pushes steadily up toward the biggest round hole on "six big holes" through "stop it falling." Foreground left: William Edwards in black preacher's coat and white collar bands, three-quarter profile facing camera-right, looking up in wonder. Foreground right: grey heron standing in shallow water. Background: stone arch spanning the rippling River Taff, distant green Welsh hills and chapel in soft morning mist. No pill labels. Gentle river water and morning birdsong.
  - Move Edwards 0.6 m right in three-quarter profile so his face is visible looking up at the biggest hole
  - Add a gentle bobbing motion to the heron and subtle morning mist drifting over the river surface
- **s2** (3): Bright riverside daylight at a wooden trestle table beside the River Taff. Camera starts medium-wide on Edwards (foreground right, black coat) and pushes smoothly forward toward the table center (two officials in tricorn hats behind the table counting gold coins into a leather purse on "500 pounds" and sliding a red-sealed contract on "seven years"). Avoid sideways panning; stage in depth so Edwards stays in frame on the right. Background: stone cottages and trees across the river. Pills: 1746 (3.5 s), WILLIAM EDWARDS, 27 (5.0 s), £500 (8.5 s), RIVER TAFF (11.0 s), and MUST STAND 7 YEARS (12.2 s) anchored cleanly in the upper-middle sky well clear of hats. Crisp coin clink and paper slide SFX.
  - Place a brass inkpot, feather quill, and red wax seal on the contract table for Edwards to sign
  - Have the two tricorn officials nod together on "seven years" while tapping the red-sealed contract
- **s3** (3): Overcast stormy riverbank looking at the three-arch stone bridge spanning the River Taff. Camera pushes slowly along the bank toward the center pier from 13.33 to 17.67 s. Foreground left: Edwards in black coat watching in profile, hands on hips, then throwing his arms up in shock as the bridge goes. Midground: brown floodwater rises 0.8 m with logs and branches piling against the piers on "a flood" before the arches break and tumble into the rushing water. Background: grey Welsh hills and cottage in rain. Pills: BRIDGE 1: THREE ARCHES (14.5 s), FLOOD (16.5 s). Heavy rain, rushing water, and stone crash SFX.
  - Raise muddy brown floodwater and send logs and branches crashing against the stone piers before collapse
  - Add falling rain streaks and a splash spray when the three-arch bridge breaks apart
- **s4** (3): Dull overcast riverbank showing the second bridge: a single huge stone arch resting on a tall wooden centring frame with no piers in the river. Camera pushes steadily forward along the bank from 17.67 to 22.95 s. Foreground left (clear of the bridge edge): Edwards watches, then steps back with wide eyes and raised hands at 21.3 s as the timber centring splinters and collapses into the river before anyone can cross. Background: cottages and forested hills. Pills: ONE ARCH, NO PIERS (18.5 s), FELL (21.5 s). Creaking timber and splintering wood crash SFX.
  - Add a steady forward push along the riverbank toward the wooden centring frame
  - Step Edwards back 0.8 m with arms raised in alarm as the timber frame collapses
- **s5** (4): Sunny riverbank looking across the River Taff at the third single-arch stone bridge. Camera pushes toward the center crown of the arch from 22.95 to 26.5 s (keeping Edwards cleanly framed or exited before 24.5 s without clipping his head), then holds slightly wider as the keystone and top voussoirs pop upward on "squeezed out" and the arch collapses into the river. Background: green hillside trees and white cottages. Pills: STOOD 6 WEEKS (25.0 s), SQUEEZED OUT (27.5 s). Stone grinding, pop, and heavy splash SFX. White flash join at 29.46 s into the cottage.
  - Send a stickman farmer with a small wooden cart across the crown on "it stood" to show it worked before failing
  - Add a puff of stone dust when the crown voussoirs pop upward on "squeezed out"
- **s6** (3): Warm candlelit cottage interior. Camera starts tilted slightly higher over the foreground desk covered in red-sealed bills ("IN DEBT" pill at 30.5 s) so Edwards's full head and sad face are visible in midground-left, then pushes toward the easel ("BRIDGE No. 4") as he inks three circles on each side ("ROUND HOLES" pill lowered 100 px clear of top edge). Stage the open doorway in midground-right so a gentle diagonal arc reveals the red-vested official laughing and gesturing on "taking stone out?" without a sharp sideways pan, before Edwards determinedly rolls up the plan on "built it anyway." Whip pan join at 39.17 s.
  - Have Edwards pick up a quill and ink the three circles on the drawing board on "round holes"
  - Add a hearty chuckle SFX and pointing gesture when the official appears in the doorway
- **s7** (3): Clear afternoon view of the finished fourth bridge spanning the River Taff. Camera starts close on the three graduated round holes ("3 HOLES EACH SIDE" lowered clear of top edge, "9 FT" on the biggest hole at 41.0 s), then pulls steadily back and slightly across to reveal the full 140-foot single span ("140 FT SPAN" at 43.0 s, "LONGEST IN BRITAIN / ~40 YEARS" at 45.0-46.5 s). A stickman farmer leads a small pony across the crown from 42.5 to 47.0 s so the 4.5-second pull-back feels alive and proves the bridge holds. Soft river and breeze SFX.
  - Add a stickman farmer leading a pony or cart over the steep crown from 42.5 to 47.0 s
  - Add gentle birds flying across the distant valley mist to give scale to the 140-foot span
- **s8** (3): Clean dark-blue studio cutaway of the Pontypridd arch on a brass-trimmed plinth ("PONTYPRIDD" plaque). Camera pushes gently in as yellow weight arrows appear (48.0 s), pulls back 15% from 50.0 to 53.5 s so both thick red side arrows ("HEAVY SIDES" pill inside top-left safe area) and thin blue crown arrow ("LIGHT MIDDLE") fit completely inside the 9:16 frame. Crown stones squeeze up and out ("SQUEEZED UP" pill lowered 120 px) at 55.0-56.5 s, rewind, three round holes cut through each spandrel ("HOLES = LESS WEIGHT" lowered 120 px) at 57.0-58.5 s, and all arrows turn equal green ("BALANCED") at 59.5-61.0 s. Whoosh, stone pop, and chime SFX.
  - Keep the full arch span and both side arrows framed inside the 9:16 width during 50-53 s
  - Add a subtle golden glow pulse on the balanced green arrows at 60.0 s
- **s9** (4): Returns via hard cut to the opening riverbank pose looking up at the finished stone arch with three round holes, ivy, and the heron in the lower right. Edwards stands on the left bank in three-quarter profile looking up at the biggest hole, matching frame 0 of flight s1 for a seamless echo loop. River ripples run at matching loop phase; music cuts cleanly on the bar line at 63.87 s.
  - Keep Edwards turned slightly in three-quarter profile so his face is visible looking up at the hole
  - Ensure the small "W. E." sign behind Edwards is unobscured or cleanly placed on the stone parapet

### Fixes after round 2

# 049 fixes after round 2 (the first agy review)

Every flight scored 3 or 4, so each was re-staged toward its scene prompt as well as every issue fixed. Title pills now use `screenPin()` (props.js): a point held at one place of the shot's frame, so a pill can no longer be clamped into a corner.

- r2-1: 1746 and WILLIAM EDWARDS, 27 held at the top middle of the frame (about 19% down), not on a world point that the clamp pushed into the top-right corner.
- r2-2: every reveal pill (BALANCED WEIGHT, HEAVY SIDES, LIGHT MIDDLE, SQUEEZED UP, HOLES = LESS WEIGHT, BALANCED) held 18 to 25% down at the middle of the frame.
- r2-3: hook (and the loop shot, which copies it): Edwards now stands on a flat stone at the water's edge under the biggest hole, turned to the camera, face tilted up at the arch; he stays inside the frame (bottom left) to the end of the flight. The hole is behind him from the lens, so he looks up, not at the hole. The heron bobs gently.
- r2-4: table re-staged in depth: a narrower table, the officials drawn together, Edwards at its right end side-on and turned a little to the lens; the camera pushes straight in along one line and rises over their hats to the river (no sideways pan; flightcheck no longer flags it). Edwards looks at the money and the contract in front of him, at the officials only for a moment, so the back of his head no longer fills the right edge. RIVER TAFF, MUST STAND 7 YEARS and £500 held above the hats.
- r2-5: flood: the water had risen 3 m but stayed grey; it now turns a muddy brown (colour scaled for the linear map) and loses most of its sky gloss. Eight logs ride the flood in from off the left edge, through the arches and toward the lens from about 15.5 s (before, they set off 34 m upstream and never reached the bridge in the flight).
- r2-6: arch2: Edwards moved so the falling centring is clear of him in the frame; the push along the bank goes further in (end 1.2 m nearer); on "fell" he throws up his hands, shocked, facing the lens, then facepalms. No step back: the kit's walk turns the body, so it would show his back.
- r2-7: arch3: Edwards moved 1.2 m to the right of the camera line, so he leaves through the bottom edge as the camera cranes up, not through the bottom-left corner.
- r2-8: cottage: the opening aim raised, so his whole head and sad face sit above the bills.
- r2-9: cottage: the camera no longer steps right past Edwards to the door; from beside the board it eases a few degrees right so the doorway (and the laughing official) joins the frame with Edwards still in it, then back. Edwards keeps his eyes on his drawing while the official mocks it (turning to the door showed the back of his head). ROUND HOLES and BRIDGE No. 4 held inside the frame. flightcheck still flags a SLIDE at 34.1 s (that ease right, smaller than before: side p90 0.44 against 1.12).
- r2-10: built: a farmer and a woman with a basket walk over the crown (no pony: the kit has no horse); the pull-back reaches the whole span on "140 feet", then the camera pushes back in on the crown and the walkers; less haze, so the valley keeps its colour. LONGEST IN BRITAIN and ~40 YEARS held in the upper middle.
- r2-11: reveal: the side weight arrows moved in over the inner haunches (z +-11 instead of +-13.5) and the camera pulled back with a wider lens on "heavy", so both red arrows sit inside the frame.
- Scene enhancements not built: rain streaks in the flood; a cart on bridge 3; Edwards rolling up the plan; birds over the valley; a glow pulse on the green arrows. A chuckle at the door: the library has only a 26 s crowd laugh and an evil laugh, and no ElevenLabs request may be made.

## Still open after the last review

- r2-1 (high) 3.5 s s2 labels: The 1746 (3.5-4.0 s) and WILLIAM EDWARDS, 27 (5.0-7.0 s) pill labels are clipped off the top-right edge of the frame.
- r2-2 (high) 51.5 s s8 labels: Multiple reveal pill labels clip off the top edge of the frame: HEAVY SIDES (51.5-53.0 s), X SQUEEZED UP (56.5 s), and HOLES = LESS WEIGHT (57.0-58.5 s).
- r2-3 (medium) 2 s s1 picture: Edwards is pushed off the left edge of the frame by 2.0-2.5 s and faces away from the camera, hiding his face.
- r2-4 (medium) 6 s s2 camera: Sideways pan across the table clips the left official's hat (6.0 s) and Edwards (6.5-7.0 s), while RIVER TAFF and MUST STAND 7 YEARS pills sit directly on top of the officials' heads (11.0-12.5 s).
- r2-5 (medium) 15.8 s s3 story: No visible rising brown floodwater, logs, or debris hit the three-arch bridge when 'a flood swept it away' is spoken; it breaks in calm grey water.
- r2-6 (medium) 21.5 s s4 acting: Camera is nearly static for 5.3 s and falling wooden beams pass through Edwards's space at 22.0-22.5 s while he stands rooted in place.
- r2-7 (medium) 24.5 s s5 picture: Edwards is clipped in half at the bottom-left corner of the frame at 24.5 s as the camera slides right.
- r2-8 (medium) 29.5 s s6 picture: Edwards's head is cut off above the eyes at the top edge of the frame at 29.5-30.0 s above the bills.
- r2-9 (medium) 33 s s6 camera: Sharp sideways pan between the easel and the doorway (flagged at 34.1 s) feels jerky, and the ROUND HOLES pill at 33.0-33.5 s clips the top edge of the frame.
- r2-10 (medium) 42.5 s s7 camera: The second half of the flight (42.5-47.3 s) drags for nearly 5 seconds pulling back over a completely empty bridge and grey water.
- r2-11 (medium) 51 s s8 picture: The two large red HEAVY SIDES arrows on the left and right are half-clipped off the left and right edges of the frame at 51.0-53.0 s.

## Ideas (not built)

- s5: Add a tiny puff of dust from the mortar joints just before the crown stones pop upward.
- s8: Subtly dim the plinth rim light during the failure beat and brighten it to warm gold when the arrows balance green.
## Round 3: failed (no review)

`node tools/qa.mjs review` failed twice on 2026-12-03 after the round-2 fixes were rendered: agy answered HTTP 429 "Individual quota reached ... Resets in 116h43m". So the round-2 fixes (`fixes-2.md`) have been checked only by the fixer: still frames at every beat, `flightcheck.mjs` (2 flags: the cottage's ease toward the door at 34.1 s, smaller than before, and the reveal's existing SLIDE at 59.0 s), `spatialcheck.mjs` "no findings", `loopcheck.mjs` PASS (picture and voice), and the render queue's checks (1080x1920, 30 fps, 63.87 s, audio). "Still open" above lists round 2's issues as agy wrote them; all have a change in `fixes-2.md` but none has been re-reviewed. Run `node tools/qa.mjs review 049-bridge-saved-by-three-holes` once the quota is back (round 3; one more review is allowed).

Weak spots seen on the final sheet: the caption "An official laughed." sits on Edwards's chin in the cottage (about 34.5 s); the walkers on bridge 4 are small specks; the hook's Edwards is small in the bottom-left corner.

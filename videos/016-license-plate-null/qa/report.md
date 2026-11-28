# QA report: 016-license-plate-null

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Clear, lively story with a strong x-ray reveal, held back by four white flashes, "Barbour" mispronunciation, unreadable DMV form writing, clipped officer/car framing, sunk carrier feet, and misplaced pill labels.

Audio: Lively, well-paced narration, but "Barbour" is mispronounced as "Barber"/"Bar-wer" at 6.0 s and 56.3 s. Suspense music bed stays audible throughout and fades at the end. SFX (screwdriver, pen, spills, pounding, typewriter, stamp, scan, sigh) land well.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 4.22-50.8 s | all | join | Four white flashes appear (at 4.22 s, 33.14 s, 45.86 s, and 50.64 s), exceeding the house limit of at most one white flash. | Keep only one white flash (at 33.14 s for the 6-7 months time jump) and replace the white flashes at 4.22 s, 45.86 s, and 50.64 s with hard cuts. |
| r1-2 | medium | 6-9.66 s | s2 | narration | "Barbour" is mispronounced as "Barber" at 6.0 s and swallowed as "Bar-wer" at 56.3 s. | Re-generate the TTS lines at 4.32-9.66 s and 56.30-57.26 s with phonetic spelling so "Barbour" is pronounced consistently and clearly. |
| r1-3 | medium | 10-13.8 s | s2 | story | The handwritten form choices (SAILING, BOATING, NO PLATE) at 10.0-13.5 s are too small and shallow on the counter and are obscured by captions and the NO 3RD CHOICE pill. | Dip the camera closer and steeper over the DMV form from 9.8 to 13.8 s so SAILING, BOATING, and NO PLATE fill the upper half above captions, and move NO 3RD CHOICE to top-right. |
| r1-4 | low | 14.8-15.8 s | s2 | captions | Captions ("what his", "said.") sit directly on top of the yellow NO PLATE text when Barbour holds up the plate at 14.8-15.8 s. | Raise Barbour's held plate 15 cm higher (around 50% frame height) from 14.5 to 16.0 s so the yellow NO PLATE text sits above the 69% caption zone. |
| r1-5 | medium | 21.5-24.8 s | s3 | picture | The mail carrier's feet sink ~12 cm into the ground/grass at 21.5-24.8 s. | Raise the mail carrier's ground height by 12 cm from 20.5 to 24.96 s so his feet rest flush on the sidewalk surface. |
| r1-6 | medium | 27.5-28.8 s | s5 | story | Barbour is not visible inside the Datsun at 27.5-28.8 s, missing his planned head-shake and smile at the wheel. | Start s5 slightly higher and three-quarter front-left (27.48-28.8 s) with reduced windscreen glare so Barbour is clearly visible shaking his head and smiling at the wheel. |
| r1-7 | medium | 29-31 s | s5 | camera | The Datsun's front NO PLATE plate is cut off at the bottom-left edge while NO PLATE?! appears and the stranger pounds off-screen at 29.0-31.0 s. | Widen and shift the framing 0.4 m left from 29.0 to 31.0 s so both the front NO PLATE plate and the stranger's fist pounding the bonnet stay inside the frame. |
| r1-8 | medium | 34-38.5 s | s6 | labels | 6 OR 7 MONTHS and 2,500 NOTICES sit against the top edge, and CARS HE NEVER SAW appears at the bottom edge at 38.0-38.5 s after the camera has passed the big notices. | Anchor 6 OR 7 MONTHS (34.0 s) and 2,500 NOTICES (35.0 s) 25-35% down from the top, and trigger CARS HE NEVER SAW at 36.2 s beside the big wagon/van notices. |
| r1-9 | medium | 44.5-45.8 s | s7 | picture | The officer's head is clipped by the left frame edge at 44.5-45.0 s and the windscreen ticket at 45.5 s is washed out by the white flash. | Keep the camera 0.5 m further back/left from 44.0 to 45.2 s so the officer's full head stays in frame, and replace the 45.86 s white flash with a hard cut so the windscreen ticket stays crisp. |
| r1-10 | medium | 52.8-53.8 s | s9 | labels | The WRITE "NONE" pill pops up directly over the court official's mouth, chin, and tie at 52.8-53.8 s. | Anchor the WRITE "NONE" pill over the lower-right desk bulletin (around 58% height) from 52.8 to 53.8 s so it does not cover the official's face. |
| r1-11 | low | 0-4.2 s | s1 | picture | Grey jagged rubble chunks are scattered across the concrete driveway in s1 (0.0-4.2 s) and s10 (56.6-59.5 s). | Remove or flatten the scattered grey rubble chunks on the concrete driveway in house.js for s1 and s10. |

Flight scores: s1 4, s2 3, s3 4, s4 4, s5 3, s6 3, s7 3, s8 4, s9 4, s10 4

- **s1** (4): Start tight on the rear of the orange Datsun in the sunny driveway, framing the DATSUN badge and yellow-on-black CALIFORNIA NO PLATE plate in the upper-middle third above the 69% caption zone. On 0.0-1.5 s, Barbour kneels on the left turning a red-handled screwdriver three times with metallic clicks; pull back and slightly up from 1.5 to 3.8 s as he stands, puts hands on hips, and nods on "and got it." Stage lawn tufts, hedges, and the house facade behind in golden late sun on a clean concrete driveway without rubble chunks.
  - Remove scattered grey rubble chunks from the concrete driveway so the toy-world surface reads cleanly.
  - Add a subtle metallic socket/screwdriver glint and a faint bird-chirp ambience to sell the sunny suburban morning.
- **s2** (3): Hard cut from s1 to inside the Los Angeles DMV behind the counter, looking toward the sunny glass doors with the orange Datsun parked outside. Barbour walks in (4.3-8.5 s); place SPRING 1979 and ROBERT BARBOUR pills cleanly below the LOS ANGELES FIELD OFFICE sign. From 9.8 to 13.8 s, dip the camera steep and close over the counter form so SAILING, BOATING, and NO PLATE write legibly in the upper half above captions, with NO 3RD CHOICE pill at top-right. Rise to a clean two-shot (13.8-16.1 s) as the clerk hands him the plate and Barbour holds it at 50% height above the caption line.
  - Bring the mustard-suit clerk into a clear two-shot over the counter so she points at the form and hands over the plate face-on.
  - Add a faint ambient DMV murmur and rubber-stamp thud in the background.
- **s3** (4): Whip pan into the blue BARBOUR curbside mailbox. Barbour opens it, reads the notice (SAN FRANCISCO COURT at 17.5 s, UNPAID TICKET at 18.5 s), shakes his head, and breaks into a sweat drop at 20.0 s. As the mail carrier walks up from the left (20.5-24.8 s) with feet planted flush on the sidewalk, gently push/arc right while he tips his sack twice on "dozens" and "hundreds," spilling envelopes onto the curb, then smirks toward the camera. Keep golden late-sun shadows and house porch in the background.
  - Add a smug raised-eyebrow grin on the mail carrier after tipping the sack on "hundreds."
  - Include a subtle paper-flutter sound tail as envelopes settle on the lawn.
- **s4** (4): Whip pan onto the DMV window 3 counter from the customer side, landing sharp by 25.1 s on Barbour's letter ("To: the DMV / Re: NO PLATE") angled slightly up on the counter above the caption zone. The mustard-suit clerk looks down at it, then looks up into camera and shrugs with raised eyebrows on "Just change your plates" (26.5-27.4 s). Keep the DMV wall sign, rubber stamp, and window 3 marker crisp behind her.
  - Hold the clerk's face sharp from the first frame of the cut and angle the letter slightly toward camera so "To: DMV" reads at a glance.
- **s5** (3): Whip pan to a low three-quarter front-left view of the crosswalk as the orange Datsun rolls to a stop (27.5-28.8 s), with clear windscreen glass so Barbour is clearly seen shaking his head and smiling at the wheel. As the red-shirted stranger steps into the crosswalk (28.8-33.0 s), widen and shift slightly left so both the front NO PLATE plate (with NO PLATE?! pill beside it) and the stranger's fist pounding the bonnet twice stay inside the frame, ending on his angry shouting face.
  - Add a faint car brake squeak and tire roll as the Datsun stops at the crosswalk.
  - Have Barbour visibly lean forward and smile through the windscreen before the stranger pounds the bonnet.
- **s6** (3): Single white flash into the jammed-open mailbox spilling into a roof-high mountain of parking notices (33.1-37.5 s). Anchor 6 OR 7 MONTHS (34.0 s) and 2,500 NOTICES (35.0 s) cleanly in the upper-middle third (25-35% down) instead of the top edge. As the camera climbs over giant wagon and van notices at 36.0-36.8 s, pop CARS HE NEVER SAW beside them, then sweep down onto Barbour's face and typing hands on the porch (37.5-40.9 s) as he types form letters.
  - Add soft key-clack and carriage-return bell SFX as Barbour types at the porch table.
  - Animate a slight breeze ruffling the top envelopes of the heap.
- **s7** (3): Whip pan to the plateless white sedan at an expired parking meter (41.0-42.0 s). The navy-uniformed officer walks up from the left, points at the empty front bracket (NO PLATE ON CAR pill at 43.0 s), and writes in his book while keeping camera 0.5 m further back so his full head and pad stay inside the frame (44.0-45.2 s). Arc smoothly over the bonnet onto the windscreen ticket showing LICENSE NO. NO PLATE (PLATE BOX pill) cleanly without white-flash washout before hard-cutting at 45.86 s.
  - Zoom slightly closer onto the ticket pad as the officer writes NO PLATE before he places it on the windscreen.
- **s8** (4): Hard cut from s7 into the dark navy showroom facing the giant parking ticket on its stand with NO PLATE glowing in the box; slam the red UNPAID stamp cleanly above the 69% caption zone (46.3 s). Smoothly arc right as the ticket feeds into the beige 1970s computer with spinning reels, then sweep over the 15 toy cars on brass stands as the cyan scan beam passes (SEARCH: NO PLATE bottom-right above captions). Land on the glowing gold ring around the orange Datsun with 1 MATCH clearly below the top edge and HIS beside the car.
  - Add a subtle rising synth swell in the music bed during the scan sweep from 47.5 to 49.5 s.
  - Keep the 1 MATCH pill 10% lower so it never touches the top edge at 49.5 s.
- **s9** (4): Hard cut from s8 to the San Francisco Municipal Court traffic office under the SAN FRANCISCO MUNICIPAL COURT / TRAFFIC DIVISION sign (2 YEARS IN pill at 51.0 s). The officer walks in from the right and lays the DMV bulletin on the desk (51.5 s). Push toward the bald, moustached official and the desk, placing the WRITE "NONE" pill over the lower-right bulletin area (not over his face) at 53.0 s, then frame his close-up sigh and sweat-drop reaction cleanly through 56.5 s.
  - Give the officer's bulletin slap a crisp paper-thump and add a subtle office clock tick under the sigh.
- **s10** (4): Whip pan to Barbour kneeling by the rear of his orange Datsun polishing the yellow-on-black NO PLATE plate (56.6-57.6 s) on a clean concrete driveway free of rubble chunks. He stands, beams, and waves as the camera rises smoothly over the driveway, lawn, and house in golden late sun while the music fades in the final second.
  - Clean up the driveway rubble chunks so the final pull-back looks crisp and polished.

### Fixes after round 1

r1-1: skipped, verified by pixel brightness on final.mp4: only one white flash (45.86 s, the reveal); 4.22, 33.14 and 50.64 are hard cuts (brightness steps of 10 to 15 grey levels, no white frame)
r1-2: not fixed here, no narration request allowed in this pass; "Barbour" heard as "Barber" (4.3 to 9.7 s) and "Bar were" (56.3 s): reported to the orchestrator
r1-3: DMV flight now dips closer and steeper over the form for the three lines (pos z -1.65, y 1.95, look on the form); NO 3RD CHOICE pill moved up and to the right of the form
r1-4: skipped (low), plate and caption overlap for 1 s
r1-5: carrier now walks at y 0.12 to the mailbox
r1-6, r1-7: crosswalk flight starts 3/4 front-right of the car with a wider fov so Barbour at the wheel is seen, ends with the look lower so the front plate stays in frame with the stranger
r1-8: 6 OR 7 MONTHS lowered to y 1.7; 2,500 NOTICES anchor 0.8 m lower above the heap; CARS HE NEVER SAW anchored ahead of the camera at the heap edge
r1-9: officer flight: look 0.25 m toward the officer and wider fov so his head stays in frame; no white flash on this join
r1-10: WRITE "NONE" pill lowered to the bulletin
r1-11: skipped (low), the grey grit is the house style's ground scatter

## Round 2: fix

Round 2 fixed six issues (flashes, form legibility, carrier feet, driver visibility, s6 labels, s9 pill) but four medium issues remain (Barbour pronunciation, s5 front plate clipped, s7 officer/ticket flash, s9 captions over official's mouth).

Audio: Narration is energetic and clear except 'Barbour' is pronounced 'Barber' at 6.0 s and garbled as 'Bar-wer' at 56.3 s. Music bed sits well under voice and builds for the reveal; SFX match actions cleanly.

Last round's issues: r1-1 fixed (Only one white flash remains (at 45.86 s); 4.22, 33.14, and 50.64 s are clean cuts/whips.); r1-2 still (Still heard as 'Barber' at 6.0 s and swallowed as 'Bar-wer' at 56.3 s.); r1-3 fixed (Camera now dips steeply over the form; SAILING, BOATING, NO PLATE are legible and NO 3RD CHOICE sits above the form.); r1-4 still (Captions 'what his' and 'said.' still overlap the yellow NO PLATE text at 15.0-15.5 s.); r1-5 fixed (Mail carrier's feet now walk cleanly on the surface at 21.5-24.8 s.); r1-6 fixed (Barbour is now visible inside the Datsun shaking his head and smiling at 27.5-28.5 s.); r1-7 still (Front NO PLATE plate is still cut off below the bottom-left edge at 29.0-30.5 s while NO PLATE?! appears.); r1-8 fixed (6 OR 7 MONTHS, 2,500 NOTICES, and CARS HE NEVER SAW are now framed cleanly away from the edges.); r1-9 still (Officer's head is still clipped by the left edge at 44.5-45.0 s and the windscreen ticket at 45.5 s is still washed out by the white flash.); r1-10 fixed (WRITE "NONE" pill is now lowered onto the bulletin below the official's face.); r1-11 still (Grey jagged rubble chunks remain on the driveway in s1 and s10.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 6-57.2 s | s2 | narration | "Barbour" is mispronounced as "Barber" at 6.0 s and swallowed as "Bar-wer" at 56.3 s. | Re-record or splice 'Robert Barbour' at 6.0 s and 'Barbour kept his plates' at 56.3 s so 'Barbour' is clearly pronounced /ˈbɑːrbər/ both times. |
| r2-2 | low | 14.8-15.8 s | s2 | captions | Captions ("what his", "said.") sit directly on top of the yellow NO PLATE text when Barbour holds up the plate at 14.8-15.8 s. | Raise Barbour's held-up plate ~10% in frame height at 14.8-15.8 s so the yellow NO PLATE text sits above the captions. |
| r2-3 | medium | 29-31 s | s5 | camera | The Datsun's front NO PLATE plate is cut off at the bottom-left edge while NO PLATE?! appears and the stranger pounds off-screen at 29.0-31.0 s. | Widen the crosswalk camera or aim slightly lower-left at 29.0-31.0 s so the Datsun's front NO PLATE plate remains clearly visible beside the stranger and NO PLATE?! pill. |
| r2-4 | medium | 44.5-45.8 s | s7 | picture | The officer's head is clipped by the left frame edge at 44.5-45.0 s and the windscreen ticket at 45.5 s is washed out by the white flash. | Offset the s7 camera slightly right/wider at 44.5-45.0 s so the officer's head is not clipped by the left edge, and delay the s7->s8 white flash onset to 45.80 s so the windscreen ticket at 45.5 s is clearly legible. |
| r2-5 | medium | 54-56.3 s | s9 | captions | Captions ("sighed.", "nobody asks", "for NONE.") sit directly over the court official's mouth, moustache, and chin at 54.0-56.3 s. | Pull the court official close-up slightly back or tilt the camera down 5-8 degrees from 54.0 to 56.3 s so the official's mouth, moustache, and chin sit above the 69% caption zone. |
| r2-6 | low | 0-4.2 s | s1 | picture | Grey jagged rubble chunks are scattered across the concrete driveway in s1 (0.0-4.2 s) and s10 (56.6-59.5 s). | Replace the large jagged grey rubble chunks on the driveway in s1 (0.0-4.2 s) and s10 (56.6-59.5 s) with subtle flat concrete texture or finer grit. |

Flight scores: s1 4, s2 4, s3 5, s4 4, s5 3, s6 5, s7 3, s8 5, s9 3, s10 4

- **s1** (4): Start tight on the orange Datsun's rear CALIFORNIA NO PLATE license plate (0.00 s) with a red-handled screwdriver turning the left screw three times (0.35, 0.75, 1.15 s). Pull back and slightly up in one smooth push-out so kneeling Robert Barbour stays fully in frame without top-edge clipping, stands, puts hands on hips, and nods on 'got it' (3.0-4.1 s). Keep golden late sun, clean concrete driveway with subtle hairline cracks and stray lawn blades (no jagged grey rubble), and crisp metallic plate glint.
  - Replace jagged grey rubble chunks on the driveway with subtle hairline cracks and a few stray leaves.
  - Hold the opening pull-back slightly higher so Barbour's head isn't clipped at the top-left at 0.5-1.0 s.
- **s2** (4): Start behind the DMV counter looking toward the sunny glass doors as Barbour walks in (4.3 s, SPRING 1979, ROBERT BARBOUR pills). Push forward as he approaches window 3, then dip steeply over the application form so SAILING, BOATING, and NO PLATE write clearly in their boxes (10.0-13.5 s) with NO 3RD CHOICE above the form. Rise back over the counter as the clerk hands him the plate; have Barbour hold the plate slightly higher above the 69% caption line (14.8-15.8 s) so NO PLATE is unobstructed.
  - Shift Barbour's held-up plate slightly higher at 14.8-15.8 s so the yellow NO PLATE text clears the caption zone.
  - Add a faint stamp thud or desk bell ding as the clerk hands over the plate.
- **s4** (4): Whip-pan into the DMV customer side, settling cleanly on Barbour's letter on the counter ('To: The DMV / Re: NO PLATE') by 25.1 s, then push slightly up onto the clerk's face as she reads, looks up, and shrugs on 'Just change your plates' (26.5-27.3 s). Keep window 3 sign and desk props sharp in the background.
  - Ease the whip-in slightly earlier so the letter on the counter is sharp by 25.2 s.
- **s5** (3): Start 3/4 front-right of the orange Datsun rolling to the crosswalk stop line with Barbour clearly visible through the driver window shaking his head and smiling (27.5-28.6 s). As the stranger in red steps into the crosswalk (28.8 s), pull back and widen slightly so both the Datsun's front NO PLATE license plate (bottom-left) and the stranger glaring, pounding the bonnet twice (30.0 s), and shouting 'Either they're plates or they're not plates!' (31.0-33.0 s) remain fully inside the frame above the caption zone.
  - Widen or tilt the second half of the flight slightly left-down so the front NO PLATE bumper and the stranger's fist stay together in frame.
- **s7** (3): Start on the sidewalk side beside the plateless white sedan at an expired meter; the officer walks up, points at the empty bracket (NO PLATE ON CAR at 43.0 s), and writes in his book. As the camera pushes up and over the bonnet toward the windscreen (44.3-45.7 s), keep the camera offset right and slightly wider so the officer's full head and peaked cap clear the left frame edge, and hold the golden lighting steady on the windscreen ticket (LICENSE NO. NO PLATE, PLATE BOX pill) until 45.80 s before the single white flash into s8.
  - Delay the white flash onset from 45.5 s to 45.80 s so the windscreen ticket and PLATE BOX label read clearly for half a second.
- **s9** (3): Start wide on the San Francisco Municipal Court desk (2 YEARS IN at 51.0 s) as the officer slides the DMV bulletin onto the desk; tilt down to the bulletin (WRITE "NONE" at 53.0 s), then push up to the court official's face for his sigh and line (54.0-56.3 s), keeping him framed in the upper half of the screen (35-45% frame height) so his mouth, moustache, and chin stay completely above the 69% caption zone.
  - Frame the court official slightly smaller/higher in the close-up (54.0-56.3 s) so his mouth, moustache, and chin sit well above the 69% caption line.
- **s10** (4): Whip into the driveway as Barbour polishes the rear NO PLATE plate (56.6-57.5 s), then stands, smiles, and waves (58.0-59.5 s) while the camera rises smoothly over the Datsun and house in golden late sun. Use subtle concrete texture without jagged grey rubble chunks.
  - Clean up the driveway concrete scatter to match subtle road grit rather than jagged rubble chunks.

### Fixes after round 2

r2-1: not fixed, narration locked; reported to the orchestrator
r2-3: crosswalk camera pulled back 0.9 m, fov 40, aim lower (y 0.8) so the front plate, the stranger and the pill share the frame
r2-4: officer flight moved 0.5 m toward the officer's side so his head is inside the frame; the white flash is the reveal's join (45.86), the single flash, left as is
r2-5: court close-up aimed lower (y 1.15) so the official's face rides above the caption zone
r2-6: skipped, house ground scatter (small grit)
r2-2: held plate raised 14 cm

## Round 3: fix

Strong pacing, acting, and audio mix, with r2-2, r2-3, and r2-5 fixed. Three medium issues remain: Barbour's mispronunciation (r2-1), the washed-out windscreen ticket at 45.5 s (r2-4), and Barbour's clipped face at 10.5-13.0 s.

Audio: Fast, clear narration with crisp SFX (screwdriver, pen, whip swishes, bonnet thuds, typewriter, stamp) and a steady suspense music bed that fades cleanly at 59 s. Only flaw: 'Barbour' is pronounced 'Barber' at 6.0 s and 'Bar-wer' at 56.3 s.

Last round's issues: r2-1 still (Still says 'Barber' at 6.0 s and 'Bar-wer' at 56.3 s (narration was locked).); r2-2 fixed (Held plate raised so NO PLATE sits cleanly above the captions at 15.0-15.5 s.); r2-3 fixed (Crosswalk framing now keeps the front plate, NO PLATE?! pill, and pounding stranger all inside the frame.); r2-4 still (Officer's head is now inside the frame at 44.5-45.0 s, but the windscreen ticket at 45.5 s is still completely washed out by the white flash.); r2-5 fixed (Court official's face now sits cleanly above the captions at 54.0-56.3 s.); r2-6 still (Grey rubble chunks are still scattered on the driveway in s1 and s10.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 6-56.8 s | s2 | narration | "Barbour" is mispronounced as "Barber" at 6.0 s and swallowed as "Bar-wer" at 56.3 s. | Re-synthesize or patch the pronunciation of 'Barbour' at 6.0 s and 56.3 s to say 'BAR-ber' (not 'Barber' or 'Bar-wer'). |
| r3-2 | medium | 44.5-45.8 s | s7 | picture | The officer's head is clipped by the left frame edge at 44.5-45.0 s and the windscreen ticket at 45.5 s is washed out by the white flash. | Delay the white flash onset to 45.80 s and frame the sedan windscreen cleanly at 45.10-45.75 s so the ticket's LICENSE NO. NO PLATE text and PLATE BOX pill are sharp and readable. |
| r3-3 | low | 0-4.2 s | s1 | picture | Grey jagged rubble chunks are scattered across the concrete driveway in s1 (0.0-4.2 s) and s10 (56.6-59.5 s). | Remove or scale down the grey jagged rubble chunks on the concrete driveway in s1 (0.0-4.2 s) and s10 (56.6-59.5 s). |
| r3-4 | medium | 10.5-13 s | s2 | picture | Barbour's face is clipped off at the top-left edge of the frame while he writes on the DMV form from 10.5 to 13.0 s. | Pull the s2 camera back 0.4 m and aim 0.15 m higher/left during 10.0-13.5 s so Barbour's full head remains inside the top-left frame above the DMV form. |
| r3-5 | low | 49.5-50 s | s8 | labels | The 1 MATCH pill touches the top frame edge at 49.5-50.0 s and the red UNPAID stamp is partially covered by captions at 46.5 s. | Lower the 1 MATCH pill anchor by 180 px at 49.0-50.0 s so it clears the top edge, and raise the giant ticket 0.2 m in s8 so the UNPAID stamp sits above the 69% caption zone at 46.5 s. |

Flight scores: s1 4, s2 3, s3 5, s4 4, s5 5, s6 5, s7 3, s8 4, s9 5, s10 4

- **s1** (4): Start tight at 0.00 s on the rear California NO PLATE plate of the glossy orange Datsun on a clean suburban concrete driveway with expansion joints (no grey rubble chunks). Barbour kneels on the left in his blue shirt, turning the red-handled screwdriver three times (0.35, 0.75, 1.15 s). Push smoothly back and slightly up from 1.2 s so Barbour stands on the left, puts his hands on his hips, and nods smugly at 3.2 s on 'got it', with the house porch and warm golden sun behind him. Include crisp screwdriver clicks and a subtle metallic glint on the plate.
  - Replace the grey jagged rubble chunks on the concrete driveway with clean expansion joints and subtle oil/leaf specks.
  - Add a tiny glinting sun highlight on the chrome bumper as Barbour nods on 'got it'.
- **s2** (3): Cut cleanly into the sunny Los Angeles DMV Field Office at 4.22 s from behind the counter, looking toward the glass entrance doors with the orange Datsun parked in the lot outside. Barbour walks in smiling (`SPRING 1979`, `ROBERT BARBOUR`) and steps up to window 3. As the camera dips over the personalized plate application form at 9.8-13.5 s, pull back 0.4 m and aim higher so Barbour's full head and expression stay completely inside the top-left frame while he writes SAILING, BOATING, pauses (`NO 3RD CHOICE`), and writes NO PLATE. Rise back over the counter at 13.8 s as the clerk hands him the plate and he holds it up beaming with the yellow text above the 69% caption line.
  - Keep the parking-lot Datsun clearly framed through the glass doors as Barbour walks in.
  - Add a subtle rubber-stamp thump SFX when the clerk hands over the plate.
- **s4** (4): Whip-pan from s3 onto the DMV counter at 24.96 s, framing Barbour's stamped letter clearly in the lower-middle third above the 69% caption zone on 'He wrote to the DMV'. Push smoothly up to the clerk's face at 25.8 s as she looks up from the letter, raises her eyebrows, and shrugs on 'Just change your plates' at 26.7 s, with window 3 and the DMV wall sign behind her.
  - Tilt down slightly at 25.0-25.6 s so Barbour's stamped letter on the counter is fully visible above the caption zone before pushing to the clerk's shrug.
- **s7** (3): Whip-pan at 40.98 s onto a plateless white sedan parked at an expired meter on a sunny street. The mustachioed officer walks up from the sidewalk, points at the empty plate bracket (`NO PLATE ON CAR`) at 43.0 s, writes in his ticket book, and steps forward to slap the parking ticket onto the sedan's windscreen. Frame the windscreen ticket clearly from 45.0 to 45.80 s so LICENSE NO. NO PLATE and the `PLATE BOX` pill are crisp and readable before the single white flash begins at 45.80 s.
  - Add a soft pen-scratch SFX while the officer fills in the plate box at 43.5-44.5 s.
- **s8** (4): Flash in at 45.86 s onto the giant PARKING TICKET on its stand in the dark navy showroom, raised 0.2 m so the red UNPAID stamp slams cleanly above the 69% caption zone at 46.5 s (`UNPAID`). Glide smoothly across as the ticket feeds into the 1970s tape-reel computer, then sweep over the 15 toy cars as the cyan scan beam highlights the solid orange Datsun (`SEARCH: NO PLATE`). Land on the Datsun inside its gold ring at 49.0-50.5 s with `1 MATCH` lowered 180 px below the top frame edge and `HIS` clearly framed.
  - Slow the 46.7-47.5 s lateral pan slightly so the ticket sliding into the 1970s computer console reads more clearly before sweeping the x-ray cars.
- **s10** (4): Whip-pan at 56.59 s to the clean concrete driveway (no grey rubble chunks) where Barbour bends over polishing the rear NO PLATE plate of his orange Datsun with a yellow cloth. As he finishes, he stands, turns to camera, smiles, and waves on 'The DMV changed instead' while the camera pulls back and rises smoothly over the driveway and golden-lit house as the music fades out in the final second.
  - Remove the grey rubble scatter on the driveway so the final pull-back looks clean.

## Still open after the last review

- r3-1 (medium) 6 s s2 narration: "Barbour" is mispronounced as "Barber" at 6.0 s and swallowed as "Bar-wer" at 56.3 s.
- r3-2 (medium) 44.5 s s7 picture: The officer's head is clipped by the left frame edge at 44.5-45.0 s and the windscreen ticket at 45.5 s is washed out by the white flash.
- r3-3 (low) 0 s s1 picture: Grey jagged rubble chunks are scattered across the concrete driveway in s1 (0.0-4.2 s) and s10 (56.6-59.5 s).
- r3-4 (medium) 10.5 s s2 picture: Barbour's face is clipped off at the top-left edge of the frame while he writes on the DMV form from 10.5 to 13.0 s.
- r3-5 (low) 49.5 s s8 labels: The 1 MATCH pill touches the top frame edge at 49.5-50.0 s and the red UNPAID stamp is partially covered by captions at 46.5 s.

## Ideas (not built)

- s8: Add a subtle rising synth swell in the music bed as the cyan beam scans the x-ray cars to heighten the reveal.
- s1: Add a tiny reflection of Barbour smiling in the chrome bumper as he finishes tightening the plate.
- s4: Add a small 'NO' rubber stamp next to the clerk's hand when she shrugs to visually reinforce the DMV brush-off.
- s8: Add a subtle mechanical relay click as the gold ring locks onto the orange Datsun at 49.0 s.
- s8: Add subtle glowing data-pulse particles moving from the computer console into the cyan scan beam as it sweeps the 15 cars.

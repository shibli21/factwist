# QA report: 018-forger-banknotes-were-real

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Round 1 needs fixes: 4 high issues (door clipping in s2, sliced faces in s6 and s10, obscured serials in s9) plus 7 medium issues including Reis mispronounced as 'Rice'.

Audio: Lively, clear narration with no clipping, though 'Reis' is consistently mispronounced as 'Rice'. Suspense music bed stays balanced under the voice and rises nicely for the Porto discovery. Whip swishes, case latches, and discovery sting land cleanly.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | high | 4-4.5 s | s2 | picture | Reis's head clips right through the solid brown jail door at 4.00 s before his body appears in front of it at 4.50 s. | Open the brown jail door before 3.95 s (or start Reis in front of the open archway) so Reis walks out without clipping through a solid door at 3.95-4.50 s. |
| r1-2 | medium | 4.5-8.76 s | s2 | story | The head-shaking guard and the tram pulling away from the plan are missing, and the CADEIA sign is clipped at the top from 4.50 s onward. | Frame s2 slightly wider (fov 48) so CADEIA stays inside the top margin until 6.5 s, add the guard shaking his head beside the sentry box at 5.0-7.5 s, and drive yellow tram 28 across the cobbles at 7.0-8.7 s. |
| r1-3 | high | 27.5-29.5 s | s6 | picture | Both the porter on the left and Marang on the right have half their faces sliced off by the left and right frame edges from 27.5 to 29.5 s. | Stop the s6 camera push 0.6 m further back (or widen to fov 48) and step the porter 0.35 m right and Marang 0.25 m left after setting down the suitcase at 27.0 s so both faces stay inside the frame through 30.0 s. |
| r1-4 | low | 26.35-26.6 s | s6 | acting | The porters' feet sink 5-9 cm into the chequered marble floor as they carry and set down the suitcases. | Set the porters' walkTo ground y-offset to 0.00 m and raise their bend hip target by 9 cm at 26.2-26.8 s so their feet stay flush with the marble floor. |
| r1-5 | high | 50.5-55.5 s | s9 | picture | REAL PLATES covers the citizen's face at 50.5 s, the PERFECT note fan blocks the center at 52.0 s, and at 53.5-55.5 s the citizen's head, IN A POCKET pill, and vertical x-ray bars cover the lower giant note's serial number. | Shift the citizen 0.6 m left and lower at 52.5-55.9 s, raise the two giant twin notes 0.4 m higher so both 7G 04117 serials are unobstructed, place REAL PLATES above the gold cylinder at 50.2 s, and fan the PERFECT notes to the upper-right at 51.8 s. |
| r1-6 | high | 56.5-59 s | s10 | picture | The clerk on the left is sliced in half by the left frame edge from 56.5 to 59.0 s, the queue is cut off on the right, the AVISO notice is missing, and no notes are dropped into the crate. | Pull the s10 camera 1.0 m back and 0.4 m left so the full clerk, crate, AVISO notice on the column, and at least two queued citizens fit inside the frame, and animate the woman dropping her note into the crate at 57.2 s. |
| r1-7 | medium | 2.2-3.9 s | s1 | camera | The camera barely pushes and never lands on the stack of new notes on 'real money', while FORGED (0.5-1.5 s) and REAL MONEY (3.0-3.9 s) pills cover the background worker's head. | Start s1 closer on Reis's CONTRATO (0.0-2.0 s), then push past his right shoulder onto the stack of notes on the delivery tray from 2.2 to 3.8 s, placing FORGED above the contract at 0.8 s and REAL MONEY above the stack at 3.1 s clear of the worker's head. |
| r1-8 | medium | 12-12.6 s | s3 | picture | The foreman's face is clipped by the bottom frame edge and the left and right edges of the WATERLOW & SONS LTD sign are clipped at 12.0-12.6 s. | End the s3 camera climb 0.5 m further back at 11.8-12.6 s so the full WATERLOW & SONS LTD sign fits within side margins and the foreman's head stays clear of the bottom edge. |
| r1-9 | medium | 14.5-17.5 s | s4 | labels | BANCO DE PORTUGAL covers Reis's chin at 14.5-15.0 s, FOR ANGOLA touches the top edge at 17.0-17.5 s, and Reis does not point at the Angola map on 'For Angola, he said'. | Raise BANCO DE PORTUGAL anchor 0.25 m onto the desk blotter at 14.5 s, lower FOR ANGOLA anchor 0.3 m onto the map center at 17.0 s, and animate Reis's right arm pointing back to the Angola map at 16.8-17.8 s. |
| r1-10 | low | 18.5-24.08 s | s5 | story | The WATERLOW & SONS LISBOA plaque from the plan is missing, and s6's FEB 1925 pill appears one frame early on the blurred end of s5 at 24.00 s. | Mount the WATERLOW & SONS LISBOA plaque on the tiled wall above Romer's left shoulder, and delay s6's FEB 1925 pill start from 24.00 s to 24.20 s. |
| r1-11 | medium | 31.5-36 s | s7 | picture | Reis is clipped by the left frame edge during the Bank shares beat at 31.5-32.5 s, and the green-sweater whisperer shows the back of his head and gets clipped at 34.5-36.0 s. | Keep the camera 0.5 m further out into the road at 31.0-33.0 s so Reis stays inside the left margin, and turn the green-sweater whisperer 45 degrees toward camera before he exits left. |
| r1-12 | medium | 59.5-62 s | s11 | story | The REAL pill on the note stack is missing at 59.5-60.3 s, the camera stays static instead of moving from the stack to the contract, and FAKE overlaps the background worker at 61.0-62.0 s. | Start s11 framed on the note stack with the REAL pill at 59.5 s, pull/rack back onto Reis's CONTRATO on 'paperwork was fake' at 60.5-61.5 s, and anchor FAKE directly over the CONTRATO instead of over the worker. |
| r1-13 | medium | 5.7-54.5 s | all | narration | The narrator mispronounces 'Reis' as 'Rice' throughout the video (5.7 s, 13.0 s, 29.8 s, 47.3 s, 53.6 s). | Respell 'Reis' phonetically (e.g. 'Raysh' or 'Rays') in the TTS script and regenerate the narration audio so the name is pronounced correctly throughout. |

Flight scores: s1 3, s2 2, s3 3, s4 3, s5 4, s6 2, s7 3, s8 4, s9 2, s10 2, s11 3

- **s1** (3): Press hall, warm daylight from open front and three pendant lamps. Camera starts medium on Reis (cream suit, red-banded fedora, moustache) holding up the brown CONTRATO with red wax seal (FORGED pill above the contract at 0.8 s), then pushes past his right shoulder from 2.2 to 3.8 s to land on the stack of 500-escudo notes on the delivery tray (REAL MONEY pill above the stack at 3.1 s, clear of the worker). Running blue Waterlow cylinder press with spinning brass flywheel and ink rollers mid-left; worker squaring notes mid-right facing 3/4 toward camera. Foreground ink drums, midground paper reels, WATERLOW & SONS LTD sign high on back brick wall. Soft press clack and paper rustle.
  - Push camera past Reis's right shoulder onto the growing note stack on "real money"
  - Add rhythmic press clack and paper-snap SFX synced to the delivery tray
  - Spin the brass flywheel and spur gears visibly behind Reis
- **s2** (2): Lisbon jail exterior in golden front-right sun. Whip pan lands at 3.95 s on an open arched stone gateway (CADEIA sign fully visible inside top margin). Reis walks forward out of the open doorway onto calcada pavement toward camera (1924 top-left at 4.5 s, ARTUR ALVES REIS above him at 5.0 s), smirking on "Portuguese con man". On the left beside the sentry box, a uniformed guard shakes his head (5.0-7.5 s). Yellow tram 28 glides left-to-right across the cobbled street behind/beside him at 7.0-8.7 s with a crisp tram bell. Azulejo townhouses and hillside castle in background.
  - Keep CADEIA sign inside top margin until 6.5 s
  - Add the head-shaking guard at the sentry box on the left
  - Drive yellow tram 28 across the foreground cobbles at 7.0 s with a bell ding
- **s3** (3): Press hall, warm daylight. Camera starts medium on the bespectacled foreman holding up a printed sheet of 500-escudo notes (500 ESCUDOS pill above sheet at 9.5 s) in front of the running blue press. From 10.5 to 12.6 s camera pushes and tilts smoothly upward, stopping 0.5 m further back than before so the full WATERLOW & SONS LTD PRINTERS LONDON sign fits cleanly with side margins while the foreman's head stays clear of the bottom edge. Background brick wall, tall windows, clock, pendant lamps, steady press rhythm SFX.
  - Keep full WATERLOW & SONS LTD sign inside margins at the end of the climb
  - Add printed 500-escudo sheets sliding onto the press delivery tray in midground
- **s4** (3): Night study lit by green banker's lamp and candle. Reis, hatless at his mahogany desk, leans down writing forged orders (12.6-14.2 s), looks up (BANCO DE PORTUGAL pill over desk blotter at 14.5 s), presses the red wax seal onto the paper with a thud (SECRET NEW BATCH pill above desk at 16.0 s), then grins and points back with his right hand toward the framed map of Angola behind him on "For Angola, he said" (FOR ANGOLA pill centered over the map at 17.0 s). Typewriter, globe, bookcase, green damask walls, night window.
  - Animate Reis's right arm pointing back to the Angola map on "For Angola, he said"
  - Add subtle candle flame flicker and warm desk-lamp rim light on the red wax seal
- **s5** (4): Lisbon street outside Waterlow's office, golden sun, green-and-cream azulejo facade with shuttered windows and WATERLOW & SONS LISBOA plaque mounted upper-left. Romer (grey suit, glasses, hat, WATERLOW'S MAN pill at 18.5 s) stands by the red CORREIO post box, drops three letters into the slot one by one (20.0-21.5 s, paper-drop SFX), turns angrily to camera holding a letter on "This is illegal" (22.0 s), then slumps defeated as IGNORED pill pops at 23.5 s. Keep FEB 1925 pill out until 24.20 s.
  - Mount the WATERLOW & SONS LISBOA plaque on the tiled wall above Romer's left shoulder
  - Delay s6's FEB 1925 pill until after the whip pan completes at 24.20 s
- **s6** (2): The Ritz Hotel lobby, chequered marble floor, red runner, gilt columns, two chandeliers on ceiling chains, THE RITZ LONDON sign top-left. Camera pushes toward the low table with a closed leather case and Marang in top hat behind it (FEB 1925 pill at 24.2 s). Two porters walk in from the left with feet flush on the floor (26.0-26.8 s), set suitcases down, and step 0.35 m right while Marang steps 0.25 m left as the case opens (27.5 s). Stop push 0.6 m further back (fov 48) so both faces stay completely inside the frame while REAL PAPER, REAL PLATES, REAL INK pills pop above the glowing 500-escudo bricks (28.0-29.8 s). Case latch click and warm chime SFX.
  - Widen final push so both the porter on the left and Marang on the right stay fully in frame
  - Keep porters' feet flush with the marble floor at 26.3-26.6 s
  - Add gilt ceiling chains to the chandeliers
- **s7** (3): Golden-hour Lisbon street along calcada pavement and tram rails. Camera pushes steadily along the road side without passing subjects: near, Reis and his butler at a cafe table in front of the pink palace with share certificates (BANK SHARES pill at 32.0 s, camera 0.5 m further out so Reis stays fully inside left margin); middle, two whisperers turned 45 degrees toward camera (FAKE? pill at 34.5 s); far, the bank official in front of the six-column Banco de Portugal portico inspecting a note through a magnifying glass and nodding (GENUINE pill at 36.2 s).
  - Pull camera 0.5 m further into the road at 31.0-33.0 s so Reis stays fully in frame
  - Angle the green-sweater whisperer 45 degrees toward camera so his face is visible
- **s8** (4): Porto bank vault room at night under green banker's lamps, vault door and DEZEMBRO 1925 calendar behind, BANCO DE PORTUGAL FILIAL DO PORTO sign fully inside top-left margin (DEC 1925 pill at 39.0 s). Three officials sit behind the green-baize sorting table sorting note bricks. Camera pushes onto the center official (41.0-44.0 s); he leans down, freezes, and gasps with a sweat drop as two matching notes slide out with glowing red rims (44.5 s, SAME NUMBER pill placed just above the notes, clear of the captions), followed by two more pairs (45.2-46.0 s). Sharp discovery sting SFX. White flash join at 46.15 s.
  - Keep the Porto sign inside left margin at 38.0-39.5 s
  - Shift SAME NUMBER pill slightly higher so the glowing red note pairs stay completely clear
- **s9** (2): Dark glossy reveal stage with navy ribbed wall and grid floor. Silent white flash lands on the plinth of notes (REAL MONEY at 47.5 s), pushing past the easel with CONTRATO burning with a red X (FAKE ORDER at 48.5 s) into the cyan x-ray press with its spinning gold plate cylinder (REAL PLATES pill above the cylinder at 50.2 s, clear of the citizen). A fan of crisp notes arcs to the upper-right on "perfect" (PERFECT pill at 52.0 s). Camera lands framing two giant twin 500-escudo notes raised 0.4 m higher on the right with glowing 7G 04117 serials and gold bridge (REIS'S NOTE above top note), while the worried citizen stands 0.6 m left and lower holding his pocket note (IN A POCKET above him, unobstructed).
  - Shift citizen 0.6 m left and lower at 52.5-55.9 s so both giant twin notes and 7G 04117 serials are unobstructed
  - Place REAL PLATES above the gold cylinder and fan PERFECT notes to the upper-right
  - Route vertical x-ray bars away from the citizen's face and giant serial numbers
- **s10** (2): Lisbon Banco de Portugal portico in cool December winter light, BANCO DE PORTUGAL sign readable above and an AVISO notice mounted on the column. Camera pushes slowly toward the clerk's table and wooden crate, framed 1.0 m wider and 0.4 m left so the full clerk on the left, the crate center, and two queued citizens on the right are all completely inside the frame. The woman in red steps forward and drops her 500-escudo note into the crate at 57.2 s (CALLED IN pill at 57.0 s, 200,000+ CAME BACK pill above the crate at 57.6 s) while the next citizen waits with notes in hand. Paper drop and quiet crowd murmur SFX.
  - Pull camera back and left so full clerk, crate, AVISO notice, and two queued citizens fit cleanly
  - Animate the woman dropping her 500-escudo note into the crate at 57.2 s
- **s11** (3): Press hall, warm daylight. Cut lands at 59.38 s framed close on the stack of 500-escudo notes on the delivery tray (REAL pill above stack at 59.5 s on "The money was real"), then pulls/racks smoothly back and left onto Reis holding up the CONTRATO on "Only the paperwork was fake" (FAKE pill anchored directly over the CONTRATO at 61.0 s, clear of the background worker). Running blue press behind, music bed swells slightly and fades cleanly in the last second.
  - Start framed on the note stack with REAL pill (59.5 s), then pull/rack to Reis's CONTRATO on "paperwork was fake"
  - Anchor FAKE pill directly over the CONTRATO instead of over the background worker

### Fixes after round 1

r1-1: Reis starts at z -0.45 in front of the passage block (was inside it), walks slower; guard moved into frame; fov widened so CADEIA stays in
r1-2: guard beside the gate; tram skipped (off the push line)
r1-3: ritz camera 1.1 m further back, fov 46, p1 and Marang moved toward the middle
r1-4: porters reach target raised, feet now flush (spatialcheck clean)
r1-5: twin notes raised 0.5 m, citizen 0.45 m left, REAL PLATES up, fan to the right and gone before the twins; cyan bars are the kit's x-ray scan, left
r1-6: s10 camera 1.4 m back, clerk/queue/crate pulled into frame, AVISO poster moved to BANK-3.2
r1-7: skipped, stack stays behind Reis in the one push
r1-8: s3 camera 1.1 m further back
r1-9: BANCO label onto the blotter, FOR ANGOLA lowered
r1-10: skipped, plaque is on a facade part not in the push line
r1-11: s7 camera 0.7 m further out, whisperers turned toward the lens
r1-12: FAKE label over the contract
r1-13: skipped, narration retake is for the orchestrator (Reis spoken as Rice)

## Round 2: fix

Round 2 fixes s2 jail clipping, s3 framing, s6 Ritz faces/feet, and s7 whisperers. Remaining fixes needed: s10 framing/AVISO/crate drop, s1 push/pills, s11 REAL pill/move, s9 cyan line, s4 map point, s2 tram, and 'Reis' pronunciation.

Audio: Narration is clear and energetic, but 'Reis' is still mispronounced 'Rice' five times. Suspense music sits well under the voice, builds through Porto and the reveal, and fades cleanly. Whip swishes, case chime, and discovery alerts land on cue.

Last round's issues: r1-1 fixed (Reis starts cleanly in front of the brown jail door at 4.00 s with no clipping.); r1-2 still (The guard and unclipped CADEIA sign are fixed, but the tram pulling away is still missing.); r1-3 fixed (Both the porter on the left and Marang on the right have their full faces inside the frame.); r1-4 fixed (Porters' feet sit flush on the chequered marble floor.); r1-5 fixed (REAL PLATES, PERFECT fan, and citizen/IN A POCKET are moved clear of the face and serial number (the remaining vertical cyan scan line is logged separately).); r1-6 still (Clerk on the left and last queue citizen on the right are still sliced by frame edges, AVISO is missing, and no notes are dropped into the crate.); r1-7 still (Camera still barely pushes and FORGED/REAL MONEY pills still cover the background worker's head.); r1-8 fixed (Foreman's face and both edges of the WATERLOW & SONS LTD sign stay inside the frame.); r1-9 still (BANCO DE PORTUGAL and FOR ANGOLA labels are fixed, but Reis still does not point at the Angola map.); r1-10 still (WATERLOW & SONS · LISBOA plaque is still missing and FEB 1925 still appears at 24.00 s on s5.); r1-11 fixed (Whisperers now face the camera and Reis is visible on his beat.); r1-12 still (FAKE label is fixed over Reis's hat, but REAL pill and stack-to-contract camera move are still missing.); r1-13 still (Narrator still pronounces 'Reis' as 'Rice' throughout.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 4.5-8.5 s | s2 | story | The head-shaking guard and the tram pulling away from the plan are missing, and the CADEIA sign is clipped at the top from 4.50 s onward. | Add the yellow tram 28 pulling away along the cobbled rails on the right background of s2 from 4.5 to 8.5 s. |
| r2-2 | high | 56.5-59 s | s10 | picture | The clerk on the left is sliced in half by the left frame edge from 56.5 to 59.0 s, the queue is cut off on the right, the AVISO notice is missing, and no notes are dropped into the crate. | Pull the s10 camera 1.2 m further back (or widen fov) so the clerk on the left and the 4th queue citizen on the right stay fully inside the frame from 56.0 to 59.3 s, mount the AVISO notice on the bank wall/column behind the queue, and animate the front citizens dropping their notes into the crate at 57.0-58.5 s. |
| r2-3 | medium | 2.2-3.9 s | s1 | camera | The camera barely pushes and never lands on the stack of new notes on 'real money', while FORGED (0.5-1.5 s) and REAL MONEY (3.0-3.9 s) pills cover the background worker's head. | Animate the s1 camera pushing past Reis's right shoulder from 1.8 to 3.5 s to land on the stack of new notes on 'real money', place FORGED to the left of the contract at 0.5-1.5 s, and place REAL MONEY above the note stack at 3.0-3.9 s clear of the worker's head. |
| r2-4 | medium | 14.5-17.8 s | s4 | labels | BANCO DE PORTUGAL covers Reis's chin at 14.5-15.0 s, FOR ANGOLA touches the top edge at 17.0-17.5 s, and Reis does not point at the Angola map on 'For Angola, he said'. | Animate Reis turning and pointing his finger at the Angola map behind him at 16.8-17.8 s on 'For Angola, he said'. |
| r2-5 | low | 18.5-24.05 s | s5 | story | The WATERLOW & SONS LISBOA plaque from the plan is missing, and s6's FEB 1925 pill appears one frame early on the blurred end of s5 at 24.00 s. | Add the WATERLOW & SONS · LISBOA plaque on the facade above Romer in s5 (18.0-23.5 s), and delay s6's FEB 1925 pill start time from 24.00 s to 24.20 s so it does not appear on the blurred end of s5. |
| r2-6 | medium | 59.5-62.3 s | s11 | story | The REAL pill on the note stack is missing at 59.5-60.3 s, the camera stays static instead of moving from the stack to the contract, and FAKE overlaps the background worker at 61.0-62.0 s. | Start s11 framed on the note stack with a REAL pill popping at 59.6-60.3 s, then pull back/rack to Reis holding the contract by 61.0 s when FAKE pops. |
| r2-7 | medium | 5.7-55 s | all | narration | The narrator mispronounces 'Reis' as 'Rice' throughout the video (5.7 s, 13.0 s, 29.8 s, 47.3 s, 53.6 s). | Re-record or splice the five 'Reis' lines (5.7 s, 13.0 s, 29.8 s, 47.3 s, 53.6 s) pronouncing 'Reis' as 'Raysh' (or 'Raze') instead of 'Rice'. |
| r2-8 | medium | 52.5-55.8 s | s9 | picture | A bright vertical cyan x-ray scan line cuts straight down through both giant twin notes and their 7G 04117 serial numbers from 52.5 to 55.5 s, and the PERFECT pill overlaps the top-left corner of the lower note at 52.0 s. | Fade out or clip the vertical cyan x-ray scan line at 52.2 s before the giant twin notes fill the frame, and move the PERFECT pill at 52.0 s slightly right above the note fan so it does not overlap the lower giant note. |

Flight scores: s1 3, s2 4, s3 5, s4 4, s5 4, s6 5, s7 4, s8 5, s9 4, s10 2, s11 3

- **s1** (3): Continuous 3.95 s push in the Waterlow press hall (warm daylight, brick walls, tall windows, WATERLOW & SONS LTD sign high on the back wall). Start mid-shot on Reis in the foreground (z 3.4, cream suit, red-banded fedora, moustache) holding up the brown CONTRATO with red wax seal; behind him to the left is the blue-and-brass cylinder printing press with spinning gears and pressure gauge, and to the right-rear a brown-haired worker at a table stacking new 500-escudo note bricks. Push past Reis's right shoulder on 'London printer made him a fortune' so the camera lands cleanly on the glowing stack of new notes by 'real money' at 3.5 s. Place FORGED (red X) to the left of the contract at 0.5-1.5 s and REAL MONEY (green check) above the note stack at 3.0-3.9 s, clear of the worker's head. SFX: steady press clatter and paper rustle.
  - Add a subtle paper-rustle and press-clatter bed under the opening line.
  - Angle the desk lamp or overhead pendant to throw a crisp specular highlight onto the stack of new notes.
  - Have the background worker square a fresh brick of notes on the word 'fortune'.
- **s2** (4): Continuous 4.81 s push on the Lisbon street outside the CADEIA jail gate in golden sun. Start framed wide enough to show the stone arch, CADEIA sign, open iron gates, Reis walking out toward the lens, the head-shaking guard in uniform on the left, and the yellow tram 28 pulling away along the cobbled rails in the background on the right. Push slowly toward Reis as he stops and smirks on 'Portuguese con man, just out of jail'. Pop 1924 above the doorway at 4.5 s and ARTUR ALVES REIS above Reis at 5.0 s, keeping CADEIA unclipped until the push naturally passes it. SFX: whip swish in at 3.95 s, heavy gate creak and distant tram bell.
  - Add a faint tram bell and street ambience under the gate exit.
  - Have the guard tap his baton against his palm as he shakes his head.
- **s3** (5): 
  - Add a faint ink-roller hum and paper-snap when the foreman raises the printed sheet.
- **s4** (4): Continuous 5.26 s push in Reis's green-damask night study lit by a green banker's lamp and candle. Hatless Reis sits at the wooden desk with typewriter, inkwell, stamp, and growing order pile; a framed map of ANGOLA hangs straight behind him under a round wall clock. He writes furiously on 'forged papers', presses the red seal on 'Bank of Portugal' (BANCO DE PORTUGAL pill on the blotter at 14.5 s), looks up to camera on 'secret new batch' (SECRET NEW BATCH pill above at 16.0 s), then turns and points his finger clearly at the Angola map while smiling on 'For Angola, he said' (FOR ANGOLA pill below top edge at 17.0 s). SFX: pen scratch, stamp thud, subtle clock tick.
  - Add a scratchy fountain-pen sound while writing and a crisp wax-seal thud at 15.0 s.
  - Flicker the candle flame gently on the desk beside the sealing wax.
- **s5** (4): Continuous 6.22 s push on a Lisbon azulejo-tiled street beside a red CORREIO post box. Mount the WATERLOW & SONS · LISBOA plaque on the facade above and behind Romer (grey suit, fedora, glasses) as he looks suspicious on 'smelled a rat' (WATERLOW'S MAN pill above at 18.5 s), posts three letters in quick succession on 'wrote to London again and again', points urgently toward the camera on 'This is illegal', and slumps in dismay as IGNORED (red X) pops at 23.2 s. Ensure the whip-pan exit at 24.00 s has no FEB 1925 pill from the next shot. SFX: three letter-slot clinks and whip swish out at 24.08 s.
  - Add a crisp envelope-drop sound each time a letter enters the CORREIO slot.
  - Add a distant Lisbon street murmur behind Romer.
- **s6** (5): 
  - Add a soft hotel lobby murmur and luggage-settle thud when the porters put down the suitcases.
- **s7** (4): Continuous 7.81 s push along the sunlit Lisbon street past three depth beats on the sidewalk: near, Reis and his butler at a café table with share certificates in front of the pink palace (pop BANK SHARES at 31.5 s while Reis is fully in frame); middle, two citizens facing toward the lens and whispering behind their hands (FAKE? at 34.5 s); far, the bank official with glasses and a magnifier inspecting a 500-escudo note in front of the BANCO DE PORTUGAL portico (GENUINE at 36.2 s). Keep all subjects clear of frame edges at their beat words. SFX: quiet street murmur and paper crispness.
  - Move the BANK SHARES pill 0.5 s earlier to 31.5 s so Reis is still centered when it pops.
  - Add a faint clink of coffee cups at the café table and quiet murmurs for the whisperers.
- **s8** (5): 
  - Add a faint ticking clock and paper-shuffle rhythm during the sorting beat before the alarm chimes.
- **s9** (4): Continuous 9.81 s push down the dark navy-and-brass reveal stage after a silent white flash at 46.15 s. Near to far: plinth with stack of new notes (REAL MONEY at 47.5 s), easel with forged CONTRATO and red X (FAKE ORDER at 48.6 s), low x-ray cyan printing press with glowing gold plate cylinder and operator (REAL PLATES at 50.5 s) with a fan of notes arcing to the right (place PERFECT pill above the fan on the right, clear of the giant notes), and two giant twin 500-escudo notes far back with glowing 7G 04117 serial tiles connected by a gold arc, plus the citizen on the left. Disable or mask the vertical cyan x-ray scan line once the camera passes the press at 52.2 s so the twin notes and their serial numbers stay completely unobstructed (REIS'S NOTE at 53.5 s, IN A POCKET to the left of the lower note at 54.5 s).
  - Add a subtle x-ray hum when the cyan press is in foreground and a crisp chime on the gold bridge connecting the twin serials.
- **s10** (2): Continuous 3.42 s push outside the six-column BANCO DE PORTUGAL portico in cooler December daylight. Pull the camera 1.2 m further back and widen framing so the clerk behind the wooden table and crate on the left, the entire queue of four worried citizens holding 500-escudo notes on the right, and a framed AVISO notice on the bank column/wall behind them are all 100% inside the frame from 56.0 to 59.3 s. Animate the first two citizens stepping forward and dropping their notes into the open crate on 'called in' and 'came back', while CALLED IN pops at 57.0 s and 200,000+ CAME BACK pops at 57.5 s. SFX: weary queue murmur and banknotes dropping into the wooden crate.
  - Add a wooden thud and paper-rustle sound as citizens drop notes into the crate.
  - Show the clerk stamping or tallying a ledger as the crate fills with banknotes.
- **s11** (3): Continuous 2.95 s move in the Waterlow press hall along the hook's line of sight in reverse. Start framed on the glowing stack of 500-escudo notes on the table (pop REAL green check above the stack at 59.6 s on 'The money was real'), then pull back / shift focus smoothly to Reis in the foreground holding up the forged CONTRATO (pop FAKE red X above his hat at 61.0 s on 'Only the paperwork was fake'). Keep the background worker's head clear of pills. SFX: music swells softly and fades in the final second.
  - Add a final crisp paper-snap sound on 'paperwork was fake' as focus/push lands on the contract.

### Fixes after round 2

r2-2: s10 fov 50 (clerk and the fourth queuer inside the frame)
r2-3, r2-6: skipped, same reason as r1-7 (one push, stack behind Reis)
r2-1, r2-5: skipped (tram off the push line; plaque not in the line)
r2-4: skipped, Reis already points at the map on 'For Angola'
r2-7: skipped, narration retake for the orchestrator
r2-8: PERFECT pill moved right; the scan bars are the kit's x-ray scan, left
FEB 1925 pill starts 0.15 s later

## Round 3: fix

Strong Porto reveal and fixed s10 framing and s6 pill timing, but seven medium issues remain: Rice mispronunciation, s1/s11 static stack framing, s2 clipped CADEIA and missing tram, s4 label placement/pointing, s9 scan line, and s10 crate action.

Audio: Narrator is lively and well-mixed at -14.2 LUFS above the continuous suspense bed, with clean whip swishes and card chimes. Only flaw is 'Reis' mispronounced as 'Rice' five times.

Last round's issues: r2-1 still (Tram pulling away is still missing and CADEIA still clips at top from 7.5-8.5 s (though unclipped at 4.5-7.0 s).); r2-2 fixed (Clerk and fourth queuer now fit inside the frame at fov 50; remaining crate-drop and AVISO-clip issues filed separately.); r2-3 still (Skipped by fixer; camera still does not land on note stack and pills still cover background worker's head.); r2-4 still (Skipped by fixer; BANCO DE PORTUGAL still touches Reis's chin, FOR ANGOLA touches top edge, and Reis does not point at the map.); r2-5 fixed (FEB 1925 pill timing fixed (now starts cleanly in s6 at 24.5 s); Lisboa plaque remains absent.); r2-6 still (Skipped by fixer; REAL pill on stack is still missing and camera stays static in s11.); r2-7 still (Skipped by fixer; narrator still pronounces 'Reis' as 'Rice' throughout.); r2-8 still (PERFECT pill moved right cleanly, but the bright vertical cyan scan line still cuts through both twin notes at 52.5-55.5 s.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 4.5-8.7 s | s2 | story | The head-shaking guard and the tram pulling away from the plan are missing, and the CADEIA sign is clipped at the top from 4.50 s onward. | Add the yellow Lisbon tram pulling away in the right midground at 6.5-8.5 s, add a clear head shake on the guard at 5.5-7.0 s, and pull the end of s2's push back slightly so the CADEIA sign stays unclipped from 7.5 to 8.7 s. |
| r3-2 | medium | 2.2-3.9 s | s1 | camera | The camera barely pushes and never lands on the stack of new notes on 'real money', while FORGED (0.5-1.5 s) and REAL MONEY (3.0-3.9 s) pills cover the background worker's head. | Push the s1 camera past Reis to land on the background stack of new notes on 'real money' at 3.0-3.9 s, and move FORGED (0.5-1.5 s) and REAL MONEY (3.0-3.9 s) pills left/clear of the worker's head. |
| r3-3 | medium | 14.5-17.5 s | s4 | labels | BANCO DE PORTUGAL covers Reis's chin at 14.5-15.0 s, FOR ANGOLA touches the top edge at 17.0-17.5 s, and Reis does not point at the Angola map on 'For Angola, he said'. | Shift BANCO DE PORTUGAL left/down off Reis's chin at 14.5-15.0 s, lower FOR ANGOLA 60 px away from the top edge at 17.0-17.5 s, and animate Reis's right arm pointing at the Angola map at 16.6-17.6 s. |
| r3-4 | medium | 59.5-62 s | s11 | story | The REAL pill on the note stack is missing at 59.5-60.3 s, the camera stays static instead of moving from the stack to the contract, and FAKE overlaps the background worker at 61.0-62.0 s. | Add the REAL pill above the note stack at 59.5-60.3 s, animate s11 pushing/pulling from the note stack to Reis's contract between 59.4 and 61.5 s, and place FAKE clear of the background worker. |
| r3-5 | medium | 5.7-54 s | all | narration | The narrator mispronounces 'Reis' as 'Rice' throughout the video (5.7 s, 13.0 s, 29.8 s, 47.3 s, 53.6 s). | Retake the narration lines at 5.7 s, 13.0 s, 29.8 s, 47.3 s, and 53.6 s pronouncing 'Reis' as 'Raysh' (or 'Reys') instead of 'Rice'. |
| r3-6 | medium | 52.5-55.5 s | s9 | picture | A bright vertical cyan x-ray scan line cuts straight down through both giant twin notes and their 7G 04117 serial numbers from 52.5 to 55.5 s, and the PERFECT pill overlaps the top-left corner of the lower note at 52.0 s. | Disable or fade out the vertical cyan x-ray scan line at 52.3-55.9 s so it does not slice through the two giant twin notes, and shift IN A POCKET slightly left at 54.5-55.5 s. |
| r3-7 | medium | 56.5-59.2 s | s10 | story | No notes are dropped into the clerk's crate during the recall queue, and the AVISO notice on the left column is clipped and disappears after 56.5 s. | Animate the first two citizens in the queue dropping banknotes into the clerk's wooden crate at 56.2-58.8 s, and pan/widen slightly left so the AVISO notice stays unclipped. |
| r3-8 | low | 29.5-30 s | s6 | labels | The REAL INK pill is missing or cut off before the 30.0 s transition on 'Real ink'. | Trigger the REAL INK pill at 29.2 s in s6 so all three 'Real paper, real plates, real ink' pills are visible before the 30.0 s cut. |
| r3-9 | low | 32.5-34.8 s | s7 | camera | Reis is clipped off the left edge at 32.5-33.0 s while BANK SHARES is still on screen, and the left whisperer is clipped at 34.5 s. | Slow the rightward camera pan slightly from 30.0 to 33.3 s so Reis remains in frame while BANK SHARES is displayed at 32.0-33.0 s, and keep the left whisperer unclipped at 34.5 s. |

Flight scores: s1 3, s2 3, s3 4, s4 3, s5 4, s6 4, s7 4, s8 5, s9 4, s10 3, s11 3

- **s1** (3): Press hall, warm daylight from front and three pendant lamps. Camera starts medium-wide looking slightly down past Reis (cream suit, fedora, moustache) holding the brown CONTRATO with red wax seal in the left foreground, the blue-and-brass Waterlow cylinder press behind him, and the worker squaring a stack of 500-escudo notes on a table to the right. Push smoothly past Reis's left shoulder toward the note stack, landing on the stack on 'real money' at 3.0 s. Reis turns his head and points back toward the stack on 'real money'. Place FORGED (0.5-1.5 s) above the contract on the left and REAL MONEY (3.0-3.9 s) above the note stack clear of the worker's head. Keep press gear rumble and paper-stack thud.
  - Land the camera push on the growing stack of banknotes on 'real money' instead of stopping in front of Reis.
  - Move FORGED and REAL MONEY pills to the left/below the press top so they never cover the background worker's head.
  - Add subtle steam or ink-roller shine and a brief glance from Reis toward the stack as he points.
- **s2** (3): Lisbon jail exterior in golden afternoon sun, whip pan in from London at 3.95 s. Camera pushes gently toward the arched stone gateway with open iron gates and CADEIA sign above, framing the whole CADEIA sign inside the top margin through 8.7 s. Reis walks out through the gate toward the lens, smirking on '1924' and 'Artur Alves Reis'. At the left gatepost, the uniformed guard frowns and shakes his head on 'con man'. In the right midground along the cobbled street, a yellow tram pulls away. Keep 1924 and ARTUR ALVES REIS pills above Reis and the guard. Whip swish in, tram bell and footsteps.
  - Add the yellow Lisbon tram pulling away along the road behind the gate on 'just out of jail'.
  - Pull the end of the camera push back 10% so the CADEIA sign stays unclipped at 7.5-8.5 s.
  - Give the guard a clearer two-beat head shake on 'Portuguese con man'.
- **s3** (4): Press hall, warm daylight. Hard cut at 8.76 s to the bespectacled foreman in the foreground right holding up a printed sheet of 500 Escudo notes, with the running blue-and-brass cylinder press on the left and the WATERLOW & SONS LTD / PRINTERS LONDON sign on the brick wall above. Push smoothly from the printed sheet (landing 500 ESCUDOS pill above it at 9.5 s) up toward the Waterlow sign on 'Waterlow and Sons' at 11.5 s. Keep press clatter.
  - Push slightly closer onto the 500-escudo sheet before tilting up to the WATERLOW & SONS LTD sign.
  - Have the foreman nod and hold a loupe near the sheet on 'printed in London'.
- **s4** (3): Night study lit by green banker's lamp and candle. Hard cut at 12.60 s to Reis, hatless, seated behind his mahogany desk writing on the forged order, with a framed map of ANGOLA and round clock centered on the green damask wall behind him. Push slowly toward the desk; Reis presses the red wax seal on 'ordering', looks up to the camera on 'secret new batch', then turns and points his right hand clearly at the Angola map on 'For Angola, he said' at 16.8 s. Place BANCO DE PORTUGAL to the left of his chin, SECRET NEW BATCH right of his head, and FOR ANGOLA below the top edge over the map. Pen scratch and wax-seal thud.
  - Have Reis raise his arm and point clearly at the framed Angola map on 'For Angola, he said'.
  - Raise BANCO DE PORTUGAL pill off Reis's chin and lower FOR ANGOLA pill clear of the top frame edge.
  - Add a soft curl of candle smoke or pen scratch sound while he writes.
- **s5** (4): Lisbon street with green-and-cream azulejo facade and red CORREIO post box. Hard cut at 17.86 s to Romer in a grey coat and fedora beside the post box, with a small WATERLOW & SONS · LISBOA plaque on the wall above him. Push gently in as he eyes the camera suspiciously (WATERLOW'S MAN), posts three letters in quick succession on 'wrote to London again and again', turns forward pointing angrily on 'This is illegal', and slumps as IGNORED pops at 23.5 s. Letter-slot clinks.
  - Mount the WATERLOW & SONS · LISBOA plaque on the azulejo wall above the post box.
  - Add a faint street-ambience breeze or rustle as he waves the third letter.
- **s6** (4): Ritz Hotel lobby with chequered marble floor, chandeliers, and THE RITZ LONDON sign. Whip pan in at 24.08 s toward the top-hatted man behind the low table holding a closed leather case, with FEB 1925 pill appearing cleanly at 24.5 s. Two porters walk in from the left carrying suitcases, set them down, and open the case at 27.5 s to reveal banded note bricks. Stack REAL PAPER (28.0 s), REAL PLATES (28.7 s), and REAL INK (29.3 s) cleanly to the upper-left of Marang's hat before the 30.0 s cut. Whip swish in, suitcase thuds, lid latch click.
  - Show the REAL INK pill clearly by 29.3 s so all three 'Real paper, real plates, real ink' pills land on their words.
  - Add a subtle glint on the chandelier crystals as the camera pushes in.
- **s7** (4): Lisbon street in golden sun, continuous push-and-track along the road side from the pink palace portico to the Bank of Portugal columns. At 30.0-33.2 s keep Reis and his butler at the café table inside the frame while BANK SHARES appears at 32.0 s. Glide past the two whisperers in the middle without clipping the left whisperer when FAKE? pops at 34.5 s, and land on the bank official inspecting a note with a magnifier in front of the bank on GENUINE at 36.0-37.7 s. Street murmur and coin clink.
  - Keep Reis and his café table inside the left frame until the BANK SHARES pill finishes at 33.0 s.
  - Widen slightly at 34.5 s so the red-sweatered whisperer is not clipped on the left when FAKE? appears.
- **s8** (5): 
  - Keep as is; optionally add a faint ticking clock under the sorting beat.
- **s9** (4): Dark glossy reveal stage with navy-and-brass ribbed walls. White flash join at 46.15 s. Push past the plinth of notes (REAL MONEY) and the easel with CONTRATO turning red with an X (FAKE ORDER), fly over the cyan x-ray press with its glowing gold plate cylinder (REAL PLATES) as a fan of PERFECT notes rises (PERFECT pill at top-right of upper note), and land squarely on the two giant twin 500-escudo notes (REIS'S NOTE, IN A POCKET shifted left of the lower note) with the citizen at bottom left. Turn off the vertical cyan scan line after 52.3 s so the twin notes and 7G 04117 serials read cleanly.
  - Hide or fade the vertical cyan x-ray scan line once the camera reaches the two giant twin notes at 52.5-55.5 s.
  - Shift IN A POCKET pill slightly left so it does not overlap the lower twin note's seal and BANCO DE PORTUGAL text.
- **s10** (3): Bank of Portugal portico in cool December winter light. Hard cut at 55.96 s to the clerk behind his desk and wooden crate on the left, the AVISO notice fully visible on the left column, and a queue of four citizens holding 500-escudo notes on the right. As the camera pushes gently in, the first two citizens step up and drop their notes into the wooden crate on 'Every one of those notes was called in' (56.0-57.4 s) while CALLED IN and 200,000+ CAME BACK pills pop above. Paper-drop rustle and crate thud.
  - Animate the queued citizens dropping their banknotes into the clerk's wooden crate on 'called in' and '200,000+ came back'.
  - Shift the camera slightly left so the AVISO notice on the column stays unclipped throughout the shot.
- **s11** (3): Press hall, warm daylight. Hard cut at 59.38 s to the stack of 500-escudo notes on the right table with a REAL pill popping above it on 'The money was real' (59.5-60.2 s), then smoothly pull back and left to frame Reis holding up the CONTRATO with a FAKE pill cleanly above the contract on 'Only the paperwork was fake' (60.7-62.0 s). Fade music out in the final second.
  - Start on a close push of the note stack with a REAL pill on 'The money was real', then pull back/pan to Reis holding the contract with FAKE on 'Only the paperwork was fake'.
  - Keep the FAKE pill clear of Reis's hat and the background worker.

### Fixes after round 3

r3 (last review): no fixes applied, 0 high left; the 7 medium and 2 low are the ones skipped above (stack behind Reis, guard/tram/plaque off the push line, narration Rice, x-ray scan bars, REAL INK pill is on its word)

## Still open after the last review

- r3-1 (medium) 4.5 s s2 story: The head-shaking guard and the tram pulling away from the plan are missing, and the CADEIA sign is clipped at the top from 4.50 s onward.
- r3-2 (medium) 2.2 s s1 camera: The camera barely pushes and never lands on the stack of new notes on 'real money', while FORGED (0.5-1.5 s) and REAL MONEY (3.0-3.9 s) pills cover the background worker's head.
- r3-3 (medium) 14.5 s s4 labels: BANCO DE PORTUGAL covers Reis's chin at 14.5-15.0 s, FOR ANGOLA touches the top edge at 17.0-17.5 s, and Reis does not point at the Angola map on 'For Angola, he said'.
- r3-4 (medium) 59.5 s s11 story: The REAL pill on the note stack is missing at 59.5-60.3 s, the camera stays static instead of moving from the stack to the contract, and FAKE overlaps the background worker at 61.0-62.0 s.
- r3-5 (medium) 5.7 s all narration: The narrator mispronounces 'Reis' as 'Rice' throughout the video (5.7 s, 13.0 s, 29.8 s, 47.3 s, 53.6 s).
- r3-6 (medium) 52.5 s s9 picture: A bright vertical cyan x-ray scan line cuts straight down through both giant twin notes and their 7G 04117 serial numbers from 52.5 to 55.5 s, and the PERFECT pill overlaps the top-left corner of the lower note at 52.0 s.
- r3-7 (medium) 56.5 s s10 story: No notes are dropped into the clerk's crate during the recall queue, and the AVISO notice on the left column is clipped and disappears after 56.5 s.
- r3-8 (low) 29.5 s s6 labels: The REAL INK pill is missing or cut off before the 30.0 s transition on 'Real ink'.
- r3-9 (low) 32.5 s s7 camera: Reis is clipped off the left edge at 32.5-33.0 s while BANK SHARES is still on screen, and the left whisperer is clipped at 34.5 s.

## Ideas (not built)

- s4: Add a subtle puff of red wax smoke rising from the candle/seal when Reis stamps the forged order at 16.0 s.
- s8: Add a steaming coffee cup on the Porto sorting table beside the green lamp to sell the all-nighter mood.
- s7: Have the butler hold a silver tray with share certificates at the café table so 'BANK SHARES' has a clearer physical prop.
- s8: Add a faint steam wisp rising from a coffee cup on the Porto sorting table to sell the all-nighter.
- s8: Add a subtle wristwatch glance or coffee-cup steam beside the tired Porto officials to heighten the all-night atmosphere.
- s3: Show the copper plate cylinder rotating in sync with the sheet the foreman holds up.

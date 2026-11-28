# QA report: 021-dissolved-nobel-medals

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong story, clear narration, and great reveal/ending, but needs fixes for four white flashes (only one allowed), clipped pill labels (including SHAPE: GONE over captions), blank institute sign, clipped faces in s3/s7/s10, and worker's back-of-head in s9.

Audio: Fast, lively narration is clear and matches the script. Suspense music sits well under the voice and rises at the reveal. Whip swishes, acid fizz, and the press strike land cleanly; add a brighter splash at 2.5 s and medal glint chime at 56.3 s.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | high | 37.58-54.3 s | all | join | Four white flashes are used (37.58 s, 42.46 s, 50.60 s, 54.15 s), violating the rule of at most one white flash and causing full white-outs at 50.5 s and 54.0 s. | Keep only the single white flash at 37.58 s (the 1940-to-1943 time jump); replace the white flashes at 42.46 s (into s8), 50.60 s (into s9), and 54.15 s (into s10) with clean hard cuts or a crash-zoom push into s8. |
| r1-2 | high | 49-50.2 s | s8 | captions | The SHAPE: GONE pill label is clipped on the right edge at 49.0 s and sits directly over the word captions ('gold is', 'still there.') at 49.5-50.0 s. | Reposition the SHAPE: GONE pill anchor upward/rightward so it sits at or above 55% frame height and at least 120 px from the right edge between 48.8 and 50.2 s, clear of the word captions at 69%. |
| r1-3 | medium | 4.5-10 s | s2 | labels | The main institute signboard above the front door in s2 is completely blank instead of reading INSTITUT FOR TEORETISK FYSIK. | Render 'INSTITUT FOR TEORETISK FYSIK' in crisp light lettering onto the dark signboard above the front door of the institute building in s2. |
| r1-4 | medium | 5-8.7 s | s2 | labels | Pill labels clip the frame edges in s2: APRIL 1940 is cut off at top-left at 5.0 s, JAMES FRANCK clips the right edge at 8.0 s, and MAX VON LAUE clips the bottom-right at 8.5 s while the window pillar blocks the view. | Move APRIL 1940 inward from the top-left edge at 5.0 s, and hold the window framing longer until 9.0 s with MAX VON LAUE and JAMES FRANCK centered inside the window safe area so neither pill clips the frame edges. |
| r1-5 | medium | 10.5-12.7 s | s3 | labels | The planned SERIOUS OFFENCE pill label is missing when Bohr lifts Laue's medal out of its case at 10.5-12.7 s. | Add the SERIOUS OFFENCE pill centered above the open medal case at 10.8-12.5 s when Bohr lifts Laue's medal. |
| r1-6 | medium | 17-18.3 s | s3 | picture | Both Bohr's face (left edge) and Hevesy's face (right edge) are clipped by the frame during the two-shot at 17.0-18.0 s. | Widen the camera fov or move Bohr and Hevesy 30 cm closer together during the two-shot at 17.0-18.3 s so both faces sit fully inside the left and right margins. |
| r1-7 | medium | 20-27.2 s | s4 | labels | AQUA REGIA is clipped on the left edge at 20.0 s, and STILL SOLID is clipped on the right edge at 25.5-26.0 s. | Shift the AQUA REGIA pill anchor 150 px right at 20.0 s and the STILL SOLID pill anchor 150 px left at 25.5-27.0 s so both stay fully inside the frame. |
| r1-8 | medium | 21.5-22.7 s | s4 | picture | The sink's brass swan-neck tap directly blocks the colleague's face at 21.5-22.5 s. | Move or lower the sink's swan-neck tap by 25 cm left/down so it does not cross in front of the colleague's face between 21.5 and 22.5 s. |
| r1-9 | medium | 34.5-35.7 s | s6 | labels | The ONLY LIQUID pill label is clipped on the right edge from 34.5 to 35.5 s. | Shift the ONLY LIQUID pill anchor 140 px left between 34.0 and 35.6 s so the entire pill stays inside the right margin. |
| r1-10 | medium | 38-39.2 s | s7 | story | The planned DECEMBER 1943 calendar is not visible to anchor the 1943 time jump, and the second soldier is clipped in half at the right edge at 38.5 s. | Place a readable 'DECEMBER 1943' wall calendar behind the desk (or pop a '1943' pill at 38.0 s) and adjust framing at 38.5 s so both soldiers sit inside the frame margins. |
| r1-11 | medium | 44-47.5 s | s8 | labels | AQUA REGIA clips the right edge at 44.0 s, and GOLD ATOMS clips the right edge at 46.5-47.0 s. | Shift AQUA REGIA 140 px left at 44.0 s and keep GOLD ATOMS anchored near the upper center of the flask from 45.0 to 47.2 s so neither clips the right edge. |
| r1-12 | medium | 52.5-53.7 s | s9 | acting | The workshop worker shows only the back of his head from 52.5 to 53.5 s and never turns toward the camera. | Rotate the workshop worker 45-60 degrees toward the camera while swinging the press bar from 52.5 to 53.5 s, and turn him to face the camera smiling after the strike at 53.7 s. |
| r1-13 | low | 54.5-55.8 s | s10 | labels | JAMES FRANCK clips the right edge at 54.5 s, and 1952 is crowded against the top-left corner at 55.5 s. | Shift JAMES FRANCK 120 px left at 54.5 s and move 1952 down by 80 px at 55.5 s so both pills sit cleanly inside the safe margins. |
| r1-14 | low | 55.5-55.7 s | s10 | picture | The presenter's face is sliced in half at the left edge of the frame at 55.5 s during the push-in on Franck. | Push slightly closer or shift camera right by 55.4 s so the presenter's half-face is cleanly out of the left frame edge. |

Flight scores: s1 5, s2 3, s3 3, s4 3, s5 4, s6 4, s7 3, s8 3, s9 3, s10 4

- **s1** (5): 
  - Add a crisp double liquid-plop SFX as the two medals hit the acid at 2.49 s and 2.99 s.
  - Adjust Hevesy's elbow angle slightly outward so his stick arms do not cross his mouth at 1.0-1.5 s.
- **s2** (3): Start wide at 4.08 s facing the pale yellow Niels Bohr Institute facade with 'INSTITUT FOR TEORETISK FYSIK' clearly painted on the dark signboard above the door and 'BLEGDAMSVEJ' on the left street sign; pop 'APRIL 1940' centered above the roofline at 4.8 s. Push straight in toward the ground-floor window from 5.5 to 7.8 s, framing both open medal cases side by side on the desk with the green banker's lamp left; pop 'MAX VON LAUE' and 'JAMES FRANCK' cleanly inside the upper window frame at 7.4 and 8.0 s without touching the edges. Pull smoothly back out from 8.4 to 10.24 s without sliding behind the window pillar, landing 'BOHR'S INSTITUTE' centered above the door. Keep golden morning sun and street cobbles, bicycles, and iron railing in foreground.
  - Paint 'INSTITUT FOR TEORETISK FYSIK' in crisp serif lettering onto the dark signboard above the front door.
  - Add a small Danish flag or bicycle bell ring in the street ambience at 4.5 s.
  - Keep the camera centered on the window until 9.0 s before pulling back so both medal cases stay unobstructed.
- **s3** (3): Cut at 10.24 s to Bohr's office, medium shot on Bohr behind his desk lifting Laue's medal from its leather case; pop 'SERIOUS OFFENCE' centered above the case at 10.8 s. Push in smoothly on the medal as Bohr turns it at 12.89 s so 'M. VON LAUE' fills the lower-middle frame with Bohr's worried eyes visible above it (13.0-14.5 s). Pull back and angle slightly right from 14.8 to 16.0 s keeping Bohr in frame as Hevesy steps in on the right holding a garden trowel, pill 'GEORGE DE HEVESY' centered over his head. Hevesy gestures toward the garden window behind him on 'wanted to bury' while Bohr shakes his head on 'Bohr worried', both faces fully inside the left and right margins with 'COULD BE DUG UP' centered at the top (17.0-18.5 s).
  - Pop the 'SERIOUS OFFENCE' pill at 10.8 s above the open medal case.
  - Widen the two-shot fov or step Bohr and Hevesy 30 cm closer together so neither face is clipped at 17.0-18.0 s.
  - Have Hevesy gesture toward the garden flowerbed visible through the window rather than over the wastebasket.
- **s4** (3): Whip in at 18.69 s to Hevesy behind the lab bench pouring HNO3 into the conical flask (19.05-20.65 s); pop 'AQUA REGIA' inside the upper-left safe zone at 19.8 s. Push diagonally right along the bench toward the colleague with hands on hips, keeping the sink's swan-neck tap low/left of his face (21.0-24.2 s) as he scoffs on 'Gold in acid?' and laughs on 'all day'. Pull diagonally back toward the flask on 'And for a while' without losing both subjects across an empty wall, landing tight on the flask with the medals still intact and 'STILL SOLID' centered above the flask neck at 25.5-27.4 s.
  - Raise or shift the sink's swan-neck tap 25 cm left so it never crosses the colleague's face at 21.5-22.5 s.
  - Move the AQUA REGIA and STILL SOLID pills inward by 150 px so they stay inside the safe margin.
- **s5** (4): Whip in at 27.44 s to inside the ground-floor medal room looking through the open sash window. Keep the two open medal cases and green desk lamp base visible in the lower 25% of the foreground while a column of grey-uniformed soldiers marches left-to-right across the cobbled street outside (27.5-29.5 s), with faint rhythmic boot steps under the narration.
  - Raise the two open medal cases 8 cm on the windowsill so the gold medals remain clearly recognizable in the lower foreground while troops march outside.
- **s6** (4): Whip in at 29.53 s tight on the conical flask on the bench as the acid turns deep orange and both medals thin and dissolve (29.86-32.55 s) with subtle acid-fizz SFX. Pull slightly back as the colleague leans in from the right on 'leaned' (32.62 s), keeping his entire head inside the right margin; pop 'ONLY LIQUID' centered above the flask at 34.0 s. Follow Hevesy as he lifts the flask and places it on the midground reagent shelf (35.46-36.62 s), keeping his face unobstructed by shelf bottles as he nods.
  - Shift the ONLY LIQUID pill 140 px left so it never clips the right frame edge at 34.5-35.5 s.
  - Keep the colleague's full head inside the right margin as he leans in at 32.5 s, and place the flask in front of the reagent bottles on the shelf at 36.5 s so bottles do not block Hevesy's face.
- **s7** (3): Flash in (the video's single white flash) at 37.58 s to the lab in cool winter light with a 'DECEMBER 1943' wall calendar visible behind the desk. Frame two soldiers searching the desk drawers and papers (37.8-39.4 s) with both fully inside the frame margins. Push diagonally left past the blackboard equations toward the reagent shelf (39.5-42.46 s), keeping the shelf entering frame early so there is no empty wall gap, and land on the orange-filled flask among the labelled bottles with 'IN SOLUTION' centered above the shelf at 41.0 s.
  - Place a visible wall calendar reading 'DECEMBER 1943' behind the desk and/or pop a '1943' pill at 38.0 s to anchor the time jump.
  - Frame both soldiers fully inside the shot at 38.0-39.0 s so neither is sliced by the right edge.
- **s8** (3): Push/cut in at 42.46 s (no white flash) to the giant x-ray flask of orange acid on a dark showroom plinth with glowing cyan rings and a 3D lattice slab of gold atoms on the floor; pop 'AQUA REGIA' inside the upper-right safe zone at 43.8 s. Push down and round the slab as green chloride ions pull top-layer gold atoms upward into the liquid, popping 'GOLD ATOMS' inside the upper-center frame at 45.0-47.0 s and 'IN THE LIQUID' at 48.0 s. Pull back out as the slab vanishes on 'gone' (48.5 s), placing 'SHAPE: GONE' in the middle-right area above the caption zone (above 58% frame height) and 'GOLD: STILL THERE' centered above the flask neck at 49.8 s as every suspended atom glows.
  - Move SHAPE: GONE above the flask or beside GOLD: STILL THERE at y <= 55% so it never overlaps the word captions at 69% down.
  - Keep AQUA REGIA and GOLD ATOMS pills within x=150..930 px so they do not clip the right edge.
- **s9** (3): Cut at 50.60 s (no white flash) to the warm brick workshop bench with the cleared flask, dish of gold powder, and gold ingot; pop 'GOLD RECOVERED' centered above the dish at 51.3 s. Push smoothly across to the red screw press with 'NOBEL FOUNDATION' centered at the top (52.3 s). Stage the worker in overalls and cap at a three-quarter front angle on the right so his face is visible as he swings the weighted bar; the ram strikes the blank on 'struck' (53.63 s) with bright sparks and a metallic clang, and he turns toward the camera smiling.
  - Turn the workshop worker 45-60 degrees toward the camera as he swings the press bar, then have him turn to face us smiling after the strike.
  - Replace the white flash joins at 50.60 s and 54.15 s with crisp cuts.
- **s10** (4): Cut at 54.15 s (no white flash) to the ceremony stage with red curtains. The presenter on the left hands Franck an open medal case; pop 'JAMES FRANCK' centered over Franck's head (inside safe margins) at 54.5 s and '1952' below the top-left margin at 55.5 s. Push smoothly in to a medium close-up of Franck only (keeping the presenter cleanly out of frame by 55.4 s) as he lifts the gleaming medal toward the camera, laughing, with 'SAME GOLD' centered above his head and a bright glint chime on 'same gold' (56.3 s).
  - Shift JAMES FRANCK left by 120 px at 54.5 s and lower 1952 slightly below the top-left corner at 55.5 s so neither pill clips.
  - Add a subtle warm glint chime SFX when the medal gleams on 'same gold' at 56.3 s.

### Fixes after round 1

The video was last rendered on 2026-11-26, before the kit kept pills on screen and off the caption band (added 2026-11-27); this round re-renders it on the current engine.
- r1-1: one white flash left (s7, the jump to 1943); s8 now arrives as a push into the giant flask, s9 and s10 as hard cuts.
- r1-2, r1-4, r1-7, r1-9, r1-11, r1-13: label clipping and SHAPE: GONE over the captions: the kit now slides every pill inside a 4% margin and off the caption band; fixed by the re-render.
- r1-3: the sign INSTITUT FOR TEORETISK FYSIK is in street.js (signTex above the door); no change, check it shows after the re-render.
- r1-5: SERIOUS OFFENCE now appears on "Nazi" (11.24 s) as Bohr holds the medal, not on "offence".
- r1-6: s3 two-shot widened from fov 34 to 44 from "Bohr" to the cut.
- r1-8: the sink's swan-neck tap lowered 16 cm so it stays below the colleague's face.
- r1-10: s7 opens wider (fov 40) and centred between the two soldiers; a DECEMBER 1943 pill near the wall calendar from 37.73 s.
- r1-12: the workshop worker turned to yaw -0.45 so his face shows as he swings the bar; he already turns to the camera smiling after the strike.
- r1-14: s10's 1952 beat moved 0.17 m right so the presenter is out of frame.
- s1 enhancement: medal splashes 4 dB louder. Hevesy's elbow: skipped (no fault seen in the plan, risky blind).
- s2 enhancement: bicycle bell skipped (no suitable library sound picked); camera staying centred on the window: covered by the label clamp.
- s6 enhancement: wider (fov 39) as the colleague leans in, so his head stays in frame.
- s10 enhancement: a glint chime on "same gold".
- s2 to s9 scene prompts: not rebuilt in full; their concrete parts are the fixes above. The camera still glides (flightcheck SLIDE/PAN on s2, s3, s4, s6, s7, s9): the video predates the push camera.

## Round 2: fix

Round 2 fixes the white-flash joins and most pill-label clipping, but the blank institute signboard (s2) and backwards-facing workshop worker (s9) remain, alongside camera-slide and framing issues in s2, s3, s4, and s7.

Audio: Lively, clear narration matches the script with good pacing; suspense music bed stays audible under the voice and rises cleanly at the reveal; splashes, pour, marching, and press strike land on beat.

Last round's issues: r1-1 fixed (Only one white flash remains (at 37.58 s for 1943); s8 uses a push and s9/s10 use hard cuts.); r1-2 fixed (SHAPE: GONE now sits inside the frame and above the word captions band at 49.0-50.0 s.); r1-3 still (The dark blue signboard above the front door in s2 is still completely blank.); r1-4 fixed (APRIL 1940, MAX VON LAUE, and JAMES FRANCK no longer clip the frame edges.); r1-5 fixed (SERIOUS OFFENCE pill now appears at 11.24 s as Bohr holds the medal.); r1-6 fixed (Both Bohr and Hevesy are inside the frame during the settled two-shot at 17.5-18.0 s.); r1-7 fixed (AQUA REGIA and STILL SOLID are now inside the frame without edge clipping.); r1-8 fixed (The brass swan-neck tap is lowered below the colleague's chin and no longer blocks his face.); r1-9 fixed (ONLY LIQUID is now inside the frame without clipping the right edge.); r1-10 fixed (DECEMBER 1943 pill is now visible and the second soldier is no longer clipped at 38.5 s (though both soldiers are edge-clipped at 38.0 s).); r1-11 fixed (AQUA REGIA and GOLD ATOMS now sit inside the frame without clipping the right edge.); r1-12 still (The workshop worker still has his back turned from 52.5 to 53.5 s and never turns to the camera.); r1-13 fixed (JAMES FRANCK and 1952 are cleanly inside the frame with margin.); r1-14 fixed (At 55.5 s the presenter is out of frame as fixed (only briefly clipped at 55.0 s).)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 4.5-10 s | s2 | labels | The main institute signboard above the front door in s2 is completely blank instead of reading INSTITUT FOR TEORETISK FYSIK. | In places/street.js, ensure the signTex mesh above the front door renders 'INSTITUT FOR TEORETISK FYSIK' in high-contrast white lettering facing the camera, not covered or occluded by the dark blue trim box. |
| r2-2 | medium | 8.5-9.2 s | s2 | camera | The camera slides past the ground-floor window at 8.5 s so the wall pillar blocks the medal cases while both MAX VON LAUE and JAMES FRANCK pills sit stacked over the empty wall. | Adjust s2's camera path from 7.5 to 9.2 s in places/street.js so it stays centred on the ground-floor window opening without sliding past the right pillar at 8.5 s, and hide 'MAX VON LAUE' and 'JAMES FRANCK' by 8.6 s before pulling back to the door. |
| r2-3 | medium | 16.5-17.2 s | s3 | acting | At 15.5 s the camera slides across empty desk, at 16.5 s Hevesy turns away showing the back of his head, and at 17.0 s Bohr's face is clipped at the left edge. | In places/office.js, tighten the transition from the medal macro (14.8 s) to Hevesy (15.8 s) so it doesn't cross empty desk, keep Hevesy angled three-quarters toward the camera when pointing at the garden at 16.5 s, and widen the two-shot to fov 46 by 16.9 s so Bohr's face is unclipped at 17.0 s. |
| r2-4 | medium | 22-24.8 s | s4 | acting | The colleague shows only the back of his head from 21.5 to 22.5 s, and the return move at 24.5 s slides across empty background wall. | In places/lab.js (s4), rotate the colleague three-quarters toward the camera from 21.0 to 23.0 s so his face is visible instead of the back of his head, and angle the return move at 24.3-25.0 s along the bench glassware rather than empty wall. |
| r2-5 | low | 36.5-37.2 s | s6 | picture | At 36.5 s, Hevesy's raised flask passes directly in front of his face with motion-blur ghosting before landing behind the reagent shelf. | In places/lab.js (s6), keep the flask lower (chest height) as Hevesy carries it to the shelf between 35.8 and 36.8 s so it does not pass across his face. |
| r2-6 | medium | 38-40.5 s | s7 | picture | At 38.0 s both soldiers are clipped in half at the left and right edges of the frame, and from 39.5 to 40.5 s the camera slides across empty wall before reaching the shelf. | In places/lab.js (s7), pull the initial camera position back or widen fov to 44 at 37.8-38.5 s so both soldiers sit cleanly inside the frame without being sliced by the left and right edges, and keep bench props in frame during the 39.5-40.5 s move to the shelf. |
| r2-7 | medium | 52.5-53.8 s | s9 | acting | The workshop worker shows only the back of his head from 52.5 to 53.5 s and never turns toward the camera. | In places/mint.js (s9), rotate the workshop worker further toward the camera (yaw around -1.1 to -0.8) from 52.2 to 53.8 s and have him turn his head to smile at the camera right as the press strikes at 53.6 s. |
| r2-8 | low | 55-55.2 s | s10 | picture | The presenter's face is briefly sliced in half at the left edge of the frame at 55.0 s during the push-in on Franck. | In places/ceremony.js (s10), start the push-in toward Franck 0.2 s earlier or shift the target slightly right at 54.8-55.2 s so the presenter's face clears the left edge cleanly instead of being bisected. |

Flight scores: s1 5, s2 3, s3 3, s4 3, s5 4, s6 4, s7 3, s8 5, s9 3, s10 4

- **s1** (5): 
  - Add subtle rising acid bubbles around the submerged medals after 3.2 s as they settle.
- **s2** (3): Start on a wide front view of the pale-yellow institute at 4.08 s with 'BLEGDAMSVEJ' on the street sign left and 'INSTITUT FOR TEORETISK FYSIK' rendered in crisp white lettering on the dark navy signboard above the front door; pop 'APRIL 1940' top-left at 4.8 s. Push straight in toward the ground-floor window from 5.5 to 7.8 s, keeping both open medal cases centred in the window opening with no pillar blocking them; pop 'MAX VON LAUE' over the left case at 7.4 s and 'JAMES FRANCK' over the right case at 8.0 s. Push smoothly back out to centre the front door and readable signboard from 8.8 to 10.24 s, popping 'BOHR'S INSTITUTE' above the sign at 9.4 s. Keep golden morning sun and light traffic/footstep ambience under the whip swish in.
  - Add a bicycle leaning against the street railing and subtle morning shadow movement across the cobbles.
  - Keep the window glass reflection soft so both open medal cases stay crisp and high-contrast.
- **s3** (3): Hard cut at 10.24 s to Bohr behind his desk lifting Laue's medal from its red case; pop 'SERIOUS OFFENCE' top-right at 11.24 s. Push straight in to a tight macro of the medal showing 'M. VON LAUE' engraved clearly from 12.8 to 14.8 s. Pull back and slightly right from 14.8 to 16.5 s without crossing empty wall, keeping Hevesy (holding the garden trowel) turned three-quarters toward the camera as he gestures toward the window on 'wanted to bury' ('GEORGE DE HEVESY' pill at 15.8 s). Widen to fov 46 by 16.8 s so both Bohr on the left and Hevesy on the right sit comfortably inside the frame with unclipped faces as Bohr shakes his head and 'COULD BE DUG UP' pops at 17.8 s. Warm office light, faint medal clink and trowel tap SFX.
  - Add a gently swaying desk lamp shadow and subtle dust motes in the warm office sunlight.
  - Have Bohr glance nervously toward the window as he shakes his head at 17.5 s.
- **s4** (3): Whip pan into the lab at 18.69 s as Hevesy pours HNO3 into the flask ('AQUA REGIA' pill at 20.0 s), with the blackboard equations visible behind him. Push and track along the bench to the colleague at the sink from 20.8 to 22.5 s, rotating the colleague to face three-quarters toward the camera so his expression is visible the whole way (no back-of-head) before he shrugs on 'Gold in acid?' and laughs on 'all day' (23.0-24.2 s). Push back to Hevesy and the flask from 24.3 to 25.3 s along a tight diagonal that keeps bench glassware in frame rather than empty wall, landing with 'STILL SOLID' clearly above the flask from 25.5 to 27.3 s. Warm lab lighting, liquid pour and subtle glass clink SFX.
  - Add faint rising vapour from the flask as nitric acid hits the HCl at 19.5 s.
  - Keep the colleague's eyebrows raised skeptically before he laughs on 'all day'.
- **s5** (4): Whip pan into the ground-floor medal room at 27.44 s, framing the green desk lamp on the left and the two open medal cases clearly in the lower-third foreground while keeping the window centred on the column of grey-uniformed soldiers marching left-to-right across the cobbles outside until 29.53 s. Keep the camera nearly still with a gentle forward drift so the marching column carries the motion; layer crisp rhythmic boot-march SFX under the narration.
  - Raise the two open medal cases slightly on the foreground desk so their silhouettes frame the bottom third of the window clearly.
  - Add faint rhythmic boot-march dust puffs on the cobbles outside.
- **s6** (4): Whip pan in at 29.53 s to a tight shot of the conical flask as the acid turns orange and both medals dissolve by 32.5 s. Pull back slightly as the colleague leans in from the right on 'leaned closer' (32.6-34.5 s), popping 'ONLY LIQUID' above the flask at 34.0 s. From 35.3 to 37.5 s, track smoothly left with Hevesy as he carries the flask at chest height (kept below his chin/face) and places it onto an unobstructed middle bay of the reagent shelf, nodding calmly on 'work was done'. Warm lab lighting, gentle acid fizz SFX.
  - Keep the reagent shelf top bar slightly higher so the flask sits cleanly in an open bay without overlapping Hevesy's face during the carry.
  - Add stronger orange fizzing bubbles on the liquid surface as the medals vanish at 32.0 s.
- **s7** (3): Single white flash at 37.58 s into cool winter light ('LAB43'); open wide enough at 37.8 s so both soldiers searching the desk and papers on the right sit cleanly inside the frame with neither clipped at the left or right edge, with 'DECEMBER 1943' pill top-left at 37.8 s and a wall calendar visible behind them. From 39.2 to 41.2 s, push diagonally along the bench past foreground flasks (avoiding empty wall) to land squarely on the orange flask sitting on the reagent shelf, popping 'IN SOLUTION' at 41.0 s before pushing into the flask for the s8 transition. Cool winter daylight, paper rummage SFX.
  - Place a visible wall calendar reading 'DEC 1943' on the tiled wall behind the desk to reinforce the pill.
  - Add subtle winter breath or cold blue window rim light on the searching soldiers.
- **s8** (5): 
  - Add subtle caustic light ripples on the plinth base beneath the giant flask.
- **s9** (3): Hard cut at 50.60 s to the warm brick workshop bench showing the cleared flask, dish of gold powder, and gold ingot ('GOLD RECOVERED' pill at 51.3 s). Push right to the red screw press from 51.8 to 53.8 s ('NOBEL FOUNDATION' pill at 52.5 s), positioning the worker on the right side facing three-quarters toward the camera so his face and smile are clearly visible as he swings the press bar and the ram strikes the medal blank with sparks on 'struck' (53.63 s). Warm workshop light, metallic press clang SFX.
  - Add faint glowing heat shimmer from the brick furnace in the background behind the press.
  - Add a brief gold-glint sparkle on the newly struck medal blank at 53.8 s.
- **s10** (4): Hard cut at 54.15 s to the ceremony stage with red curtains: presenter on the left hands the open medal case to Franck on the right ('JAMES FRANCK' pill at 54.4 s). Begin the push-in on Franck at 54.8 s slightly further right or tighter so the presenter exits cleanly before his face is bisected by the left edge; pop '1952' top-left at 55.4 s. Close on Franck laughing as he lifts the glowing medal toward the camera, popping 'SAME GOLD' above his head at 56.3 s with a bright glint chime on 'same gold'. Warm hall lighting, soft applause under narration.
  - Add a subtle warm spotlight halo behind Franck as he raises the glowing medal case at 56.5 s.

### Fixes after round 2

- r2-1 (repeat of r1-3): a still showed the sign was drawn but the floor band at y = 3.4 ran in front of its lettering; the sign now stands proud of the band. The door also sat inside its own trim box (a flat cream slab); it is now in front of it.
- r2-2: s2 pulls straight back out of the window (no slide past the pillar); MAX VON LAUE and JAMES FRANCK go at 8.6 s, before the pull-back.
- r2-3: Hevesy points at the garden without turning his head away; the two-shot widens to fov 42 on "bury" and 46 from "Bohr" on. The slide across the desk at 15.5 s: not changed.
- r2-4: the colleague turned to face the camera three-quarters (yaw -0.75 to -0.3) through flight 4. The return move over the wall at 24.5 s: not changed.
- r2-5: skipped: the flask's carry path follows the hand and the walk; low severity.
- r2-6: s7 opens from farther back and at fov 46 so both soldiers fit.
- r2-7 (repeat of r1-12): a still showed the worker standing between the lens and the press, filling the frame with the back of his cap; he now stands behind the bar end, facing the camera, at [1.95, 0, -1.75].
- r2-8: the push off the presenter now ends at 54.82 s ("received"), so he leaves the frame during the move.

## Round 3: fix

Strong story, clear audio, and a great x-ray reveal. Four round-2 camera and framing faults remain (s3, s4, s6, s7), the workshop worker's cap hides his face in s9, and four white-flash joins exceed the one-flash rule.

Audio: Lively narration matches the script cleanly with good pacing. The suspense music bed stays audible under the voice without overpowering it. Whip swishes, splashes, pour, press clang, and final glint are well-timed and balanced at -14.3 LUFS.

Last round's issues: r2-1 fixed (The signboard above the front door now clearly reads INSTITUT FOR TEORETISK FYSIK.); r2-2 fixed (The camera pulls straight back out of the window after showing both medal cases and pills cleanly at 8.0 s.); r2-3 still (Hevesy now faces the camera at 16.0-16.5 s, but the 15.5 s slide across the empty desk remains, and at 17.0-18.0 s Bohr's face is clipped at the left edge while Hevesy shows the back of his head.); r2-4 still (The colleague now faces three-quarters at 21.5-22.0 s, but the return move at 24.5 s still slides across empty background wall.); r2-5 still (At 36.5 s Hevesy's raised flask still passes directly in front of his face with motion-blur ghosting.); r2-6 still (At 38.0 s both soldiers are still clipped at the left and right frame edges, and from 39.5 to 40.5 s the camera still slides across empty wall.); r2-7 fixed (The worker now stands behind the bar facing the camera instead of showing the back of his head, though his cap brim hides his face.); r2-8 fixed (The presenter now exits the frame before 55.0 s, though his face is still briefly sliced at the left edge at 54.5 s.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 15.5-18 s | s3 | acting | At 15.5 s the camera slides across empty desk, at 16.5 s Hevesy turns away showing the back of his head, and at 17.0 s Bohr's face is clipped at the left edge. | Stage Hevesy closer behind the right side of Bohr's desk so the pull-back from Bohr's medal reveals Hevesy without sliding across empty desk at 15.5 s; widen the two-shot at 17.0-18.2 s to fov 48 and step Bohr 0.25 m right while angling Hevesy three-quarters toward the camera so neither face is clipped or turned away. |
| r3-2 | medium | 24.5-25 s | s4 | camera | The colleague shows only the back of his head from 21.5 to 22.5 s, and the return move at 24.5 s slides across empty background wall. | Move the colleague 0.8 m closer to Hevesy along the bench or widen the return path through a pulled-back mid-shot at 24.4-25.2 s so the bench, flask, and both chemists stay in frame instead of panning across bare blackboard wall. |
| r3-3 | low | 36.5-37 s | s6 | picture | At 36.5 s, Hevesy's raised flask passes directly in front of his face with motion-blur ghosting before landing behind the reagent shelf. | Lower the flask carry arc by 0.22 m from 35.8 to 36.8 s so Hevesy carries the flask at chest/shoulder height clear of his face. |
| r3-4 | medium | 37.58-54.15 s | all | join | Four joins use a white flash (s6 to s7 at 37.58 s, s7 to s8 at 42.46 s, s8 to s9 at 50.60 s, and s9 to s10 at 54.15 s), exceeding the house limit of at most one white flash for a time jump. | Keep the single white flash at 37.58 s for the 1940-to-1943 time jump, replace the 42.46 s join into the x-ray stage with a fast push crash-zoom into the flask on the shelf, and use clean hard cuts at 50.60 s and 54.15 s. |
| r3-5 | medium | 38-40.5 s | s7 | picture | At 38.0 s both soldiers are clipped in half at the left and right edges of the frame, and from 39.5 to 40.5 s the camera slides across empty wall before reaching the shelf. | Pull the s7 start position 0.7 m farther back at 37.6-39.0 s so both soldiers fit cleanly inside the frame with margin, and stage the reagent shelf 0.8 m closer to the desk or push diagonally from the desk toward the shelf at 39.4-40.8 s so the shelf enters view immediately without crossing empty wall. |
| r3-6 | medium | 52.5-53.7 s | s9 | acting | The workshop worker's oversized cap brim completely covers his face from 52.5 to 53.7 s, and he never looks up to show a happy expression. | Tilt the worker's head up 15 degrees and raise/shrink the cap brim from 52.4 to 53.8 s so his eyes and smile are visible as he swings the press bar and turns toward the camera at 53.7 s. |
| r3-7 | low | 54.4-54.7 s | s10 | picture | The presenter's face is sliced in half at the left edge of the frame at 54.5 s during the push-in on Franck. | Start the s10 push-in on Franck 0.25 s later (at 54.75 s) or frame both presenter and Franck 10% wider at 54.15-54.75 s so the presenter's face clears the left edge cleanly. |

Flight scores: s1 5, s2 5, s3 3, s4 3, s5 5, s6 4, s7 3, s8 5, s9 4, s10 4

- **s1** (5): 
  - Add tiny rising bubbles around the two settled medals at 3.4-4.0 s.
  - Add a faint golden specular glint on each medal as Hevesy holds them up at 0.5-2.0 s.
- **s2** (5): 
  - Add a subtle gentle sway to the street trees or bicycle wheel reflection in the morning sun.
- **s3** (3): Start medium on Bohr at his desk in warm office light, lifting Laue's medal from its open leather case on 'Serious offence' (10.54 s, pill SERIOUS OFFENCE). Push smoothly onto the engraved back of the medal reading M. VON LAUE on 'engraved' (13.0-14.5 s). Pull back and slightly right from the desk to reveal Hevesy standing just behind the right side of the desk holding a garden trowel (15.2-16.5 s, pill GEORGE DE HEVESY), angled three-quarters toward the camera as he gestures toward the garden window on 'wanted to bury'. Widen to fov 48 for a balanced two-shot (17.0-18.5 s) with Bohr fully inside the left third shaking his head (pill COULD BE DUG UP) and Hevesy visible three-quarters on the right.
  - Keep a spade visibly leaning in the garden flowerbed outside the sash window when Hevesy points.
  - Add a subtle sweat drop pop on Bohr when he shakes his head.
- **s4** (3): Whip in to Hevesy at the lab bench pouring nitric acid from the HNO3 bottle into the flask (19.05-20.65 s, pour sound, pill AQUA REGIA). Pull back into a diagonal two-shot along the bench toward the colleague with hands on hips (20.7-24.2 s), keeping the bench and glassware in the foreground so there is no bare-wall slide. The colleague faces three-quarters toward the camera, scoffs on 'Gold in acid?' and laughs on 'all day'. Push diagonally back onto Hevesy and the flask (24.3-27.3 s) as the medals remain solid at the bottom (pill STILL SOLID).
  - Add faint vapor wisps rising from the flask mouth right after the nitric acid pour.
  - Add a slight golden shimmer on the submerged medals on 'Gold is stubborn stuff'.
- **s5** (5): 
  - Add a faint rhythmic boot-marching thud under the music bed during 27.6-29.4 s.
- **s6** (4): Start close on the conical flask as the two gold medals thin and fade into glowing orange liquid (29.8-32.5 s, soft fizzing). Pull back slightly as the colleague leans in on 'leaned closer' (32.6 s) and gasps when only orange liquid remains (33.8 s, pill ONLY LIQUID). Keep the camera steady in a medium shot as Hevesy lifts the flask at chest height—below his chin and clear of his face—walks to the reagent shelf, sets it among the bottles (35.5-37.2 s), and nods.
  - Keep the ONLY LIQUID pill slightly higher or to the right so it does not touch the rim of the flask.
- **s7** (3): Open after a single white flash in cool winter light (pill DECEMBER 1943) from a wide-enough distance (fov 46, 0.7 m farther back) that both peaked-cap soldiers fit cleanly inside the frame as they search the desk drawers and papers (37.6-39.4 s). Push diagonally along the bench directly toward the reagent shelf (39.5-42.3 s) so the shelf and bottles stay in view the whole way, landing on the orange flask sitting unnoticed among the labelled bottles (pill IN SOLUTION).
  - Add subtle dust motes in the cool winter window beam.
  - Part the foreground bottles slightly so the orange flask glows clearly through the gap.
- **s8** (5): 
  - Add a subtle crystalline chime as the green chloride ions lock around each lifted gold atom.
- **s9** (4): Start on the workshop bench with the cleared flask, dish of gold powder, and gold ingot (50.7-52.0 s, pill GOLD RECOVERED). Push smoothly across the brick workshop to the red screw press (52.1-54.0 s, pill NOBEL FOUNDATION) where the worker in overalls stands behind the bar facing the camera with his cap tilted back enough to show his eyes and smile. He swings the bar and the ram strikes the blank on 'struck' (53.63 s) with sparks and a metallic clang, then grins at us.
  - Add a brief warm glow pulse from the brick furnace in the background as the press strikes.
- **s10** (4): Open on a clean two-shot on the ceremony stage with the presenter on the left handing the open medal case to Franck on the right (54.15-54.75 s, pills JAMES FRANCK and 1952). Begin the push-in on Franck at 54.8 s once the presenter is clear of the frame edge, landing close on Franck lifting the open case toward the camera, laughing, with a bright golden glint on 'Same gold' (56.3-57.7 s, pill SAME GOLD).
  - Add subtle warm hall dust sparkles catching the spotlight during the final glint.

## Still open after the last review

- r3-1 (medium) 15.5 s s3 acting: At 15.5 s the camera slides across empty desk, at 16.5 s Hevesy turns away showing the back of his head, and at 17.0 s Bohr's face is clipped at the left edge.
- r3-2 (medium) 24.5 s s4 camera: The colleague shows only the back of his head from 21.5 to 22.5 s, and the return move at 24.5 s slides across empty background wall.
- r3-3 (low) 36.5 s s6 picture: At 36.5 s, Hevesy's raised flask passes directly in front of his face with motion-blur ghosting before landing behind the reagent shelf.
- r3-4 (medium) 37.58 s all join: Four joins use a white flash (s6 to s7 at 37.58 s, s7 to s8 at 42.46 s, s8 to s9 at 50.60 s, and s9 to s10 at 54.15 s), exceeding the house limit of at most one white flash for a time jump.
- r3-5 (medium) 38 s s7 picture: At 38.0 s both soldiers are clipped in half at the left and right edges of the frame, and from 39.5 to 40.5 s the camera slides across empty wall before reaching the shelf.
- r3-6 (medium) 52.5 s s9 acting: The workshop worker's oversized cap brim completely covers his face from 52.5 to 53.7 s, and he never looks up to show a happy expression.
- r3-7 (low) 54.4 s s10 picture: The presenter's face is sliced in half at the left edge of the frame at 54.5 s during the push-in on Franck.

## Ideas (not built)

- s1: Add faint distant marching drumbeats or boots outside the window during the opening 2 seconds to heighten urgency.
- s8: Add a subtle rising crystalline hum as the gold atoms detach and glow inside the x-ray flask.
- s1: Add a faint shadow of the marching soldiers' rifles passing across the lab wall behind Hevesy to heighten the tension.
- s8: Give each detached gold-chloride cluster a gentle orbital shimmer as it rises into the orange liquid.
- s1: Match the marching soldiers' cadence outside the window to the opening beat of the music bed.
- s10: Let the final golden glint on the medal linger for 0.2 s as the music resolves on the last frame.

## Checked by measurement after round 3

- r3-4 (four white flashes) is a false report: the brightest mean luma at each join is 250 at 37.58 s (the one flash) and 105 to 120 at 42.46, 50.60 and 54.15 s (no flash). Round 2 had marked it fixed.

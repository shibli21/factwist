# QA report: 041-stole-a-warship

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong narration, music, and Congress ending, but key story beats fail visually: only two officers appear for three, no Union gun is shown running out, and the reveal opens with 2.5 seconds of heavy blur.

Audio: Lively, accurate Fenrir narration sits cleanly over the suspense music bed, with clear steam whistles and a celebratory cheer at 46 s. Mix is balanced (-14.3 LUFS); adding cannon-carriage rumble at 39 s would sell the threat.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 5.5-5.8 s | s2 | labels | ROBERT SMALLS pill overlaps CHARLESTON, 1862 pill in the top-right corner around 5.5 s. | Show CHARLESTON, 1862 from 3.8 to 4.8 s and place ROBERT SMALLS lower-left near the pilothouse at 5.1-5.9 s so the pills never overlap. |
| r1-2 | high | 9.5-10.7 s | s2b | story | Narration and pill say three white officers went ashore, but only two officers are shown walking on the wharf and they clip off the left edge at 10.5 s. | Add the third white officer walking beside the other two from 9.0 to 10.5 s and keep all three framed inside the shot instead of panning past them. |
| r1-3 | medium | 15.5-16.5 s | s3 | acting | Crewman is in profile nearly overlapping Smalls, Smalls's face clips the left edge at 15.5-16.0 s, the arm grab misses, and X THE FORTS sits right beside the caption zone. | Widen the two-shot from 14.0 to 16.5 s in three-quarter view so Smalls's face stays inside the left margin, animate the crewman's hand gripping Smalls's forearm at 14.3 s, and raise X THE FORTS above the chart at 16.0 s. |
| r1-4 | medium | 20.4-21.7 s | s4 | picture | A child (fam6) floats above the surface at 20.4 s and a woman on the right edge is clipped at 21.5 s. | Ground fam6 onto the plank and deck via walkTo/placeOn from 19.5 to 21.5 s and pull the end of s4 slightly wider so the right-side woman's face stays in frame. |
| r1-5 | medium | 24-35.8 s | s5 | camera | Camera swings wildly across empty water and rigging at 23.5-24.5 s and 33.0 s, and pans past the Fort Sumter sentry leaving a flat brick wall behind the pill at 35.0-35.5 s. | Re-stage s5 as a depth push toward Fort Sumter ahead so the fort and waving sentry remain framed from 33.5 to 35.8 s without swinging across empty water and rigging. |
| r1-6 | medium | 25.5-26.8 s | s5 | acting | Smalls is already wearing the captain's coat and straw hat at 25.0 s during "Smalls put on the captain's coat and straw hat". | Start Smalls in his work shirt at 24.8 s and animate him putting on the coat and straw hat between 25.0 and 26.8 s. |
| r1-7 | high | 39.5-40.2 s | s6 | story | During "ran out its guns", two foreground sailors' heads block the frame and no Union cannon is visible running out; the gun crew misses the gun and the officer floats at 41.56 s. | Shift the foreground sailors aside and frame a deck cannon with gunners running it forward into the port from 38.5 to 40.2 s (with gun-carriage rumble SFX), and ground the officer at 41.56 s. |
| r1-8 | medium | 44.5-45.7 s | s6 | picture | At 43.5 s ("The guns held") the frame is mid-swing blur, at 44.5-45.0 s no Union officer is visible at the handover, and at 45.5 s only an empty railing corner is shown. | Hold briefly on the poised gun crew stepping back at 43.7-44.1 s, then frame Smalls and a Union officer meeting at the rail for the handover from 44.4 to 45.6 s. |
| r1-9 | high | 48.5-50.2 s | s7 | picture | For 2.5 seconds (47.8-50.2 s), the entire frame is heavily out of focus with an indistinct grey foreground blob and a blurry distant ship. | Sharpen focus from 47.8 to 50.2 s and frame a clear sentry on the fort wall with his telescope looking toward the Planter model. |
| r1-10 | medium | 53.5-57.3 s | s7 | camera | Smalls's face clips left at 52.5 s and is hidden behind a smokestack at 53.5 s, and at 56.0-57.3 s ("every fort waved him through") the camera pans over empty blue platform with no fort in view. | Keep Smalls's head and folded arms centered in the pilothouse from 52.0 to 53.6 s, and frame miniature fort walls with waving sentries on the blue table at 55.8-57.3 s. |

Flight scores: s1 4, s2 3, s2b 2, s3 3, s4 3, s5 3, s6 2, s7 2, s8 5, s9 5

- **s1** (4): Continuous night flight on the Charleston waterfront starting tight inside the Planter pilothouse looking down at Robert Smalls eyeing the wide straw hat on the window ledge (0.0 s). Push slightly back through the open front window as Smalls lifts the hat onto his head on "captain's hat" (1.2-1.8 s) and grips the spoked wheel on "stole the ship" (2.3-3.0 s), rising smoothly to show the glowing red/green running lights and PLANTER board before whipping out at 3.33 s. Cool moonlit key with warm cabin lantern rim on the hat; add a soft wheel-creak and rising steam.
  - Add faint rising steam from the whistle pipe as Smalls takes the wheel at 2.2 s
  - Add a subtle warm lantern rim light on the straw hat brim on the ledge at 0.0-1.0 s
- **s2** (3): Continuous golden-day flight on the Planter at Charleston wharf. Start on Smalls at the wheel in his work shirt ("You see, in 1862,"), placing CHARLESTON, 1862 at 3.8-4.8 s and ROBERT SMALLS at 5.1-5.9 s without overlap. Push diagonally past the pilothouse toward the captain in his straw hat on the hurricane deck ("steered the Planter") and along the deck toward two grey-clad soldiers by crates ("Confederate steamer") and two enslaved crewmen working forward ("Charleston Harbour"), avoiding flat lateral panning.
  - Add a second background deckhand coiling rope by the bow to reinforce "enslaved crew"
  - Keep the harbour water shimmer softer so the steamer silhouette pops
- **s2b** (2): Continuous night flight on the moonlit wharf starting mid-shot ahead of three white Confederate officers in dark uniforms and caps walking together away from the Planter's gangplank ("One night, its three white officers went ashore"). Back-pedal smoothly down the planked wharf in front of all three officers so all three remain fully framed inside the margins from 9.0 to 10.8 s, with the 3 OFFICERS ASHORE pill centered above them before whipping into the cabin at 11.08 s.
  - Add distant wharf gas-lamp reflections on the dark harbour water behind the officers
  - Add soft boot-on-plank footsteps as they walk ashore
- **s3** (3): Continuous night flight inside the warm lantern-lit cabin. Start high over the table chart as Smalls traces the red dashed route past four brick-red fort tokens toward the blue Union fleet ("So the crew made a plan. Pick up their families. Run for the Union fleet."). Push into a wider three-quarter two-shot of Smalls and the green-shirted crewman from 14.0 to 16.5 s so both faces stay inside the frame; at 14.3 s the crewman's hand firmly grips Smalls's forearm ("A crewman grabbed his arm") with worried eyes, and X THE FORTS pops in the upper-left above the chart at 16.0 s.
  - Add subtle lantern flicker on the brass chart weights and dividers
  - Give Smalls a brief determined nod on "Run for the Union fleet"
- **s4** (3): Continuous moonlit night flight at North Wharf starting low at the wharf edge as five women (one holding a warm lantern) and three children step onto two wooden planks ("At three in the morning, they slipped away"). Ground every character cleanly to the planks and deck via walkTo, then push and rise over the foredeck from 19.5 to 22.0 s so all sixteen people gather in frame without clipping the right-side woman, landing on 16 PEOPLE ABOARD above the crowd at 21.2 s.
  - Add gentle bobbing of the moored steamer against the wharf fenders
  - Add a soft splash/creak as the families step onto the wooden planks
- **s5** (3): Continuous first-light harbour flight staged in depth toward Fort Sumter ahead. Open looking past the Planter's bow toward the red-brick fort on the horizon ("But the forts stood between them and the fleet"), then push smoothly into the pilothouse at 24.8 s where Smalls in his work shirt pulls on the captain's coat and straw hat (25.0-26.8 s) and folds his arms (28.5-30.0 s). Glide past the twin stacks as white steam puffs from the whistle ("blew the whistle signal", 31.5-32.8 s) and push directly toward the Fort Sumter parapet where the sentry waves them on (33.5-35.8 s) without swinging across empty water.
  - Add a visible puff of white steam from the whistle pipe at 31.8 s synchronized with the whistle SFX
  - Add a faint dawn orange rim light along the Planter's stacks and pilothouse roof
- **s6** (2): Continuous dawn flight on USS Onward. Open past two Union sailors at the rail looking at the approaching Planter ("But a Union warship saw a Confederate steamer racing toward it"), then push low onto the gun deck at 38.5-40.2 s where two gunners haul a black cannon forward into its port ("and ran out its guns", READY TO FIRE pill above). Tilt up the Planter's mast to the white bedsheet ("spotted something on the mast: a white bedsheet", 41.0-43.3 s), hold briefly on the poised gun crew stepping back ("The guns held", 43.7-44.1 s), then push to Smalls and the grounded Union officer meeting at the rail for the handover (44.4-45.6 s) and pull to the cheering families on the foredeck (46.0-47.4 s).
  - Add a wooden cannon-carriage rumble and tackle creak at 39.0 s when the gun runs out
  - Add faint morning mist drifting across the water between the Onward and Planter
- **s7** (2): Continuous mechanism-reveal flight on a glossy dark-blue harbour table. Open sharp and in focus on a miniature fort wall where a sentry peers through a brass telescope toward the glowing Planter model (47.8-50.2 s). Follow the glowing line-of-sight beam cleanly into the pilothouse window, keeping Smalls's straw hat and folded arms centered without clipping or stack occlusion (51.5-53.6 s), tilt to the whistle on "He heard the right whistle" (54.0 s), then pull up and back over the blue table showing the glowing model passing miniature fort walls with waving sentries ("so every fort waved him through", 55.8-57.3 s).
  - Add a tiny sentry figure waving on each miniature fort token when the beam turns green at 56.2 s
  - Add a soft chime when the line-of-sight beam locks onto the straw hat and turns gold/green

### Fixes after round 1

# Fixes after QA round 1

- r1-1: CHARLESTON, 1862 now shows 3.8-4.8 s only; ROBERT SMALLS moved low by the pilothouse (5.1-6.7 s), so the two pills never share the screen.
- r1-2: the three officers now come down the gangway in single file 0.45 s apart and walk abreast along the wharf toward a camera that back-pedals in front of them (s2b rebuilt), so all three stay in frame; the pill sits above them.
- r1-3: the cabin two-shot is wider and three-quarter from the crewman's side (fov 46-48) from 14.3 s; the crewman's hand goes to Smalls's hanging left forearm at 14.3 s; THE FORTS pill raised above the chart.
- r1-4: the families walk to the ship's real deck height (deckY), so no one floats; the end of s4 pulled back and wider (fov 36).
- r1-5: s5 restaged: it opens over Smalls's shoulder through the pilothouse window at the fort ahead, comes round to the side window, then frames the stacks and whistle with the fort beyond, and for the sentry and Fort Sumter only lengthens the lens across the ship (no swing over open water); the pill sits on the fort.
- r1-6: Smalls now starts bare-headed in s5 and lifts the straw hat off the window ledge onto his head between 24.9 and 26.4 s. The coat is not animated (he wears it from the start of s5): partly fixed.
- r1-7: the camera rises over the gunners and looks down onto the gun as it runs out into the port (38.5-40.2 s); the officer's floating finding came from the space check at a frame where he is not in shot; he now walks along his own deck to the port rail. The gun-carriage rumble was already there; a tackle creak added at 39.3 s.
- r1-8: a short hold on the gun crew stepping back at 43.8 s; the officer walks to the port rail and the handover is framed over his shoulder with Smalls on the Planter beyond (44.4-45.6 s).
- r1-9: the reveal opens sharp beside the sentry at his telescope (focus on him, softer blur), then moves over his shoulder along the line of sight.
- r1-10: the hat, arms and whistle beats share one camera spot beside the pilothouse (the whistle is a tilt, not a flight past the stacks); three miniature forts with tiny sentries stand on the water tile and wave as the beam turns green (56.6 s).
- s1 (4): steam now rises from the whistle as he takes the wheel (2.2 s); the lantern rim on the hat not built.
- s2 (3): the pill overlap fixed (r1-1); the flight was simplified earlier to a pull-back over the ship; the extra deckhand not built (one crewman already kneels at the bow).
- s2b (2): rebuilt (r1-2); footsteps were already there.
- s3 (3): rebuilt two-shot (r1-3); Smalls nods on "Run for the Union fleet"; lantern flicker not built.
- s4 (3): grounded and widened (r1-4); a plank creak added as they step on.
- s5 (3): rebuilt (r1-5, r1-6); the whistle steam was already there.
- s6 (2): rebuilt framing (r1-7, r1-8); morning mist not built.
- s7 (2): rebuilt (r1-9, r1-10); miniature forts with waving sentries added; a chime when the line of sight locks on (50.9 s).

## Round 2: fix

Strong narration, audio mix, and loop, with 5 of 10 round-1 issues fixed. Remaining blockers: single-file officers hide two men in s2b, camera blocks/swings in s5 and s7, and the handover misses Smalls and the officer in s6.

Audio: Narration matches script cleanly at -14.3 LUFS with lively pacing. Suspense music bed stays audible under voice and swells at the Union ship. Whistle, footsteps, cannon rumble, cheer, and chime SFX land on cue.

Last round's issues: r1-1 fixed (CHARLESTON, 1862 now clears before ROBERT SMALLS appears.); r1-2 still (Officers walk in single file toward the camera, so the front officer hides the other two behind him.); r1-3 fixed (Two-shot is wider, Smalls stays in frame, arm grab lands, and X THE FORTS sits above the chart.); r1-4 fixed (Child is grounded on the deck and the woman on the right stays in frame.); r1-5 still (Pilothouse roof and Smalls's head block 22.5-24.5 s, camera swings at 25.0 s, and smokestacks block 30.5-34.0 s.); r1-6 still (Smalls still wears the captain's coat from the start of s5 instead of putting it on.); r1-7 fixed (Camera rises over the gunners and clearly shows the Union cannon running out.); r1-8 still (43.5 s is still a mid-swing motion blur and neither Smalls nor the Union officer is visible at the 44.5-45.5 s handover.); r1-9 fixed (Reveal opens sharp on the sentry at his telescope with the fort and Planter model legible beyond.); r1-10 still (Miniature forts at 56-57 s are now visible, but Smalls's face still clips left at 52.5 s and smokestacks block 53.5-54.0 s.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | high | 9.5-10.8 s | s2b | story | Narration and pill say three white officers went ashore, but only two officers are shown walking on the wharf and they clip off the left edge at 10.5 s. | In s2b, offset the three officers laterally by 0.5 m each (walking abreast or in a staggered V-formation) from 8.96 to 11.08 s so all three white officers are clearly visible in frame. |
| r2-2 | medium | 24-34 s | s5 | camera | Camera swings wildly across empty water and rigging at 23.5-24.5 s and 33.0 s, and pans past the Fort Sumter sentry leaving a flat brick wall behind the pill at 35.0-35.5 s. | In s5, start the camera outside the port-front pilothouse window (clearing the roof and Smalls's head) from 22.38 to 24.5 s, replace the 25.0 s swing with a gentle push-in, and keep the smokestacks on the left edge of frame from 30.5 to 34.0 s so the fort sentry is unobstructed. |
| r2-3 | medium | 25.5-26.8 s | s5 | acting | Smalls is already wearing the captain's coat and straw hat at 25.0 s during "Smalls put on the captain's coat and straw hat". | In s5, have Smalls start in his work shirt at 22.38 s and animate him putting on the dark captain's coat between 24.76 and 25.8 s before pulling on the straw hat by 26.8 s. |
| r2-4 | medium | 44.5-45.8 s | s6 | picture | At 43.5 s ("The guns held") the frame is mid-swing blur, at 44.5-45.0 s no Union officer is visible at the handover, and at 45.5 s only an empty railing corner is shown. | In s6, hold a steady frame on the gun crew stepping back at 43.5-44.0 s (removing the swing blur), then glide smoothly to frame the Union officer on the left and Smalls removing his hat at the Planter's rail on the right from 44.5 to 45.8 s. |
| r2-5 | medium | 53.5-54.2 s | s7 | camera | Smalls's face clips left at 52.5 s and is hidden behind a smokestack at 53.5 s, and at 56.0-57.3 s ("every fort waved him through") the camera pans over empty blue platform with no fort in view. | In s7, pan slightly left from 52.0 to 53.0 s so Smalls's face stays centered in the pilothouse window, and shift the camera path right from 53.2 to 54.4 s so the smokestacks sit on the right edge instead of blocking the center frame. |
| r2-6 | low | 6-6.3 s | s2 | labels | ROBERT SMALLS pill lingers into 6.0 s and sits directly over the white captain on the hurricane deck. | Fade out or anchor the ROBERT SMALLS pill higher by 5.5 s in s2 so it does not drift over the captain on the hurricane deck at 6.0 s. |

Flight scores: s1 5, s2 4, s2b 3, s3 4, s4 5, s5 2, s6 3, s7 3, s8 5, s9 5

- **s1** (5): 
  - Add a warm amber lantern rim reflection on the straw hat brim as he lifts it
- **s2** (4): In golden daylight at Charleston wharf, start inside the pilothouse facing Smalls at the wheel in his work shirt (CHARLESTON, 1862 top-left 3.8-4.8 s, ROBERT SMALLS beside him 4.9-5.5 s). Pull back and arc smoothly out past the captain on the hurricane deck in his straw hat and coat (THE PLANTER pill on the paddle box), then glide along the wharf past two grey-clad Confederate soldiers loading crates (CONFEDERATE STEAMER pill) and the kneeling deckhand at the bow. Keep camera turns gentle without sideways lurches.
  - Anchor the ROBERT SMALLS pill higher or fade it out by 5.5 s so it does not cross the captain on the upper deck
  - Add a second Confederate soldier beside the crates on the dock waving/directing cargo
- **s2b** (3): Night on the Charleston wharf: stage all three white officers walking abreast or in a staggered V-formation (0.5 m lateral spacing) down the gangway and along the timber wharf toward a slowly back-pedaling camera from 8.96 to 11.08 s. Keep all three officers' faces, caps, and dark coats clearly separated in the middle third of the frame, with 3 OFFICERS ASHORE centered above them. Lit ship lanterns behind them, dark harbour water beyond, crisp footstep SFX on planks.
  - Add a subtle distant ship bell or harbour lap under the footsteps
- **s3** (4): Inside the Planter's wooden cabin at night, frame a three-quarter two-shot across the table chart showing Charleston harbour, four brick-red fort tokens, three blue fleet ships, and the Planter token sliding along the red route. Smalls in blue work shirt stands center-left; the worried crewman stands front-right with 15 cm clearance so his cap does not touch Smalls's face. On 'Grabbed his arm' (14.2 s), the crewman grips Smalls's left forearm; X THE FORTS pill sits above the chart well clear of captions.
  - Show a subtle warm lantern flicker on the chart and faces
- **s4** (5): 
  - Add gentle lantern sway in the mother's hand as she steps onto the plank
- **s5** (2): Harbour at pink-purple first light: start outside the open pilothouse looking three-quarter at Smalls from the front-port side (no roof or head blocking the lens) with a brick fort visible across the water (22.38-24.5 s). Keep Smalls in his work shirt at 24.5 s, then have him slip on the captain's dark coat and pull the straw hat low on 'Smalls put on the captain's coat and straw hat' (24.76-26.8 s), folding his arms by 29.0 s (ARMS FOLDED pill clear of captions). Gently push/tilt up-right past the brass whistle—keeping the smokestacks to the left edge so they never block the frame—to reveal the brick fort parapet and waving sentry (31.0-34.3 s), then widen onto Fort Sumter and its sentry (34.5-36.2 s) with FORT SUMTER pill above the parapet.
  - Add a visible puff of white steam from the brass whistle on 'blew the whistle' at 31.5 s
- **s6** (3): USS Onward at dawn: open behind two Union sailors looking out at the approaching Planter (USS ONWARD pill). On 'ran out its guns' (38.8-40.2 s), crane smoothly above the sailors onto the black cannon barrel running out into the gun port (X READY TO FIRE). Push smoothly toward the Planter's foremast and white bedsheet (40.5-43.3 s, WHITE BEDSHEET pill). On 'The guns held' (43.7 s), hold steady on the gun crew stepping back—no whip blur—then glide smoothly along the rail to frame the Union officer in foreground-left and Smalls at the Planter's rail in midground-right as Smalls removes the straw hat and extends his hand for 'Smalls handed over the Planter' (44.6-45.8 s, HANDED OVER pill), finishing on the cheering families on deck (46.0-47.6 s, 16 PEOPLE FREE).
  - Add subtle dawn mist skimming the water between the two ships
- **s7** (3): Toy-world mechanism reveal on deep blue platform: open sharp beside the fort sentry at his brass telescope looking across the water at the miniature fort and Planter model (47.6-50.5 s). Push smoothly along the golden sightline beam toward the pilothouse, framing Smalls centered in the window (never clipped at the left edge) wearing the straw hat with folded arms (51.0-53.2 s). Tilt smoothly up-left beside the smokestacks—keeping the stacks on the right edge so the whistle and fort remain unobstructed—on 'He heard the right whistle' (53.5-54.6 s), then pull back to an elevated three-quarter view of the Planter turning bright green as the three miniature fort sentries wave (54.9-57.6 s).
  - Add a subtle glow pulse along the sightline beam when the Planter turns green at 56.5 s
- **s8** (5): 
  - Add subtle paper rustle or murmur ambiance under the Congress shot
- **s9** (5): 
  - Ensure seamless audio tail into frame 0 loop

### Fixes after round 2

# Fixes after QA round 2

- r2-1 (r1-2 still): looked at stills 300/315: the camera sat on the gangway's line, so the single file hid two men. The officers now walk in three lanes 0.3 m apart on the plank and spread 0.9 m apart on the wharf, and the camera stands 2.7 m off to the side; all three show, faces and caps separate.
- r2-2 (r1-5 still): looked at stills 735/990: the over-the-shoulder start put the pilothouse roof in the lens and a stack sat in mid-frame at the sentry beat. s5 now opens outside the port-front window in three-quarter on Smalls and only pushes in gently; the whistle and sentry beats stay on the port side, so the stacks sit to the right of frame and the line of sight to the sentry is clear.
- r2-3 (r1-6 still): Smalls now starts s5 in his work shirt, lifts the captain's dark coat off a hook on the pilothouse post and swings it onto his shoulders (the coat-wearing Smalls takes over as it lands, 25.8 s), then lifts the straw hat off the ledge onto his head by 26.7 s.
- r2-4 (r1-8 still): looked at stills 1335/1365: the aim missed Smalls and the officer was out of shot. The gun crew is now held still from 43.6 to 44.1 s, then the camera stands behind the officer on the line from Smalls through him (stepped to the side) and aims between them, so the officer's shoulder is in the foreground and Smalls at the Planter's rail beyond (44.6-45.9 s).
- r2-5 (r1-10 still): looked at stills 1575/1605: the model kept turning on its turntable, so Smalls drifted out of frame, and far neighbouring camera points made the path overshoot. The model now holds still until "Every sign said captain" and turns only after; the camera points around the close-ups were brought close together, and the whistle tilt moved forward so the stacks stay out of the middle.
- r2-6: the ROBERT SMALLS pill now ends at 5.5 s, before the camera reaches the captain.

## Round 3: fix

Round 3 fixes 4 of 6 prior issues (officers, coat/hat timing, handover, label). Two medium camera issues remain: empty water/brick wall and clipped Fort Sumter sentry in s5, and left-clipped Smalls plus empty sky in s7.

Audio: Lively, clear narration matches the script with no clipping or leftover instructions. Suspense music bed stays audible under the voice, swelling at the Union warship. Steam whistle, cannon run-out, and whip swishes land cleanly in a balanced mix.

Last round's issues: r2-1 fixed (All three white officers are now clearly visible walking in separate lanes on the gangplank and wharf with no left-edge clipping.); r2-2 still (23.5-24.5 s is steady, but 30.5-33.0 s still shows empty water/sky and a bare brick wall, and 35.0-35.5 s still clips the Fort Sumter sentry at the top edge leaving a flat brick wall.); r2-3 fixed (Smalls now starts s5 in his work shirt at 25.0 s and puts on the coat and straw hat during 25.5-26.5 s.); r2-4 fixed (Gun crew holds cleanly at 43.5-44.0 s, Smalls and the Union officer's shoulder appear at 44.5-45.5 s, and the families cheer at 46.0-47.0 s.); r2-5 still (The fort token is now in view at 56.0-57.0 s, but Smalls's face still clips left at 52.5 s and 53.5-54.0 s still pans into empty dark sky and smokestacks.); r2-6 fixed (ROBERT SMALLS pill now ends before 5.5 s and no longer overlaps the white captain.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 30.5-35.8 s | s5 | camera | Camera swings wildly across empty water and rigging at 23.5-24.5 s and 33.0 s, and pans past the Fort Sumter sentry leaving a flat brick wall behind the pill at 35.0-35.5 s. | In s5 (places/harbour.js), shorten the transition after 30.0 s so the camera stays on the Planter's stacks/whistle puff at 30.5-31.5 s while tilting toward the fort parapet, keep the sentry and parapet in the upper-middle frame at 31.5-35.5 s, and place the FORT SUMTER pill below the sentry rather than over the parapet top. |
| r3-2 | medium | 52.5-54.3 s | s7 | camera | Smalls's face clips left at 52.5 s and is hidden behind a smokestack at 53.5 s, and at 56.0-57.3 s ("every fort waved him through") the camera pans over empty blue platform with no fort in view. | In s7 (places/reveal.js), shift the pilothouse camera point 0.25 m right/back at 52.0-53.0 s so Smalls's hat and face stay centered with margin on the left, and lower the aim point at 53.5-54.2 s onto the forward stack's brass whistle and pilothouse roof instead of tilting up into empty dark sky. |

Flight scores: s1 5, s2 4, s2b 5, s3 4, s4 4, s5 2, s6 4, s7 3, s8 5, s9 5

- **s1** (5): 
  - Faint harbour lapping water and distant creak of wood as the wheel turns
  - Subtle warm oil-lamp glow inside the pilothouse illuminating Smalls's face as he puts on the hat
- **s2** (4): Continuous daytime flight along the Planter at Charleston wharf. Start 0.0-1.5 s inside/front of the pilothouse on Smalls in a work shirt at the wheel ('You see, in 1862, Robert Smalls'). Smoothly pull back and track right 1.5-3.5 s past the hurricane deck showing the white captain in the straw hat and dark coat ('steered the Planter'), keeping the lamp post clear of the captain's silhouette. Continue down and forward 3.5-5.6 s onto the sunlit plank wharf beside crates and barrels where two grey-coated Confederate soldiers inspect cargo ('a Confederate steamer in Charleston Harbour'). Keep golden daylight, glossy painted hull, stacked firewood, and warehouse backdrop; end with a whip pan right into s2b.
  - Add a second Confederate soldier beside the crates checking a clipboard so the cargo beat feels busier
  - Soft chimney smoke rising from the twin stacks and gentle harbour ripple reflections
  - Brief glance up from the kneeling bow crewman toward the camera on 'Charleston Harbour'
- **s2b** (5): 
  - Slight lantern swing in the background and distant night harbour bell as the officers step ashore
- **s3** (4): Continuous night cabin flight over the chart table. Start 0.0-2.5 s looking down-angle across the lantern and mugs onto the hand-drawn Charleston harbour chart as Smalls traces the red dashed route with his pointer toward the blue Union fleet tokens ('So the crew made a plan. Pick up their families. Run for the Union fleet.'). At 2.5-5.8 s push slightly wider and step 15 degrees right so the green-shirted crewman stands in clean three-quarter profile without his cap overlapping Smalls's face as he grabs Smalls's arm ('A crewman grabbed his arm. They'll see it's you. We'll all be killed.'). Pop 'THE FORTS' pill clear of both heads at 4.9 s, then whip out.
  - Subtle warm flicker on the hanging lantern casting shifting shadows across the harbour chart
  - Small finger-tap on the red Fort Sumter token when 'the forts' is mentioned
- **s4** (4): Continuous night flight at North Wharf. Open 0.0-2.0 s looking across the gangplank at the waiting women and children, one holding a warm lantern ('At three in the morning, they slipped away.'). Track smoothly up and right 2.0-5.5 s as they cross the planks onto the Planter's foredeck and gather beside Smalls's deckhand ('They picked up their families at another wharf: sixteen people, including children.'). Keep all faces inside the frame and clear of the '16 PEOPLE ABOARD' pill at 4.1 s; whip out at 5.5 s.
  - Gentle bobbing of the lantern carried by the lead woman as she steps across the plank
  - Soft steam wisp from the Planter's stacks in the background night air
- **s5** (2): Continuous dawn harbour flight. Open 0.0-2.2 s outside the port-front pilothouse window in three-quarter on Smalls in his work shirt ('But the forts stood between them and the fleet.'). At 2.2-4.4 s Smalls swings on the dark coat and straw hat ('Smalls put on the captain's coat and straw hat.')—keep the hat swing compact so it does not fill the lens. At 4.4-8.0 s hold steady three-quarter framing on Smalls at the wheel, hat pulled low, arms folded ('He stood in the pilothouse, hat pulled low, arms folded like the captain.'). At 8.0-11.0 s push smoothly diagonally forward-left past the stacks (no empty sky/water gap) to frame the Planter's steaming stacks and whistle puff in the lower third with the brick fort and waving sentry clearly visible in the upper-middle third ('At each fort, he blew the whistle signal the guards expected. The sentries waved them on.'). At 11.0-13.9 s keep the Fort Sumter sentry and parapet centered in the upper half with the 'FORT SUMTER' pill placed cleanly below the sentry's feet ('Even Fort Sumter let them pass.') before whipping into s6.
  - Visible white steam puff from the brass whistle on the forward stack synced to the whistle blast at 31.5 s
  - Keep the Planter's bow and silhouette in the lower foreground while looking up at the fort sentry so the ship's passage is always visible
  - Warm torchlight flicker along the fort parapet beside the waving sentry
- **s6** (4): Continuous dawn sea flight from USS Onward. Open 0.0-3.5 s over the Onward's rail past two sailors toward the approaching Planter ('But a Union warship saw a Confederate steamer racing toward it, and ran out its guns.'). Push in on the cannon running out at 3.5 s ('READY TO FIRE' pill clear of the caption zone), then smoothly tilt up the Planter's foremast 4.2-7.2 s to reveal the white bedsheet fluttering ('A Union sailor spotted something on the mast: a white bedsheet.'). Glide back smoothly—avoiding mid-swing blur—to hold the cannon still at 7.4-8.0 s ('The guns held.'), then frame over the Union officer's shoulder to Smalls removing his hat at the rail at 8.3-9.6 s ('Smalls handed over the Planter'), ending on the cheering families on the foredeck at 9.7-11.3 s ('and sixteen people were free.') into a single white flash.
  - Subtle muzzle/breech rope tension and deckhand brace as the cannon rolls out at 39.5 s
  - Gentle wave spray at the Planter's bow as she closes the distance
- **s7** (3): Continuous mechanism-reveal flight over the glossy blue turntable model. Open 0.0-3.2 s behind the foreground sentry/officer looking across the turntable toward the fort token and the Planter model ('So how did a hat beat the forts? From a fort wall, a sentry'). Push smoothly along the white sightline beam 3.2-6.5 s to a centered three-quarter framing of the model pilothouse so Smalls's straw hat and folded arms stay well inside the left and right margins ('saw the captain's straw hat and the captain's folded arms.'). At 6.0-7.2 s keep the pilothouse and brass whistle on the forward stack framed in the center-left—never panning up into empty sky—as a glowing pulse/steam puff leaves the whistle ('He heard the right whistle.'). Pull smoothly up and back 7.2-10.0 s to show the glowing yellow Planter turning green beside the fort token with the sentry waving ('Every sign said captain, so every fort waved him through.') before whipping into Congress.
  - Subtle brass gear sheen or compass-ring glow on the turntable rim as the Planter shifts from yellow to green
  - Thin glowing dashed sound-wave arcs pulsing from the Planter's whistle toward the fort sentry at 54.0 s
- **s8** (5): 
  - Gentle dust motes in the warm chamber light rays above Smalls's desk
- **s9** (5): 
  - Seamless match on lighting and pilothouse wheel position into frame 0

## Still open after the last review

- r3-1 (medium) 30.5 s s5 camera: Camera swings wildly across empty water and rigging at 23.5-24.5 s and 33.0 s, and pans past the Fort Sumter sentry leaving a flat brick wall behind the pill at 35.0-35.5 s.
- r3-2 (medium) 52.5 s s7 camera: Smalls's face clips left at 52.5 s and is hidden behind a smokestack at 53.5 s, and at 56.0-57.3 s ("every fort waved him through") the camera pans over empty blue platform with no fort in view.

## Ideas (not built)

- s6: Add a subtle red-to-warm-dawn lighting shift on the foredeck when the families cheer at 46.5 s.
- s6: Add a subtle distant splash of bow wave foam under the Planter as she approaches the Onward.
- s8: Have one neighboring congressman turn and nod toward Smalls as he smiles.
- s5: Add a brief silhouette of a second fort passing in the background haze before Fort Sumter to reinforce 'At each fort'.

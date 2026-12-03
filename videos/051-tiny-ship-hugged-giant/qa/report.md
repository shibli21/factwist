# QA report: 051-tiny-ship-hugged-giant

Reviewer: agy gemini-4-hydrogen-medium. 2 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong premise, pacing, and cross-section reveal, but four medium faults need fixing: clipped broadside pill in s2, missing stare reaction in s4, and floating/clipping boarders plus lingering deckhands during 'only the doctor' in s7.

Audio: Lively, accurate narration matching context.md with no garbled words. Suspense music stays audible under voice and fades in the last second. Cannon, slam, and sail-tear SFX land cleanly; mix is well balanced at -14.1 LUFS.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 9.2-10.2 s | s2 | labels | The '7 BALLS = WHOLE BROADSIDE' pill sits too high at 9.5-10.0 s and is clipped at the top edge of the frame. | Lower the anchor of the '7 BALLS = WHOLE BROADSIDE' pill in places/speedy.js by ~120 px (0.15 m down) so the entire pill sits cleanly below the top edge of the frame at 9.2-10.2 s. |
| r1-2 | medium | 20.4-21.5 s | s4 | acting | On 'His crew stared' (20.50-21.10 s), only the boatswain is in frame and he has already been staring at Cochrane since 17.0 s with no reaction beat. | In places/speedy.js (shot 3), have the boatswain face the Gamo until 20.3 s and snap his head to stare wide-eyed at Cochrane on 'His crew stared' at 20.4 s, or stage two mid-ground gunners turning to stare at 20.4 s. |
| r1-3 | medium | 37.8-41.8 s | s7 | picture | Background boarders clip their legs through Speedy's bulwark rail and float in mid-air next to the rigging with nothing under their feet (confirmed by spatialcheck.mjs). | In places/along.js (shot 6), route Cochrane and the boarders up a boarding gangplank or ratline ladder from Speedy's deck over the rail onto the Gamo's entry battens so their feet stay on geometry and legs clear the rail. |
| r1-4 | medium | 40.6-42 s | s7 | story | During 'Only the ship's doctor stayed at Speedy's wheel' (40.6-42.0 s) and the ONLY THE DOCTOR pill, two blackened-face crewmen are still standing on Speedy's deck behind the doctor. | In places/along.js (shot 6), have the blackened-face sailors finish at the soot pot by 40.0 s and climb across before 40.6 s, or push the camera past them onto the doctor alone by 40.6 s. |
| r1-5 | low | 43.8-44.2 s | s8 | acting | The sailor hauling down the Spanish flag stops his right hand 7 cm short of the halyard (reported by spatialcheck.mjs). | Move flagtar 7 cm closer to the halyard in places/gamodeck.js at 42.6-44.2 s so the right hand makes clean contact. |
| r1-6 | low | 51.8-52.4 s | s9 | labels | The planned 'FAR: HIT' pill is missing at 52.0 s when the Gamo's red aim line hits Speedy's hull at 12 m distance. | Add the 'FAR: HIT' pill above Speedy at 51.8-52.4 s in places/reveal.js as the red aim line strikes her side before she slides close. |

Flight scores: s1 5, s2 4, s3 5, s4 4, s5 5, s6 5, s7 3, s8 5, s9 4, back 5

- **s1** (5): 
  - Add gulls wheeling past the Gamo's upper yards in the background sky
  - Add a subtle wooden wheel-spoke creak SFX as Cochrane holds the wheel
- **s2** (4): In places/speedy.js (3.02-10.76 s), start off Speedy's port quarter showing the full brig sailing under golden morning light, then push smoothly toward Cochrane at the port rail. Pop MAY 1801 top-left at 4.0 s, LORD COCHRANE and HMS SPEEDY above him and his mate at 5.0-6.0 s. On 'so small' (8.0 s), Cochrane pats both coat pockets; on 'whole broadside in his pockets' (9.0-10.2 s), he holds a small cannonball in each hand while the 7 BALLS = WHOLE BROADSIDE pill pops cleanly 120 px below the top edge, well above his bicorne. Include gentle wave hiss and a light clink on the balls.
  - Add a faint clink SFX as Cochrane pulls the two cannonballs from his pockets
  - Have the background crewman glance down in surprise at the tiny cannonballs
- **s3** (5): 
  - Add white wake foam trails behind both ships to emphasize their forward motion
  - Add tiny silhouette crew figures moving along the Gamo's upper deck
- **s4** (4): In places/speedy.js (16.78-24.83 s), frame Cochrane at the wheel on the right, the boatswain on the left, and two gunners in the mid-ground, with the Gamo broadside-on in the distance. On 'raised' (17.3 s), a hand hoists the American flag up the stern staff (AMERICAN FLAG pill). On 'held fire' (19.0 s, THE GAMO HOLDS FIRE pill), Cochrane and the crew watch the Gamo. On 'His crew stared' (20.4 s), the boatswain and mid-ground gunners snap their heads from the Gamo to stare wide-eyed at Cochrane. On 'Sir' (21.5 s), the boatswain grabs Cochrane's sleeve and shouts; on 'closer still' (23.2 s), Cochrane smirks and spins the wheel before the whip pan at 24.5 s.
  - Add a rope-halyard zip and cloth-flutter SFX as the American flag rises
  - Have Cochrane noticeably spin the wheel spokes on 'steered closer still'
- **s5** (5): 
  - Add flying wood splinters and canvas shreds drifting past the rigging after the broadside
  - Add a brief timber-creak SFX when Speedy tangles in the Gamo's rigging
- **s6** (5): 
  - Add expanding water foam ripples around Speedy's hull as she pulls away and closes back in
- **s7** (3): In places/along.js (36.56-42.57 s), frame from beyond Speedy's stern looking forward: the nervous ship's doctor near the wheel in the foreground, three sailors at a soot pot on the left mid-ground, and a boarding gangplank/ratline ladder bridging Speedy's rail to the Gamo's entry battens on the right. On 'sent every man across' (37.0 s), Cochrane and the crew climb up the gangplank with feet planted on the planks and legs clearing the rail. On 'blackened their faces' (38.3 s, BLACKENED FACES pill), the three sailors rub soot on their faces, then immediately climb across the gangplank before 40.5 s. Push past them onto the doctor alone at the wheel by 40.6 s (ONLY THE DOCTOR pill) so no other crewman remains on Speedy's deck.
  - Add a boarding gangplank or rope ladder between Speedy's rail and the Gamo's entry battens
  - Add a subtle nervous breath or gulp SFX as the camera pushes onto the lone doctor
- **s8** (5): 
  - Add a cloth-flap and halyard-zip SFX as the Spanish ensign is hauled down
  - Add a faint wooden clatter as the Spanish sailors lower their belaying pins
- **s9** (4): In places/reveal.js (47.30-60.07 s), show the hull cross-sections at x = 0 with decks, casks in the hold, and water slice below. Open on the tall Gamo and her high gun (TALL at 48.5 s, GUNS HIGH at 49.5 s). Tilt the gun down to its stop at 51.0 s (MAX TILT at 51.5 s) and pull back to Speedy 12 m off as the red aim line strikes Speedy's side (add FAR: HIT pill at 51.8-52.4 s). On 'Up close' (52.5 s), slide Speedy to 1 m off so the red line passes over her low deck (CLOSE: MISS at 53.8 s) while pushing in. On 'propped up' (55.5 s, PROPPED UP pill), show Speedy's gun on a wooden block firing a blue aim line up into the Gamo's hull (CLOSER = SAFER at 58.5 s).
  - Add a brief red impact spark on Speedy's hull at 52.0 s when the Gamo's far aim line hits her side
  - Add faint underwater caustic light shimmer in the cross-section sea slice
- **back** (5): 
  - Keep a subtle 2-degree slow push-in or gentle deck bob during the 3-second hold before looping

### Fixes after round 1

# Fixes after review round 1 (051-tiny-ship-hugged-giant)

- r1-1: the 7 BALLS = WHOLE BROADSIDE pill anchor lowered from 2.05 m to 1.86 m over Cochrane's feet (and 0.1 m nearer the lens), so it sits inside the frame under the top edge.
- r1-2: the boatswain now stands facing the far Gamo until "His crew stared", then turns on the spot to Cochrane (turnTo, 0.35 s), wide-eyed, with a gasp; then grabs the sleeve on "Sir".
- r1-3: the boarders already go up a built boarding ladder (eleven treads with stringers, from Speedy's deck over both rails, three treads down onto the Gamo's deck) with their feet on the treads (stairsGround); they walk it faster now (1.8 m/s). The remaining spatialcheck FEET/LIMB lines on it come from the check's centre ray falling between treads on a steep stair (feet are on the treads).
- r1-4: the three sooty hands dip, rub their faces and leave for the ladder from "faces" (39.1 s) instead of 40.2 to 41.3 s; by "doctor" (41.2 s) the deck behind him is empty and they are on the ladder.
- r1-5: the flag sailor stands 6 cm nearer the staff, and his hauling hands now take the halyard on the right side of his body.
- r1-6: FAR: HIT now shows from "far" (52.0 s) to just after "close" (52.95 s); the red line grows from "down" to "far" and lands on her side at 52.0 s with a bigger splinter puff and an orange flash; the wood hit sound moved to 52.0 s.
- s2 (4): rebuilt to its prompt as it stands; added the coiling hand's wide-eyed glance at the balls on "broadside"; the clink on each ball was already there.
- s4 (4): the boatswain's turn on "stared" (r1-2); the wheel now spins 5.5 rad in 1 s on "closer" (was 3.4 rad in 1.1 s); a cloth flutter added as the flag breaks out at the truck.
- s7 (3): the boarding ladder (r1-3), the sooty hands across before "doctor" (r1-4), the camera ends on the doctor alone. The nervous gulp sound: skipped, the library has none and it is not worth a generated request.
- s9 (4): FAR: HIT and the hit flash (r1-6). The underwater caustic shimmer: skipped (no kit effect; the water section is a gradient).
- Not asked for: the hook's last pose looks 0.2 m lower, so Cochrane's chin sits above the caption line; the Spanish lowering their pins now have three light wooden clatters.

## Round 2: pass

All six round-1 issues are fixed. The visuals, camera flights, acting, cutaway reveal, captions, and audio mix all land cleanly with no high or medium defects.

Audio: Clear, lively narration matches the script word-for-word. Suspense music bed stays audible under the voice throughout and fades cleanly at 63 s. Cannon, clink, flag flutter, wood hit, and whip swish SFX are well balanced and on beat.

Last round's issues: r1-1 fixed (7 BALLS = WHOLE BROADSIDE pill now sits cleanly inside the top of the frame at 9.5-10.0 s.); r1-2 fixed (Boatswain now faces the Gamo until 20.5 s, then turns wide-eyed to Cochrane on 'His crew stared'.); r1-3 fixed (Boarders now climb the built wooden boarding ladder over both rails onto the Gamo's deck.); r1-4 fixed (Soot-faced crewmen now head up the ladder by 39.1 s, leaving the doctor alone on deck by 41.5-42.0 s.); r1-5 fixed (Flag sailor's hands now reach the halyard cleanly with no REACH finding in spatialcheck.); r1-6 fixed (X FAR: HIT pill now appears at 52.0-52.5 s with the orange hit flash and wood impact sound.)

Flight scores: s1 5, s2 4, s3 4, s4 5, s5 4, s6 4, s7 4, s8 5, s9 5, back 5

- **s2** (4): Golden morning light on HMS Speedy at sea, bow +x. Camera starts off the port quarter showing the whole brig under full sail, pushing smoothly toward Lord Cochrane standing at the port rail. Stage a coiling sailor in the mid-ground left, looking wide-eyed at Cochrane on 'broadside'. Place the MAY 1801 pill at top left on 'May 1801', LORD COCHRANE over Cochrane on 'Lord Cochrane', and HMS SPEEDY anchored to the mainmast rigging on 'HMS Speedy' (clear of the sailor's head). On 'so small', Cochrane pats both coat pockets; on 'carry' and 'broadside', he pulls a small cannonball in each hand with metallic clinks while 7 BALLS = WHOLE BROADSIDE pops cleanly below the top frame edge. Keep warm morning rim light, gentle ship bob, and distant coastline.
  - Move the HMS SPEEDY pill anchor to the ship's bowsprit or mainmast yardarm instead of directly over the background sailor's head so it reads as the ship's name rather than a character label.
  - Add subtle swaying lantern light and gentle sea spray mist at the bow to enrich the golden morning atmosphere.
- **s3** (4): Daylight open-sea aerial view from high behind HMS Speedy's port quarter looking toward the approaching Spanish frigate El Gamo bow-on in the background. Push steadily toward the Gamo as both ships cut through textured blue water with white bow wake foam. On 'the Gamo', pop EL GAMO above her rigging; on '32 guns to his 14', show 32 GUNS over the Gamo and 14 GUNS over Speedy; on 'Over 300 men to his 54', transition to 300+ MEN and 54 MEN. Tiny stand-in crew figures move along the Gamo's deck. Distant gulls wheel in the hazy sky above the coast.
  - Add a faint wake foam trail and subtle bow wave splashes on both ships to sell their forward speed through the water.
  - Have tiny stand-in crewmen on the Gamo's foredeck visibly run to battle stations as she approaches.
- **s5** (4): Daylight on Speedy's port deck looking aft along the gun crews from the bow, Gamo's towering hull sliding 3.6 m inward on the left. On 'slammed alongside', the Gamo impacts with dust puffs, a camera jolt, and yardarm lines tangling in her shrouds; foreground gunner flinches and Cochrane glares from the stern. On 'fired', 16 Gamo guns ripple with bright muzzle flashes, smoke, and cannon booms (BROADSIDE pill), tearing alpha-masked shot holes with canvas puffs through Speedy's topsails above while flying balls clear the deck (OVER THE DECK pill). Frame the foreground gunner slightly lower or camera 0.2 m higher so his face stays above the 69% caption line as he grins up at the sails.
  - Shift the camera 0.2 m higher or slightly left after the broadside so the foreground gunner's head sits cleanly above the caption zone at 29.5-31.5 s.
  - Add floating wood splinters and drifting gunpowder haze across the deck after the broadside hits the topsails.
- **s6** (4): High-angle daylight view from above and astern of both ships locked alongside. On 'massed to board', red-capped Spanish crew crowd the Gamo's near rail. On 'pulled away', Speedy slides 11 m clear with white wake foam (PULLED AWAY pill); on 'fired into them', seven port guns fire white smoke puffs into the Gamo's crowded deck with cannon booms (FIRED pill); on 'closed again', Speedy surges back against the Gamo's side (CLOSED AGAIN pill) into a whip-pan smear.
  - Add a brief water-spray splash around Speedy's bow when she pulls away and closes again to emphasize the maneuver.
- **s7** (4): Daylight on Speedy's stern quarter looking forward past the ship's doctor standing nervously beside the binnacle and wheel, sweating with wide eyes. On 'every man across' and 'blackened their faces', three sailors dip into a soot pot in mid-ground (faces turning soot grey, BLACKENED FACES pill) and join Cochrane and the crew climbing the eleven-tread wooden boarding ladder over both rails onto the Gamo's deck. Complete the last boarder's climb over the rail before 'doctor' (41.0 s) as the camera pushes onto the doctor alone at the wheel with ONLY THE DOCTOR pill above him.
  - Have the final boarder clear the top of the boarding ladder 0.3 s earlier so the deck and ladder behind the doctor are completely empty when the ONLY THE DOCTOR pill appears at 41.0 s.

## Still open after the last review

Nothing.

## Ideas (not built)

- s9: Flash a tiny red impact ring on Speedy's hull at 52.0 s when the far aim line hits, to sharpen the contrast with the close miss at 53.5 s.
- s2: Keep HMS SPEEDY anchored to the mainmast rigging rather than above the sailor's head so it doesn't look like a character name tag.
- s5: Nudge the camera 0.2 m higher after the broadside so the foreground gunner's chin doesn't touch the caption text.

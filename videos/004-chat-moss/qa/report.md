# QA report: 004-chat-moss

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong story, pacing, and Rocket reveal, but needs fixes for clipped characters (s1, s4, s8), a pole blocking Stephenson (s5), stiff easel acting (s4), a 3.8 s empty tail after Rocket passes (s7), and a camera snap (s8).

Audio: Fast, clear narration matching the script; suspense music bed stays audible under voice, lifts for Rocket, and fades cleanly at 60 s. Whip swishes, bog squelches, table bangs, and train sounds land on beat with balanced -14.3 LUFS mix.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 2-2.7 s | s1 | picture | As the camera pushes in on the sinking navvy, Stephenson on the left is clipped by the left frame edge (half his face cut off at 2.00 s, whole face off-screen at 2.50 s while pointing). | Widen the end of s1 slightly or shift the camera target left so both Stephenson's pointing reaction and the sinking navvy remain inside the frame through 2.8 s. |
| r1-2 | medium | 21.4-22.4 s | s4 | acting | On "You would have to dig to the bottom", Francis Giles stands with both arms straight down at his sides instead of tapping or gesturing to the easel chart behind him. | Animate Giles raising his right arm to point at or tap the bottom of the red dashed line on the CHAT MOSS SECTION easel chart from 21.3 to 22.3 s. |
| r1-3 | low | 15-21.1 s | s4 | picture | A seated committee member on the left is partially clipped by the left frame edge at 15.00 s and again at 20.50-21.00 s. | Widen the s4 framing slightly at 15.0 s and 20.5-21.0 s so the seated member on the left stays completely inside the frame. |
| r1-4 | medium | 23-24.2 s | s5 | picture | A dark vertical foreground pole stands directly in front of George Stephenson, cutting across his chest at 23.00 s and bisecting his face at 23.50 s. | Move or remove the foreground vertical pole in s5 so it sits clear to the left or behind Stephenson, keeping his face and pointing arm unobstructed. |
| r1-5 | medium | 40-43.8 s | s7 | camera | After Rocket and its carriage exit the frame, the camera lingers for nearly 4 seconds on two largely static spectators on the plank stand while the cost pills appear, leaving the hero train out of view. | After Rocket passes the stand at 39.8 s, rise and pull the camera back to track Rocket steaming across the open moss from 40.0 to 43.8 s while displaying GILES: £270,000 and ACTUAL: £28,000. |
| r1-6 | medium | 45.5-46.6 s | s8 | camera | The camera plunges down the peat slice to 46.0 s (where THE BOTTOM pill is partially clipped at the bottom edge) and then abruptly snaps back up to the surface at 46.37 s. | Smooth the vertical camera arc in s8 so it glides down to 45.6 s and arcs smoothly back up to the surface mat by 46.6 s without snapping, and raise THE BOTTOM pill anchor to ~80% down so it is not clipped at the bottom edge. |
| r1-7 | medium | 51-52.7 s | s8 | picture | The red-shirted worker on the left is half-clipped by the left edge of the frame at 51.00 s and 52.50 s. | Widen the framing or shift the camera target slightly left at 51.0-52.6 s so the red-shirted worker on pattens stays completely inside the frame. |

Flight scores: s1 3, s2 5, s3 4, s4 3, s5 3, s6 4, s7 3, s8 3, s9 5

- **s1** (3): Continuous low-angle push-in over Chat Moss toward George Stephenson (left, green coat, black top hat, hands on hips) and a navvy with a spade (right, brown cap, overalls) standing on the finished gravel-and-rail line. At 0.85 s the navvy steps off the mat onto the dark peat; at 1.74 s ("soft") he sinks to his waist with wide eyes, sweat drop, and a mud ripple ring; at 2.05 s Stephenson turns and points at him. End the camera push slightly wider or target between them so both Stephenson's pointing reaction and the sinking navvy stay cleanly inside the frame through 2.8 s before whipping right into s2. Midground: wooden hut with smoking chimney, heather hummocks, cotton grass; back: yellow-green birches in golden haze. Pills: TOO SOFT above the navvy at 1.8 s. SFX: soft squelch at 1.7 s, whip swish at 3.1 s.
  - Keep Stephenson and the sinking navvy both framed together when Stephenson points at 2.05 s
  - Add a dark mud ripple ring and a few peat droplets around the navvy as he sinks on "soft"
  - Add a faint steam puff from the background hut chimney and subtle cotton-grass sway
- **s3** (4): High wide flight swooping down past the foreground wooden CHAT MOSS sign (left) toward a navvy probing the peat with a tall measuring rod. He pushes it down, lets go at waist height, and watches wide-eyed as it vanishes into the bog while 30 FT DEEP pops up at 11.0 s. Continue past him along the wooden plank to John Dixon (blue suit, brown hat) who steps off at 12.6 s ("slipped"), sinking to his chest with flailing arms and a sweat drop, while Locke runs down the plank behind him, kneels, and reaches an arm clearly down toward Dixon's shoulder (both faces toward camera). Dressing: survey flags, heather, cotton grass, birch scrub, golden sun. SFX: squelch at 13.0 s.
  - Have Locke extend his arm clearly down toward Dixon's shoulder to grab him as he kneels on the plank
  - Add a small mud splash ring where the measuring rod disappears and where Dixon steps off
- **s4** (3): Warm candlelit 1825 committee room with sash windows behind a long green-baize table. Start wide enough to include the seated committee members without clipping the left edge, with Francis Giles (maroon coat, glasses, mustache) standing on the right. Giles laughs on "mocked" (FRANCIS GILES pill), points at the map on "No engineer", and shakes his head on "senses" (IMPOSSIBLE pill) while seated members laugh and nod. Glide right toward the easel (CHAT MOSS SECTION) while keeping the adjacent seated member unclipped; from 21.3 to 22.4 s ("dig to the bottom"), Giles raises his right hand to tap the bottom of the red dashed line on the chart (DIG TO THE BOTTOM pill) before whipping out at 22.4 s. Dressing: wainscot, chandelier, fireplace, inkwells, paper stacks.
  - Animate Giles raising his arm to tap the bottom of the red dashed line on the easel chart on "dig to the bottom"
  - Widen framing slightly at 15.0 s and 20.5-21.0 s so seated members on the left are not clipped by the frame edge
  - Show Stephenson sitting sternly at the far end of the table in the opening wide view
- **s5** (3): Start on George Stephenson at the raised bank head pointing out into Chat Moss on "started" (22.7 s), with no pole between him and the camera. Pull back and up over the rails as navvies tip two earth wagons in sequence (24.9 s and 26.5 s), sending brown clods splashing and sinking into the bog. Glide low past the sinking spoil to the red-and-white striped level staff standing unmoved in the peat (NOT AN INCH pill on "rise" at 28.8 s), then drift right to two laughing locals in caps pointing at the bog on "Giles had been right". Golden light, huts and heather in background. SFX: wagon clank and wet bog splashes.
  - Move the foreground lamp/survey pole clear of Stephenson so it does not bisect his face at 23.0-24.0 s
  - Show two tip wagons tipping in sequence at 24.9 s and 26.5 s so "wagon after wagon" reads visually
- **s6** (4): From front right, swing gently left around a green-clothed board table on a plank deck in the bog, keeping all four worried top-hatted directors on the left and Stephenson on the right cleanly inside the frame. Directors shrug and facepalm on "ready to quit" (READY TO QUIT pill at 33.0 s). Stephenson glares determinedly toward the works, bangs the table twice with his fist (33.86 s and 34.2 s, loud thuds), and points right on "keep going" (KEEP GOING pill at 34.5 s). Transition out with a single white flash at 35.0 s into January 1830.
  - Widen the opening framing slightly at 31.0-32.0 s so the leftmost director and Stephenson are both unclipped
  - Add subtle head-shakes and paper rustle from the directors when Stephenson bangs the table
- **s7** (3): Low winter sun over Chat Moss, bunting strung over a plank stand with cheering spectators. Hold briefly as JANUARY 1830 pops up (35.5 s), then track alongside Stephenson's yellow-and-brass Rocket (ROCKET pill at 38.0 s) as Stephenson waves from the footplate, followed by the tender and the open maroon carriage of cheering directors (39.0-39.5 s). As the train clears the stand at 39.8 s, rise and pull back to follow Rocket steaming across the vast moss in the distance from 40.0 to 43.8 s while GILES: £270,000 (40.5 s) and ACTUAL: £28,000 (42.5 s) appear cleanly in the upper frame. SFX: steam chug, whistle, crowd cheer.
  - Pull the camera up and back after Rocket passes at 39.8 s to track the train steaming across the open moss during the cost comparison
  - Add rhythmic steam puffs from Rocket's chimney and valve glints as it crosses the bog in the distance
- **s8** (3): Cut-open museum diorama slice of Chat Moss on a dark stage: living moss on top, 30 ft of layered brown peat with buried wood and water pockets, clay at the base. Glide smoothly down the peat face as a glowing dashed line traces to a red cross at the base (30 FT OF PEAT at 44.5 s; THE BOTTOM placed cleanly above the bottom edge at 45.5 s), then arc smoothly back up to the surface by 46.6 s without snapping. Keep both workers (including the red-shirted worker on board pattens on the left) fully inside the frame as layers drop in on beat: HEATHER (47.0 s), BRANCHES (47.5 s), HURDLES (48.0 s), GRAVEL (50.0 s), RAILS (50.5 s). As Rocket rolls onto the rails at 53.0 s (LIKE A SNOWSHOE, WEIGHT SPREAD WIDE), glowing downward arrows spread across the peat beneath the mat.
  - Smooth the vertical camera arc down to 30 FT OF PEAT and back up to the surface mat without the snap at 46.37 s
  - Position THE BOTTOM pill slightly higher (around 80% down) so it is not clipped by the bottom edge at 45.5-46.0 s
  - Keep the left worker on board pattens completely inside the frame at 51.0-52.5 s
  - Add the glowing dashed depth line and red X at the bottom of the peat slice as planned in context.md

### Fixes after round 1

r1-1: widened the s1 end (fov 34, aim between Stephenson and the navvy, camera pulled back 1 m)
r1-2: moved the easel next to Giles (3.15, -0.75) so the tap on the chart is in reach
r1-3: s4 opening fov 44 and aim moved left; later legs fov 34
r1-4: moved the lamp pole at the bank head 7.4 m back, clear of Stephenson
r1-5: Rocket now eases to a stop at x = 7.5 in front of the stand (about 39.5 s); camera and the two sums re-aimed on it
r1-6: s8 dive shallower, drift 0.5 on the leg back up, THE BOTTOM pill raised
r1-7: s8 snowshoe man kept inside the frame (fov 38, aim and camera moved left)

## Round 2: fix

Round 2 fixes 5 of 7 prior issues, leaving s1, s3, s5, s6, s8, and s9 strong. One medium acting fault remains in s4 (Giles does not tap the easel on 'dig to the bottom'), plus minor framing/label polish.

Audio: Lively, clear narration matching the script with no garbled words. Suspense music bed sits cleanly under the voice throughout and fades at the end. Well-timed SFX for squelches, tipping earth, table bang, and trains; balanced -14.3 LUFS mix.

Last round's issues: r1-1 fixed (Stephenson is now fully inside the left frame edge at 2.00 s and 2.50 s while pointing.); r1-2 still (Francis Giles still stands with both arms straight down at his sides at 21.50 s and 22.00 s without tapping the easel chart.); r1-3 still (The leftmost seated committee member is still clipped at 15.00 s and 20.50-21.00 s.); r1-4 fixed (The foreground pole is moved clear of Stephenson at 23.00-23.50 s.); r1-5 fixed (Rocket now stops in front of the stand so the hero train remains in view during the cost pills.); r1-6 fixed (THE BOTTOM pill is unclipped and the camera rises smoothly back to the surface.); r1-7 fixed (The red-shirted worker on the left is now fully inside the frame at 51.00-52.50 s.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 21.4-22.4 s | s4 | acting | On 'You would have to dig to the bottom', Francis Giles stands with both arms straight down at his sides instead of tapping or gesturing to the easel chart behind him. | Animate Francis Giles's right arm to raise and tap or point at the CHAT MOSS SECTION easel chart beside him from 21.1 s to 22.3 s on 'You would have to dig to the bottom'. |
| r2-2 | low | 15-21 s | s4 | picture | A seated committee member on the left is partially clipped by the left frame edge at 15.00 s and again at 20.50-21.00 s. | Widen the s4 opening FOV to 48 and shift the opening and 20.5-21.0 s camera aim 0.3 m left so the leftmost seated committee member's face is fully inside the left frame edge. |
| r2-3 | low | 38-38.3 s | s7 | labels | The ROCKET pill at 38.00 s appears very small and tucked at the top-right edge of the frame. | Scale the ROCKET pill to match the other pills and anchor it above Rocket's yellow boiler at 38.0 s instead of at the top-right frame edge. |
| r2-4 | low | 7-7.3 s | s2 | labels | The MANCHESTER pill at 7.00 s overlaps Stephenson's chin and collar. | Raise the MANCHESTER pill anchor slightly above the mill town on the map at 7.0 s so it clears Stephenson's chin and collar. |

Flight scores: s1 5, s2 4, s3 5, s4 4, s5 5, s6 5, s7 4, s8 5, s9 5

- **s1** (5): 
  - Add subtle heat shimmer or morning mist wisps drifting low over the heather pools.
- **s2** (4): 
  - Offset the MANCHESTER pill anchor slightly above the mill town on the map so it never overlaps Stephenson's chin or collar.
  - Add a subtle ink-draw sound effect and tiny brass compass glint as the red route line traces across Chat Moss.
- **s3** (5): 
  - Add a small ripple ring on the bog pool surface around Dixon's waist as he sinks.
- **s4** (4): Continuous flight in the 1825 committee room. Camera opens wide (FOV 48, shifted 0.3 m left) showing all four seated committee members across the green-baize table without clipping the leftmost member, then pushes in to hold on rival engineer Francis Giles in his maroon coat on the right and the nearest seated member on the left. Middle-ground: long table with inkwells, quills, and paper stacks; easel with the CHAT MOSS SECTION chart directly beside Giles. Background: panelled wainscot, two tall sash windows with curtains, candle chandelier, and fireplace. Giles laughs on 'mocked', points at the map on 'No engineer', shakes his head on 'senses', and raises his right hand to tap the easel chart on 'You would have to dig to the bottom' (21.1-22.3 s). Pills: FRANCIS GILES, IMPOSSIBLE, DIG TO THE BOTTOM. Warm room light with subtle murmur and paper-tap SFX.
  - Animate Francis Giles's right arm raising to tap the CHAT MOSS SECTION easel chart on 'dig to the bottom'.
  - Widen the opening shot slightly so the leftmost seated committee member is never clipped by the left frame edge.
  - Add subtle flickering light from the fireplace and candle chandelier on the oak panelling.
- **s5** (5): 
  - Add a small mud-splash particle burst when each wagonload of earth hits the bog.
- **s6** (5): 
  - Add a gentle sway to the background navvies' hats as they turn back toward the works.
- **s7** (4): Continuous flight at the Chat Moss crossing in January 1830. Camera opens on the plank stand with cheering spectators under bunting flags (pill JANUARY 1830), then tracks alongside Rocket as it rolls in from the left with Stephenson laughing and waving on the footplate and directors cheering in the open maroon carriage. Rocket eases to a stop in front of the stand around 39.5 s, holding the locomotive, Stephenson, and spectators in frame while GILES: £270,000 and ACTUAL: £28,000 appear cleanly above. Anchor the ROCKET pill at full scale above the yellow boiler at 38.0 s. Golden low winter sun, chuffing steam, cylinder puffs, and crowd cheers.
  - Keep the ROCKET pill at full readable size and anchor it cleanly above the locomotive's boiler rather than tucked high in the top-right corner at 38.0 s.
  - Add a crisp brass-bell ring and extra cylinder steam puffs as Rocket eases to a stop.
- **s8** (5): 
  - Add subtle dust motes in the light beam above the cut-open museum diorama slice.
- **s9** (5): 
  - Add a subtle Doppler whoosh and overhead catenary wire glint as the modern passenger train speeds past.

### Fixes after round 2

r2-1: Giles at the easel: moved the easel to his side, tried tap (R and L) and point (L and R) on the chart; in stills at 21.3 to 22.3 s his arm still hangs (the room's actions on his arm do not show), left open for the user
r2-2: s4 opening fov 48, aim 0.3 m left; late legs fov 36, aim 0.3 m left
r2-3: ROCKET pill larger (0.062) and lower (above the boiler)
r2-4: MANCHESTER pill anchor raised 0.25 m

## Round 3: fix

Strong audio, pacing, and 3D toy-world storytelling across all 9 flights, but two medium issues remain: Giles's arms hang idle at 21.4 s (r2-1) and the IT FLOATS pill is clipped at the top edge at 55.0 s.

Audio: Fast, lively narrator matches the exact script with zero mispronunciations. Suspense music bed stays audible under the voice throughout and fades cleanly at the end. Wagon tips, table bangs, and Rocket steam/chug SFX land on beat at -14.3 LUFS.

Last round's issues: r2-1 still (Giles's arms still hang straight at his sides from 21.3 to 22.4 s on 'You would have to dig to the bottom'.); r2-2 still (The 15.00 s framing is clear, but the leftmost seated member's face is still half-clipped by the left edge at 20.50-21.00 s.); r2-3 fixed (The ROCKET pill at 38.00 s is now larger and cleanly positioned above the boiler.); r2-4 still (Raising the anchor 0.25 m moved the MANCHESTER pill up across Stephenson's mouth and chin at 7.00 s.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 21.4-22.4 s | s4 | acting | On 'You would have to dig to the bottom', Francis Giles stands with both arms straight down at his sides instead of tapping or gesturing to the easel chart behind him. | Ensure Francis Giles's left arm raises and points/taps the bottom of the Chat Moss section easel chart from 21.3 s to 22.4 s without being overridden by idle arm state. |
| r3-2 | low | 20.5-21.1 s | s4 | picture | A seated committee member on the left is partially clipped by the left frame edge at 15.00 s and again at 20.50-21.00 s. | Pan the late s4 camera target 0.3 m further left or widen fov from 36 to 42 between 20.0 s and 21.2 s so the leftmost seated committee member's head is not cut by the left edge. |
| r3-3 | low | 7-7.4 s | s2 | labels | The MANCHESTER pill at 7.00 s overlaps Stephenson's chin and collar. | Raise the MANCHESTER pill anchor another 0.35 m above Stephenson's top hat (or move it 0.3 m lower/right onto the Manchester town model) so it does not cover his mouth or chin at 6.9-7.3 s. |
| r3-4 | medium | 54.6-55.3 s | s8 | labels | At 54.6-55.2 s the IT FLOATS pill is clipped by the top edge of the frame, and at 52.5-54.0 s the WEIGHT SPREAD WIDE pill rides flush against the top edge. | Lower the vertical anchor of the WEIGHT SPREAD WIDE pill (52.5-54.0 s) and IT FLOATS pill (54.6-55.2 s) by 0.25 m (or pull the camera slightly back) so both pills sit cleanly inside the top safe margin instead of being clipped at the top edge. |
| r3-5 | low | 39-39.8 s | s7 | picture | As the camera tracks past the tender at 39.0-39.5 s, a seated director in the carriage is partially clipped by the right frame edge. | Widen fov slightly (by 3-4 degrees) or shift the tracking aim 0.3 m right between 38.8 s and 40.0 s so the rightmost director in the open carriage stays inside the right frame edge. |

Flight scores: s1 5, s2 4, s3 5, s4 3, s5 5, s6 5, s7 4, s8 4, s9 5

- **s1** (5): 
  - Add a faint splash of peat droplets when the navvy's boots break the moss surface at 1.5 s.
  - Add subtle rising steam from the background hut stovepipe.
- **s2** (4): Camera starts low over the wooden Liverpool town and ship on the committee table on 'You see', pushes up and back to frame George Stephenson leaning over the far side of the map as the red line draws across the brown Chat Moss blot, and settles on Manchester at 7.0 s. Foreground: Liverpool town, ship, and LIVERPOOL pill; middle: the map with 1825 pill over Chat Moss and Manchester mill town; back: Stephenson in green coat pointing along the route against wood-panelled wainscot. Warm window sunlight across the table. Raise the MANCHESTER pill anchor higher above Stephenson's top hat or offset it to the right over the Manchester town model so his face is completely clear at 7.0 s. Subtle paper and pencil-draw SFX.
  - Add a faint pencil-scratch sound as the red route line draws across Chat Moss.
  - Give Stephenson a subtle satisfied nod as the line reaches Manchester.
- **s3** (5): 
  - Add tiny bubbles rising around the sinking surveyor's waist at 13.5-14.5 s.
- **s4** (3): Camera starts wide on the warm wood-panelled committee room at 14.78 s, framing all seated members and Francis Giles standing beside his easel on the right, then pushes toward Giles from 16.5 s to 22.5 s while keeping the nearest seated member fully inside the left frame edge. Foreground: long green-clothed table with inkwells, quills, paper stacks, and water jug; middle: four seated committee members laughing and nodding, and Giles in burgundy coat and spectacles; back: sash windows with warm sunlight, fireplace, and the easel showing the 'CHAT MOSS SECTION' chart. Giles laughs on 'mocked', points at the map on 'No engineer', shakes his head on 'senses', and raises his left arm to tap/point directly at the bottom of the easel chart on 'You would have to dig to the bottom' (21.3-22.4 s). Pills FRANCIS GILES, IMPOSSIBLE, and DIG TO THE BOTTOM clear of faces. Room murmur and chart-tap SFX.
  - Have the seated committee members exchange amused glances and chuckles when Giles mocks the plan at 17 s.
  - Add a soft chalk-tap sound when Giles taps the Chat Moss section chart on 'dig to the bottom'.
- **s5** (5): 
  - Add a small puff of dust and peat splashes as each wagon tips at 24.95, 26.6, and 27.15 s.
- **s6** (5): 
  - Add a subtle tremble to the rolled map on the table when Stephenson bangs it twice at 33.86 and 34.2 s.
- **s7** (4): Camera starts at 35.17 s framing the bunting-draped track and cheering spectators on the plank stand under JANUARY 1830 pill, then tracks smoothly alongside Stephenson's yellow-and-brass Rocket, tender, and open maroon carriage from 37.5 to 43.8 s, widening slightly so both Stephenson on the footplate and all directors in the carriage stay fully inside the frame at 39.0-40.0 s. Foreground: drainage ditches and mileposts; middle: Rocket with working connecting rods, steam puffs, driver, Stephenson waving, and laughing directors in the carriage; back: spectators cheering on the stand, tar barrels, and winter birch trees under low golden sun. Pills ROCKET above boiler, GILES: £270,000 at 40.5 s, and ACTUAL: £28,000 at 42.5 s kept inside frame before the cut. Chugging, steam hiss, and cheering SFX.
  - Add brief sparks or a glowing ember glint at Rocket's firebox door as it passes.
  - Have the bunting flags flutter slightly in the train's slipstream.
- **s8** (4): Camera opens at 43.82 s on the dark-staged museum diorama cut-open slice of Chat Moss showing 30 FT OF PEAT and THE BOTTOM, then rises at 46.5 s to the bog surface as workers lay HEATHER, BRANCHES, HURDLES, GRAVEL, and RAILS, and pulls back slightly at 51.5-55.4 s as a worker on wooden pattens stands beside Rocket rolling across while blue and yellow arrows spread downward into the peat. Keep the camera pitched slightly higher or lower the anchor positions of WEIGHT SPREAD WIDE (52.5-54.0 s) and IT FLOATS (54.6-55.2 s) by 0.25 m so both pills sit cleanly below the top frame edge with full padding. Layer-building thuds and train-rumble SFX.
  - Add subtle bobbing/flexing motion to the woven hurdle mat as Rocket's wheels roll across at 53-55 s.
- **s9** (5): 
  - Add overhead catenary wire spark or subtle camera shake as the modern train rushes past at 59 s.

### Fixes after round 3

r3-1: skipped, Giles's arm still hangs after tap and point on both hands (not fixed, left open for the user)
r3-2: s4 late fov 42
r3-3: MANCHESTER pill raised to TOP + 0.8
r3-4: WEIGHT SPREAD WIDE and IT FLOATS pills lowered 0.35 m
r3-5: s7 fov 44 at the tender pass

## Still open after the last review

- r3-1 (medium) 21.4 s s4 acting: On 'You would have to dig to the bottom', Francis Giles stands with both arms straight down at his sides instead of tapping or gesturing to the easel chart behind him.
- r3-2 (low) 20.5 s s4 picture: A seated committee member on the left is partially clipped by the left frame edge at 15.00 s and again at 20.50-21.00 s.
- r3-3 (low) 7 s s2 labels: The MANCHESTER pill at 7.00 s overlaps Stephenson's chin and collar.
- r3-4 (medium) 54.6 s s8 labels: At 54.6-55.2 s the IT FLOATS pill is clipped by the top edge of the frame, and at 52.5-54.0 s the WEIGHT SPREAD WIDE pill rides flush against the top edge.
- r3-5 (low) 39 s s7 picture: As the camera tracks past the tender at 39.0-39.5 s, a seated director in the carriage is partially clipped by the right frame edge.

## Ideas (not built)

- s2: Add a faint pen-scratch sound effect as the red route line draws from Liverpool to Manchester across the map.
- s7: Add a celebratory brassy swell or steam whistle chirp right as Rocket enters the frame at 37.5 s.
- s5: Add a subtle squelch SFX layered under the wagon-tip thud as the earth sinks into the wet peat.
- s7: Add a faint cheering crowd swell peaking right as Rocket comes to a stop in front of the stand.
- s1: Add a tiny ripple ring in the mud around the sinking navvy's knees to emphasize how wet the bog is.
- s9: Have the modern worker glance down at the solid wooden boardwalk and tap it with his foot before waving at the train.

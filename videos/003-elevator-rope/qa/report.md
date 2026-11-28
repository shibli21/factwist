# QA report: 003-elevator-rope

Reviewer: agy gemini-4-hydrogen-medium. 4 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong toy-world look and clear X-ray reveal, but blocked by 'Elijah' mispronunciation, s5 losing Otis and the crowd during key beats, s7 pushing past the lift into an empty hall, and clipped pills/heads in s1-s6.

Audio: Narration is crisp and well-leveled (-14.3 LUFS) except 'Elisha' is spoken as 'Elijah' at 14.3 s. Suspense music sits nicely under speech and swells at the drop. Crate crash, steam, laugh, clank, and whip swish land well.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | high | 14.2-15 s | s4 | narration | The narrator says 'Elijah Otis' instead of 'Elisha Otis', conflicting with the on-screen caption 'Elisha Otis' and the script. | Re-record or patch the word 'Elijah' at 14.2-14.7 s to pronounce 'Elisha' clearly while keeping the same timing. |
| r1-2 | medium | 0.5-2.5 s | s1 | camera | As the camera drops down the tower, Otis's head is clipped at the top edge at 0.5 s and the frame shows only empty wooden cross-braces from 1.0 to 2.2 s without showing the crowd below. | Start s1 slightly wider and higher so Otis stays framed on the platform until 1.2 s, then tilt/pull down at a steeper angle revealing the upturned crowd around the tower base before landing on the axe-man at 2.8 s. |
| r1-3 | medium | 7-7.5 s | s2 | labels | The '5 OR 6 STOREYS' pill appears clipped at the top-right edge at 7.0 s, while the '1854' pill drifts down below the captions to the bottom edge. | Anchor '5 OR 6 STOREYS' 8% lower and 6% inward from the top-right corner at 7.0 s, and fade out '1854' at 6.2 s before the upward tilt. |
| r1-4 | medium | 8.5-9.2 s | s3 | acting | The porter climbing the stairs faces away with his head partially behind the stair railing and is clipped on the left edge at 9.0 s, never turning to shrug on 'stairs'. | Keep the camera slightly wider on the staircase from 8.2 to 9.4 s and turn the porter toward the camera at 8.8 s so his shrug is clearly visible. |
| r1-5 | medium | 11-11.8 s | s3 | picture | On the upper warehouse floor, the loader's head is clipped off by the top edge of the frame at 11.0-11.5 s. | Aim the camera 0.5 m higher or widen FOV slightly from 10.8 to 11.8 s so the loader's full head and gasping reaction stay inside the top margin. |
| r1-6 | medium | 14-18.6 s | s4 | picture | The 'E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.' wall sign is clipped on the right edge (14.0-16.5 s) and left edge (17.0 s), Otis shows the back of his head at 17.0 s, and he is half-cropped at the left edge at 18.5 s. | Pull the camera back 0.8 m from 13.5 to 18.5 s so the full Yonkers sign fits cleanly, and keep Otis in three-quarter profile at the lectern at 17.0-18.3 s before pushing to the factory owner. |
| r1-7 | low | 20-21.5 s | s4 | acting | The factory owner gestures and speaks toward empty space on the right instead of toward Otis or the model hoist. | Flip the factory owner's facing and pointing gesture toward the left (toward Otis and the bench model) from 19.8 to 21.8 s. |
| r1-8 | medium | 26.8-29 s | s5 | picture | White steam from the foreground smokestack rises directly in front of the hoist and obscures Otis as he rides up from 27.0 to 28.5 s. | Shift the steam engine 1.2 m further right or angle the camera slightly left from 25.5 to 29.0 s so the steam plume rises beside the tower without blocking Otis. |
| r1-9 | high | 31.4-32.2 s | s5 | camera | The camera whips 66 deg/s across empty floor tiles and a velvet stanchion from 31.5 to 32.0 s, creating a full second of motion-blurred empty floor. | Stage the factory owner closer to the hoist drum/axe-man in depth so the camera pushes past the owner to the axe-man between 31.0 and 32.5 s with turn rate under 15 deg/s. |
| r1-10 | high | 33.8-34.7 s | s5 | story | During 'The crowd screamed' (33.8-34.7 s), no crowd is visible in frame—only the empty lower tower braces and the axe-man's side at the bottom-right corner. | Angle the 33.8-34.7 s leg wider left toward the barrier so the screaming, flinching crowd fills the left half of the frame while the tower sits on the right. |
| r1-11 | high | 35-37.5 s | s5 | camera | During 'The platform dropped a few inches, and stopped dead' (35.0-37.4 s), Otis and the platform are clipped off the top of the frame (completely gone by 36.0 s) and the 'A FEW INCHES' pill is clipped at the top-right at 37.0 s. | Tilt the camera higher on the 35.0-37.2 s leg so the platform, Otis waving, and the 'A FEW INCHES' pill remain centered in the upper-middle third of the frame. |
| r1-12 | low | 44.5-45.2 s | s6 | labels | The 'SLACK' pill drifts into the top-left corner and is clipped by the top edge at 44.5-45.0 s. | Keep the 'SLACK' pill anchored 10% below the top edge next to the slack rope at 44.2-45.2 s. |
| r1-13 | high | 51.8-53.8 s | s7 | story | During 'got its first safe passenger lift' (52.0-53.8 s), the lift and passenger leave the frame and the camera pushes into an empty hallway with a blue ball on a pedestal; the 'FIRST SAFE PASSENGER LIFT' pill also clips at the top-right at 53.5 s. | End the s7 push aimed directly at the occupied brass-grille passenger lift rising in the shaft from 51.8 to 53.8 s, keeping the 'FIRST SAFE PASSENGER LIFT' pill centered in the upper third. |

Flight scores: s1 3, s2 3, s3 3, s4 3, s5 2, s6 4, s7 2, s8 5

- **s1** (3): Crystal Palace look-ahead (0.00-4.21 s), Glossy Toy 3D look, 9:16 vertical. Start at 0.0 s medium-close on Elisha Otis (navy suit, top hat) waving on the raised wooden hoist platform in front of the 'CRYSTAL PALACE / INDUSTRY OF ALL NATIONS' banners, keeping his full hat inside the top margin until 1.2 s. Pull back and tilt smoothly down along the toothed oak rails from 1.2 to 2.6 s so the upturned crowd behind velvet stanchions fills the lower-left while the tower stays framed. Push past the crowd from 2.6 to 4.21 s onto the assistant in blue overalls and cap by the winding drum raising a gleaming axe on 'only rope cut.' Warm sunlit glass-hall lighting; suspense bed + subtle axe-raise metallic sheen.
  - Add a wider upturned crowd cluster at the base of the tower visible as the camera tilts down.
  - Have the axe-man raise the axe cleanly against a contrasting background pillar so its silhouette reads instantly.
- **s2** (3): New York street, 1854 (4.21-8.20 s), Glossy Toy 3D look, 9:16 vertical. Begin at 4.21 s pushing forward along the cobbled street past brick storefronts ('HARDWARE', 'PRINTER') and striped awnings while a top-hatted passer-by walks along the pavement; pop the '1854' pill cleanly in the upper-middle at 4.8 s and fade it out by 6.2 s. From 6.0 to 8.20 s, crane smoothly upward along a full row of five- and six-storey brick facades with chimneys and a distant church spire against the blue sky, popping '5 OR 6 STOREYS' with generous top-right padding at 7.1 s. Bright daytime sunlight.
  - Show a distant church spire rising above the 5-6 storey brick rooflines to emphasize height.
  - Add horse-drawn cart or more street-level pedestrians to liven the 1854 sidewalk.
- **s3** (3): Brick warehouse cutaway (8.20-13.51 s), Glossy Toy 3D look, 9:16 vertical. Start at 8.20 s framed on the wooden staircase as the porter carrying a sack turns toward the camera and shrugs clearly on 'more stairs' (8.8 s). Push right and slightly back from 9.2 to 10.6 s to the two workers in front of the 'HOIST · KEEP CLEAR' sign shaking their heads on 'nobody trusted a hoist.' Tilt up from 10.6 to 11.6 s keeping the upper-floor loader's full head inside the top margin as he gasps and the rope snaps at the overhead wheel on 'Ropes snapped.' Track down with the falling crate-loaded platform as it smashes through the floor hatch at 12.4 s and crashes onto the ground floor in a dust cloud at 12.8 s. Golden side-light; rope-snap twang and heavy wood crash SFX.
  - Make the 'HOIST · KEEP CLEAR' sign sharp and readable behind the two shaking-head workers.
  - Add flying splintered wood planks and dust puffs lingering as the platform hits the ground floor.
- **s4** (3): Otis's Yonkers workshop (13.51-22.20 s), Glossy Toy 3D look, 9:16 vertical. Start at 13.51 s pulled back 0.8 m further so the full 'E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.' sign sits cleanly above Otis at his workbench with the sparkling miniature safety hoist on the left. Push gently toward Otis as he walks to the order lectern in three-quarter profile (never full back-of-head) on 'Almost nobody bought one' (17.5 s), popping 'FEW BUYERS' cleanly above the ledger. From 18.5 to 22.20 s, push past Otis (kept in frame until 18.8 s) onto the factory owner by the anvil laughing and pointing left toward Otis and the model on 'When a rope breaks, he said, everything falls.' Warm workshop light; chuckle SFX.
  - Add subtle brass filings or workshop tools on the workbench near the miniature hoist model.
  - Have the factory owner point directly at Otis's miniature model while laughing so the mockery connects visually.
- **s5** (2): Crystal Palace demonstration (22.20-39.27 s), Glossy Toy 3D look, 9:16 vertical. High wide entry at 22.20 s showing 'CRYSTAL PALACE' banner, crowd, and hoist; pop 'NEW YORK 1854' at 25.0 s as camera pushes down to Otis stepping onto the platform. Position the steam engine further right so its steam plume rises clear of Otis as the platform rises (27.5-29.3 s). Push left to the upturned crowd (29.5 s) and factory owner staged near the barrier corner shouting upward (31.0 s). Push smoothly in depth (under 15 deg/s turn) to the axe-man at the drum striking the rope (32.5-33.6 s), then angle wider left on 'The crowd screamed' (33.8-34.7 s) so the flinching crowd fills the left half. Tilt high onto the platform on 'dropped a few inches, and stopped dead' (34.8-37.4 s) keeping Otis waving and the 'A FEW INCHES' pill centered in the upper-middle third. End pushing onto the factory owner's shocked open mouth (37.7-39.2 s). Steam chug, axe chop, crowd scream, metallic clank, gasp SFX.
  - Add waving hats and cheering arms in the crowd from 36.5 s onward.
  - Keep Otis visible waving from the locked platform while the 'A FEW INCHES' pill pops beside him.
- **s6** (4): X-ray mechanism reveal (39.27-50.97 s), Glossy Toy 3D look, 9:16 vertical. Keep the existing glowing cyan wireframe platform, bright white rope, orange four-leaf wagon spring, and red iron catches against the deep navy grid. Push smoothly into the bent spring ('WAGON SPRING', 'TIGHT ROPE'), hold 10% top margin on the 'SLACK' pill at 44.5 s as the rope goes slack and the spring snaps flat, track right onto the catches slamming into the saw-toothed rails with sparks at 48.0 s, and pull back to frame the full locked platform ('LOCKED' and 'FALLING SETS THE BRAKE' kept clear of top/bottom edges) at 49.0-50.97 s.
  - Add a subtle pulsing glow along the saw-toothed rails as the catches lock in.
- **s7** (2): Broadway, 1857 (50.97-53.85 s), Glossy Toy 3D look, 9:16 vertical. Start at 50.97 s outside the grand multi-storey lobby with '1857' pill on the left, then push straight toward and hold on the ornate brass-grille passenger lift rising smoothly in the center-right of the frame with a smiling passenger inside from 51.5 to 53.85 s. Keep the 'FIRST SAFE PASSENGER LIFT' pill centered in the upper third with 8% margin so it never clips at the right edge.
  - Add a small 'E. V. HAUGHWOUT & CO.' brass plaque above the elevator entrance.
  - Include two passengers smiling behind the brass grille as the lift rises smoothly.

### Fixes after round 1

r1-1: skipped, narration says Elijah for Elisha; no new narration request allowed in the finish brief, reported to the orchestrator
r1-2: rebuilt the hook as one push from the crowd side (camera left of the tower: Otis at top, crowd and axe-man below), wider start so the hat stays in frame
r1-3: 5 OR 6 STOREYS anchor moved down and inward; 1854 pill now ends at 6.3 s
r1-4: warehouse first legs widened to fov 46 so the stairs and porter stay inside the frame (porter turn left as is)
r1-5: warehouse pull-back widened (fov 46/44) and aimed 0.5 m higher so the loader's head stays in frame
r1-6: workshop camera pulled back about 0.9 m and widened (fov 40) so the sign fits
r1-7: skipped, the owner points at the bench model (left) and at the floor; staging unchanged
r1-8: engine-side camera moved to z 6.5 and higher so the steam plume does not cover the tower
r1-9: owner moved to the front right (3.1, 4.6) so owner and axe-man are on one line in depth: the push runs past the owner to the axe, turn under 50 deg/s
r1-10: wide at 35.0 uses fov 46 so crowd, tower and axe-man are all in; owner/crowd re-aimed
r1-11: wide held from 35.0 to 37.3 with the platform, Otis and the pill in the upper middle
r1-12: SLACK pill anchored 0.4 m lower
r1-13: Broadway aim now rises with the car (to y 6.8) and fov widens so the lift and pill stay in frame
scene prompts s1..s8: hook, street, warehouse, workshop, hall, Broadway rebuilt as above; reveal and today kept

## Round 2: fix

8 of 13 round-1 issues are fixed, but 2 high issues ("Elijah" narration, missing crowd on "screamed") and 5 medium issues (workshop framing, porter shrug, missing hook crowd, clipped `TODAY` pill, clipped passenger at 56.5 s) remain.

Audio: Narrator is fast and clear, but still says "Elijah Otis" instead of "Elisha Otis" at 14.2 s. Suspense music bed sits cleanly under the voice, and warehouse crash, steam, crowd scream, and brake-catch SFX are crisp and well-balanced at -14.3 LUFS.

Last round's issues: r1-1 still (Still says "Elijah Otis" at 14.2 s.); r1-2 fixed (Otis's hat is no longer clipped at 0.5 s and the axe-man is visible below, though the crowd is still missing on the left.); r1-3 fixed (`5 OR 6 STOREYS` fits cleanly at 7.0 s and `1854` ends before hitting the bottom edge.); r1-4 still (Porter still faces away behind the stair railing and never turns to shrug on "stairs".); r1-5 fixed (Loader's head stays inside the frame at 11.0-11.5 s.); r1-6 still (Wall sign still clips on right (14.0-16.5 s) and left (17.0-18.0 s), Otis shows the back of his head at 17.0 s, and is half-cropped at 18.5 s.); r1-7 fixed (Owner points left toward the workbench/Otis rather than empty space on the right.); r1-8 fixed (Steam plume no longer obscures Otis or the hoist at 27.0-28.5 s.); r1-9 fixed (Camera pushes smoothly past the owner toward the axe-man instead of whipping across empty floor.); r1-10 still (No crowd is visible during "The crowd screamed" (33.8-34.26 s).); r1-11 fixed (Otis, the platform, and `A FEW INCHES` stay cleanly in frame from 35.0 to 37.4 s.); r1-12 still (`SLACK` pill still clips at the top-left edge at 44.5-45.0 s.); r1-13 fixed (The 1857 lift, passengers, and `FIRST SAFE PASSENGER LIFT` pill stay cleanly in frame through 53.5 s.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | high | 14.2-15 s | s4 | narration | The narrator says 'Elijah Otis' instead of 'Elisha Otis', conflicting with the on-screen caption 'Elisha Otis' and the script. | Re-record or patch the narration from 13.66 to 17.08 s so the narrator clearly pronounces "Elisha Otis" instead of "Elijah Otis". |
| r2-2 | medium | 8.5-9.5 s | s3 | acting | The porter climbing the stairs faces away with his head partially behind the stair railing and is clipped on the left edge at 9.0 s, never turning to shrug on 'stairs'. | In `places/street.js` (WAREHOUSE spot), rotate the porter 45 degrees toward the camera at the top stair landing at 9.1 s and play a shrug animation on "stairs" (9.2 s). |
| r2-3 | medium | 14-18.8 s | s4 | picture | The 'E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.' wall sign is clipped on the right edge (14.0-16.5 s) and left edge (17.0 s), Otis shows the back of his head at 17.0 s, and he is half-cropped at the left edge at 18.5 s. | In `places/workshop.js`, widen the camera fov to 48 or pull back 1.0 m so the full `E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.` sign stays inside the frame from 13.6 to 18.5 s, keep Otis in 3/4 profile facing the lectern at 17.0 s, and pan right slightly earlier so Otis is not half-cropped at the left edge at 18.5 s. |
| r2-4 | high | 33.8-34.6 s | s5 | story | During 'The crowd screamed' (33.8-34.7 s), no crowd is visible in frame—only the empty lower tower braces and the axe-man's side at the bottom-right corner. | In `places/hall.js` (visit 5), widen the camera to fov 50 and aim left-center by 33.75 s so the screaming crowd behind the left velvet rope is clearly visible during "The crowd screamed" (33.78-34.26 s). |
| r2-5 | low | 44.5-45.2 s | s6 | labels | The 'SLACK' pill drifts into the top-left corner and is clipped by the top edge at 44.5-45.0 s. | In `places/reveal.js` (or `labels.js`), shift the `SLACK` pill anchor 0.35 m to the right and 0.25 m lower so its left and top edges stay cleanly inside the frame at 44.5-45.0 s. |
| r2-6 | medium | 2-2.8 s | s1 | story | During "high above a crowd" (1.8-2.8 s), no crowd is visible anywhere in the frame—only empty floor, display cases, and the axe-man at the drum. | In `places/hall.js` (visit 1), place 6-8 crowd stickmen behind the left velvet rope barrier in view of the downward flight so the crowd is visible on "high above a crowd" (1.8-2.8 s). |
| r2-7 | medium | 54-54.8 s | s8 | labels | The `TODAY` pill is clipped by the top edge of the frame at 54.0-54.5 s. | In `places/today.js`, lower the `TODAY` pill anchor by 0.35 m so the pill sits cleanly below the top frame edge at 54.0-54.5 s. |
| r2-8 | medium | 56.5-56.8 s | s8 | picture | As the camera pushes toward the rail brake at 56.5 s, the panicking passenger is half-clipped off the left edge of the frame. | In `places/today.js`, delay the downward-right push by 0.2 s or widen fov to 48 at 56.3-56.7 s so the panicking passenger is not half-cropped at the left edge at 56.5 s. |

Flight scores: s1 4, s2 5, s3 3, s4 2, s5 3, s6 4, s7 5, s8 3

- **s1** (4): Vertical 9:16 glossy 3D toy world in the Crystal Palace hall (warm sunbeams, checkered floor, brass stanchions with red velvet ropes). Camera starts at 0.0 s in a medium-wide high angle on Elisha Otis (navy suit, top hat) standing on the raised oak hoist platform at the top of the 12.5 m tower, waving on "stood". From 1.0 to 3.8 s, push smoothly downward and slightly right past the cross-braces, keeping a cluster of 6-8 upturned crowd stickmen visible behind the left velvet rope barrier on "high above a crowd" (1.8-2.8 s), and landing on the axe-man (blue overalls, cap) raising his axe beside the winding drum and taut rope on "only rope cut" (3.0-4.0 s). Subtle hall murmur and rope creak.
  - Place 6-8 spectators along the left velvet rope barrier so "high above a crowd" reads clearly in the downward push.
  - Add a faint glint or raised-axe anticipation pose on the axe-man at 3.2 s.
- **s2** (5): 
  - Have the `1854` pill fade out by 5.7 s so it never drifts below the caption line at 6.0 s.
- **s3** (3): Vertical 9:16 glossy 3D toy warehouse cut open like a doll's house, golden sunlight slanting in. Camera starts at 8.2 s on the wooden stairs at fov 46, following a porter carrying a sack who reaches the top landing, turns 45 degrees toward the camera (clear of the railing), and shrugs on "stairs" (9.2 s). Camera pushes right to two worried workers shaking their heads by the shaft on "nobody trusted" (10.0 s), then pulls back and tilts up to the 3rd-floor loaded hoist and roof wheel as the rope snaps on "snapped" (11.5 s), tracking the falling platform as it bursts through the floor-1 hatch and crashes into a dust cloud at 12.74 s. Crisp rope-snap, splintering wood, and thud SFX.
  - Turn the porter toward the camera at the top landing at 9.2 s for a clear shrug on "stairs".
  - Add small dust motes floating in the warehouse sunbeams before the crash.
- **s4** (2): Vertical 9:16 glossy 3D toy workshop in Yonkers, warm wood walls, wood shavings on the floor, workbench in foreground. Camera starts at 13.52 s wide enough (fov 48) so the entire `E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.` wall sign fits with margin on both sides. Otis stands behind the bench demonstrating the tabletop model hoist with sparks on "safety brake" (15.5 s), then steps right toward the order lectern on "Almost nobody bought one" (17.4-18.5 s) in 3/4 profile facing the lectern (never showing the back of his head or clipping the left edge) as the red `FEW BUYERS` pill pops above the lectern. Camera pushes right to the factory owner (brown suit, grey top hat, moustache, glasses) laughing and pointing left toward the model hoist on "everything falls" (19.0-21.9 s). Warm workshop ambience and light chuckles.
  - Frame the full `E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.` sign inside the shot from 13.6 to 18.5 s.
  - Keep Otis facing 3/4 toward camera or the model hoist instead of turning his back at 17.0 s.
- **s5** (3): Vertical 9:16 glossy 3D Crystal Palace hall. Keep the wide opening (22.2-29.0 s) as Otis steps onto the platform (`NEW YORK 1854` pill) and the steam engine hauls him up, and keep the push past the shouting factory owner (31.0-32.5 s) to the axe-man striking the rope (33.0-33.6 s). At 33.7 s, widen rapidly to fov 50 and aim left-center on "The crowd screamed" (33.78-34.26 s) so at least 10-15 gasping crowd stickmen behind the left velvet rope are clearly in frame alongside the lower tower and axe-man. Hold wide as the platform drops a few inches with sparks and stops dead (35.0-37.3 s) with Otis waving and `A FEW INCHES` centered above, then push smoothly down-right to center the factory owner's open-mouthed shock face cleanly inside the lower-middle frame (38.0-39.2 s). Crowd gasp, axe chop, metallic clank, and cheer SFX.
  - Pull the camera wider or aim slightly left at 33.8-34.5 s so the screaming crowd is clearly visible on "The crowd screamed".
  - Keep the factory owner's shocked face clear of the bottom-right corner at 38.5 s.
- **s6** (4): Vertical 9:16 glowing cyan/amber x-ray stage over a dark navy grid. Keep the exact camera push from the bent wagon spring (`WAGON SPRING`, `TIGHT ROPE` pills) to the slackening rope (`SLACK` pill shifted inward and down by 8% so its left rim stays cleanly inside the frame at 44.5-45.0 s), the spring snapping flat, and the orange iron catches slamming into the saw-toothed rails with bright sparks (`CATCHES`, `LOCKED`, `FALLING SETS THE BRAKE` pills). Crisp spring-snap and metallic lock SFX.
  - Shift the `SLACK` pill 8% right and down so it never touches the top-left frame edge at 44.5-45.0 s.
  - Keep the `FALLING SETS THE BRAKE` pill 5% lower at 50.5 s for cleaner top margin.
- **s7** (5): 
  - Add a subtle warm interior glow or gentle dust sparkle as the 1857 lift rises.
- **s8** (3): Vertical 9:16 glossy 3D modern glass-and-steel elevator cab. Start at 53.85 s on the passenger inside the cab with the `TODAY` pill anchored lower so its full border sits cleanly inside the top margin (54.0-55.2 s). Hold the passenger centered as they gasp and brace on "Start to fall" (55.8-56.4 s), then push down-right from 56.4 to 57.5 s at a slightly wider fov so the passenger exits cleanly rather than sitting half-clipped at 56.5 s, landing tight on the red safety block clamping the steel guide rail with sparks and the `GRABS THE RAILS` pill above the bottom edge. Modern elevator hum, alarm chime, and heavy clamp SFX.
  - Lower the `TODAY` pill anchor so it sits cleanly below the top frame edge at 54.0-54.5 s.
  - Start the downward push slightly later or wider so the panicking passenger is not half-clipped on the left at 56.5 s.

### Fixes after round 2

r2-1: skipped, narration "Elijah" (no new narration request allowed; reported)
r2-2: porter starts climbing at 6.7 s at speed 2.0 so he is at the top by the word "stairs"; he turns toward the camera before the shrug
r2-3: workshop fov 48/46/44 and Otis arrives at the ledger facing yaw 0.5 (not away)
r2-4: hall: hand close-up ends at cut2+0.08, the wide (fov 46, aimed left of the tower so the crowd is in) lands at 34.3 s
r2-5: SLACK pill moved 0.35 m right and lower
r2-6: hook starts at fov 46, aim lower, so Otis at the top and the crowd below are both in frame
r2-7: TODAY pill anchor lowered to y 8.9
r2-8: today mid point fov 48 so the passenger is not cropped

## Round 3: fix

Round 3 fixes r2-2, r2-4, r2-5, and r2-7, leaving r2-1 ('Elijah Otis'), r2-3 (workshop framing), r2-6 (missing crowd at 2 s), r2-8 (clipped passenger at 56.5 s), and one new 32 s camera block.

Audio: Clear, energetic narration and well-balanced suspense music bed with timely SFX (rope snap, crash, laugh, steam, axe chop, crowd gasp, metallic lock), except the narrator still says 'Elijah Otis' instead of 'Elisha Otis' at 14.2 s.

Last round's issues: r2-1 still (Narrator still says 'Elijah Otis' at 14.2 s while the caption reads 'Elisha Otis'.); r2-2 fixed (Porter now reaches the top of the stairs and turns toward the camera to shrug on 'stairs' at 9.0 s without being clipped.); r2-3 still (Wall sign is still clipped on the right (14.0-16.5 s) and left (17.5-18.0 s), Otis still shows the back of his head at 17.0 s, and Otis is still half-cropped at the left edge at 18.5 s.); r2-4 fixed (Front rows of the gasping crowd are now clearly visible in the bottom-left during 'The crowd screamed' at 34.0-34.5 s.); r2-5 fixed ('SLACK' pill is now cleanly positioned below the top edge at 44.5-45.0 s.); r2-6 still (At 2.0-2.5 s ('above a crowd'), the crowd is still completely out of frame, showing only empty floor, display cases, and the axe-man.); r2-7 fixed (In final.mp4 at 54.0-54.5 s, the 'TODAY' pill sits cleanly inside the top edge of the frame without clipping.); r2-8 still (Panicking passenger in the teal shirt is still half-clipped off the left edge at 56.5 s.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | high | 14.2-15.2 s | s4 | narration | The narrator says 'Elijah Otis' instead of 'Elisha Otis', conflicting with the on-screen caption 'Elisha Otis' and the script. | Regenerate or punch-in the narration line at 13.66-17.08 s so the voice clearly pronounces 'Elisha Otis' instead of 'Elijah Otis'. |
| r3-2 | medium | 2-2.8 s | s1 | story | During "high above a crowd" (1.8-2.8 s), no crowd is visible anywhere in the frame—only empty floor, display cases, and the axe-man at the drum. | Widen or angle the s1 flight at 1.8-2.8 s (pull the mid waypoint back and aim slightly left toward the front barrier) so the front rows of the crowd remain visible in the bottom-left while pushing toward the axe-man at the drum. |
| r3-3 | medium | 14-18.5 s | s4 | picture | The 'E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.' wall sign is clipped on the right edge (14.0-16.5 s) and left edge (17.0 s), Otis shows the back of his head at 17.0 s, and he is half-cropped at the left edge at 18.5 s. | Pull the s4 camera back ~0.8 m (or widen FOV to 50) at 14.0-18.5 s so the full 'E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.' sign fits inside the frame, keep Otis in 3/4 profile facing toward the camera at 17.0 s, and shift the 18.5 s framing left so Otis is not cropped at the left edge. |
| r3-4 | medium | 32-33.6 s | s5 | camera | During the swing from the shouting factory owner to the axe-man (32.0-33.6 s), the factory owner's top hat and head block the left half of the frame at 32.0-32.5 s, and the camera swings past the axe-man before the rope cut settles at 33.5 s. | Move the 32.0-33.5 s s5 camera path ~0.6 m further back or to the right of the factory owner so his top hat does not block the lens at 32.0-32.5 s, and hold the aim on the axe-man striking the rope through 33.6 s before pulling back to the wide crowd shot. |
| r3-5 | medium | 56.5-56.8 s | s8 | picture | As the camera pushes toward the rail brake at 56.5 s, the panicking passenger is half-clipped off the left edge of the frame. | Shift the 56.5 s s8 camera aim 0.35 m to the left (or widen FOV to 52 at the mid waypoint) so the panicking passenger stays completely inside the left edge of the frame as the camera pushes toward the red rail brake. |

Flight scores: s1 4, s2 5, s3 5, s4 3, s5 4, s6 5, s7 5, s8 4

- **s1** (4): Continuous vertical 9:16 camera flight inside the sunlit Crystal Palace hall. Start at 0.0 s in a high-angle wide shot framing Elisha Otis in a navy suit and top hat standing on the raised wooden platform at the top of the 12.5 m oak tower, with the 'CRYSTAL PALACE / INDUSTRY OF ALL NATIONS' sign on the left and the crowd in top hats and caps along the bottom foreground. From 1.5 to 3.0 s, push down and slightly right at FOV 46-48, keeping the front rows of the upturned crowd visible in the bottom-left while framing the axe-man in overalls and blue cap raising the axe beside the rope drum on the right on 'only rope cut' (3.0-4.0 s). Glossy 3D toy materials, warm sunbeams through the glass barrel vault, faint crowd murmur and suspense music bed.
  - Keep the front row of the crowd visible in the bottom-left during the 1.8-2.8 s push toward the drum.
  - Add subtle rising steam wisps from the boiler stack in the background on the right.
- **s2** (5): 
  - Add a subtle horse-drawn cart or carriage wheel passing in the background street depth for extra 1854 life.
- **s3** (5): 
  - Add lingering sawdust/flour dust motes drifting in the golden window light after the platform crashes through the hatch.
- **s4** (3): Continuous flight inside Otis's warm wooden Yonkers workshop. Start at 13.52 s pulled back (~0.8 m wider than current, FOV 50) so the full 'E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.' wall sign is completely inside the frame above the workbench with the miniature hoist model and wagon spring. Otis stands behind the bench in a navy suit, gesturing to the model brake on 'safety brake in Yonkers'. At 16.5-18.5 s, pan gently right as Otis walks in 3/4 profile facing toward the camera to the wooden ledger stand; keep him fully inside the left edge when the 'FEW BUYERS' pill pops up on 'Almost nobody bought one'. At 18.6-22.0 s, push onto the mocking factory owner in brown suit, grey top hat, glasses, and moustache standing by the anvil, laughing and pointing dismissively on 'When a rope breaks, he said, everything falls.' Wood shavings on the plank floor, warm window sunlight, clear 'Elisha Otis' voiceover, chuckle and anvil ambience.
  - Frame the full 'E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.' wall sign without clipping at 14.0-18.5 s.
  - Keep Otis in 3/4 profile toward the camera at 17.0 s and fully inside the left edge at 18.5 s.
  - Add a soft puff of forge smoke or glowing embers in the background stove/anvil area.
- **s5** (4): Continuous 17-second flight in the Crystal Palace hall. Start at 22.2 s high and wide showing the full oak tower, 'CRYSTAL PALACE' banner, and crowd below; push down to Otis stepping onto the open platform on 'stepped' ('NEW YORK 1854' pill at 25.0 s). Glide past the red steam engine and stoker as the platform rises high at 27.5-29.3 s, then tilt down to the upturned crowd and the shouting factory owner at the red velvet barrier (30.8-32.2 s). At 32.0-33.6 s, arc cleanly 0.6 m outside/right of the factory owner's top hat so his hat never blocks the lens, landing squarely on the axe-man striking the taut rope with the axe. Pull back wide at 33.8-35.5 s to show both the gasping crowd at bottom-left and Otis high on the tower as the rope parts, the platform drops a few inches with sparks off the iron racks ('A FEW INCHES' pill), and Otis waves smiling. Finish by dropping down to the factory owner's shocked open mouth at 38.5-39.2 s.
  - Pull the 32.0-33.5 s camera path slightly back/right so the factory owner's top hat does not block the lens before the axe strike.
  - Add a brief puff of white steam from the boiler whistle when the engine hauls Otis up.
- **s6** (5): 
  - Add a subtle blue X-ray grid pulse as the catches lock into the rack teeth.
- **s7** (5): 
  - Add a faint street-traffic chime or distant carriage bell outside the 1857 Broadway window.
- **s8** (4): Continuous flight inside a modern glass-and-steel elevator car. Start at 53.85 s framing the full cab with the 'TODAY' pill cleanly below the top edge and the passenger in a teal shirt standing inside ('Lifts today still work on the same idea'). At 56.0-57.9 s, as the car drops slightly and the passenger gasps in panic, push down-right toward the red rail brake clamping onto the steel guide rail while keeping the camera aim shifted 0.35 m left (or FOV 52 at mid-point) so the passenger remains completely unclipped inside the left frame edge before landing tight on the red brake with the 'GRABS THE RAILS' pill.
  - Keep the panicking passenger fully inside the left edge of the frame during the 56.5 s push toward the rail brake.
  - Add a subtle red indicator light flash on the elevator button panel when the car starts to fall.

### Fixes after round 3

r3-1..r3-5: not fixed, the 3-review limit was reached; left open (narration Elijah, hook crowd at 2 s, workshop sign/Otis framing, owner hat at 32 s, today passenger crop at 56.5 s)

## Round 4: fix

Strong visual storytelling, clear X-ray reveal, and solid audio mix, but blocked by the persistent 'Elijah' mispronunciation in s4, Otis's left-edge crop at 18.5 s, the factory owner's unmoving mouth, and s5's premature pan off the axe.

Audio: Lively Fenrir narration with balanced -14.3 LUFS mix, audible suspense music bed, and punchy crash, axe, scream, and brake SFX; only the 'Elijah Otis' mispronunciation at 14.2 s needs a voiceover fix.

Last round's issues: r3-1 still (Narrator still clearly pronounces 'Elijah Otis' at 14.5 s.); r3-2 fixed (Crowd is now clearly visible in the bottom foreground from 0.0 to 2.5 s during 'high above a crowd'.); r3-3 still (14.0-16.5 s sign is now unclipped, but the wall sign is clipped on the left at 17.5-18.0 s and Otis is still half-cropped at the left edge at 18.5 s.); r3-4 fixed (Owner's hat no longer blocks the left half at 32.0-32.5 s and axe-man is centered at 32.0-33.0 s.); r3-5 fixed (Panicking passenger is now inside the upper-left frame at 56.5 s as the camera pushes to the rail brake.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r4-1 | high | 14.2-15.5 s | s4 | narration | The narrator says 'Elijah Otis' instead of 'Elisha Otis', conflicting with the on-screen caption 'Elisha Otis' and the script. | Re-record or patch the narration at 14.16-15.50 s so the narrator clearly pronounces 'Elisha Otis' (ih-LY-shuh) instead of 'Elijah Otis'. |
| r4-2 | medium | 14-18.6 s | s4 | picture | The 'E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.' wall sign is clipped on the right edge (14.0-16.5 s) and left edge (17.0 s), Otis shows the back of his head at 17.0 s, and he is half-cropped at the left edge at 18.5 s. | Pull the camera back or pan slightly left in s4 between 17.2 and 18.7 s so the 'E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.' sign is unclipped at 17.5-18.0 s and Otis remains fully inside the left edge at 18.5 s. |
| r4-3 | medium | 19-22 s | s4 | acting | The factory owner's mouth stays closed in a flat line throughout his laugh and spoken line ('laughed at him. When a rope breaks, he said, everything falls.'). | Animate the factory owner's mouth opening into a laugh at 18.8-20.0 s and moving while speaking at 20.2-22.0 s. |
| r4-4 | medium | 31.5-31.8 s | s5 | picture | The factory owner's face is half-clipped off the left edge of the frame at 31.5 s while he is still delivering his shouted line ('that he was crazy'). | Start the pan from the factory owner to the axe-man 0.3 s later or widen the framing at 31.0-31.6 s so the owner's face is not half-cropped on the left edge while he finishes shouting. |
| r4-5 | medium | 33.5-35.5 s | s5 | camera | The camera pans left away from the axe-man at 33.5 s on 'cut.' before the rope actually parts, and the wide tower shot at 35.2 s makes the 0.11 m platform drop too small to read clearly. | Hold the camera on the axe-man through 33.8 s so the viewer sees the rope part on his blow, then frame the upper half of the tower tighter at 35.0-36.0 s so the 0.11 m drop and rack sparks read clearly. |
| r4-6 | low | 8.5-9.1 s | s3 | picture | The stair handrail cuts across the porter's face as he climbs and shrugs at the top of the stairs. | Offset the camera slightly right or lower the near-side stair handrail by 10 cm at 8.5-9.0 s so it does not cross the porter's face. |
| r4-7 | low | 50-50.5 s | s6 | labels | The `FALLING SETS THE BRAKE` pill touches and clips against the very top edge of the frame at 50.0 s. | Lower the anchor of the `FALLING SETS THE BRAKE` pill by 80 px at 49.5-50.5 s so it sits cleanly inside the top safe margin. |
| r4-8 | low | 54-54.6 s | s8 | labels | The `TODAY` pill is partially clipped by the top edge of the frame at 54.0 s. | Lower the anchor of the `TODAY` pill by 60 px at 53.9-54.6 s so it sits cleanly below the top frame edge. |

Flight scores: s1 4, s2 4, s3 4, s4 3, s5 3, s6 4, s7 5, s8 4

- **s1** (4): Continuous downward crane inside the Crystal Palace hall (0.00-4.20 s). Start high-wide framing Otis in navy suit and top hat on the raised wooden platform of the 12.5 m oak hoist tower, with the `CRYSTAL PALACE` sign behind him and a crowd of hatted stickmen in the bottom foreground. On 'platform high above a crowd' (1.0-2.5 s), push and crane smoothly down keeping Otis in the upper third before tilting slightly right toward the drum and worker in blue overalls, landing cleanly on the worker raising the axe at 3.0-3.8 s on 'only rope cut'. Warm daylight through glass barrel vault, red-and-cream checkered floor, brass stanchions with velvet rope in foreground, display cases and palms in mid-depth. Subtle crowd murmur and steam hiss under narration.
  - Add subtle steam puffs from the steam engine boiler on the right to animate the background.
  - Add a gentle upward glance from two foreground crowd members pointing at Otis on 'platform high'.
- **s2** (4): Continuous vertical crane up an 1854 New York brick street (4.20-8.18 s). Start at eye level along shopfronts with striped awnings ('HARDWARE', 'PRINTING') as a top-hatted passer-by walks along the flagstone pavement; pop the `1854` pill above the awning at 4.8 s on 'in 1854'. On 'buildings rarely rose' (5.5-7.5 s), crane smoothly up the five-storey red-brick facade with painted lintels and 3D sills to the cornice and blue sky with a distant church spire, popping `5 OR 6 STOREYS` in the upper-middle frame at 6.8 s. Bright morning sun, cobbled road, streetlamps, barrels. Distant street ambience and footsteps under narration.
  - Add drifting chimney smoke rising past the upper windows during the crane up.
  - Add a horse-drawn cart or extra passer-by crossing the cobbles at 4.5 s for depth.
- **s3** (4): Continuous flight inside a doll's-house brick warehouse (8.18-13.48 s). Start on a porter in a cap carrying a sack up wooden stairs, keeping his face clear of the handrail on the near side as he turns and shrugs on 'more stairs' (9.0 s). Slide smoothly right to two warehouse hands at the freight shaft shaking their heads on 'nobody trusted a hoist' (10.0 s), then pull back and up to frame the loaded freight hoist and roof wheel. On 'Ropes snapped' (11.5 s), snap the rope at the wheel with a sharp twang; follow the crate-loaded platform down as it bursts through the first-floor hatch planks on 'crashed through floors' (12.5 s) into a dust cloud on the ground floor. Warm golden sunbeams, barrels, sacks, `HOIST · KEEP CLEAR` sign. Wood creak, rope snap, and heavy timber crash SFX.
  - Add swaying hanging lanterns that rattle slightly when the hoist crashes at 12.7 s.
  - Add dust motes in the golden sunbeams slanting across the warehouse beams.
- **s4** (3): Continuous push-and-pan inside Otis's Yonkers workshop (13.48-22.15 s). Frame the workbench with the scale hoist model and full `E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.` wall sign centered above Otis (13.5-16.8 s) as he demonstrates the spring model. At 17.0-18.7 s on 'Almost nobody bought one', step back slightly so both the wall sign and Otis standing by the order lectern remain fully inside the left and right edges, popping `FEW BUYERS` above the lectern. Pan right to frame the factory owner in brown suit, grey top hat, glasses, and moustache from chest up (18.8-22.0 s); animate his mouth opening in a wide laugh on 'laughed at him' and moving as he points and speaks 'When a rope breaks, he said, everything falls.' Warm workshop wood tones, wood shavings on the floor, bright window light. Subtle workshop clink and mocking chuckle SFX.
  - Add glowing embers or tool sparks on the workbench beside the model hoist.
  - Add a blueprint scroll and brass calipers on the table for workshop texture.
- **s5** (3): Continuous flight in the Crystal Palace hall (22.15-39.17 s). Open high-wide over the hall (`CRYSTAL PALACE` board, `NEW YORK 1854` pill at 25.0 s), crane down to Otis stepping onto the open platform (25.5-27.5 s), push slightly right past the stoker at the steam engine as the platform rises with Otis (28.0-29.0 s). Crane down to the upturned crowd (29.5-30.2 s), then frame the factory owner cleanly with margin on the left as he shouts and points up (30.5-32.2 s). Pan to the axe-man at the drum and hold him centered through the axe strike and rope parting on 'rope was cut' (32.8-34.0 s), then pull up-left to a medium-wide view of the upper tower and crowd so the 0.11 m drop, sparks on the racks, and `A FEW INCHES` pill read clearly at 35.0-36.5 s while Otis waves. Finish by pushing down to the factory owner's open-mouthed shock face centered in the lower half (37.5-39.0 s). Steam chug, axe chop, rope snap, crowd scream, metallic brake clank, and gasp SFX.
  - Add steam puffs from the boiler stack and spinning flywheel motion blur when the platform rises.
  - Add cheering hat-waves from the gallery visitors above at 36.5 s.
- **s6** (4): Continuous X-ray camera flight on the dark-blue reveal stage (39.17-50.85 s). Frame the cyan wireframe platform and glowing amber four-leaf wagon spring held bent by the glowing white tight rope (39.5-43.0 s), popping `WAGON SPRING` at 41.5 s and `TIGHT ROPE` at 42.5 s well clear of edges. On 'went slack' (43.5 s), pop `SLACK` and snap the spring flat as the camera pushes into a close-up of the right-side iron catch shoving into the saw-toothed rail (`CATCHES` at 46.5 s) with bright sparks at 48.0 s. Pull back slightly to frame the whole locked platform, placing `LOCKED` above the caption zone at 48.5 s and `FALLING SETS THE BRAKE` below the top safe margin at 50.0 s before the single white flash into 1857. Crisp mechanical spring snap and heavy iron latch clank SFX.
  - Add a subtle glowing pulse along the tensioned rope before it goes slack.
  - Add faint metallic spark trails when the catches slam into the saw teeth at 48.0 s.
- **s8** (4): Continuous push-and-drop inside a modern glass-and-steel elevator shaft (53.72-57.93 s). Start centered on the passenger in a teal shirt and glasses, placing the `TODAY` pill with comfortable top margin (10% down from top edge) at 54.0 s. On 'Start to fall' (55.8 s), drop the car slightly as the passenger throws his hands up in panic, then push down-right to the red safety brake clamping the steel rail with bright sparks and the `GRABS THE RAILS` pill above the caption zone (56.5-57.5 s). Elevator hum, sudden drop whoosh, and sharp metallic clamp SFX.
  - Add subtle floor-indicator numbers lighting up on the elevator panel before the slip.
  - Add overhead light flicker for two frames when the car drops on 'Start to fall'.

### Fixes after round 4

r4-1: not fixed here: the review still hears Elijah in the retaken narration (reported)
r4-2: skipped, workshop already at fov 52/50; needs a rebuilt set view
r4-3: skipped, mouth animation of the owner's laugh/speech is the actor kit's; not a quick change
r4-4: owner leg now ends at shouted+0.2 so he stays whole while shouting
r4-5: hold on the axe-man until cut2+0.3; wide lands at 34.7 s
r4-6: skipped (low)
r4-7: FALLING SETS THE BRAKE pill lowered 0.4 m
r4-8: TODAY pill lowered to y 8.5

## Still open after the last review

- r4-1 (high) 14.2 s s4 narration: The narrator says 'Elijah Otis' instead of 'Elisha Otis', conflicting with the on-screen caption 'Elisha Otis' and the script.
- r4-2 (medium) 14 s s4 picture: The 'E. G. OTIS · SAFETY HOISTS · YONKERS N.Y.' wall sign is clipped on the right edge (14.0-16.5 s) and left edge (17.0 s), Otis shows the back of his head at 17.0 s, and he is half-cropped at the left edge at 18.5 s.
- r4-3 (medium) 19 s s4 acting: The factory owner's mouth stays closed in a flat line throughout his laugh and spoken line ('laughed at him. When a rope breaks, he said, everything falls.').
- r4-4 (medium) 31.5 s s5 picture: The factory owner's face is half-clipped off the left edge of the frame at 31.5 s while he is still delivering his shouted line ('that he was crazy').
- r4-5 (medium) 33.5 s s5 camera: The camera pans left away from the axe-man at 33.5 s on 'cut.' before the rope actually parts, and the wide tower shot at 35.2 s makes the 0.11 m platform drop too small to read clearly.
- r4-6 (low) 8.5 s s3 picture: The stair handrail cuts across the porter's face as he climbs and shrugs at the top of the stairs.
- r4-7 (low) 50 s s6 labels: The `FALLING SETS THE BRAKE` pill touches and clips against the very top edge of the frame at 50.0 s.
- r4-8 (low) 54 s s8 labels: The `TODAY` pill is partially clipped by the top edge of the frame at 54.0 s.

## Ideas (not built)

- s5: Have a few crowd members toss or tip their top hats in celebration when Otis waves from the stopped platform at 36.7 s.
- s7: Add a subtle warm interior chandelier glow inside the 1857 Broadway lobby to contrast with the street exterior.
- s2: Add a tiny puff of chimney smoke drifting across the blue sky above the 5-6 storey roofs at 7.5 s.
- s7: Have the 1857 lift passengers smile and tip a hat slightly as the cab passes the second floor at 52.5 s.
- s1: Add subtle animated steam wisps rising from the background boiler stack to give the hall extra depth on frame 1.
- s3: Let faint dust motes linger in the golden window shafts after the warehouse hoist crashes through the hatch.
- s2: Add a distant horse-drawn carriage rolling past on the cobbles at 4.5 s to give the 1854 street extra period life.
- s5: Add a quick reaction from two gallery visitors leaning over the upper railing when the rope is cut at 34.5 s.

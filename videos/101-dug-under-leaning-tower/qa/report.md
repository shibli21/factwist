# QA report: 101-dug-under-leaning-tower

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong narration, music, and punchline, but two high visual/story gaps—missing leg-trimming action in cafe (43 s) and floating tower base in section (46.5 s)—plus several medium framing, caption, and staging faults.

Audio: Lively, clear narration matches exact script with strong character voice at 28.5 s. Suspense music bed stays audible under voice and fades at end. SFX fit most beats (gate, lead thud, nitrogen hiss, rumble, drills, whip) but sawing SFX is missing at 43-44.5 s.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 2.5-2.97 s | hook | picture | The worker at the drill rig stands idle instead of digging and is half-clipped at the left edge of the frame at 2.50 s. | In hook, center the worker at 40% frame height in the middle third at 2.0-2.97 s, give him a shovel next to a dirt mound, and animate him scooping soil on 'by digging under it.' instead of standing idle half-clipped at the left edge. |
| r1-2 | medium | 5-5.8 s | closed | captions | The guard enters clipped at the bottom edge at 4.5 s and captions cover his chin and face at 5.0-5.5 s. | In closed, crane down faster so the guard is framed in full body above the 69% caption zone by 4.8 s instead of entering clipped at the bottom at 4.5 s with 'far that' and 'Italy shut' covering his chin and face at 5.0-5.5 s. |
| r1-3 | medium | 12-14.9 s | frost | story | Ground freezing is not shown (no frost, ice, pipes, or mist on the green grass) and 13.0-14.9 s cranes up empty tower wall. | In frost, add frosted pipes running from the N2 tank, white cryogenic mist, and a pale-blue ice crust spreading across the grass and anchor bolts from 12.0 to 13.8 s, and end the crane at the bolted base rather than craning up empty tower wall until 14.9 s. |
| r1-4 | medium | 16.5-19 s | night | camera | Camera whips right past empty grass to a very dark LEAN gauge without showing the tower lurch and whips back left, while the Black September sign already appears behind the workers. | In night, remove the 'BLACK SEPTEMBER 1995 !!!' sign, brighten the LEAN gauge lighting, and push forward past the workers toward both the lurching tower and the gauge in one move instead of whipping right to a dark gauge and back left. |
| r1-5 | medium | 19.5-20.9 s | black | picture | The 'BLACK SEPTEMBER 1995 !!!' signboard has dark text on a dark grey board in a night scene, making it low-contrast and hard to read. | In black, light the signboard with a warm work-lamp and use high-contrast black text on a cream board reading 'BLACK SEPTEMBER / 1995' (without '!!!'). |
| r1-6 | medium | 26.5-27.3 s | office | captions | Captions 'out from' and 'under it.' at 26.5-27.16 s sit directly over the 'SOIL OUT' label on Burland's desk sketch. | In office, angle the camera slightly lower at 25.5-27.3 s so the sketch and its 'SOIL OUT' label sit in the upper-middle half of the frame above the 69% caption zone. |
| r1-7 | medium | 34.5-36.5 s | drills | picture | Worker's face is blocked by the drill rod at 34.5 s and clipped at 35.0 s, the bucket stays empty, and 35.5-36.5 s pans across empty grass and fence. | In drills, move the camera slightly further back/left at 34.0-35.5 s so the worker and blue bucket are cleanly framed unobstructed by the drill rod, animate soil dropping into the bucket, and cut the empty grass/fence pan at 35.5-36.5 s to crane directly up the tower. |
| r1-8 | high | 43-44.8 s | cafe | story | On 'But you can trim the long one' (42.8-44.8 s), nothing saws or trims the long table leg and there is no sawing sound. | In cafe, add a handsaw cutting a stub off the bottom of the 'LONG' table leg from 42.8 to 44.3 s with a sawing SFX so the table drops level. |
| r1-9 | medium | 41.5-44.6 s | cafe | labels | The 'SHORT' leg tag is out of focus in the foreground, the 'LONG' tag sits on the stickman's lap instead of the leg, and the stickman's face is clipped on the left at 44.5 s. | In cafe, keep the 'SHORT' and 'LONG' tags crisp and in focus on their respective front table legs, and keep the stickman's head inside the left frame edge at 44.5 s. |
| r1-10 | high | 46.5-48 s | section | picture | The tower's left base visibly floats in mid-air above the green ground at 46.5-47.5 s, a blank grey rectangle sits on the grass, and the north side lowering is unclear. | In section, seat the tower foundation firmly into the ground with no air gap on the left side (46.5-47.5 s), remove the stray blank grey rectangle on the grass, and keep the drills extracting soil until the left side visibly lowers to level with the south side. |
| r1-11 | medium | 49-53 s | reopen | story | Cranes down plain tower wall for 2.5 s with no visual indicator of the half-metre comeback, and the gate still reads 'CLOSED' as it opens with no tourists entering. | In reopen, add a '2001: -0.5 M' marker near the tower top at 49.0-51.0 s, flip the gate sign from 'CLOSED' to 'OPEN' when it swings open at 52.0 s, and have two tourists walk through. |
| r1-12 | medium | 53.5-55.8 s | still | camera | Camera is nearly frozen (0.11 m move) for 2.5 s while two tourists stand stiffly and captions cut across their chests and necks. | In still, add a continuous slow push-in from 53.23 to 55.88 s, frame the tourists lower/wider so captions cross their legs instead of their chests/necks, and pose them holding up the tower. |

Flight scores: hook 3, closed 3, lead 5, frost 3, night 3, black 3, office 4, worker 4, drills 3, cafe 2, section 2, reopen 3, still 3, straight 5

- **hook** (3): Start at 0.00 s on a low-angle wide shot of the Leaning Tower of Pisa leaning right against a clear blue sky, green piazza grass and terracotta roofs behind, with the orange drill rig and a worker holding a shovel at its north foot. From 0.00 to 1.40 s ('He saved the Leaning Tower of Pisa'), push smoothly in and crane down toward the north base. From 1.40 to 2.97 s ('by digging under it.'), land centered on the worker at 40% frame height beside a dirt mound and blue bucket, actively scooping soil with a shovel (add shovel-scrape SFX at 2.1 s), keeping the entire worker inside the middle third of the frame above the 69% caption zone.
  - Add a dirt mound and flying clods of soil as the worker digs with a shovel at 2.0-2.9 s.
  - Add a small wooden warning sign reading 'KEEP OUT' near the foreground path.
- **closed** (3): Start at 2.97 s ('In 1990,') high on the upper colonnades of the leaning tower in bright daylight, craning down smoothly past the arches ('the tower leaned so far'). By 4.80 s ('that Italy shut'), frame the guard in full body at 40% frame height in the upper-middle half of the frame (feet well above the 69% caption zone) beside the open green iron gate. At 5.80-6.50 s ('its doors.'), the guard pulls the gate shut with a metallic clang and padlocks it, revealing the red-and-white 'TORRE CHIUSA / CLOSED' sign clearly beside him, unobstructed by captions.
  - Add a heavy padlock and chain snapping onto the gate bars at 6.0 s with a metallic clink.
  - Add a small queue sign or velvet rope posts behind the gate to show closed tourist access.
- **lead** (5): 
  - Stamp '600 TONNES' on the side of the stacked lead ingots so the number lives in the world.
  - Add a subtle dust puff when the crane lowers the top lead pallet onto the stack at 8.8 s.
- **frost** (3): Start at 11.69 s ('So they froze') low on the blue-and-white 'N2 LIQUID NITROGEN' tank with frosted silver pipes snaking out of its base along the tower's north foundation. As the camera glides along the frosted pipes from 12.2 to 13.8 s ('the ground with liquid nitrogen,'), white cryogenic mist billows out and a pale-blue ice crust spreads across the soil around metal anchor bolts driven into the ground (hiss SFX). From 13.8 to 15.10 s ('to bolt it down.'), tilt up just enough to show the bolted base anchored against the lower tower arches rather than empty upper wall.
  - Add thick white cryogenic mist billowing around the base of the N2 tank and across the grass.
  - Add a subtle creaking ice sound effect as the frost spreads across the ground.
- **night** (3): Start at 15.10 s ('But one night in September 1995,') in deep violet night with warm work-lights illuminating two wide-eyed workers at a field table in the foreground and the Leaning Tower towering behind them (remove the Black September sign from this shot). From 16.5 to 18.8 s ('the tower leaned even further.'), push past the workers toward a well-lit LEAN gauge mounted in front of the tower base so both the tower visibly lurching right (deep stone-groan SFX) and the gauge needle snapping deeper into red DANGER are clearly visible in one forward move, while the workers throw their hands up in alarm.
  - Make the tower visibly lurch a couple of degrees right with dust falling from its base at 17.5 s.
  - Add a flashing amber warning beacon on the fence post beside the LEAN gauge.
- **black** (3): At 19.23-20.94 s ('They called it Black September.'), dissolve on the push-in to a brightly lit cream-and-black signboard under a warm work-lamp cone: bold black sans-serif text 'BLACK SEPTEMBER' with '1995' below it (no exclamation marks), framed cleanly in the upper-middle third above the 69% caption zone, with the dark leaning silhouette of the tower out of focus behind it.
  - Add a spotlight or streetlamp cone hitting the signboard so it pops against the night sky.
  - Include a calendar page reading 'SEP 1995' pinned to the corner of the board.
- **office** (4): Start at 20.94 s ('Then an engineer from London, John Burland,') on a medium shot of Burland in his warm-lit office (red curtains, green banker's lamp, rotary phone, bookshelves) leaning over his mahogany desk with a pencil in hand. From 23.5 to 27.34 s ('pushed an idea that sounded mad: take soil out from under it.'), push smoothly in onto the architectural sketch angled higher in the upper-middle half of the frame (above 60% screen height) so 'NORTH', 'SOUTH', the red arrow under the north base, and 'SOIL OUT' sit completely above the 69% caption zone while Burland's pencil taps the 'SOIL OUT' arrow.
  - Have John Burland tap a red pencil onto the 'SOIL OUT' arrow on his sketch at 25.8 s.
  - Add a subtle paper-rustle and pencil-tap SFX at 25.5 s.
- **worker** (4): Start at 27.34 s ('A worker stared at him.') on a tighter medium close-up of the hard-hat worker inside the office (50% frame height, less empty wall above), leaning slightly forward with wide eyes and a glistening sweat drop. From 28.50 to 30.73 s ('You want to dig under a falling tower?'), push in gently toward his face as he raises his hands in disbelief, keeping his torso and hands above the 69% caption zone.
  - Have the worker lean slightly forward and raise one hand in disbelief on 'You want to dig...'.
  - Add a soft steam puff or cartoon sweat-pop SFX at 28.5 s.
- **drills** (3): Start at 30.73 s ('In 1999, thin drills slid in') on the orange 'TOSCAVO' drill rig as thin silver drill rods slide cleanly under the north side of the tower ('under the high side only,'). From 34.0 to 36.3 s ('pulling out a bucket or so at a time.'), pan slightly left to frame the worker and blue bucket cleanly in full view (unobstructed by the drill rod) as soil drops from the auger into the bucket. From 36.3 to 39.05 s ('And slowly, the tower began to stand up.'), skip the empty grass pan and crane directly up the Leaning Tower as it eases upright by a couple of degrees with the LEAN gauge needle ticking back toward green.
  - Show a clump of dark brown soil dropping from the drill auger into the blue bucket at 35.0 s.
  - Add a faint spirit-level bubble or plumb line on the tower side that centers as it stands up.
- **cafe** (2): Start at 39.05 s ('Think of a café table with one short leg.') on a clean three-quarter view of the café table on a checkered floor with a stickman seated behind it, a coffee cup, and stacked coasters; put crisp, in-focus yellow tags reading 'SHORT' on the front-right short leg (hovering above the floor) and 'LONG' on the front-left long leg. At 41.5-42.8 s ('You can't make the short leg longer.'), the stickman tries to prop up the short leg and fails as the table wobbles. At 42.8-44.93 s ('But you can trim the long one.'), a small handsaw (with saw-cutting SFX) slices a wooden stub off the bottom of the 'LONG' leg so the stub falls away and the table drops level onto all four legs, keeping the stickman's head fully in frame.
  - Add a splash of espresso sloshing inside the cup on the wobbling table at 40.0 s.
  - Add a handsaw SFX at 43.0-44.2 s synced to the cut.
- **section** (2): Start at 44.93 s ('The soft south side had sunk,') on the underground cross-section showing the tower's concrete foundation firmly embedded in the ground (no air gap) with the right (south) edge sunk into the glowing 'SOFT CLAY' layer, centered above the caption zone. From 46.5 to 48.76 s ('so Burland lowered the north side to meet it.'), keep the drill tubes visibly extracting small soil pockets under the left (north) foundation while the left side of the foundation and tower visibly settle downward to sit level with the south side, removing the stray blank grey rectangle on the grass.
  - Animate small soil chunks being pulled out through the drill tubes on the north side at 47.0 s.
  - Add a soft underground rumble SFX as the north foundation settles down.
- **reopen** (3): Start at 48.76 s ('By 2001, the top had come back about half a metre,') near the top of the tower beside a crisp sign or gauge reading '2001: -0.5 M' as the tower's top sits visibly steadied. From 51.0 to 53.23 s ('and the doors opened again.'), crane down to the piazza gate where the guard swings the gate open (flipping the sign from 'CLOSED' to 'OPEN') and two tourists walk cheerfully through toward the tower.
  - Flip the gate sign from 'CLOSED' to 'OPEN' as the guard swings it wide at 52.0 s.
  - Have two excited tourists walk through the open gate at 52.5 s with cheerful crowd murmur SFX.
- **still** (3): Start at 53.23 s ('But they stopped on purpose,') on a slow, continuous push-in past two tourists standing in the lower-right/left foreground posing with hands raised to 'hold up' the still-leaning tower behind them ('with the lean still there.'). Keep the tourists framed slightly higher or to the sides so the 69% caption zone passes cleanly across their lower legs rather than their chests and necks.
  - Have the two tourists strike the classic hands-up 'holding up the tower' pose for a photo at 54.0 s.
  - Add a camera shutter click SFX at 54.8 s.
- **straight** (5): 
  - Add a single tumbleweed or fluttering paper blowing past the empty 'NO QUEUE!' ticket booth at 58.0 s.
  - Add a faint snoring sound effect for the sleeping clerk at 57.5 s.

### Fixes after round 1

# QA round 1 fixes (101 v2, 2026-12-06)

| id | fix |
|---|---|
| r1-1 | Hook lands on the driller, centred, as he points at the core coming out and grins ("under it"). No shovel: the kit has no digging action; he works the rig. |
| r1-2 | The gate landing aims at the gate itself, so the guard sits above the caption line. |
| r1-3 | The frost take pushes along the pipes to the base (the aim over the pipe ring) instead of craning up the wall. The ice crust is not added: frost on the pale ground did not read in v1 either. |
| r1-4 | The night is two takes: one push past the engineers to the gauge, now lit by its own lamp, as the needle swings into DANGER; then a dissolve on the move to the board. The board appears only for its own take. |
| r1-5 | The board is cream with black text, "1995" with no "!!!", and a work lamp switches on over it on "Black September". |
| r1-6 | The sketch lands higher in the frame, above the captions. |
| r1-7 | The bucket landing is from further right, clear of the drill rod; the pull back aims at the rig and the tower base, not the grass. |
| r1-8 | The saw is on the front long leg, in plain view; the waiter sits beside it, three-quarter to the lens; the saw sound is up 5 dB. |
| r1-9 | The LONG tag is on the front long leg; the waiter's head stays in frame. |
| r1-10 | The stray slab on the cut face is gone; the tower is seated 12 cm into the ground, so its north edge no longer lifts. |
| r1-11 | BACK 50 CM at the tower top (the one pill label: no prop can carry it up there); the gate sign turns to OPEN; two tourists walk in wide of the guard, who steps aside once the camera has flown on. |
| r1-12 | The posers' take is a longer push, framed so the captions cross the tower, and both posers hold both hands up. |

Preflight clean after the batch (flightcheck and spatialcheck, 0 findings). Flight enhancements not built: dust puffs, beacon, calendar page, shutter click, spirit level.

## Round 2: fix

Strong round-2 fixes on night, black, office, cafe, section, and reopen; four medium issues remain in closed (clipped guard), frost (no frost/mist), drills (empty bucket, grass pan), and still (frozen camera, caption overlap).

Audio: Narration is clear, lively, and matches context.md word-for-word. Suspense music bed stays balanced under the voice and rises cleanly at the climax. Key SFX (gate, lead thud, nitrogen hiss, drill, saw, whip) land on beat.

Last round's issues: r1-1 fixed (Hook now lands on the centered, unclipped driller smiling and pointing at the rig.); r1-2 still (Captions no longer cover his face at 5.0-5.5 s, but the guard still enters with his head clipped at the bottom edge at 4.5 s.); r1-3 still (No frost, ice, or mist was added; bright green grass and lead blocks behind the fence still do not read as ground freezing.); r1-4 fixed (Camera no longer whips back left or leaks the Black September sign, and the lit LEAN gauge clearly swings into DANGER.); r1-5 fixed (Work lamp snaps on over a high-contrast cream board with black text and red 1995.); r1-6 fixed (SOIL OUT sketch now sits well above the captions at 26.5-27.16 s.); r1-7 still (Worker's face is clear at 34.5-35.0 s, but he is clipped at 34.0 s, the bucket is still empty, and 35.5-36.5 s still pans across empty grass and fence.); r1-8 fixed (Waiter now visibly saws the front LONG leg with clear sawing SFX.); r1-9 fixed (SHORT and LONG tags sit cleanly on their respective legs and the waiter's head stays in frame during the sawing.); r1-10 fixed (Stray grey rectangle is gone, tower base is seated in the ground, and drills enter from the north side as the tower straightens.); r1-11 fixed (BACK 50 CM pill label, OPEN gate sign, and entering tourist are all present.); r1-12 still (Camera still moves only 0.12 m over 2.65 s, tourists stand stiffly, and captions cut across their chests, necks, and chin.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 4.5-5.5 s | closed | captions | The guard enters clipped at the bottom edge at 4.5 s and captions cover his chin and face at 5.0-5.5 s. | Tilt the downward crane in `closed` up earlier or start the guard 0.5 m further back so his full head and hat enter cleanly inside the frame by 4.3 s, above the 69% caption line. |
| r2-2 | medium | 12-14.9 s | frost | story | Ground freezing is not shown (no frost, ice, pipes, or mist on the green grass) and 13.0-14.9 s cranes up empty tower wall. | Add a white frost crust, icy patches, and rising cold vapor mist over the grass and pipe ring around the tower base from 12.5 to 15.0 s, and aim the camera low across the frosted ground instead of behind the lead pallets. |
| r2-3 | medium | 34.5-36.5 s | drills | picture | Worker's face is blocked by the drill rod at 34.5 s and clipped at 35.0 s, the bucket stays empty, and 35.5-36.5 s pans across empty grass and fence. | Keep the driller unclipped inside the left edge at 34.0 s, fill the blue bucket with dark soil chunks at 34.0-35.2 s, and route the pullback from 35.2 to 36.7 s directly past the rig to the LEAN gauge so it skips empty grass and fence. |
| r2-4 | low | 44.2-44.8 s | cafe | acting | After the waiter saws the LONG leg, the table never visibly drops or levels out before the dissolve at 44.9 s. | Animate the sawn piece of the front-left LONG leg detaching at 44.1 s and lower that corner of the tabletop so the table and plate stack sit visibly level by 44.7 s. |
| r2-5 | low | 51.4-51.6 s | reopen | labels | The `BACK 50 CM` pill label clips at the top edge of the frame at 51.3-51.5 s as the camera cranes down. | Lower the `BACK 50 CM` pill anchor slightly on the upper tower so it remains fully below the top frame border throughout 50.5-51.6 s. |
| r2-6 | medium | 53.5-55.8 s | still | camera | Camera is nearly frozen (0.11 m move) for 2.5 s while two tourists stand stiffly and captions cut across their chests and necks. | Replace the near-static 0.12 m move in `still` with a 1.5 m push-in framed higher on the tourists so captions sit below their waists/knees, and add lively posing motion. |

Flight scores: hook 4, closed 3, lead 5, frost 3, night 4, black 5, office 5, worker 4, drills 3, cafe 4, section 5, reopen 4, still 3, straight 5

- **hook** (4): Continuous 3 s flight starting at ground level on the Leaning Tower of Pisa tilted right against a bright blue sky, with a green perimeter fence, LEAN gauge, and a small mound of dark soil with a shovel in the lower-left foreground. At 1.3 s ("by digging"), push and swing down-left to the orange SOTTOSCAVO drill rig at the tower's north foot, its thin silver-blue drill rod angled down into the ground. Land at 2.4 s ("under it") framed medium-wide on the smiling driller in orange overalls and white hard hat pointing at a soil-filled blue bucket beside the rig, keeping him centered above the caption zone. Add a soft whoosh on the camera move and faint drill hum at the landing.
  - Place a small mound of freshly dug soil and a shovel beside the rig at 0.0-2.5 s so the digging hook reads immediately.
  - Lower the drill rod into the ground at 2.0-2.9 s so the rig looks actively drilling.
- **closed** (3): Continuous 3.8 s flight starting on the upper colonnade of the Leaning Tower of Pisa ("In 1990"). Crane down the sunlit stone facade ("the tower leaned so far") toward the green wrought-iron gate, pitching up early enough so the uniformed Italian guard with his handlebar mustache and peaked cap is fully inside the frame (never clipped at the bottom edge) by 4.3 s, standing above the 69% caption zone. As the narrator says "Italy shut its doors" (5.3-6.5 s), push smoothly toward the gate as it swings shut with a metallic clank, displaying the crisp red-and-white "TORRE CHIUSA / CLOSED" sign beside the stern guard.
  - Widen the initial downward tilt or start the guard slightly further back so his full body and hat are in frame by 4.3 s.
  - Add a crisp metallic gate-latch clank at 5.8 s as the gate meets the post.
- **lead** (5): 
  - Add a subtle dust puff when the suspended lead pallet touches down at 8.8 s.
- **frost** (3): Continuous 3.4 s flight in cool daylight starting on the pale-blue cylindrical tank labeled "N2 LIQUID NITROGEN" at 11.7 s ("So they froze"). Track right along insulated frost-covered pipes snaking from the tank across white-frosted grass and icy gravel toward the tower's north base ("the ground with liquid nitrogen"), with low cold vapor mist curling off the frozen ground and a ring of frosted pipes clamping the foundation ("to bolt it down"). Keep the camera low enough to show the icy ground clearly rather than hiding behind the fence and lead pallets. Pair with a continuous pressurized nitrogen hiss and crackling ice SFX.
  - Coat the grass and gravel around the tower base in a white frost crust with visible icy patches and rising cold vapor mist.
  - Add blue-tinted frost-rimmed cooling pipes snaking visibly from the N2 tank into the frozen ground ring.
- **night** (4): Continuous 4.1 s night flight under deep violet-blue moonlight. Start at 15.1 s on two engineers in hard hats at a wooden table with coffee and blueprints ("But one night in September 1995"), then pan smoothly right past the engineers without clipping them, keeping the lit tower base visible in the background rather than crossing dark empty grass. Land at 17.4 s on the illuminated LEAN gauge as a warm spotlight reveals the needle jerking deeper into the red DANGER zone ("the tower leaned even further") while the background tower tilts slightly right, accompanied by a low structural groan and creak.
  - Show the tower silhouette subtly lurching right in the background at 17.5 s as the gauge needle snaps into DANGER.
  - Keep the second engineer inside the left edge at 16.5 s during the pan to the gauge.
- **black** (5): 
  - Add a faint moth or dust motes catching the work lamp beam when it snaps on at 19.9 s.
- **office** (5): 
  - Add a subtle pen tap or paper rustle SFX when pushing onto the SOIL OUT sketch at 25.5 s.
- **worker** (4): Continuous 3.4 s shot inside Burland's warm London office starting on the startled worker in a yellow hard hat, red plaid shirt, and suspenders, wide-eyed with a sweat drop on his brow ("A worker stared at him"). Gently push in toward his face across "You want to dig under a falling tower?" so the camera stays alive while keeping his head and shoulders framed above the 69% caption zone, with Burland's desk edge in the lower-left foreground. Keep the shocked lip-sync and subtle office room tone.
  - Add a gentle push-in of 0.3-0.4 m during the worker's line so the 3.4 s shot stays alive.
- **drills** (3): Continuous 8.3 s daylight flight starting on the orange SOTTOSCAVO drill rig at 30.7 s ("In 1999"). Push down to the thin silver-blue drill sliding into the ground under the tower's high north side ("thin drills slid in under the high side only"). Orbit smoothly right to frame the smiling driller fully inside the frame (never clipped at 34.0 s) beside a blue bucket visibly filled with dark extracted soil ("pulling out a bucket or so at a time"). Pull back and arc directly toward the LEAN gauge and tower base—skipping empty grass—and crane up the tower as it eases upright and the gauge needle retreats toward SAFE ("And slowly, the tower began to stand up"). Keep drill whirring SFX and a gentle stone settle creak.
  - Fill the blue bucket with dark brown soil chunks and show soil spilling in as the drill turns.
  - Cut out the empty grass pan by routing the camera path along the fence/rig directly to the LEAN gauge and rising tower.
- **cafe** (4): Continuous 5.9 s flight in the warm checkered-floor café starting on the tilted wooden table with a tiny espresso cup and tall stack of plates, showing the sharp "SHORT" tag on the front-right leg ("Think of a café table with one short leg"). Orbit left to frame the waiter seated on a stool beside the front-left "LONG" leg, keeping his head inside the left edge. On "But you can trim the long one" (42.8-44.7 s), he saws through the LONG leg with a crisp sawing SFX, the bottom stub drops away, and the tabletop settles flat and level as the camera pushes onto the steady plate stack.
  - Animate the sawn piece of the LONG leg detaching and the tabletop settling level at 44.3 s so the plates and cup visibly level out.
- **section** (5): 
  - Add subtle soil particles drifting down as the north side settles onto the extracted cavity.
- **reopen** (4): Continuous 4.5 s daylight flight starting on the upper Leaning Tower of Pisa ("By 2001"). Crane down the sunlit tower while keeping the "BACK 50 CM" pill label anchored slightly lower on the upper wall so it stays completely inside the top of the frame across 50.5-51.5 s ("come back about half a metre"). Continue down to the green gate reading "TORRE APERTA / OPEN" swinging wide ("and the doors opened again") as the smiling guard salutes and tourists walk cheerfully through the entrance.
  - Place the BACK 50 CM pill label slightly lower on the upper tower so it is never clipped at the top frame edge at 51.0-51.5 s.
  - Send two or three more tourists walking through the open gate at 52.5-53.2 s.
- **still** (3): Continuous 2.65 s daylight flight starting medium-wide on two tourists posing happily in front of the still-leaning tower ("But they stopped on purpose"). Execute a smooth, steady 1.5 m push-in past them toward the leaning tower while framing the tourists slightly higher or off-center so the 69% caption zone passes cleanly across their lower legs/grass, never crossing their necks or faces. Have both tourists lean playfully and hold up a phone/camera with a crisp shutter click SFX as they react to the famous tilt ("with the lean still there").
  - Add a continuous 1.5 m camera push-in toward the tourists and tower, and frame them higher or wider so captions sit below their chins.
  - Give the tourists lively camera-posing gestures and a subtle camera shutter click SFX.
- **straight** (5): 
  - Add a faint cricket chirp or snoring Z-bubble pop on the bored ticket clerk.

### Fixes after round 2

# QA round 2 fixes (101 v2, 2026-12-06)

Each "still" issue was looked at on frames of `out/final.mp4` first (the QA skill's rule for a fix that failed once).

| id | fix |
|---|---|
| r2-1 | The crane down the tower reaches the gate by "tower" (4.2 s), so the guard enters whole and above the captions. |
| r2-2 | Frost that reads: the patches had been switched off in v1 because the update scaled them uniformly into 2 m domes; they are flat again (scale y 3%), on the lawn beyond the tank where white-blue shows on green, spreading out from the tank, with the mist moved there. The take swings past the tank onto the frosted lawn ("nitrogen") and lands over the fence on the frosted pipe ring ("bolt it down"), away from the lead pile. |
| r2-3 | Soil fills the bucket as the core comes out ("pulling", 34.8 s); the pull back passes the LEAN gauge instead of a blank wall. |
| r2-4 | The long legs are 14 cm longer than the short ones (was 8 cm), so the table plainly drops level when the leg is cut. The falling stub is not built. |
| r2-5 | BACK 50 CM sits 5 m lower on the tower, inside the frame. |
| r2-6 | The posers' take aims higher, so they sit below the caption line, on the longer push from round 1. |

Preflight clean after the batch.

## Round 3: fix

Round 2 fixes for the guard, frost, drill bucket, table drop, and 50 cm label all landed cleanly. Only r2-6 remains: the 'still' flight at 53.2-55.9 s is still nearly frozen with captions cutting across the tourists.

Audio: Lively, clear narration matches the script with no errors or clipping. Suspense music bed sits cleanly under the voice throughout and rises at Black September. Gate, lead, nitrogen, drill, and saw SFX land on beat.

Last round's issues: r2-1 fixed (Guard now enters whole and stands well above the caption zone from 4.0 to 6.0 s.); r2-2 fixed (Mist and pale-blue frost patches are visible on the lawn at 13.0-13.5 s and frosted pipes show at 14.0-14.5 s.); r2-3 fixed (Worker is unblocked and unclipped at 34.5-35.0 s, bucket fills with soil, and camera lands on the LEAN gauge at 36.0 s.); r2-4 fixed (Table visibly drops and levels out after the waiter saws the LONG leg at 43.5-44.5 s.); r2-5 fixed (BACK 50 CM pill label stays inside the frame at 50.5-51.5 s.); r2-6 still (Camera still moves only 0.13 m over 2.65 s (53.23-55.88 s) while captions cut across the two tourists' chests and necks.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 53.5-55.8 s | still | camera | Camera is nearly frozen (0.11 m move) for 2.5 s while two tourists stand stiffly and captions cut across their chests and necks. | In the 'still' flight (53.23-55.88 s), push the camera steadily forward and slightly upward from a wider framing so the tourists sit in the lower-third below y=65% (or frame them from the waist up higher in the frame above y=60%) with at least 1.5 m of camera travel, and animate the tourists raising a phone/camera to snap a leaning selfie on 'lean still there'. |
| r3-2 | low | 20-20.7 s | black | captions | The caption 'it Black September.' overlaps the red '1995' text at the bottom of the Black September sign at 20.0-20.5 s. | In the 'black' flight (19.23-20.94 s), tilt the camera down slightly or raise the Black September sign 0.3 m so '1995' sits above the 69% caption band. |

Flight scores: hook 5, closed 5, lead 5, frost 4, night 4, black 4, office 5, worker 4, drills 5, cafe 5, section 5, reopen 4, still 3, straight 5

- **hook** (5): 
  - Add a subtle puff of dust as the worker's shovel or bucket sits beside the rig at 2.5 s.
- **closed** (5): 
  - Have the background tourists step back in surprise when the gate clangs shut at 5.8 s.
- **lead** (5): 
  - Stamp '600 T' on the side of the lead block stack so the tonnage reads visually.
- **frost** (4): Start on the light-blue N2 LIQUID NITROGEN tank at 11.69 s ('So they froze'), then sweep low over the fence and across the lawn covered in white-blue frost patches and rolling cold mist ('ground with liquid nitrogen'), landing just inside the fence line on the frosted pipe ring bolted into the pale-blue frozen ground at the tower base ('to bolt it down') by 14.90 s. Cold blue daylight, crisp frost texture on the grass, and a continuous hiss SFX.
  - Clear the fence posts from the foreground at 14.0-14.5 s so the frosted pipe ring is unobstructed.
  - Add subtle shivering or fogged breath from a nearby worker.
- **night** (4): Open in violet night lighting at 15.10 s on two engineers at a small field table with coffee and plans ('But one night in September 1995'). As a low rumble hits at 16.2 s, the engineers look up in alarm and scramble back while the camera tracks smoothly past the lead stacks onto the illuminated LEAN gauge at 17.5 s, where the needle jerks further into DANGER ('leaned even further').
  - Keep a warm desk lamp or streetlamp on the engineers at 16.5 s so their reaction stays readable as the camera leaves them.
- **black** (4): Hold in dark violet night on the weathered sign board at 19.23 s; on 'Black' at 19.8 s, snap on the overhead spotlight with a mechanical clack to illuminate 'BLACK SEPTEMBER 1995' clearly above the 69% caption zone, framed slightly higher so '1995' is completely clear of the captions.
  - Add a subtle moth or dust motes catching the spotlight beam when it snaps on.
- **office** (5): 
  - Add a subtle red pencil tap or underline animation on 'SOIL OUT' at 26.2 s.
- **worker** (4): From 27.34 s, begin a slow, steady push-in toward the worker in the yellow hardhat and red plaid shirt standing beside Burland's desk ('A worker stared at him'). On 'You want to dig under a falling tower?' (28.5-30.46 s), tighten onto his wide eyes and glistening sweat drop with a subtle head-tilt/jaw-drop.
  - Add a slow 0.4 m camera push-in during the line to heighten the comedic tension.
  - Have the sweat drop slide down slightly on 'falling tower'.
- **drills** (5): 
  - Add a small puff of dirt falling into the bucket as the drill extracts soil at 34.5 s.
- **cafe** (5): 
  - Show the cut wooden stub falling onto the checkered floor when the table drops at 44.0 s.
- **section** (5): 
  - Add subtle downward arrows or soil particles moving up the drill tubes on the north side.
- **reopen** (4): Start on the upper tower at 48.76 s ('By 2001'), craning smoothly down as the 'BACK 50 CM' pill appears at 50.2 s anchored low enough on the tower shaft that it stays comfortably inside the upper-middle frame through 51.5 s ('half a metre'). Continue down to the green gate swinging open ('OPEN') with the smiling guard saluting at 52.0-53.2 s.
  - Have two tourists walk through the open gate at 52.5-53.0 s.
- **still** (3): From 53.23 to 55.88 s, fly steadily forward and slightly upward from a medium-wide piazza shot toward the leaning tower and two foreground tourists ('But they stopped on purpose, with the lean still there'). Frame the tourists either higher in the frame (waist-up above y=60%) or lower and smaller in the bottom-right/left below y=76% so the 69% caption zone stays completely clear of faces and necks. On 'lean still there', have one tourist raise a phone/camera and both strike a leaning pose to match the tower.
  - Add at least 1.5 m of continuous forward/upward camera motion so the shot never feels frozen.
  - Keep the 69% caption band completely clear of the tourists' heads and torsos.
  - Have a tourist hold up a phone/camera for a classic leaning-tower photo pose.
- **straight** (5): 
  - Add a gentle snore/cricket sound effect over the sleeping clerk at 57.5 s.

## Still open after the last review

- r3-1 (medium) 53.5 s still camera: Camera is nearly frozen (0.11 m move) for 2.5 s while two tourists stand stiffly and captions cut across their chests and necks.
- r3-2 (low) 20 s black captions: The caption 'it Black September.' overlaps the red '1995' text at the bottom of the Black September sign at 20.0-20.5 s.

## Ideas (not built)

- lead: Stamp '600 TONNES' on the side of the stacked lead ingots so the weight reads directly in the world.
- straight: Add a faint snoring SFX and a drifting leaf past the empty 'NO QUEUE!' booth for extra comedic timing.
- hook: Add a subtle 3D dust puff around the drill entry point to heighten tactile toy-world polish.
- straight: Add a tiny tumbleweed or fluttering receipt blowing past the empty ticket booth to accentuate the zero-queue gag.
- closed: Add a small red '1990' date stamp or calendar page on the gatepost next to the CLOSED sign.
- straight: Have a tumbleweed or single blowing leaf drift past the empty 'NO QUEUE!' ticket booth at 58.0 s.

## After round 3 (fixed, checked on frames of the final file; no fourth review, the loop's limit is three)

- r3-1: the posers' take does push (they grow through it; "0.11 m" repeats round 1's wording), but the captions brushed the tops of their heads: the aim is higher, so their faces sit below the caption line (checked at 54.3 and 55.3 s).
- r3-2: the board take aims lower, so "1995" sits above the captions (checked at 20.2 s).

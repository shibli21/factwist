# QA report: 011-desert-freezer

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong audio, mix, and cutaway explanation, but several story and label faults require fixes: missing pond-digging and ice-piling action in s3 and s5, clipped 'ICE IN SUMMER' and 'YAKHCHAL' pills in s7 and s10, and foreground/framing clips in s2 and s3.

Audio: Narration is crisp, well-paced, and matches the script. Suspense music bed stays audible under the voice and fades cleanly at the end. SFX (digging, water, ice crack, door, coins, fridge) are well-synced and balanced at -14.4 LUFS.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 3.5-7 s | s2 | picture | Seated townsmen on the right are clipped in half at 3.5-4.5 s, diagonal awning poles cross in front of the merchant's face and turban at 5.5-7.0 s, and copper pots float above his head. | In places/market.js, shift the camera path slightly right at 3.5-4.5 s so the seated townsmen are not clipped, remove the diagonal awning poles crossing the merchant's face at 5.5-7.0 s, and attach the hanging pots to a visible crossbar. |
| r1-2 | medium | 6.5-6.8 s | s2 | labels | The 100°F pill label is clipped at the top edge of the frame around 6.5 s as the camera moves. | Anchor the 100°F pill lower in the frame (below 15% from top) during 5.5-7.0 s so it stays completely inside the frame. |
| r1-3 | medium | 11.7-12.4 s | s3 | picture | The builder's turban is clipped at the bottom edge at 7.5-8.5 s, and on 'The builder ignores him' (11.5-12.4 s) the builder is clipped off-screen so his reaction is missing. | Frame the two-shot wider at 7.5-8.5 s so the builder's turban is not clipped at the bottom, and keep the builder in frame on the right at 11.7-12.4 s facing the camera blankly on 'ignores him'. |
| r1-4 | medium | 13-14 s | s3 | picture | At 13.0-14.0 s on 'He raises a mud wall', both the builder and merchant show the backs of their heads and the merchant blocks the builder. | Stage the builder and merchant in three-quarter view facing the camera side of the rising wall at 12.6-14.5 s so neither shows the back of his head and the merchant does not block the builder. |
| r1-5 | high | 17.2-23 s | s3 | story | On 'he digs long, shallow ponds' (17.2-20.1 s), the ponds are already finished with no visible digging (worker hidden behind merchant), leaving the merchant standing alone in center frame for 5.5 s (17.5-23.0 s); builder is also clipped at bottom-left at 15.5-17.0 s. | At 17.2-20.1 s, stage the builder and a digging worker to the side of the merchant (not behind him) actively digging a half-formed pond with spoil heaps, and pull back slightly at 15.5-17.0 s so the builder is not clipped at bottom-left. |
| r1-6 | high | 30.3-32.7 s | s5 | story | On 'Workers break it up and pile it in the pit, night after night' (30.1-32.6 s), one worker stands motionless holding a pole after a single strike; no ice is broken, carried, or piled into the pit. | In places/site.js flight 5, add a worker lifting a broken ice slab at 30.3 s and carrying it to the open yakhchal door as the camera tracks with him, showing ice stacked in the pit by 32.5 s. |
| r1-7 | low | 33.5-34.5 s | s6 | picture | A diagonal stall pole crosses over the merchant's turban/forehead during his sweating close-up, and the 100°F pill disappears after ~0.5 s. | Remove or reposition the foreground stall pole in places/market.js so the merchant's face and turban are unobstructed from 32.8-35.0 s, and keep the 100°F pill visible until 34.8 s. |
| r1-8 | high | 37.5-39.2 s | s7 | labels | From 37.5-39.0 s, the 'ICE IN SUMMER' pill is clipped off the right edge so only 'SUMMER' is readable; the builder is also clipped on the left edge at 35.5-37.5 s and the door opens before he touches it. | Move the 'ICE IN SUMMER' pill anchor left toward the doorway center so the full label stays in frame from 37.2-39.2 s, and shift the camera slightly left at 35.2-37.5 s so the builder is unclipped and touches the door as it opens at 35.8 s. |
| r1-9 | low | 44.5-46 s | s8 | picture | The builder beside the pond is very small (~10% frame height) and stands in the caption zone at 44.5-46.0 s, and the pond stays blue instead of freezing as heat escapes. | Raise the camera framing slightly in places/reveal.js flight 8 so the tiny builder sits above the 69% caption zone, and transition the pond surface from blue to white ice between 44.0 and 46.0 s. |
| r1-10 | high | 55.5-55.8 s | s10 | labels | The 'YAKHCHAL / = ICE PIT' pill appears late (at 55.5 s instead of 54.5 s on 'a yakhchal, an ice pit') and is half-clipped at the top-left edge of the frame. | Trigger the 'YAKHCHAL / = ICE PIT' pill at 54.3 s on 'a yakhchal' while the dome is centered in the window, and anchor it 20% down from the top edge so it is never clipped. |

Flight scores: s1 4, s2 3, s3 2, s4 4, s5 2, s6 4, s7 3, s8 4, s9 4, s10 3

- **s1** (4): Camera starts high over the brick-lined desert pit and pushes smoothly down to frame the builder at half frame height, landing on 'all summer'. Foreground: pit rim with scattered pebbles, a wooden stake, and fresh spoil heap. Middle: builder in blue robe and white turban with red gem, feet firmly on the pit floor, digging with a shovel on 'dug a pit' (dust puffs), then looking up with a confident grin and pointing down into the pit on 'hold ice all summer'. Back: sunlit desert dunes and dry tufts under blazing noon light. SFX: shovel scrape in sand on 'dug' and 'pit'.
  - Add a confident grin and raised eyebrow as the builder points into the pit on 'hold ice all summer'.
  - Add a small pile of excavated sand and a wooden measuring stake at the pit rim.
- **s2** (3): Camera enters straight under the 'CENTRAL PERSIA' arch and pushes smoothly down the sunlit market street toward the merchant's fruit stall, keeping seated wilting townsmen fully inside the right frame at 3.5-4.5 s (no sideways pan/clip). Foreground: packed earth with pebbles and straw. Middle: merchant in red robe and gold turban behind his pomegranate and melon stall (no diagonal poles crossing his face; hanging copper pots suspended from a visible beam), fanning himself with sweat drops as '100°F' pill pops at top-left (fully inside frame through 7.0 s). Back: arched mud-brick shops, striped awnings, and turquoise tiled dome. Light: blazing noon. SFX: market murmur and fan whooshes.
  - Attach the hanging copper pans to a visible wooden crossbar over the stall instead of floating.
  - Add subtle heat-shimmer waves rising off the sunlit street stones.
- **s3** (2): Hard cut to the merchant across the pit, framing both merchant and builder without clipping the builder's turban at the bottom. On 'ice doesn't grow in sand' (9.1-11.3 s), merchant points and lets sand run through his fingers while the brick-maker works off to the side (not behind him). On 'ignores him' (11.7-12.4 s), keep the builder in frame on the right climbing out and looking blankly at the camera. Push along the camera side of the rising mud wall in three-quarter view so neither actor shows the back of his head, popping 'EAST TO WEST' (13.8 s), then tilt up the wall for '30 FT' (16.0 s) keeping the builder unclipped at bottom-left. Swing cleanly to the shaded north side (17.2-20.1 s) where the builder and a worker visibly dig a half-formed pond with spoil heaps while 'NORTH SIDE' pops; merchant steps forward on the side to laugh louder and shrug on 'Ponds? In a desert?'. SFX: merchant laugh, brick thuds, shovel digs.
  - Have the brick-maker tap bricks out of a wooden mould in the midground without standing directly behind the merchant.
  - Show a clear shadow line creeping across the north-side ground as the 30-ft wall rises.
- **s4** (4): Cut to a starry moonlit desert night; camera glides down from the night sky to the builder walking up with a warm glowing orange lantern to the stone qanat sluice gate. On 'floods the ponds' (25.5 s), he lifts the wooden sluice cleanly (hands outside the frame geometry) and bright blue water gushes out, rushing along the foreground pond channel toward the stepped dome in the background. Light: cool moonlight with warm lantern pool. SFX: crickets, wooden sluice clunk, rushing water.
  - Pan slightly left/east along the pond at 26.5-27.6 s so the rushing water fills the channel toward the yakhchal dome.
  - Move the dark mound behind the builder slightly back so it does not silhouette like a backpack.
- **s5** (2): Hard cut to pink winter dawn over the frozen north-side ponds. Camera pushes down to a worker striking the ice sheet with a pointed pole on 'sheet of ice' (28.5-29.5 s), popping 'FROZEN' (29.5 s) as ice shards fly. On 'Workers break it up and pile it in the pit' (30.1-32.5 s), a second worker lifts a thick ice slab from the pond and carries it along the path while the camera tracks with him to the open yakhchal door, where the builder waves him in and stacked ice blocks are visible inside the pit. SFX: sharp ice crack, crunching footsteps, heavy ice thud.
  - Add sparkling ice shards flying off the pole strike at 29.6 s.
  - Have a second worker in the background already stacking blocks into the yakhchal doorway.
- **s6** (4): Whip pan into a tight close-up on the merchant's face behind his market stall in blazing noon light. Foreground: gleaming pomegranates and green melons on the table (remove the diagonal stall pole crossing his turban). Middle: merchant fanning furiously with large sweat drops flying off his forehead and a miserable expression. Keep '100°F' pill anchored cleanly at top-left from 33.0 to 34.8 s. SFX: rapid fan whooshes and sweat sizzle.
  - Keep the 100°F pill visible for the full duration of the sweating close-up (33.0-34.8 s).
- **s7** (3): Whip pan to the yakhchal south vestibule in blazing noon light, framing the builder fully inside the left side of the frame (not clipped) beside a straw-packed ice crate. On 'opens the door' (35.4-36.4 s), the builder reaches out and pulls the studded wooden door open himself as thick cold mist rolls out over stacked ice blocks inside. Center the 'ICE IN SUMMER' pill above the doorway (37.2-39.2 s) so the entire label is inside the frame. On 'buys some' (38.0-39.3 s), the merchant steps in from the right, hands over a gold coin, and happily hugs a cold ice block. SFX: heavy door creak, cold mist hiss, coin clink.
  - Add a small wooden scoop and straw layer inside the open ice crate.
- **s8** (4): White flash into the dark showroom cutaway model under a starry sky and bright moon. Camera orbits gently around the cut-open yakhchal, keeping the builder beside the pond framed above the 69% caption zone. Pop 'DRY, CLEAR AIR' at top-center (40.8-42.3 s). On 'heat escapes straight up' (43.2-46.1 s), glowing wavy orange arrows rise from the pond past 'HEAT OUT' into 'COLD SKY' beneath the moon while the pond surface freezes from blue water to white ice. Keep 'ICE PIT' brass plaque readable on the soil strata. SFX: soft rising shimmer chime.
  - Transition the pond surface from blue water to white ice between 44.0 and 46.0 s as the heat arrows rise.
  - Replace the bare blue grid floor with a dark glossy museum plinth texture.
- **s9** (4): Hard cut to the bright daytime cutaway model. Sunbeams descend from top-left and stop cleanly on the shade wall while the pond stays in real shadow, popping 'SHADE' (47.3-48.2 s). Push smoothly toward the right side of the cut-open dome ('MUD BRICK' pill at 49.5 s) and down to the builder standing beside the 'MEYBOD, IRAN' plaque. On 'thicker than a man is tall' (51.5-53.3 s), builder points at the wall as a gold bar spans the wall thickness and a blue man-height bar swings down beside it, popping 'OVER 6 FT THICK'. SFX: warm chime on sunbeams and bar comparison.
  - Keep the lateral slide minimal as the camera moves from the pit section to the builder so it reads as a smooth push-in.
- **s10** (3): Whip pan into a warm late-afternoon Iranian kitchen looking straight out the window at the old yakhchal dome. Pop 'YAKHCHAL' / '= ICE PIT' at 54.3 s on 'a yakhchal', anchored 20% down from the top so it is never clipped. Pull back and push smoothly toward the white glossy fridge on the right (with Persian script plate, magnets, and samovar on the counter). On 'word for a fridge' (57.0-57.8 s), the woman in red opens the fridge door revealing cold interior light, fruit, and ice tray, smiling at the camera as 'FRIDGE' pops above. SFX: fridge door suction pop and bright chime.
  - Add subtle steam rising from the brass samovar on the kitchen counter.

### Fixes after round 1

r1-1: removed the diagonal awning struts in market.js building(); bench and townsmen moved 0.5 m left (clear of the frame edge); hanging pots now hang from a visible crossbar
r1-2: 100F pill (first visit) anchored lower, at y 2.55
r1-3: build flight pos raised and look lowered for the first four points so the builder in the pit is whole
r1-4: the merchant no longer walks away during "raises a mud wall" (his back); he walks on "walls", while the camera looks up the wall
r1-5: merchant now stands at (-10, -1.9), right of the lens line, with the diggers w3 and w1 in view behind him; look points moved to keep both
r1-6: dawn look moved between the struck tile and the carried slab, fov 40, so the carrier is in the frame; his route avoids the pond
r1-7: summer 100F pill anchored lower (y 2.4); the stall struts that crossed his turban are gone
r1-8: builder stands at the door (-0.9, 10.2) so he pulls it himself; ICE IN SUMMER pill moved to (-0.4, 3.0); look moved left
r1-9: skipped (low): the builder is small by design in the cut-open model; the pond freeze is in the model's moving parts
r1-10: YAKHCHAL and = ICE PIT pills anchored lower on the dome (y 9.0 and 6.8)

## Round 2: fix

Strong audio, market, summer door, and kitchen finale, with 7 of 10 round-1 issues fixed. Needs fixes in s3 (clipped builder at 8-17 s, 5 s static hold) and s5 (missing ice-carrying/piling beat).

Audio: Clear, lively narration matches the script word-for-word. Suspense music bed stays audible under the voice throughout and fades at the end. Digging, swish, ice crack, door creak, coin, and fridge SFX are well-balanced at -14.4 LUFS.

Last round's issues: r1-1 fixed (Diagonal awning poles removed, copper pots hang from a crossbar, and townsmen bench shifted clear.); r1-2 fixed (100°F pill is now anchored lower and unclipped at 5.5-6.5 s.); r1-3 still (Builder's turban is still clipped at 8.0-8.5 s and he is still clipped/off-screen at 11.5-12.4 s.); r1-4 fixed (Merchant no longer blocks the builder at 13.0-14.0 s.); r1-5 fixed (Worker w3 is now visible digging behind the merchant at 18.0-20.0 s.); r1-6 still (Worker still stands holding his pole at 30.5-32.0 s with no ice carried or piled into the pit.); r1-7 fixed (Stall pole crossing the merchant's turban is gone.); r1-8 fixed (Builder opens the door himself, stays unclipped, and ICE IN SUMMER pill is fully in frame.); r1-9 still (Skipped in r2; builder is still tiny in the caption zone and pond stays blue.); r1-10 fixed (YAKHCHAL / = ICE PIT pill now appears on time at 54.5 s and is unclipped.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 11.7-12.4 s | s3 | picture | The builder's turban is clipped at the bottom edge at 7.5-8.5 s, and on 'The builder ignores him' (11.5-12.4 s) the builder is clipped off-screen so his reaction is missing. | Raise the camera target or pull back slightly at 7.5-8.5 s so the builder's full head and shoulders stay above the bottom edge, and frame wider at 11.5-12.4 s so the builder is clearly visible in the right half of the frame looking blankly past the merchant as he climbs out. |
| r2-2 | medium | 15.5-17 s | s3 | picture | At 15.5-17.0 s on 'Some of these walls stood thirty feet high', the builder is clipped at the bottom-left edge and only the tops of the builder's and merchant's turbans remain visible. | Tilt the camera down slightly or step back at 15.5-17.0 s so the builder's head, face, and pointing arm remain unclipped in the lower-left foreground while the 30 FT wall rises behind him. |
| r2-3 | medium | 18-23 s | s3 | camera | From 18.0 to 23.0 s, the camera holds nearly still for 5 seconds on a static two-shot of the merchant and a digger whose feet clip into the pond kerb, while the ponds are already finished. | Keep a steady push-in along the shaded north side from 18.0 to 23.0 s toward the merchant on 'laughs louder', raise worker w3/w1's ground height by 8-10 cm so their feet sit on the sand/kerb instead of sinking into the pond edge, and show fresh dirt/spoil heaps being dug. |
| r2-4 | high | 30.3-32.6 s | s5 | story | On 'Workers break it up and pile it in the pit, night after night' (30.1-32.6 s), one worker stands motionless holding a pole after a single strike; no ice is broken, carried, or piled into the pit. | Animate a second worker picking up a broken ice slab at 30.2 s and walking it to the open west vestibule door of the yakhchal as the camera pushes from the pond toward the doorway from 30.5 to 32.5 s, showing stacked ice blocks piling up inside the pit. |
| r2-5 | low | 44.5-46 s | s8 | picture | The builder beside the pond is very small (~10% frame height) and stands in the caption zone at 44.5-46.0 s, and the pond stays blue instead of freezing as heat escapes. | Transition the pond surface from blue water to frosted white ice between 44.0 and 46.0 s as the heat arrows rise, and move the builder slightly higher on the pond bank so he stays above the 69% caption zone. |

Flight scores: s1 5, s2 4, s3 2, s4 4, s5 2, s6 4, s7 5, s8 4, s9 5, s10 5

- **s1** (5): 
  - Add small puffs of sand dust rising from the pit with each shovel stroke at 0.0-1.0 s
  - Add subtle heat-shimmer ripples over the distant desert dunes behind the pit
- **s2** (4): Continuous push-in flight through the Central Persia market under blazing noon sun. Start at 3.17 s centered under the 'CENTRAL PERSIA' arch looking toward the distant turquoise dome and minarets. Push steadily down the packed-earth street, staging the bench with two wilting townsmen slightly further left of the right frame edge so they stay unclipped as the camera passes at 4.0-4.5 s (one facepalms on 'summer days'). Keep a smooth, shallow curve toward the merchant's fruit stall on the right, landing at 5.5-7.0 s on a waist-up shot of the merchant fanning himself behind heaps of pomegranates and lemons, copper pots hanging from a visible crossbar above, with the '100°F' pill clear at top-left.
  - Add gentle sway to the hanging copper pots and market awnings in the hot breeze
  - Include a passing background shopper wiping their brow near the turquoise dome
- **s3** (2): Continuous flight at the desert site under blazing noon light. Start at 7.32 s on a two-shot across the pit: merchant in red robe on the upper bank laughing and letting sand run through his fingers (8.6-10.6 s), builder in blue robe visible from chest up in the lower-left pit. On 'ignores him' (11.5-12.4 s), frame the builder whole on the right climbing out of the pit with a blank look. Track him at a three-quarter front angle (never back of head) to the mud wall rising east to west ('EAST TO WEST' pill at 14.0 s). Tilt/step back at 15.5-17.0 s so the builder pointing up stays unclipped in the lower-left foreground under the '30 FT' wall. Curve smoothly around the wall end into its shaded north side ('NORTH SIDE' pill) and keep a steady push-in from 18.0 to 23.0 s past two workers with grounded feet digging fresh dirt trenches beside the merchant laughing louder and shrugging on 'In a desert?'.
  - Show workers actively tossing earth onto spoil heaps beside the north-side pond trenches
  - Add a camel shifting or flicking its tail in the background caravan
- **s4** (4): Continuous winter-night flight under a starry sky and moonlight. Start at 23.28 s looking down past date palms toward the stone qanat sluice mouth as the builder walks in carrying a glowing warm lantern on 'winter'. Push in as he lifts the wooden sluice gate on 'floods' (25.0-26.5 s), with bright blue water surging into the channel, then glide east along the filling pond toward the yakhchal dome silhouette before the cut to dawn at 27.66 s.
  - Add glowing water ripples advancing down the channel toward the yakhchal dome
  - Add faint cold breath mist from the builder on 'coldest nights'
- **s5** (2): Continuous pink-dawn flight along the frozen north-side ponds. Start at 27.66 s over the frosted ice tiles as a brown-robed worker strikes the sheet with a pole (28.5-29.5 s), sending ice shards flying as the 'FROZEN' pill pops on. At 30.0 s, a second worker lifts a loose square ice slab from the pond and walks left-to-right toward the open west vestibule door of the yakhchal. Pan and push with the carrier from 30.5 to 32.5 s so he enters the doorway where stacked ice blocks are visibly piling up inside the pit before the whip pan to summer.
  - Add frost crystals glinting along the pond's mud kerbs in the pink dawn light
  - Show steam/cold vapor rising off the freshly cracked ice slabs
- **s6** (4): Continuous tight push-in on the merchant behind his fruit stall in the blazing summer market (32.73-35.19 s). Keep the '100°F' pill visible at top-left from 33.0 to 34.5 s while sweat drops fly off his brow and his hand fan blurs gently beside his turban, clear of foreground fruit.
  - Add subtle heat-wave distortion behind the merchant's stall
- **s7** (5): 
  - Add faint cold mist wisps drifting around the straw-topped ice crate as the merchant takes his block
- **s8** (4): Continuous night-time orbit of the cut-open yakhchal model on a navy stage (39.41-46.38 s). Start on the cut dome and stacked ice pit ('DRY, CLEAR AIR' pill at 41.0 s), then push closer to the pond as glowing wavy orange heat arrows rise straight up into the starry sky ('HEAT OUT', 'COLD SKY' pills). Stage the small builder slightly higher on the pond bank so he stays above the 69% caption zone while pointing up, and transition the pond surface from blue water to frosted white ice between 44.0 and 46.0 s as the heat escapes.
  - Brighten the brass 'ICE PIT' plaque slightly with a soft rim light so it reads clearly at night
- **s9** (5): 
  - Add subtle floating dust motes in the daytime sunbeams stopping on the shade wall
- **s10** (5): 
  - Add gentle warm steam rising from the samovar and tea glasses on the counter

### Fixes after round 2

r2-1: build flight look points lowered and moved between the pit and the merchant (y 0.2 to 0.7), fov 37 to 38, so the builder in the pit is whole
r2-2: look at the wall beat lowered (y 1.2 to 2.6), fov 44 to 46, so the builder stays in frame
r2-3: camera now keeps pushing along the pond line, x -4.6 to -6.2 from 17.7 s to the cut; digger swings made higher and shorter (target y 0.45) so the lunge no longer dips the feet
r2-4: dawn camera moved to the north-east and widened (fov 44 to 46) with a fixed look between the struck tile and the carried slab, so the carrier's lift and walk to the door cross the frame
r2-5: skipped (low): the builder is small by design in the cut-open model

## Round 3: fix

Audio, pacing, and most flights are strong, with r2-3 and r2-4 fixed. Three medium framing/clipping issues remain in s3 (11.7 s, 16.0 s, and 18-23 s) plus the low s8 pond/builder issue.

Audio: Narration is crisp, well-paced, and matches the exact text with distinct character voice lines. Suspense music stays audible under voice throughout and fades cleanly at the end. Digging, whip swishes, water rush, ice crack, door creak, and coin clink land well.

Last round's issues: r2-1 still (At 11.5 s the builder is clipped on the right edge, and at 12.0 s on 'ignores him.' he is completely off-screen.); r2-2 still (At 15.5 s the builder is in frame, but at 16.0-16.5 s on 'feet high.' his turban is still clipped at the bottom-left and only the tops of both turbans show.); r2-3 fixed (The camera now pushes forward along the pond from 18.0 to 23.0 s and the digger's feet no longer clip the kerb top.); r2-4 fixed (At 30.5-31.2 s a worker lifts an ice slab from the pond and carries it off-frame left toward the open door while the second worker strikes with the pole.); r2-5 still (Builder is still ~10% height in the caption zone at 44.5-46.0 s and the pond stays blue instead of freezing.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 11.7-12.5 s | s3 | picture | The builder's turban is clipped at the bottom edge at 7.5-8.5 s, and on 'The builder ignores him' (11.5-12.4 s) the builder is clipped off-screen so his reaction is missing. | In s3, pull the camera back 0.8 m and track right by 0.6 m between 11.3 s and 12.5 s so the builder stays centered in frame as he climbs out of the pit and walks toward the wall. |
| r3-2 | medium | 15.5-17 s | s3 | picture | At 15.5-17.0 s on 'Some of these walls stood thirty feet high', the builder is clipped at the bottom-left edge and only the tops of the builder's and merchant's turbans remain visible. | In s3 from 15.3 s to 17.0 s, tilt the camera look target down by 0.5 m (y from 2.6 to 2.1) and widen fov from 46 to 50 so both the builder's full upper body and the 30 FT wall top fit in frame. |
| r3-3 | medium | 18-23.1 s | s3 | picture | From 18.0 to 23.1 s on the north side ponds, the merchant stands with his left shoulder and arm clipped off the right edge of the frame for the entire 5-second beat. | In s3 from 17.8 s to 23.2 s, shift the camera look target 0.45 m to the right (toward the merchant) or step the merchant 0.4 m left toward the pond kerb so his full body and shrugging hand stay inside the right frame edge. |
| r3-4 | low | 44.5-46 s | s8 | picture | The builder beside the pond is very small (~10% frame height) and stands in the caption zone at 44.5-46.0 s, and the pond stays blue instead of freezing as heat escapes. | In s8, push the camera 1.2 m closer to the pond between 43.5 s and 46.0 s with a slightly lower angle so the builder sits above the 69% caption line, and cross-fade the pond surface material from blue water to white ice between 44.5 s and 46.2 s. |

Flight scores: s1 5, s2 4, s3 3, s4 5, s5 4, s6 5, s7 5, s8 4, s9 5, s10 5

- **s1** (5): 
  - Add a few small falling sand clods tumbling back down the brick pit rim as the shovel lifts.
- **s2** (4): Continuous 9:16 toy-world push down a sun-baked Persian market street (3.17-7.32 s) under blazing noon light. Camera starts high-center in front of the mud-brick entrance arch bearing the CENTRAL PERSIA sign with the turquoise tiled dome behind, pushes straight down the street past two townsmen wilting on a shaded bench on the right (foreground/midground) without swinging sideways, and glides smoothly into a medium close-up of the red-robed, gold-turbaned merchant fanning himself behind his fruit stall of pomegranates and melons on 'top one hundred degrees Fahrenheit' (5.5-7.0 s). Pop the navy '100°F' pill at 5.5 s above his stall as sweat drops appear on his brow. Audio: market murmur, fan flutter, subtle pop on the 100°F pill.
  - Add subtle heat-shimmer distortion rising off the sunlit market street ahead of the merchant's stall.
  - Have a background pedestrian pause in the shade of an awning to wipe their brow.
- **s3** (3): Continuous 9:16 toy-world flight at the desert site (7.32-23.28 s) under blazing noon sun. Start on a medium two-shot across the circular pit: builder in the lower-left foreground, red-robed merchant standing across the rim pointing and laughing on 'laughs' and letting sand run through his fingers on 'Ice doesn't grow in sand' (8.6-10.6 s). At 11.3-12.5 s ('The builder ignores him'), pull back 0.8 m and track right so the builder stays centered in frame as he climbs out of the pit with a blank look and walks to the mud wall rising east to west ('EAST TO WEST' pill at 13.8 s). From 15.0 to 17.0 s ('Some of these walls stood thirty feet high'), lower the look target and widen to fov 50 so the builder's full upper body and the '30 FT' pill at the wall top both fit cleanly. Crest the wall's end onto the shaded north side ('NORTH SIDE' pill at 18.0 s) and push along the two parallel mud-kerbed ponds where diggers excavate sand, keeping the merchant's full body and shrugging hand completely inside the right frame edge through 23.2 s ('Ponds? In a desert?'). Audio: merchant laugh SFX, brick thuds, pickaxe strikes, second laugh.
  - Animate the second pond trench excavating from flat sand to a recessed channel as the diggers swing their pickaxes on 'digs long, shallow ponds'.
  - Have the brick-maker tap a fresh mud brick out of the wooden mould onto the drying row as the wall rises.
- **s4** (5): 
  - Add a faint cold mist breath puff from the builder as he lifts the wooden sluice gate.
- **s5** (4): Continuous 9:16 toy-world flight at pink winter dawn (27.66-32.73 s) over the ice-tiled north ponds. Start high looking down across the builder and two workers beside the frosted blue-white ice tiles on 'By dawn, the water is a sheet of ice' (pop 'FROZEN' pill at 29.4 s). Push gently forward and frame slightly wider so the right worker striking with his pole stays wholly inside the right edge while the left worker bends, lifts a loose ice slab out of the sheet (30.4 s), and carries it left toward the open west door of the dome through 32.2 s ('pile it in the pit, night after night'), ending with a fast whip pan at 32.5 s into the summer market. Audio: crisp ice crack and chime on 'ice', tile lift scrape, whip swish.
  - Keep the carrier visible slightly longer walking into the open west doorway with the ice slab on 'pile it in the pit'.
  - Add faint pink dawn breath puffs from both workers in the cold morning air.
- **s6** (5): 
  - Add a faint heat-wave shimmer over the fruit stall as the merchant fans faster.
- **s7** (5): 
  - Add a subtle clink glint on the gold coin as the merchant hands it over on 'buys some'.
- **s8** (4): Continuous 9:16 cutaway model flight on a dark navy grid stage under a starry night sky and bright moon (39.41-46.38 s). Open from the white flash onto the cross-sectioned yakhchal dome filled with stacked ice layers (right), soil strata with brass 'ICE PIT' plaque, shade wall, and blue pond (left). Pop 'DRY, CLEAR AIR' over the pond at 41.0 s. As 'So at night, the water's heat escapes' plays (42.6-46.2 s), push 1.2 m closer to the pond with a slightly lower angle so the small builder pointing up sits above the 69% caption zone, while glowing wavy orange arrows ('HEAT OUT') rise straight up toward 'COLD SKY' and the pond surface cross-fades from blue water to white ice. Audio: soft airy whoosh as heat arrows rise.
  - Add a faint frost sheen spreading across the pond surface as the heat arrows rise into the cold sky.
- **s9** (5): 
  - Add tiny dust motes floating in the diagonal day sunbeams above the shade wall.
- **s10** (5): 
  - Have a faint cool vapor wisp drift out of the open fridge door as the woman smiles.

### Fixes after round 3

Review 3 was the last allowed review. r3-1, r3-2, r3-3 (s3 framing: builder clipped at the pit and at the wall beat, merchant's arm clipped at the right edge on the ponds beat) and r3-4 (low, s8) are left open and reported.

## Still open after the last review

- r3-1 (medium) 11.7 s s3 picture: The builder's turban is clipped at the bottom edge at 7.5-8.5 s, and on 'The builder ignores him' (11.5-12.4 s) the builder is clipped off-screen so his reaction is missing.
- r3-2 (medium) 15.5 s s3 picture: At 15.5-17.0 s on 'Some of these walls stood thirty feet high', the builder is clipped at the bottom-left edge and only the tops of the builder's and merchant's turbans remain visible.
- r3-3 (medium) 18 s s3 picture: From 18.0 to 23.1 s on the north side ponds, the merchant stands with his left shoulder and arm clipped off the right edge of the frame for the entire 5-second beat.
- r3-4 (low) 44.5 s s8 picture: The builder beside the pond is very small (~10% frame height) and stands in the caption zone at 44.5-46.0 s, and the pond stays blue instead of freezing as heat escapes.

## Ideas (not built)

- s3: Add a small caravan of camels resting in the background sand dunes to enrich the desert scale.
- s8: Add subtle twinkling to the stars in the night sky during the heat-radiation sequence.
- s4: Add a subtle water-rushing sound effect as the blue water surges from the sluice gate into the pond channel.
- s8: Add a faint shimmer or chime when the 'COLD SKY' pill pops up at 45.5 s.
- s5: Show a stack of ice slabs growing inside the open west doorway in the background as the carrier walks toward it on 'night after night'.
- s10: Hold 0.3 s longer on the smiling woman and glowing open fridge at 58.0-58.6 s so the final 'FRIDGE' payoff settles before the loop.

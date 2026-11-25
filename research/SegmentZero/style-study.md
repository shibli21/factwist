# Segment Zero: measured style study

Analysis only. Nothing of theirs is reused: no frames, models, characters, audio or scripts go into a Factwist video.

**Sample:** the channel's 5 most-viewed Shorts on 2026-11-25 (`top5.md`), each 1080x1920 at 30 fps.
**What was looked at:** all five 1 fps contact sheets (`sheets/`), 75 full-size frames (`look/*.jpg`, three frames each), 12 gridded native-resolution frames (`anat/`), nine 10 fps action bursts (`bursts/`), two runs of ten consecutive 30 fps frames (`step/`), caption crops (`cap/`).
**What was measured in Python:** `scripts/measure.py`, `events.py`, `litshade.py`, `scene_palettes.py`, `stepcheck.py`, `patches.py` (results in `measure.json`, `events.json`, `scene_palettes.json`).
**What agy did:** watched `t62JpTmUGNs` only (`agy/t62JpTmUGNs.md`). Its shot list is used in section E. One of its claims is contradicted by the frames (section B).
**Not done:** nobody watched the videos in motion at full speed, and nobody listened to the audio except agy on one video.

Short names: train-sand `t62JpTmUGNs`, empty-lawn `0onFRmC_qJ8`, gym-tunnel `at0Zr2AVcMA`, red-baron `UmNxiv1XK-k`, nobel-jar `pesHEx2iVts`.

> **Cleanup, 2026-11-26 (owner's instruction):** the downloaded video, the frame dumps, bursts and crops were deleted once the look was built. What remains: this file, `top5.md`, `sheets/t62JpTmUGNs.jpg`, five gridded frames in `anat/`, the measurement scripts and their JSON results, and the agy notes. Most frame paths cited below no longer exist; re-download with `yt-dlp` to re-check a claim.
>
> **Scope change, 2026-11-25 (owner's instruction):** the target is the train video `t62JpTmUGNs` only. The frames, sheets, bursts and downloads of the other four videos were deleted, so paths below that point into `frames/0onFRmC_qJ8`, `frames/at0Zr2AVcMA`, `frames/UmNxiv1XK-k`, `frames/pesHEx2iVts`, `look/lawn_*`, `look/gym_*`, `look/baron_*`, `look/jar_*`, `anat/full*` and the gym, jar and lawn bursts no longer exist. Findings taken from them are kept as written, but can no longer be re-checked here. Re-download with `yt-dlp` if needed.

## Read this first: there are three looks, not one

| Look | Videos | World | Characters |
|---|---|---|---|
| 1. Flat cel (24 Oct) | nobel-jar | Flat colours, thin ink outline, heavy window bloom, almost no texture | Tall capsule body, white ball head, thin black limbs |
| 2. Inked low-poly (28 Oct to 2 Nov) | red-baron, gym-tunnel, empty-lawn | Low-poly 3D with a black ink outline on every object, hard sun shadows, painted textures (grass strokes, wood grain) | Same build, toon-lit, cast shadows |
| 3. Glossy toy (19 Nov) | train-sand | Physically lit 3D: polished paint, brass, depth of field, haze, soft smoke, rain, sparks. **No outline on the world** | Same build, still flat-shaded with an ink outline, so they read as drawings standing in a toy world |

The owner's description (teal and gold locomotive, polished brass, golden hour) is look 3. Unless a line says otherwise, the target values in section H are from train-sand. Character values hold across all five.

---

## A. Stickman anatomy

Measured on gridded native frames. `D` = head diameter including its outline. All lengths are in units of `D`.

| Part | Train engineer (`anat/engineer_z.jpg`) | Palace general (`anat/full2.jpg`, right) | Nobel laureate (`anat/full4b.jpg`, left) | Gym prisoner (`anat/full4b.jpg`, right) |
|---|---|---|---|---|
| Head diameter D, px of 1920 | 146 | 300 | 210 | 173 |
| Head as share of height (no hat) | 0.36 | 0.33 | 0.29 | 0.35 |
| Torso height | 0.80 D | 1.15 D | 1.45 D | 0.72 D |
| Torso width | 0.77 D | 0.86 D | 0.82 D | 0.75 D |
| Leg length | 1.11 D | 0.85 D | 0.95 D | 0.84 D |
| Leg and arm line thickness | 0.027 D (4 px) | 0.030 D (9 px) | 0.036 D (7.5 px) | about 0.03 D |
| Head outline thickness | 0.034 D (5 px) | about 0.027 D | about 0.03 D | about 0.03 D |
| Hand diameter | 0.14 D (black ball) | 0.10 D (black ball) | 0.11 D (black ball) | about 0.10 D |
| Whole figure, share of frame height | 24% (with cap) | 49% | 37% | 26% |

**Working proportions for a rebuild (no hat): head 1.0 D, torso 0.8 D tall by 0.77 D wide, legs 1.0 D, total about 2.8 D. The head is 33 to 36% of the height.** The torso overlaps the head by about 0.07 D; there is no neck.

- **Head:** a sphere. Fill is off-white, never pure white: `#fef9e8` in daylight. It is shaded in two flat tones only; the darker tone is 0.90 to 0.95 of the lit one (`#f4e8dd` on the engineer, a soft band along the lower rim). No specular highlight, no gradient to grey.
- **The head takes the colour of the scene light:** `#fef9e8` golden hour, `#fde5a6` late sun (red-baron), `#feca92` dusk (gym-tunnel), `#9dacd4` night (nobel-jar), lamp-lit underground `#9e8d86`.
- **Outline:** near-black with a warm tint, `#130c10` on the engineer, `#090000` to `#291b0f` elsewhere. Even weight, 3 to 3.4% of D, on the head, torso, hat and props held in the hand. It does not taper.
- **Torso:** a bean or capsule, flat-shaded in two tones like the head. It carries a drawn costume texture, not modelled cloth: pinstripe denim overalls with pockets and buttons, a yellow dotted neckerchief with a knot (engineer); buttons, belt with gold buckle, pockets, epaulettes, sash, medals (others). Coats and dresses are long cones reaching 1.4 to 1.6 D.
- **Arms:** two styles. (a) Thin ink lines, same weight as the legs, ending in a ball hand (train, gym, jar). (b) Sleeves: an outlined tube in the garment colour, about 0.07 D wide, ending in a dark ball hand (empty-lawn coats, `look/lawn_a.jpg`). Arm length is 0.95 to 1.05 D.
- **Elbows and knees:** arms bend at one sharp elbow when they hold or gesture (`anat/full4b.jpg`, blue-suit laureate; `anat/engineer_z.jpg`). Legs are single lines with no knee: straight when standing, bowed into an arc when running (`step/kitchen10.jpg`).
- **Hands:** a ball, 0.10 to 0.14 D, black on most characters. The red engineer has white mitten gloves with an ink outline, 0.19 D (`anat/redeng_z.jpg`). A hand that grips shows one thumb bump. No fingers anywhere.
- **Feet:** tiny. A short black dash or a boot stub about 0.08 D wide by 0.2 D tall (`anat/full2.jpg`). The kitchen figure has striped sock ovals about 0.32 D long.
- **Face:** drawn on the front of the sphere like a decal, in the ink colour. It sits 45 to 60% of the way down the head. When the head turns, the features slide toward the facing side and squash horizontally (`look/baron_b.jpg` left panel, `look/gym_e.jpg`). From behind there is no face, only hair (`look/lawn_b.jpg` middle panel).
  - Eyes at rest are **half-lidded**: a straight thick lid line with a filled dark half-disc under it, each about 0.2 D wide, about 0.2 D apart.
  - Eyes seen: half-lidded; wide ring with a small pupil (shock); large ring with a blue iris and a white highlight (innocent or close-up); closed upward arcs (laugh); flat closed lines; slanted lids (anger).
  - Brows: separate short strokes above the lid, tilted for mood.
  - Mouths seen: small smirk curve; flat line; wavy squiggle (worry); small "o"; open D-shape with tongue and upper teeth (laugh); gritted-teeth grid; frown under a moustache.
  - Extras: blue sweat drops beside the head, freckles, moustaches and beards as solid painted shapes, round glasses.
- **Hair, hats and accessories:** these are the most detailed parts and **are real shaded 3D objects with the ink outline added**. The engineer's cap has panel seams, a stitched leather band, and brass goggles with glass that shows a reflection (`anat/engineer_z.jpg`). Also seen: peaked caps with a red band and badge, shako with a gold eagle, steel helmets, flying helmet with goggles, top hat, bicorne, crown, bonnet with a flower. Hair is a cap shape on the sphere with a few lighter strand strokes.
- **Variant:** the "you" figure in the kitchen analogy (`anat/kitchen_g.jpg`) is a simpler drawing: D = 228 px, plain teal bean torso `#00ab98` with three white buttons, limb lines 0.055 D, four hair strands, black ball hands 0.19 D, and a 1 to 2 px pale fringe outside the ink line.

**True 3D model, 2D card or AI image? True 3D, toon-shaded.** Evidence:
- It rotates: back view (`frames/0onFRmC_qJ8/s008.jpg`), top-down view (`frames/at0Zr2AVcMA/s004.jpg`), three-quarter turns with the face sliding round the sphere (`frames/UmNxiv1XK-k/s010.jpg`).
- It casts shadows on the scene: long ground shadows in `frames/at0Zr2AVcMA/s004.jpg` and `frames/UmNxiv1XK-k/s039.jpg`.
- It receives scene shadows: dappled tree shadow crosses the sentry's head and coat with a hard edge (`frames/0onFRmC_qJ8/s002.jpg`).
- It receives light colour (head colours above) and is reflected in the kitchen floor (`frames/t62JpTmUGNs/s043.jpg`).
- It is identical from frame to frame and video to video; no morphing.

## B. Stickman motion

- **Interpolation: smooth, at 30 fps.** In the kitchen run the camera is static (top-strip change 0.08 per frame) and the figure's pose differs in every one of ten consecutive frames (`step/kitchen10.jpg`); no frame pair was unchanged in any of seven tested passages. agy reported "stepped on 2s and 3s"; the frames do not support that. agy sampled at about 5 fps.
- **Walk:** a compass walk. Straight legs scissor from the hip and cross in an X in three-quarter view; arms hang with a small swing; the body bobs a few percent of D and tilts slightly (`bursts/lawn_walk.jpg`). About 0.5 s per step.
- **Run:** legs bow into arcs, about 0.2 s per step (6 frames), arms pumping, one bent up to the chin (`bursts/kitchen_slip.jpg`).
- **Idle:** close to still. No blink was seen in the sampled frames. Life comes from the moving camera, a slow lean, and face swaps.
- **Expressions change by instant swap**, one frame, no blend: half-lidded to wide rings and back within about 0.4 s (`bursts/lawn_walk.jpg` frames 4 to 8; `bursts/lawn_tsarina.jpg`).
- **No lip sync.** The narrator does all voices; a mouth is either a held shape or a held open laugh.
- **Squash and stretch:** none on the bodies. Emphasis comes from whole-body lean (15 to 20 degrees), motion blur on fast moves, and dust puffs.
- **Props in hand:** the prop is attached at the ball hand and the arm bends at the elbow to reach it; the hand overlaps the prop with a thumb bump (sack, rifle, lever, phone).

Actions seen (seconds from the start, read from 1 fps frames, so each is good to about 1 s; train-sand times are agy's):

| Video | Time | Action |
|---|---|---|
| train-sand | 0.0 to 2.8 | Stands on the boiler, leans forward and tips a sack ("SAND 100 LB") into the dome; sand stream and dust |
| train-sand | 7.4 to 9.4 | Shrug with both arms up, smirk |
| train-sand | 11.0 to 12.8 | Leans out of a cab window, points with a gloved hand, open-mouth laugh, head bob |
| train-sand | 18.6 to 20.0 | Sits in the cab beside a cat, deadpan |
| train-sand | 26 to 41 | Laughs out of the cab window; at 40 switches to shock with sweat drops |
| train-sand | 41.3 to 44.8 | Runs on the spot on a glossy floor, slipping |
| train-sand | 50.6 to 51.4 | Pulls a lever with a red knob, arm as one straight line |
| train-sand | 56.6 to 58.6 | Waves one arm up and down, begging |
| empty-lawn | 0 to 4 | Stands at attention holding a rifle upright; eyes switch to shock and back |
| empty-lawn | 5 to 7 | Two officers walk side by side |
| empty-lawn | 9.3 | Presents the rifle diagonally across the chest |
| empty-lawn | 23, 28 | Shrug with both arms out (archivist, then general) |
| empty-lawn | 25 to 27 | Whispers behind a hand to a neighbour |
| empty-lawn | 31 to 33 | Points with a straight arm; child walks beside a parent |
| empty-lawn | 35 to 38 | Leans toward a flower, switches to a laugh |
| empty-lawn | 48 | Child raises both arms, cheering |
| gym-tunnel | 3 to 4 | Cheer with both arms up; run-up and vault |
| gym-tunnel | 5 to 7 | Guard crouches to look under a hut, hand on hip |
| gym-tunnel | 8 to 11 | Two men carry a box on poles |
| gym-tunnel | 13 to 16 | Vaults over the box in an arc, tumbling, with motion blur; dust balls on landing |
| gym-tunnel | 17 to 24 | Drops down a shaft; lies flat and digs with a small tool |
| gym-tunnel | 31 to 37 | Four men strain to carry the box: gritted teeth, sweat drops, bent bodies |
| gym-tunnel | 47 to 50 | Head and arms rise out of a hole in the ground, wide eyes |
| red-baron | 4 to 5, 16 to 20 | Sits in a cockpit, scarf trailing; face switches anger, shock, scream |
| red-baron | 12 to 14 | Officer stands with a hand on his hip and scolds |
| red-baron | 38 to 41 | Holds up a phone at arm's length, hand on hip |
| nobel-jar | 0 to 2 | Column of soldiers marches in step |
| nobel-jar | 2 to 3 | Peeks round a door edge, sweat drop |
| nobel-jar | 6 to 8 | Two men stand with hands clasped; one gestures |
| nobel-jar | 26, 37 | Points at a shelf with a straight arm |
| nobel-jar | 28 to 31 | Soldiers search: one opens a drawer, one is hit by a flying paper |
| nobel-jar | 48 to 49 | Holds a pipette over a beaker |

## C. World rendering

Look 3 (train-sand) unless stated.

**Materials** (impressions from highlight size and reflection sharpness; not measurable exactly):

| Surface | Base colour | Roughness | Metalness | Notes |
|---|---|---|---|---|
| Painted metal, boiler and cab | teal `#1981a0` lit, `#135867` shade; red `#c44140` lit, `#501a21` shade | 0.25 to 0.35 | 0 with a clear coat | A long soft sky highlight runs along the cylinder; saturation stays 0.78 to 0.84 in light and shade |
| Polished brass and gold trim | `#fbc064` to `#fcef87` lit, `#d6bc80` mid | 0.15 to 0.25 | 1 | Bands, dome, bell, cylinder caps; four-point star glints flash for about 0.3 s (0.8 s, 8.4 s) |
| Smokebox black | `#1c1e3a` top, `#2b2426` below | 0.35 | 0.5 to 1 | The top picks up blue from the sky |
| Bare steel rods and tyres | `#a7aeaf` to `#d8dcd5` | 0.3 | 1 | Wheel rims, side rods |
| Copper pipes | orange-red, median `#a73c0b` | 0.4 | 1 | Thin curved tubes on the boiler |
| Wood (sleepers, hut, platform) | `#644d5e` in shade, `#988967` lit | 0.8 to 0.9 | 0 | Plank lines and grain |
| Gravel ballast | `#3b334c` in shade, `#605e66` overcast | 1 | 0 | Real small stones, each a low-poly pebble, with scattered leaf cards in autumn |
| Cloth and characters | flat two-tone | n/a | n/a | Not physically lit |
| Kitchen floor tile | teal `#348788`, cream `#e0d2b4` | about 0.15 | 0 | Blurred mirror reflection of the window and the figure |

- **Reflections:** environment reflections on metal and paint, plus one planar floor reflection. No object reflects a neighbouring object in the sampled frames.
- **Outlines:** none on the world in look 3. In look 2 every object has a black outline about 2 to 3 px at 1080 wide, plus drawn interior lines (plank seams, wing ribs).
- **Hero prop detail** (teal locomotive, `anat/engineer.png`): about 19 kinds of small part: gold boiler bands (6), long handrail with stanchions, rivet ring on the smokebox, sand dome, steam dome with finial, bell in a yoke, flared smokestack, headlamp box, copper pipes (3), running board, cylinders with banded caps, spoked wheels (12 to 16 spokes), steel tyres, side rods and crossheads, arched cab windows, raised panel frames, rivet rows on the cab, gold number "1", red cowcatcher, tender with low-poly coal lumps.
- **Light direction:** train opening has a low sun, about 15 to 25 degrees up, from camera right and slightly behind, giving a warm rim and long platform shadows. gym-tunnel has the sun about 30 degrees up. empty-lawn has high sun through a canopy, dappled.
- **Light and shadow colour, same surface** (`scripts/litshade.py`, k-means on one hue band):

| Surface | Lit | Shade | Shade luma / lit | Shade R, G, B multipliers |
|---|---|---|---|---|
| Sand, gym yard | `#deaf64` | `#664f2d` | 0.45 | 0.46, 0.45, 0.45 (neutral) |
| Grass, lawn at noon | `#65ba20` | `#33730d` | 0.60 | 0.50, 0.62, 0.41 |
| Wood floor, office | `#be7536` | `#55280a` | 0.37 | 0.45, 0.34, 0.19 (warmer) |
| Red triplane fabric | `#b8132f` | `#68080e` | 0.51 | 0.57, 0.40, 0.29 |
| Red cab paint, train | `#c44140` | `#501a21` | 0.41 | 0.41, 0.40, 0.52 (**cooler, violet**) |
| Teal boiler, train | `#1f7b8d` | `#135867` | 0.71 | 0.60, 0.71, 0.73 (cooler) |
| Blue cab, overcast | `#20426e` | `#0a1b33` | 0.41 | 0.30, 0.41, 0.46 |

  Rule: a cast shadow is 0.41 to 0.51 of the lit luminance. In looks 1 and 2 the shadow keeps the surface hue. In look 3 the shadow leans violet-blue (shaded gravel `#3b334c`, shaded sleeper `#644d5e`) against a warm gold key.
- **Shadow softness:** look 2 has hard edges with a narrow penumbra (about 3 to 6 px at 720 wide). Look 3 is softer, and contact shadows under wheels and rails are dark.
- **Ambient and fill:** lilac-grey. The golden-hour sky is `#b7aebb`, a pale haze, not blue. The overcast sky is `#8c8e98`.
- **Bloom:** strong on light sources and whites. Window glow in nobel-jar spreads about 5% of the frame width (`frames/pesHEx2iVts/s007.jpg`). Sparks, lamp bulbs and the sun bloom. Five transitions in train-sand are a full-frame white bloom flash.
- **Fog and haze:** far hills are flat blue-grey silhouettes. The golden-hour forest drops to saturation 0.06 to 0.14 (`#5a605b`) while the foreground teal is at 0.84.
- **Depth of field:** present in look 3 and in close-ups of look 2. In train-sand the top third of the frame has a median Laplacian variance of 168 against 4,057 in the middle third, so the background carries about 1/24 of the fine detail. Share of 40 px blocks that are sharp (variance above 120): train 73%, lawn 72%, gym 53%, baron 35%, jar 49%. Flat sky and sand also score as soft, so these shares overstate blur.
- **Backdrop:** hills covered in hundreds of small low-poly conifers and round leaf clumps, softened by depth blur and haze so they look painted. In mid-distance they are plainly separate 3D trees (`frames/t62JpTmUGNs/s034.jpg`). Looks 1 and 2 use faceted low-poly canopies with brush-stroke textures and a gradient sky with flat cloud shapes.
- **Ground detail:** individual pebbles, sleepers, rail profile, grass tufts as blade cards, fallen leaves as flat cards in four colours, footprints and dust decals on sand.
- **Smoke, steam and particles:** look 3 uses soft semi-transparent smoke that fades upward, spark streaks (orange-yellow lines 20 to 80 px long with bloom), and rain as thin vertical streaks. Looks 1 and 2 use clusters of outlined cream spheres for smoke and dust (`frames/UmNxiv1XK-k/s025.jpg`).
- **Motion blur:** heavy directional blur during whip moves and on spinning wheels.

## D. Colour

Swatches are k-means centres (7 clusters, Lab space) with the share of pixels.

| Scene type | Swatches | Mean saturation | Mean luma |
|---|---|---|---|
| Day, golden hour, rail yard (train 0 to 14 s) | `#607067` 24, `#4d5459` 22, `#35314b` 20, `#201a28` 16, `#988967` 8, `#c8c0a1` 6, `#9b3e2e` 3 | 0.36 | 0.33 |
| Day, overcast and rain, autumn (train 26 to 60 s) | `#605e66` 25, `#43444a` 23, `#23242c` 13, `#6e3632` 13, `#8c8e98` 12, `#c1bbae` 8, `#a16c2c` 6 | 0.33 | 0.36 |
| Day, noon, park (empty-lawn) | `#5c721b` 24, `#ebd69d` 20, `#4a4b22` 19, `#8f7359` 14, `#251e0f` 9, `#95b1be` 8, `#8ea22d` 7 | 0.56 | 0.48 |
| Day, noon, prison yard (gym-tunnel) | `#ddb270` 36, `#413e22` 15, `#29251b` 12, `#685b3f` 11, `#5ea0cf` 9, `#e99f31` 8, `#a57a43` 7 | 0.56 | 0.50 |
| Day, sky and airfield (red-baron) | `#f6ebcb` 33, `#392113` 16, `#96b9d5` 15, `#d7b57c` 10, `#9c7e57` 9, `#5f4a2d` 9, `#a11327` 9 | 0.41 | 0.59 |
| Sunset and dusk (red-baron, gym-tunnel) | `#1f1411` 22, `#462f30` 21, `#fbd88e` 20, `#673f1c` 17, `#99693f` 8, `#d9a98a` 8, `#9a638e` 3 | 0.52 | 0.39 |
| Night (gym-tunnel, nobel-jar) | `#1b1a12` 21, `#372f17` 20, `#5f555b` 17, `#6881ab` 13, `#061b4b` 13, `#efa326` 12, `#cad0e1` 4 | 0.57 | 0.31 |
| Interior, warm (empty-lawn) | `#eed38a` 31, `#be9e6e` 16, `#4b2b13` 14, `#1b110b` 13, `#854d29` 12, `#b96a2f` 11, `#6c9725` 4 | 0.59 | 0.50 |
| Interior, lab and hall (nobel-jar) | `#c8d999` 27, `#5f3f21` 18, `#f8edce` 14, `#c69c71` 13, `#a55a35` 11, `#666553` 10, `#1f1a14` 8 | 0.42 | 0.57 |
| Interior, kitchen (train 42 to 45 s) | `#e0d2b4` 36, `#c4bea4` 26, `#348788` 16, `#929682` 10, `#f8f2d9` 6, `#ebbf1b` 3 | 0.29 | 0.71 |
| Cutaway, underground (gym-tunnel) | `#fab02a` 37, `#352b18` 14, `#df8a1e` 13, `#e9bf80` 11, `#63a4d3` 11, `#aa7334` 7 | 0.71 | 0.57 |
| Diagram, micro-world (nobel-jar) | `#f9b32a` 30, `#fdc85a` 28, `#d59320` 12, `#fddd9e` 11, `#c45207` 11 | 0.75 | 0.68 |
| Diagram, map (gym-tunnel) | `#fcd478` 53, `#8eb79a` 26, `#7fab93` 10, route line `#c05332` | 0.41 | 0.75 |
| Diagram, dark stage with a glowing prop | `#13170e` 27, `#65595e` 19, `#473633` 19, `#e9b367` 11, `#d8dcd5` 10 | 0.41 | 0.37 |

Whole-video figures (`measure.json`):

| Video | Mean saturation | Mean luma | Luma p5 to p95 | Pixels with saturation over 0.5 | Warm / green / cool / grey share | Corner luma / centre |
|---|---|---|---|---|---|---|
| train-sand | 0.31 | 0.42 | 0.12 to 0.86 | 22% | 27 / 3 / 26 / 44 | 0.92 |
| empty-lawn | 0.51 | 0.53 | 0.10 to 0.92 | 50% | 55 / 22 / 8 / 15 | 0.89 |
| gym-tunnel | 0.59 | 0.50 | 0.11 to 0.81 | 75% | 75 / 7 / 15 / 3 | 1.11 |
| red-baron | 0.41 | 0.59 | 0.09 to 0.96 | 40% | 52 / 4 / 11 / 33 | 0.98 |
| nobel-jar | 0.45 | 0.58 | 0.15 to 0.92 | 42% | 64 / 11 / 6 / 19 | 0.83 |

Grading traits:
- **Look 3 is darker and far less saturated overall than looks 1 and 2** (saturation 0.31 against 0.41 to 0.59; luma 0.42 against 0.50 to 0.59). 44% of its pixels are near-grey. The colour sits in a few saturated hero surfaces (teal at 0.84, red at 0.68, brass at 0.60) against a grey-violet world. That contrast is what makes the props look glossy.
- Blacks are lifted: fewer than 1% of pixels fall below luma 0.06 in train-sand and gym-tunnel. Whites rarely clip, except the bloom flashes and the red-baron sky (12% above 0.94).
- Vignette is weak: corners are 8 to 17% darker than the centre in four videos, which is partly composition (dark ground at the bottom). Treat it as 0 to 10%.
- Tint: warm highlights and violet-blue shadows in look 3; warm everywhere in looks 1 and 2.

## E. Camera and editing

- **The camera almost never stops.** Share of frames with visible change (mean absolute difference over 1.5 of 255): train 93%, gym 89%, baron 81%, jar 75%, lawn 71%. Identical consecutive frames: 1 to 7%.
- **Picture changes** (a cut, a whip, a flash or a fast move; `scripts/events.py`):

| Video | Events | One every | Median gap | 10th to 90th percentile | Longest calm stretch |
|---|---|---|---|---|---|
| train-sand | 35 | 1.71 s | 1.55 s | 0.42 to 3.29 s | 4.8 s |
| empty-lawn | 48 | 1.04 s | 0.93 s | 0.25 to 1.86 s | 3.7 s |
| gym-tunnel | 24 | 2.13 s | 0.63 s | 0.23 to 6.88 s | 9.0 s |
| red-baron | 32 | 1.81 s | 1.37 s | 0.35 to 4.55 s | 5.5 s |
| nobel-jar | 42 | 1.40 s | 1.30 s | 0.48 to 2.45 s | 4.7 s |

- **Shots in train-sand** (agy's list, checked against the event times): 16 shots in 61.7 s, mean 3.9 s, shortest 1.2 s, longest 6.6 s. Transitions: 9 whip pans with motion blur, 5 white bloom flashes (about 0.3 s each, at 15.8, 20.3, 24.5, 28.5, 35.5 s), 2 hard cuts (41.33 and 44.77 s, into and out of the kitchen analogy).
- **Older videos cut harder:** empty-lawn has 42 hard cuts, including a run of 10 cuts 0.25 to 0.35 s apart at 44 to 47 s (the guard changing through 60 years). gym-tunnel and nobel-jar also use cross-dissolves of about 0.5 s for the passage of time (`look/gym_c.jpg` right panel, `look/jar_d.jpg` right panel).
- **Camera moves seen:** push-in along a prop; orbit round a character; crane up to a high rear view; low tracking beside wheels; whip pan between two subjects in the same place; push through the ground into a cutaway; macro push to a wheel on a rail. One shot is static (the kitchen).
- **One shot often carries several beats:** the camera tracks a wheel, tilts up to the cab, then pulls back, without a cut.
- **Framing of characters:** wide, the figure is 23 to 26% of the frame height; medium, 37 to 49%; close, the head alone is 13 to 16% of the height and 22 to 28% of the width; extreme close-up, the face fills the frame (`frames/UmNxiv1XK-k/s007.jpg`). Characters stay inside the middle 60% of the width, with the head above the caption line.

## F. Captions and overlays

- **Font look:** a heavy geometric sans, close to Montserrat ExtraBold or Black. **Sentence case as spoken, not capitals**, with the sentence's punctuation kept.
- **Colour:** white fill, black outline about 6 px at 1080 wide, plus a soft dark drop shadow about 4 px down.
- **Words:** 1 to 2 per caption, 3 at most ("a brand-new"). One line only.
- **Position:** centred, vertical centre at **68.7 to 69.7% down** in all five videos (interquartile range under 0.6 points).
- **Size:** look 3: ascender height about 60 px of 1920 (3.1%), x-height about 43 px (2.25%). Looks 1 and 2 are about 70% of that. Median caption width 20 to 31% of the frame.
- **Animation:** a straight swap on the word, no fade. agy reports a small scale pop on key words in train-sand; the 30 fps crops (`cap/anim.jpg`) show a swap and at most a few percent of size change. No colour highlight on any word.
- **Watermark:** "∅ SEGMENT ZERO", small letter-spaced capitals in the same family, white at roughly 55 to 65% opacity. About 26% of the frame width, cap height about 17 px. It moves between three places: top left (x 4%, y 9%), top right, and left at y 52%.
- **In-world labels:** crisp signs and stencils, stable across camera moves: "SAND 100 LB", "SAND CREEK", a "PAID BY THE TON" board, "PARCEL", "LAB. 3", "AQUA REGIA HCl : HNO3 3:1", book spines with years, "NO GOLD LEAVES GERMANY".
- **Diagram overlays:** dark navy pill badges with a pale blue outline and white heavy text ("1 TON", "$0", "PAID", "COAL", "HILL 1", "GRIP" with a red cross or green tick); a small route-profile panel at the top centre (27% of the width, y 4 to 8%) showing two dots climbing three numbered hills; a cyan see-through "x-ray" of the locomotive with the sand pipe drawn as a glowing cream tube; cutaway boxes of the tender (coal over water); expanding white sound rings in the tunnel cutaway; a flat two-colour map with a red route line.
- **End card:** a red pill "Subscribe for more" near the top for the last 1.5 s, over the final shot.

## G. Real 3D, AI video, or a mix?

**Real 3D, rendered, with 2D motion graphics on top. No sign of AI-generated video.** The characters are 3D toon-shaded models.

- Small parts hold still: rivet rows, boiler bands, spokes and side rods keep their count and position across a full camera move.
- Text holds still: every sign listed in F reads the same in every frame it appears in, including small text.
- Geometry holds under rotation: the same character seen from the front, back and above; the locomotive seen from six angles.
- No morphing, no melting hands, no boiling edges in 75 full-size frames and 110 burst frames.
- Repeated instances are exact copies (statues, soldiers, trees, pebbles), which is what a 3D engine does and a video model does not.
- The renderer looks like a rasteriser, not a path tracer: environment reflections only, shadow-map style shadows, screen effects for bloom, blur and depth of field. **Everything seen is within reach of three.js.** Which tool they use (three.js, Blender Eevee, a game engine) cannot be told from the frames.

## H. To rebuild this in three.js: 15 traits in priority order

| # | Trait | Value to hit |
|---|---|---|
| 1 | Two rendering styles in one frame | World: physically based materials, no outline. Characters: two flat tones plus an ink outline |
| 2 | Glossy hero paint | `MeshPhysicalMaterial`, roughness 0.25 to 0.35, metalness 0, clearcoat 1, clearcoat roughness about 0.1; teal `#1981a0`, red `#c44140`; needs an environment map so a sky highlight runs along curved parts |
| 3 | Brass and steel trim | metalness 1, roughness 0.15 to 0.25, brass `#fbc064` (mid `#d6bc80`), steel `#a7aeaf`; thin bands, rails and caps on every hero prop |
| 4 | Stickman proportions | head 1.0 D, torso 0.8 D tall by 0.77 D wide, legs 1.0 D, arms 1.0 D; head 33 to 36% of the height; no neck |
| 5 | Limbs as thin ink lines | thickness 0.03 D, colour `#130c10`, unlit; one sharp elbow; legs with no knee (straight, or one arc when running); ball hands 0.10 to 0.14 D |
| 6 | Head | sphere, `#fef9e8`, two tones with the dark tone at 0.92 of the lit one, multiplied by the light colour of the scene; ink outline 0.034 D |
| 7 | Face as a swappable decal | half-lidded default; about 8 eye shapes and 7 mouth shapes; swap in one frame; no lip sync; decal slides with head turn |
| 8 | Real hats and props | modelled, physically shaded, with seams, bands, goggles; same 0.034 D outline |
| 9 | Key and shadow | low warm sun 15 to 25 degrees up; cast shadow at 0.41 to 0.51 of lit luminance, tinted violet-blue (R 0.41, G 0.40, B 0.52); soft edge |
| 10 | Muted world, saturated heroes | whole-frame mean saturation 0.31 to 0.36 and luma 0.33 to 0.42; hero paint saturation 0.68 to 0.84; near-grey pixels about 44% |
| 11 | Haze and depth of field | background detail about 1/24 of the subject's; far forest saturation 0.06 to 0.14; sky `#b7aebb` |
| 12 | Hero prop detail | about 19 kinds of small part on the main prop; real pebbles, sleepers, leaf cards on the ground |
| 13 | Camera | moving in 90% of frames; a picture change every 1.0 to 2.1 s; shots 1.2 to 6.6 s; whip pans with motion blur; white bloom flash about 0.3 s between places |
| 14 | Effects | bloom on brass glints, sparks and lamps; soft fading smoke; spark streaks 20 to 80 px; rain streaks; wheel motion blur |
| 15 | Captions and overlays | heavy geometric sans, sentence case, white with a 6 px black outline, 1 to 2 words, centred at 69% down, ascender 3.1% of the height; navy pill labels; cyan x-ray cutaway |

Factwist differences to decide on, not copy: Factwist captions are Archivo Black at 67% down; Factwist's ink is `#2b232c`; Factwist's people are pill-bean bodies already, so traits 4 to 8 are a change of limb style, head shading and face system more than a new character.

## I. What could not be determined, and where to look

Could not determine:
- Which software renders it.
- Exact roughness, metalness and light intensities. The values in C and H are estimates from highlight shape.
- Whether the engineer casts a shadow on the boiler in train-sand; he is too small in frame. Cast shadows are confirmed only in looks 1 and 2.
- Whether the far hillside is geometry or a card. Mid-distance trees are geometry; parallax on the far hill was not measured.
- Whether characters blink. None seen, but only about 300 frames of faces were viewed.
- Whether captions pop in scale. agy says yes; the crops show at most a few percent.
- The exact caption font. It was matched by eye only.
- Sound, music and voice: only agy's notes for one video, unverified.
- Whether the pale fringe on the kitchen figure is deliberate or a compositing edge.
- Shot counts for the four older videos. Section E gives picture-change events for them, which also count fast moves inside a shot.

Most telling frames (absolute paths):

| What it shows | Path |
|---|---|
| Golden hour, glossy locomotive, stickman wide | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\frames\t62JpTmUGNs\s003.jpg` |
| Stickman build close: cap, goggles, overalls, line limbs | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\anat\engineer_z.jpg` |
| Close face, white glove, cast shadow on red paint | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\anat\redeng_z.jpg` |
| X-ray diagram overlay and pill labels | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\anat\train9.png` |
| Overcast rain, sparks, 3D autumn trees | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\frames\t62JpTmUGNs\s034.jpg` |
| Macro wheel, pebbles, leaf cards, spark streaks | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\frames\t62JpTmUGNs\s047.jpg` |
| Interior, glossy floor reflection, simple figure | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\frames\t62JpTmUGNs\s043.jpg` |
| Ten consecutive frames of the run (smooth motion) | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\step\kitchen10.jpg` |
| Dappled shadow falling across a head and coat | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\frames\0onFRmC_qJ8\s002.jpg` |
| Back of a character (proof of 3D) | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\frames\0onFRmC_qJ8\s008.jpg` |
| Interior, full figure, measured proportions | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\anat\full2.jpg` |
| Top-down view, characters casting ground shadows | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\frames\at0Zr2AVcMA\s004.jpg` |
| Night cutaway with one lamp | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\frames\at0Zr2AVcMA\s040.jpg` |
| Dusk, warm head colour, back of a guard | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\frames\at0Zr2AVcMA\s049.jpg` |
| Extreme close-up face with iris eyes | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\frames\UmNxiv1XK-k\s046.jpg` |
| Sphere-cluster smoke (older look) | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\frames\UmNxiv1XK-k\s025.jpg` |
| Oldest flat look, window bloom, tall capsule bodies | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\frames\pesHEx2iVts\s007.jpg` |
| Walk and expression swap, 10 fps | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\bursts\lawn_walk.jpg` |
| Caption swap at 30 fps, font and watermark | `J:\VIDEO_FACTORY\Quipwick\research\SegmentZero\cap\anim.jpg`, `...\cap\font.jpg` |

Limits: five videos from one channel; the newest look is one video; view counts say nothing about which look performs better, because the stories differ.

Note for the repo: `.gitignore` ignores everything under `research/*/` except `report.md`, `video-review.md` and `shorts.json`, so `style-study.md` and `top5.md` are not tracked unless that rule is widened. Only `shorts.json` shows up as untracked. Nothing was committed.

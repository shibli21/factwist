# Factwist house style: the Ricks Clips render

The look, camera and words on screen of every new Factwist video, matched to Ricks Clips' top Shorts as measured in `research/RicksClips3000/top5.md` (user's decision, 2026-12-05). It replaces the Segment Zero match of 2026-11-26 (muted world, no ink on the world, one flight per place, pill labels), which videos 001 to 099 keep unless remade. The pipeline that uses it is in `CLAUDE.md`. It is **generic**: these are ranges and choices to make per video, not one look copied from a worked example.

In one line: **a saturated, glossy 3D toon world whose colour changes with the story, peopled by inked stickmen, filmed by a camera that travels through one world and lands on every noun.**

Only the craft is matched, rebuilt from scratch in our own code. Their footage, audio, models, scripts, stories, logo and name are never used.

## The world

- **Colour worlds, chosen per place.** Each place gets its own palette and light, and the story moves between them: warm amber interiors against cold violet or blue nights; a sunny blue-and-orange day; a violet storm. Use the switch to mark a turn (the calm, warm room for the reveal while the storm shows through the porthole). Pick a `MOOD` from `engine/src/kit/toy/env.js` per place and push it.
- **Saturated.** Mean frame saturation **0.45 to 0.65** (up to 0.85 at night), against the old target of 0.31 to 0.36. Mean luma 0.35 to 0.55 by day, 0.25 to 0.42 at night. Set the grade's `sat` and the mood colours to get there, and measure stills.
- **Coloured practical light.** Lamps, window shafts, neon and lanterns make pools of light, with bloom. A night or interior place has at least one practical. God rays in storms and dusty rooms.
- **Selective gloss.** The hero prop and the people's bodies are the shiniest, most saturated things in frame (hot specular streaks, rim highlights: `paint()`, `brass()`, `metal()`). Walls, wood, sails and cloth are matte, with painted brush gradients (canvas textures). Never make everything clear-coat.
- **Post:** strong bloom on lamps, glints and white heads (`bloom` about 0.8 to 1.0); a vignette at night and in dark interiors (`vig` about 0.2); **depth of field in close-ups only**, wide shots sharp; motion blur on moves.
- **Ink on the world is a choice per video.** Ricks Clips puts a thin dark line (about 5 px at 1080 wide, near-black or a dark tint of the surface) on walls, hulls, cabinets and clouds in 3 of its 4 3D Shorts, and none in the fourth. The engine's world outline (`outline` on a place or a mood) draws it; leave it off for a soft, painterly place.
- **Hero prop:** 8 or more kinds of small part, trim (brass or steel bands, rivets, caps), the most saturated colour in frame.
- **Detail:** 15 to 30 props per set, some of them jokes that carry the story (a sign taped over STORAGE that reads CAREER DEVELOPMENT ROOM). Three depth layers; textured ground with scatter; foreground props huge near a ground-level lens.
- **Effects** (`fx.js`): smoke, steam, dust puffs on footfalls and landings, sparks, fire, rain, star glints on polished metal. **Cartoon emotion gags** on the people: a purple face with steam puffs, a sweat drop, a hat popping off at a shock.
- Everything is geometry and canvas textures made in code; no imported models or images.

## The people

- **Build** (measured, in head diameters D): head 1.0, torso 0.8 tall by 0.77 wide, legs 1.0, arms 1.0, no neck. Limbs are ink lines 0.03 D thick: one sharp elbow, knee-less legs that are straight when standing and bow into one arc to sit, kneel, climb or run. Ball hands. Arms wear inked sleeves in the costume's cloth (short sleeves on a plain shirt or a work shirt), and feet wear shoes or boots.
- **Shading:** two flat tones (the dark one about 0.92 of the lit one) that take the colour of the scene light. **With the Ricks moods (`R_DAY`, `R_NIGHT`, `R_ROOM`, `R_COLD`) the characters are glossy** (2026-12-05, `research/RicksClips3000/rea/chars.md`): a soft gradient instead of the band, a specular streak and a rim light (`CHAR.uGloss` in `mat.js`, set by the mood's `gloss` or a shot's `gloss`; each `charMat` scales its streak with `spec`). Ink line `#130c10`, about 3% of D, on head, torso, hats and held props.
- **Face:** bold ink features on the head that slide as it turns (`face.js`, approved 2026-11-27): thick curved lids with the pupil tucked under them, brows always drawn (they carry the attitude), open mouths with a dark inside, teeth and tongue, round eyes with an iris and a highlight, a blue sweat drop on worry or shock. 14 named expressions; the default (`calm`) is half-lidded with a small smile. Expressions swap in one frame. Pick the expression for the words it lands on: a laugh on a line about worry reads as a mistake.
- **Costume** is drawn onto the torso with collars, plackets, pockets, stitching and a back (`outfit.js` over the drawings in `wardrobe.js`: plain, suit, uniform, overalls, worker, waistcoat, flight, labcoat, robe, dress). `wrinkles: true` gives an old face (crow's feet, smile lines). Hats, hair, beards, goggles and glasses are modelled, shaded objects with the ink line, with real depth: a hand in front of a beard is in front of it.
- **Cartoon gags** (Ricks Clips' comedy, `kit/actor/gags.js`): `r.at(W.x).gag('purple').gag('steam').gag('tremble')` for rage, `gag('hatPop')`, `gag('sweat')` and `gag('alert')` for a shock, `gag('stars')` after a fall, `gag('anger')`, `gag('red')`, `gag('pale')`. Use one or two per video, on the beat the narrator names.
- **Motion:** a scissor walk on straight legs, a lean of the whole body for emphasis, no squash and stretch. Added on top: blinks, a little anticipation and overshoot on gestures, trailing scarf tails, mouth flaps on a spoken line (`.says()`).
- **Size in frame:** 35 to 50% of frame height when they act; 24% in a wide.

## Animation: one core, any character

`engine/src/kit/actor/` (the user's rule: one core that can animate any character in any style).

- `core.js` owns the skeleton, the pose format and the joint solving. It knows nothing about looks.
- A **skin** (`skins/*.js`) gives bone lengths and draws on the solved joints. `skins/stick.js` is the house stickman; `skins/tin.js` is a tin robot that exists to prove actions do not depend on a look.
- `timeline.js`: a scene writes one line per action, timed to a narration word: `wald.at(W.counted).tap(hole, [0.45, 0.95]).then.point(engine).face('smug')`. Positions are in the place's own space. Everything is a pure function of time.
- `actions.js`: stand, walkTo, runTo, turnTo, sit, kneel, climbTo, fall, point, wave, pickUp, carry, putDown, pour, pullLever, hammer, write, laugh, shrug, flinch, facepalm, cheer, nod, shakeHead, gasp (plus hold, reach, tap, lookAt, handsOnHips, swing, ride: on a bicycle, with the actor put in the bicycle's group; and in a car, `getIn`, `getOut`, `drive`, `honk`, with the actor in the body of a `makeDriveCar` from `kit/toy/car.js`). A new action is added there once and every skin can do it.
- Check a change without rendering a video: `bun test` (maths) and `node tools/gym.mjs` (the action reel and sheet in `engine/out-gym/`), both in `engine/`.

## Physics and space (2026-11-27)

Everything in a place must be where it could physically be. The kit has the tools, and `spatialcheck.mjs` proves it.

- **Props rest on what holds them.** Place with `placeOn(obj, surface, x, z)` and `stackOn([...], surface, x, z)` from `@kit/toy/anchors.js` (they measure the real bounding box, so nothing floats or sinks by half-height mistakes). `boundsOf(obj)` gives named anchor points (top, front, ...) for labels, hands and actors. Never type a height by hand when the prop sits on another prop.
- **A held or mounted thing touches its holder.** A card on brackets, a sign on a wall, a lamp on a truss, a slip on glass: the parts overlap by a few millimetres. Nothing hangs in mid-air without a rod, a truss or a wall behind it (027's spotlights had no rig).
- **Feet on the ground.** Give the cast the ground: `makeCast(g, { ground })` with `boxGround`, `rampGround`, `stairsGround`, `groundMax` or `groundFromMeshes` (`@kit/actor/ground.js`); each foot is planted on it and the hips drop to match. Seated people need a seat their legs reach the floor from (a seat of about 0.43 to 0.46 m for the default stickman), and a seated reaction must not hop (`cheer` keeps a seated actor's seat and feet planted).
- **Nobody stands inside furniture.** Move the chair, not the actor's feet into it (027's officer stood in a desk chair).
- **Hands and legs meet the set (2026-11-29).** Every cast has a contact solver (`@kit/actor/contact.js`, on by default; `makeCast(g, { contact: false })` or a role's `contact: false` turns it off). After the timeline poses an actor it tests the drawn arms and legs against the place's solid meshes: an arm that crosses something gets its elbow on another side, or the hand stops on the surface (a hand sent under or into a desk top goes onto it); a seated actor's seat snaps to the cushion under it (within 10 cm) and the feet go forward until the drawn knee-less legs clear the seat; seated hands rest in the lap (`sit({ hands: 'side' })` keeps them hanging); a standing actor grazing the set is nudged out by at most 0.3 m. It does not move a hand that is out of reach closer, re-route a walk, or push a body that is inside something: those are staging, and `spatialcheck.mjs` reports them (REACH, INSIDE, LIMB). Stage so that every prop a seated actor handles is within about 0.5 m of the shoulder (the stickman's arm is 0.6 m) and on the side of the hand that takes it, and walk round vehicles and furniture (023's Larson walked through his truck).
- **Paths follow the terrain.** Roads, rails and trails sample the land with `groundFromMeshes(hills)` instead of cutting through hills.
- **Anything that falls, tumbles, slides or collides is simulated, never keyed by hand.** Use `@kit/physics`: `bakePhysics({ colliders, bodies, impulses })` runs the whole Rapier simulation once when the place is built and gives `sim.apply(t)`, a pure function of time (frames render out of order, so physics may never step live). Add `prepare: initPhysics` to `video.js`. `bindEvents(cast)` and `impulsesFromHits` turn the actors' hits into impulses, dust and sound cues on the same frames. The worked example is `engine/src/gym/physics-demo.video.js` (`gym-physics-after`: crates knocked off a deck).
- **Ready-made sets** (`@kit/toy/sets.js`: `buildWorkshop`, `buildStreet`) return the set, its exact `ground`, matching physics colliders and named anchors in one call. **Crowds**: `makeCrowd` (`@kit/actor/crowd.js`) makes spaced, ground-snapped background people with staggered reactions.
- **Vehicles people get into** (2026-12-05): `makeDriveCar` (`@kit/toy/car.js`) has a hinged door (`rig.door(k)`), a hollow cabin with a seat, a wheel and pedals within the stickman's reach, and a body on springs over the wheels (`rig.suspend`). Make the driver's cast on `rig.cabin` so he dips and rolls with the body. Drive it with `makeDrive({ path, speed })` (its place, forward and sideways acceleration and steer as pure functions of t), and give the body, the driver's lean (`drive({ sway })`) and the dangling dice their lag with `spring(input, t)`, which steps from a fixed start so any frame can be drawn alone. A door opens with a fling that bounces on its stop; a person stands behind the door's swing to open it and pulls it shut only when it is within reach (about 40 degrees). The worked example is `engine/src/gym/proto/street.js`.
- **Things meant to be in the air** (a hopping car, a rising question mark, a boat on water, a route drawn through the air) carry `userData.floats = true`. A shot that frames through something near on purpose says `foreground: true`.
- **Check it before any render:** `bun tools/preflight.mjs NNN-slug` (in `engine/`) runs `flightcheck.mjs` and `spatialcheck.mjs` (every 0.1 s) in seconds; `stills.mjs` and `render.mjs` refuse to start while it has findings. Besides what follows, it reports people inside each other (ACTOR), a foot on another's head in the picture (TANGENT), a head filling more than 45% of the frame's width (TIGHT) and a person hidden behind the set in mid-frame (HIDDEN); FEET names the part in the ground (feet, body, head, hat, hands). The staging rules that keep it clean are in `CLAUDE.md` ("Staging rules") and the skill `ricks-stickman`. `spatialcheck.mjs` alone samples every shot every 0.25 s with the places' own update and reports feet off or into the ground (FEET), props floating or sunk (FLOAT, SUNK), the subject hidden behind the set (BLOCK), the camera inside geometry (INSIDE), and people against the set after the contact solver: an arm or leg through something the camera can see (LIMB), a hand that stops more than 6 cm short of what it was sent to touch (REACH), a body inside a solid (INSIDE, actor), a seated actor off the seat (SEAT). `--no-contact` shows what the solver fixes; `--debug-contact [role+side]` prints its pushes and arm tries. Fix every finding or mark the exception as above; it must end with "no findings". It does not test instanced scatter (trees, pebbles) piece by piece.

## Camera and editing (the Ricks Clips camera, in every video)

The user: "I love the Ricks camera movement so much, try to recreate that in all my videos" (2026-12-05). The skill `ricks-camera` has the rules, the checks and the faults.

Remeasured frame by frame on 2026-12-06 (`research/RicksClips3000/camera-v2.md`): the user found the push-and-dissolve camera "no way near" Ricks Clips. Every new video sets `camera: 'travel'` in `video.js`.

- **A take holds several beats and travels between them.** Each take lands on 2 to 5 subjects, each on its word, near-still on the word and fast between: swoops to ground level, cranes, orbits round a character, a path that follows a pour, a rail or a street, and fly-throughs to a subject 20 to 60 m away (`in: 'fly'`, heavy blur). Takes are 2.5 to 4 s, up to 10 s for the reveal or the payoff.
- **It holds while a character acts** (Ricks is near-still 11 to 50% of the time): the big moves are for travel, openings and reveals.
- **A wide, low lens** (fov 44 to 56 for travel), a prop huge in the foreground on openings and payoffs.
- **Joins:** short **`dissolve`s** (0.1 to 0.4 s) on a camera already moving, matched on a shape where possible, into another place, time or analogy. A hard `cut` and a `whip` at most once each, at most one `flash`, never a fade to black. Inside one world the next shot flies in (`in: 'fly'`): no join at all.
- **The world changes on the word:** a lamp turns on, a prop lifts, a head turns to the lens, the hat pops off. Small in-world events, timed to `W`.
- **Nothing may pop inside a flight.** People walk in and out on the timeline; a costume or position change needs a join.
- Shots are written in each place's `shots` array and joined by `makeWorld()` (`engine/src/kit/stage/world.js`).

## Words on screen

- **Captions:** Poppins ExtraBold, sentence case with punctuation, 1 to 2 words, white with a black outline and a drop shadow, centred 69 to 71% down, hard-in. `captions.py` does this. Keep that zone clear of faces and key detail.
- **Facts live on props in the world** (`signTex`): a labelled can, a padlock reading LABOR LAW, breakers labelled HOPE / LUNCH / FRIENDS, a calendar, a thermometer, a chalked "39 FT", a clipboard ticked "NONE". None of Ricks Clips' top 5 uses an overlay label. Pill labels (`labels.js`) only for a number no prop can carry, and rarely.
- **X-ray** (`xray()`): a see-through copy of the hero prop for a cutaway reveal; a cross-section of the ground or a wall works the same way.
- No corner channel name.

## What goes wrong, and the fix

| What you see | Fix |
|---|---|
| Thin lines, text and labels flicker during a move (strobing: a 2 px ink line jumps 3 to 5 px a frame at 30 fps) | Motion blur, on by default in renders since 2026-11-27: up to 8 moments per frame over a 180-degree shutter, fewer on slow shots (`stage.jsx`, `post.js`; `FACTWIST_MB=1` turns it off). Labels are drawn where they sit at the frame's own time, so they stay sharp. Check a still with `FACTWIST_MB=8 node tools/stills.mjs ...` |
| A curb, step or shadow edge flickers from frame to frame | Two surfaces at the same height z-fight (027's curb top was level with the pavement): raise one by 1 cm or more. Find it with `python tools/flicker.py` on stills |
| Papers, signs or decals flicker where they overlap (027's corkboard slips, 2026-11-28) | Flat surfaces (planes, shapes, discs) in one plane z-fight. `makeWorld` now moves the later of any such pair 1.5 mm off when the video is built (`kit/stage/coplanar.js`), so only an animation can still cause it (a sheet laid on another, a hinge reset to one height): `spatialcheck.mjs` reports it as ZFIGHT. Give each moving sheet its own height. Boxes that share a face are not caught: offset them by 1 cm |
| A face or limb jerks for one frame | An action eased in at exactly t = 0 (its anticipation shows), or shakes faster than about 4 Hz: start it before the video, slow it |
| A face is cut by the frame edge, or a speaker shows the back of the head | Widen the two-shot (`fov` 46 to 48), move the actor to profile or to face the camera (`ricks-camera`) |
| A hand stops in mid-air or on the desk edge, an arm or leg goes through a chair, desk or armrest | The contact solver handles grazing contact; what `spatialcheck.mjs` still reports as REACH or LIMB is staging: move the prop within reach of the hand that takes it (about 0.5 m from a seated shoulder), move the chair, or use the other hand |
| A prop floats, sinks into a desk, or a person stands in furniture | `placeOn` / `stackOn` it, move the furniture, give the cast `ground`; `spatialcheck.mjs` finds them all |
| Something falls or collides but looks keyed | Simulate it with `bakePhysics` (`@kit/physics`), never by hand |
| The camera swings or snaps | Re-stage in depth so the flight pushes; `flightcheck.mjs` shows the shot and the second |
| A person or prop appears, vanishes or jumps mid-flight | Walk them in on the timeline, or move the change to a moment the camera looks elsewhere, or put a join there |
| The frame is grey and flat | More coloured dressing in view, a richer ground; check the hero prop fills a third of the frame |
| Paint looks matte | It needs a curved surface facing the sky; use `paint()`, turn the sun with `sunAt` |
| A pill label is soft or clipped | Labels write depth, so they stay sharp; move its anchor so the whole pill is in frame at its word |
| A face is hidden or in profile at its line | Turn the actor or move the flight; the head turns at most about 65 degrees toward a `lookAt` |
| People too small after a crane | End the move closer: 35 to 50% of frame height when they act |
| Feet slide or legs stretch | Use `walkTo`; never move an actor's group by hand while it stands |
| Black polygons, the camera inside a prop | Fix the path point; check stills along the whole flight, not just its beats |
| Numbers pass but it still looks wrong | Trust your eyes on the contact sheet |

## Known gaps

- The office in 005 poses its seated people with hand-written code blended into the timeline, not timeline actions alone.
- Crowds: `makeCrowd` (`@kit/actor/crowd.js`) since 2026-11-27; not used in a finished video yet.
- three.js has no ray-traced bounce light, so this is about 85 to 90% of the target's look.

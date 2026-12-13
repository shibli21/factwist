# Factwist house style: Glossy Toy

**Back as the house style on 2026-12-09** (the user: "go back to old style and old voice which made most of the videos, similar to Segment Zero"). Look, people and camera are as below; storytelling, sound and the checks (preflight before any still) follow `CLAUDE.md`. The Ricks Clips render of 2026-12-05 to 12-08 (videos 019, 021, 051, 101, 102) is described in `docs/house-style-ricks.md`; those videos keep it.

The fixed look of every Factwist video; `005-missing-bullet-holes` is the worked example. The user approved it on 2026-11-26 ("definitely the new look is better"), with one change: keep the first house style's long shots. The pipeline that uses it is in `CLAUDE.md`. Every earlier video was remade in it on 2026-11-26 and the earlier Painted Cel look was removed; it must not come back.

In one line: **a glossy, physically lit toy world with no outlines, peopled by flat two-tone stickmen with a near-black ink line, filmed in one long flight per place.**

The look is matched to one video, Segment Zero's train Short, measured in `research/SegmentZero/style-study.md`. Only the look is matched, and it is rebuilt from scratch in our own code. Their footage, audio, models, scripts, stories, logo and name are never used (the user's boundary, 2026-11-25).

## The world

- **Physically lit, no ink.** Clear-coat paint (`paint()`), polished brass and steel (`brass()`, `steel()`, `metal()`), matte wood and concrete with canvas textures. Nothing in the world has an outline.
- **Saturated heroes, muted world.** The hero prop carries the colour (paint saturation 0.68 to 0.84 on the target); ground, sky and distance are grey-violet and hazy. Target whole-frame mean luma 0.33 to 0.42 and mean saturation 0.31 to 0.36.
- **Trim on every hero prop:** brass or steel bands, lips, caps, rivets. A hero prop has 8 or more kinds of small part (the target's locomotive has about 19).
- **Light:** a mood from `MOOD` in `engine/src/kit/toy/env.js` (`GOLDEN`, `DAY`, `OVERCAST`, `DUSK`, `NIGHT`, `ROOM`), with the sun turned to suit the camera by `sunAt(mood, az, el)`. The default is `GOLDEN`: a low warm sun, lilac-grey sky, violet-blue shadows at about 45% of the lit value.
- **Depth:** depth of field with a sharp zone round the people (`focus`, `K`, `band` on a shot), haze, a forested hill or a skyline as the far layer.
- **Effects** (`fx.js`): soft smoke and steam, dust puffs on footfalls and landings, sparks on strikes, fire, tracers, four-point star glints on polished metal, blurred propeller discs.
- **Detail per place:** three depth layers, 12 or more dressing props, textured ground with scatter (pebbles, tufts). Everything is geometry and canvas textures made in code; no imported models or images.

## The people

- **Build** (measured, in head diameters D): head 1.0, torso 0.8 tall by 0.77 wide, legs 1.0, arms 1.0, no neck. Limbs are ink lines 0.03 D thick: one sharp elbow, knee-less legs that are straight when standing and bow into one arc to sit, kneel, climb or run. Ball hands. Arms wear inked sleeves in the costume's cloth (short sleeves on a plain shirt or a work shirt), and feet wear shoes or boots.
- **Shading:** two flat tones (the dark one about 0.92 of the lit one) that take the colour of the scene light. Ink line `#130c10`, about 3% of D, on head, torso, hats and held props.
- **Face:** bold ink features on the head that slide as it turns (`face.js`, approved 2026-11-27): thick curved lids with the pupil tucked under them, brows always drawn (they carry the attitude), open mouths with a dark inside, teeth and tongue, round eyes with an iris and a highlight, a blue sweat drop on worry or shock. 14 named expressions; the default (`calm`) is half-lidded with a small smile. Expressions swap in one frame. Pick the expression for the words it lands on: a laugh on a line about worry reads as a mistake.
- **Costume** is drawn onto the torso with collars, plackets, pockets, stitching and a back (`outfit.js` over the drawings in `wardrobe.js`: plain, suit, uniform, overalls, worker, waistcoat, flight, labcoat, robe, dress). `wrinkles: true` gives an old face (crow's feet, smile lines). Hats, hair, beards, goggles and glasses are modelled, shaded objects with the ink line, with real depth: a hand in front of a beard is in front of it.
- **Motion:** a scissor walk on straight legs, a lean of the whole body for emphasis, no squash and stretch. Added on top: blinks, a little anticipation and overshoot on gestures, trailing scarf tails, mouth flaps on a spoken line (`.says()`).
- **Size in frame:** 35 to 50% of frame height when they act; 24% in a wide.

## Animation: one core, any character

`engine/src/kit/actor/` (the user's rule: one core that can animate any character in any style).

- `core.js` owns the skeleton, the pose format and the joint solving. It knows nothing about looks.
- A **skin** (`skins/*.js`) gives bone lengths and draws on the solved joints. `skins/stick.js` is the house stickman; `skins/tin.js` is a tin robot that exists to prove actions do not depend on a look.
- `timeline.js`: a scene writes one line per action, timed to a narration word: `wald.at(W.counted).tap(hole, [0.45, 0.95]).then.point(engine).face('smug')`. Positions are in the place's own space. Everything is a pure function of time.
- `actions.js`: stand, walkTo, runTo, turnTo, sit, kneel, climbTo, fall, point, wave, pickUp, carry, putDown, pour, pullLever, hammer, write, laugh, shrug, flinch, facepalm, cheer, nod, shakeHead, gasp (plus hold, reach, tap, lookAt, handsOnHips, swing, ride: on a bicycle, with the actor put in the bicycle's group). A new action is added there once and every skin can do it.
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

## Camera and editing (the user's choice, 2026-11-26)

- **One continuous flight per place.** Inside a place the camera flies from beat to beat without a cut, as in the first house style. A join happens only when the place or the time changes. A 60-second video has about 8 to 12 joins.
- **The Ricks Clips camera (2026-11-27, measured: `research/RicksClips3000/camera.md`; the skill `ricks-camera`).** Push, don't pan: every flight moves toward or away from its subjects, which are staged in depth (near, middle, far) or stacked in the tall frame. Give every shot `pace: 'push'` (each leg starts with speed and lands slowly on its point) and the time each point is reached (`T`). Sideways slide about 0.1 frame widths a second, turns of a few degrees a second, no swings: re-stage the subject instead. Moving things cross a still frame. Check every video with `bun tools/flightcheck.mjs NNN-slug` (in `engine/`) before rendering, and the final file with `research/RicksClips3000/measure_pace.py` and `camera_study.py`. 027 is the worked example.
- **Joins, as Ricks Clips does them (2026-11-27):** mostly a hard `cut` that lands on a moving camera; a `whip` (a fast pan with a smear, a library swish) only for a real jump in space; a `push` (a crash zoom) into a thing that matches the next picture, for the reveal (027: the licence card on the desk into the giant card); at most **one** `flash` (a white bloom, about 0.3 s), kept for a jump in time. No fades. Ricks Clips never uses the white flash; it came from Segment Zero, and six of them made 027 pop every seven seconds.
- **Nothing may pop inside a flight.** Because there is no cut to hide behind, people walk in and out on the timeline, props change while the camera looks elsewhere, and a costume or position change needs a join.
- Each place's flight is written beside the place it films (`places/*.js`, a `shots` array) and joined by `makeWorld()` in `scene.js` (`engine/src/kit/stage/world.js`).

## Words on screen

- **Captions:** Poppins ExtraBold (`engine/public/fonts/`, OFL), sentence case with punctuation, 1 to 2 words, white with a black outline, centred 69% down, no pop. `captions.py` does this for any `look: 'toy'` video.
- **Pill labels** (`labels.js`): navy pills with a coloured rim and an optional icon, for numbers and verdicts, popping up on their word (`1943`, `TOO HEAVY`, `78 HITS`).
- **X-ray** (`xray()`): a see-through glowing copy of the hero prop for the mechanism reveal.
- **Signs in the world** for places and names (`signTex`). No corner channel name.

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

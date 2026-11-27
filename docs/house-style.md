# Factwist house style: Glossy Toy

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

## Camera and editing (the user's choice, 2026-11-26)

- **One continuous flight per place.** Inside a place the camera flies from beat to beat without a cut, as in the first house style. A join happens only when the place or the time changes. A 60-second video has about 8 to 12 joins.
- **The camera never stops.** Every flight keeps moving: push, crane, orbit, track. Beats are hit by giving each point of the path the time it is reached (`T`).
- **Joins:** `whip` (a fast pan with a smear), `flash` (a white bloom, about 0.3 s) or `cut`. No fades.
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
- No crowds yet.
- three.js has no ray-traced bounce light, so this is about 85 to 90% of the target's look.

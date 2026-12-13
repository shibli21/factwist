---
name: "ricks-stickman"
description: "Cast, act and stage the stickmen of a Factwist video in the Ricks Clips style (glossy toy finish, cartoon gags, rubber-hose acting, people in vehicles), and stage them so nothing is broken before the first render: no person in the ground, in the set or in another person, no hand short of what it touches, no foot on a head in the picture, no head filling the frame. Use whenever you write or change acting, staging, props or flights in a place (videos/*/places/*.js, src/gym/*), and before any still or render."
---

# Ricks stickmen, staged right the first time

**Since 2026-12-09 new Factwist videos are in the Glossy Toy look again** (older moods such as `MOOD.GOLDEN`, flat two-tone people, no Ricks mood `MOOD.R_*`; `docs/house-style.md`). The Ricks look and gag-heavy acting below are for Ricks-style videos (019, 021, 051, 101, 102) or when the user asks. The cast, acting actions, measurements, staging rules and the preflight loop apply to every video.

The look and acting come from the Ricks Clips top 5 (`research/RicksClips3000/rea/chars.md`). The worked example of all of it is the gym scene `gym-stickman-proto` (`engine/src/gym/stickman-proto.video.js`, places in `engine/src/gym/proto/`). The user, 2026-12-05: "I love the new direction ... use the new Ricks style designs from now on", and "I do not want to render and then find out".

## The loop: write, preflight, fix, and only then render

```
bun tools/preflight.mjs NNN-slug        (in engine/; a gym id such as gym-stickman-proto works too)
```

It runs `flightcheck.mjs` (the camera) and `spatialcheck.mjs` (every 0.1 s: people, props, set, camera) on the same scene code the render runs, in 10 to 35 s for a one-minute video, without a browser. **Run it after every edit to a place, and fix every finding before any still.** Run it in the foreground with a 10-minute Bash timeout: one call that returns the result. `stills.mjs` and `render.mjs` run it themselves and refuse to start while it has findings (`--no-preflight` only to look at a broken frame on purpose); a clean result is remembered, so they skip the check while nothing has changed (`--force` checks anyway). The fix for a finding is staging (move a person, a prop, the camera, a time), not a flag. A flag (`touch`, `tight`, `foreground`, `subject`, `ride`) says something is on purpose, never that it is broken.

| Finding | What it means | The usual fix |
|---|---|---|
| FEET | a person floats, or a part of them (it says which: feet, body, head, hat, hands) is in the ground | give the cast its `ground`; for a fall, `fall()` already rests the body on the floor; check what the feet stand on (a kerb, a step) |
| ACTOR | two people are inside each other | move one; send a fall or walk another way; people who touch on purpose: `cast.add(name, a, { touch: ['other'] })` |
| TANGENT | in the picture, one person's foot is on another's head (metres apart in depth) | move one sideways, or the camera |
| REACH | a hand stops short of what it was sent to touch | stand closer (the stickman's arm is 0.6 m); let go before the thing moves away (a door being flung) |
| LIMB / INSIDE | an arm or leg goes through the set; a body is inside a solid | stand clear of the thing (a car's sill, a trunk's side); walk round it |
| SEAT | a seated person floats over or sinks into the seat | seat height 0.43 to 0.46 m for the default stickman; `sit({ seat })` |
| TIGHT | a head fills more than 45% of the frame's width | pull back or widen: a 0.6 m head wants about 4.5 m at fov 30 in 9:16 |
| HIDDEN / BLOCK | the set hides the person in mid-frame, or the aim point | move the prop or the camera; a shot about a thing says `subject: car` |
| TURN / SLIDE / PAN | the camera swings or pans | push along the line of sight on a fixed aim; stage subjects in depth (skill `ricks-camera`) |

## Staging rules (each one is a bug that cost a render on 2026-12-05)

1. **Measure before you place.** Write down the size of what a person meets: the stickman is 1.64 m tall, legs and arms 0.6 m, head 0.58 m across, body 0.47 m wide. A seat they reach the floor from is 0.43 to 0.46 m; a handle is within 0.5 m of the shoulder; a door's swing is a circle of the door's length round its hinge.
2. **People are solid to each other.** Keep 0.7 m between standing people unless they touch on purpose. A fall needs 1.7 m clear in the direction it goes, and clear of other people's feet in the picture too.
3. **Know what is under every foot.** A kerb, a step, a sill or a rug is a surface: a person standing on it needs the cast's `ground`, or must stand beside it. Leave a person room beside a car (0.4 m from the body, outside the door's swing).
4. **Hands meet moving things only while they can.** A hand on a door handle lets go before the door is flung; a hand pulls a door shut only when it is within reach (about 40 degrees open for a car door).
5. **Frame for 9:16.** A head takes 25 to 40% of the frame's width in a close-up. The person a shot is about is in the middle 60% of the frame, with nothing solid in front.
6. **The camera pushes; it does not chase.** Fix the aim, push toward it; let people and cars cross the frame or come toward the lens. A camera riding in a car with its subject is `ride: true` and moves with the car (`adjust`).
7. **A world wide enough for every shot.** Before writing a shot, check what lies behind its last frame: a street that ends shows sky.

## The Ricks look on our people

- **Finish:** a soft gradient on head and body, a specular streak, a rim light. On automatically with every Ricks mood (`MOOD.R_DAY`, `R_NIGHT`, `R_ROOM`, `R_COLD`): `CHAR.uGloss` in `kit/toy/mat.js`. Use a Ricks mood on every new place.
- **Cast:** big white head, a bean in costume colours, ink limbs, ball hands, a modelled hat that says who they are (bowler, bicorne, toque, peaked cap, cap, fedora, topper...). Costumes: suit, waistcoat, uniform, labcoat, overalls, worker, plain, flight, robe, dress, mail, kit. Our own drawings: never copy a Ricks character.
- **Acting:** mostly the upper body and the face; strong held poses while the camera pushes; expressions swap in one frame on the beat (`face(name)`); a scissor walk with a small bob.
- **Gags** (`kit/actor/gags.js`), on the word that earns them, one or two a video: `gag('purple')` + `gag('steam')` + `gag('tremble')` for rage, `gag('hatPop')` + `gag('sweat')` + `gag('alert')` for shock, `gag('stars')` after a fall, `gag('anger')`, `gag('red')`, `gag('pale')`.
- **Sets:** saturated colour worlds with the world's thin ink line: `kit/toy/town.js` (facades with signs, paving, lamps, planters, benches, hydrant, mailbox, cafe table) and the rest of the kit. Facts go on props (a sign, a label, a clipboard), not pill labels.

## People in vehicles

`makeDriveCar` (`kit/toy/car.js`): hinged door (`rig.door(k)`), cabin with seat, wheel and pedals in reach, body on springs (`rig.suspend`), fuzzy dice. Make the driver's cast on `rig.cabin`, so he moves with the body. Actions: `walkTo(rig.outside, { yaw: Math.PI })` then `getIn({ car })`, `drive({ car, sway, steer })`, `honk({ car, presses })`, `getOut({ car })`. The car's path and accelerations come from `makeDrive({ path, speed })`; the body's dip, squat and roll, the driver's lean and the dice come from `spring(input, t)`, a pure function of t. Copy `engine/src/gym/proto/street.js`.

## Adding to the kit

A prop, an action or a gag a second video could use goes into the kit once (`kit/toy/`, `kit/actor/actions.js`, `gags.js`) with a line in `test/` that proves it (see `engine/test/car.test.js`). An action that puts a body somewhere new (lying, seated in something, hanging) works it out from the skin's measurements (`spec`), the way `lyingPose` rests a fallen body's head and belly on the floor, so it fits every skin.

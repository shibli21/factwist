---
name: "ricks-stickman"
description: "Cast, act and stage the stickmen of a Factwist video in the Ricks Clips style (glossy toy finish, cartoon gags, rubber-hose acting, people in vehicles), and stage them so nothing is broken before the first render: no person in the ground, in the set or in another person, no hand short of what it touches, no foot on a head in the picture, no head filling the frame. Use whenever you write or change acting, staging, props or flights in a place (videos/*/places/*.js, src/gym/*), and before any still or render."
---

# Ricks stickmen, staged right the first time

**New projects from 2026-12-13 use the Rick’s Clips style.** Follow `docs/ricks-pipeline.md` for the V4 cast, travel camera, R moods and ElevenLabs settings. Keep the original settings for existing scenes.

Use only the stickman stories in the [saved top 20](../../../research/RicksClips3000/top20.txt), entries 1–19. Keep the original V4 cast. The [camera study](../../../research/RicksClips3000/style-study.md) and `ricks-camera` guide the staging. The detailed finish notes in `research/RicksClips3000/rea/chars.md` cover four of these films.

For [scripted reactions](../ricks-script/SKILL.md), let the actor respond to a specific event. Hand actual step, release, impact and stop times to [sound design](../ricks-sound/SKILL.md). When a mechanism repeats, preserve its identifying sound while changing the speed, force or distance with the performance.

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
| TURN / LAND / STATIC | The camera turns too fast, overshoots a landing or barely moves | Give the turn more time, settle before the cue or reveal the next subject along a physical path. Check the whole take with `ricks-camera`. |

## Staging rules (each one is a bug that cost a render on 2026-12-05)

### Stage a reaction for a travelling lens

With `pace: 'flow'`, check the entrance, the exact word, the middle of the reaction and the exit. Place a foreground edge, an active hand or face and a distant landmark at distinct depths. As the hand takes over, keep the face visible until the gaze has pointed the viewer to the prop. Turn the actor enough to preserve the silhouette across the entire arc. On a prop handoff keep the grip in contact through the release, then let the result lead into the next move.

On a slow moving read use one visible change such as a blink, head turn, handle turning, payment sliding or an inspection mark appearing. A sign should have a physical place in the set and leave the caption band clear during the full reading interval. Let nearby objects travel across the edge, with the evidence unobstructed. Check actor exits and prop visibility in both halves of each blend. Include the impact and recovery when timing contact sound.

1. **Measure before you place.** Write down the size of what a person meets: the stickman is 1.64 m tall, legs and arms 0.6 m, head 0.58 m across, body 0.47 m wide. A seat they reach the floor from is 0.43 to 0.46 m; a handle is within 0.5 m of the shoulder; a door's swing is a circle of the door's length round its hinge.
2. **People are solid to each other.** Keep 0.7 m between standing people unless they touch on purpose. A fall needs 1.7 m clear in the direction it goes, and clear of other people's feet in the picture too.
3. **Know what is under every foot.** A kerb, a step, a sill or a rug is a surface: a person standing on it needs the cast's `ground`, or must stand beside it. Leave a person room beside a car (0.4 m from the body, outside the door's swing).
4. **Hands meet moving things only while they can.** A hand on a door handle lets go before the door is flung; a hand pulls a door shut only when it is within reach (about 40 degrees open for a car door).
5. **Frame for 9:16.** A head takes 25 to 40% of the frame's width in a close-up. The person a shot is about is in the middle 60% of the frame, with nothing solid in front.
6. **Block a continuous route.** Place the first actor, cause and consequence in one navigable set. Look or point toward the next subject just before the move. Let the lens pass a near object, then reveal a new plane behind it. Keep a readable silhouette and check the hand contact from the moving view. Use `ride: true` with `adjust` only for a genuine vehicle ride.
7. **Dress the whole route.** Check the view from the lowest point, the outer edge of an orbit, the top of a crane and the landing. Extend the set through every view. Keep foreground occlusion brief and clear of faces, contact and evidence on their words.
8. **Share movement between actor and camera.** Hold a strong silhouette through a fast crossing. As the view settles, play a single readable action, such as a lever dropping or a face changing. Leave time for the consequence to register. In a long hold let the evidence change in place. Keep all state deterministic in `t`, including the overlap of a dissolve.

## The Ricks look on our people

- **Finish:** a soft gradient on head and body, a specular streak, a rim light. On automatically with every Ricks mood (`MOOD.R_DAY`, `R_NIGHT`, `R_ROOM`, `R_COLD`): `CHAR.uGloss` in `kit/toy/mat.js`. Use a Ricks mood on every new place.
- **Cast.** Use `makeRicksActor` with a consistent V4 role, shirt colour and hair or hat silhouette. Keep the round light head, soft shading, ink limbs and ball hands. Make the hero prop slightly shinier than the clothing. Use original faces, costumes and sets.
- **Acting:** mostly the upper body and the face; strong held poses during camera travel; expressions swap in one frame on the beat (`face(name)`); a scissor walk with a small bob.
- **Gags** (`kit/actor/gags.js`), on the word that earns them, at most one gag beat per video: `gag('purple')` + `gag('steam')` + `gag('tremble')` for rage, `gag('hatPop')` + `gag('sweat')` + `gag('alert')` for shock, `gag('stars')` after a fall, `gag('anger')`, `gag('red')`, `gag('pale')`.
- **Sets:** saturated colour worlds with the world's thin ink line: `kit/toy/town.js` (facades with signs, paving, lamps, planters, benches, hydrant, mailbox, cafe table) and the rest of the kit. Facts go on props (a sign, a label, a clipboard), not pill labels.

## People in vehicles

`makeDriveCar` (`kit/toy/car.js`): hinged door (`rig.door(k)`), cabin with seat, wheel and pedals in reach, body on springs (`rig.suspend`), fuzzy dice. Make the driver's cast on `rig.cabin`, so he moves with the body. Actions: `walkTo(rig.outside, { yaw: Math.PI })` then `getIn({ car })`, `drive({ car, sway, steer })`, `honk({ car, presses })`, `getOut({ car })`. The car's path and accelerations come from `makeDrive({ path, speed })`; the body's dip, squat and roll, the driver's lean and the dice come from `spring(input, t)`, a pure function of t. Copy `engine/src/gym/proto/street.js`.

## Adding to the kit

A prop, an action or a gag a second video could use goes into the kit once (`kit/toy/`, `kit/actor/actions.js`, `gags.js`) with a line in `test/` that proves it (see `engine/test/car.test.js`). An action that puts a body somewhere new (lying, seated in something, hanging) works it out from the skin's measurements (`spec`), the way `lyingPose` rests a fallen body's head and belly on the floor, so it fits every skin.

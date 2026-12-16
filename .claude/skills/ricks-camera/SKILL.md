---
name: "ricks-camera"
description: "Plan, stage and check Factwist travelling takes using only the stickman films in the saved Ricks Clips top 20. Use for storyboards, places, camera timing, transitions and render review."
---

# The Ricks Clips camera (the travelling camera)

**New projects from 2026-12-13 use the Rick’s Clips style.** Follow `docs/ricks-pipeline.md` for the V4 cast, travel camera, R moods and ElevenLabs settings. Keep the original settings for existing scenes.

Use only the **19 stickman stories** in [the saved top 20](../../../research/RicksClips3000/top20.txt). Exclude the panel comic at #20. Keep the original story, cast and assets. Use [the measurements](../../../research/RicksClips3000/style-study.md) for timing and the [pipeline](../../../docs/ricks-pipeline.md) for the current build. Set `camera: 'travel'` in video.js.

Pair each [script beat](../ricks-script/SKILL.md) with an [audible action](../ricks-sound/SKILL.md) where the source deserves one. Mark approach, contact frame and change of listening perspective. Reserve air movement for a motivated rush. A fly continuation alone needs no sound.

## Plan the take before splitting it into shots

### Keep movement alive through each arrival

Use `pace: 'flow'` on new travelling paths. It carries the camera across each T key with a shared incoming and outgoing speed, interpolates the lens and focus smoothly and continues both views for up to 0.20 s on either side of a dissolve. Leave legacy shots unchanged unless the brief includes a rebuild. In the [19-film scan](../../../research/RicksClips3000/stickman-rhythm.csv) the median film spent 60% of tracked time gliding between 0.02 and 0.30 picture widths/s outside likely edits. Let the crossing go fast. Keep the read moving gently.

- Mark a stable landmark and a nearer edge at each reaction. Track the landmark while sliding the edge across the frame. For a fact or number, let the sign grow or rotate a little while the background travels. Avoid a sideways move that pans back to cancel every visible change.
- Choose where one camera can see the next action. Turn a subject, move a prop or build the next set down the same aisle before reaching for a dissolve. Leave slack at each side of a real edit. Choose the duration to match the size and direction of both views, and keep a change of expression out of the blend.
- Use matching arrays for T, pos and look, with exact shot bounds and strictly increasing times. Optional `carry` has one positive fraction up to 1 per key. It scales the time slope relative to both adjacent legs. Start around 0.2 on a reveal and 0.5–0.9 entering or leaving the take. A close pair of almost identical poses can stall even with high carry. Move the actual camera. A large reversal can make the spline double back. Check the midpoint.
- Inspect the last two seconds independently. Give the reveal a diagonal approach, a rising arc or a changing foreground frame throughout the final syllable. Tiny shake and animated captions cannot rescue a motionless camera.

A **beat** changes what the viewer understands. A **take** lasts until the next visible edit. One take can span several sentences and several engine shots. A `T` key, a caption change and a `fly` continuation all stay inside the take.

1. **Draw the route.** Identify the first visible action, the physical link the eye can follow, the proof and the reaction. Stage them together in depth. Start on the odd action with a foreground object for scale. Give the eye an uninterrupted route to the next subject, following a hand, cable, moving object or line of sight. Change height, distance or angle to reveal something previously hidden.
2. **Vary the duration.** In the five hand-timed films, the middle half of takes lasted 2.12–4.00 s. The 11 takes lasting at least 6 s carried 29% of measured take time. Plan one or more connected 6–11 s passages where the story earns them, often at the opening, explanation or payoff. Let short reactions punctuate them. About half the takes had multiple landings (50/89). Avoid a uniform timer or a cut on each spoken noun.
3. **Alternate travel and clarity.** Build a route with 2–5 readable arrivals where useful. Move briskly between them, settle just as the word lands, then let an expression, hand or mechanism change in the frame. Use a gentle arc through a sustained pose. On a sustained move, keep a landmark visible and let foreground and background shift at different speeds. A long, even zoom on one face rarely does this work.
4. **Choose the handoff.** In one place use a single path first. When a fast crossing needs another shot use `in: 'fly'` (default `w: 0.7`, starting at `from`). Across places give neighbours explicit nearby origins and `makeWorld({ continuous: true, places })`. Never fly across auto-spaced locations or to an `apart: true` stage. For a new time, disconnected view, analogy or cutaway, match position, size and screen direction across a short moving `in: 'dissolve'` (`w: 0.1–0.4` seconds centred on `from`). Keep the action clear of the overlap. Reserve a hard cut for a deliberate surprise or reverse, typically zero or one after the opening. Avoid routine whips, flashes and fades.
5. **A wide, low lens.** `fov` 44 to 56 for travel and wides, 36 to 42 for close landings. Put the camera at ground or waist height, with a prop huge in the foreground on openings and payoffs.
6. **Each landing is framed for 9:16 and the captions.** The subject sits in the middle 60%, above the caption line (69% down). Aim *lower* than the subject to lift it in frame, higher to drop it. A head is 25 to 40% of the frame's width (about 4 m away at fov 40).
7. **Aim at what is seen, never inside or behind it.** The aim point sits on the near face of the subject (a tower's surface toward the camera, a gauge's dial, the gate itself), never inside the tower, behind bars or behind a mesh fence. On the way between beats the aim passes in front of things, not through them: add a point to steer it.
8. **The world changes on the word:** a lamp switches on, a sign turns, a hat pops, a needle swings. The camera lands; the world answers.
9. **Faces stay whole and to the lens.** No back of the head; profile or three-quarter at most. Nobody crosses close in front of the lens at a landing.

## Build and check a take

1. In script.md give each take its start and end time, entry framing, the word and physical change at each landing, how the camera gets there, who acts on the hold and the reason for the next edit. For example, in an original 8 s shot start low beside a rolling spool, track its thread to a pulley at 2.0 s, rise with a curtain at 4.5 s, arc to the surprised operator at 6.6 s and stay for the blink through 8.0 s. Keep the spool, pulley and curtain physically connected.
2. Put word cues in `W`, shot starts in `CUT`. For that example use `T: [0, 2, 4.5, 6.6, 8]`, five corresponding `pos` and `look` points, `pace: 'flow'`, `carry: [.85,.2,.17,.25,.65]`. Key `fov` and `focus` to the changing working distance. Use `orbit()` or `crane()` for simple arcs. Allow a fly to finish before the next critical arrival. The starter in `engine/template-ricks/places/main.js` demonstrates two shots sharing one take.
3. Run `bun tools/preflight.mjs NNN-slug` in engine. For the full timing report in PowerShell set `$env:NODE_PATH = (Resolve-Path node_modules).Path` there, then run `bun tools/flightcheck.mjs NNN-slug`. Read **Planned takes** for the median, longest passage, share at least 6 s and join counts. If the plan feels chopped up, merge adjacent views of one cause and effect before adding any transitions. These figures guide review. The per-shot checks still apply.
   - the turn rate and when it peaks (`turn@`), the slide and push, `moved` (frame widths the picture travels, the aim's turn included), the worst landing speed, and a fly's speed in m/s;
   - **STATIC**: 2.5 s or more with under 0.6 widths of movement;
   - **STALL** on flow paths means at least 0.33 s below 0.02 widths/s in the two-depth projection. Read its time and the exact still count. Extend an arc or spread the approach across the remaining time. This is a production guard for continuous travel, not a measured law of the references. Check blends, fly sections and actor movement in the encoded output separately.
   - **LAND**: a beat passed at over 60% of its leg's top speed;
   - **TURN**: over 120 deg/s outside a whip or a fly, a strobe.

   `spatialcheck.mjs` finds the aim hidden (BLOCK), the subject hidden (HIDDEN), a head too big (TIGHT), and everything about people and props. Fix every finding:

   | Finding | Fix |
   |---|---|
   | TURN | Give the turn more time (land on a later word), or add a point that steers the aim round |
   | BLOCK | Move the aim point onto the near face of the subject, or over the thing in the way |
   | TIGHT | Pull the path back, or widen `fov` on that stretch |

   A `ride: true` shot (a camera on a moving vehicle) is skipped.
4. When preflight is clean, render stills at each beat and between beats (`node tools/stills.mjs NNN-slug --scale 0.5 <frames>`). Stills are sharp: the fly's blur shows only in the render.
5. Watch each long passage through its exit with sound, then muted at phone size. Follow the cause with your eyes. Check the last sharp frame before departure, the middle of the move and the first sharp frame on arrival. A turn that loses the subject, a double image across a key word, or a camera that never settles needs correction. For a motion comparison use the optional render command in the study. Automatic change candidates can miss dissolves or include action.

## Common faults and their fixes

| Fault | Fix |
|---|---|
| STATIC | Give an empty stretch a purposeful move. For an intentional reaction hold, stage visible acting and use `still: true` only when the entire shot is genuinely held. Check it in motion. |
| The camera whips away and back | Re-order the beats so the path runs one way; put the next subject on the far side |
| The aim passes behind a sign or into a tower | Aim at the near face; add a point in front of the obstacle |
| The subject sits on the caption line | Aim lower to lift it (or higher to drop it below the captions) |
| A thing appears or vanishes in a long take | Its visibility must be a function of t that changes off screen; a take now sees much more of the world |
| A prop's position read from another object's matrix lags | Compute it from t (101's `sawAt`): frames render out of order |
| A flat patch grows into a dome | Scale it with `scale.set(s, flat * s, s)`, never `setScalar` |

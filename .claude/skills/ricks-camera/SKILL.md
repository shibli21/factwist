---
name: "ricks-camera"
description: "Stage and fly the camera of a Factwist video the way Ricks Clips moves its camera (measured): pushes not pans, subjects in depth, each move landing on its beat, no swings. Use when planning or fixing any flight (shots in places/*.js), when a video feels too fast or jumpy, or when checking a render's camera against the reference."
---

# The Ricks Clips camera

Measured from 19 Ricks Clips videos (138 shots) on 2026-11-27. Evidence and numbers: `research/RicksClips3000/camera.md` and `pace.md`. The worked example is `videos/027-irelands-worst-driver` (its places were re-staged with these rules).

## The rules

1. **Push, don't pan.** Move the camera toward or away from the subject. Sideways slide stays around 0.1 frame widths a second. In a 9:16 frame, a turn of 25 degrees a second already slides 1.3 widths a second, so keep turns to a few degrees a second.
2. **Stage in depth, not side by side.** The frame is tall and narrow (about 20 to 27 degrees wide). Put the subjects of one flight near, middle and far along the camera's line, or stacked top to bottom, so one push passes them all. Move props and actors to make this work. Never pan across a room or a street to find the next subject.
3. **Each move lands on its beat.** Give every shot `pace: 'push'`: each leg starts with speed and slows to a crawl at its point. Put the points on the words (`T`).
4. **Let moving things cross a still frame.** A car speeds through, a person walks in from the edge. The camera does not chase them.
5. **No swings.** If the next subject is behind the camera, re-stage it: turn the prop to face the camera, move the person, or mount the thing on the other side. 027's prize card went on the stage side of the pedestal to avoid a 180-degree turn.
6. **Faces stay whole.** In two-shots both heads are fully inside the frame (widen `fov` to 46 or 48). A speaker faces the camera or shows a profile, never the back of the head. Nobody walks between the camera and the subject at close range.
7. **Readable payoffs.** Text that carries the story (a name in a box, a heading) is dark ink on a light patch, large in frame, held for at least a second. A glow on a pale background does not read.
8. **Joins as Ricks Clips does them** (`docs/house-style.md`): mostly hard cuts on a moving camera, a whip only for a real jump in space, a `push` join into a thing that matches the next picture, and at most one white flash.

## Workflow for a flight

1. In `script.md`'s place card, write the depth plan: what is near, middle and far, and which way the camera pushes on each beat.
2. Write the shot with `pace: 'push'`. Use `pos` and `look` points that mostly differ along the line of sight.
3. Run `bun tools/flightcheck.mjs NNN-slug` and `bun tools/spatialcheck.mjs NNN-slug` in `engine/` (the second finds the subject hidden behind the set, the camera inside a wall, and floating props or feet). It prints, for every shot, the turn rate, the sideways slide, the push, the start and end speed, and when the worst moment happens. It flags TURN, SLIDE and PAN. Re-stage until no shot is flagged, or until the only flag is an intended move. Write that move down in the report.
4. Render stills at every beat and between beats (`node tools/stills.mjs NNN-slug --scale 0.5 <frames>`). Look for faces cut by the edge, backs of heads, foreground objects blocking the subject, and labels off the frame.
5. After the final render, compare with the reference:
   - `python research/RicksClips3000/measure_pace.py videos/NNN-slug/out/final.mp4`: aim for a median motion of about 0.07 widths/s, a 90th percentile under 0.4, about 30% nearly still frames, and at most 222 wpm.
   - `python research/RicksClips3000/camera_study.py videos/NNN-slug/out/final.mp4`: aim for a sideways pan of about 0.1, an end speed well under the start speed, and more push/track shots than pans.
6. Run `python engine/tools/flicker.py videos/NNN-slug/out/final.mp4`, or the same on a folder of stills for exact results. It finds one-frame pops (shimmering edges, coplanar surfaces, jittering actions).

## Common faults and their fixes

| Fault | Fix |
|---|---|
| The camera swings between two subjects | Put them on one line in depth, or stack them vertically, then push |
| A two-shot cuts a face | Widen the `fov` (46 to 48), aim between them, and check their real standing spots |
| The back of a head fills the frame | The actor steps sideways or turns side-on. Never put the camera behind someone who walks toward the subject |
| A label is half off the frame | The engine clamps labels on screen (`labels.js`). Still place the anchor near the subject |
| A shadow edge or curb flickers | A surface is level with another (z-fighting): raise one by a centimetre or more |
| The face flickers in a close-up | An action starts at exactly t = 0 (its anticipation jerks), or an action shakes at more than about 4 Hz |
| A label is blurred | Labels sit at the focus distance (`labels.js`). Check that the shot's `focus` is on the subject |

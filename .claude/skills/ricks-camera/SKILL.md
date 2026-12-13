---
name: "ricks-camera"
description: "Stage and fly the camera of every Factwist video the way Ricks Clips moves its camera (measured frame by frame on the top 5, 2026-12-06): takes that land on several beats and travel between them through one world (swoops, cranes, orbits, fly-throughs with heavy blur), holds while a character acts, joins as short dissolves on a moving camera, a low wide lens. Use when planning or fixing any flight (shots in places/*.js), when a video looks static or jumpy, or when checking a render's camera against the reference."
---

# The Ricks Clips camera (the travelling camera)

**Since 2026-12-09 new Factwist videos use the long flight again** (one continuous flight per place, joins only where place or time changes; `CLAUDE.md`, `docs/house-style.md`), not this travelling camera; do not set `camera: 'travel'` unless the user asks for the Ricks style. What still applies to every video: push, don't pan; land on the word; frame for 9:16 and the captions (rules 6 to 9); and the checks below.

Measured frame by frame on the top five Ricks Clips Shorts on 2026-12-06: `research/RicksClips3000/camera-v2.md`, with per-video tables in `rea/cam/`. Earlier numbers are in `camera.md` (2026-11-27). Its feature matching under-counted fast blurred moves, and its rules ("push, don't pan", "no swings") made our camera almost still. The user (2026-12-06): "mine is no way near the camera movement of Ricks ... find out exactly what Ricks does and copy it into my system." It applies to **every new video**, which sets `camera: 'travel'` in `video.js` (the template does).

The worked example is `videos/101-dug-under-leaning-tower/places/piazza.js` (v2).

## The rules

1. **A take holds several beats.** Write one shot with 2 to 5 `T` points, each on the word that names what it lands on, `pace: 'push'`. The camera moves fast between beats and arrives near-still on each word. Half to two thirds of Ricks' takes do this. A take is usually 2.5 to 4 s, up to 10 s for the reveal or the payoff.
2. **Travel through the world between beats.** Swoop from a wide view down to a ground-level detail; crane up to show scale; orbit round a held character so the background swings (`orbit()` in `@kit/stage/flight.js`); follow a physical link from one subject to the next (a pour, a rail, a wall, a street). Fly fast to a subject 20 to 60 m away with `in: 'fly'`, which makes two shots one continuous take; the render streaks it with heavy blur. Both shots must be in one world: the same place, or `makeWorld({ continuous: true })` with neighbouring origins.
3. **Hold while a character acts.** Ricks is near-still 11 to 50% of the time (median about 27%), while a line, gag or reaction plays. Give the beat a hold: a last T point close to the one before, `drift: 0.04` or less. Save the big moves for travel, openings and reveals.
4. **Joins between takes are short dissolves on a moving camera** (`in: 'dissolve'`, 0.1 to 0.4 s, in a breath gap): into another place, a jump in time, an analogy or a cut-away. Match a shape where you can (a face onto a face, a rail onto a rail). A hard `cut` at most once (a reverse angle, the climax), a `whip` at most once, a `flash` at most once. Never a fade to black.
5. **A wide, low lens.** `fov` 44 to 56 for travel and wides, 36 to 42 for close landings. Put the camera at ground or waist height, with a prop huge in the foreground on openings and payoffs.
6. **Each landing is framed for 9:16 and the captions.** The subject sits in the middle 60%, above the caption line (69% down). Aim *lower* than the subject to lift it in frame, higher to drop it. A head is 25 to 40% of the frame's width (about 4 m away at fov 40).
7. **Aim at what is seen, never inside or behind it.** The aim point sits on the near face of the subject (a tower's surface toward the camera, a gauge's dial, the gate itself), never inside the tower, behind bars or behind a mesh fence. On the way between beats the aim passes in front of things, not through them: add a point to steer it.
8. **The world changes on the word:** a lamp switches on, a sign turns, a hat pops, a needle swings. The camera lands; the world answers.
9. **Faces stay whole and to the lens.** No back of the head; profile or three-quarter at most. Nobody crosses close in front of the lens at a landing.

## Workflow for a take

1. In `script.md`, write each take's beats: what it lands on, on which word, and how it travels between them (swoop, crane, orbit, follow, fly).
2. Write the shot: `T` on the words, `pos`/`look` points, `fov` and `focus` per point, `pace: 'push'`, `drift` (0.04 for crisp landings), `in`.
3. Run `bun tools/preflight.mjs NNN-slug` in `engine/` (seconds, no render). `flightcheck.mjs` prints for every shot:
   - the turn rate and when it peaks (`turn@`), the slide and push, `moved` (frame widths the picture travels, the aim's turn included), the worst landing speed, and a fly's speed in m/s;
   - **STATIC**: 2.5 s or more with under 0.6 widths of movement;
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
5. After the render, compare: `python research/RicksClips3000/camera_study.py videos/NNN-slug/out/final.mp4`. Ricks: burstiness (90th percentile ÷ median) about 3.4, faster at a take's start than its end, 10 to 30% near-still. 101 v2: pan 0.30, tilt 0.24, burstiness 3.7, still 0.5% (too little holding).

## Common faults and their fixes

| Fault | Fix |
|---|---|
| The take looks static (STATIC, or the QA reviewer says "frozen") | Travel: add a beat, an orbit or a crane; a 2.5 s take should move at least 0.6 frame widths |
| The camera whips away and back | Re-order the beats so the path runs one way; put the next subject on the far side |
| The aim passes behind a sign or into a tower | Aim at the near face; add a point in front of the obstacle |
| The subject sits on the caption line | Aim lower to lift it (or higher to drop it below the captions) |
| A thing appears or vanishes in a long take | Its visibility must be a function of t that changes off screen; a take now sees much more of the world |
| A prop's position read from another object's matrix lags | Compute it from t (101's `sawAt`): frames render out of order |
| A flat patch grows into a dome | Scale it with `scale.set(s, flat * s, s)`, never `setScalar` |

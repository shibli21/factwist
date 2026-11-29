Review 3 verdict: fix (medium 4, low 3). Fixed after it, without a 4th review (the limit is 3). Checked on stills and the two checks only.
Narration retake: one request made. Word check 94.1% against 96.1% for the old take: "pointed", "talked", "glove" and "and calls" lost. The old take was restored (no new request), so timing is unchanged. Still in the take: "speedometer" heard as "speed of the speed" and "has seen" as "is seeing". Fixing these needs a wording change, which the user decides; not made.
r3-1: skipped. The trainer's face is covered by the rookie's head from this camera at 22 s; the fix is a seat move that changes the blocking. The level crossing stays out of frame to keep the push on the faces (as r1-3).
r3-2: partly. The cab's red light is stronger (intensity 40 to 70, line.js). The brake slam, screech and bogie sparks already exist (T_EB, 32.8 s), but the sparks sit below the frame; not made visible (needs a camera change).
r3-3: skipped. A closer dawn camera (tried, 5.6 to 2.6 m) made a cab part hide the aim point (spatialcheck BLOCK); reverted. The static stretch from 26 to 31 s remains.
r3-4: partly. At 46.5 s the official's glasses and moustache are visible after the tap (gaze to the lens). The POINTING: LATER pill moved below the 1913 pill, clear of the cap. At 48.5 s he writes with his head down: not fixed. The rule book's text is still unreadable: not changed.
r3-5: fixed. The lab camera pulls back and widens from 49 s to 54 s (fov 39 to 47, two workers in frame). The left worker is still clipped at the left edge at 50 s.
r3-6: skipped. Lowering the station master's root 3 cm pushed his legs through the platform (LIMB), reverted. The 3 cm float at 55 s remains (spatialcheck FEET; r2-5 tolerance).
r3-7: skipped. A tilt of the speedometer dial did not show it from the veteran's camera; reverted. The dial stays behind the dashboard and the cap brim still covers his eyes at 12.5 s.
Spatialcheck after the fixes: 14 findings, all REACH, BLOCK (shots 1, 4, 5) or FEET present before this round; no LIMB. The shot-4 BLOCK findings were there with the dawn camera reverted.

## Fork pass 2 (2026-11-29): open items and the blur stall
- blur stall: NOT reproduced. Frames 140 to 160 rendered on one page and on two pages with motion blur 8 (21 frames each, no hang). The cause is speed, not a hang: 7.2 M triangles and about 5,300 draw calls a frame (forest hills of 2,600 trees each, houses and tufts in places/line.js), about 3.7 s a frame, so the full video takes about 55 min at two pages. The full blur-on render was started with no override; if it stalls again, the log in scratchpad shows the frame.
- (a) 22 s trainer's face: skipped. Moving the trainer (train.js trainer z -0.12 to 0.45) put his face at the frame's left edge (still f0690); reverted. A real fix needs the camera moved, which changes the pointing beats.
- (b) 26 to 31 s static cab shot: skipped, as r3-3 (a closer camera hid the aim point).
- (c) 48.5 s official head down, rule book out of frame (still f1455): skipped. The write action sets the head; tilting the book moves the pen's contact point. Needs the camera moved through the writing beat.
- (d) 32 to 33 s sparks below the frame (still f0975): skipped. The framing that shows the bogie moves the driver's face out of the shot.
- (e) 12.5 s speedometer dial hidden (r3-7): skipped, as fixes-1 r1-1 (the dial sits below the windscreen sill and cannot be seen from the cab's front).
- (f) 55 s station master's feet 3 cm above the platform: skipped; lowering him pushed his legs through the platform earlier.
- narration: unchanged (no retake; "speedometer" and "has seen" stay open for the user).
- checks: flightcheck flags shots 1, 3, 4 and 7 (slide/pan); spatialcheck 14 findings (REACH, BLOCK, one FEET at 55 s), no LIMB or INSIDE.
- final render (after the still checks): motion blur 8 (default), 1699 frames in 1504 s on 2 pages, final.mp4 1080x1920, 30 fps, 56.63 s, AAC audio, written 03:18.

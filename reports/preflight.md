# Preflight of every video (2026-12-05)

`bun tools/preflight.mjs --all` (spatialcheck every 0.25 s; a single video's preflight samples every 0.1 s and may find a little more). Read-only: nothing was changed or rendered. Fix a video's findings before it is rendered again (CLAUDE.md "Staging rules", skill `ricks-stickman`).

101 videos: 37 clean, 64 with findings. Findings by kind: FLOAT 656, FEET 445, TANGENT 299, LIMB 294, ACTOR 271, REACH 228, HIDDEN 144, TIGHT 136, BLOCK 116, SUNK 61, INSIDE 36, SEAT 34, ZFIGHT 16.

## 001-break-step

Camera (flightcheck):

```
2  16.50  39.66     13 /   29     0.115 / 0.562    0.037    0.05  0.29   33.23 s  SLIDE,PAN       broughton: halfway across, the bounce, the laugh
4  52.69  55.38      8 /    8     0.234 / 0.431    0.033    0.40  0.13   54.20 s  SLIDE,PAN       broughton: in the shallows, nobody died, the lie
```
Space (spatialcheck):

```
HIDDEN  shot 0 t=0.02  o0_0 (mid-frame) is hidden behind a plane 7.05 m from the camera, at -12.08, 1.49, 4.44
HIDDEN  shot 0 t=0.02  o0_1 (mid-frame) is hidden behind a plane 7.05 m from the camera, at -12.08, 1.48, 4.45
HIDDEN  shot 0 t=0.02  o0_2 (mid-frame) is hidden behind a plane 7.05 m from the camera, at -12.09, 1.46, 4.45
HIDDEN  shot 0 t=0.02  o0_3 (mid-frame) is hidden behind a plane 7.05 m from the camera, at -12.09, 1.45, 4.45
HIDDEN  shot 0 t=0.02  sarge (mid-frame) is hidden behind a roundedbox 7.18 m from the camera, at -11.37, 1.37, 4.35
BLOCK   shot 0 t=0.02  something 7.14 m from the camera hides the aim point (10.52 m away) at -11.59, 1.50, 4.37
HIDDEN  shot 0 t=0.52  o1_0 (mid-frame) is hidden behind a plane 6.35 m from the camera, at -12.33, 1.49, 4.48
HIDDEN  shot 0 t=0.77  o1_1 (mid-frame) is hidden behind a plane 6.03 m from the camera, at -12.21, 1.47, 4.47
HIDDEN  shot 0 t=0.77  o1_2 (mid-frame) is hidden behind a plane 6.03 m from the camera, at -12.24, 1.46, 4.47
HIDDEN  shot 0 t=0.77  o1_3 (mid-frame) is hidden behind a plane 6.02 m from the camera, at -12.27, 1.44, 4.47
HIDDEN  shot 0 t=2.02  o2_0 (mid-frame) is hidden behind a plane 5.18 m from the camera, at -12.05, 1.50, 4.44
HIDDEN  shot 0 t=2.27  o2_1 (mid-frame) is hidden behind a plane 4.91 m from the camera, at -11.93, 1.46, 4.42
HIDDEN  shot 0 t=2.27  o2_2 (mid-frame) is hidden behind a plane 4.91 m from the camera, at -11.95, 1.44, 4.42
HIDDEN  shot 0 t=2.27  o2_3 (mid-frame) is hidden behind a plane 4.91 m from the camera, at -11.97, 1.42, 4.43
BLOCK   shot 0 t=2.27  something 5.00 m from the camera hides the aim point (8.35 m away) at -11.32, 1.49, 4.34
BLOCK   shot 0 t=2.52  something 4.80 m from the camera hides the aim point (8.12 m away) at -11.26, 1.49, 4.31
FEET    shot 0 t=4.02  o0_2: feet 242 cm above the surface (at -8.74, 0.02, 0.40)
TANGENT shot 1 t=4.78  in the picture officer's foot is on r4_0's head (5.2 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r0_1's foot is on r4_1's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r0_2's foot is on r4_2's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture officer's foot is on r5_0's head (6.1 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r0_1's foot is on r5_1's head (5.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r1_1's foot is on r5_1's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r0_2's foot is on r5_2's head (5.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r1_2's foot is on r5_2's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r0_1's foot is on r6_1's head (6.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r1_1's foot is on r6_1's head (5.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r2_1's foot is on r6_1's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r3_1's foot is on r6_1's head (3.4 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r0_2's foot is on r6_2's head (6.0 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r1_2's foot is on r6_2's head (5.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r2_2's foot is on r6_2's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r2_1's foot is on r7_1's head (5.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r3_1's foot is on r7_1's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r4_1's foot is on r7_1's head (3.4 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r2_2's foot is on r7_2's head (5.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r3_2's foot is on r7_2's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=4.78  in the picture r4_2's foot is on r7_2's head (3.4 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=5.28  in the picture r3_2's foot is on r6_2's head (3.4 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=5.53  in the picture r1_3's foot is on r6_2's head (5.0 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=5.53  in the picture r2_3's foot is on r7_2's head (5.0 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=6.03  in the picture r0_0's foot is on r6_1's head (6.0 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=6.03  in the picture r1_0's foot is on r6_1's head (5.0 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=6.03  in the picture r2_0's foot is on r7_1's head (5.0 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=6.03  in the picture r1_2's foot is on r7_2's head (5.9 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=6.28  in the picture officer's foot is on r6_0's head (6.8 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=6.28  in the picture r1_1's foot is on r7_1's head (5.9 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=6.53  in the picture r0_3's foot is on r6_2's head (6.0 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=6.78  in the picture r3_3's foot is on r7_2's head (4.4 m apart in depth): move one of them, or the camera
ACTOR   shot 1 t=7.28  r0_0's hat is inside officer's hat by 3 cm at -27.63, 1.67, -1.21: move one of them, or send the fall or walk another way
TANGENT shot 1 t=7.28  in the picture r0_0's foot is on r5_1's head (5.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=7.28  in the picture r3_0's foot is on r7_1's head (4.4 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=7.78  in the picture r0_3's foot is on r5_2's head (5.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=8.28  in the picture r2_0's foot is on r6_1's head (4.4 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=8.78  in the picture r2_3's foot is on r6_2's head (4.4 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=9.53  in the picture r1_3's foot is on r7_2's head (6.0 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=9.78  in the picture r1_0's foot is on r7_1's head (6.0 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=10.78  in the picture r0_0's foot is on r7_1's head (7.0 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=11.53  in the picture r0_3's foot is on r7_2's head (6.9 m apart in depth): move one of them, or the camera
LIMB    shot 1 t=11.78  officer: the left leg passes through a lathe at -22.95, 0.36, -1.93
TANGENT shot 1 t=12.28  in the picture r4_0's foot is on r7_1's head (3.5 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=13.53  in the picture r0_1's foot is on r7_1's head (6.9 m apart in depth): move one of them, or the camera
FEET    shot 1 t=13.78  officer: nothing under the feet (at -21.24, 0.02, -1.85)
TANGENT shot 1 t=14.03  in the picture officer's foot is on r7_1's head (8.0 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=14.03  in the picture r0_2's foot is on r7_2's head (6.9 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=14.28  in the picture officer's foot is on r6_1's head (7.2 m apart in depth): move one of them, or the camera
TIGHT   shot 1 t=14.28  r7_1's head fills 46% of the frame's width (camera 3.49 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 1 t=14.28  r7_2's head fills 46% of the frame's width (camera 3.49 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
TANGENT shot 1 t=14.78  in the picture r4_3's foot is on r7_2's head (3.5 m apart in depth): move one of them, or the camera
FEET    shot 1 t=15.28  r0_0: nothing under the feet (at -20.75, 0.02, -1.20)
FEET    shot 1 t=15.28  r0_1: nothing under the feet (at -20.75, 0.01, -0.40)
FEET    shot 1 t=15.28  r0_2: nothing under the feet (at -20.75, 0.02, 0.40)
FEET    shot 1 t=15.28  r0_3: nothing under the feet (at -20.75, 0.01, 1.20)
FEET    shot 1 t=15.28  r1_0: nothing under the feet (at -21.75, 0.02, -1.20)
FEET    shot 1 t=15.28  r1_1: nothing under the feet (at -21.75, 0.01, -0.40)
FEET    shot 1 t=15.28  r1_2: nothing under the feet (at -21.75, 0.02, 0.40)
FEET    shot 1 t=15.28  r1_3: nothing under the feet (at -21.75, 0.01, 1.20)
FLOAT   shot 1 t=15.28  a 0.73 x 1.93 x 0.80 m prop at -20.75, 0.02, -1.20: 9 cm over the surface
FLOAT   shot 1 t=15.28  a 0.73 x 1.93 x 0.80 m prop at -20.75, 0.01, -0.40: 9 cm over the surface
FLOAT   shot 1 t=15.28  a 0.73 x 1.93 x 0.80 m prop at -20.75, 0.02, 0.40: 9 cm over the surface
FLOAT   shot 1 t=15.28  a 0.73 x 1.93 x 0.80 m prop at -20.75, 0.01, 1.20: 9 cm over the surface
TANGENT shot 2 t=16.52  in the picture officer's foot is on r3_1's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r0_0's foot is on r4_1's head (4.1 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r1_0's foot is on r4_1's head (3.2 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture officer's foot is on r4_1's head (5.0 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r0_1's foot is on r4_2's head (4.1 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r1_1's foot is on r4_2's head (3.2 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r0_2's foot is on r4_3's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r0_3's foot is on r4_3's head (4.0 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r1_3's foot is on r4_3's head (3.1 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r1_1's foot is on r5_2's head (4.1 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r2_1's foot is on r5_2's head (3.2 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r1_3's foot is on r5_3's head (4.0 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r2_3's foot is on r5_3's head (3.1 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r3_1's foot is on r6_2's head (3.2 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r4_1's foot is on r6_2's head (2.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r3_3's foot is on r6_3's head (3.1 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.52  in the picture r4_3's foot is on r6_3's head (2.2 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.77  in the picture r0_0's foot is on r3_1's head (3.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.77  in the picture r0_1's foot is on r3_2's head (3.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.77  in the picture r0_3's foot is on r3_3's head (3.4 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.77  in the picture r1_2's foot is on r5_3's head (4.1 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.77  in the picture r3_3's foot is on r5_3's head (2.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.77  in the picture r3_2's foot is on r6_3's head (3.2 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=17.02  in the picture r2_2's foot is on r5_3's head (3.1 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=17.27  in the picture r1_2's foot is on r4_3's head (3.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=17.27  in the picture r3_1's foot is on r5_2's head (2.6 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=17.27  in the picture r4_2's foot is on r6_3's head (2.6 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=17.52  in the picture r1_0's foot is on r5_2's head (4.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=18.27  in the picture r0_0's foot is on r4_2's head (4.6 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=18.52  in the picture r0_0's foot is on r5_2's head (5.4 m apart in depth): move one of them, or the camera
FEET    shot 2 t=18.77  r3_3: nothing under the feet (at 1.50, -0.05, 1.25)
TANGENT shot 2 t=19.02  in the picture r0_2's foot is on r5_3's head (5.0 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=19.27  in the picture r3_2's foot is on r5_3's head (2.6 m apart in depth): move one of them, or the camera
TIGHT   shot 2 t=19.52  r6_3's head fills 47% of the frame's width (camera 3.24 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 2 t=19.77  r3_2's head is inside r3_3's hat by 11 cm at 2.28, 1.22, 0.41: move one of them, or send the fall or walk another way
FEET    shot 2 t=20.27  r1_0: feet 9 cm above the surface (at 4.74, -0.08, -1.20)
FEET    shot 2 t=20.27  r1_1: feet 8 cm above the surface (at 4.74, -0.08, -0.40)
FEET    shot 2 t=20.27  r1_2: feet 8 cm above the surface (at 4.74, -0.08, 0.40)
FEET    shot 2 t=20.27  r1_3: feet 8 cm above the surface (at 4.74, -0.08, 1.20)
FEET    shot 2 t=20.27  r2_0: nothing under the feet (at 3.74, -0.08, -1.20)
FEET    shot 2 t=20.27  r2_1: nothing under the feet (at 3.74, -0.08, -0.40)
FEET    shot 2 t=20.27  r2_2: nothing under the feet (at 3.74, -0.08, 0.40)
FEET    shot 2 t=20.27  r2_3: nothing under the feet (at 3.74, -0.08, 1.20)
FEET    shot 2 t=20.27  r3_0: nothing under the feet (at 2.74, -0.08, -1.20)
FEET    shot 2 t=20.27  r3_1: nothing under the feet (at 2.74, -0.08, -0.40)
FEET    shot 2 t=20.27  r3_2: nothing under the feet (at 2.74, -0.08, 0.40)
FEET    shot 2 t=20.27  r4_0: nothing under the feet (at 1.74, -0.08, -1.20)
FEET    shot 2 t=20.27  r4_1: nothing under the feet (at 1.74, -0.08, -0.40)
FEET    shot 2 t=20.27  r4_2: nothing under the feet (at 1.74, -0.08, 0.40)
FEET    shot 2 t=20.27  r4_3: nothing under the feet (at 1.74, -0.08, 1.20)
FEET    shot 2 t=20.27  r5_0: nothing under the feet (at 0.74, -0.08, -1.20)
FEET    shot 2 t=20.27  r5_1: nothing under the feet (at 0.74, -0.08, -0.40)
FEET    shot 2 t=20.27  r5_2: nothing under the feet (at 0.74, -0.08, 0.40)
FEET    shot 2 t=20.27  r5_3: nothing under the feet (at 0.74, -0.08, 1.20)
FEET    shot 2 t=20.27  r6_0: nothing under the feet (at -0.26, -0.08, -1.20)
FEET    shot 2 t=20.27  r6_1: nothing under the feet (at -0.26, -0.08, -0.40)
FEET    shot 2 t=20.27  r6_2: nothing under the feet (at -0.26, -0.08, 0.40)
FEET    shot 2 t=20.27  r6_3: nothing under the feet (at -0.26, -0.08, 1.20)
FEET    shot 2 t=20.27  r7_0: nothing under the feet (at -1.26, -0.08, -1.20)
FEET    shot 2 t=20.27  r7_1: nothing under the feet (at -1.26, -0.08, -0.40)
FEET    shot 2 t=20.27  r7_2: nothing under the feet (at -1.26, -0.08, 0.40)
FEET    shot 2 t=20.27  r7_3: nothing under the feet (at -1.26, -0.08, 1.20)
TANGENT shot 2 t=20.27  in the picture r0_2's foot is on r3_3's head (3.5 m apart in depth): move one of them, or the camera
FLOAT   shot 2 t=20.52  a 0.73 x 1.95 x 0.80 m prop at 6.75, 0.10, -1.84: nothing under it
TANGENT shot 2 t=21.52  in the picture r2_2's foot is on r6_3's head (4.1 m apart in depth): move one of them, or the camera
TIGHT   shot 2 t=22.02  r5_3's head fills 47% of the frame's width (camera 3.39 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 6.24, 0.11, -1.21: 8 cm over the surface
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 6.24, 0.11, -0.41: 9 cm over the surface
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 6.24, 0.11, 0.39: 8 cm over the surface
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 6.24, 0.11, 1.19: 9 cm over the surface
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 5.24, 0.11, -1.21: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 5.24, 0.12, -0.41: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 5.24, 0.11, 0.39: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 5.24, 0.12, 1.19: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 4.24, 0.12, -1.21: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 4.24, 0.12, -0.41: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 4.24, 0.12, 0.39: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 3.24, 0.12, -1.21: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 3.24, 0.12, -0.41: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 3.24, 0.12, 0.39: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 3.24, 0.12, 1.19: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 2.24, 0.12, -1.21: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 2.24, 0.12, -0.41: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 2.24, 0.12, 0.39: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 2.24, 0.12, 1.19: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 1.24, 0.12, -1.21: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 1.24, 0.12, -0.41: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 1.24, 0.12, 0.39: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 1.24, 0.12, 1.19: nothing under it
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 0.24, 0.12, -1.21: 8 cm over the surface
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 0.24, 0.12, -0.41: 8 cm over the surface
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 0.24, 0.12, 0.39: 8 cm over the surface
FLOAT   shot 2 t=22.02  a 0.73 x 1.95 x 0.80 m prop at 0.24, 0.12, 1.19: 8 cm over the surface
TANGENT shot 2 t=23.02  in the picture r0_1's foot is on r5_3's head (5.2 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=23.02  in the picture r1_1's foot is on r5_3's head (4.3 m apart in depth): move one of them, or the camera
ACTOR   shot 2 t=23.52  r2_3's hat is inside r3_3's hat by 15 cm at 6.41, 1.78, 1.26: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=23.52  r3_1's head is inside r3_2's hat by 4 cm at 5.50, 1.44, -0.38: move one of them, or send the fall or walk another way
FEET    shot 2 t=23.77  r4_0: feet 9 cm above the surface (at 4.75, -0.09, -1.20)
FEET    shot 2 t=23.77  r4_1: feet 8 cm above the surface (at 4.75, -0.10, -0.40)
FEET    shot 2 t=23.77  r4_2: feet 9 cm above the surface (at 4.75, -0.09, 0.40)
TANGENT shot 2 t=24.27  in the picture r0_0's foot is on r3_2's head (3.8 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=24.27  in the picture r2_2's foot is on r4_3's head (2.7 m apart in depth): move one of them, or the camera
FEET    shot 2 t=24.52  r3_2: feet 8 cm above the surface (at 6.26, 0.12, 0.41)
TIGHT   shot 2 t=24.52  r4_3's head fills 49% of the frame's width (camera 3.28 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
TANGENT shot 2 t=24.77  in the picture r2_3's foot is on r4_3's head (2.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=25.02  in the picture r0_1's foot is on r4_3's head (4.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=25.02  in the picture r2_1's foot is on r5_3's head (3.6 m apart in depth): move one of them, or the camera
FEET    shot 2 t=25.52  r4_3: feet 9 cm above the surface (at 6.25, 0.13, 1.21)
FEET    shot 2 t=26.02  r0_3: feet 3 cm above the surface (at 10.68, 0.13, 1.20)
FEET    shot 2 t=26.02  r2_3: feet 3 cm above the surface (at 8.69, 0.14, 1.20)
FEET    shot 2 t=27.27  r7_0: feet 9 cm above the surface (at 4.75, -0.11, -1.20)
FEET    shot 2 t=27.27  r7_1: feet 8 cm above the surface (at 4.75, -0.12, -0.40)
FEET    shot 2 t=27.27  r7_2: feet 9 cm above the surface (at 4.75, -0.11, 0.40)
FEET    shot 2 t=27.27  r7_3: feet 8 cm above the surface (at 4.75, -0.12, 1.20)
ACTOR   shot 2 t=27.52  r1_2's hat is inside r1_3's hat by 2 cm at 10.97, 1.78, 0.43: move one of them, or send the fall or walk another way
TANGENT shot 2 t=28.77  in the picture r1_0's foot is on r4_2's head (3.8 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=28.77  in the picture r2_1's foot is on r4_2's head (2.6 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=29.27  in the picture officer's foot is on r2_1's head (3.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=29.27  in the picture r1_1's foot is on r3_2's head (2.6 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=30.77  in the picture r1_3's foot is on r3_3's head (2.5 m apart in depth): move one of them, or the camera
FEET    shot 2 t=31.02  r3_3: feet 3 cm above the surface (at 11.87, 0.24, 1.19)
TANGENT shot 2 t=31.02  in the picture officer's foot is on r4_2's head (5.3 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=32.27  in the picture r1_2's foot is on r3_3's head (2.6 m apart in depth): move one of them, or the camera
TIGHT   shot 2 t=32.52  r3_3's head fills 47% of the frame's width (camera 3.25 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 2 t=33.27  r3_3: the left hand stops 26 cm short of what it was sent to touch (at 14.06, 0.90, 2.02): move the actor closer
TANGENT shot 2 t=33.27  in the picture r0_2's foot is on r2_3's head (2.6 m apart in depth): move one of them, or the camera
ACTOR   shot 2 t=33.77  r3_3's hat is inside r4_3's hat by 12 cm at 13.95, 1.43, 1.81: move one of them, or send the fall or walk another way
BLOCK   shot 2 t=34.27  something 5.03 m from the camera hides the aim point (13.05 m away) at 17.27, 2.04, 2.26
ACTOR   shot 2 t=34.77  r3_3's hat is inside r5_3's hat by 5 cm at 13.95, 1.39, 1.82: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=36.02  r3_3's hat is inside r6_3's hat by 13 cm at 13.95, 1.95, 1.82: move one of them, or send the fall or walk another way
BLOCK   shot 2 t=36.77  something 6.72 m from the camera hides the aim point (10.92 m away) at 22.46, 1.60, 2.21
FEET    shot 2 t=37.27  r3_0: feet 14 cm above the surface (at 17.26, -0.05, -1.20)
FEET    shot 2 t=37.27  r3_1: feet 11 cm above the surface (at 17.26, -0.07, -0.40)
FEET    shot 2 t=37.27  r3_3: feet 6 cm into the surface (at 13.94, -0.10, 1.82)
FEET    shot 2 t=37.27  officer: feet 11 cm above the surface (at 21.06, -0.03, -1.85)
ACTOR   shot 2 t=37.27  r3_3's hat is inside r7_3's hat by 12 cm at 13.94, 1.55, 1.82: move one of them, or send the fall or walk another way
FEET    shot 2 t=37.52  r0_0: feet 48 cm above the surface (at 20.31, -0.47, -1.20)
FEET    shot 2 t=37.52  r0_1: feet 17 cm above the surface (at 20.28, -0.63, -0.40)
FEET    shot 2 t=37.52  r2_0: feet 48 cm above the surface (at 18.28, -0.47, -1.20)
FEET    shot 2 t=37.52  r3_2: feet 7 cm into the surface (at 17.28, -0.78, 0.40)
FEET    shot 2 t=37.52  r5_0: feet 46 cm above the surface (at 15.31, -0.45, -1.20)
FEET    shot 2 t=37.52  r5_1: feet 16 cm above the surface (at 15.28, -0.59, -0.40)
FEET    shot 2 t=37.77  r0_2: arms or legs 247 cm above the surface (at 20.53, -2.13, 0.40)
FEET    shot 2 t=37.77  r2_1: arms or legs 42 cm above the surface (at 18.53, -1.71, -0.40)
FEET    shot 2 t=37.77  r2_2: arms or legs 247 cm above the surface (at 18.48, -2.13, 0.40)
FEET    shot 2 t=37.77  r5_2: arms or legs 258 cm above the surface (at 15.53, -2.02, 0.40)
FEET    shot 2 t=37.77  r5_3: arms or legs 219 cm above the surface (at 15.48, -2.41, 1.20)
FEET    shot 2 t=37.77  r6_0: arms or legs 118 cm above the surface (at 14.48, -1.17, -1.20)
FEET    shot 2 t=37.77  r6_1: arms or legs 41 cm above the surface (at 14.44, -1.55, -0.40)
FEET    shot 2 t=37.77  r6_2: arms or legs 267 cm above the surface (at 14.63, -1.93, 0.40)
FEET    shot 2 t=37.77  r6_3: arms or legs 229 cm above the surface (at 14.59, -2.31, 1.20)
ACTOR   shot 2 t=38.02  r0_0's body is inside r1_0's hat by 20 cm at 20.35, -2.08, -1.20: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r0_1's body is inside r1_1's hat by 9 cm at 20.35, -2.79, -0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r0_2's body is inside r1_2's head by 5 cm at 20.35, -3.51, 0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r0_3's body is inside r1_3's head by 9 cm at 20.33, -4.18, 1.20: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r1_0's body is inside r2_0's head by 9 cm at 19.33, -2.03, -1.20: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r1_1's head is inside r2_1's hat by 3 cm at 19.96, -2.34, -0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r1_2's body is inside r2_2's hat by 20 cm at 19.35, -3.51, 0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r1_3's body is inside r2_3's hat by 9 cm at 19.35, -4.23, 1.20: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r2_0's body is inside r3_0's hat by 9 cm at 18.35, -2.08, -1.20: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r2_1's body is inside r3_1's head by 4 cm at 18.35, -2.79, -0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r2_2's body is inside r3_2's head by 9 cm at 18.33, -3.47, 0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r3_0's head is inside r4_0's hat by 3 cm at 17.96, -1.61, -1.20: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r3_1's body is inside r4_1's hat by 20 cm at 17.35, -2.78, -0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r3_2's body is inside r4_2's hat by 4 cm at 17.35, -3.50, 0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r4_0's body is inside r5_0's hat by 20 cm at 16.35, -2.03, -1.20: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r4_1's body is inside r5_1's head by 5 cm at 16.33, -2.68, -0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r4_2's head is inside r5_2's hat by 3 cm at 16.96, -2.97, 0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r4_3's body is inside r5_3's hat by 14 cm at 16.35, -4.13, 1.20: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r5_0's body is inside r6_0's hat by 19 cm at 15.35, -1.96, -1.20: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r5_2's body is inside r6_2's hat by 20 cm at 15.35, -3.32, 0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r5_3's body is inside r6_3's hat by 20 cm at 15.33, -3.95, 1.20: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r6_0's body is inside r7_0's head by 4 cm at 14.33, -1.82, -1.20: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r6_1's head is inside r7_1's hat by 3 cm at 14.96, -2.05, -0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.02  r6_2's body is inside r7_2's hat by 10 cm at 14.35, -3.17, 0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.27  r5_1's body is inside r6_1's hat by 20 cm at 15.35, -2.56, -0.40: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=38.27  r6_3's body is inside r7_3's hat by 20 cm at 14.35, -3.70, 1.20: move one of them, or send the fall or walk another way
HIDDEN  shot 2 t=38.77  r0_2 (mid-frame) is hidden behind a roundedbox 8.45 m from the camera, at 20.72, -2.73, 0.58
HIDDEN  shot 2 t=39.52  r1_2 (mid-frame) is hidden behind a roundedbox 8.15 m from the camera, at 19.79, -2.73, 0.58
LIMB    shot 3 t=39.93  child: the left leg passes through a roundedbox at 0.07, 0.57, -4.48
LIMB    shot 3 t=39.93  child: the right leg passes through a roundedbox at -0.07, 0.57, -4.48
FLOAT   shot 3 t=40.68  a 0.66 x 2.07 x 0.47 m prop at 0.00, 0.32, -4.38: 31 cm over the surface
FLOAT   shot 3 t=44.43  a 0.62 x 0.03 x 0.62 m prop at -1.60, 1.09, 0.00: 59 cm over the surface
FLOAT   shot 3 t=45.18  a 0.84 x 0.04 x 0.84 m prop at -0.23, 0.93, 0.00: 43 cm over the surface
FLOAT   shot 3 t=45.68  a 0.64 x 0.03 x 0.64 m prop at 1.14, 1.14, 0.00: 64 cm over the surface
FLOAT   shot 3 t=46.18  a 0.07 x 0.00 x 0.07 m prop at -0.69, 1.39, 0.00: 89 cm over the surface
HIDDEN  shot 3 t=48.43  pusher (mid-frame) is hidden behind a cylinder 5.83 m from the camera, at 1.05, 1.46, -4.04
ACTOR   shot 4 t=52.96  r1_3's head is inside r3_3's hat by 15 cm at 13.37, -3.96, 4.36: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=52.96  r5_2's hat is inside r5_3's hat by 8 cm at -8.88, 1.57, 1.85: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=52.96  r5_3's hat is inside r6_0's hat by 8 cm at -7.98, 1.57, 1.85: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=52.96  r6_0's hat is inside r6_1's hat by 8 cm at -7.08, 1.57, 1.85: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=52.96  r6_1's hat is inside r6_2's hat by 8 cm at -6.18, 1.57, 1.85: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=52.96  r6_2's hat is inside r6_3's hat by 8 cm at -5.28, 1.57, 1.85: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=52.96  r6_3's hat is inside r7_0's hat by 8 cm at -4.38, 1.57, 1.85: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=52.96  r7_0's hat is inside r7_1's hat by 8 cm at -3.48, 1.57, 1.85: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=52.96  r7_1's hat is inside r7_2's hat by 8 cm at -2.58, 1.57, 1.85: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=52.96  r7_2's hat is inside r7_3's hat by 8 cm at -1.68, 1.56, 1.85: move one of them, or send the fall or walk another way
TANGENT shot 4 t=52.96  in the picture r1_1's foot is on r3_0's head (8.0 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=52.96  in the picture r2_1's foot is on r3_0's head (4.6 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=52.96  in the picture r2_2's foot is on r3_0's head (6.1 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=52.96  in the picture r2_3's foot is on r3_0's head (7.6 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=52.96  in the picture r2_3's foot is on r3_1's head (6.0 m apart in depth): move one of them, or the camera
TIGHT   shot 4 t=52.96  r3_0's head fills 49% of the frame's width (camera 3.18 m away, fov 35): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 4 t=53.21  r1_2's hat is inside r3_3's head by 7 cm at 12.10, -3.64, 4.34: move one of them, or send the fall or walk another way
TANGENT shot 4 t=53.46  in the picture r4_1's foot is on r3_2's head (4.7 m apart in depth): move one of them, or the camera
FEET    shot 5 t=55.40  sarge: feet 241 cm above the surface (at 6.01, 0.01, -0.37)
ACTOR   shot 5 t=55.40  o0_0's head is inside o0_1's head by 16 cm at -8.36, 1.32, -0.85: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=55.40  o0_2's head is inside o0_3's head by 9 cm at -8.56, 1.33, 0.78: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=55.40  o1_0's head is inside o1_1's head by 4 cm at -10.37, 1.31, -0.96: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=55.40  o1_2's hat is inside o2_3's hat by 7 cm at -9.92, 1.67, 0.46: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=55.40  o1_3's head is inside o2_3's head by 3 cm at -10.81, 1.32, 1.47: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=55.40  o2_0's head is inside o2_1's hat by 5 cm at -11.26, 1.34, -1.15: move one of them, or send the fall or walk another way
FEET    shot 5 t=56.15  o0_0: feet 8 cm above the surface (at -7.75, 0.01, -0.87)
ACTOR   shot 5 t=56.15  o1_3's hat is inside o2_2's hat by 4 cm at -10.17, 1.67, 1.45: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=57.40  o0_2's hat is inside o1_2's hat by 4 cm at -7.13, 1.63, 0.81: move one of them, or send the fall or walk another way
FEET    shot 5 t=57.65  o0_1: feet 241 cm above the surface (at -6.24, 0.01, -0.48)
FEET    shot 5 t=58.15  o1_1: feet 241 cm above the surface (at -8.24, 0.01, -0.47)
FEET    shot 5 t=58.15  o1_2: arms or legs 8 cm above the surface (at -7.01, 0.01, 0.46)
ACTOR   shot 5 t=58.15  o2_2's hat is inside o2_3's hat by 3 cm at -8.81, 1.67, 0.85: move one of them, or send the fall or walk another way
FLOAT   shot 5 t=58.40  a 0.74 x 1.95 x 0.80 m prop at -6.75, 0.02, 0.45: 9 cm over the surface
FLOAT   shot 5 t=58.65  a 0.74 x 1.91 x 0.80 m prop at -6.25, 0.02, 0.82: 242 cm over the surface
FEET    shot 5 t=58.90  o1_0: feet 241 cm above the surface (at -7.25, 0.01, -0.98)
FEET    shot 5 t=58.90  o2_0: arms or legs 241 cm above the surface (at -8.00, 0.01, -1.20)
FLOAT   shot 5 t=58.90  a 0.73 x 1.95 x 0.80 m prop at -7.25, 0.01, -0.98: 241 cm over the surface
FLOAT   shot 5 t=58.90  a 0.74 x 1.91 x 0.80 m prop at -8.00, 0.01, -1.20: 8 cm over the surface
FLOAT   shot 5 t=59.15  a 0.74 x 1.95 x 0.80 m prop at -7.50, 0.01, -0.47: 8 cm over the surface
```

## 002-building-turned

The check could not run:

```
      at update (J:\VIDEO_FACTORY\Quipwick\engine\src\kit\stage\world.js:54:14)
      at <anonymous> (J:\VIDEO_FACTORY\Quipwick\engine\tools\spatialcheck.mjs:162:9)
Bun v1.4.3 (Windows x64)
```
Camera (flightcheck):

```
0   0.00   5.25      9 /   10     0.104 / 0.440    0.116    0.10  0.13    3.10 s  SLIDE           street: on rollers, with six hundred inside
1   5.25  13.76     18 /   27     0.257 / 0.895    0.100    0.14  0.43   12.23 s  SLIDE,PAN       street: 1930, the old one stood in the way
4  26.59  30.82      0 /    0     0.244 / 1.207    0.045    0.15  0.05   29.27 s  SLIDE,PAN       street: jacks lift it, set it on rollers, the pu
5  30.82  39.48     10 /   14     0.098 / 0.455    0.056    0.06  0.12   34.57 s  SLIDE           office: all morning; the cup to the ledge; a wee
8  47.97  59.03     10 /   26     0.023 / 0.744    0.082    0.10  0.00   50.57 s  SLIDE           street: the walkway, the turn, the operators
```

## 003-elevator-rope

Camera (flightcheck):

```
0   0.00   4.20      1 /    2     0.205 / 0.407    0.133    0.23  0.22    2.50 s  SLIDE,PAN       hall: he stands high above the crowd, the axe go
1   4.20   8.18     16 /   17     0.391 / 1.866    0.036    0.32  0.37    6.27 s  SLIDE,PAN       street: 1854, five or six storeys
2   8.18  13.48     22 /   29     0.356 / 2.286    0.054    1.44  0.02    9.57 s  SLIDE,PAN       warehouse: stairs, the hoist, the snap, the cras
3  13.48  22.15      5 /   12     0.070 / 0.595    0.048    0.06  0.05   18.07 s  SLIDE           workshop: the brake, Yonkers, no orders, the own
4  22.15  39.17     19 /   36     0.100 / 1.050    0.047    0.29  1.39   33.83 s  SLIDE           hall: up he goes, the rope is cut, it holds
5  39.17  50.85      5 /    8     0.119 / 0.457    0.102    0.22  0.17   48.50 s  SLIDE,PAN       reveal: the spring, the slack rope, the catches,
6  50.85  53.72      7 /    8     0.210 / 0.437    0.014    0.56  0.08   51.03 s  SLIDE,PAN       broadway 1857: the first safe passenger lift
7  53.72  57.93     18 /   18     0.352 / 0.684    0.090    0.36  0.48   56.77 s  SLIDE,PAN       today: the car slips and the safety gear grabs t
```
Space (spatialcheck):

```
FEET    shot 0 t=0.02  hand: arms or legs 5 cm above the surface (at 2.77, -0.00, -0.52)
ACTOR   shot 0 t=0.02  c1's hat is inside c2's head by 27 cm at -4.98, 1.60, -1.44: move one of them, or send the fall or walk another way
ACTOR   shot 0 t=0.02  c2's head is inside c4's hat by 12 cm at -5.57, 1.33, -0.94: move one of them, or send the fall or walk another way
ACTOR   shot 0 t=0.02  c12's head is inside c13's hat by 11 cm at -3.35, 1.34, 3.37: move one of them, or send the fall or walk another way
ACTOR   shot 0 t=0.02  c12's hat is inside c14's head by 15 cm at -3.51, 1.61, 3.52: move one of them, or send the fall or walk another way
ACTOR   shot 0 t=0.02  c12's hat is inside c15's head by 9 cm at -3.51, 1.61, 3.52: move one of them, or send the fall or walk another way
ACTOR   shot 0 t=0.02  c12's hat is inside c21's hat by 15 cm at -3.51, 1.61, 3.52: move one of them, or send the fall or walk another way
ACTOR   shot 0 t=0.02  c13's hat is inside c15's head by 28 cm at -2.55, 1.61, 3.59: move one of them, or send the fall or walk another way
ACTOR   shot 0 t=0.02  c13's hat is inside c16's head by 9 cm at -2.55, 1.61, 3.59: move one of them, or send the fall or walk another way
ACTOR   shot 0 t=0.02  c21's hat is inside c22's head by 7 cm at -4.65, 1.61, 3.74: move one of them, or send the fall or walk another way
ACTOR   shot 0 t=0.02  g0's head is inside g1's hat by 10 cm at -8.49, 8.73, -12.57: move one of them, or send the fall or walk another way
HIDDEN  shot 0 t=0.02  g3 (mid-frame) is hidden behind a plane 30.61 m from the camera, at 3.18, 8.66, -11.50
HIDDEN  shot 0 t=0.02  g4 (mid-frame) is hidden behind a roundedbox 18.02 m from the camera, at -1.48, 7.71, 0.17
HIDDEN  shot 0 t=0.02  g5 (mid-frame) is hidden behind a roundedbox 19.41 m from the camera, at 1.42, 7.71, 0.17
HIDDEN  shot 0 t=0.52  c12 (mid-frame) is hidden behind a cylinder 10.26 m from the camera, at -4.60, 2.40, 6.27
HIDDEN  shot 0 t=1.02  c14 (mid-frame) is hidden behind a cylinder 8.79 m from the camera, at -4.57, 2.06, 6.26
ACTOR   shot 0 t=2.02  c4's hat is inside c5's head by 3 cm at -4.99, 1.61, -0.33: move one of them, or send the fall or walk another way
REACH   shot 0 t=3.02  hand: the right hand stops 122 cm short of what it was sent to touch (at 2.89, 1.64, -0.37): move the actor closer
ACTOR   shot 1 t=4.22  w0's hat is inside w1's hat by 3 cm at -6.17, 1.81, -2.39: move one of them, or send the fall or walk another way
INSIDE  shot 1 t=4.72  w2: the legs are inside a roundedbox at 4.57, 0.39, -2.50: walk round it, or move it
ACTOR   shot 2 t=8.20  h0's hat is inside h1's hat by 8 cm at 80.77, 1.56, -0.84: move one of them, or send the fall or walk another way
FEET    shot 2 t=8.45  porter: feet 26 cm above the surface (at 77.41, 2.72, -1.17)
LIMB    shot 2 t=8.95  porter: the right leg passes through a roundedbox at 77.95, 3.20, -1.07
REACH   shot 2 t=10.20  loader: the right hand stops 14 cm short of what it was sent to touch (at 81.96, 7.31, -2.82): move the actor closer
FEET    shot 2 t=11.95  h1: feet 6 cm above the surface (at 78.95, 0.05, 0.32)
REACH   shot 3 t=13.50  otis: the right hand stops 65 cm short of what it was sent to touch (at -1.17, 1.39, -1.85): move the actor closer
FEET    shot 3 t=18.00  otis: feet 4 cm above the surface (at 0.67, 0.04, -2.21)
ACTOR   shot 4 t=22.42  c1's hat is inside c4's hat by 8 cm at -4.80, 1.69, -1.39: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=22.42  c3's head is inside c4's hat by 3 cm at -4.00, 1.33, -0.57: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=22.42  c4's hat is inside c7's hat by 6 cm at -4.80, 1.68, -0.32: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=22.42  c5's hat is inside c7's hat by 2 cm at -5.81, 1.68, -0.13: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=22.42  c14's head is inside c21's hat by 3 cm at -3.71, 1.34, 4.29: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=22.42  c16's head is inside c19's hat by 8 cm at -1.79, 1.33, 4.37: move one of them, or send the fall or walk another way
TANGENT shot 4 t=22.42  in the picture c2's foot is on c9's head (3.1 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=22.42  in the picture c10's foot is on c12's head (2.7 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=22.42  in the picture c9's foot is on c13's head (3.0 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=22.42  in the picture c11's foot is on c14's head (3.5 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=22.42  in the picture c10's foot is on c15's head (3.7 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=22.42  in the picture c21's foot is on c18's head (2.4 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=22.42  in the picture c12's foot is on c19's head (2.5 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=22.42  in the picture c13's foot is on c20's head (2.5 m apart in depth): move one of them, or the camera
HIDDEN  shot 4 t=22.42  g0 (mid-frame) is hidden behind a roundedbox 22.65 m from the camera, at -1.35, 9.69, 0.17
HIDDEN  shot 4 t=22.42  g2 (mid-frame) is hidden behind a roundedbox 22.09 m from the camera, at 1.56, 9.63, -0.59
TANGENT shot 4 t=22.67  in the picture c8's foot is on c12's head (3.8 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=22.67  in the picture c12's foot is on c20's head (3.1 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=22.92  in the picture c10's foot is on c13's head (3.3 m apart in depth): move one of them, or the camera
HIDDEN  shot 4 t=22.92  g1 (mid-frame) is hidden behind a roundedbox 19.76 m from the camera, at -0.30, 9.13, -1.27
TANGENT shot 4 t=23.17  in the picture c13's foot is on c17's head (2.0 m apart in depth): move one of them, or the camera
HIDDEN  shot 4 t=23.67  c0 (mid-frame) is hidden behind a roundedbox 17.08 m from the camera, at -1.37, 2.45, 0.21
HIDDEN  shot 4 t=24.92  c1 (mid-frame) is hidden behind a roundedbox 15.61 m from the camera, at -1.50, 2.44, 0.17
ACTOR   shot 4 t=29.92  c18's head is inside c19's hat by 3 cm at -3.21, 1.33, 5.08: move one of them, or send the fall or walk another way
FEET    shot 4 t=33.92  c20: feet 3 cm above the surface (at -1.41, 0.04, 5.28)
FEET    shot 4 t=34.17  stoker: feet 3 cm above the surface (at 7.59, 0.03, 0.48)
FEET    shot 4 t=34.17  c1: feet 4 cm above the surface (at -5.02, 0.04, -1.43)
FEET    shot 4 t=34.17  c2: feet 4 cm above the surface (at -5.65, 0.04, -0.94)
FEET    shot 4 t=34.17  c5: feet 3 cm above the surface (at -6.01, 0.03, -0.14)
FEET    shot 4 t=34.17  c7: feet 4 cm above the surface (at -5.04, 0.04, 0.56)
FEET    shot 4 t=34.17  c10: feet 4 cm above the surface (at -4.85, 0.04, 1.57)
FEET    shot 4 t=34.17  c11: feet 4 cm above the surface (at -5.97, 0.04, 1.93)
FEET    shot 4 t=34.17  c14: feet 3 cm above the surface (at -3.77, 0.03, 4.34)
FEET    shot 4 t=34.17  c16: feet 4 cm above the surface (at -1.81, 0.04, 4.44)
FEET    shot 4 t=34.17  c19: feet 4 cm above the surface (at -2.40, 0.04, 5.38)
FEET    shot 4 t=34.17  c22: feet 3 cm above the surface (at -4.69, 0.03, 4.64)
FEET    shot 4 t=34.17  g0: feet 4 cm above the surface (at -8.50, 7.44, -12.65)
FEET    shot 4 t=34.17  g1: feet 4 cm above the surface (at -7.73, 7.44, -12.62)
FEET    shot 4 t=34.17  g3: feet 3 cm above the surface (at 3.59, 7.43, -12.55)
FEET    shot 4 t=34.17  g4: feet 4 cm above the surface (at 4.39, 7.44, -12.65)
FEET    shot 4 t=34.17  g5: feet 4 cm above the surface (at 9.56, 7.44, -12.61)
FEET    shot 4 t=34.42  c4: feet 3 cm above the surface (at -5.00, 0.03, -0.33)
FEET    shot 4 t=34.42  c13: feet 3 cm above the surface (at -2.62, 0.03, 3.64)
FEET    shot 4 t=34.42  g2: feet 3 cm above the surface (at -3.19, 7.43, -12.65)
TANGENT shot 4 t=34.42  in the picture c3's foot is on c16's head (5.7 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=34.42  in the picture c6's foot is on c16's head (4.9 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=34.67  in the picture c1's foot is on c13's head (5.6 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=34.67  in the picture c3's foot is on c13's head (4.6 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=34.67  in the picture c6's foot is on c13's head (3.8 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=35.17  in the picture c4's foot is on c15's head (5.2 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=35.17  in the picture c7's foot is on c15's head (4.5 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=35.17  in the picture c9's foot is on c15's head (3.5 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=35.17  in the picture c9's foot is on c19's head (4.6 m apart in depth): move one of them, or the camera
FEET    shot 4 t=36.92  c8: feet 4 cm above the surface (at -5.77, 0.04, 0.85)
FEET    shot 4 t=36.92  c12: feet 4 cm above the surface (at -3.51, 0.04, 3.52)
FEET    shot 4 t=36.92  c18: feet 4 cm above the surface (at -3.23, 0.04, 5.12)
ACTOR   shot 4 t=36.92  c19's hat is inside c20's left arm by 3 cm at -2.37, 1.61, 5.34: move one of them, or send the fall or walk another way
FEET    shot 4 t=37.17  c6: feet 4 cm above the surface (at -3.95, 0.04, 0.29)
ACTOR   shot 4 t=37.17  c5's hat is inside c2's right arm by 3 cm at -6.00, 1.61, -0.13: move one of them, or send the fall or walk another way
FEET    shot 4 t=37.42  c0: feet 4 cm above the surface (at -3.94, 0.04, -1.70)
FEET    shot 4 t=38.17  owner: feet 4 cm above the surface (at 2.07, 0.04, 4.41)
TIGHT   shot 4 t=38.67  owner's head fills 47% of the frame's width (camera 3.61 m away, fov 32): pull back or widen (25-40% is a Ricks close-up)
BLOCK   shot 6 t=53.37  something 8.84 m from the camera hides the aim point (11.34 m away) at 6.55, 6.46, 0.08
FEET    shot 7 t=56.99  l0: feet 4 cm above the surface (at 2.62, 0.04, 3.18)
FEET    shot 7 t=56.99  l1: feet 3 cm above the surface (at -2.32, 0.03, 3.58)
```

## 004-chat-moss

Camera (flightcheck):

```
1   3.37   7.61      6 /   10     0.100 / 0.497    0.088    1.02  0.08    3.70 s  SLIDE           room: the plan, Liverpool to Manchester, straigh
2   7.61  14.78      5 /    7     0.138 / 0.309    0.054    0.19  0.06    8.37 s  PAN             moss: Chat Moss, 30 ft deep, Dixon slips off the
4  22.57  31.03      5 /    9     0.136 / 0.298    0.019    0.54  0.08   23.97 s  PAN             moss: started anyway, wagon after wagon sank, no
6  35.17  43.82      5 /    6     0.090 / 0.422    0.055    0.11  0.03   38.50 s  SLIDE           crossing: January 1830, Rocket rolls straight ac
7  43.82  55.45      5 /    8     0.113 / 0.583    0.051    0.30  0.06   46.47 s  SLIDE,PAN       reveal: not to the bottom; heather, branches, hu
```
Space (spatialcheck):

```
FEET    shot 0 t=0.02  navvy1: feet 25 cm above the surface (at 1.37, 0.33, 1.00)
FEET    shot 0 t=2.27  navvy1: feet 10 cm into the surface (at 2.76, -0.10, 2.68)
LIMB    shot 0 t=2.27  navvy1: the left leg passes through a plane at 2.79, 0.00, 2.68
LIMB    shot 0 t=2.27  navvy1: the right leg passes through a plane at 2.53, 0.00, 2.74
FEET    shot 0 t=2.52  navvy1: nothing under the feet (at 2.74, -0.44, 2.65)
FLOAT   shot 1 t=3.64  a 0.26 x 0.11 x 0.18 m prop at -1.63, 0.94, -1.53: 4 cm over the surface
FLOAT   shot 1 t=3.64  a 0.26 x 0.11 x 0.18 m prop at 1.67, 0.94, -1.58: 4 cm over the surface
FLOAT   shot 1 t=3.64  a 0.26 x 0.11 x 0.18 m prop at -1.98, 0.94, -0.48: 4 cm over the surface
FLOAT   shot 1 t=3.64  a 0.94 x 0.92 x 0.94 m prop at 0.00, 3.38, -0.80: 251 cm over the surface
FEET    shot 2 t=7.63  dixon: feet 4 cm above the surface (at -70.00, 0.07, -4.58)
FEET    shot 2 t=7.63  locke: feet 4 cm above the surface (at -70.00, 0.06, -7.55)
REACH   shot 2 t=9.63  prober: the left hand stops 16 cm short of what it was sent to touch (at -69.43, 1.28, 0.86): move the actor closer
REACH   shot 2 t=9.63  prober: the right hand stops 7 cm short of what it was sent to touch (at -69.48, 1.22, 0.94): move the actor closer
TIGHT   shot 2 t=12.13  prober's head fills 45% of the frame's width (camera 4.14 m away, fov 29): pull back or widen (25-40% is a Ricks close-up)
FEET    shot 2 t=13.13  dixon: nothing under the feet (at -70.59, -0.15, -2.48)
LIMB    shot 2 t=13.13  dixon: the left leg passes through a plane at -70.55, 0.00, -2.39
LIMB    shot 2 t=13.13  dixon: the right leg passes through a plane at -70.70, 0.00, -2.59
ACTOR   shot 2 t=13.13  dixon's hat is inside locke's hat by 10 cm at -70.59, 1.40, -2.48: move one of them, or send the fall or walk another way
REACH   shot 2 t=14.38  locke: the right hand stops 18 cm short of what it was sent to touch (at -70.30, 0.69, -2.72): move the actor closer
FEET    shot 4 t=22.84  push0: feet 8 cm into the surface (at -148.97, 0.57, -2.62)
FEET    shot 4 t=22.84  push1: feet 8 cm into the surface (at -151.65, 0.57, 0.00)
FEET    shot 4 t=22.84  push2: feet 8 cm into the surface (at -151.65, 0.57, 2.60)
FEET    shot 4 t=22.84  steph5: feet 3 cm above the surface (at -142.40, 0.56, 3.90)
LIMB    shot 4 t=22.84  steph5: the left leg passes through a roundedbox at -142.33, 0.62, 3.84
REACH   shot 4 t=23.34  push0: the right hand stops 58 cm short of what it was sent to touch (at -147.68, 1.51, -2.39): move the actor closer
REACH   shot 4 t=23.59  push1: the left hand stops 33 cm short of what it was sent to touch (at -151.32, 1.85, 0.22): move the actor closer
REACH   shot 4 t=23.59  push1: the right hand stops 34 cm short of what it was sent to touch (at -151.32, 1.85, -0.23): move the actor closer
REACH   shot 4 t=24.09  push2: the left hand stops 33 cm short of what it was sent to touch (at -151.36, 1.85, 2.81): move the actor closer
REACH   shot 4 t=24.09  push2: the right hand stops 34 cm short of what it was sent to touch (at -151.35, 1.85, 2.37): move the actor closer
REACH   shot 4 t=24.84  push0: the left hand stops 23 cm short of what it was sent to touch (at -143.94, 1.50, -2.55): move the actor closer
LIMB    shot 4 t=25.59  push1: the left leg passes through a roundedbox at -146.16, 0.65, -0.07
LIMB    shot 4 t=25.59  push1: the right leg passes through a roundedbox at -146.11, 0.65, 0.07
FEET    shot 5 t=31.05  navB0: feet 6 cm into the surface (at -217.98, 0.01, 2.48)
LIMB    shot 5 t=31.05  navB0: the left leg passes through a roundedbox at -218.06, 0.07, 2.43
LIMB    shot 5 t=31.05  navB0: the right leg passes through a roundedbox at -217.93, 0.07, 2.56
LIMB    shot 5 t=31.05  navB1: the right leg passes through a roundedbox at -218.74, 0.07, 1.77
ACTOR   shot 5 t=31.05  navB0's hat is inside navB1's hat by 19 cm at -217.98, 1.62, 2.48: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=31.30  dir0's hat is inside dir3's hat by 6 cm at -216.45, 1.68, -1.10: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=31.55  dir0's hat is inside dir1's hat by 2 cm at -216.45, 1.69, -1.10: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=31.80  dir1's hat is inside dir2's hat by 3 cm at -215.40, 1.69, -1.11: move one of them, or send the fall or walk another way
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at -7.11, 2.86, -4.70: 274 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at -6.33, 2.68, -4.70: 256 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at -5.56, 2.54, -4.70: 242 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at -4.78, 2.44, -4.70: 232 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at -4.00, 2.41, -4.70: 229 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at -3.22, 2.44, -4.70: 232 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at -2.44, 2.54, -4.70: 242 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at -1.67, 2.68, -4.70: 256 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at -0.89, 2.86, -4.70: 274 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at -0.11, 2.86, -4.70: 274 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 0.67, 2.68, -4.70: 256 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 1.44, 2.54, -4.70: 242 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 2.22, 2.44, -4.70: 232 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 3.00, 2.41, -4.70: 229 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 3.78, 2.44, -4.70: 232 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 4.56, 2.54, -4.70: 242 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 5.33, 2.68, -4.70: 256 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 6.11, 2.86, -4.70: 274 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 6.89, 2.86, -4.70: 274 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 7.67, 2.68, -4.70: 256 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 8.44, 2.54, -4.70: 242 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 9.22, 2.44, -4.70: 232 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 10.00, 2.41, -4.70: 229 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 10.78, 2.44, -4.70: 232 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 11.56, 2.54, -4.70: 242 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 12.33, 2.68, -4.70: 256 cm over the surface
FLOAT   shot 6 t=35.44  a 0.34 x 0.34 x 0.00 m prop at 13.11, 2.86, -4.70: 274 cm over the surface
FEET    shot 6 t=36.19  c0: feet 4 cm above the surface (at -5.50, 0.16, -5.62)
FEET    shot 6 t=37.44  c2: feet 4 cm above the surface (at -1.29, 0.16, -6.96)
HIDDEN  shot 6 t=37.94  c4 (mid-frame) is hidden behind a lathe 6.30 m from the camera, at 3.16, 1.43, 0.31
FEET    shot 6 t=38.19  c3: feet 4 cm above the surface (at 1.08, 0.16, -5.61)
HIDDEN  shot 6 t=38.69  c5 (mid-frame) is hidden behind a roundedbox 6.15 m from the camera, at 4.50, 1.44, 0.43
FEET    shot 6 t=38.94  c6: feet 4 cm above the surface (at 7.10, 0.16, -5.62)
FEET    shot 6 t=39.19  c5: feet 5 cm above the surface (at 5.31, 0.17, -6.97)
HIDDEN  shot 6 t=40.44  c6 (mid-frame) is hidden behind a cylinder 7.36 m from the camera, at 6.16, 1.60, -0.01
FEET    shot 7 t=43.84  pat: feet 4 cm above the surface (at -3.00, 0.06, 2.40)
BLOCK   shot 7 t=46.59  something 6.79 m from the camera hides the aim point (8.85 m away) at -1.69, -1.07, 3.00
FEET    shot 7 t=46.84  n2: nothing under the feet (at 1.76, -0.16, 1.91)
REACH   shot 7 t=46.84  n1: the right hand stops 27 cm short of what it was sent to touch (at -2.41, 0.48, -1.73): move the actor closer
REACH   shot 7 t=46.84  n2: the right hand stops 43 cm short of what it was sent to touch (at 1.59, 0.36, 1.64): move the actor closer
BLOCK   shot 7 t=46.84  something 5.98 m from the camera hides the aim point (8.73 m away) at -1.64, 0.00, 2.94
FLOAT   shot 7 t=47.09  a 1.17 x 0.38 x 0.38 m prop at 1.60, 0.15, 1.30: 9 cm over the surface
FLOAT   shot 7 t=47.34  a 1.50 x 0.07 x 0.13 m prop at -27.68, 0.59, 0.49: 53 cm over the surface
FLOAT   shot 7 t=47.34  a 1.71 x 0.07 x 0.86 m prop at -21.35, 0.91, -0.51: 85 cm over the surface
FLOAT   shot 7 t=47.34  a 1.32 x 0.07 x 1.25 m prop at -24.40, 0.94, -1.17: 88 cm over the surface
FLOAT   shot 7 t=47.34  a 1.15 x 0.07 x 0.37 m prop at -28.27, 0.23, -1.47: 17 cm over the surface
FLOAT   shot 7 t=47.34  a 1.09 x 0.07 x 1.32 m prop at -23.69, 0.73, -0.58: 67 cm over the surface
FLOAT   shot 7 t=47.34  a 1.55 x 0.07 x 0.76 m prop at -20.93, 0.94, 0.24: 88 cm over the surface
FLOAT   shot 7 t=47.34  a 1.54 x 0.07 x 0.25 m prop at -26.10, 0.30, -0.62: 24 cm over the surface
FLOAT   shot 7 t=47.34  a 1.78 x 0.07 x 0.46 m prop at -24.64, 0.56, 0.99: 50 cm over the surface
FLOAT   shot 7 t=47.34  a 0.59 x 0.07 x 1.07 m prop at -28.02, 0.60, 1.18: 54 cm over the surface
FLOAT   shot 7 t=47.34  a 1.36 x 0.07 x 0.99 m prop at -19.80, 0.89, 0.65: 83 cm over the surface
FLOAT   shot 7 t=47.34  a 1.33 x 0.07 x 0.14 m prop at -23.12, 0.94, -0.80: 15 cm over the surface
FLOAT   shot 7 t=47.59  a 1.18 x 0.07 x 0.87 m prop at -13.81, 0.20, 0.12: 14 cm over the surface
FLOAT   shot 7 t=47.59  a 1.31 x 0.07 x 0.19 m prop at -18.19, 0.23, 0.65: 17 cm over the surface
FLOAT   shot 7 t=47.59  a 1.01 x 0.07 x 1.32 m prop at -12.64, 0.39, -0.71: 33 cm over the surface
FLOAT   shot 7 t=47.59  a 1.06 x 0.07 x 0.50 m prop at -13.79, 0.76, 1.07: 37 cm over the surface
FLOAT   shot 7 t=47.59  a 1.49 x 0.07 x 0.18 m prop at -18.67, 0.16, -1.22: 10 cm over the surface
FLOAT   shot 7 t=47.59  a 0.67 x 0.07 x 0.96 m prop at -14.20, 0.33, 1.28: 27 cm over the surface
FLOAT   shot 7 t=47.59  a 1.18 x 0.07 x 0.37 m prop at -13.21, 0.70, 1.35: 64 cm over the surface
FLOAT   shot 7 t=47.59  a 1.22 x 0.07 x 0.11 m prop at -7.80, 0.93, -0.59: 87 cm over the surface
FLOAT   shot 7 t=47.59  a 1.04 x 0.07 x 1.29 m prop at -6.82, 0.95, -0.28: 89 cm over the surface
FLOAT   shot 7 t=47.59  a 1.32 x 0.07 x 0.88 m prop at -10.68, 0.71, 1.26: 65 cm over the surface
FLOAT   shot 7 t=47.59  a 1.45 x 0.07 x 0.91 m prop at -13.19, 0.56, -1.41: 50 cm over the surface
FLOAT   shot 7 t=47.59  a 1.09 x 0.07 x 0.65 m prop at -13.79, 0.67, -0.46: 61 cm over the surface
FLOAT   shot 7 t=47.59  a 0.95 x 0.07 x 0.93 m prop at -9.19, 0.95, -1.16: 13 cm over the surface
FLOAT   shot 7 t=47.59  a 1.18 x 0.07 x 0.73 m prop at -14.49, 0.51, -1.38: 45 cm over the surface
FLOAT   shot 7 t=47.59  a 1.17 x 0.07 x 1.28 m prop at -9.82, 0.95, -0.14: 89 cm over the surface
FLOAT   shot 7 t=47.59  a 0.75 x 0.07 x 1.12 m prop at -6.00, 0.95, -0.26: 89 cm over the surface
FLOAT   shot 7 t=47.59  a 1.48 x 0.07 x 0.74 m prop at -9.79, 0.77, -1.42: 71 cm over the surface
FLOAT   shot 7 t=47.84  a 1.15 x 0.07 x 0.21 m prop at -0.48, 0.55, 1.25: 31 cm over the surface
FLOAT   shot 7 t=47.84  a 0.99 x 0.07 x 1.55 m prop at -1.28, 0.13, -0.59: 7 cm over the surface
FLOAT   shot 7 t=47.84  a 1.50 x 0.07 x 0.48 m prop at 4.49, 0.71, -0.65: 65 cm over the surface
FLOAT   shot 7 t=47.84  a 1.22 x 0.07 x 0.95 m prop at -0.06, 0.61, 1.14: 37 cm over the surface
FLOAT   shot 7 t=47.84  a 1.73 x 0.07 x 0.37 m prop at 3.75, 0.68, 0.23: 62 cm over the surface
FLOAT   shot 7 t=47.84  a 1.00 x 0.07 x 0.93 m prop at 5.79, 0.95, -0.64: 89 cm over the surface
FLOAT   shot 7 t=47.84  a 0.62 x 0.07 x 1.01 m prop at 8.27, 0.93, -0.66: 87 cm over the surface
FLOAT   shot 7 t=47.84  a 0.86 x 0.07 x 0.86 m prop at -3.65, 0.15, 0.40: 9 cm over the surface
FLOAT   shot 7 t=47.84  a 1.51 x 0.07 x 0.49 m prop at 3.48, 0.55, -0.31: 49 cm over the surface
FLOAT   shot 7 t=47.84  a 0.66 x 0.07 x 1.05 m prop at -2.06, 0.27, -0.56: 21 cm over the surface
FLOAT   shot 7 t=47.84  a 1.21 x 0.07 x 1.21 m prop at -3.16, 0.46, -0.95: 34 cm over the surface
FLOAT   shot 7 t=47.84  a 0.97 x 0.07 x 0.76 m prop at 1.14, 0.53, 0.93: 23 cm over the surface
FLOAT   shot 7 t=47.84  a 1.12 x 0.07 x 1.59 m prop at 0.44, 0.53, -0.12: 47 cm over the surface
FLOAT   shot 7 t=47.84  a 0.88 x 0.07 x 0.81 m prop at 3.03, 0.71, -0.66: 10 cm over the surface
FLOAT   shot 7 t=47.84  a 1.23 x 0.07 x 0.44 m prop at 6.30, 0.86, -0.60: 80 cm over the surface
FLOAT   shot 7 t=47.84  a 1.30 x 0.07 x 0.07 m prop at 1.68, 0.34, -0.71: 28 cm over the surface
FLOAT   shot 7 t=47.84  a 0.95 x 0.07 x 0.93 m prop at -0.75, 0.18, 1.09: 12 cm over the surface
FLOAT   shot 7 t=47.84  a 1.02 x 0.07 x 0.87 m prop at -5.33, 0.15, -0.72: 9 cm over the surface
FLOAT   shot 7 t=47.84  a 1.10 x 0.07 x 1.25 m prop at 2.91, 0.95, -1.30: 89 cm over the surface
FLOAT   shot 7 t=47.84  a 1.38 x 0.07 x 0.18 m prop at -4.53, 0.14, 0.98: 8 cm over the surface
FLOAT   shot 7 t=47.84  a 1.34 x 0.07 x 1.38 m prop at -1.94, 0.09, 1.45: 3 cm over the surface
FLOAT   shot 7 t=47.84  a 1.50 x 0.07 x 0.55 m prop at 2.93, 0.66, 0.53: 60 cm over the surface
FLOAT   shot 7 t=47.84  a 2.69 x 0.45 x 1.72 m prop at -28.80, 0.90, -0.79: 84 cm over the surface
FLOAT   shot 7 t=48.09  a 1.77 x 0.07 x 0.70 m prop at 19.57, 0.93, -0.50: 87 cm over the surface
FLOAT   shot 7 t=48.09  a 1.73 x 0.07 x 0.48 m prop at 22.20, 0.95, 0.82: 89 cm over the surface
FLOAT   shot 7 t=48.09  a 1.08 x 0.07 x 0.45 m prop at 20.73, 0.96, -0.74: 90 cm over the surface
FLOAT   shot 7 t=48.09  a 1.07 x 0.07 x 1.30 m prop at 14.20, 0.63, 0.63: 57 cm over the surface
FLOAT   shot 7 t=48.09  a 1.30 x 0.07 x 0.42 m prop at 10.91, 0.14, 0.25: 8 cm over the surface
FLOAT   shot 7 t=48.09  a 1.03 x 0.07 x 1.55 m prop at 14.07, 0.59, -0.61: 53 cm over the surface
FLOAT   shot 7 t=48.09  a 1.08 x 0.07 x 1.04 m prop at 15.95, 0.39, 1.35: 33 cm over the surface
FLOAT   shot 7 t=48.09  a 0.98 x 0.07 x 1.03 m prop at 17.15, 0.80, -1.30: 74 cm over the surface
FLOAT   shot 7 t=48.09  a 1.01 x 0.07 x 1.09 m prop at 11.16, 0.44, -0.95: 38 cm over the surface
FLOAT   shot 7 t=48.09  a 1.68 x 0.07 x 0.56 m prop at 10.56, 0.13, 0.93: 7 cm over the surface
FLOAT   shot 7 t=48.09  a 1.32 x 0.07 x 0.69 m prop at 11.39, 0.19, 0.83: 13 cm over the surface
FLOAT   shot 7 t=48.09  a 0.76 x 0.07 x 1.04 m prop at 9.71, 0.35, 0.70: 29 cm over the surface
FLOAT   shot 7 t=48.09  a 1.31 x 0.07 x 0.26 m prop at 16.28, 0.40, 0.45: 34 cm over the surface
FLOAT   shot 7 t=48.09  a 1.76 x 0.07 x 0.83 m prop at 8.31, 0.18, -0.37: 12 cm over the surface
FLOAT   shot 7 t=48.09  a 1.31 x 0.07 x 0.72 m prop at 12.94, 0.23, 1.18: 17 cm over the surface
FLOAT   shot 7 t=48.09  a 1.87 x 0.07 x 0.16 m prop at 13.06, 0.57, 1.09: 51 cm over the surface
FLOAT   shot 7 t=48.09  a 0.84 x 0.07 x 1.52 m prop at 16.69, 0.60, 1.41: 16 cm over the surface
FLOAT   shot 7 t=48.09  a 0.96 x 0.07 x 0.84 m prop at 11.47, 0.37, -0.74: 31 cm over the surface
FLOAT   shot 7 t=48.09  a 1.79 x 0.07 x 0.55 m prop at 14.75, 0.48, -1.20: 42 cm over the surface
FLOAT   shot 7 t=48.09  a 1.52 x 0.07 x 0.59 m prop at 15.59, 0.92, 0.23: 46 cm over the surface
FLOAT   shot 7 t=48.09  a 2.71 x 0.12 x 1.78 m prop at -28.80, 0.13, 0.80: 7 cm over the surface
FLOAT   shot 7 t=48.09  a 2.67 x 0.19 x 1.71 m prop at -26.45, 0.26, 0.80: 20 cm over the surface
FLOAT   shot 7 t=48.09  a 2.68 x 0.17 x 1.73 m prop at -24.10, 0.20, -0.80: 14 cm over the surface
FLOAT   shot 7 t=48.09  a 2.71 x 0.28 x 1.77 m prop at -24.10, 0.48, 0.80: 42 cm over the surface
FLOAT   shot 7 t=48.09  a 2.67 x 0.24 x 1.71 m prop at -21.75, 0.40, -0.80: 34 cm over the surface
FLOAT   shot 7 t=48.09  a 2.71 x 0.36 x 1.76 m prop at -21.75, 0.71, 0.81: 65 cm over the surface
FLOAT   shot 7 t=48.09  a 2.68 x 0.33 x 1.72 m prop at -19.40, 0.64, -0.79: 58 cm over the surface
FLOAT   shot 7 t=48.09  a 2.69 x 0.43 x 1.72 m prop at -19.40, 0.88, 0.81: 82 cm over the surface
FLOAT   shot 7 t=48.09  a 2.70 x 0.41 x 1.75 m prop at -17.05, 0.83, -0.79: 77 cm over the surface
FLOAT   shot 7 t=48.09  a 2.69 x 0.49 x 1.71 m prop at -14.70, 0.91, -0.79: 85 cm over the surface
HIDDEN  shot 7 t=48.34  n1 (mid-frame) is hidden behind a roundedbox 9.31 m from the camera, at -2.39, 1.21, -1.14
FLOAT   shot 7 t=48.34  a 1.32 x 0.07 x 0.35 m prop at 27.35, 0.53, -0.64: 47 cm over the surface
FLOAT   shot 7 t=48.34  a 1.16 x 0.07 x 0.62 m prop at 26.74, 0.50, -1.05: 44 cm over the surface
FLOAT   shot 7 t=48.34  a 1.37 x 0.07 x 1.21 m prop at 28.06, 0.51, -0.06: 45 cm over the surface
FLOAT   shot 7 t=48.34  a 0.86 x 0.07 x 1.02 m prop at 28.41, 0.32, -1.00: 26 cm over the surface
FLOAT   shot 7 t=48.34  a 1.10 x 0.07 x 0.22 m prop at 24.33, 0.42, 0.02: 29 cm over the surface
FLOAT   shot 7 t=48.34  a 1.57 x 0.07 x 0.39 m prop at 26.92, 0.35, 0.45: 29 cm over the surface
FLOAT   shot 7 t=48.34  a 1.75 x 0.07 x 0.78 m prop at 22.25, 0.13, 0.27: 7 cm over the surface
FLOAT   shot 7 t=48.34  a 1.14 x 0.07 x 1.12 m prop at 28.55, 0.28, -0.25: 22 cm over the surface
FLOAT   shot 7 t=48.34  a 1.78 x 0.07 x 0.10 m prop at 23.94, 0.11, 0.92: 5 cm over the surface
FLOAT   shot 7 t=48.34  a 1.05 x 0.07 x 1.02 m prop at 27.14, 0.67, -0.70: 11 cm over the surface
FLOAT   shot 7 t=48.34  a 0.65 x 0.07 x 1.07 m prop at 28.88, 0.64, 0.13: 58 cm over the surface
FLOAT   shot 7 t=48.34  a 1.00 x 0.07 x 1.54 m prop at 23.81, 0.42, -1.00: 36 cm over the surface
FLOAT   shot 7 t=48.34  a 1.43 x 0.07 x 0.83 m prop at 23.65, 0.19, 1.36: 13 cm over the surface
FLOAT   shot 7 t=48.34  a 2.67 x 0.15 x 1.71 m prop at -14.70, 0.17, 0.80: 11 cm over the surface
FLOAT   shot 7 t=48.34  a 2.68 x 0.12 x 1.73 m prop at -12.35, 0.13, -0.80: 7 cm over the surface
FLOAT   shot 7 t=48.34  a 2.69 x 0.23 x 1.74 m prop at -12.35, 0.35, 0.80: 29 cm over the surface
FLOAT   shot 7 t=48.34  a 2.70 x 0.20 x 1.75 m prop at -10.00, 0.28, -0.80: 22 cm over the surface
FLOAT   shot 7 t=48.34  a 2.67 x 0.31 x 1.71 m prop at -10.00, 0.59, 0.81: 53 cm over the surface
FLOAT   shot 7 t=48.34  a 2.69 x 0.28 x 1.75 m prop at -7.65, 0.51, -0.80: 45 cm over the surface
FLOAT   shot 7 t=48.34  a 2.68 x 0.39 x 1.71 m prop at -7.65, 0.80, 0.81: 68 cm over the surface
FLOAT   shot 7 t=48.34  a 2.67 x 0.36 x 1.71 m prop at -5.30, 0.74, -0.79: 68 cm over the surface
FLOAT   shot 7 t=48.34  a 2.68 x 0.47 x 1.70 m prop at -5.30, 0.91, 0.81: 85 cm over the surface
FLOAT   shot 7 t=48.34  a 2.70 x 0.45 x 1.74 m prop at -2.95, 0.89, -0.79: 83 cm over the surface
FLOAT   shot 7 t=48.59  a 2.67 x 0.18 x 1.71 m prop at -0.60, 0.24, 0.80: 18 cm over the surface
FLOAT   shot 7 t=48.59  a 2.67 x 0.16 x 1.71 m prop at 1.75, 0.19, -0.80: 13 cm over the surface
FLOAT   shot 7 t=48.59  a 2.69 x 0.27 x 1.74 m prop at 1.75, 0.46, 0.80: 40 cm over the surface
FLOAT   shot 7 t=48.59  a 2.69 x 0.24 x 1.74 m prop at 4.10, 0.38, -0.80: 32 cm over the surface
FLOAT   shot 7 t=48.59  a 2.68 x 0.35 x 1.72 m prop at 4.10, 0.69, 0.81: 63 cm over the surface
FLOAT   shot 7 t=48.59  a 2.70 x 0.32 x 1.75 m prop at 6.45, 0.61, -0.79: 55 cm over the surface
FLOAT   shot 7 t=48.59  a 2.69 x 0.43 x 1.73 m prop at 6.45, 0.87, 0.81: 81 cm over the surface
FLOAT   shot 7 t=48.59  a 2.67 x 0.39 x 1.70 m prop at 8.80, 0.82, -0.79: 76 cm over the surface
FLOAT   shot 7 t=48.59  a 2.69 x 0.48 x 1.72 m prop at 11.15, 0.91, -0.79: 85 cm over the surface
FLOAT   shot 7 t=48.84  a 2.67 x 0.14 x 1.72 m prop at 11.15, 0.16, 0.80: 4 cm over the surface
FLOAT   shot 7 t=48.84  a 2.67 x 0.22 x 1.72 m prop at 13.50, 0.33, 0.80: 27 cm over the surface
FLOAT   shot 7 t=48.84  a 2.69 x 0.20 x 1.75 m prop at 15.85, 0.26, -0.80: 20 cm over the surface
FLOAT   shot 7 t=48.84  a 2.71 x 0.31 x 1.77 m prop at 15.85, 0.56, 0.81: 50 cm over the surface
FLOAT   shot 7 t=48.84  a 2.70 x 0.28 x 1.76 m prop at 18.20, 0.48, -0.80: 36 cm over the surface
FLOAT   shot 7 t=48.84  a 2.66 x 0.38 x 1.69 m prop at 18.20, 0.79, 0.81: 73 cm over the surface
FLOAT   shot 7 t=48.84  a 2.69 x 0.36 x 1.74 m prop at 20.55, 0.72, -0.79: 66 cm over the surface
FLOAT   shot 7 t=48.84  a 2.68 x 0.46 x 1.70 m prop at 20.55, 0.91, 0.81: 85 cm over the surface
FLOAT   shot 7 t=48.84  a 2.69 x 0.44 x 1.73 m prop at 22.90, 0.88, -0.79: 82 cm over the surface
FLOAT   shot 7 t=49.09  a 2.66 x 0.18 x 1.70 m prop at 25.25, 0.22, 0.80: 16 cm over the surface
FLOAT   shot 7 t=49.09  a 2.66 x 0.15 x 1.71 m prop at 27.60, 0.17, -0.80: 11 cm over the surface
FLOAT   shot 7 t=49.09  a 2.67 x 0.25 x 1.71 m prop at 27.60, 0.43, 0.80: 37 cm over the surface
FLOAT   shot 7 t=49.09  a 2.69 x 0.23 x 1.74 m prop at 29.95, 0.35, -0.80: 29 cm over the surface
FLOAT   shot 7 t=49.09  a 2.70 x 0.34 x 1.75 m prop at 29.95, 0.67, 0.81: 55 cm over the surface
FLOAT   shot 7 t=50.34  a 0.24 x 0.10 x 1.90 m prop at -29.60, 0.63, 0.00: 41 cm over the surface
FLOAT   shot 7 t=50.34  a 0.24 x 0.10 x 1.90 m prop at -28.75, 0.67, 0.00: 45 cm over the surface
FLOAT   shot 7 t=50.34  a 0.24 x 0.10 x 1.90 m prop at -27.90, 0.70, 0.00: 48 cm over the surface
FLOAT   shot 7 t=50.34  a 0.24 x 0.10 x 1.90 m prop at -27.05, 0.72, 0.00: 50 cm over the surface
FLOAT   shot 7 t=50.34  a 0.24 x 0.10 x 1.90 m prop at -26.20, 0.75, 0.00: 53 cm over the surface
FLOAT   shot 7 t=50.34  a 0.24 x 0.10 x 1.90 m prop at -25.35, 0.77, 0.00: 55 cm over the surface
FLOAT   shot 7 t=50.34  a 0.24 x 0.10 x 1.90 m prop at -24.50, 0.79, 0.00: 57 cm over the surface
FLOAT   shot 7 t=50.34  a 0.24 x 0.10 x 1.90 m prop at -23.65, 0.80, 0.00: 58 cm over the surface
FLOAT   shot 7 t=50.34  a 0.24 x 0.10 x 1.90 m prop at -22.80, 0.81, 0.00: 59 cm over the surface
FLOAT   shot 7 t=50.34  a 0.24 x 0.10 x 1.90 m prop at -21.95, 0.82, 0.00: 60 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at -10.05, 0.25, 0.00: 3 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at -9.20, 0.27, 0.00: 5 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at -8.35, 0.30, 0.00: 8 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at -7.50, 0.32, 0.00: 10 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at -6.65, 0.35, 0.00: 13 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at -5.80, 0.38, 0.00: 16 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at -4.95, 0.42, 0.00: 20 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at -4.10, 0.45, 0.00: 23 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at -3.25, 0.48, 0.00: 26 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at -2.40, 0.52, 0.00: 30 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at -1.55, 0.56, 0.00: 34 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at -0.70, 0.59, 0.00: 37 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at 0.15, 0.62, 0.00: 40 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at 1.00, 0.66, 0.00: 44 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at 1.85, 0.69, 0.00: 47 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at 2.70, 0.72, 0.00: 50 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at 3.55, 0.74, 0.00: 52 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at 4.40, 0.77, 0.00: 55 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at 5.25, 0.79, 0.00: 57 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at 6.10, 0.80, 0.00: 58 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at 6.95, 0.81, 0.00: 59 cm over the surface
FLOAT   shot 7 t=50.59  a 0.24 x 0.10 x 1.90 m prop at 7.80, 0.82, 0.00: 60 cm over the surface
FLOAT   shot 7 t=50.84  a 0.24 x 0.10 x 1.90 m prop at 20.55, 0.27, 0.00: 5 cm over the surface
FLOAT   shot 7 t=50.84  a 0.24 x 0.10 x 1.90 m prop at 21.40, 0.29, 0.00: 7 cm over the surface
FLOAT   shot 7 t=50.84  a 0.24 x 0.10 x 1.90 m prop at 22.25, 0.32, 0.00: 10 cm over the surface
FLOAT   shot 7 t=50.84  a 0.24 x 0.10 x 1.90 m prop at 23.10, 0.34, 0.00: 12 cm over the surface
FLOAT   shot 7 t=50.84  a 0.24 x 0.10 x 1.90 m prop at 23.95, 0.37, 0.00: 15 cm over the surface
FLOAT   shot 7 t=50.84  a 0.24 x 0.10 x 1.90 m prop at 24.80, 0.41, 0.00: 19 cm over the surface
FLOAT   shot 7 t=50.84  a 0.24 x 0.10 x 1.90 m prop at 25.65, 0.44, 0.00: 22 cm over the surface
FLOAT   shot 7 t=50.84  a 0.24 x 0.10 x 1.90 m prop at 26.50, 0.47, 0.00: 25 cm over the surface
FLOAT   shot 7 t=50.84  a 0.24 x 0.10 x 1.90 m prop at 27.35, 0.51, 0.00: 29 cm over the surface
FLOAT   shot 7 t=50.84  a 0.24 x 0.10 x 1.90 m prop at 28.20, 0.54, 0.00: 32 cm over the surface
FLOAT   shot 7 t=50.84  a 0.24 x 0.10 x 1.90 m prop at 29.05, 0.58, 0.00: 36 cm over the surface
FLOAT   shot 7 t=50.84  a 0.24 x 0.10 x 1.90 m prop at 29.90, 0.61, 0.00: 39 cm over the surface
SUNK    shot 7 t=52.59  a flat 2.68 x 0.07 x 1.74 m prop at -26.45, 0.12, -0.80: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=52.59  a flat 2.71 x 0.07 x 1.77 m prop at -17.05, 0.12, 0.80: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=52.59  a flat 2.67 x 0.07 x 1.72 m prop at -2.95, 0.12, 0.80: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=52.59  a flat 2.67 x 0.07 x 1.71 m prop at -0.60, 0.12, -0.80: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=52.59  a flat 2.70 x 0.07 x 1.76 m prop at 8.80, 0.12, 0.80: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=52.59  a flat 2.70 x 0.07 x 1.77 m prop at 13.50, 0.12, -0.80: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=52.59  a flat 2.70 x 0.07 x 1.76 m prop at 22.90, 0.12, 0.80: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=52.59  a flat 2.68 x 0.07 x 1.73 m prop at 25.25, 0.12, -0.80: 8 cm under the surface it lies on [Mesh]
ZFIGHT  shot 7 t=52.59  two flat surfaces in one plane overlap (28 x 8 cm) at -3.41, -0.51, 3.05: they will flicker; move one 1-3 mm in front
ZFIGHT  shot 7 t=52.59  two flat surfaces in one plane overlap (28 x 11 cm) at -3.07, -0.51, 3.05: they will flicker; move one 1-3 mm in front
ZFIGHT  shot 7 t=52.59  two flat surfaces in one plane overlap (28 x 11 cm) at -2.93, -0.51, 3.05: they will flicker; move one 1-3 mm in front
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at -21.10, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at -20.25, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at -19.40, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at -18.55, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at -17.70, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at -16.85, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at -15.15, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at -14.30, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at -13.45, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at -12.60, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at -11.75, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at -10.90, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 8.65, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 9.50, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 10.35, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 11.20, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 12.05, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 12.90, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 13.75, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 14.60, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 15.45, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 16.30, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 17.15, 0.22, 0.00: 3 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 18.00, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 18.85, 0.22, 0.00: 4 cm over the surface
FLOAT   shot 7 t=52.84  a 0.24 x 0.10 x 1.90 m prop at 19.70, 0.22, 0.00: 4 cm over the surface
FEET    shot 7 t=53.59  n2: feet 3 cm above the surface (at 1.69, 0.04, 2.52)
```

## 005-missing-bullet-holes

Camera (flightcheck):

```
5  47.76  55.08      4 /    7     0.103 / 0.230    0.033    0.10  0.04   48.53 s  PAN             reveal: one in twenty, nearly four in ten
```
Space (spatialcheck):

```
BLOCK   shot 4 t=43.73  something 8.35 m from the camera hides the aim point (10.41 m away) at 3.79, 0.28, 6.38
BLOCK   shot 4 t=43.98  something 9.37 m from the camera hides the aim point (12.13 m away) at 3.66, 0.45, 6.09
FEET    shot 6 t=57.60  c1: feet 4 cm above the surface (at -9.48, 0.04, 38.13)
FEET    shot 6 t=57.85  c2: feet 5 cm above the surface (at -11.97, 0.05, 38.63)
```

## 006-closed-street

Camera (flightcheck):

```
0   0.00   9.12     14 /   50     0.048 / 0.574    0.049    0.03  0.32    6.90 s  TURN,SLIDE      street: 42nd Street closed, the traffic got bett
1   9.12  15.10      9 /   15     0.115 / 0.279    0.024    0.19  0.17   11.53 s  PAN             office: the commissioner expects trouble; close
3  18.60  25.59     12 /   14     0.165 / 0.574    0.055    0.10  0.13   22.43 s  SLIDE,PAN       street: that morning he crawls to the barriers;
5  30.95  51.09      9 /   16     0.094 / 0.433    0.022    0.50  0.14   47.63 s  SLIDE           puzzle: Braess's two routes, the shortcut, the j
6  51.09  55.84      4 /    4     0.186 / 0.248    0.074    0.31  0.13   53.43 s  PAN             seoul: the highway torn down, the chaos never ca
```
Space (spatialcheck):

```
LIMB    shot 0 t=3.52  w3: the left arm passes through a roundedbox at -17.06, 0.99, 4.03
ACTOR   shot 0 t=3.52  w2's head is inside w3's hat by 5 cm at -17.28, 1.31, 3.27: move one of them, or send the fall or walk another way
ACTOR   shot 0 t=5.27  w4's head is inside w5's head by 8 cm at -20.02, 1.33, -0.99: move one of them, or send the fall or walk another way
INSIDE  shot 0 t=8.77  w1: the legs are inside a roundedbox at -23.30, 0.24, -3.89: walk round it, or move it
ACTOR   shot 0 t=8.77  w0's head is inside w5's head by 8 cm at -20.63, 1.34, 2.45: move one of them, or send the fall or walk another way
TIGHT   shot 1 t=10.89  chief's head fills 46% of the frame's width (camera 3.89 m away, fov 30): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 1 t=12.14  chief: the right hand stops 55 cm short of what it was sent to touch (at -1.64, 0.96, -0.46): move the actor closer
ACTOR   shot 2 t=15.37  driver's hat is inside pal's hat by 15 cm at 24.16, 1.74, 6.70: move one of them, or send the fall or walk another way
TIGHT   shot 4 t=25.86  braess's head fills 48% of the frame's width (camera 3.62 m away, fov 32): pull back or widen (25-40% is a Ricks close-up)
FEET    shot 5 t=30.97  braess: feet 9 cm into the surface (at -4.74, 0.41, 1.62)
FEET    shot 5 t=48.72  braess: arms or legs 17 cm above the surface (at -3.83, 0.17, 0.58)
REACH   shot 5 t=48.72  braess: the right hand stops 58 cm short of what it was sent to touch (at -3.55, 0.72, 0.43): move the actor closer
BLOCK   shot 6 t=51.36  something 15.75 m from the camera hides the aim point (24.20 m away) at -7.60, 9.12, 5.00
INSIDE  shot 6 t=51.61  p1: the legs are inside a cylinder at 12.60, -1.36, 3.10: walk round it, or move it
BLOCK   shot 6 t=51.86  something 15.15 m from the camera hides the aim point (22.70 m away) at -5.94, 8.53, 5.02
INSIDE  shot 6 t=52.11  p2: the legs are inside a cylinder at -6.67, -1.36, -3.30: walk round it, or move it
LIMB    shot 6 t=52.11  p2: the right leg passes through a cylinder at -6.66, -0.99, -3.22
INSIDE  shot 6 t=54.36  p3: the legs are inside a cylinder at 12.53, -1.36, -3.00: walk round it, or move it
BLOCK   shot 6 t=54.86  something 12.41 m from the camera hides the aim point (18.29 m away) at -1.77, 3.75, 4.75
SEAT    shot 7 t=56.11  eater: sits 50 cm above the seat (at -18.40, 0.50, -4.15)
```

## 007-pointing-drivers

Camera (flightcheck):

```
1   4.56  14.24      2 /    2     1.196 / 1.313    0.030    0.95  1.33   13.40 s  SLIDE,PAN       line: the veteran points at the signal and the s
3  20.08  23.72      5 /    8     2.140 / 2.185    0.022    1.57  2.20   23.50 s  SLIDE,PAN       line: the trainer makes the new driver point and
4  23.72  33.05      2 /    7     1.339 / 1.684    0.030    0.97  1.60   32.17 s  SLIDE,PAN       line at dawn: tired, he skips it; the next signa
5  33.05  44.85     10 /   12     0.178 / 0.329    0.039    0.15  0.07   42.90 s  PAN             reveal: eyes, then arm, mouth and ears, all on o
```
Space (spatialcheck):

```
REACH   shot 0 t=0.02  drv: the left hand stops 6 cm short of what it was sent to touch (at 10.95, 1.16, -1.13): move the actor closer
REACH   shot 1 t=4.58  vet: the left hand stops 6 cm short of what it was sent to touch (at -0.70, 2.78, -1.13): move the actor closer
BLOCK   shot 1 t=10.83  something 5.38 m from the camera hides the aim point (6.57 m away) at 78.39, 2.71, -0.63
BLOCK   shot 1 t=11.33  something 5.24 m from the camera hides the aim point (6.44 m away) at 84.66, 2.71, -0.63
REACH   shot 3 t=20.10  rook: the left hand stops 6 cm short of what it was sent to touch (at 399.30, 2.78, -1.13): move the actor closer
ACTOR   shot 3 t=20.10  rook's hat is inside trn's hat by 12 cm at 398.95, 3.17, -0.72: move one of them, or send the fall or walk another way
BLOCK   shot 4 t=30.24  something 4.66 m from the camera hides the aim point (5.73 m away) at 781.25, 2.67, -0.86
BLOCK   shot 4 t=31.99  something 3.63 m from the camera hides the aim point (5.00 m away) at 803.40, 2.66, -0.86
BLOCK   shot 4 t=32.24  something 3.54 m from the camera hides the aim point (4.82 m away) at 806.44, 2.59, -0.85
BLOCK   shot 4 t=32.99  something 3.04 m from the camera hides the aim point (4.42 m away) at 814.83, 2.51, -0.83
BLOCK   shot 5 t=40.32  something 5.46 m from the camera hides the aim point (7.36 m away) at -0.00, 2.55, 0.07
REACH   shot 6 t=46.62  official: the right hand stops 27 cm short of what it was sent to touch (at 0.12, 0.89, -0.85): move the actor closer
TIGHT   shot 6 t=48.87  official's head fills 46% of the frame's width (camera 3.31 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 7 t=49.25  call's hat is inside sci's head by 16 cm at 1.02, 1.48, -1.24: move one of them, or send the fall or walk another way
REACH   shot 7 t=50.25  look: the right hand stops 10 cm short of what it was sent to touch (at -0.72, 0.84, -0.77): move the actor closer
REACH   shot 7 t=51.00  sci: the right hand stops 27 cm short of what it was sent to touch (at 0.20, 1.04, -1.60): move the actor closer
FEET    shot 8 t=55.00  sm: feet 3 cm above the surface (at 13.01, 0.03, -2.81)
```

## 008-rat-tails

Space (spatialcheck):

```
REACH   shot 0 t=0.77  official: the left hand stops 37 cm short of what it was sent to touch (at -1.17, 0.93, -0.68): move the actor closer
REACH   shot 0 t=2.02  official: the right hand stops 33 cm short of what it was sent to touch (at -1.96, 1.14, -0.89): move the actor closer
TANGENT shot 1 t=5.26  in the picture man's foot is on puller's head (4.3 m apart in depth): move one of them, or the camera
FEET    shot 1 t=6.01  puller: arms or legs 3 cm above the surface (at 3.04, 0.03, -1.61)
REACH   shot 3 t=16.77  puller: the left hand stops 8 cm short of what it was sent to touch (at 35.90, 0.76, -1.25): move the actor closer
REACH   shot 3 t=16.77  puller: the right hand stops 8 cm short of what it was sent to touch (at 35.90, 0.76, -1.95): move the actor closer
LIMB    shot 4 t=17.60  w4: the left leg passes through a sphere at 0.29, -0.14, -6.71
FEET    shot 4 t=19.85  w2: nothing under the feet (at 1.50, -0.65, -3.06)
FEET    shot 4 t=20.10  w3: nothing under the feet (at -1.47, -0.66, -4.50)
FEET    shot 4 t=21.35  w4: nothing under the feet (at 0.24, -1.21, -6.18)
REACH   shot 4 t=21.35  w2: the right hand stops 26 cm short of what it was sent to touch (at 1.47, 0.35, -3.19): move the actor closer
LIMB    shot 4 t=22.60  w3: the left leg passes through a box at -1.31, 0.00, -3.82
REACH   shot 4 t=22.85  w3: the right hand stops 21 cm short of what it was sent to touch (at -1.56, 0.74, -2.76): move the actor closer
FEET    shot 4 t=24.35  w2: arms or legs 10 cm into the surface (at 1.40, -0.18, -3.35)
LIMB    shot 4 t=24.60  w2: the right leg passes through a box at 1.36, 0.00, -3.36
FEET    shot 4 t=24.85  w1: nothing under the feet (at -1.34, -0.19, 0.78)
FEET    shot 4 t=24.85  w2: feet 27 cm above the surface (at 1.06, -0.29, -2.82)
INSIDE  shot 4 t=25.10  w1: the legs are inside a box at -1.16, -0.15, 0.66: walk round it, or move it
LIMB    shot 4 t=25.10  w1: the left leg passes through a box at -1.21, 0.08, 0.59
LIMB    shot 4 t=25.10  w1: the right leg passes through a box at -1.12, 0.08, 0.73
LIMB    shot 4 t=25.10  w2: the left leg passes through a box at 1.16, 0.08, -2.76
ACTOR   shot 4 t=25.85  w2's head is inside w3's head by 11 cm at 0.58, 0.83, -1.98: move one of them, or send the fall or walk another way
REACH   shot 4 t=26.35  w3: the left hand stops 179 cm short of what it was sent to touch (at -0.23, 0.25, -1.39): move the actor closer
REACH   shot 4 t=26.35  w4: the right hand stops 391 cm short of what it was sent to touch (at 0.27, 0.28, -2.77): move the actor closer
FEET    shot 5 t=26.78  old: arms or legs 4 cm into the surface (at -0.46, -0.04, 0.29)
ACTOR   shot 5 t=31.53  h1's head is inside old's head by 8 cm at -0.14, 1.33, 0.21: move one of them, or send the fall or walk another way
REACH   shot 5 t=32.28  h1: the left hand stops 18 cm short of what it was sent to touch (at -1.16, 0.88, -0.27): move the actor closer
FEET    shot 5 t=38.53  official: feet 4 cm above the surface (at -1.56, 0.04, -1.15)
INSIDE  shot 6 t=39.51  official: the legs are inside a roundedbox at 0.13, 0.36, -2.46: walk round it, or move it
LIMB    shot 6 t=39.51  official: the left leg passes through a roundedbox at 0.14, 0.42, -2.54
REACH   shot 7 t=47.33  hunter: the left hand stops 9 cm short of what it was sent to touch (at 0.46, 0.35, 0.65): move the actor closer
FEET    shot 7 t=47.58  hunter: arms or legs 8 cm into the surface (at 0.11, -0.08, 0.42)
REACH   shot 8 t=51.07  smuggler: the right hand stops 6 cm short of what it was sent to touch (at 3.49, 0.90, 1.06): move the actor closer
REACH   shot 8 t=51.57  smuggler: the left hand stops 6 cm short of what it was sent to touch (at 4.81, 0.89, 1.75): move the actor closer
HIDDEN  shot 8 t=51.82  farmer (mid-frame) is hidden behind a torus 6.63 m from the camera, at 7.40, 1.65, 1.65
BLOCK   shot 8 t=51.82  something 6.37 m from the camera hides the aim point (8.12 m away) at 6.95, 1.10, 1.94
REACH   shot 8 t=54.82  farmer: the right hand stops 52 cm short of what it was sent to touch (at 7.92, 1.01, -3.92): move the actor closer
REACH   shot 9 t=56.72  clerk: the right hand stops 22 cm short of what it was sent to touch (at 2.99, 1.46, -2.83): move the actor closer
FEET    shot 9 t=60.47  pas: feet 8 cm into the surface (at 1.29, 0.04, -0.95)
```

## 009-glass-drop

Camera (flightcheck):

```
0   0.00   2.52     12 /   21     0.094 / 0.554    0.163    0.18  0.31    1.70 s  SLIDE           court: the hammer loses
2  11.94  15.58     15 /   33     0.057 / 0.583    0.054    0.07  0.03   13.73 s  SLIDE           society: the casket opens, nobody can explain
3  15.58  34.96     14 /   37     0.188 / 0.625    0.140    0.54  0.51   22.93 s  SLIDE,PAN       court: three blows, a pinch, powder
4  34.96  40.63      8 /   11     0.144 / 0.383    0.152    0.18  0.03   37.13 s  SLIDE           workshop: a drop of melted glass into cold water
5  40.63  56.28      2 /    8     0.099 / 0.354    0.056    0.20  0.04   51.00 s  SLIDE           reveal: the squeezed skin, and the crack that ra
6  56.28  58.90     11 /   55     0.150 / 0.715    0.142    1.10  0.03   57.00 s  TURN,SLIDE      court: stops a hammer, dies to a pinch
```
Space (spatialcheck):

```
LIMB    shot 0 t=0.02  guard: the right arm passes through a cylinder at -1.37, 0.78, -2.61
TIGHT   shot 0 t=0.02  guard's head fills 77% of the frame's width (camera 2.36 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
TANGENT shot 1 t=2.79  in the picture king's foot is on rupert's head (4.4 m apart in depth): move one of them, or the camera
LIMB    shot 1 t=3.04  rupert: the right arm passes through a cylinder at 0.60, 1.01, -1.87
LIMB    shot 1 t=4.79  rupert: the left arm passes through a cylinder at 0.68, 1.01, -4.12
REACH   shot 1 t=6.04  rupert: the left hand stops 17 cm short of what it was sent to touch (at 0.37, 1.15, -4.48): move the actor closer
REACH   shot 1 t=6.04  rupert: the right hand stops 17 cm short of what it was sent to touch (at 0.51, 1.15, -4.91): move the actor closer
TIGHT   shot 1 t=6.29  rupert's head fills 47% of the frame's width (camera 3.23 m away, fov 35): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 1 t=7.29  king: the right hand stops 55 cm short of what it was sent to touch (at 0.05, 1.28, -5.21): move the actor closer
FEET    shot 1 t=8.04  rupert: feet 4 cm above the surface (at 1.10, 0.04, -4.28)
TIGHT   shot 1 t=11.04  king's head fills 45% of the frame's width (camera 2.83 m away, fov 42): pull back or widen (25-40% is a Ricks close-up)
LIMB    shot 2 t=12.21  f3: the left leg passes through a roundedbox at 1.76, 0.54, -0.70
TIGHT   shot 2 t=12.96  f1's head fills 47% of the frame's width (camera 3.33 m away, fov 35): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 2 t=13.21  f1: the left hand stops 33 cm short of what it was sent to touch (at -0.11, 0.94, -0.81): move the actor closer
REACH   shot 2 t=13.96  f2: the right hand stops 24 cm short of what it was sent to touch (at 0.10, 1.09, -0.97): move the actor closer
LIMB    shot 2 t=14.21  f3: the right leg passes through a roundedbox at 1.73, 0.54, -0.87
REACH   shot 2 t=14.71  f3: the left hand stops 21 cm short of what it was sent to touch (at 1.62, 1.58, -0.65): move the actor closer
TIGHT   shot 3 t=16.10  guard's head fills 46% of the frame's width (camera 3.88 m away, fov 35): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 3 t=17.10  c4's head is inside c5's head by 2 cm at -0.97, 1.32, -4.34: move one of them, or send the fall or walk another way
TIGHT   shot 3 t=18.85  c2's head fills 45% of the frame's width (camera 4.09 m away, fov 30): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 3 t=18.85  c4's head fills 46% of the frame's width (camera 4.07 m away, fov 30): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 3 t=19.10  c5's head fills 46% of the frame's width (camera 4.10 m away, fov 29): pull back or widen (25-40% is a Ricks close-up)
HIDDEN  shot 3 t=20.10  c4 (mid-frame) is hidden behind a cylinder 1.57 m from the camera, at -0.85, 1.23, -1.96
TIGHT   shot 3 t=20.85  c3's head fills 63% of the frame's width (camera 2.93 m away, fov 30): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 3 t=23.60  c2's head is inside c4's head by 3 cm at -0.41, 1.33, -4.35: move one of them, or send the fall or walk another way
LIMB    shot 3 t=29.10  rupert: the right leg passes through a roundedbox at 0.28, 0.30, -2.99
TANGENT shot 3 t=34.85  in the picture king's foot is on rupert's head (3.6 m apart in depth): move one of them, or the camera
TIGHT   shot 3 t=34.85  rupert's head fills 46% of the frame's width (camera 3.10 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 4 t=36.48  maker's head fills 47% of the frame's width (camera 3.36 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 6 t=56.30  rupert's head fills 68% of the frame's width (camera 2.36 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
SEAT    shot 6 t=56.80  guard: sits 12 cm above the seat (at -1.52, 0.12, -1.68)
TIGHT   shot 6 t=57.55  guard's head fills 47% of the frame's width (camera 3.28 m away, fov 40): pull back or widen (25-40% is a Ricks close-up)
TANGENT shot 6 t=57.80  in the picture c5's foot is on guard's head (2.7 m apart in depth): move one of them, or the camera
```

## 010-monte-carlo-wheel

Camera (flightcheck):

```
6  34.91  44.88      9 /   13     0.108 / 0.470    0.051    0.15  0.01   40.07 s  SLIDE,PAN       casino next morning: lost, no scratch, he finds
```
Space (spatialcheck):

```
FLOAT   shot 0 t=0.02  a 0.70 x 0.70 x 0.08 m prop at 7.60, 4.65, -3.69: nothing under it
FLOAT   shot 1 t=3.76  a 1.29 x 2.49 x 0.88 m prop at 3.51, 1.83, -1.10: 22 cm over the surface
REACH   shot 1 t=4.01  jagger: the right hand stops 25 cm short of what it was sent to touch (at 0.73, 1.07, -1.07): move the actor closer
REACH   shot 2 t=10.76  croup1: the right hand stops 40 cm short of what it was sent to touch (at -8.72, 1.03, -0.28): move the actor closer
REACH   shot 2 t=11.51  croup2: the right hand stops 40 cm short of what it was sent to touch (at -4.92, 1.03, -0.28): move the actor closer
REACH   shot 2 t=12.01  croup6: the right hand stops 42 cm short of what it was sent to touch (at 10.44, 1.05, -0.26): move the actor closer
REACH   shot 2 t=12.76  croup3: the right hand stops 40 cm short of what it was sent to touch (at -1.12, 1.03, -0.28): move the actor closer
REACH   shot 2 t=13.01  croup4: the right hand stops 40 cm short of what it was sent to touch (at 2.68, 1.03, -0.28): move the actor closer
REACH   shot 2 t=14.51  croup5: the right hand stops 40 cm short of what it was sent to touch (at 6.48, 1.03, -0.28): move the actor closer
REACH   shot 3 t=23.18  jagger: the left hand stops 24 cm short of what it was sent to touch (at 0.05, 0.86, -0.73): move the actor closer
REACH   shot 5 t=33.12  porter0: the left hand stops 43 cm short of what it was sent to touch (at 9.56, 0.98, 2.17): move the actor closer
REACH   shot 5 t=33.12  porter0: the right hand stops 43 cm short of what it was sent to touch (at 9.69, 0.97, 1.66): move the actor closer
REACH   shot 5 t=33.12  porter1: the left hand stops 44 cm short of what it was sent to touch (at 7.71, 0.98, -2.01): move the actor closer
REACH   shot 5 t=33.12  porter1: the right hand stops 43 cm short of what it was sent to touch (at 7.71, 0.98, -1.48): move the actor closer
REACH   shot 8 t=54.84  maker: the left hand stops 14 cm short of what it was sent to touch (at 6.73, 1.00, 0.07): move the actor closer
```

## 011-desert-freezer

Camera (flightcheck):

```
1   3.17   7.32     21 /   31     0.194 / 0.808    0.172    0.30  0.31    4.37 s  SLIDE,PAN       market: central Persia, a hundred degrees, the m
2   7.32  23.28     14 /   36     0.118 / 0.626    0.052    0.13  0.00   17.07 s  SLIDE,PAN       site: the merchant laughs; the wall rises; the p
6  35.19  39.41      5 /   10     0.053 / 0.416    0.083    1.07  0.06   35.30 s  SLIDE           site: summer, he opens the door on ice; the merc
8  46.38  53.51     10 /   13     0.163 / 0.832    0.099    0.14  0.00   49.77 s  SLIDE,PAN       reveal: day, the wall shades the pond; the dome
9  53.51  58.63      4 /    7     0.060 / 0.497    0.094    0.16  0.03   55.57 s  SLIDE           kitchen: the old yakhchal out of the window; sti
```
Space (spatialcheck):

```
FEET    shot 0 t=0.52  builder: arms or legs 5 cm into the surface (at 0.30, -1.45, 0.87)
FEET    shot 0 t=1.52  builder: nothing under the feet (at 0.27, -1.67, 0.54)
FEET    shot 2 t=7.59  w4: arms or legs 6 cm into the surface (at -5.54, -0.06, 1.43)
LIMB    shot 2 t=7.59  w4: the right leg passes through a shape at -5.91, 0.00, 1.57
REACH   shot 2 t=7.59  w4: the right hand stops 15 cm short of what it was sent to touch (at -5.22, 0.19, 1.44): move the actor closer
REACH   shot 2 t=9.34  merchant: the right hand stops 10 cm short of what it was sent to touch (at -2.87, 1.07, 1.53): move the actor closer
REACH   shot 2 t=10.34  driver: the right hand stops 50 cm short of what it was sent to touch (at 5.40, 1.51, -13.16): move the actor closer
LIMB    shot 2 t=11.09  builder: the left leg passes through a sphere at -1.26, -1.22, -0.01
LIMB    shot 2 t=11.09  builder: the right leg passes through a sphere at -0.95, -1.25, -0.03
INSIDE  shot 2 t=11.34  builder: the legs are inside a sphere at -1.81, -1.16, -0.27: walk round it, or move it
FEET    shot 2 t=15.09  w2: arms or legs 10 cm into the surface (at -6.07, 0.01, 2.54)
LIMB    shot 2 t=15.09  w2: the left leg passes through a sphere at -6.14, 0.19, 2.56
LIMB    shot 2 t=15.34  w2: the right leg passes through a sphere at -6.25, 0.27, 2.57
TANGENT shot 2 t=17.09  in the picture w1's foot is on merchant's head (9.3 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=17.09  in the picture w3's foot is on merchant's head (6.5 m apart in depth): move one of them, or the camera
FEET    shot 2 t=19.09  w3: nothing under the feet (at -14.39, -0.14, -0.83)
FEET    shot 2 t=19.34  w1: nothing under the feet (at -17.00, -0.19, -1.27)
FEET    shot 2 t=19.34  w3: feet 8 cm into the surface (at -14.56, 0.01, -1.21)
LIMB    shot 2 t=19.34  w1: the left leg passes through a roundedbox at -17.09, 0.09, -1.11
LIMB    shot 2 t=19.34  w1: the right leg passes through a roundedbox at -16.91, 0.09, -1.11
LIMB    shot 2 t=19.34  w3: the left leg passes through a roundedbox at -14.31, 0.08, -1.09
LIMB    shot 2 t=19.34  w3: the right leg passes through a roundedbox at -14.49, 0.08, -1.07
FEET    shot 2 t=20.34  w1: arms or legs 10 cm into the surface (at -17.00, -0.10, -1.33)
REACH   shot 4 t=30.18  w2: the left hand stops 29 cm short of what it was sent to touch (at -12.63, 0.25, 1.14): move the actor closer
REACH   shot 4 t=30.18  w2: the right hand stops 8 cm short of what it was sent to touch (at -11.93, 0.23, 1.13): move the actor closer
INSIDE  shot 4 t=31.43  w2: the legs are inside a roundedbox at -11.21, 0.24, 2.46: walk round it, or move it
LIMB    shot 6 t=37.21  builder: the left arm passes through a roundedbox at -0.89, 0.99, 10.17
REACH   shot 6 t=37.96  builder: the left hand stops 67 cm short of what it was sent to touch (at -1.10, 0.81, 11.94): move the actor closer
ACTOR   shot 6 t=38.71  builder's hat is inside merchant's hat by 8 cm at -1.01, 1.63, 11.55: move one of them, or send the fall or walk another way
FLOAT   shot 9 t=53.78  a 0.32 x 0.16 x 0.04 m prop at -1.20, 1.05, -2.95: 9 cm over the surface
```

## 012-roman-concrete

Camera (flightcheck):

```
1   6.24  12.89     17 /   21     0.088 / 0.482    0.051    0.04  0.08    8.47 s  SLIDE           pantheon: the largest concrete dome, no steel, 1
5  29.48  44.92      3 /    7     0.044 / 0.410    0.027    0.05  0.08   41.80 s  SLIDE           lab: Masic, the question, the heat, quicklime, t
```
Space (spatialcheck):

```
REACH   shot 0 t=0.02  prof: the right hand stops 36 cm short of what it was sent to touch (at -0.59, 1.11, 1.34): move the actor closer
FEET    shot 1 t=7.51  t2: feet 4 cm above the surface (at 3.59, 0.04, 32.45)
BLOCK   shot 1 t=8.01  something 28.10 m from the camera hides the aim point (37.22 m away) at 0.34, 10.51, 11.30
BLOCK   shot 1 t=8.26  something 26.99 m from the camera hides the aim point (38.36 m away) at 0.36, 11.54, 11.24
BLOCK   shot 1 t=8.51  something 24.84 m from the camera hides the aim point (40.13 m away) at 0.37, 14.08, 11.34
BLOCK   shot 1 t=8.76  something 33.87 m from the camera hides the aim point (41.72 m away) at 0.15, 18.73, 0.12
BLOCK   shot 1 t=9.01  something 33.94 m from the camera hides the aim point (42.30 m away) at 0.14, 21.41, -1.82
BLOCK   shot 1 t=10.76  something 29.45 m from the camera hides the aim point (35.21 m away) at 0.06, 28.19, -8.27
FLOAT   shot 2 t=12.91  a 2.20 x 0.05 x 0.05 m prop at 2.20, 4.87, 0.15: nothing under it
FLOAT   shot 2 t=12.91  a 2.20 x 0.05 x 0.05 m prop at 2.20, 4.87, 0.65: 16 cm over the surface
FLOAT   shot 2 t=12.91  a 2.20 x 0.05 x 0.05 m prop at 2.20, 4.87, 1.15: 15 cm over the surface
FLOAT   shot 2 t=12.91  a 2.20 x 0.05 x 0.05 m prop at 2.20, 4.87, 1.65: nothing under it
FLOAT   shot 2 t=12.91  a 0.86 x 0.39 x 0.88 m prop at 2.20, 4.46, 0.90: nothing under it
FLOAT   shot 2 t=14.91  a 0.32 x 0.34 x 0.28 m prop at 2.46, 3.98, 1.03: 7 cm over the surface
FLOAT   shot 2 t=14.91  a 0.25 x 0.24 x 0.21 m prop at 2.02, 4.25, 1.06: 42 cm over the surface
FEET    shot 3 t=17.27  worker: arms or legs 6 cm into the surface (at -0.41, -0.07, -0.79)
REACH   shot 3 t=17.52  worker: the right hand stops 34 cm short of what it was sent to touch (at -0.97, 0.43, -0.42): move the actor closer
FEET    shot 3 t=17.77  worker: nothing under the feet (at -0.31, -0.59, -0.83)
FLOAT   shot 3 t=19.02  a 0.16 x 0.18 x 0.15 m prop at 0.03, 0.44, -0.02: 10 cm over the surface
FLOAT   shot 3 t=19.02  a 0.19 x 0.23 x 0.20 m prop at -0.12, 0.51, 0.17: 17 cm over the surface
FLOAT   shot 3 t=19.02  a 0.13 x 0.16 x 0.15 m prop at 0.10, 0.62, -0.04: 4 cm over the surface
FLOAT   shot 3 t=19.02  a 0.16 x 0.20 x 0.19 m prop at -0.41, 0.68, -0.19: 34 cm over the surface
FLOAT   shot 3 t=19.02  a 0.19 x 0.23 x 0.23 m prop at -0.06, 0.73, -0.06: 17 cm over the surface
FLOAT   shot 3 t=19.02  a 0.13 x 0.15 x 0.16 m prop at -0.26, 0.82, -0.38: 36 cm over the surface
FEET    shot 3 t=24.52  worker: feet 3 cm above the surface (at -0.19, 0.03, -0.54)
REACH   shot 4 t=26.66  sci0: the right hand stops 96 cm short of what it was sent to touch (at -41.54, 1.11, 1.34): move the actor closer
FEET    shot 5 t=29.50  masic: arms or legs 8 cm into the surface (at -1.11, -0.69, -1.73)
SUNK    shot 5 t=29.50  a flat 1.90 x 0.05 x 0.05 m prop at -3.40, 3.04, -3.37: 5 cm under the surface it lies on [Mesh]
SUNK    shot 5 t=29.50  a flat 1.90 x 0.05 x 0.05 m prop at 5.60, 3.04, -3.37: 5 cm under the surface it lies on [Mesh]
FLOAT   shot 5 t=29.50  a 2.13 x 1.70 x 2.13 m prop at 0.15, 0.07, -1.25: 7 cm over the surface
FEET    shot 5 t=33.50  masic: feet 4 cm above the surface (at -1.61, -0.51, -2.02)
FEET    shot 5 t=35.00  masic: nothing under the feet (at -1.40, -0.93, -2.15)
REACH   shot 5 t=36.00  masic: the right hand stops 39 cm short of what it was sent to touch (at -1.61, 1.09, -1.64): move the actor closer
REACH   shot 5 t=43.50  assist: the right hand stops 44 cm short of what it was sent to touch (at 3.00, 1.16, -1.63): move the actor closer
REACH   shot 5 t=44.00  assist: the left hand stops 44 cm short of what it was sent to touch (at 3.16, 1.41, -1.86): move the actor closer
FEET    shot 6 t=46.69  assist: feet 3 cm above the surface (at 4.38, 0.03, -2.14)
FLOAT   shot 7 t=50.09  a 1.00 x 1.02 x 1.17 m prop at 0.30, 9.08, 3.40: nothing under it
SUNK    shot 7 t=53.84  a flat 0.08 x 0.08 x 0.08 m prop at 0.02, 2.71, 0.95: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=53.84  a flat 0.05 x 0.05 x 0.05 m prop at 0.13, 3.02, 0.95: 5 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.34  a flat 0.07 x 0.07 x 0.06 m prop at 0.05, 2.26, 0.95: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.34  a flat 0.08 x 0.08 x 0.08 m prop at -0.08, 2.56, 0.95: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.59  a flat 0.11 x 0.08 x 0.10 m prop at 0.09, 2.04, 0.93: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.59  a flat 0.09 x 0.09 x 0.09 m prop at 0.02, 2.76, 0.95: 6 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.59  a flat 0.09 x 0.09 x 0.09 m prop at 0.15, 3.04, 0.95: 9 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.59  a flat 0.09 x 0.09 x 0.09 m prop at -0.05, 2.61, 0.95: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.59  a flat 0.07 x 0.07 x 0.06 m prop at 0.06, 2.30, 0.95: 5 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.59  a flat 0.07 x 0.07 x 0.06 m prop at -0.07, 2.53, 0.95: 5 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.59  a flat 0.08 x 0.08 x 0.08 m prop at -0.04, 2.59, 0.95: 10 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.59  a flat 0.07 x 0.07 x 0.06 m prop at 0.13, 2.96, 0.95: 5 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.84  a flat 0.09 x 0.09 x 0.09 m prop at 0.18, 3.10, 0.95: 11 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.84  a flat 0.09 x 0.09 x 0.09 m prop at 0.11, 2.95, 0.95: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.84  a flat 0.09 x 0.09 x 0.09 m prop at 0.15, 3.24, 0.95: 9 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.84  a flat 0.09 x 0.09 x 0.09 m prop at 0.14, 3.82, 0.95: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.84  a flat 0.05 x 0.05 x 0.05 m prop at -0.03, 2.79, 0.95: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.84  a flat 0.07 x 0.07 x 0.06 m prop at 0.03, 2.86, 0.95: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.84  a flat 0.08 x 0.08 x 0.08 m prop at 0.09, 2.92, 0.95: 9 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.84  a flat 0.08 x 0.08 x 0.08 m prop at 0.07, 1.95, 0.95: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.84  a flat 0.08 x 0.08 x 0.08 m prop at -0.05, 2.40, 0.95: 6 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=54.84  a flat 0.08 x 0.08 x 0.08 m prop at 0.00, 2.63, 0.95: 6 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.09  a flat 0.09 x 0.09 x 0.09 m prop at 0.10, 2.03, 0.95: 9 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.09  a flat 0.09 x 0.09 x 0.09 m prop at -0.05, 2.61, 0.95: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.09  a flat 0.09 x 0.09 x 0.09 m prop at 0.08, 2.89, 0.95: 11 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.09  a flat 0.09 x 0.09 x 0.09 m prop at 0.23, 4.04, 0.95: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.09  a flat 0.09 x 0.09 x 0.09 m prop at 0.16, 4.62, 0.95: 6 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.09  a flat 0.09 x 0.09 x 0.09 m prop at -0.02, 1.28, 0.95: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.09  a flat 0.09 x 0.09 x 0.09 m prop at -0.00, 1.58, 0.95: 9 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.09  a flat 0.09 x 0.09 x 0.09 m prop at 0.00, 2.73, 0.95: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.09  a flat 0.09 x 0.09 x 0.09 m prop at 0.05, 3.60, 0.95: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.09  a flat 0.09 x 0.09 x 0.09 m prop at 0.28, 4.17, 0.95: 6 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.09  a flat 0.09 x 0.09 x 0.09 m prop at 0.22, 4.46, 0.95: 10 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.34  a flat 0.09 x 0.09 x 0.09 m prop at -0.02, 2.39, 0.95: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.34  a flat 0.09 x 0.09 x 0.09 m prop at -0.02, 2.67, 0.95: 11 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.34  a flat 0.09 x 0.09 x 0.09 m prop at 0.11, 2.95, 0.95: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.34  a flat 0.09 x 0.09 x 0.09 m prop at 0.24, 4.39, 0.95: 6 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.34  a flat 0.09 x 0.09 x 0.09 m prop at -0.07, 2.52, 0.95: 6 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.34  a flat 0.09 x 0.09 x 0.09 m prop at 0.19, 3.95, 0.95: 6 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.34  a flat 0.09 x 0.09 x 0.09 m prop at 0.10, 4.82, 0.95: 8 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.59  a flat 0.09 x 0.09 x 0.09 m prop at 0.16, 4.62, 0.95: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.59  a flat 0.09 x 0.09 x 0.09 m prop at 0.10, 3.73, 0.95: 7 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.59  a flat 0.09 x 0.09 x 0.09 m prop at 0.17, 4.59, 0.95: 9 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.84  a flat 0.09 x 0.09 x 0.09 m prop at 0.19, 3.95, 0.95: 6 cm under the surface it lies on [Mesh]
SUNK    shot 7 t=55.84  a flat 0.09 x 0.09 x 0.09 m prop at 0.08, 3.50, 0.95: 7 cm under the surface it lies on [Mesh]
REACH   shot 8 t=56.56  worker: the left hand stops 27 cm short of what it was sent to touch (at -0.37, 1.07, -3.59): move the actor closer
FEET    shot 8 t=57.06  foreman: feet 3 cm above the surface (at 0.55, 0.03, -2.32)
```

## 013-pump-handle

Space (spatialcheck):

```
REACH   shot 0 t=0.02  woman: the right hand stops 8 cm short of what it was sent to touch (at 1.35, 1.16, -2.57): move the actor closer
ACTOR   shot 1 t=4.13  doc1's hat is inside doc2's hat by 16 cm at -0.40, 1.68, -3.13: move one of them, or send the fall or walk another way
INSIDE  shot 2 t=13.45  resident: the legs are inside a box at -1.60, 0.41, -4.90: walk round it, or move it
HIDDEN  shot 2 t=13.45  resident (mid-frame) is hidden behind a roundedbox 9.67 m from the camera, at -1.38, 1.52, -3.99
LIMB    shot 2 t=18.20  resident: the left leg passes through a roundedbox at -1.58, 0.40, -3.75
LIMB    shot 2 t=18.20  resident: the right leg passes through a roundedbox at -1.73, 0.47, -3.78
SEAT    shot 3 t=19.67  g2: sinks 15 cm into the seat (at 0.00, 0.50, -1.78)
LIMB    shot 3 t=22.67  g1: the left leg passes through a roundedbox at -0.72, 0.50, -1.75
LIMB    shot 3 t=22.67  g1: the right leg passes through a roundedbox at -0.88, 0.49, -1.74
ACTOR   shot 4 t=23.91  vestry's head is inside work's hat by 7 cm at 1.28, 1.48, -2.27: move one of them, or send the fall or walk another way
REACH   shot 4 t=24.66  work: the right hand stops 12 cm short of what it was sent to touch (at 0.81, 1.40, -2.58): move the actor closer
REACH   shot 4 t=24.91  work: the left hand stops 19 cm short of what it was sent to touch (at 0.88, 1.40, -2.58): move the actor closer
TIGHT   shot 4 t=28.91  snow's head fills 47% of the frame's width (camera 3.44 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 5 t=29.70  b0's hat is inside b1's head by 9 cm at -0.95, 1.62, -0.79: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=29.70  b1's head is inside b2's hat by 10 cm at -0.33, 1.33, -0.78: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=29.70  b2's hat is inside b3's head by 9 cm at 0.31, 1.62, -0.79: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=29.70  b3's head is inside snow's head by 8 cm at 0.97, 1.33, -0.78: move one of them, or send the fall or walk another way
REACH   shot 5 t=31.70  w2: the right hand stops 23 cm short of what it was sent to touch (at 1.99, 1.04, -2.33): move the actor closer
ACTOR   shot 5 t=31.70  w1's hat is inside snow's head by 10 cm at 1.02, 1.62, -1.70: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=31.95  b2's hat is inside w1's hat by 6 cm at 0.31, 1.62, -0.79: move one of them, or send the fall or walk another way
REACH   shot 5 t=32.20  b0: the right hand stops 6 cm short of what it was sent to touch (at -1.07, 1.32, -0.31): move the actor closer
REACH   shot 5 t=32.45  b1: the right hand stops 6 cm short of what it was sent to touch (at -0.43, 1.28, -0.33): move the actor closer
REACH   shot 5 t=32.70  b2: the right hand stops 6 cm short of what it was sent to touch (at 0.23, 1.28, -0.33): move the actor closer
REACH   shot 5 t=32.70  b3: the right hand stops 6 cm short of what it was sent to touch (at 0.88, 1.28, -0.33): move the actor closer
REACH   shot 6 t=34.69  i0: the right hand stops 9 cm short of what it was sent to touch (at 0.78, 1.08, -1.70): move the actor closer
ACTOR   shot 6 t=34.69  matron's head is inside snow's hat by 16 cm at 1.50, 1.33, -0.12: move one of them, or send the fall or walk another way
TIGHT   shot 6 t=38.94  snow's head fills 46% of the frame's width (camera 2.94 m away, fov 40): pull back or widen (25-40% is a Ricks close-up)
LIMB    shot 8 t=50.02  right: the left leg passes through a roundedbox at 1.50, 0.54, -1.45
LIMB    shot 8 t=50.02  right: the right leg passes through a roundedbox at 1.34, 0.54, -1.53
```

## 014-bridge-elephants

Camera (flightcheck):

```
2   9.56  19.82     14 /   22     0.269 / 0.883    0.133    0.16  0.07   17.23 s  SLIDE,PAN       manhattan: the stairs, a woman falls, the scream
3  19.82  26.75      7 /   17     0.121 / 0.499    0.071    0.69  0.05   24.80 s  SLIDE,PAN       office: Barnum offers Jumbo, NO, a circus stunt
4  26.75  41.60      9 /   11     0.229 / 0.688    0.135    0.18  0.51   39.03 s  SLIDE,PAN       promenade: 21 elephants, 17 camels, thousands wa
5  41.60  49.51      6 /    9     0.207 / 1.694    0.081    0.31  0.03   43.57 s  SLIDE,PAN       reveal: four main cables, 5,000+ wires each, abo
6  49.51  55.00      7 /    8     0.036 / 0.779    0.054    0.31  0.05   51.07 s  SLIDE           reveal: 1878, a supplier is caught slipping in b
```
Space (spatialcheck):

```
LIMB    shot 0 t=0.02  barnum1: the left leg passes through a box at -81.98, -0.00, 0.91
LIMB    shot 0 t=0.02  barnum1: the right leg passes through a box at -82.02, -0.00, 1.09
LIMB    shot 0 t=0.02  p5: the left leg passes through a box at -99.77, -0.00, 7.40
LIMB    shot 0 t=0.02  p5: the right leg passes through a box at -99.63, -0.00, 7.50
LIMB    shot 0 t=0.02  p7: the left leg passes through a box at -98.42, -0.00, 7.40
LIMB    shot 0 t=0.02  p7: the right leg passes through a box at -98.28, -0.00, 7.50
LIMB    shot 0 t=0.02  p9: the left leg passes through a box at -97.07, -0.00, 7.39
LIMB    shot 0 t=0.02  p9: the right leg passes through a box at -96.93, -0.00, 7.50
LIMB    shot 0 t=0.02  p11: the left leg passes through a box at -95.72, -0.00, 7.40
LIMB    shot 0 t=0.02  p11: the right leg passes through a box at -95.58, -0.00, 7.50
LIMB    shot 0 t=0.02  p12: the left leg passes through a box at -94.83, -0.00, -7.50
LIMB    shot 0 t=0.02  p12: the right leg passes through a box at -94.97, -0.00, -7.40
LIMB    shot 0 t=0.02  p13: the left leg passes through a box at -94.37, -0.00, 7.40
LIMB    shot 0 t=0.02  p13: the right leg passes through a box at -94.23, -0.00, 7.50
LIMB    shot 0 t=0.02  p14: the left leg passes through a box at -93.48, -0.00, -7.50
LIMB    shot 0 t=0.02  p14: the right leg passes through a box at -93.62, -0.00, -7.39
LIMB    shot 0 t=0.02  p16: the left leg passes through a box at -92.13, -0.00, -7.50
LIMB    shot 0 t=0.02  p16: the right leg passes through a box at -92.27, -0.00, -7.40
LIMB    shot 0 t=0.02  p17: the right leg passes through a box at -91.53, -0.00, 7.50
LIMB    shot 0 t=0.02  p18: the right leg passes through a box at -90.92, -0.00, -7.40
LIMB    shot 0 t=0.02  p21: the right leg passes through a box at -88.83, -0.00, 7.50
LIMB    shot 0 t=0.02  p22: the right leg passes through a box at -88.22, -0.00, -7.40
LIMB    shot 0 t=0.02  p23: the left leg passes through a box at -87.62, -0.00, 7.40
LIMB    shot 0 t=0.02  p23: the right leg passes through a box at -87.48, -0.00, 7.50
LIMB    shot 0 t=0.02  p24: the left leg passes through a box at -86.73, -0.00, -7.50
LIMB    shot 0 t=0.02  p24: the right leg passes through a box at -86.87, -0.00, -7.40
LIMB    shot 0 t=0.02  p25: the left leg passes through a box at -86.27, -0.00, 7.40
LIMB    shot 0 t=0.02  p25: the right leg passes through a box at -86.13, -0.00, 7.50
HIDDEN  shot 0 t=0.02  p0 (mid-frame) is hidden behind a cylinder 20.42 m from the camera, at -96.30, 1.26, -4.90
HIDDEN  shot 0 t=0.02  p2 (mid-frame) is hidden behind a cylinder 20.38 m from the camera, at -96.14, 1.26, -5.24
HIDDEN  shot 0 t=0.02  p4 (mid-frame) is hidden behind a cylinder 13.81 m from the camera, at -89.93, 1.23, -3.06
HIDDEN  shot 0 t=0.02  p6 (mid-frame) is hidden behind a cylinder 13.76 m from the camera, at -89.76, 1.24, -3.32
HIDDEN  shot 0 t=0.02  p8 (mid-frame) is hidden behind a cylinder 12.39 m from the camera, at -88.38, 1.23, -3.04
LIMB    shot 0 t=0.52  p3: the right leg passes through a box at -100.98, -0.00, 7.50
LIMB    shot 0 t=0.77  p22: the left leg passes through a box at -88.08, -0.00, -7.50
LIMB    shot 0 t=1.02  p21: the left leg passes through a box at -88.97, -0.00, 7.40
LIMB    shot 0 t=1.27  p3: the left leg passes through a box at -101.12, -0.00, 7.39
ACTOR   shot 2 t=9.58  s9's head is inside s12's hat by 6 cm at -255.05, -0.67, -1.83: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=9.58  s25's head is inside s28's hat by 4 cm at -259.07, -3.16, 0.03: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=9.58  s51's head is inside s54's hat by 5 cm at -267.87, -7.16, 1.67: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=9.58  s55's head is inside s58's hat by 4 cm at -269.47, -8.17, -1.82: move one of them, or send the fall or walk another way
TANGENT shot 2 t=9.58  in the picture s13's foot is on s32's head (6.3 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=9.58  in the picture s19's foot is on s38's head (6.7 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=9.58  in the picture s25's foot is on s41's head (5.8 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=9.58  in the picture s43's foot is on s53's head (2.9 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=9.58  in the picture s46's foot is on s56's head (2.9 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=9.58  in the picture s49's foot is on s59's head (2.9 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=9.58  in the picture s30's foot is on woman's head (4.1 m apart in depth): move one of them, or the camera
HIDDEN  shot 2 t=9.58  s0 (mid-frame) is hidden behind a cone 1.26 m from the camera, at -284.74, -8.21, 8.59
HIDDEN  shot 2 t=9.58  s1 (mid-frame) is hidden behind a cone 1.19 m from the camera, at -284.79, -8.23, 8.66
HIDDEN  shot 2 t=9.58  s3 (mid-frame) is hidden behind a cone 1.30 m from the camera, at -284.71, -8.21, 8.56
HIDDEN  shot 2 t=9.58  s4 (mid-frame) is hidden behind a cone 1.22 m from the camera, at -284.77, -8.23, 8.65
HIDDEN  shot 2 t=9.58  s6 (mid-frame) is hidden behind a cone 1.33 m from the camera, at -284.68, -8.22, 8.55
HIDDEN  shot 2 t=9.58  s7 (mid-frame) is hidden behind a cone 1.24 m from the camera, at -284.75, -8.23, 8.64
HIDDEN  shot 2 t=9.58  s9 (mid-frame) is hidden behind a cone 1.36 m from the camera, at -284.65, -8.22, 8.52
HIDDEN  shot 2 t=9.58  s10 (mid-frame) is hidden behind a cone 1.26 m from the camera, at -284.72, -8.24, 8.62
HIDDEN  shot 2 t=9.58  s12 (mid-frame) is hidden behind a cone 1.39 m from the camera, at -284.63, -8.23, 8.51
HIDDEN  shot 2 t=9.58  s13 (mid-frame) is hidden behind a cone 1.30 m from the camera, at -284.69, -8.24, 8.60
HIDDEN  shot 2 t=9.58  s15 (mid-frame) is hidden behind a cone 1.39 m from the camera, at -284.63, -8.24, 8.49
HIDDEN  shot 2 t=9.58  s16 (mid-frame) is hidden behind a cone 1.33 m from the camera, at -284.67, -8.25, 8.58
HIDDEN  shot 2 t=9.58  s18 (mid-frame) is hidden behind a cone 1.40 m from the camera, at -284.62, -8.25, 8.48
HIDDEN  shot 2 t=9.58  s19 (mid-frame) is hidden behind a cone 1.37 m from the camera, at -284.63, -8.25, 8.55
HIDDEN  shot 2 t=9.58  s20 (mid-frame) is hidden behind a cone 1.28 m from the camera, at -284.70, -8.27, 8.65
HIDDEN  shot 2 t=9.58  s21 (mid-frame) is hidden behind a cone 1.41 m from the camera, at -284.61, -8.27, 8.46
HIDDEN  shot 2 t=9.58  s22 (mid-frame) is hidden behind a cone 1.40 m from the camera, at -284.60, -8.26, 8.54
HIDDEN  shot 2 t=9.58  s23 (mid-frame) is hidden behind a cone 1.31 m from the camera, at -284.66, -8.28, 8.63
HIDDEN  shot 2 t=9.58  s24 (mid-frame) is hidden behind a cone 1.42 m from the camera, at -284.60, -8.28, 8.44
HIDDEN  shot 2 t=9.58  s25 (mid-frame) is hidden behind a cone 1.45 m from the camera, at -284.56, -8.27, 8.51
HIDDEN  shot 2 t=9.58  s26 (mid-frame) is hidden behind a cone 1.35 m from the camera, at -284.63, -8.28, 8.61
HIDDEN  shot 2 t=9.58  s27 (mid-frame) is hidden behind a cone 1.44 m from the camera, at -284.59, -8.29, 8.43
HIDDEN  shot 2 t=9.58  s28 (mid-frame) is hidden behind a cone 1.46 m from the camera, at -284.55, -8.29, 8.49
HIDDEN  shot 2 t=9.58  s29 (mid-frame) is hidden behind a cone 1.38 m from the camera, at -284.59, -8.29, 8.59
HIDDEN  shot 2 t=9.58  s30 (mid-frame) is hidden behind a cone 1.41 m from the camera, at -284.64, -8.28, 8.40
HIDDEN  shot 2 t=9.58  s31 (mid-frame) is hidden behind a cone 1.43 m from the camera, at -284.59, -8.27, 8.47
HIDDEN  shot 2 t=9.58  s32 (mid-frame) is hidden behind a cone 1.39 m from the camera, at -284.60, -8.27, 8.56
HIDDEN  shot 2 t=9.58  s33 (mid-frame) is hidden behind a cone 1.42 m from the camera, at -284.64, -8.30, 8.37
HIDDEN  shot 2 t=9.58  s34 (mid-frame) is hidden behind a cone 1.44 m from the camera, at -284.59, -8.29, 8.45
HIDDEN  shot 2 t=9.58  s35 (mid-frame) is hidden behind a cone 1.45 m from the camera, at -284.54, -8.28, 8.52
HIDDEN  shot 2 t=9.58  s36 (mid-frame) is hidden behind a plane 16.51 m from the camera, at -271.20, -5.96, 1.90
HIDDEN  shot 2 t=9.58  s37 (mid-frame) is hidden behind a cylinder 15.99 m from the camera, at -271.26, -5.97, 3.08
HIDDEN  shot 2 t=9.58  s38 (mid-frame) is hidden behind a cone 1.48 m from the camera, at -284.52, -8.30, 8.50
HIDDEN  shot 2 t=9.58  s39 (mid-frame) is hidden behind a plane 16.60 m from the camera, at -271.20, -6.20, 1.61
HIDDEN  shot 2 t=9.58  s51 (mid-frame) is hidden behind a cylinder 15.81 m from the camera, at -271.28, -7.42, 3.05
TANGENT shot 2 t=9.83  in the picture s15's foot is on s31's head (5.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=9.83  in the picture s16's foot is on s32's head (5.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=9.83  in the picture s19's foot is on s35's head (5.9 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=9.83  in the picture s21's foot is on s37's head (6.0 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=9.83  in the picture s22's foot is on s38's head (5.9 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=9.83  in the picture s24's foot is on screamer's head (6.0 m apart in depth): move one of them, or the camera
HIDDEN  shot 2 t=9.83  s41 (mid-frame) is hidden behind a plane 14.37 m from the camera, at -271.20, -6.00, 3.89
HIDDEN  shot 2 t=9.83  woman (mid-frame) is hidden behind a plane 14.80 m from the camera, at -271.20, -6.28, 2.59
TANGENT shot 2 t=10.08  in the picture s18's foot is on s34's head (5.8 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=10.08  in the picture s24's foot is on s37's head (5.1 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=10.08  in the picture s25's foot is on s38's head (4.9 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=10.08  in the picture s28's foot is on s41's head (5.1 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=10.08  in the picture s27's foot is on screamer's head (5.1 m apart in depth): move one of them, or the camera
BLOCK   shot 2 t=10.08  something 13.17 m from the camera hides the aim point (23.15 m away) at -271.20, -5.89, 3.41
TANGENT shot 2 t=10.33  in the picture fb's foot is on s17's head (12.0 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=10.33  in the picture s18's foot is on s31's head (4.6 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=10.33  in the picture s21's foot is on s34's head (5.1 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=10.33  in the picture s22's foot is on s35's head (5.0 m apart in depth): move one of them, or the camera
HIDDEN  shot 2 t=10.33  s45 (mid-frame) is hidden behind a plane 11.85 m from the camera, at -271.20, -6.11, 3.40
TANGENT shot 2 t=10.83  in the picture fb's foot is on s14's head (11.2 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=10.83  in the picture s27's foot is on s37's head (4.3 m apart in depth): move one of them, or the camera
HIDDEN  shot 2 t=10.83  s48 (mid-frame) is hidden behind a plane 9.42 m from the camera, at -271.20, -5.99, 3.26
TANGENT shot 2 t=11.08  in the picture s5's foot is on s14's head (2.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=11.08  in the picture s24's foot is on s34's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=11.33  in the picture s35's foot is on s41's head (1.7 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=12.58  in the picture s45's foot is on s48's head (1.2 m apart in depth): move one of them, or the camera
FEET    shot 2 t=12.83  woman: arms or legs 26 cm above the surface (at -265.80, -6.99, 0.06)
ACTOR   shot 2 t=13.83  s37's head is inside screamer's hat by 17 cm at -263.78, -4.67, 0.08: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=14.08  s35's head is inside s38's hat by 7 cm at -262.98, -4.16, 1.57: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=14.08  s45's head is inside s48's hat by 11 cm at -266.24, -6.16, 1.63: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=14.08  s46's head is inside s49's hat by 6 cm at -267.01, -6.67, -1.84: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=14.08  s49's head is inside s52's hat by 3 cm at -267.80, -7.17, -1.85: move one of them, or send the fall or walk another way
FEET    shot 2 t=14.33  s4: feet 4 cm above the surface (at -253.42, -0.96, 0.07)
FEET    shot 2 t=14.33  s5: feet 3 cm above the surface (at -253.34, -0.97, 1.62)
FEET    shot 2 t=14.33  s6: feet 4 cm above the surface (at -254.10, -1.46, -1.76)
FEET    shot 2 t=14.33  s7: feet 3 cm above the surface (at -254.17, -1.47, 0.16)
FEET    shot 2 t=14.33  s16: feet 3 cm above the surface (at -256.61, -2.97, 0.07)
FEET    shot 2 t=14.33  s18: feet 3 cm above the surface (at -257.43, -3.47, -1.63)
FEET    shot 2 t=14.33  s20: feet 3 cm above the surface (at -257.35, -3.47, 1.64)
FEET    shot 2 t=14.33  s24: feet 4 cm above the surface (at -259.01, -4.46, -1.64)
FEET    shot 2 t=14.33  s27: feet 3 cm above the surface (at -259.81, -4.97, -1.57)
FEET    shot 2 t=14.33  s35: feet 3 cm above the surface (at -262.91, -5.47, 1.57)
FEET    shot 2 t=14.33  s36: feet 4 cm above the surface (at -263.73, -5.96, -1.63)
FEET    shot 2 t=14.33  s39: feet 3 cm above the surface (at -264.56, -6.47, -1.67)
FEET    shot 2 t=14.33  s49: feet 3 cm above the surface (at -267.67, -8.47, -1.91)
FEET    shot 2 t=14.33  s51: feet 3 cm above the surface (at -267.80, -8.47, 1.69)
FEET    shot 2 t=14.33  s57: feet 4 cm above the surface (at -269.35, -9.46, 1.83)
ACTOR   shot 2 t=14.33  s15's head is inside s18's hat by 3 cm at -256.66, -1.67, -1.67: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=14.33  s21's head is inside s24's hat by 3 cm at -258.20, -2.66, -1.80: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=14.33  s24's head is inside s27's hat by 2 cm at -258.99, -3.14, -1.66: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=14.33  s36's head is inside s39's hat by 6 cm at -263.74, -4.64, -1.63: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=14.33  s50's head is inside s53's hat by 4 cm at -267.86, -7.16, -0.12: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=14.33  s54's head is inside s57's hat by 4 cm at -268.59, -7.67, 1.62: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=14.33  s56's head is inside s59's hat by 11 cm at -269.41, -8.17, -0.07: move one of them, or send the fall or walk another way
FEET    shot 2 t=14.58  s1: feet 3 cm above the surface (at -252.58, -0.47, 0.15)
FEET    shot 2 t=14.58  s2: feet 4 cm above the surface (at -252.65, -0.46, 1.77)
FEET    shot 2 t=14.58  s9: feet 4 cm above the surface (at -255.02, -1.96, -1.80)
FEET    shot 2 t=14.58  s19: feet 4 cm above the surface (at -257.36, -3.46, -0.08)
FEET    shot 2 t=14.58  s21: feet 4 cm above the surface (at -258.12, -3.96, -1.80)
FEET    shot 2 t=14.58  s28: feet 3 cm above the surface (at -259.74, -4.97, -0.11)
FEET    shot 2 t=14.58  s29: feet 4 cm above the surface (at -259.79, -4.96, 1.70)
FEET    shot 2 t=14.58  s33: feet 4 cm above the surface (at -262.98, -5.46, -1.58)
FEET    shot 2 t=14.58  s43: feet 4 cm above the surface (at -266.15, -7.46, -1.75)
FEET    shot 2 t=14.58  s48: feet 4 cm above the surface (at -266.96, -7.96, 1.87)
FEET    shot 2 t=14.58  s54: feet 3 cm above the surface (at -268.46, -8.97, 1.68)
ACTOR   shot 2 t=14.58  s26's head is inside s29's hat by 10 cm at -259.06, -3.16, 1.63: move one of them, or send the fall or walk another way
TANGENT shot 2 t=14.83  in the picture s21's foot is on s31's head (4.0 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=15.08  in the picture s28's foot is on s38's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=15.33  in the picture s25's foot is on s35's head (4.2 m apart in depth): move one of them, or the camera
FEET    shot 2 t=15.58  s48: feet 4 cm into the surface (at -267.17, -8.04, 1.82)
FEET    shot 2 t=15.58  s50: feet 4 cm into the surface (at -267.95, -8.54, -0.10)
LIMB    shot 2 t=15.58  s20: the left leg passes through a roundedbox at -257.43, -3.50, 1.70
LIMB    shot 2 t=15.58  s48: the left leg passes through a roundedbox at -267.07, -8.00, 1.87
LIMB    shot 2 t=15.58  s50: the left leg passes through a roundedbox at -267.86, -8.50, -0.04
ACTOR   shot 2 t=15.58  s14's head is inside s17's hat by 5 cm at -255.95, -1.19, 1.71: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=15.58  s20's head is inside s23's hat by 7 cm at -257.51, -2.20, 1.64: move one of them, or send the fall or walk another way
TANGENT shot 2 t=15.58  in the picture s22's foot is on s32's head (4.0 m apart in depth): move one of them, or the camera
FEET    shot 2 t=15.83  s0: feet 9 cm into the surface (at -252.82, -0.60, -1.57)
FEET    shot 2 t=15.83  s2: arms or legs 3 cm into the surface (at -252.62, -0.53, 1.81)
FEET    shot 2 t=15.83  s3: feet 18 cm above the surface (at -253.64, -1.07, -1.81)
FEET    shot 2 t=15.83  s8: feet 7 cm into the surface (at -254.40, -1.57, 1.74)
FEET    shot 2 t=15.83  s11: arms or legs 8 cm into the surface (at -255.15, -2.08, 1.68)
FEET    shot 2 t=15.83  s12: feet 11 cm into the surface (at -256.01, -2.68, -1.68)
FEET    shot 2 t=15.83  s14: feet 8 cm into the surface (at -256.01, -2.65, 1.68)
FEET    shot 2 t=15.83  s15: feet 11 cm above the surface (at -257.00, -3.14, -1.63)
FEET    shot 2 t=15.83  s17: arms or legs 6 cm into the surface (at -256.58, -3.06, 1.63)
FEET    shot 2 t=15.83  s21: feet 4 cm into the surface (at -258.32, -4.04, -1.80)
FEET    shot 2 t=15.83  s23: feet 6 cm into the surface (at -258.36, -4.06, 1.62)
FEET    shot 2 t=15.83  s26: feet 15 cm above the surface (at -259.23, -4.60, 1.66)
FEET    shot 2 t=15.83  s30: arms or legs 5 cm into the surface (at -261.97, -5.05, -1.61)
FEET    shot 2 t=15.83  s35: feet 11 cm into the surface (at -263.19, -5.61, 1.57)
FEET    shot 2 t=15.83  s36: feet 8 cm into the surface (at -264.00, -6.08, -1.64)
FEET    shot 2 t=15.83  s41: feet 14 cm above the surface (at -264.83, -6.61, 1.70)
FEET    shot 2 t=15.83  s43: arms or legs 3 cm into the surface (at -266.17, -7.53, -1.65)
FEET    shot 2 t=15.83  s45: feet 17 cm above the surface (at -266.45, -7.58, 1.67)
FEET    shot 2 t=15.83  s46: feet 3 cm into the surface (at -267.10, -8.03, -1.84)
FEET    shot 2 t=15.83  s49: feet 7 cm into the surface (at -267.97, -8.57, -1.86)
FEET    shot 2 t=15.83  s51: feet 3 cm into the surface (at -268.00, -8.53, 1.66)
FEET    shot 2 t=15.83  s52: feet 5 cm into the surface (at -268.78, -9.05, -1.53)
FEET    shot 2 t=15.83  s53: feet 7 cm into the surface (at -268.79, -9.07, 0.07)
FEET    shot 2 t=15.83  s55: feet 16 cm above the surface (at -269.64, -9.59, -1.84)
FEET    shot 2 t=15.83  s56: arms or legs 8 cm into the surface (at -269.50, -9.58, -0.09)
FEET    shot 2 t=15.83  s57: feet 4 cm into the surface (at -269.59, -9.54, 1.77)
FEET    shot 2 t=15.83  screamer: feet 13 cm above the surface (at -264.85, -6.62, 0.33)
LIMB    shot 2 t=15.83  s12: the left leg passes through a roundedbox at -256.02, -2.51, -1.60
LIMB    shot 2 t=15.83  s14: the left leg passes through a roundedbox at -256.01, -2.51, 1.76
LIMB    shot 2 t=15.83  s15: the left leg passes through a roundedbox at -256.77, -3.00, -1.58
LIMB    shot 2 t=15.83  s17: the left leg passes through a roundedbox at -256.66, -3.00, 1.69
LIMB    shot 2 t=15.83  s18: the left leg passes through a roundedbox at -257.57, -3.50, -1.57
LIMB    shot 2 t=15.83  s21: the left leg passes through a roundedbox at -258.21, -4.00, -1.73
LIMB    shot 2 t=15.83  s23: the left leg passes through a roundedbox at -258.20, -4.00, 1.65
LIMB    shot 2 t=15.83  s24: the left leg passes through a roundedbox at -259.21, -4.50, -1.58
LIMB    shot 2 t=15.83  s26: the left leg passes through a roundedbox at -259.08, -4.50, 1.70
LIMB    shot 2 t=15.83  s30: the left leg passes through a roundedbox at -261.82, -5.00, -1.54
LIMB    shot 2 t=15.83  s30: the right leg passes through a roundedbox at -262.21, -5.00, -1.68
LIMB    shot 2 t=15.83  s32: the left leg passes through a roundedbox at -261.84, -5.00, 1.74
LIMB    shot 2 t=15.83  s33: the left leg passes through a roundedbox at -263.08, -5.50, -1.53
LIMB    shot 2 t=15.83  s35: the left leg passes through a roundedbox at -263.08, -5.50, 1.64
LIMB    shot 2 t=15.83  s36: the left leg passes through a roundedbox at -263.84, -6.00, -1.57
LIMB    shot 2 t=15.83  s39: the left leg passes through a roundedbox at -264.80, -6.50, -1.58
LIMB    shot 2 t=15.83  s41: the left leg passes through a roundedbox at -264.66, -6.50, 1.76
LIMB    shot 2 t=15.83  s43: the left leg passes through a roundedbox at -266.27, -7.50, -1.60
LIMB    shot 2 t=15.83  s45: the left leg passes through a roundedbox at -266.25, -7.50, 1.71
LIMB    shot 2 t=15.83  s51: the left leg passes through a roundedbox at -267.88, -8.50, 1.74
LIMB    shot 2 t=15.83  s52: the left leg passes through a roundedbox at -268.59, -9.00, -1.49
LIMB    shot 2 t=15.83  s53: the left leg passes through a roundedbox at -268.66, -9.00, 0.11
LIMB    shot 2 t=15.83  s54: the left leg passes through a roundedbox at -268.58, -9.00, 1.68
LIMB    shot 2 t=15.83  s55: the left leg passes through a roundedbox at -269.50, -9.50, -1.76
LIMB    shot 2 t=15.83  s56: the left leg passes through a roundedbox at -269.46, -9.50, -0.00
LIMB    shot 2 t=15.83  s57: the left leg passes through a roundedbox at -269.48, -9.50, 1.83
LIMB    shot 2 t=15.83  screamer: the left leg passes through a roundedbox at -264.62, -6.50, 0.25
ACTOR   shot 2 t=15.83  s1's head is inside s4's hat by 14 cm at -252.65, 0.83, 0.15: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=15.83  s7's hat is inside s4's right arm by 3 cm at -254.26, 0.08, 0.14: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=15.83  s37's hat is inside s34's right arm by 3 cm at -263.77, -4.42, 0.08: move one of them, or send the fall or walk another way
TANGENT shot 2 t=15.83  in the picture s28's foot is on s35's head (3.7 m apart in depth): move one of them, or the camera
FEET    shot 2 t=16.08  s8: feet 3 cm above the surface (at -254.44, -1.72, 1.71)
FEET    shot 2 t=16.08  s9: nothing under the feet (at -255.42, -2.38, -1.84)
FEET    shot 2 t=16.08  s15: arms or legs 5 cm into the surface (at -257.07, -3.30, -1.61)
FEET    shot 2 t=16.08  s20: arms or legs 10 cm into the surface (at -257.88, -3.85, 1.56)
FEET    shot 2 t=16.08  s23: feet 4 cm above the surface (at -258.41, -4.21, 1.59)
FEET    shot 2 t=16.08  s24: arms or legs 11 cm into the surface (at -259.39, -4.86, -1.66)
FEET    shot 2 t=16.08  s26: feet 5 cm into the surface (at -259.50, -4.80, 1.69)
FEET    shot 2 t=16.08  s30: nothing under the feet (at -262.18, -5.13, -1.61)
FEET    shot 2 t=16.08  s32: feet 11 cm into the surface (at -262.06, -5.11, 1.66)
FEET    shot 2 t=16.08  s38: feet 11 cm into the surface (at -264.02, -6.12, 1.61)
FEET    shot 2 t=16.08  s39: feet 8 cm into the surface (at -265.16, -6.83, -1.63)
FEET    shot 2 t=16.08  s41: feet 5 cm into the surface (at -264.98, -6.80, 1.71)
FEET    shot 2 t=16.08  s50: arms or legs 108 cm above the surface (at -268.33, -8.91, -0.06)
FEET    shot 2 t=16.08  s52: feet 8 cm above the surface (at -268.85, -9.17, -1.56)
FEET    shot 2 t=16.08  s54: feet 7 cm into the surface (at -268.81, -9.14, 1.61)
FEET    shot 2 t=16.08  s56: feet 4 cm above the surface (at -269.75, -9.71, -0.09)
LIMB    shot 2 t=16.08  s5: the left leg passes through a roundedbox at -253.62, -1.01, 1.71
LIMB    shot 2 t=16.08  s6: the left leg passes through a roundedbox at -254.41, -1.51, -1.69
LIMB    shot 2 t=16.08  s9: the right leg passes through a roundedbox at -255.55, -2.25, -1.90
LIMB    shot 2 t=16.08  s12: the right leg passes through a roundedbox at -256.27, -2.75, -1.77
LIMB    shot 2 t=16.08  s14: the right leg passes through a roundedbox at -256.32, -2.75, 1.58
LIMB    shot 2 t=16.08  s15: the right leg passes through a roundedbox at -257.11, -3.25, -1.68
LIMB    shot 2 t=16.08  s18: the right leg passes through a roundedbox at -257.91, -3.75, -1.73
LIMB    shot 2 t=16.08  s20: the right leg passes through a roundedbox at -257.89, -3.75, 1.51
LIMB    shot 2 t=16.08  s24: the right leg passes through a roundedbox at -259.55, -4.75, -1.70
LIMB    shot 2 t=16.08  s32: the right leg passes through a roundedbox at -262.29, -5.00, 1.62
LIMB    shot 2 t=16.08  s38: the left leg passes through a roundedbox at -263.91, -6.00, 1.68
LIMB    shot 2 t=16.08  s39: the right leg passes through a roundedbox at -265.09, -6.75, -1.69
LIMB    shot 2 t=16.08  s41: the right leg passes through a roundedbox at -265.07, -6.75, 1.64
LIMB    shot 2 t=16.08  s50: the right leg passes through a roundedbox at -268.38, -8.75, -0.14
LIMB    shot 2 t=16.08  s55: the right leg passes through a roundedbox at -269.87, -9.75, -1.97
ACTOR   shot 2 t=16.08  s3's hat is inside s0's left arm by 3 cm at -253.66, 0.28, -1.84: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=16.08  s8's hat is inside s5's left arm by 3 cm at -254.41, -0.22, 1.71: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=16.08  s13's hat is inside s10's left arm by 3 cm at -255.61, -1.00, 0.04: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=16.08  s14's hat is inside s11's left arm by 2 cm at -256.20, -1.30, 1.65: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=16.08  s16's body is inside s19's hat by 4 cm at -256.62, -2.43, 0.06: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=16.08  s22's hat is inside s19's left arm by 2 cm at -258.18, -2.42, 0.08: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=16.08  s48's hat is inside s51's head by 2 cm at -267.56, -6.96, 1.81: move one of them, or send the fall or walk another way
TANGENT shot 2 t=16.08  in the picture s37's foot is on screamer's head (1.5 m apart in depth): move one of them, or the camera
FEET    shot 2 t=16.33  s0: arms or legs 3 cm above the surface (at -253.28, -0.97, -1.51)
FEET    shot 2 t=16.33  s3: arms or legs 12 cm into the surface (at -253.94, -1.37, -1.78)
FEET    shot 2 t=16.33  s11: arms or legs 11 cm above the surface (at -255.69, -2.39, 1.67)
FEET    shot 2 t=16.33  s12: nothing under the feet (at -256.38, -2.98, -1.75)
FEET    shot 2 t=16.33  s14: feet 6 cm above the surface (at -256.48, -2.94, 1.65)
FEET    shot 2 t=16.33  s17: nothing under the feet (at -257.07, -3.45, 1.64)
FEET    shot 2 t=16.33  s30: feet 5 cm above the surface (at -262.49, -5.20, -1.61)
FEET    shot 2 t=16.33  s32: arms or legs 5 cm above the surface (at -262.41, -5.20, 1.69)
FEET    shot 2 t=16.33  s38: arms or legs 3 cm above the surface (at -264.17, -6.22, 1.63)
FEET    shot 2 t=16.33  s46: arms or legs 156 cm above the surface (at -267.47, -8.43, -1.97)
FEET    shot 2 t=16.33  s53: arms or legs 5 cm above the surface (at -269.20, -9.45, 0.10)
LIMB    shot 2 t=16.33  s0: the right leg passes through a box at -253.22, -0.95, -1.60
LIMB    shot 2 t=16.33  s3: the right leg passes through a roundedbox at -254.00, -1.25, -1.84
LIMB    shot 2 t=16.33  s6: the right leg passes through a roundedbox at -254.60, -1.75, -1.83
LIMB    shot 2 t=16.33  s8: the right leg passes through a roundedbox at -254.70, -1.75, 1.61
LIMB    shot 2 t=16.33  s11: the right leg passes through a box at -255.61, -2.32, 1.60
LIMB    shot 2 t=16.33  s17: the right leg passes through a roundedbox at -257.20, -3.25, 1.59
LIMB    shot 2 t=16.33  s21: the right leg passes through a roundedbox at -258.68, -4.25, -1.92
LIMB    shot 2 t=16.33  s23: the right leg passes through a roundedbox at -258.71, -4.25, 1.59
LIMB    shot 2 t=16.33  s36: the right leg passes through a box at -264.41, -6.32, -1.73
LIMB    shot 2 t=16.33  s43: the right leg passes through a roundedbox at -266.78, -7.75, -1.74
LIMB    shot 2 t=16.33  s46: the right leg passes through a roundedbox at -267.51, -8.25, -2.04
LIMB    shot 2 t=16.33  s53: the right leg passes through a box at -269.22, -9.41, 0.04
LIMB    shot 2 t=16.33  s56: the right leg passes through a roundedbox at -269.92, -9.75, -0.16
LIMB    shot 2 t=16.33  s57: the right leg passes through a roundedbox at -269.94, -9.75, 1.66
LIMB    shot 2 t=16.33  screamer: the right leg passes through a roundedbox at -265.09, -6.75, 0.44
ACTOR   shot 2 t=16.33  s33's hat is inside s30's left arm by 3 cm at -263.38, -4.25, -1.53: move one of them, or send the fall or walk another way
TANGENT shot 2 t=16.33  in the picture s20's foot is on s26's head (1.6 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.33  in the picture s25's foot is on s32's head (3.8 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.33  in the picture screamer's foot is on s45's head (1.7 m apart in depth): move one of them, or the camera
LIMB    shot 2 t=16.58  s46: the left leg passes through a box at -267.62, -8.46, -1.89
ACTOR   shot 2 t=16.58  s6's head is inside s9's hat by 3 cm at -254.82, -0.61, -1.74: move one of them, or send the fall or walk another way
ACTOR   shot 2 t=16.58  s57's hat is inside s60's head by 14 cm at -270.09, -8.47, 1.75: move one of them, or send the fall or walk another way
TANGENT shot 2 t=16.58  in the picture s27's foot is on s34's head (2.8 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.58  in the picture s38's foot is on s41's head (0.9 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.83  in the picture fb's foot is on s5's head (9.0 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=17.08  in the picture s28's foot is on s32's head (3.5 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=17.33  in the picture fb's foot is on s2's head (8.6 m apart in depth): move one of them, or the camera
FEET    shot 2 t=19.08  fb: feet 3 cm above the surface (at -244.96, 0.03, -0.55)
LIMB    shot 3 t=19.84  barnum: the right leg passes through a icosahedron at 1.22, 0.08, -0.54
TIGHT   shot 3 t=19.84  barnum's head fills 48% of the frame's width (camera 3.12 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
LIMB    shot 4 t=27.02  barnum5: the left leg passes through a box at -74.54, -0.00, -2.67
LIMB    shot 4 t=27.02  barnum5: the right leg passes through a box at -74.66, -0.00, -2.53
LIMB    shot 4 t=27.02  p26: the left leg passes through a box at -81.93, -0.00, -3.00
LIMB    shot 4 t=27.02  p26: the right leg passes through a box at -82.07, -0.00, -2.90
LIMB    shot 4 t=27.02  p27: the left leg passes through a box at -81.42, -0.00, 2.90
LIMB    shot 4 t=27.02  p27: the right leg passes through a box at -81.28, -0.00, 3.00
LIMB    shot 4 t=27.02  p28: the left leg passes through a box at -80.63, -0.00, -3.00
LIMB    shot 4 t=27.02  p28: the right leg passes through a box at -80.77, -0.00, -2.90
LIMB    shot 4 t=27.02  p29: the left leg passes through a box at -80.12, -0.00, 2.90
LIMB    shot 4 t=27.02  p29: the right leg passes through a box at -79.98, -0.00, 3.00
LIMB    shot 4 t=27.02  p30: the left leg passes through a box at -79.33, -0.00, -3.00
LIMB    shot 4 t=27.02  p30: the right leg passes through a box at -79.47, -0.00, -2.90
LIMB    shot 4 t=27.02  p31: the left leg passes through a box at -78.82, -0.00, 2.90
LIMB    shot 4 t=27.02  p31: the right leg passes through a box at -78.68, -0.00, 3.00
LIMB    shot 4 t=27.02  p32: the left leg passes through a box at -78.03, -0.00, -3.00
LIMB    shot 4 t=27.02  p32: the right leg passes through a box at -78.17, -0.00, -2.90
LIMB    shot 4 t=27.02  p33: the left leg passes through a box at -77.52, -0.00, 2.90
LIMB    shot 4 t=27.02  p33: the right leg passes through a box at -77.38, -0.00, 3.00
LIMB    shot 4 t=27.02  p34: the left leg passes through a box at -76.73, -0.00, -3.00
LIMB    shot 4 t=27.02  p34: the right leg passes through a box at -76.87, -0.00, -2.90
LIMB    shot 4 t=27.02  p35: the left leg passes through a box at -76.22, -0.00, 2.90
LIMB    shot 4 t=27.02  p35: the right leg passes through a box at -76.08, -0.00, 3.00
LIMB    shot 4 t=27.02  p36: the left leg passes through a box at -74.92, -0.00, 2.90
LIMB    shot 4 t=27.02  p36: the right leg passes through a box at -74.78, -0.00, 3.00
LIMB    shot 4 t=27.02  p37: the left leg passes through a box at -73.62, -0.00, 2.90
LIMB    shot 4 t=27.02  p37: the right leg passes through a box at -73.48, -0.00, 3.00
LIMB    shot 4 t=27.02  p38: the left leg passes through a box at -72.83, -0.00, -3.00
LIMB    shot 4 t=27.02  p38: the right leg passes through a box at -72.97, -0.00, -2.90
LIMB    shot 4 t=27.02  p39: the left leg passes through a box at -72.32, -0.00, 2.90
LIMB    shot 4 t=27.02  p39: the right leg passes through a box at -72.18, -0.00, 3.00
LIMB    shot 4 t=27.02  p40: the left leg passes through a box at -71.53, -0.00, -3.00
LIMB    shot 4 t=27.02  p40: the right leg passes through a box at -71.67, -0.00, -2.90
LIMB    shot 4 t=27.02  p41: the left leg passes through a box at -71.02, -0.00, 2.90
LIMB    shot 4 t=27.02  p41: the right leg passes through a box at -70.88, -0.00, 3.00
LIMB    shot 4 t=27.02  p42: the left leg passes through a box at -70.23, -0.00, -3.00
LIMB    shot 4 t=27.02  p42: the right leg passes through a box at -70.37, -0.00, -2.90
LIMB    shot 4 t=27.02  p43: the left leg passes through a box at -68.93, -0.00, -3.00
LIMB    shot 4 t=27.02  p43: the right leg passes through a box at -69.07, -0.00, -2.90
LIMB    shot 4 t=27.02  p44: the left leg passes through a box at -67.63, -0.00, -3.00
LIMB    shot 4 t=27.02  p44: the right leg passes through a box at -67.77, -0.00, -2.90
LIMB    shot 4 t=27.02  p45: the left leg passes through a box at -65.03, -0.00, -3.00
LIMB    shot 4 t=27.02  p45: the right leg passes through a box at -65.17, -0.00, -2.90
LIMB    shot 4 t=27.02  p46: the left leg passes through a box at -64.52, -0.00, 2.90
LIMB    shot 4 t=27.02  p46: the right leg passes through a box at -64.38, -0.00, 3.00
LIMB    shot 4 t=27.02  p47: the left leg passes through a box at -63.73, -0.00, -3.00
LIMB    shot 4 t=27.02  p47: the right leg passes through a box at -63.87, -0.00, -2.90
LIMB    shot 4 t=27.02  p48: the left leg passes through a box at -63.22, -0.00, 2.90
LIMB    shot 4 t=27.02  p48: the right leg passes through a box at -63.08, -0.00, 3.00
LIMB    shot 4 t=27.02  p49: the left leg passes through a box at -62.43, -0.00, -3.00
LIMB    shot 4 t=27.02  p49: the right leg passes through a box at -62.57, -0.00, -2.90
LIMB    shot 4 t=27.02  p50: the left leg passes through a box at -61.92, -0.00, 2.90
LIMB    shot 4 t=27.02  p50: the right leg passes through a box at -61.78, -0.00, 3.00
LIMB    shot 4 t=27.02  p51: the left leg passes through a box at -61.13, -0.00, -3.00
LIMB    shot 4 t=27.02  p51: the right leg passes through a box at -61.27, -0.00, -2.90
LIMB    shot 4 t=27.02  p52: the left leg passes through a box at -60.62, -0.00, 2.90
LIMB    shot 4 t=27.02  p52: the right leg passes through a box at -60.48, -0.00, 3.00
LIMB    shot 4 t=27.02  p53: the left leg passes through a box at -59.83, -0.00, -3.00
LIMB    shot 4 t=27.02  p53: the right leg passes through a box at -59.97, -0.00, -2.90
LIMB    shot 4 t=27.02  p54: the left leg passes through a box at -59.32, -0.00, 2.90
LIMB    shot 4 t=27.02  p54: the right leg passes through a box at -59.18, -0.00, 3.00
LIMB    shot 4 t=27.02  p55: the right leg passes through a box at -58.67, -0.00, -2.90
LIMB    shot 4 t=27.02  p56: the right leg passes through a box at -57.88, -0.00, 3.00
TANGENT shot 4 t=27.02  in the picture p26's foot is on barnum5's head (7.5 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p28's foot is on barnum5's head (6.2 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p30's foot is on barnum5's head (5.1 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p27's foot is on p35's head (5.4 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p27's foot is on p36's head (6.7 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p29's foot is on p36's head (5.4 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p29's foot is on p37's head (6.7 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p31's foot is on p37's head (5.5 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p31's foot is on p39's head (6.7 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p33's foot is on p39's head (5.5 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p33's foot is on p41's head (6.7 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p35's foot is on p41's head (5.4 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p41's foot is on p46's head (6.7 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p46's foot is on p52's head (4.2 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p46's foot is on p54's head (5.5 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p48's foot is on p54's head (4.2 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p48's foot is on p56's head (5.5 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p50's foot is on p56's head (4.2 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p50's foot is on p58's head (5.5 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p52's foot is on p58's head (4.2 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p52's foot is on p60's head (5.4 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.02  in the picture p54's foot is on p60's head (4.2 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.27  in the picture p27's foot is on p37's head (8.0 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.27  in the picture p29's foot is on p39's head (8.0 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.27  in the picture p31's foot is on p41's head (8.0 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.27  in the picture p46's foot is on p56's head (6.7 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.27  in the picture p48's foot is on p58's head (6.6 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.52  in the picture p39's foot is on p46's head (8.0 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.52  in the picture p41's foot is on p48's head (7.8 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.52  in the picture p50's foot is on p60's head (6.7 m apart in depth): move one of them, or the camera
HIDDEN  shot 4 t=27.52  p59 (mid-frame) is hidden behind a cylinder 63.57 m from the camera, at -53.86, 1.79, -2.75
TANGENT shot 4 t=27.77  in the picture p27's foot is on p39's head (9.3 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.77  in the picture p29's foot is on p41's head (9.3 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.77  in the picture p46's foot is on p58's head (7.8 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=27.77  in the picture p48's foot is on p60's head (7.8 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.02  in the picture p27's foot is on p41's head (10.6 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.02  in the picture p37's foot is on p46's head (9.3 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.02  in the picture p39's foot is on p48's head (9.3 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.02  in the picture p41's foot is on p50's head (9.3 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.27  in the picture p36's foot is on p46's head (10.6 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.27  in the picture p37's foot is on p48's head (10.6 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.27  in the picture p39's foot is on p50's head (10.4 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.27  in the picture p41's foot is on p52's head (10.4 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.27  in the picture p46's foot is on p60's head (9.3 m apart in depth): move one of them, or the camera
HIDDEN  shot 4 t=28.27  p60 (mid-frame) is hidden behind a cylinder 57.14 m from the camera, at -52.26, 1.81, 2.85
TANGENT shot 4 t=28.52  in the picture p35's foot is on p46's head (11.7 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.52  in the picture p36's foot is on p48's head (11.7 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.52  in the picture p37's foot is on p50's head (11.7 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.52  in the picture p39's foot is on p52's head (11.7 m apart in depth): move one of them, or the camera
HIDDEN  shot 4 t=28.52  p57 (mid-frame) is hidden behind a cylinder 57.02 m from the camera, at -53.72, 1.79, -2.68
TANGENT shot 4 t=28.77  in the picture p33's foot is on p46's head (13.0 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.77  in the picture p35's foot is on p48's head (13.0 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=28.77  in the picture p41's foot is on p54's head (11.7 m apart in depth): move one of them, or the camera
HIDDEN  shot 4 t=28.77  p58 (mid-frame) is hidden behind a sphere 55.13 m from the camera, at -53.73, 1.65, 2.82
HIDDEN  shot 4 t=29.27  p55 (mid-frame) is hidden behind a cylinder 49.73 m from the camera, at -52.67, 1.79, -2.56
HIDDEN  shot 4 t=29.27  p56 (mid-frame) is hidden behind a cylinder 48.93 m from the camera, at -51.90, 1.81, 2.65
HIDDEN  shot 4 t=29.52  p53 (mid-frame) is hidden behind a cylinder 47.13 m from the camera, at -52.81, 1.80, -2.50
HIDDEN  shot 4 t=29.52  p54 (mid-frame) is hidden behind a cylinder 46.35 m from the camera, at -52.06, 1.81, 2.57
HIDDEN  shot 4 t=29.77  p52 (mid-frame) is hidden behind a sphere 44.77 m from the camera, at -53.65, 1.74, 2.56
BLOCK   shot 4 t=29.77  something 15.22 m from the camera hides the aim point (19.76 m away) at -24.13, 2.67, 0.02
BLOCK   shot 4 t=30.02  something 14.22 m from the camera hides the aim point (19.98 m away) at -26.68, 2.69, 0.01
BLOCK   shot 4 t=30.27  something 15.61 m from the camera hides the aim point (20.50 m away) at -31.93, 2.51, -0.03
LIMB    shot 4 t=30.52  p57: the right leg passes through a box at -57.37, -0.00, -2.90
BLOCK   shot 4 t=30.52  something 14.29 m from the camera hides the aim point (21.23 m away) at -34.72, 2.68, -0.03
LIMB    shot 4 t=30.77  p55: the left leg passes through a box at -58.53, -0.00, -3.00
LIMB    shot 4 t=30.77  p59: the right leg passes through a box at -56.07, -0.00, -2.90
BLOCK   shot 4 t=30.77  something 18.21 m from the camera hides the aim point (22.09 m away) at -42.91, 2.30, -0.11
LIMB    shot 4 t=31.02  p57: the left leg passes through a box at -57.23, -0.00, -3.00
LIMB    shot 4 t=31.52  p59: the left leg passes through a box at -55.93, -0.00, -3.00
BLOCK   shot 4 t=31.52  something 18.84 m from the camera hides the aim point (24.19 m away) at -56.10, 2.39, -0.16
LIMB    shot 4 t=31.77  p56: the left leg passes through a box at -58.02, -0.00, 2.90
BLOCK   shot 4 t=31.77  something 18.25 m from the camera hides the aim point (24.20 m away) at -59.09, 2.41, -0.18
LIMB    shot 4 t=32.02  p58: the left leg passes through a box at -56.72, -0.00, 2.90
LIMB    shot 4 t=32.02  p58: the right leg passes through a box at -56.58, -0.00, 3.00
LIMB    shot 4 t=32.27  p60: the left leg passes through a box at -55.42, -0.00, 2.90
LIMB    shot 4 t=32.52  p60: the right leg passes through a box at -55.28, -0.00, 3.00
BLOCK   shot 4 t=34.02  something 10.98 m from the camera hides the aim point (13.30 m away) at -76.11, 2.50, 0.09
BLOCK   shot 4 t=34.52  something 9.38 m from the camera hides the aim point (11.85 m away) at -75.96, 2.60, 0.08
BLOCK   shot 4 t=35.02  something 8.65 m from the camera hides the aim point (12.35 m away) at -73.82, 2.72, -0.05
HIDDEN  shot 4 t=36.77  p26 (mid-frame) is hidden behind a cylinder 9.64 m from the camera, at -73.88, 1.93, -0.69
HIDDEN  shot 4 t=37.02  p28 (mid-frame) is hidden behind a cylinder 6.15 m from the camera, at -71.74, 1.74, 0.03
BLOCK   shot 4 t=37.02  something 6.10 m from the camera hides the aim point (9.45 m away) at -71.74, 1.57, 0.18
HIDDEN  shot 4 t=37.27  p30 (mid-frame) is hidden behind a cylinder 6.82 m from the camera, at -73.18, 1.41, -0.50
HIDDEN  shot 4 t=37.27  p32 (mid-frame) is hidden behind a cylinder 5.24 m from the camera, at -71.64, 1.42, -0.11
BLOCK   shot 4 t=37.52  something 6.12 m from the camera hides the aim point (7.76 m away) at -72.83, 1.21, 0.23
FLOAT   shot 5 t=43.87  a 0.52 x 0.43 x 0.31 m prop at 0.04, 1.43, 0.01: 33 cm over the surface
REACH   shot 6 t=49.53  supplier: the right hand stops 48 cm short of what it was sent to touch (at 8.94, 0.94, 0.96): move the actor closer
FEET    shot 6 t=49.78  supplier: feet 3 cm above the surface (at 8.77, 0.03, 0.67)
```

## 015-secret-welds

Camera (flightcheck):

```
1   3.85  15.72     13 /   42     0.159 / 0.796    0.069    0.18  0.25   11.93 s  SLIDE,PAN       street: 1978, the Citicorp Center on its stilts;
2  15.72  27.73     14 /   25     0.043 / 0.365    0.027    0.11  0.04   20.07 s  SLIDE           office: sure it was safe; the sums; bolted, not
6  37.06  45.51      9 /   13     0.085 / 0.378    0.027    0.05  0.02   43.53 s  SLIDE           storm room: Hurricane Ella moved up the coast; a
7  45.51  55.90      9 /   16     0.113 / 0.690    0.104    0.05  0.26   54.20 s  SLIDE,PAN       reveal: wind on a corner, 160% on the bolts, pla
8  55.90  60.33     18 /   26     0.563 / 1.412    0.203    0.22  0.24   57.90 s  SLIDE,PAN       street: the newspapers were on strike; hidden fo
```
Space (spatialcheck):

```
REACH   shot 0 t=0.02  b0: the left hand stops 17 cm short of what it was sent to touch (at -0.63, 0.81, -1.17): move the actor closer
REACH   shot 0 t=0.02  b1: the right hand stops 17 cm short of what it was sent to touch (at 0.63, 0.81, -1.17): move the actor closer
REACH   shot 0 t=0.02  b2: the left hand stops 17 cm short of what it was sent to touch (at -0.63, 0.81, -0.07): move the actor closer
REACH   shot 0 t=0.02  b3: the right hand stops 17 cm short of what it was sent to touch (at 0.63, 0.81, -0.07): move the actor closer
REACH   shot 0 t=0.02  b4: the left hand stops 17 cm short of what it was sent to touch (at -0.63, 0.81, 1.03): move the actor closer
BLOCK   shot 1 t=6.62  something 28.29 m from the camera hides the aim point (53.69 m away) at 25.14, 9.12, 26.00
BLOCK   shot 1 t=7.87  something 20.08 m from the camera hides the aim point (45.72 m away) at 26.52, 7.97, 24.55
ACTOR   shot 1 t=8.37  w0's head is inside w3's head by 15 cm at 29.39, 1.47, 23.18: move one of them, or send the fall or walk another way
BLOCK   shot 1 t=10.37  something 9.29 m from the camera hides the aim point (54.93 m away) at 30.65, 7.34, 24.09
LIMB    shot 1 t=14.12  w1: the right leg passes through a roundedbox at 23.92, 0.53, 11.20
BLOCK   shot 1 t=14.12  something 13.09 m from the camera hides the aim point (16.15 m away) at 30.65, 1.88, -23.94
INSIDE  shot 1 t=14.37  w1: the legs are inside a roundedbox at 24.00, 0.39, 11.42: walk round it, or move it
LIMB    shot 1 t=14.37  w1: the left leg passes through a roundedbox at 24.08, 0.71, 11.46
FLOAT   shot 2 t=15.99  a 1.64 x 1.14 x 0.14 m prop at -1.95, 1.28, -2.51: 28 cm over the surface
REACH   shot 2 t=18.49  lem: the right hand stops 45 cm short of what it was sent to touch (at -0.54, 0.91, -1.23): move the actor closer
REACH   shot 2 t=19.49  lem: the left hand stops 23 cm short of what it was sent to touch (at -0.24, 0.96, -1.33): move the actor closer
LIMB    shot 2 t=19.74  lem: the left arm passes through a cylinder at 0.07, 0.97, -1.52
TIGHT   shot 2 t=19.74  lem's head fills 45% of the frame's width (camera 3.34 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
HIDDEN  shot 2 t=27.24  lem (mid-frame) is hidden behind a buffer 3.18 m from the camera, at 0.26, 1.29, -0.89
TIGHT   shot 3 t=29.25  lem's head fills 47% of the frame's width (camera 2.69 m away, fov 43): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 4 t=30.54  welder: the left hand stops 8 cm short of what it was sent to touch (at 0.30, 1.35, -2.17): move the actor closer
REACH   shot 4 t=30.54  welder: the right hand stops 19 cm short of what it was sent to touch (at -0.05, 1.21, -2.27): move the actor closer
HIDDEN  shot 4 t=30.54  welder (mid-frame) is hidden behind a box 6.74 m from the camera, at -0.19, 1.39, -1.87
INSIDE  shot 4 t=31.04  welder2: the legs are inside a roundedbox at 3.43, 0.24, 0.76: walk round it, or move it
REACH   shot 4 t=31.04  carpenter: the right hand stops 57 cm short of what it was sent to touch (at -2.76, 1.02, -1.45): move the actor closer
LIMB    shot 4 t=31.29  welder2: the right leg passes through a roundedbox at 3.17, 0.07, 0.50
REACH   shot 5 t=34.79  tenant2: the right hand stops 23 cm short of what it was sent to touch (at 2.70, 0.81, 1.01): move the actor closer
TIGHT   shot 5 t=35.29  tenant's head fills 55% of the frame's width (camera 2.61 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
FEET    shot 5 t=36.04  tenant: feet 3 cm above the surface (at 0.88, 0.03, -1.06)
FEET    shot 6 t=45.08  official: feet 4 cm above the surface (at -0.51, 0.04, -2.87)
ACTOR   shot 6 t=45.08  lem's head is inside official's left arm by 7 cm at 0.06, 1.33, -2.92: move one of them, or send the fall or walk another way
HIDDEN  shot 7 t=45.53  welder (mid-frame) is hidden behind a roundedbox 8.81 m from the camera, at 3.86, 1.74, 3.92
BLOCK   shot 7 t=54.28  something 3.43 m from the camera hides the aim point (4.61 m away) at 3.71, 1.92, 4.02
```

## 016-license-plate-null

Camera (flightcheck):

```
0   0.00   4.22      2 /    4     0.110 / 0.362    0.115    0.91  0.05    0.17 s  SLIDE           house: close on NO PLATE, out to Barbour, who go
1   4.22  16.17     13 /   20     0.062 / 0.467    0.054    0.07  0.01    9.20 s  SLIDE           dmv: spring 1979, he walks in; SAILING, BOATING,
4  27.48  33.14     10 /   32     0.080 / 0.881    0.017    1.76  0.02   27.70 s  SLIDE           street: he stops at the crosswalk; the stranger
5  33.14  40.98     21 /   29     0.393 / 1.032    0.081    0.61  0.05   38.70 s  SLIDE,PAN       house: 2,500 notices: up the mountain to the roo
6  40.98  45.86     17 /   30     0.144 / 0.324    0.104    0.21  0.31   45.50 s  PAN             street: an officer writes NO PLATE in the plate
7  45.86  50.64     24 /   54     0.200 / 0.749    0.173    0.18  0.01   46.70 s  TURN,SLIDE      reveal: NO PLATE in the box, UNPAID, the compute
8  50.64  56.59      7 /    9     0.080 / 0.370    0.050    0.37  0.03   51.90 s  SLIDE           court: write NONE instead, hope nobody asks for
```
Space (spatialcheck):

```
REACH   shot 0 t=0.77  b1: the right hand stops 20 cm short of what it was sent to touch (at 4.71, 0.57, 3.24): move the actor closer
TIGHT   shot 0 t=1.27  b1's head fills 56% of the frame's width (camera 3.03 m away, fov 32): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 1 t=4.24  a 0.50 x 0.05 x 0.05 m prop at 1.60, 1.02, 6.55: 103 cm over the surface
FLOAT   shot 1 t=4.24  a 0.50 x 0.05 x 0.05 m prop at 2.40, 1.02, 6.55: 103 cm over the surface
TIGHT   shot 1 t=8.99  barbour's head fills 48% of the frame's width (camera 3.36 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 1 t=9.99  barbour: the right hand stops 69 cm short of what it was sent to touch (at 0.39, 0.41, 0.37): move the actor closer
REACH   shot 1 t=13.99  clerk: the right hand stops 9 cm short of what it was sent to touch (at -0.60, 1.16, -0.23): move the actor closer
LIMB    shot 1 t=14.24  clerk: the right arm passes through a roundedbox at -0.07, 1.14, -0.27
LIMB    shot 1 t=14.99  barbour: the right arm passes through a roundedbox at 0.38, 1.31, 0.35
LIMB    shot 1 t=15.24  barbour: the left arm passes through a roundedbox at 0.36, 1.18, 0.40
FLOAT   shot 1 t=15.99  a 0.52 x 0.26 x 0.09 m prop at 0.44, 1.13, 0.38: 6 cm over the surface
REACH   shot 2 t=16.44  b3: the right hand stops 7 cm short of what it was sent to touch (at 1.67, 1.31, 7.96): move the actor closer
LIMB    shot 2 t=16.44  carrier: the right leg passes through a roundedbox at -3.06, 0.13, 8.27
FLOAT   shot 2 t=16.44  a 0.26 x 0.01 x 0.13 m prop at 1.60, 1.08, 7.82: 7 cm over the surface
FEET    shot 2 t=17.44  carrier: feet 4 cm above the surface (at -2.18, 0.04, 8.04)
REACH   shot 3 t=24.98  clerk4: the left hand stops 42 cm short of what it was sent to touch (at 0.11, 1.00, -0.45): move the actor closer
REACH   shot 3 t=24.98  clerk4: the right hand stops 72 cm short of what it was sent to touch (at -0.03, 1.01, -0.45): move the actor closer
TIGHT   shot 3 t=24.98  clerk4's head fills 67% of the frame's width (camera 2.57 m away, fov 32): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 4 t=27.75  a 0.26 x 1.08 x 0.26 m prop at 6.60, 1.55, -6.00: 140 cm over the surface
FLOAT   shot 4 t=27.75  a 0.50 x 0.90 x 0.46 m prop at -6.50, 0.25, -4.70: 10 cm over the surface
FLOAT   shot 4 t=27.75  a 0.50 x 0.90 x 0.46 m prop at -5.90, 0.25, -4.70: 10 cm over the surface
INSIDE  shot 4 t=28.00  w1: the body are inside a tube at 10.12, 0.94, -5.00: walk round it, or move it
REACH   shot 4 t=29.75  stranger: the right hand stops 44 cm short of what it was sent to touch (at -3.09, 0.94, 1.28): move the actor closer
FLOAT   shot 5 t=36.41  a 0.86 x 0.05 x 0.70 m prop at -0.65, 2.36, 4.95: 5 cm over the surface
TIGHT   shot 5 t=39.16  b6's head fills 45% of the frame's width (camera 3.47 m away, fov 35): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 6 t=43.25  cop's head fills 50% of the frame's width (camera 3.23 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 6 t=45.25  cop: the right hand stops 48 cm short of what it was sent to touch (at 40.50, 1.22, 3.85): move the actor closer
FLOAT   shot 7 t=46.13  a 0.87 x 0.36 x 0.65 m prop at -1.16, 2.64, 0.59: 254 cm over the surface
SUNK    shot 7 t=46.13  a flat 0.50 x 0.06 x 0.04 m prop at 0.45, 1.09, -0.10: 8 cm under the surface it lies on [Mesh]
FLOAT   shot 7 t=46.88  a 1.20 x 1.77 x 0.06 m prop at -1.09, 0.45, -0.00: 25 cm over the surface
FLOAT   shot 7 t=49.13  a 1.09 x 0.42 x 0.85 m prop at -0.05, 0.41, -5.50: 11 cm over the surface
LIMB    shot 8 t=50.66  cop: the right arm passes through a plane at 2.42, 0.44, 0.57
FLOAT   shot 8 t=50.66  a 0.64 x 0.54 x 0.28 m prop at 2.42, 0.17, 0.57: 17 cm over the surface
TIGHT   shot 8 t=52.66  official's head fills 46% of the frame's width (camera 3.72 m away, fov 32): pull back or widen (25-40% is a Ricks close-up)
FEET    shot 8 t=54.41  official: feet 4 cm above the surface (at 0.22, 0.04, -1.66)
REACH   shot 9 t=56.86  b10: the right hand stops 31 cm short of what it was sent to touch (at 4.78, 0.54, 3.24): move the actor closer
```

## 017-bet-against-a-90-year-old

Space (spatialcheck):

```
FEET    shot 3 t=23.29  calm4: feet 6 cm into the surface (at -0.68, 0.29, 3.35)
FEET    shot 3 t=23.79  calm4: feet 21 cm above the surface (at -0.03, 0.21, 3.35)
TIGHT   shot 4 t=30.94  c84's head fills 45% of the frame's width (camera 3.90 m away, fov 31): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 6 t=40.95  widow: the right hand stops 9 cm short of what it was sent to touch (at -1.64, 1.40, 1.27): move the actor closer
FEET    shot 8 t=55.65  nurse: feet 4 cm above the surface (at 1.08, 0.04, -1.47)
TIGHT   shot 8 t=59.15  cal's head fills 46% of the frame's width (camera 3.61 m away, fov 33): pull back or widen (25-40% is a Ricks close-up)
```

## 018-forger-banknotes-were-real

Space (spatialcheck):

```
REACH   shot 0 t=0.02  printer: the right hand stops 28 cm short of what it was sent to touch (at 1.32, 0.98, -0.40): move the actor closer
FLOAT   shot 0 t=0.02  a 0.52 x 2.46 x 0.52 m prop at -5.50, 3.94, 1.20: 394 cm over the surface
FLOAT   shot 0 t=0.02  a 0.52 x 2.46 x 0.52 m prop at 2.40, 3.94, 1.20: 394 cm over the surface
FLOAT   shot 0 t=0.02  a 0.52 x 2.46 x 0.52 m prop at 5.50, 3.94, 1.20: 394 cm over the surface
REACH   shot 3 t=12.62  reis: the right hand stops 25 cm short of what it was sent to touch (at -0.07, 0.84, -0.73): move the actor closer
REACH   shot 3 t=14.37  reis: the left hand stops 31 cm short of what it was sent to touch (at 0.09, 0.85, -0.69): move the actor closer
REACH   shot 4 t=20.88  romer: the left hand stops 16 cm short of what it was sent to touch (at 23.63, 1.30, 2.26): move the actor closer
FLOAT   shot 5 t=24.35  a 1.52 x 1.62 x 1.52 m prop at 0.00, 3.38, 0.40: 338 cm over the surface
FLOAT   shot 5 t=24.35  a 1.52 x 1.62 x 1.52 m prop at -3.20, 3.38, -1.00: 266 cm over the surface
REACH   shot 5 t=26.35  p1: the right hand stops 15 cm short of what it was sent to touch (at -0.68, 0.61, 1.51): move the actor closer
REACH   shot 5 t=26.60  p2: the right hand stops 112 cm short of what it was sent to touch (at -1.32, 0.72, 2.07): move the actor closer
ACTOR   shot 5 t=26.60  p1's head is inside p2's hat by 15 cm at -0.84, 1.23, 1.42: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=28.35  marang's hat is inside p1's hat by 3 cm at 0.35, 1.62, 0.79: move one of them, or send the fall or walk another way
REACH   shot 6 t=31.52  reis7: the left hand stops 10 cm short of what it was sent to touch (at 54.00, 0.95, 3.24): move the actor closer
REACH   shot 7 t=38.08  left: the left hand stops 12 cm short of what it was sent to touch (at -0.84, 1.05, -0.37): move the actor closer
REACH   shot 7 t=39.58  right: the right hand stops 18 cm short of what it was sent to touch (at 0.88, 1.06, -0.43): move the actor closer
TIGHT   shot 7 t=43.33  finder's head fills 46% of the frame's width (camera 2.94 m away, fov 40): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 7 t=43.33  a 0.29 x 0.00 x 0.19 m prop at -0.23, 0.95, 0.30: 15 cm over the surface
FLOAT   shot 7 t=43.58  a 0.31 x 0.00 x 0.25 m prop at 0.48, 1.09, -0.05: 7 cm over the surface
REACH   shot 7 t=43.83  finder: the right hand stops 64 cm short of what it was sent to touch (at -0.02, 0.89, -0.19): move the actor closer
FLOAT   shot 7 t=44.83  a 0.30 x 0.00 x 0.23 m prop at -0.41, 1.08, -0.03: 5 cm over the surface
FLOAT   shot 7 t=45.08  a 0.31 x 0.00 x 0.25 m prop at 0.48, 1.09, -0.09: 7 cm over the surface
FLOAT   shot 7 t=45.58  a 0.31 x 0.00 x 0.26 m prop at 0.53, 1.09, -0.14: 6 cm over the surface
HIDDEN  shot 8 t=46.42  citizen (mid-frame) is hidden behind a roundedbox 8.58 m from the camera, at -0.46, 2.21, 2.69
FLOAT   shot 8 t=46.42  a 1.40 x 1.05 x 0.12 m prop at 0.00, 1.12, -4.19: 92 cm over the surface
FLOAT   shot 8 t=46.42  a 0.06 x 3.00 x 0.06 m prop at 0.00, 0.50, -4.54: 30 cm over the surface
BLOCK   shot 8 t=49.42  something 3.53 m from the camera hides the aim point (5.20 m away) at 0.10, 1.88, 2.69
BLOCK   shot 8 t=49.67  something 3.01 m from the camera hides the aim point (5.11 m away) at 0.08, 2.02, 2.66
FLOAT   shot 8 t=51.92  a 0.10 x 0.06 x 0.00 m prop at 0.38, 1.71, 0.30: 121 cm over the surface
BLOCK   shot 8 t=51.92  something 3.23 m from the camera hides the aim point (5.96 m away) at 0.05, 2.11, 0.30
BLOCK   shot 8 t=52.17  something 2.96 m from the camera hides the aim point (6.12 m away) at 0.05, 2.23, 0.30
FLOAT   shot 8 t=53.67  a 0.26 x 1.34 x 0.06 m prop at 0.91, 1.19, -4.30: 119 cm over the surface
ACTOR   shot 9 t=55.98  q0's head is inside q1's hat by 7 cm at 70.07, 1.33, 3.36: move one of them, or send the fall or walk another way
ACTOR   shot 9 t=55.98  q1's hat is inside q2's head by 8 cm at 70.88, 1.58, 3.56: move one of them, or send the fall or walk another way
ACTOR   shot 9 t=55.98  q2's hat is inside q3's head by 6 cm at 71.67, 1.63, 3.71: move one of them, or send the fall or walk another way
```

## 019-bank-came-in-the-mail

Space (spatialcheck):

```
FLOAT   shot 0 t=0.02  a 1.00 x 0.70 x 0.06 m prop at -6.30, 1.35, 0.33: 110 cm over the surface
REACH   shot 0 t=0.77  m2: the left hand stops 21 cm short of what it was sent to touch (at 2.44, 4.59, 0.88): move the actor closer
REACH   shot 2 t=12.07  agent: the right hand stops 12 cm short of what it was sent to touch (at 0.55, 0.97, -0.50): move the actor closer
FLOAT   shot 3 t=15.13  a 0.40 x 1.00 x 0.40 m prop at -1.80, 2.50, -0.40: 145 cm over the surface
FLOAT   shot 3 t=15.13  a 0.40 x 1.00 x 0.40 m prop at 0.60, 2.50, -0.40: 129 cm over the surface
REACH   shot 3 t=15.63  coltharp: the right hand stops 63 cm short of what it was sent to touch (at 1.35, 1.05, -0.15): move the actor closer
FEET    shot 3 t=18.88  coltharp: feet 4 cm above the surface (at 1.72, 0.04, 0.21)
REACH   shot 3 t=19.88  clerk: the right hand stops 65 cm short of what it was sent to touch (at -0.08, 0.99, -0.99): move the actor closer
REACH   shot 3 t=20.38  coltharp: the left hand stops 54 cm short of what it was sent to touch (at 1.46, 1.25, -0.23): move the actor closer
REACH   shot 4 t=23.37  dray: the left hand stops 127 cm short of what it was sent to touch (at -8.20, 1.08, 4.94): move the actor closer
FLOAT   shot 4 t=23.62  a 0.63 x 0.34 x 0.43 m prop at -7.24, 1.37, 4.38: 137 cm over the surface
INSIDE  shot 5 t=24.25  driver: the legs are inside a roundedbox at -12.35, 0.00, 0.36: walk round it, or move it
REACH   shot 5 t=24.25  driver: the left hand stops 15 cm short of what it was sent to touch (at -12.03, 0.44, 0.14): move the actor closer
SEAT    shot 5 t=24.25  driver: sinks 3 cm into the seat (at -12.35, 0.18, 0.36)
FLOAT   shot 5 t=24.25  a 0.09 x 0.09 x 1.30 m prop at -44.00, 2.05, -3.50: 218 cm over the surface
FLOAT   shot 5 t=24.25  a 0.09 x 0.09 x 1.30 m prop at -33.00, 3.15, -3.50: 296 cm over the surface
FLOAT   shot 5 t=24.25  a 0.09 x 0.09 x 1.30 m prop at -22.00, 4.25, -3.50: nothing under it
FLOAT   shot 5 t=24.25  a 0.09 x 0.09 x 1.30 m prop at -11.00, 5.35, -3.50: nothing under it
FLOAT   shot 5 t=24.25  a 0.09 x 0.09 x 1.30 m prop at 0.00, 6.45, -3.50: nothing under it
FLOAT   shot 5 t=24.25  a 0.09 x 0.09 x 1.30 m prop at 11.00, 7.55, -3.50: 304 cm over the surface
FLOAT   shot 5 t=24.25  a 0.09 x 0.09 x 1.30 m prop at 22.00, 8.65, -3.50: nothing under it
FLOAT   shot 5 t=24.25  a 0.09 x 0.09 x 1.30 m prop at 33.00, 9.75, -3.50: 320 cm over the surface
FLOAT   shot 5 t=24.25  a 0.09 x 0.09 x 1.30 m prop at 44.00, 10.85, -3.50: nothing under it
LIMB    shot 5 t=27.75  driver: the right leg passes through a roundedbox at 0.52, 1.50, 0.44
FEET    shot 5 t=29.50  driver: arms or legs 8 cm into the surface (at 0.51, 0.97, 0.46)
FEET    shot 5 t=29.75  driver: feet 41 cm above the surface (at 0.67, 0.50, 1.18)
FLOAT   shot 5 t=31.25  a 0.53 x 0.56 x 0.72 m prop at -6.56, 0.98, -0.60: 159 cm over the surface
FLOAT   shot 5 t=31.25  a 0.56 x 0.78 x 0.60 m prop at -7.22, 0.97, -0.02: 166 cm over the surface
FLOAT   shot 5 t=31.25  a 0.53 x 0.75 x 0.56 m prop at -6.03, 1.22, 0.17: 178 cm over the surface
FLOAT   shot 5 t=31.50  a 0.81 x 0.67 x 0.70 m prop at -8.54, 0.12, 2.04: 93 cm over the surface
REACH   shot 6 t=34.77  driver: the right hand stops 10 cm short of what it was sent to touch (at -0.34, 1.97, 5.90): move the actor closer
HIDDEN  shot 6 t=35.02  clerk (mid-frame) is hidden behind a roundedbox 11.63 m from the camera, at -3.00, 1.51, 7.44
BLOCK   shot 6 t=35.02  something 11.84 m from the camera hides the aim point (16.27 m away) at -3.00, 2.56, 7.21
FLOAT   shot 7 t=43.77  a 0.14 x 0.07 x 0.12 m prop at -1.55, 1.55, -1.44: 48 cm over the surface
```

## 020-brick-beat-alcohol-ban

Camera (flightcheck):

```
1   3.29   7.56      9 /   13     0.717 / 1.271    0.106    0.19  0.26    4.60 s  SLIDE,PAN       street: 1931, Prohibition, the saloon shut and t
2   7.56  15.86      6 /    7     0.369 / 0.802    0.011    0.42  0.14   13.97 s  SLIDE,PAN       california: Vino Sano, a solid block the size of
3  15.86  26.16     21 /   84     0.055 / 0.379    0.036    0.03  0.02   19.07 s  TURN,SLIDE      league: warnings that say exactly what to avoid;
4  26.16  30.39     55 /   72     0.135 / 1.443    0.111    0.11  0.17   28.97 s  TURN,SLIDE,PAN  street: August, agents arrive at the sales offic
5  30.39  33.75     12 /   12     0.436 / 1.176    0.051    0.64  0.07   32.43 s  SLIDE,PAN       office: the manager and two salesmen arrested; t
7  38.49  45.00     11 /   43     0.084 / 0.969    0.088    0.38  0.01   39.30 s  SLIDE           telegraph office: a telegram from California; Ka
8  45.00  57.48     11 /   20     0.193 / 2.097    0.030    0.21  0.01   52.77 s  SLIDE,PAN       reveal: the law, the brick, the jug, the warning
```
Space (spatialcheck):

```
TIGHT   shot 0 t=0.02  clerk's head fills 64% of the frame's width (camera 2.50 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 0 t=0.77  clerk: the right hand stops 14 cm short of what it was sent to touch (at 0.04, 0.93, -1.20): move the actor closer
LIMB    shot 0 t=1.52  clerk: the left arm passes through a plane at 0.42, 1.08, -0.96
REACH   shot 0 t=1.52  clerk: the left hand stops 12 cm short of what it was sent to touch (at 0.42, 1.07, -0.93): move the actor closer
FLOAT   shot 0 t=2.52  a 0.33 x 0.21 x 0.33 m prop at 0.76, 1.01, -0.06: 101 cm over the surface
FLOAT   shot 1 t=3.56  a 2.40 x 0.00 x 0.16 m prop at 114.00, 0.01, 3.60: nothing under it
FLOAT   shot 1 t=3.56  a 2.40 x 0.00 x 0.16 m prop at 120.50, 0.01, 3.60: nothing under it
FLOAT   shot 1 t=3.56  a 2.40 x 0.00 x 0.16 m prop at 127.00, 0.01, 3.60: nothing under it
FLOAT   shot 1 t=3.56  a 2.40 x 0.00 x 0.16 m prop at 133.50, 0.01, 3.60: nothing under it
INSIDE  shot 1 t=4.81  passer: the legs are inside a roundedbox at -47.87, 0.39, -4.07: walk round it, or move it
LIMB    shot 1 t=5.56  passer: the left arm passes through a roundedbox at -47.02, 1.14, -4.09
REACH   shot 2 t=9.33  presser: the right hand stops 18 cm short of what it was sent to touch (at -2.38, 1.62, -1.44): move the actor closer
BLOCK   shot 2 t=13.58  something 0.59 m from the camera hides the aim point (5.02 m away) at 0.10, 1.89, 3.12
REACH   shot 2 t=14.83  wrapper: the right hand stops 13 cm short of what it was sent to touch (at 1.43, 1.11, -1.17): move the actor closer
REACH   shot 2 t=15.08  wrapper: the left hand stops 19 cm short of what it was sent to touch (at 2.11, 1.13, -1.18): move the actor closer
LIMB    shot 3 t=16.13  camp: the right arm passes through a cylinder at 0.13, 0.95, -0.72
REACH   shot 3 t=16.13  camp: the right hand stops 26 cm short of what it was sent to touch (at 0.14, 0.93, -0.71): move the actor closer
FLOAT   shot 3 t=16.13  a 0.01 x 0.17 x 0.11 m prop at 0.14, 0.86, -0.71: 6 cm over the surface
TIGHT   shot 3 t=19.13  camp's head fills 114% of the frame's width (camera 1.43 m away, fov 33): pull back or widen (25-40% is a Ricks close-up)
LIMB    shot 3 t=20.13  camp: the left arm passes through a plane at 0.12, 0.81, -0.81
FEET    shot 3 t=21.63  man: feet 6 cm into the surface (at 1.30, 0.02, -1.82)
REACH   shot 3 t=24.63  camp: the left hand stops 42 cm short of what it was sent to touch (at 0.12, 0.96, -1.01): move the actor closer
ACTOR   shot 4 t=28.68  a1's hat is inside a2's hat by 9 cm at -4.15, 1.70, -4.51: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=29.68  a1's hat is inside a3's hat by 5 cm at -3.47, 1.72, -4.54: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=30.66  sales2's head is inside ag1's hat by 10 cm at 0.90, 1.34, -1.96: move one of them, or send the fall or walk another way
REACH   shot 5 t=32.41  ag2: the left hand stops 50 cm short of what it was sent to touch (at -2.30, 0.86, -1.62): move the actor closer
REACH   shot 5 t=32.41  ag2: the right hand stops 50 cm short of what it was sent to touch (at -2.19, 0.90, -1.62): move the actor closer
LIMB    shot 5 t=32.91  ag2: the left arm passes through a box at -1.82, 0.87, -0.84
LIMB    shot 5 t=32.91  ag2: the right arm passes through a box at -1.64, 0.88, -1.38
FLOAT   shot 5 t=33.16  a 0.78 x 0.38 x 0.72 m prop at -1.83, 0.60, -0.39: 60 cm over the surface
FEET    shot 6 t=34.02  a1: nothing under the feet (at -2.59, 0.17, -6.20)
FEET    shot 6 t=34.02  a2: nothing under the feet (at -2.79, 0.17, -6.93)
FEET    shot 6 t=34.02  a3: nothing under the feet (at -2.70, 0.17, -7.88)
FEET    shot 6 t=34.02  mgr: nothing under the feet (at -2.45, 0.17, -7.07)
ACTOR   shot 6 t=34.02  a1's hat is inside mgr's head by 2 cm at -2.59, 1.73, -6.20: move one of them, or send the fall or walk another way
ACTOR   shot 6 t=34.02  a2's hat is inside a3's hat by 19 cm at -2.79, 1.73, -6.93: move one of them, or send the fall or walk another way
ACTOR   shot 6 t=34.02  a2's head is inside mgr's head by 18 cm at -2.79, 1.49, -6.92: move one of them, or send the fall or walk another way
FLOAT   shot 6 t=34.02  a 0.68 x 0.38 x 0.57 m prop at 1.00, 1.18, -0.80: 34 cm over the surface
FLOAT   shot 6 t=34.02  a 0.62 x 0.38 x 0.48 m prop at 1.62, 1.18, -1.45: 34 cm over the surface
FLOAT   shot 6 t=34.02  a 0.64 x 0.38 x 0.51 m prop at 2.24, 1.18, -0.80: 34 cm over the surface
INSIDE  shot 6 t=34.27  a1: the legs are inside a roundedbox at -2.42, 0.39, -5.98: walk round it, or move it
LIMB    shot 6 t=34.27  a1: the left arm passes through a box at -2.05, 1.24, -5.96
LIMB    shot 6 t=34.27  a1: the left leg passes through a roundedbox at -2.39, 0.58, -6.06
FLOAT   shot 6 t=34.77  a 0.77 x 0.38 x 0.78 m prop at -1.50, 0.77, -5.12: 62 cm over the surface
LIMB    shot 6 t=35.52  a2: the left arm passes through a box at -1.74, 1.12, -6.43
INSIDE  shot 6 t=36.02  mgr: the legs are inside a roundedbox at -2.37, 0.39, -6.01: walk round it, or move it
FLOAT   shot 6 t=36.02  a 0.76 x 0.38 x 0.78 m prop at -1.06, 0.76, -5.45: 24 cm over the surface
LIMB    shot 6 t=36.27  a1: the right arm passes through a box at -0.50, 1.02, -4.65
LIMB    shot 6 t=36.27  a2: the left leg passes through a roundedbox at -1.41, 0.51, -5.90
REACH   shot 6 t=36.52  a1: the left hand stops 52 cm short of what it was sent to touch (at -1.01, 1.10, -4.62): move the actor closer
REACH   shot 6 t=36.52  a1: the right hand stops 50 cm short of what it was sent to touch (at -0.65, 1.09, -4.62): move the actor closer
LIMB    shot 6 t=36.77  a2: the right arm passes through a box at -0.70, 1.14, -4.96
REACH   shot 6 t=36.77  a3: the left hand stops 83 cm short of what it was sent to touch (at -2.54, 1.09, -5.77): move the actor closer
LIMB    shot 6 t=37.27  a2: the right leg passes through a box at -0.48, 0.52, -4.91
LIMB    shot 6 t=37.27  a3: the left leg passes through a roundedbox at -2.68, 0.57, -6.07
LIMB    shot 6 t=37.27  a3: the right leg passes through a roundedbox at -2.85, 0.58, -5.96
FEET    shot 6 t=37.77  mgr: feet 3 cm above the surface (at -2.22, 0.18, -3.97)
TIGHT   shot 6 t=37.77  mgr's head fills 50% of the frame's width (camera 3.20 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 6 t=38.02  a2: the right hand stops 48 cm short of what it was sent to touch (at 0.20, 1.13, -4.85): move the actor closer
REACH   shot 7 t=38.76  op: the right hand stops 37 cm short of what it was sent to touch (at 118.97, 1.09, -1.17): move the actor closer
REACH   shot 7 t=38.76  offer: the right hand stops 7 cm short of what it was sent to touch (at 121.88, 1.16, 0.37): move the actor closer
LIMB    shot 7 t=39.01  op: the right arm passes through a roundedbox at 118.87, 1.07, -1.08
TIGHT   shot 7 t=43.51  offer's head fills 49% of the frame's width (camera 3.30 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 8 t=45.27  a 2.76 x 2.66 x 1.05 m prop at 10.60, 0.25, 0.00: 25 cm over the surface
```

## 021-dissolved-nobel-medals

Camera (flightcheck):

```
1   4.08  10.24     28 /   43     0.659 / 1.803    0.377    0.08  0.72    8.40 s  SLIDE,PAN       street: April 1940, the institute; the two medal
2  10.24  18.69      7 /    9     0.138 / 1.753    0.190    0.15  0.03   15.10 s  SLIDE,PAN       office: the cases, a serious offence, the engrav
3  18.69  27.44     18 /   26     0.279 / 1.885    0.038    0.14  0.03   24.70 s  SLIDE,PAN       lab: the nitric acid, the colleague scoffs, the
5  29.53  37.58      5 /    7     0.199 / 0.378    0.059    0.00  0.14   32.67 s  SLIDE,PAN       lab: the medals fade away; the colleague leans c
6  37.58  42.46     11 /   11     0.391 / 2.031    0.126    0.34  0.10   40.00 s  SLIDE,PAN       lab, 1943: soldiers search the desk and the benc
8  50.60  54.15     14 /   19     0.375 / 2.775    0.108    0.17  1.44   52.20 s  SLIDE,PAN       workshop: the gold recovered; the press strikes
```
Space (spatialcheck):

```
FLOAT   shot 0 t=0.02  a 0.38 x 1.09 x 0.38 m prop at -1.20, 2.31, -0.90: 153 cm over the surface
FLOAT   shot 0 t=0.02  a 0.38 x 1.09 x 0.38 m prop at 1.60, 2.31, -0.90: 151 cm over the surface
BLOCK   shot 1 t=7.85  something 1.17 m from the camera hides the aim point (1.85 m away) at 2.69, 0.95, -6.12
FLOAT   shot 2 t=10.26  a 0.28 x 0.28 x 0.28 m prop at 2.55, 0.01, -7.17: 4 cm over the surface
FLOAT   shot 2 t=10.26  a 0.23 x 0.23 x 0.23 m prop at 0.72, 0.04, -6.98: 7 cm over the surface
FLOAT   shot 2 t=10.26  a 0.24 x 0.24 x 0.24 m prop at 0.86, 0.03, -7.23: 6 cm over the surface
FLOAT   shot 2 t=10.26  a 0.27 x 0.27 x 0.27 m prop at 2.09, 0.02, -6.68: 5 cm over the surface
FLOAT   shot 2 t=10.26  a 0.21 x 0.21 x 0.21 m prop at 2.79, 0.04, -6.95: 7 cm over the surface
FLOAT   shot 2 t=10.26  a 0.38 x 0.99 x 0.38 m prop at 0.00, 2.31, -0.20: 229 cm over the surface
FLOAT   shot 2 t=11.01  a 0.11 x 0.11 x 0.03 m prop at -0.45, 0.96, -1.06: 16 cm over the surface
BLOCK   shot 7 t=47.73  something 2.76 m from the camera hides the aim point (3.79 m away) at -0.25, 2.44, 1.00
FLOAT   shot 8 t=50.62  a 0.38 x 1.09 x 0.38 m prop at 0.50, 2.31, -1.00: 84 cm over the surface
FLOAT   shot 9 t=54.17  a 1.53 x 1.34 x 0.99 m prop at 1.80, 0.23, -2.10: 5 cm over the surface
FLOAT   shot 9 t=54.17  a 0.90 x 0.88 x 0.90 m prop at 0.00, 3.12, -0.80: 156 cm over the surface
FLOAT   shot 9 t=54.17  a 2.40 x 0.50 x 0.00 m prop at 0.00, 3.00, -3.08: 282 cm over the surface
FLOAT   shot 9 t=54.17  a 0.22 x 0.22 x 0.26 m prop at -0.16, 0.97, -0.98: 79 cm over the surface
```

## 022-rocket-sled-seat-belts

Camera (flightcheck):

```
0   0.00   3.97      9 /   14     0.093 / 0.518    0.106    0.04  0.19    1.90 s  SLIDE           muroc: he straps himself to a rocket sled
1   3.97  13.58      6 /    7     0.110 / 0.283    0.039    0.27  0.04   10.97 s  PAN             lab: what happens to pilots in a crash; the seat
2  13.58  21.79     23 /   28     0.378 / 5.586    0.059    0.20  9.24   21.57 s  SLIDE,PAN       muroc: that is what we put on the sled; he climb
3  21.79  27.87      2 /    2     0.229 / 0.502    0.040    0.12  0.12   23.00 s  SLIDE,PAN       lab: he broke his wrist; the dummy could not tel
4  27.87  41.97     23 /  237     0.828 / 12.950    0.092    0.12  0.03   36.83 s  TURN,SLIDE,PAN  holloman: 1954, he buckles up again; 632 mph; th
6  52.17  58.23     14 /   25     0.129 / 0.436    0.180    0.25  0.03   52.87 s  SLIDE           drive: his sight came back; seat belts in cars;
```
Space (spatialcheck):

```
LIMB    shot 0 t=0.02  stapp: the left leg passes through a roundedbox at 0.86, 1.30, -0.08
LIMB    shot 0 t=0.02  stapp: the right leg passes through a roundedbox at 0.86, 1.30, 0.08
TIGHT   shot 0 t=0.02  stapp's head fills 56% of the frame's width (camera 3.14 m away, fov 31): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 0 t=0.02  a 1.11 x 0.63 x 1.12 m prop at -11.00, 0.05, 4.44: 5 cm over the surface
FLOAT   shot 0 t=0.02  a 1.09 x 0.66 x 1.15 m prop at 16.02, 0.06, 7.60: 6 cm over the surface
FEET    shot 0 t=0.27  mech: feet 5 cm into the surface (at 2.79, 0.02, -1.59)
REACH   shot 0 t=0.52  stapp: the left hand stops 24 cm short of what it was sent to touch (at 0.86, 1.42, -0.32): move the actor closer
REACH   shot 0 t=0.52  stapp: the right hand stops 24 cm short of what it was sent to touch (at 0.86, 1.42, 0.32): move the actor closer
SEAT    shot 0 t=1.27  stapp: sinks 3 cm into the seat (at 0.85, 1.27, 0.00)
REACH   shot 1 t=4.24  mech: the left hand stops 17 cm short of what it was sent to touch (at 3.13, 0.99, -2.39): move the actor closer
ACTOR   shot 2 t=16.85  stapp's head is inside officer's hat by 7 cm at 4.21, 1.32, -2.61: move one of them, or send the fall or walk another way
FEET    shot 2 t=18.60  stapp: feet 9 cm above the surface (at 1.15, 0.10, -1.06)
HIDDEN  shot 2 t=18.60  mech (mid-frame) is hidden behind a roundedbox 6.03 m from the camera, at 0.62, 1.64, -0.00
HIDDEN  shot 2 t=20.60  officer (mid-frame) is hidden behind a sphere 12.89 m from the camera, at 2.63, 1.65, -2.34
TIGHT   shot 3 t=24.06  stapp's head fills 46% of the frame's width (camera 3.83 m away, fov 31): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 4 t=28.14  a 0.81 x 0.61 x 0.95 m prop at 46.92, 0.03, -8.59: 3 cm over the surface
FLOAT   shot 4 t=28.14  a 1.13 x 0.74 x 1.36 m prop at 59.56, 0.06, 8.48: 6 cm over the surface
FLOAT   shot 4 t=28.14  a 0.93 x 0.59 x 1.08 m prop at 160.97, 0.05, -8.49: 5 cm over the surface
FLOAT   shot 4 t=28.14  a 1.01 x 0.74 x 1.29 m prop at 173.44, 0.06, 10.48: 6 cm over the surface
FLOAT   shot 4 t=28.14  a 1.44 x 0.83 x 1.59 m prop at 180.01, 0.07, -6.51: 7 cm over the surface
FLOAT   shot 4 t=28.14  a 0.88 x 0.59 x 1.01 m prop at 192.49, 0.05, 7.52: 5 cm over the surface
FLOAT   shot 4 t=28.14  a 0.93 x 0.59 x 1.06 m prop at 217.97, 0.05, -6.51: 5 cm over the surface
TIGHT   shot 4 t=31.14  stapp's head fills 48% of the frame's width (camera 3.67 m away, fov 31): pull back or widen (25-40% is a Ricks close-up)
LIMB    shot 4 t=34.14  crew: the right leg passes through a sphere at 5.26, 0.46, -6.48
FLOAT   shot 5 t=42.24  a 0.30 x 0.24 x 0.24 m prop at 3.90, 0.70, 0.50: 18 cm over the surface
FLOAT   shot 5 t=42.24  a 0.30 x 0.24 x 0.24 m prop at 3.90, 0.70, -0.50: 18 cm over the surface
SEAT    shot 5 t=45.49  ghost: sits 90 cm above the seat (at 1.30, 1.42, 0.00)
ACTOR   shot 5 t=45.49  stapp's head is inside ghost's head by 16 cm at 1.01, 2.10, -0.00: move one of them, or send the fall or walk another way
INSIDE  shot 6 t=52.44  stapp: the legs are inside a roundedbox at -0.50, 0.65, -0.42: walk round it, or move it
TIGHT   shot 6 t=52.44  stapp's head fills 80% of the frame's width (camera 2.43 m away, fov 28): pull back or widen (25-40% is a Ricks close-up)
```

## 023-memorised-a-game-show

Camera (flightcheck):

```
0   0.00   5.52     57 /   66     0.122 / 2.358    0.045    2.42  0.07    0.37 s  TURN,SLIDE,PAN  studio: 29 in a row (hook)
1   5.52  14.77    105 /  211     0.364 / 4.036    0.172    0.31  0.04   10.00 s  TURN,SLIDE,PAN  studio: 1983, the board and the thief
2  14.77  23.29     14 /   22     0.232 / 2.329    0.049    0.23  0.01   19.47 s  SLIDE,PAN       office: twelve asked, five given, the warning, t
3  23.29  27.30      6 /    6     0.143 / 0.355    0.170    0.30  0.14   24.97 s  SLIDE           Ohio: the truck under snow; out of work
4  27.30  31.13    100 /  110     0.341 / 3.345    0.158    0.44  0.00   28.90 s  TURN,SLIDE,PAN  den: VCR, REC, PLAY, Pause Play Pause
5  31.13  42.41     85 /  185     0.350 / 3.086    0.087    0.13  0.03   34.10 s  TURN,SLIDE,PAN  studio: May 1984, the streak
6  42.41  49.64     33 /   77     0.230 / 1.549    0.051    0.28  0.11   47.43 s  TURN,SLIDE,PAN  control room: he has done it; something very wro
7  49.64  57.56     10 /   15     0.166 / 0.644    0.082    0.11  0.27   53.67 s  SLIDE,PAN       reveal: five fixed paths, two squares always pay
```
Space (spatialcheck):

```
SEAT    shot 0 t=0.02  crowd0: sits 46 cm above the seat (at 4.64, 0.91, -6.58)
SEAT    shot 0 t=0.02  crowd1: sits 46 cm above the seat (at 5.81, 1.36, -6.61)
SEAT    shot 0 t=0.02  crowd2: sits 46 cm above the seat (at 5.12, 0.91, -5.65)
SEAT    shot 0 t=0.02  crowd3: sits 46 cm above the seat (at 6.28, 1.36, -5.68)
SEAT    shot 0 t=0.02  crowd4: sits 46 cm above the seat (at 5.60, 0.91, -4.71)
SEAT    shot 0 t=0.02  crowd5: sits 46 cm above the seat (at 6.76, 1.36, -4.74)
SEAT    shot 0 t=0.02  crowd6: sits 46 cm above the seat (at 6.07, 0.91, -3.77)
SEAT    shot 0 t=0.02  crowd7: sits 46 cm above the seat (at 7.23, 1.36, -3.81)
SEAT    shot 0 t=0.02  crowd8: sits 46 cm above the seat (at 6.55, 0.91, -2.84)
SEAT    shot 0 t=0.02  crowd9: sits 46 cm above the seat (at 7.71, 1.36, -2.87)
SEAT    shot 0 t=0.02  crowd10: sits 46 cm above the seat (at 7.02, 0.91, -1.90)
SEAT    shot 0 t=0.02  crowd11: sits 46 cm above the seat (at 8.19, 1.36, -1.93)
FLOAT   shot 0 t=0.02  a 1.75 x 2.00 x 1.79 m prop at 8.00, 5.00, -3.55: 364 cm over the surface
FLOAT   shot 0 t=0.02  a 1.09 x 2.90 x 1.03 m prop at 5.19, 3.00, -3.13: 300 cm over the surface
HIDDEN  shot 0 t=0.52  host (mid-frame) is hidden behind a cylinder 7.46 m from the camera, at 0.47, 1.65, -1.98
TANGENT shot 0 t=1.27  in the picture crowd2's foot is on larson's head (4.0 m apart in depth): move one of them, or the camera
TANGENT shot 0 t=1.52  in the picture crowd4's foot is on larson's head (3.4 m apart in depth): move one of them, or the camera
TANGENT shot 0 t=1.77  in the picture crowd3's foot is on larson's head (4.4 m apart in depth): move one of them, or the camera
TANGENT shot 0 t=2.27  in the picture crowd5's foot is on larson's head (3.9 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=5.79  in the picture crowd1's foot is on c83_1's head (4.1 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=5.79  in the picture crowd5's foot is on c83_2's head (3.9 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=10.29  in the picture crowd3's foot is on c83_2's head (4.4 m apart in depth): move one of them, or the camera
TIGHT   shot 2 t=16.29  creator's head fills 47% of the frame's width (camera 3.64 m away, fov 32): pull back or widen (25-40% is a Ricks close-up)
FEET    shot 3 t=27.06  larson: feet 3 cm above the surface (at -1.22, 0.04, 3.74)
FLOAT   shot 4 t=27.32  a 0.33 x 0.12 x 0.30 m prop at 0.35, 0.24, -0.42: 13 cm over the surface
TIGHT   shot 4 t=29.57  larson's head fills 69% of the frame's width (camera 2.32 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
TANGENT shot 5 t=32.15  in the picture crowd1's foot is on larson's head (4.7 m apart in depth): move one of them, or the camera
TANGENT shot 5 t=32.65  in the picture crowd3's foot is on larson's head (4.4 m apart in depth): move one of them, or the camera
TANGENT shot 5 t=33.15  in the picture crowd5's foot is on larson's head (3.9 m apart in depth): move one of them, or the camera
BLOCK   shot 5 t=34.90  something 5.94 m from the camera hides the aim point (7.48 m away) at -0.49, 4.91, -0.30
FEET    shot 5 t=41.65  host: feet 4 cm above the surface (at 0.02, 0.04, -2.51)
FLOAT   shot 6 t=42.68  a 0.46 x 0.36 x 0.41 m prop at -1.90, 0.80, -1.42: 8 cm over the surface
FLOAT   shot 6 t=42.68  a 0.46 x 0.36 x 0.41 m prop at -0.60, 0.80, -1.42: 8 cm over the surface
FLOAT   shot 6 t=42.68  a 0.46 x 0.36 x 0.41 m prop at 0.60, 0.80, -1.42: 8 cm over the surface
FLOAT   shot 6 t=42.68  a 0.46 x 0.36 x 0.41 m prop at 1.90, 0.80, -1.42: 8 cm over the surface
FLOAT   shot 6 t=42.68  a 0.28 x 0.04 x 0.35 m prop at -0.30, 0.92, -0.80: 3 cm over the surface
FLOAT   shot 6 t=42.68  a 0.15 x 0.08 x 0.15 m prop at 0.50, 0.92, -0.75: 5 cm over the surface
TIGHT   shot 6 t=43.43  creator's head fills 46% of the frame's width (camera 3.28 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 6 t=45.93  tech2's head fills 54% of the frame's width (camera 3.05 m away, fov 33): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 7 t=52.66  a 0.18 x 0.18 x 0.18 m prop at -0.10, 5.99, 0.42: nothing under it
FLOAT   shot 7 t=52.91  a 0.18 x 0.18 x 0.18 m prop at -1.75, 2.83, 0.38: 261 cm over the surface
FLOAT   shot 7 t=53.16  a 0.18 x 0.18 x 0.18 m prop at 0.69, 6.99, 0.51: nothing under it
FLOAT   shot 7 t=53.41  a 0.18 x 0.18 x 0.18 m prop at -0.53, 1.84, 0.63: 162 cm over the surface
FLOAT   shot 7 t=53.91  a 0.18 x 0.18 x 0.18 m prop at 0.81, 2.25, 1.07: 203 cm over the surface
TANGENT shot 9 t=60.38  in the picture crowd3's foot is on larson's head (4.4 m apart in depth): move one of them, or the camera
TANGENT shot 9 t=60.63  in the picture crowd5's foot is on larson's head (3.9 m apart in depth): move one of them, or the camera
```

## 024-boat-gatecrashed-navy

Camera (flightcheck):

```
0   0.00   9.60     72 /  108     0.776 / 2.971    0.147    0.88  1.46    2.27 s  TURN,SLIDE,PAN  spithead: his little boat shoots between the war
1   9.60  17.56     15 /   17     1.083 / 2.025    0.051    1.26  0.27   15.50 s  SLIDE,PAN       works: Parsons and his turbine; the pistons go b
2  17.56  27.32     22 /   38     0.140 / 1.940    0.137    0.32  0.02   22.17 s  SLIDE,PAN       tyne: the first trials; all that spin and froth,
3  27.32  30.42      8 /   10     0.903 / 1.170    0.140    1.45  0.45   27.50 s  SLIDE,PAN       works: he tried again; rebuilt the engines (thre
4  30.42  42.91    123 /  603     0.481 / 5.006    0.304    0.48  0.20   38.43 s  TURN,SLIDE,PAN  spithead: the review; Turbinia tears up the line
5  42.91  52.92     12 /   28     0.171 / 1.902    0.105    1.54  1.16   48.00 s  SLIDE,PAN       reveal: one screw spins so fast vapour pockets f
6  52.92  57.53     51 /  105     1.890 / 5.342    0.306    2.71  0.20   55.97 s  TURN,SLIDE,PAN  tyne: the navy ordered turbine destroyers; it co
```
Space (spatialcheck):

```
FLOAT   shot 0 t=0.02  a 0.61 x 1.40 x 0.44 m prop at 88.40, 5.61, 27.80: 27 cm over the surface
BLOCK   shot 0 t=3.02  something 19.07 m from the camera hides the aim point (23.65 m away) at -96.09, 1.58, -2.70
BLOCK   shot 0 t=3.52  something 27.60 m from the camera hides the aim point (36.46 m away) at -87.09, 2.13, -2.47
INSIDE  shot 1 t=9.87  mech: the legs are inside a roundedbox at -0.24, 0.24, -1.51: walk round it, or move it
LIMB    shot 1 t=9.87  mech: the left leg passes through a roundedbox at -0.17, 0.44, -1.55
LIMB    shot 1 t=9.87  mech: the right leg passes through a roundedbox at -0.32, 0.44, -1.46
FLOAT   shot 1 t=9.87  a 0.44 x 2.62 x 0.44 m prop at -12.00, 5.88, 1.40: nothing under it
FLOAT   shot 1 t=9.87  a 0.44 x 2.62 x 0.44 m prop at -5.00, 5.88, 1.40: nothing under it
FLOAT   shot 1 t=9.87  a 0.44 x 2.62 x 0.44 m prop at 2.00, 5.88, 1.40: nothing under it
FLOAT   shot 1 t=9.87  a 0.44 x 2.62 x 0.44 m prop at 9.00, 5.88, 1.40: nothing under it
FLOAT   shot 1 t=9.87  a 0.44 x 2.62 x 0.44 m prop at 23.00, 5.88, 1.40: 235 cm over the surface
FLOAT   shot 1 t=9.87  a 0.44 x 2.62 x 0.44 m prop at 30.00, 5.88, 1.40: 224 cm over the surface
FLOAT   shot 1 t=9.87  a 0.44 x 2.62 x 0.44 m prop at 37.00, 5.88, 1.40: nothing under it
FLOAT   shot 1 t=9.87  a 2.92 x 1.68 x 2.61 m prop at -3.11, 2.33, -4.07: 184 cm over the surface
FLOAT   shot 1 t=9.87  a 0.90 x 0.12 x 0.90 m prop at 5.30, 0.04, 1.80: 4 cm over the surface
FEET    shot 1 t=13.87  parsons: feet 3 cm above the surface (at 0.37, 0.03, 0.73)
REACH   shot 1 t=15.62  mech: the left hand stops 148 cm short of what it was sent to touch (at -0.07, 0.98, -1.78): move the actor closer
FLOAT   shot 2 t=17.83  a 2.60 x 0.90 x 0.00 m prop at -9.00, 3.80, -2.48: 80 cm over the surface
BLOCK   shot 2 t=22.08  something 14.97 m from the camera hides the aim point (23.18 m away) at -15.98, 3.91, 24.07
FEET    shot 3 t=27.59  mech2: feet 6 cm into the surface (at 18.83, 3.43, 0.45)
LIMB    shot 3 t=28.34  mech2: the left leg passes through a buffer at 18.87, 3.49, 0.39
LIMB    shot 3 t=28.34  mech2: the right leg passes through a buffer at 18.74, 3.48, 0.51
FEET    shot 4 t=30.69  sailor2: feet 3 cm into the surface (at 90.96, 5.32, 26.98)
HIDDEN  shot 4 t=30.69  officer (mid-frame) is hidden behind a buffer 136.86 m from the camera, at 70.00, 8.51, 31.10
HIDDEN  shot 4 t=30.69  sailor1 (mid-frame) is hidden behind a roundedbox 125.10 m from the camera, at 58.52, 9.34, 33.72
HIDDEN  shot 4 t=30.69  sailor2 (mid-frame) is hidden behind a cylinder 130.77 m from the camera, at 64.75, 9.70, 34.51
LIMB    shot 4 t=31.19  sailor1: the left leg passes through a buffer at 80.92, 5.21, 26.76
LIMB    shot 4 t=31.19  sailor1: the right leg passes through a buffer at 81.08, 5.21, 26.84
BLOCK   shot 4 t=32.19  something 38.64 m from the camera hides the aim point (46.88 m away) at 52.17, 8.13, 37.10
BLOCK   shot 4 t=33.44  something 15.20 m from the camera hides the aim point (18.38 m away) at 5.80, 2.08, -2.14
BLOCK   shot 4 t=33.94  something 11.17 m from the camera hides the aim point (14.18 m away) at 10.16, 1.90, -1.77
BLOCK   shot 4 t=34.19  something 13.09 m from the camera hides the aim point (16.08 m away) at 13.00, 1.70, -1.88
LIMB    shot 4 t=36.44  sailor2: the right leg passes through a buffer at 91.08, 5.35, 26.96
BLOCK   shot 4 t=36.69  something 12.44 m from the camera hides the aim point (14.96 m away) at 55.99, 1.78, -2.95
BLOCK   shot 4 t=36.94  something 5.70 m from the camera hides the aim point (7.13 m away) at 57.13, 1.44, -2.06
LIMB    shot 4 t=37.94  sailor2: the left leg passes through a buffer at 90.92, 5.35, 27.03
FEET    shot 4 t=40.44  officer: nothing under the feet (at 86.02, 5.12, 26.25)
BLOCK   shot 5 t=49.43  something 4.86 m from the camera hides the aim point (6.07 m away) at 0.11, -1.16, -2.84
BLOCK   shot 5 t=49.68  something 4.56 m from the camera hides the aim point (5.80 m away) at -0.05, -1.18, -2.84
BLOCK   shot 5 t=51.93  something 3.86 m from the camera hides the aim point (5.50 m away) at 0.01, -1.31, -2.86
BLOCK   shot 6 t=56.19  something 12.70 m from the camera hides the aim point (16.03 m away) at 6.21, 3.31, 8.34
```

## 025-polka-jammed-mines

Camera (flightcheck):

```
0   0.00   4.17     13 /   16     0.020 / 1.521    0.011    0.01  2.03    3.50 s  SLIDE           van: the needle goes down on the polka
1   4.17   8.47    135 /  211     0.460 / 6.285    0.373    0.34  0.29    5.50 s  TURN,SLIDE,PAN  city: the troops march back into Viipuri
2   8.47  15.92     33 /   66     0.253 / 1.700    0.097    0.25  0.29   10.80 s  TURN,SLIDE,PAN  city: the explosions kept coming; the streets, t
3  15.92  22.27     39 /   51     0.396 / 2.292    0.193    0.09  0.19   20.20 s  TURN,SLIDE,PAN  river: the mine that did not go off; a radio ins
4  22.27  32.93     15 /   18     0.066 / 0.417    0.113    0.20  0.06   31.63 s  SLIDE           van: an accordion? the record goes on anyway; ag
5  32.93  38.35     19 /   21     0.698 / 1.799    0.170    0.29  0.68   37.57 s  SLIDE,PAN       van: weeks later, still playing
6  38.35  43.03     76 /  327     0.670 / 4.590    0.222    0.51  0.46   40.23 s  TURN,SLIDE,PAN  city: music to anyone with a radio; the city kep
7  43.03  53.31     12 /   38     0.276 / 0.941    0.087    1.13  0.08   47.53 s  SLIDE,PAN       reveal: the command, drowned by the polka inside
```
Space (spatialcheck):

```
FLOAT   shot 0 t=0.02  a 1.69 x 0.96 x 0.40 m prop at 9.20, 0.13, -8.09: 13 cm over the surface
FLOAT   shot 0 t=0.02  a 1.27 x 2.60 x 0.26 m prop at -7.99, 0.14, -8.54: 14 cm over the surface
BLOCK   shot 0 t=3.52  something 4.63 m from the camera hides the aim point (6.39 m away) at -1.59, 3.04, 1.45
FLOAT   shot 1 t=4.44  a 1.30 x 0.09 x 0.09 m prop at -88.00, 6.35, -8.50: nothing under it
FLOAT   shot 1 t=4.44  a 1.30 x 0.09 x 0.09 m prop at -72.00, 6.35, -8.50: 39 cm over the surface
FLOAT   shot 1 t=4.44  a 1.30 x 0.09 x 0.09 m prop at -56.00, 6.35, -8.50: nothing under it
FLOAT   shot 1 t=4.44  a 1.30 x 0.09 x 0.09 m prop at -40.00, 6.35, -8.50: nothing under it
FLOAT   shot 1 t=4.44  a 1.30 x 0.09 x 0.09 m prop at -24.00, 6.35, -8.50: nothing under it
FLOAT   shot 1 t=4.44  a 1.30 x 0.09 x 0.09 m prop at -8.00, 6.35, -8.50: nothing under it
FLOAT   shot 2 t=13.49  a 1.01 x 1.77 x 0.99 m prop at 13.59, 0.40, 3.62: 4 cm over the surface
FLOAT   shot 3 t=16.19  a 1.30 x 0.09 x 0.09 m prop at -4.20, 6.35, 20.00: nothing under it
FLOAT   shot 3 t=16.19  a 1.30 x 0.09 x 0.09 m prop at -4.20, 6.35, 34.00: nothing under it
FLOAT   shot 3 t=16.19  a 1.30 x 0.09 x 0.09 m prop at -4.20, 6.35, 48.00: nothing under it
FLOAT   shot 3 t=16.19  a 1.30 x 0.09 x 0.09 m prop at -4.20, 6.35, 62.00: nothing under it
FLOAT   shot 3 t=16.19  a 1.30 x 0.09 x 0.09 m prop at -4.20, 6.35, 76.00: nothing under it
FLOAT   shot 3 t=19.19  a 0.89 x 1.64 x 0.86 m prop at 4.66, 0.03, 9.61: 3 cm over the surface
FLOAT   shot 6 t=38.62  a 0.59 x 1.62 x 0.80 m prop at 22.97, 0.45, 3.30: 9 cm over the surface
FLOAT   shot 7 t=43.30  a 0.32 x 0.32 x 0.32 m prop at 2.10, 5.04, -0.60: 305 cm over the surface
BLOCK   shot 8 t=55.33  something 6.38 m from the camera hides the aim point (9.49 m away) at -1.50, 3.06, 1.52
BLOCK   shot 8 t=55.83  something 6.42 m from the camera hides the aim point (11.06 m away) at -1.73, 3.35, 2.33
BLOCK   shot 8 t=56.08  something 8.91 m from the camera hides the aim point (11.80 m away) at -1.22, 3.21, 0.33
```

## 026-pilots-cant-trust-ears

Camera (flightcheck):

```
0   0.00   3.92    186 /  257     0.027 / 0.138    0.045    0.04  0.15    3.10 s  TURN            exam: he spins with his eyes shut and thinks it
1   3.92   9.97      5 /    6     0.229 / 0.547    0.193    0.52  0.03    7.90 s  SLIDE           field: Crissy Field, 1926; the surgeon walks Ock
2   9.97  17.09    163 /  249     15.506 / 94.872    0.435    3.71  2.38   13.10 s  TURN,SLIDE,PAN  sky: into a cloud; the needle shows a turn; he f
3  17.09  22.65    142 /  199     0.117 / 0.260    0.044    0.09  0.16   18.10 s  TURN,PAN        exam: the surgeon spins him; he cannot tell
4  22.65  30.49     12 /   16     0.101 / 0.331    0.037    0.08  0.01   26.63 s  PAN             field: pilots laugh; he puts a needle and a ligh
5  30.49  37.29    129 /  206     0.755 / 1.921    0.161    0.15  0.22   32.43 s  TURN,SLIDE,PAN  exam: spun again; nothing to see but the needle;
6  37.29  42.96     50 /   56     41.189 / 53.875    0.171    7.54  53.64   40.07 s  TURN,SLIDE,PAN  sky: 1930, across the plains in a covered cockpi
7  42.96  56.70     70 /   71     0.172 / 1.471    0.018    0.29  0.14   48.43 s  TURN,SLIDE,PAN  reveal: the loops in the inner ear; the fluid la
8  56.70  59.60    226 /  260     0.107 / 0.165    0.035    0.23  0.14   56.97 s  TURN,PAN        exam: the chair was spinning; his ears said othe
```
Space (spatialcheck):

```
LIMB    shot 0 t=0.02  ocker: the left leg passes through a roundedbox at -0.09, 0.69, 0.03
LIMB    shot 0 t=0.02  ocker: the right leg passes through a roundedbox at 0.07, 0.69, 0.06
TIGHT   shot 0 t=3.52  ocker's head fills 46% of the frame's width (camera 3.30 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
BLOCK   shot 2 t=11.99  something 1.06 m from the camera hides the aim point (1.90 m away) at 18.34, 1.02, 0.14
BLOCK   shot 2 t=15.99  something 8.12 m from the camera hides the aim point (9.84 m away) at 128.78, -34.56, 35.73
TIGHT   shot 3 t=20.11  ocker's head fills 45% of the frame's width (camera 3.37 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 4 t=22.92  p1's hat is inside p2's hat by 19 cm at 91.48, 1.39, -0.20: move one of them, or send the fall or walk another way
TIGHT   shot 4 t=27.92  ockB's head fills 50% of the frame's width (camera 3.18 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 4 t=28.17  ockB: the right hand stops 17 cm short of what it was sent to touch (at 89.52, 0.97, 0.09): move the actor closer
ZFIGHT  shot 4 t=28.42  two flat surfaces in one plane overlap (1 x 1 cm) at 89.78, 0.72, -0.33: they will flicker; move one 1-3 mm in front
REACH   shot 4 t=29.17  ockB: the left hand stops 69 cm short of what it was sent to touch (at 90.28, 0.93, -0.38): move the actor closer
TIGHT   shot 5 t=31.51  ocker's head fills 53% of the frame's width (camera 2.76 m away, fov 37): pull back or widen (25-40% is a Ricks close-up)
BLOCK   shot 7 t=43.73  something 5.88 m from the camera hides the aim point (7.35 m away) at 0.65, 2.78, 1.42
TIGHT   shot 8 t=58.97  ocker's head fills 45% of the frame's width (camera 3.39 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
```

## 027-irelands-worst-driver

Space (spatialcheck):

```
REACH   shot 0 t=0.02  hook0: the right hand stops 44 cm short of what it was sent to touch (at 20.71, 1.19, -4.45): move the actor closer
REACH   shot 0 t=1.27  hook1: the right hand stops 44 cm short of what it was sent to touch (at 14.21, 1.19, -4.45): move the actor closer
REACH   shot 0 t=2.27  hook2: the right hand stops 44 cm short of what it was sent to touch (at 7.71, 1.19, -4.45): move the actor closer
INSIDE  shot 2 t=7.82  driver: the body are inside a roundedbox at 33.75, 0.79, -3.25: walk round it, or move it
SEAT    shot 2 t=7.82  driver: sits 50 cm above the seat (at 33.75, 0.50, -3.25)
TIGHT   shot 5 t=17.72  desk's head fills 47% of the frame's width (camera 3.21 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 6 t=33.18  traffic's head fills 85% of the frame's width (camera 2.08 m away, fov 31): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 6 t=39.68  desk's head fills 48% of the frame's width (camera 2.72 m away, fov 41): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 7 t=42.67  h1's head is inside h2's hat by 2 cm at 0.00, 1.34, 2.01: move one of them, or send the fall or walk another way
ACTOR   shot 7 t=42.67  h2's hat is inside h4's head by 21 cm at 0.62, 1.62, 1.98: move one of them, or send the fall or walk another way
ACTOR   shot 7 t=42.67  h2's hat is inside h5's head by 21 cm at 0.62, 1.62, 1.98: move one of them, or send the fall or walk another way
```

## 028-forty-fat-pigs

Camera (flightcheck):

```
0   0.00   3.49     15 /   17     0.706 / 1.042    0.318    1.54  0.93    0.00 s  SLIDE,PAN       camp: a fat pig; the king points at it with his
1   3.49   8.77     28 /   32     0.520 / 2.135    0.034    0.07  0.28    7.07 s  SLIDE,PAN       castle: from the Medway to the keep, then round
2   8.77  10.69      4 /    5     0.128 / 0.195    0.037    0.24  0.14    9.10 s  PAN             camp: the engine throws
3  10.69  19.63     11 /   15     0.129 / 2.246    0.022    0.33  0.01   13.10 s  SLIDE,PAN       castle: stones bounce off; up the face to the kn
5  22.30  29.78     45 /  301     0.050 / 2.937    0.018    0.02  0.05   24.80 s  TURN,SLIDE      camp: the king dictates the order; the pigs come
6  29.78  36.19     31 /   86     0.012 / 1.595    0.015    1.06  0.03   30.70 s  TURN,SLIDE      castle: the knight jokes; pull back; the corner
8  40.03  52.11      6 /   12     0.220 / 0.451    0.140    0.47  0.22   41.27 s  SLIDE,PAN       reveal: the mine under the corner; the fat, the
```
Space (spatialcheck):

```
FEET    shot 0 t=0.02  king: feet 4 cm above the surface (at -3.21, 0.01, 7.95)
FEET    shot 0 t=0.02  gunner: feet 5 cm above the surface (at 5.02, 0.02, -19.59)
FEET    shot 0 t=0.02  loader: feet 5 cm above the surface (at 6.20, 0.02, -12.76)
FEET    shot 1 t=3.76  w0: nothing under the feet (at -30.44, 7.63, -4.25)
FEET    shot 1 t=3.76  w1: nothing under the feet (at -30.74, 7.63, 2.75)
FEET    shot 1 t=3.76  w2: nothing under the feet (at -30.94, 7.63, 8.77)
FEET    shot 1 t=3.76  knight: nothing under the feet (at -2.10, 24.02, 6.97)
FEET    shot 1 t=3.76  t0: arms or legs 55 cm above the surface (at -7.35, 26.53, 6.22)
FEET    shot 1 t=3.76  t1: arms or legs 55 cm above the surface (at -5.76, 26.53, 7.32)
BLOCK   shot 1 t=6.26  something 20.57 m from the camera hides the aim point (42.73 m away) at -34.86, 11.30, 17.08
BLOCK   shot 1 t=6.76  something 29.02 m from the camera hides the aim point (40.20 m away) at -22.77, 9.79, 25.48
FLOAT   shot 2 t=9.04  a 1.87 x 0.36 x 0.51 m prop at -9.00, 0.16, 2.20: 3 cm over the surface
FLOAT   shot 3 t=10.96  a 0.73 x 0.80 x 0.76 m prop at -3.07, 10.02, 18.44: nothing under it
FLOAT   shot 3 t=11.46  a 0.96 x 1.17 x 1.16 m prop at -4.28, 11.47, 60.92: nothing under it
FLOAT   shot 3 t=12.71  a 0.85 x 1.08 x 1.09 m prop at -2.43, 2.23, 58.04: 226 cm over the surface
TIGHT   shot 3 t=17.21  knight's head fills 45% of the frame's width (camera 4.06 m away, fov 30): pull back or widen (25-40% is a Ricks close-up)
LIMB    shot 4 t=19.90  d1: the left leg passes through a box at 3.81, 0.14, -7.10
ACTOR   shot 4 t=19.90  d1's head is inside d2's head by 7 cm at 3.79, 1.18, -6.73: move one of them, or send the fall or walk another way
FLOAT   shot 4 t=19.90  a 1.80 x 0.08 x 0.80 m prop at -4.40, 0.74, 0.60: 74 cm over the surface
FLOAT   shot 4 t=19.90  a 0.00 x 2.00 x 1.40 m prop at -8.05, 4.45, -1.00: nothing under it
FLOAT   shot 4 t=19.90  a 0.17 x 1.11 x 0.68 m prop at 6.87, 2.35, -3.90: 235 cm over the surface
FLOAT   shot 4 t=19.90  a 1.80 x 0.08 x 0.35 m prop at 4.40, 0.41, 2.60: 41 cm over the surface
FEET    shot 4 t=20.40  d0: nothing under the feet (at 2.28, -1.27, -2.98)
REACH   shot 4 t=20.65  d2: the right hand stops 71 cm short of what it was sent to touch (at 3.75, 1.11, -4.87): move the actor closer
REACH   shot 4 t=21.15  d2: the left hand stops 58 cm short of what it was sent to touch (at 3.66, 1.20, -5.44): move the actor closer
FEET    shot 5 t=22.57  guard: nothing under the feet (at 4.10, -1.37, 5.42)
FEET    shot 5 t=22.57  herd: nothing under the feet (at -6.25, -0.74, 27.35)
REACH   shot 5 t=22.57  clerk: the right hand stops 12 cm short of what it was sent to touch (at 7.06, 0.84, 6.37): move the actor closer
TIGHT   shot 5 t=23.82  king's head fills 45% of the frame's width (camera 3.92 m away, fov 31): pull back or widen (25-40% is a Ricks close-up)
BLOCK   shot 6 t=30.80  something 10.60 m from the camera hides the aim point (12.78 m away) at -0.39, 23.19, 8.32
FEET    shot 6 t=35.05  t0: arms or legs 5 cm into the surface (at -7.15, 27.67, 6.88)
HIDDEN  shot 8 t=40.55  s2 (mid-frame) is hidden behind a roundedbox 20.62 m from the camera, at 15.41, -3.05, 8.20
FEET    shot 8 t=41.55  s1: nothing under the feet (at 10.60, -4.81, 7.01)
REACH   shot 8 t=41.55  s1: the right hand stops 51 cm short of what it was sent to touch (at 10.37, -4.31, 7.09): move the actor closer
REACH   shot 8 t=43.80  s2: the right hand stops 55 cm short of what it was sent to touch (at 11.06, -3.99, 7.38): move the actor closer
FEET    shot 8 t=44.30  s2: arms or legs 4 cm into the surface (at 12.15, -4.64, 7.73)
FEET    shot 8 t=47.30  s2: nothing under the feet (at 21.38, -4.77, 7.52)
FLOAT   shot 8 t=48.55  a 0.74 x 0.74 x 0.74 m prop at 47.20, 7.09, 9.99: nothing under it
REACH   shot 9 t=52.88  m1: the right hand stops 39 cm short of what it was sent to touch (at 6.88, 22.41, 7.96): move the actor closer
BLOCK   shot 10 t=54.99  something 31.40 m from the camera hides the aim point (38.27 m away) at 8.19, 11.63, 7.84
FEET    shot 10 t=56.24  v3: feet 3 cm above the surface (at 16.22, 0.04, 20.62)
```

## 029-bird-silenced-bullet-train

Camera (flightcheck):

```
0   0.00   3.84     96 /  191     0.160 / 5.549    0.069    0.19  0.08    1.97 s  TURN,SLIDE,PAN  pond: he looked at a kingfisher and saw the nose
1   3.84  10.66     78 /  118     1.542 / 6.633    0.336    2.45  0.22    4.87 s  TURN,SLIDE,PAN  mountains: in the 1990s, JR West: tunnels everyw
2  10.66  19.40     73 /  181     0.058 / 3.729    0.030    4.83  0.05   12.30 s  TURN,SLIDE      portal: a test train rushed into one; the air ca
3  19.40  28.18     34 /   53     0.376 / 2.255    0.107    0.05  0.07   23.77 s  TURN,SLIDE,PAN  pond: Nakatsu watched birds; a colleague shook h
4  28.18  35.55     34 /   50     0.919 / 4.895    0.034    0.24  0.08   31.83 s  TURN,SLIDE,PAN  lab: tested shapes; fired down a pipe; measured;
5  35.55  43.69     78 /  159     2.955 / 6.131    0.061    0.41  0.01   40.70 s  TURN,SLIDE,PAN  portal: 1997, the long nose; 300 km/h; the noise
6  43.69  53.77     43 /  418     1.294 / 2.482    0.015    0.16  1.72   44.57 s  TURN,SLIDE,PAN  reveal: the blunt nose shoves the air all at onc
7  53.77  56.10      9 /   10     0.327 / 0.364    0.010    0.42  0.37   53.93 s  SLIDE,PAN       pond: the bang was beaten by a beak
```
Space (spatialcheck):

```
FEET    shot 0 t=0.02  nakatsu: feet 3 cm above the surface (at -2.58, 0.01, -7.53)
SUNK    shot 0 t=0.02  a flat 0.22 x 0.08 x 0.21 m prop at 2.40, 0.12, 1.20: 6 cm under the surface it lies on [Mesh]
SUNK    shot 0 t=0.02  a flat 0.22 x 0.08 x 0.21 m prop at 3.60, 0.12, -0.40: 6 cm under the surface it lies on [Mesh]
SUNK    shot 0 t=0.02  a flat 0.22 x 0.08 x 0.21 m prop at 0.40, 0.12, 2.80: 6 cm under the surface it lies on [Mesh]
SUNK    shot 0 t=0.02  a flat 0.22 x 0.08 x 0.21 m prop at -0.60, 0.12, 0.90: 6 cm under the surface it lies on [Mesh]
ZFIGHT  shot 0 t=0.02  two flat surfaces in one plane overlap (2 x 2 cm) at -2.44, 1.21, -7.10: they will flicker; move one 1-3 mm in front
FLOAT   shot 0 t=1.77  a 0.24 x 0.14 x 0.25 m prop at -3.21, 1.66, -1.87: 163 cm over the surface
BLOCK   shot 1 t=7.86  something 139.38 m from the camera hides the aim point (175.01 m away) at 219.15, 10.40, 13.60
BLOCK   shot 1 t=8.11  something 139.56 m from the camera hides the aim point (198.84 m away) at 228.22, 14.45, 23.15
BLOCK   shot 1 t=9.86  something 242.74 m from the camera hides the aim point (292.74 m away) at 357.61, 12.56, 12.16
FEET    shot 2 t=10.93  resident: feet 4 cm above the surface (at 72.52, 0.02, 14.02)
FEET    shot 2 t=10.93  old: feet 3 cm above the surface (at 69.52, 0.01, 9.82)
FLOAT   shot 2 t=10.93  a 2.82 x 0.65 x 1.94 m prop at 68.00, 1.47, 16.40: 147 cm over the surface
BLOCK   shot 2 t=12.43  something 63.08 m from the camera hides the aim point (90.74 m away) at -46.72, 16.31, 20.87
BLOCK   shot 2 t=14.18  something 19.37 m from the camera hides the aim point (24.53 m away) at 65.25, 2.39, 8.42
FEET    shot 3 t=23.17  colleague: feet 3 cm above the surface (at 1.15, 0.01, -7.65)
FLOAT   shot 4 t=28.45  a 0.44 x 1.62 x 0.44 m prop at -5.00, 3.48, 0.20: 348 cm over the surface
FLOAT   shot 4 t=28.45  a 0.44 x 1.62 x 0.44 m prop at -1.00, 3.48, 0.20: 348 cm over the surface
FLOAT   shot 4 t=28.45  a 0.44 x 1.62 x 0.44 m prop at 3.00, 3.48, 0.20: 185 cm over the surface
FLOAT   shot 4 t=28.45  a 0.44 x 1.62 x 0.44 m prop at 7.00, 3.48, 0.20: 348 cm over the surface
FLOAT   shot 4 t=28.45  a 1.97 x 0.77 x 1.77 m prop at 1.47, 1.49, -0.63: 149 cm over the surface
FLOAT   shot 4 t=28.45  a 1.39 x 0.77 x 1.77 m prop at 3.14, 1.49, -0.63: 149 cm over the surface
FLOAT   shot 4 t=28.45  a 0.70 x 0.70 x 0.92 m prop at 6.55, 1.00, -1.50: 12 cm over the surface
FLOAT   shot 4 t=28.45  a 1.40 x 0.40 x 0.00 m prop at 6.50, 1.95, -1.50: 15 cm over the surface
FLOAT   shot 4 t=28.45  a 0.22 x 0.15 x 0.21 m prop at -0.42, 0.97, 0.75: 10 cm over the surface
FLOAT   shot 4 t=28.45  a 0.28 x 0.15 x 0.25 m prop at 0.05, 0.97, 0.76: 10 cm over the surface
FLOAT   shot 4 t=28.45  a 0.27 x 0.15 x 0.24 m prop at 0.55, 0.97, 0.76: 10 cm over the surface
FLOAT   shot 4 t=28.45  a 0.37 x 0.15 x 0.30 m prop at 1.00, 0.97, 0.79: 10 cm over the surface
FLOAT   shot 4 t=31.20  a 0.43 x 0.24 x 0.24 m prop at -3.77, 1.23, -1.50: 123 cm over the surface
REACH   shot 4 t=33.20  nakatsu: the left hand stops 19 cm short of what it was sent to touch (at 1.23, 1.03, 0.53): move the actor closer
FLOAT   shot 4 t=33.95  a 0.72 x 0.24 x 0.24 m prop at -1.04, 1.23, -1.50: 123 cm over the surface
BLOCK   shot 5 t=35.82  something 18.03 m from the camera hides the aim point (26.11 m away) at 65.05, 3.41, 8.53
BLOCK   shot 6 t=50.46  something 7.56 m from the camera hides the aim point (9.28 m away) at 22.22, 2.50, -3.01
```

## 030-voltaire-beat-the-lottery

Camera (flightcheck):

```
0   0.00   4.01      7 /    7     0.210 / 0.314    0.039    0.22  0.05    1.90 s  PAN             hall: one more bundle, a slip is drawn, he cheer
1   4.01  11.85      7 /   12     0.098 / 0.362    0.078    0.34  0.04    7.97 s  SLIDE           street: Paris 1729, the bonds lose value, a prom
2  11.85  21.90      8 /   21     0.301 / 0.896    0.035    0.16  0.06   19.37 s  SLIDE,PAN       office: Desforts, his lottery, the state tops up
3  21.90  27.62      3 /    3     0.258 / 0.498    0.010    0.06  0.26   26.93 s  SLIDE,PAN       salon: La Condamine sees a bigger reason; Voltai
4  27.62  31.38     15 /   25     0.922 / 1.796    0.106    0.46  0.15   30.33 s  SLIDE,PAN       street: cheap bonds in bulk; whole books of tick
5  31.38  41.20     15 /   69     0.124 / 0.674    0.038    0.40  0.02   32.23 s  TURN,SLIDE,PAN  hall: the draws, the same name, thirteen wins, D
6  41.20  52.39      6 /   15     0.394 / 1.400    0.075    0.13  0.17   44.13 s  SLIDE,PAN       reveal: cheap ticket, dear ticket, one slip each
```
Space (spatialcheck):

```
LIMB    shot 0 t=0.02  e1: the left leg passes through a roundedbox at -4.57, 0.57, -0.08
LIMB    shot 0 t=0.02  e1: the right leg passes through a roundedbox at -4.63, 0.57, 0.08
LIMB    shot 0 t=0.02  e3: the left leg passes through a roundedbox at 4.63, 0.57, 0.28
LIMB    shot 0 t=0.02  e3: the right leg passes through a roundedbox at 4.57, 0.57, 0.12
FLOAT   shot 0 t=0.52  a 0.20 x 0.01 x 0.09 m prop at 0.00, 1.70, -1.71: 134 cm over the surface
REACH   shot 0 t=0.77  voltaire: the right hand stops 44 cm short of what it was sent to touch (at -2.19, 1.27, 0.29): move the actor closer
REACH   shot 0 t=2.02  drawer: the right hand stops 14 cm short of what it was sent to touch (at 0.11, 1.64, -1.67): move the actor closer
FEET    shot 0 t=3.02  e1: feet 3 cm above the surface (at -4.64, 0.04, 0.00)
FEET    shot 0 t=3.02  e2: feet 3 cm above the surface (at -4.60, 0.04, 1.39)
FEET    shot 0 t=3.27  voltaire: feet 4 cm above the surface (at -1.46, 0.05, -0.00)
FEET    shot 0 t=3.27  e3: feet 3 cm above the surface (at 4.73, 0.03, 0.22)
FEET    shot 0 t=3.27  e4: feet 3 cm above the surface (at 4.42, 0.03, -0.99)
FEET    shot 1 t=11.03  holder: feet 4 cm above the surface (at -0.19, 0.04, -0.62)
FLOAT   shot 2 t=12.12  a 0.11 x 0.24 x 0.01 m prop at 0.55, 0.93, -1.45: 5 cm over the surface
FLOAT   shot 2 t=12.12  a 2.02 x 0.44 x 1.73 m prop at -1.78, 1.46, -2.11: 14 cm over the surface
REACH   shot 2 t=19.12  desforts: the left hand stops 37 cm short of what it was sent to touch (at -0.49, 0.91, -1.32): move the actor closer
REACH   shot 2 t=19.12  desforts: the right hand stops 36 cm short of what it was sent to touch (at 0.05, 0.93, -1.29): move the actor closer
REACH   shot 3 t=22.17  condamine: the right hand stops 20 cm short of what it was sent to touch (at 0.03, 0.85, -1.53): move the actor closer
LIMB    shot 3 t=27.42  friendA: the left leg passes through a roundedbox at -1.13, 0.49, -0.39
LIMB    shot 4 t=27.89  voltaire: the left leg passes through a roundedbox at 5.48, 0.14, -3.42
LIMB    shot 4 t=27.89  voltaire: the right leg passes through a roundedbox at 5.32, 0.14, -3.48
REACH   shot 4 t=29.14  seller: the right hand stops 23 cm short of what it was sent to touch (at -0.57, 0.96, -0.73): move the actor closer
INSIDE  shot 5 t=31.65  voltaire: the legs are inside a roundedbox at -2.30, 0.24, -1.15: walk round it, or move it
LIMB    shot 5 t=31.65  desforts: the left leg passes through a roundedbox at 4.59, 0.57, 0.38
LIMB    shot 5 t=31.65  desforts: the right leg passes through a roundedbox at 4.59, 0.57, 0.22
ACTOR   shot 5 t=31.65  desforts's head is inside e3's head by 46 cm at 4.57, 1.33, 0.30: move one of them, or send the fall or walk another way
FLOAT   shot 5 t=31.65  a 0.20 x 0.01 x 0.09 m prop at 0.00, 1.70, -1.71: 134 cm over the surface
REACH   shot 5 t=34.40  scribe: the right hand stops 7 cm short of what it was sent to touch (at 2.74, 0.86, -0.92): move the actor closer
FLOAT   shot 6 t=41.47  a 0.90 x 0.11 x 0.90 m prop at 1.75, 0.68, -1.90: 19 cm over the surface
FLOAT   shot 6 t=41.47  a 0.99 x 0.05 x 0.99 m prop at 1.75, 1.33, -1.90: 54 cm over the surface
FLOAT   shot 6 t=41.47  a 0.81 x 1.60 x 0.64 m prop at 1.78, 2.15, -1.90: 136 cm over the surface
FLOAT   shot 6 t=43.47  a 0.25 x 0.13 x 0.01 m prop at -1.25, 1.09, 1.00: 15 cm over the surface
FLOAT   shot 6 t=45.22  a 0.44 x 0.22 x 0.02 m prop at 1.25, 1.77, 1.00: 44 cm over the surface
FLOAT   shot 6 t=46.97  a 0.15 x 0.07 x 0.22 m prop at -0.41, 1.53, -1.05: 111 cm over the surface
REACH   shot 7 t=53.41  c2: the right hand stops 34 cm short of what it was sent to touch (at -0.02, 1.00, -1.26): move the actor closer
TIGHT   shot 8 t=55.25  voltaire's head fills 55% of the frame's width (camera 3.29 m away, fov 30): pull back or widen (25-40% is a Ricks close-up)
```

## 031-shipped-ice-to-tropics

Camera (flightcheck):

```
1   3.71   9.11     53 /  154     0.014 / 4.734    0.068    0.06  1.04    8.17 s  TURN,SLIDE      pond 1806: Tudor, and the ponds froze
2   9.11  13.43     30 /   63     0.090 / 0.613    0.066    0.68  0.07   10.40 s  TURN,SLIDE      martinique: a drink, but no ice
3  13.43  17.48      8 /    8     0.188 / 0.431    0.241    0.37  0.15   15.60 s  SLIDE           boston 1806: she sails south; the Gazette jokes
4  17.48  20.46      8 /    9     0.668 / 0.962    0.033    0.98  0.53   18.00 s  SLIDE,PAN       martinique: nowhere cold to store it
6  25.31  30.99     98 /  281     0.777 / 5.021    0.080    0.18  0.51   29.13 s  TURN,SLIDE,PAN  boston 1833: blocks like bricks; the Tuscany loa
7  30.99  43.41    147 /  580     0.622 / 6.172    0.147    0.64  0.10   41.70 s  TURN,SLIDE,PAN  calcutta: she arrives; "it'll be water by now";
8  43.41  53.96     14 /   17     0.195 / 0.577    0.083    0.11  0.19   50.53 s  SLIDE,PAN       reveal: packed tight, bark and hay, the heat slo
```
Space (spatialcheck):

```
FEET    shot 0 t=0.02  tudor: feet 179 cm above the surface (at -0.78, 1.79, 2.41)
FEET    shot 0 t=0.02  hand1: feet 182 cm above the surface (at 1.61, 1.82, 4.49)
REACH   shot 0 t=0.02  hand1: the right hand stops 212 cm short of what it was sent to touch (at 1.36, 3.29, 4.32): move the actor closer
BLOCK   shot 0 t=2.27  something 4.89 m from the camera hides the aim point (6.74 m away) at -0.05, 3.43, 4.31
HIDDEN  shot 0 t=2.77  tudor (mid-frame) is hidden behind a cylinder 8.63 m from the camera, at -0.03, 3.53, 4.31
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at -8.70, 0.41, 3.30: 43 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at -8.70, 0.86, 3.30: 37 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at -6.10, 0.41, 3.55: 33 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at -6.10, 0.86, 3.55: 37 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at -3.50, 0.41, 3.57: 10 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at -3.50, 0.86, 3.57: 37 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at -0.90, 0.41, 3.34: 23 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at -0.90, 0.86, 3.34: 37 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at 1.70, 0.41, 3.07: 40 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at 1.70, 0.86, 3.07: 37 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at 4.30, 0.41, 3.01: 40 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at 4.30, 0.86, 3.01: 37 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at 6.90, 0.41, 3.22: 40 cm over the surface
FLOAT   shot 1 t=3.98  a 2.59 x 0.08 x 0.34 m prop at 6.90, 0.86, 3.22: 37 cm over the surface
FLOAT   shot 1 t=3.98  a 0.58 x 0.06 x 0.60 m prop at 11.60, 0.76, -3.30: 6 cm over the surface
REACH   shot 1 t=5.48  c1: the right hand stops 6 cm short of what it was sent to touch (at 8.42, 0.78, -3.80): move the actor closer
REACH   shot 1 t=7.73  c2: the right hand stops 8 cm short of what it was sent to touch (at 10.31, 0.78, -3.42): move the actor closer
LIMB    shot 1 t=8.48  c1: the right arm passes through a cylinder at 8.36, 0.86, -3.89
FLOAT   shot 2 t=9.38  a 0.80 x 1.29 x 0.61 m prop at -1.46, 1.01, 0.80: 101 cm over the surface
BLOCK   shot 2 t=9.38  something 10.05 m from the camera hides the aim point (13.38 m away) at 0.96, 3.69, -0.07
TIGHT   shot 2 t=11.63  man's head fills 46% of the frame's width (camera 3.51 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
BLOCK   shot 3 t=13.70  something 14.18 m from the camera hides the aim point (19.33 m away) at 0.37, 4.98, 1.47
FEET    shot 4 t=19.00  local: feet 4 cm above the surface (at 30.54, 1.04, -3.65)
TIGHT   shot 5 t=20.73  tudor's head fills 68% of the frame's width (camera 2.02 m away, fov 39): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 5 t=20.73  a 1.10 x 0.08 x 0.08 m prop at 0.25, 2.31, 0.20: 231 cm over the surface
FLOAT   shot 5 t=20.73  a 0.80 x 2.20 x 0.72 m prop at 1.18, 0.05, 0.54: 5 cm over the surface
FLOAT   shot 5 t=20.73  a 0.33 x 0.05 x 0.38 m prop at -1.21, 0.66, -2.64: 3 cm over the surface
SUNK    shot 5 t=20.73  a flat 0.03 x 0.04 x 0.12 m prop at 1.36, 1.88, -3.12: 5 cm under the surface it lies on [Mesh]
REACH   shot 5 t=21.23  tudor: the left hand stops 13 cm short of what it was sent to touch (at 0.37, 0.82, -1.18): move the actor closer
REACH   shot 5 t=24.73  tudor: the right hand stops 9 cm short of what it was sent to touch (at 0.75, 0.82, -1.09): move the actor closer
FEET    shot 6 t=25.58  deckhand: feet 116 cm above the surface (at 1.70, 1.16, 5.85)
LIMB    shot 6 t=25.58  mason: the left leg passes through a roundedbox at -7.90, 1.75, -3.68
LIMB    shot 6 t=25.58  mason: the right leg passes through a roundedbox at -7.98, 1.75, -3.91
FEET    shot 6 t=27.08  mason: arms or legs 5 cm into the surface (at -7.22, 1.43, -3.03)
TIGHT   shot 6 t=28.58  tudor33's head fills 47% of the frame's width (camera 3.22 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 6 t=29.33  deckhand: the right hand stops 40 cm short of what it was sent to touch (at 2.13, 1.40, 5.27): move the actor closer
BLOCK   shot 6 t=29.33  something 1.41 m from the camera hides the aim point (2.03 m away) at 0.02, 2.82, 1.78
REACH   shot 6 t=30.33  deckhand: the left hand stops 37 cm short of what it was sent to touch (at 1.28, 1.39, 5.25): move the actor closer
FEET    shot 7 t=31.26  sailA: feet 183 cm above the surface (at 3.10, 1.83, 9.00)
FEET    shot 7 t=31.26  sailB: feet 183 cm above the surface (at 4.60, 1.83, 9.00)
INSIDE  shot 7 t=32.26  sailA: the legs are inside a buffer at 3.10, 2.06, 9.05: walk round it, or move it
TIGHT   shot 7 t=34.51  dock's head fills 50% of the frame's width (camera 2.82 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 7 t=38.76  sailA: the right hand stops 168 cm short of what it was sent to touch (at 3.10, 2.57, 8.25): move the actor closer
REACH   shot 7 t=39.01  sailB: the left hand stops 172 cm short of what it was sent to touch (at 4.57, 2.56, 8.25): move the actor closer
FEET    shot 7 t=39.51  sailA: arms or legs 4 cm into the surface (at 2.93, 1.83, 8.73)
LIMB    shot 7 t=39.51  sailA: the right leg passes through a roundedbox at 3.25, 2.09, 8.91
LIMB    shot 7 t=39.76  sailB: the left leg passes through a roundedbox at 4.36, 2.08, 8.95
LIMB    shot 7 t=40.51  sailB: the right leg passes through a roundedbox at 4.58, 2.07, 9.00
LIMB    shot 7 t=40.76  sailA: the left leg passes through a roundedbox at 3.01, 1.96, 9.02
FEET    shot 7 t=41.01  dock: feet 4 cm above the surface (at 3.01, 1.44, -1.42)
FEET    shot 7 t=41.76  writer: feet 3 cm above the surface (at 4.77, 1.43, -1.77)
TIGHT   shot 7 t=42.01  writer's head fills 45% of the frame's width (camera 3.16 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 9 t=54.23  dock's head fills 66% of the frame's width (camera 2.29 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
```

## 032-hood-into-poison-gas

Camera (flightcheck):

```
0   0.00   3.14     22 /   23     1.084 / 2.020    0.056    0.09  2.16    2.93 s  SLIDE,PAN       deck: Morgan in his hood rides the cage down the
1   3.14   6.93     22 /   29     0.286 / 0.593    0.161    0.07  0.52    6.40 s  SLIDE           lake: the crib on Lake Erie, July 1916; the tunn
2   6.93  13.95    109 /  378     0.191 / 3.107    0.317    0.24  0.13   11.47 s  TURN,SLIDE,PAN  tunnel: gas catches fire and explodes; the surfa
3  13.95  18.82     11 /   18     0.246 / 1.136    0.072    0.13  0.81   15.40 s  SLIDE,PAN       demo: the officer remembers Morgan showing his h
4  18.82  31.79      9 /   30     0.441 / 1.385    0.038    0.15  0.08   28.83 s  SLIDE,PAN       deck: they send for him; he arrives; the man sta
5  31.79  35.57     11 /   12     0.161 / 0.546    0.080    0.12  0.03   33.80 s  SLIDE,PAN       tunnel: four in hoods walk in; a man still alive
6  35.57  40.70      9 /   10     0.085 / 0.587    0.007    0.16  0.01   37.40 s  SLIDE           deck: the watcher sees the cage come up with a s
7  40.70  52.86     14 /   16     0.167 / 0.358    0.050    0.08  0.10   45.10 s  SLIDE,PAN       reveal: the hood in a fire; smoke rises; air fro
8  52.86  62.60      8 /   18     0.199 / 1.999    0.021    0.08  0.03   55.80 s  SLIDE,PAN       deck: the crew, the survivor in a blanket, one m
```
Space (spatialcheck):

```
FEET    shot 0 t=0.02  mA: arms or legs 3 cm into the surface (at -0.31, -0.04, 0.17)
FLOAT   shot 0 t=0.02  a 0.12 x 0.26 x 0.12 m prop at 8.32, 0.75, -1.85: 5 cm over the surface
FEET    shot 0 t=0.52  fA: arms or legs 3 cm into the surface (at 0.42, -0.04, -0.55)
TIGHT   shot 0 t=0.77  mA's head fills 46% of the frame's width (camera 3.08 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
BLOCK   shot 1 t=5.66  something 88.83 m from the camera hides the aim point (145.34 m away) at 7.03, 9.71, -5.91
BLOCK   shot 1 t=5.91  something 69.79 m from the camera hides the aim point (118.55 m away) at 7.12, 9.42, 5.10
BLOCK   shot 1 t=6.16  something 71.65 m from the camera hides the aim point (90.09 m away) at 3.50, 4.62, -4.82
BLOCK   shot 1 t=6.41  something 53.26 m from the camera hides the aim point (63.53 m away) at 3.16, 4.72, 5.10
FEET    shot 2 t=6.95  top0: nothing under the feet (at -1.75, 24.01, 0.90)
FEET    shot 2 t=6.95  top1: nothing under the feet (at 1.75, 24.01, 0.80)
FEET    shot 2 t=6.95  top2: nothing under the feet (at 0.38, 24.01, 1.76)
FEET    shot 2 t=6.95  miner2: nothing under the feet (at -30.84, -0.52, -0.45)
LIMB    shot 2 t=6.95  miner1: the right leg passes through a roundedbox at -30.99, 0.09, 0.33
ACTOR   shot 2 t=6.95  miner1's hat is inside miner2's hat by 5 cm at -30.89, 1.56, 0.45: move one of them, or send the fall or walk another way
TIGHT   shot 2 t=6.95  miner1's head fills 47% of the frame's width (camera 2.59 m away, fov 44): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 2 t=6.95  a 0.06 x 0.40 x 0.06 m prop at 3.40, 2.00, -1.17: 200 cm over the surface
FLOAT   shot 2 t=6.95  a 0.12 x 0.26 x 0.12 m prop at -7.40, 1.28, -1.25: 124 cm over the surface
FLOAT   shot 2 t=6.95  a 0.12 x 0.26 x 0.12 m prop at -19.00, 1.28, -1.25: 121 cm over the surface
FLOAT   shot 2 t=6.95  a 0.14 x 0.14 x 0.13 m prop at 1.46, 4.33, -1.46: 162 cm over the surface
FLOAT   shot 2 t=6.95  a 0.14 x 0.14 x 0.13 m prop at 1.46, 8.73, -1.46: 82 cm over the surface
FLOAT   shot 2 t=6.95  a 0.14 x 0.14 x 0.13 m prop at 1.46, 17.53, -1.46: 182 cm over the surface
FLOAT   shot 2 t=6.95  a 0.14 x 0.14 x 0.13 m prop at 1.46, 21.93, -1.46: 102 cm over the surface
FEET    shot 2 t=7.20  miner2: feet 8 cm into the surface (at -30.67, 0.01, -0.33)
FEET    shot 2 t=8.95  miner1: nothing under the feet (at -31.01, -0.74, 0.34)
HIDDEN  shot 2 t=9.95  top0 (mid-frame) is hidden behind a plane 22.77 m from the camera, at -1.81, 24.00, 0.92
HIDDEN  shot 2 t=9.95  top1 (mid-frame) is hidden behind a roundedbox 22.30 m from the camera, at 1.52, 23.29, 0.81
HIDDEN  shot 2 t=9.95  top2 (mid-frame) is hidden behind a plane 20.41 m from the camera, at 0.07, 21.53, 1.60
HIDDEN  shot 2 t=11.45  resA (mid-frame) is hidden behind a plane 2.73 m from the camera, at -1.60, 3.52, 0.13
HIDDEN  shot 2 t=11.45  resB (mid-frame) is hidden behind a plane 2.55 m from the camera, at -1.60, 3.21, -0.12
BLOCK   shot 2 t=11.45  something 2.38 m from the camera hides the aim point (5.20 m away) at -1.60, 3.10, 0.19
LIMB    shot 2 t=12.45  resA: the left leg passes through a roundedbox at -0.25, 0.09, -0.34
FEET    shot 2 t=13.20  resA: feet 3 cm above the surface (at -1.01, 0.04, -0.18)
FEET    shot 2 t=13.20  resB: feet 3 cm above the surface (at -0.27, 0.04, -1.03)
FEET    shot 2 t=13.45  resA: arms or legs 7 cm into the surface (at -1.23, 0.01, -0.18)
ACTOR   shot 3 t=14.22  fire1's hat is inside fire2's head by 21 cm at 3.47, 1.54, 0.33: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=14.22  lady's head is inside boy's hat by 12 cm at 0.37, 1.33, 0.37: move one of them, or send the fall or walk another way
TIGHT   shot 3 t=14.22  officer's head fills 52% of the frame's width (camera 3.31 m away, fov 32): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 3 t=14.22  a 0.28 x 0.40 x 0.24 m prop at 5.04, 4.04, 3.00: nothing under it
FLOAT   shot 3 t=14.22  a 0.28 x 0.40 x 0.24 m prop at 4.57, 3.90, 2.25: 390 cm over the surface
FLOAT   shot 3 t=14.22  a 0.28 x 0.40 x 0.24 m prop at 4.11, 3.76, 1.49: 372 cm over the surface
FLOAT   shot 3 t=14.22  a 0.28 x 0.40 x 0.24 m prop at 3.64, 3.65, 0.73: 357 cm over the surface
FLOAT   shot 3 t=14.22  a 0.28 x 0.40 x 0.24 m prop at 3.18, 3.57, -0.03: 124 cm over the surface
FLOAT   shot 3 t=14.22  a 0.28 x 0.40 x 0.24 m prop at 2.71, 3.52, -0.78: 75 cm over the surface
FLOAT   shot 3 t=14.22  a 0.28 x 0.40 x 0.24 m prop at 2.25, 3.50, -1.54: 74 cm over the surface
FLOAT   shot 3 t=14.22  a 0.28 x 0.40 x 0.24 m prop at 1.32, 3.57, -3.05: 169 cm over the surface
FLOAT   shot 3 t=14.22  a 0.28 x 0.40 x 0.24 m prop at 0.39, 3.76, -4.57: 376 cm over the surface
FLOAT   shot 3 t=14.22  a 0.28 x 0.40 x 0.24 m prop at -0.07, 3.90, -5.33: 372 cm over the surface
FLOAT   shot 3 t=14.22  a 0.28 x 0.40 x 0.24 m prop at -0.54, 4.04, -6.08: 386 cm over the surface
SEAT    shot 4 t=19.09  r1: sits 11 cm above the seat (at -4.30, 0.13, 3.75)
SEAT    shot 4 t=19.09  r2: sits 11 cm above the seat (at -5.55, 0.13, 2.85)
ACTOR   shot 4 t=19.09  police's hat is inside runner's hat by 10 cm at 4.00, 1.58, 4.41: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=19.09  r1's hat is inside helper's hat by 6 cm at -4.26, 1.14, 3.89: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=19.09  v1's hat is inside v2's head by 3 cm at 5.59, 1.63, 2.03: move one of them, or send the fall or walk another way
FEET    shot 4 t=20.84  runner: arms or legs 4 cm above the surface (at 7.63, 0.04, 3.68)
REACH   shot 4 t=28.09  helper: the right hand stops 17 cm short of what it was sent to touch (at -4.04, 0.62, 3.52): move the actor closer
ACTOR   shot 4 t=30.09  police's head is inside v1's hat by 14 cm at 4.01, 1.33, 4.43: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=30.34  police's hat is inside v2's hat by 3 cm at 4.00, 1.58, 4.41: move one of them, or send the fall or walk another way
FEET    shot 4 t=31.34  mB: nothing under the feet (at 1.41, -0.30, 4.48)
FEET    shot 5 t=31.81  vE: arms or legs 3 cm into the surface (at -4.91, -0.05, 0.38)
FEET    shot 5 t=31.81  vF: arms or legs 3 cm into the surface (at -4.51, -0.05, -0.40)
LIMB    shot 5 t=31.81  mD: the right leg passes through a roundedbox at -6.38, 0.09, 0.32
LIMB    shot 5 t=31.81  vE: the right leg passes through a roundedbox at -4.90, 0.08, 0.31
LIMB    shot 5 t=31.81  vF: the left leg passes through a roundedbox at -4.86, 0.09, -0.33
SEAT    shot 5 t=31.81  alive: sits 8 cm above the seat (at -10.30, 0.13, 0.88)
FEET    shot 5 t=32.06  mD: arms or legs 6 cm into the surface (at -6.88, -0.03, 0.36)
FEET    shot 5 t=32.81  fD: arms or legs 5 cm into the surface (at -7.56, -0.01, -0.45)
REACH   shot 5 t=35.06  mD: the left hand stops 23 cm short of what it was sent to touch (at -9.93, 0.74, 0.67): move the actor closer
SEAT    shot 6 t=35.84  surv: sits 12 cm above the seat (at 0.38, -8.04, 0.18)
FEET    shot 6 t=37.59  vC: arms or legs 3 cm into the surface (at -0.47, -0.56, -0.18)
FEET    shot 6 t=37.84  watcher: feet 3 cm above the surface (at -1.96, 0.03, 0.85)
REACH   shot 6 t=38.09  vC: the right hand stops 35 cm short of what it was sent to touch (at 0.01, 0.81, 0.08): move the actor closer
FEET    shot 7 t=40.97  ff: arms or legs 4 cm into the surface (at 0.56, 0.27, 0.68)
FLOAT   shot 7 t=46.72  a 0.05 x 0.05 x 0.05 m prop at 0.41, 0.37, 1.33: 7 cm over the surface
FLOAT   shot 7 t=46.72  a 0.04 x 0.04 x 0.04 m prop at 0.05, 0.57, 1.20: 26 cm over the surface
FLOAT   shot 7 t=46.72  a 0.05 x 0.05 x 0.05 m prop at -0.34, 0.42, 1.56: 11 cm over the surface
FLOAT   shot 7 t=46.72  a 0.03 x 0.03 x 0.03 m prop at 0.54, 0.64, 0.96: 32 cm over the surface
FLOAT   shot 7 t=46.72  a 0.05 x 0.05 x 0.05 m prop at -0.26, 0.38, 0.88: 7 cm over the surface
FLOAT   shot 7 t=46.72  a 0.03 x 0.03 x 0.03 m prop at 1.78, 0.39, 0.72: 8 cm over the surface
FLOAT   shot 7 t=46.72  a 0.05 x 0.05 x 0.05 m prop at -0.37, 0.44, 0.60: 12 cm over the surface
FLOAT   shot 7 t=46.72  a 0.05 x 0.05 x 0.05 m prop at 1.25, 0.53, 0.91: 21 cm over the surface
FLOAT   shot 7 t=46.72  a 0.04 x 0.04 x 0.04 m prop at 0.05, 0.46, 1.27: 16 cm over the surface
FLOAT   shot 7 t=46.72  a 0.05 x 0.05 x 0.05 m prop at 1.04, 0.50, 1.14: 20 cm over the surface
FLOAT   shot 7 t=46.72  a 0.05 x 0.05 x 0.05 m prop at 0.38, 0.40, 0.68: 8 cm over the surface
FLOAT   shot 7 t=46.72  a 0.04 x 0.04 x 0.04 m prop at 0.15, 0.54, 0.36: 22 cm over the surface
FLOAT   shot 7 t=46.72  a 0.05 x 0.05 x 0.05 m prop at 0.54, 0.66, 0.76: 35 cm over the surface
FLOAT   shot 7 t=46.72  a 0.05 x 0.05 x 0.05 m prop at 0.02, 0.60, 1.64: 29 cm over the surface
LIMB    shot 7 t=47.97  ff: the right leg passes through a sphere at 0.46, 0.46, 0.72
TIGHT   shot 7 t=48.47  ff's head fills 46% of the frame's width (camera 2.96 m away, fov 40): pull back or widen (25-40% is a Ricks close-up)
LIMB    shot 7 t=49.97  ff: the left leg passes through a sphere at 0.63, 0.60, 0.79
INSIDE  shot 8 t=53.13  s9: the legs are inside a roundedbox at -3.00, 0.24, 3.35: walk round it, or move it
SEAT    shot 8 t=53.13  more: sits 11 cm above the seat (at 0.38, -29.88, 0.18)
FEET    shot 8 t=55.63  vD: arms or legs 3 cm into the surface (at -0.47, -30.04, -0.18)
ACTOR   shot 8 t=60.13  fC's hat is inside v9's hat by 3 cm at 2.08, 1.63, 3.33: move one of them, or send the fall or walk another way
REACH   shot 8 t=60.88  vD: the right hand stops 32 cm short of what it was sent to touch (at 0.01, 0.79, 0.09): move the actor closer
ACTOR   shot 8 t=60.88  vD's head is inside more's hat by 4 cm at -0.31, 1.31, 0.04: move one of them, or send the fall or walk another way
```

## 033-water-cannon-sand-wall

Camera (flightcheck):

```
1   3.34  14.95     21 /  298     0.125 / 0.745    0.063    0.45  0.16    4.83 s  TURN,SLIDE,PAN  canal: the sand wall across the water
3  20.06  25.83      9 /   10     0.188 / 0.460    0.080    0.09  0.03   21.97 s  SLIDE,PAN       meeting: "That's a wall. You want to use water?"
5  29.92  34.57     10 /   10     0.231 / 0.320    0.011    0.34  0.04   30.10 s  PAN             canal: the crossing
6  34.57  37.07     37 /   91     0.308 / 0.955    0.167    0.14  1.74   36.90 s  TURN,SLIDE,PAN  meeting (memory): the model wall standing tall
7  37.07  43.77      8 / 3702     0.091 / 0.276    0.047    0.35  0.31   38.13 s  TURN            canal: water washes the sand away
8  43.77  55.85      7 /   12     0.239 / 0.547    0.090    0.09  0.03   52.43 s  SLIDE,PAN       reveal: the river bend, its bank undercut and sl
```
Space (spatialcheck):

```
ACTOR   shot 0 t=0.02  officer's hat is inside o2's hat by 4 cm at 1.38, 1.52, -0.67: move one of them, or send the fall or walk another way
REACH   shot 0 t=0.52  youssef: the right hand stops 7 cm short of what it was sent to touch (at -1.02, 1.16, -0.21): move the actor closer
FLOAT   shot 1 t=3.61  a 0.16 x 0.96 x 0.25 m prop at -0.02, 9.90, 0.02: nothing under it
FLOAT   shot 1 t=3.61  a 0.16 x 0.40 x 0.25 m prop at -0.02, 1.20, 0.02: 120 cm over the surface
FLOAT   shot 1 t=3.61  a 1.70 x 1.70 x 1.70 m prop at 0.00, 0.35, 0.00: 35 cm over the surface
FLOAT   shot 1 t=3.61  a 0.16 x 0.40 x 0.25 m prop at -0.02, 0.05, 13.02: 5 cm over the surface
LIMB    shot 2 t=15.22  worker: the left leg passes through a tube at -0.91, 0.27, 2.43
REACH   shot 2 t=15.22  worker: the left hand stops 13 cm short of what it was sent to touch (at -0.91, 1.00, 1.69): move the actor closer
REACH   shot 2 t=15.22  worker: the right hand stops 15 cm short of what it was sent to touch (at -0.85, 0.99, 1.74): move the actor closer
ACTOR   shot 4 t=26.10  c3's head is inside aide's head by 29 cm at 1.79, 1.33, -1.72: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=26.60  chief's hat is inside aide's head by 6 cm at 0.16, 1.52, -1.71: move one of them, or send the fall or walk another way
REACH   shot 4 t=26.85  aide: the right hand stops 15 cm short of what it was sent to touch (at 0.48, 0.85, -1.27): move the actor closer
INSIDE  shot 5 t=30.19  b00: the legs are inside a lathe at -16.55, 0.32, -5.98: walk round it, or move it
SEAT    shot 5 t=30.19  b00: sinks 21 cm into the seat (at -16.55, 0.41, -5.98)
SEAT    shot 5 t=30.19  b01: sinks 21 cm into the seat (at -17.45, 0.41, -5.98)
INSIDE  shot 5 t=30.19  b02: the legs are inside a lathe at -16.55, 0.33, -4.78: walk round it, or move it
SEAT    shot 5 t=30.19  b02: sinks 20 cm into the seat (at -16.55, 0.42, -4.78)
SEAT    shot 5 t=30.19  b10: sits 9 cm above the seat (at -9.05, 0.43, -5.08)
SEAT    shot 5 t=30.19  b11: sits 9 cm above the seat (at -9.95, 0.43, -5.08)
SEAT    shot 5 t=30.19  b12: sits 9 cm above the seat (at -9.05, 0.43, -3.88)
SEAT    shot 5 t=30.19  b20: sits 9 cm above the seat (at 9.45, 0.48, -4.18)
SEAT    shot 5 t=30.19  b21: sits 9 cm above the seat (at 8.55, 0.48, -4.18)
SEAT    shot 5 t=30.19  b22: sits 9 cm above the seat (at 9.45, 0.46, -2.98)
REACH   shot 5 t=30.19  crew0: the right hand stops 9 cm short of what it was sent to touch (at 17.32, 1.62, -5.73): move the actor closer
REACH   shot 5 t=30.19  crew1: the right hand stops 9 cm short of what it was sent to touch (at -17.01, 1.59, -6.61): move the actor closer
ACTOR   shot 5 t=30.19  b01's head is inside crew1's body by 12 cm at -17.45, 1.08, -6.04: move one of them, or send the fall or walk another way
INSIDE  shot 5 t=30.44  b01: the legs are inside a lathe at -17.45, 0.33, -6.88: walk round it, or move it
ACTOR   shot 5 t=30.44  b02's hat is inside crew1's body by 17 cm at -16.55, 1.32, -5.73: move one of them, or send the fall or walk another way
REACH   shot 5 t=30.69  crew1: the left hand stops 9 cm short of what it was sent to touch (at -15.74, 1.57, -7.05): move the actor closer
TANGENT shot 5 t=30.69  in the picture crew1's foot is on b10's head (6.9 m apart in depth): move one of them, or the camera
TANGENT shot 5 t=30.69  in the picture crew1's foot is on b11's head (6.1 m apart in depth): move one of them, or the camera
REACH   shot 5 t=30.94  crew0: the left hand stops 9 cm short of what it was sent to touch (at 15.09, 1.62, -6.58): move the actor closer
TANGENT shot 5 t=31.19  in the picture crew1's foot is on b12's head (5.1 m apart in depth): move one of them, or the camera
TANGENT shot 5 t=31.44  in the picture b02's foot is on b10's head (7.6 m apart in depth): move one of them, or the camera
TANGENT shot 5 t=31.94  in the picture b01's foot is on b10's head (8.6 m apart in depth): move one of them, or the camera
TANGENT shot 5 t=32.19  in the picture b00's foot is on b10's head (7.6 m apart in depth): move one of them, or the camera
TANGENT shot 5 t=32.19  in the picture b00's foot is on b11's head (6.7 m apart in depth): move one of them, or the camera
TANGENT shot 5 t=32.19  in the picture b01's foot is on b11's head (7.6 m apart in depth): move one of them, or the camera
TANGENT shot 5 t=32.19  in the picture b02's foot is on b12's head (7.6 m apart in depth): move one of them, or the camera
HIDDEN  shot 5 t=32.69  b12 (mid-frame) is hidden behind a cylinder 26.01 m from the camera, at -8.21, 1.32, -10.88
TANGENT shot 5 t=34.44  in the picture b10's foot is on crew1's head (5.5 m apart in depth): move one of them, or the camera
TIGHT   shot 6 t=34.84  officer's head fills 60% of the frame's width (camera 2.48 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
BLOCK   shot 6 t=36.34  something 0.87 m from the camera hides the aim point (1.37 m away) at 0.30, 1.20, -0.46
FEET    shot 7 t=42.84  officer: feet 4 cm above the surface (at 3.41, 0.62, -8.72)
FLOAT   shot 8 t=44.04  a 0.27 x 0.00 x 0.29 m prop at -2.55, 0.44, -1.27: 42 cm over the surface
FLOAT   shot 8 t=44.04  a 0.14 x 0.00 x 0.16 m prop at -2.76, 0.44, -0.73: 46 cm over the surface
FLOAT   shot 8 t=44.04  a 0.11 x 0.00 x 0.13 m prop at -3.77, 0.44, -0.80: 47 cm over the surface
FLOAT   shot 8 t=44.04  a 0.04 x 0.00 x 0.03 m prop at -0.19, 0.44, -2.84: 48 cm over the surface
FLOAT   shot 8 t=44.04  a 0.07 x 0.00 x 0.06 m prop at -0.45, 0.44, -3.82: 48 cm over the surface
FLOAT   shot 8 t=44.04  a 0.18 x 0.00 x 0.16 m prop at -0.78, 0.44, -2.74: 45 cm over the surface
FLOAT   shot 8 t=44.04  a 0.22 x 0.00 x 0.19 m prop at -1.24, 0.44, -3.64: 45 cm over the surface
FLOAT   shot 8 t=44.04  a 0.31 x 0.00 x 0.29 m prop at -1.34, 0.44, -2.52: 42 cm over the surface
FLOAT   shot 8 t=44.04  a 0.38 x 0.00 x 0.37 m prop at -1.83, 0.44, -2.18: 40 cm over the surface
FLOAT   shot 8 t=44.04  a 0.36 x 0.00 x 0.37 m prop at -2.24, 0.44, -1.76: 40 cm over the surface
FLOAT   shot 8 t=44.29  a 0.19 x 0.00 x 0.22 m prop at -3.64, 0.44, -1.26: 45 cm over the surface
FLOAT   shot 8 t=44.79  a 0.22 x 0.00 x 0.25 m prop at -3.57, 0.44, -1.43: 41 cm over the surface
FLOAT   shot 8 t=45.54  a 0.20 x 0.00 x 0.23 m prop at -3.62, 0.44, -1.32: 44 cm over the surface
FLOAT   shot 8 t=46.29  a 0.18 x 0.00 x 0.20 m prop at -3.66, 0.44, -1.20: 45 cm over the surface
```

## 034-drank-bacteria-to-prove-it

Space (spatialcheck):

```
REACH   shot 2 t=14.32  warren: the right hand stops 19 cm short of what it was sent to touch (at -1.06, 0.84, -1.30): move the actor closer
TIGHT   shot 4 t=23.63  marshall's head fills 45% of the frame's width (camera 3.15 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 5 t=28.58  sceptic: the right hand stops 18 cm short of what it was sent to touch (at -1.89, 1.52, -1.13): move the actor closer
TIGHT   shot 7 t=38.41  marshall's head fills 49% of the frame's width (camera 2.92 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
INSIDE  shot 8 t=41.26  marshall: the legs are inside a roundedbox at -0.12, 0.24, -1.30: walk round it, or move it
ACTOR   shot 8 t=41.76  marshall's head is inside scopist's hat by 8 cm at -0.09, 1.34, -1.19: move one of them, or send the fall or walk another way
TIGHT   shot 8 t=42.76  scopist's head fills 45% of the frame's width (camera 3.69 m away, fov 33): pull back or widen (25-40% is a Ricks close-up)
```

## 035-free-flights-sank-hoover

Camera (flightcheck):

```
1   3.04   6.66     12 /   13     0.221 / 0.375    0.189    0.12  0.22    5.43 s  SLIDE,PAN       factory: 1992, stock it wanted to shift
2   6.66  15.57      2 /    3     0.387 / 0.583    0.009    0.26  0.14   13.70 s  SLIDE,PAN       shop: tickets on the deal; a hundred pounds; Eur
3  15.57  26.73     18 /   24     0.352 / 0.571    0.036    0.66  0.52   16.23 s  SLIDE,PAN       street: he reads the poster, works it out, says
4  26.73  30.64     14 /   22     0.647 / 1.449    0.089    1.56  0.06   29.10 s  SLIDE,PAN       factory: orders, seven days a week
5  30.64  37.61     15 /   44     1.015 / 2.823    0.034    0.39  0.22   33.10 s  SLIDE,PAN       street: still boxed, in the classified ads; he p
6  37.61  47.08      4 /    4     0.536 / 0.826    0.021    0.04  0.18   41.73 s  SLIDE,PAN       office: letters pour in; complaints about paperw
7  47.08  56.29      5 /    7     0.397 / 0.664    0.212    0.47  0.14   50.13 s  SLIDE,PAN       reveal: the offer outweighs the purchase
```
Space (spatialcheck):

```
REACH   shot 0 t=0.02  q0: the left hand stops 23 cm short of what it was sent to touch (at 0.40, 1.07, 0.10): move the actor closer
FLOAT   shot 0 t=0.02  a 0.90 x 0.90 x 0.08 m prop at 4.60, 3.95, 12.66: 395 cm over the surface
FLOAT   shot 0 t=0.02  a 2.60 x 0.70 x 0.00 m prop at 3.60, 4.25, 6.00: nothing under it
TIGHT   shot 0 t=1.02  q0's head fills 51% of the frame's width (camera 3.16 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 1 t=3.31  a 2.80 x 1.29 x 0.08 m prop at -0.20, 3.80, -11.70: 380 cm over the surface
FLOAT   shot 1 t=3.31  a 1.00 x 1.00 x 0.08 m prop at -6.00, 5.50, -11.86: nothing under it
FEET    shot 1 t=6.31  man: feet 3 cm above the surface (at 0.12, 0.03, 1.63)
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at -4.80, 3.47, -0.80: 347 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at -4.40, 3.45, -0.80: 345 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at -4.00, 3.43, -0.80: 343 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at -3.60, 3.40, -0.80: 340 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at -3.20, 3.38, -0.80: 338 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at -2.80, 3.36, -0.80: 336 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at -2.40, 3.35, -0.80: 335 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at -2.00, 3.33, -0.80: 333 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at -1.60, 3.32, -0.80: 332 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at -1.20, 3.31, -0.80: 331 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at -0.80, 3.30, -0.80: 330 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at -0.40, 3.29, -0.80: 329 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 0.00, 3.29, -0.80: 329 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 0.40, 3.29, -0.80: 329 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 0.80, 3.29, -0.80: 329 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 1.20, 3.30, -0.80: 330 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 1.60, 3.31, -0.80: 331 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 2.00, 3.32, -0.80: 332 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 2.40, 3.33, -0.80: 333 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 2.80, 3.35, -0.80: 335 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 3.20, 3.36, -0.80: 336 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 3.60, 3.38, -0.80: 338 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 4.00, 3.40, -0.80: 340 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 4.40, 3.43, -0.80: 262 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 4.80, 3.45, -0.80: 264 cm over the surface
FLOAT   shot 2 t=6.93  a 0.30 x 0.28 x 0.00 m prop at 5.20, 3.47, -0.80: 347 cm over the surface
REACH   shot 2 t=7.43  rep: the right hand stops 47 cm short of what it was sent to touch (at -1.38, 1.08, -1.68): move the actor closer
FLOAT   shot 2 t=7.93  a 0.41 x 0.21 x 0.06 m prop at -1.60, 1.09, -1.26: 22 cm over the surface
FEET    shot 2 t=15.43  asst: feet 4 cm above the surface (at -2.69, 0.04, -2.35)
FEET    shot 3 t=15.84  rep: feet 13 cm above the surface (at 2.25, 0.13, -1.36)
FEET    shot 3 t=23.84  shopper: feet 3 cm above the surface (at -0.52, 0.15, 1.48)
REACH   shot 4 t=27.00  w2: the right hand stops 37 cm short of what it was sent to touch (at 70.39, 1.10, -0.40): move the actor closer
SEAT    shot 5 t=30.91  neigh: sits 20 cm above the seat (at 17.20, 0.22, -3.35)
REACH   shot 6 t=40.88  clerk: the left hand stops 8 cm short of what it was sent to touch (at -0.69, 0.91, -1.65): move the actor closer
LIMB    shot 6 t=43.63  clerk: the right arm passes through a cylinder at -1.10, 0.95, -2.28
FEET    shot 6 t=44.13  boss: feet 3 cm above the surface (at 2.73, 0.03, -2.77)
```

## 036-bridge-too-flat

Camera (flightcheck):

```
0   0.00   3.81      3 /    4     0.367 / 0.767    0.013    0.03  0.31    1.93 s  SLIDE,PAN       arch: Brunel has the wedges knocked out; the fra
1   3.81  11.76     14 /   18     0.118 / 0.391    0.119    0.04  0.04    9.83 s  SLIDE           river: the 1830s, a barge, the gentle slope
2  11.76  21.63     30 /   59     0.296 / 1.955    0.164    0.11  0.11   13.57 s  TURN,SLIDE,PAN  river: Brunel built two wide flat arches
4  25.20  30.96     11 / 4711     0.051 / 1.550    0.052    0.01  0.26   28.97 s  TURN,SLIDE      river: from the bank, the timber still there
5  30.96  40.56      7 /   10     0.501 / 1.670    0.057    0.07  0.06   33.83 s  SLIDE,PAN       arch: he had quietly lowered it; a thin gap; it
7  47.69  55.65     14 /   14     0.121 / 0.209    0.060    0.06  0.15   54.73 s  PAN             reveal: the bricks squeeze, the ends push out, t
```
Space (spatialcheck):

```
FEET    shot 0 t=0.02  brunel: nothing under the feet (at -34.90, 5.27, 5.37)
LIMB    shot 0 t=0.02  navvy: the right leg passes through a box at -33.18, 5.56, 4.22
FEET    shot 1 t=4.08  bargeman: feet 8 cm above the surface (at -8.73, 0.84, -13.98)
FEET    shot 1 t=4.08  navvy: arms or legs 8 cm above the surface (at 80.85, 10.94, 2.18)
INSIDE  shot 1 t=4.08  bargeman: the legs are inside a roundedbox at -8.70, 1.07, -13.56: walk round it, or move it
REACH   shot 1 t=4.08  bargeman: the left hand stops 33 cm short of what it was sent to touch (at -8.39, 1.65, -14.44): move the actor closer
LIMB    shot 1 t=4.08  surveyor: the left leg passes through a box at 78.52, 11.19, -1.12
FEET    shot 1 t=4.83  surveyor: feet 3 cm above the surface (at 78.50, 10.95, -1.17)
BLOCK   shot 2 t=21.53  something 57.02 m from the camera hides the aim point (86.76 m away) at 35.62, 6.96, 4.96
FLOAT   shot 3 t=21.90  a 1.30 x 2.00 x 0.00 m prop at -2.60, 1.00, -3.60: nothing under it
FLOAT   shot 3 t=21.90  a 1.30 x 2.00 x 0.00 m prop at 2.60, 1.00, -3.60: nothing under it
ACTOR   shot 4 t=25.47  chair's hat is inside d1's hat by 31 cm at -52.00, 2.68, 17.20: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=25.47  chair's hat is inside d2's hat by 31 cm at -52.00, 2.68, 17.20: move one of them, or send the fall or walk another way
FLOAT   shot 7 t=52.21  a 1.11 x 0.32 x 0.32 m prop at -2.11, 1.04, 0.90: 69 cm over the surface
FLOAT   shot 7 t=52.21  a 1.11 x 0.32 x 0.32 m prop at 2.11, 1.04, 0.90: 69 cm over the surface
```

## 037-balloon-over-border

Camera (flightcheck):

```
1   3.18  11.02     12 /   27     0.635 / 2.710    0.310    0.36  0.54    5.10 s  SLIDE,PAN       town: 1978, two families, four children, a guard
2  11.02  14.54     12 /   16     0.256 / 0.368    0.070    0.06  0.72   14.27 s  SLIDE,PAN       night: the first design cannot lift them
3  14.54  20.49     17 /   20     0.193 / 0.329    0.020    0.17  0.17   18.50 s  PAN             workshop: what if we come down on the wrong side
4  20.49  26.97     45 /   75     3.226 / 8.431    0.127    9.17  1.20   20.67 s  TURN,SLIDE,PAN  night: July 1979, the Strelzyks come down short
5  26.97  29.95     19 /   20     0.239 / 0.644    0.026    0.17  0.03   28.53 s  SLIDE,PAN       workshop: the Wetzels join again; a bigger ballo
6  29.95  37.79     34 /  107     2.345 / 6.056    0.059    0.08  2.33   33.53 s  TURN,SLIDE,PAN  night: September, all eight aboard; over the bor
7  37.79  45.63     24 /   28     0.103 / 0.593    0.087    1.30  0.02   38.17 s  SLIDE,PAN       landing: down hard in the dark; police; the West
8  45.63  54.56      8 /   19     0.220 / 0.834    0.089    0.05  0.53   48.80 s  SLIDE,PAN       reveal: hot air is lighter; a bigger balloon lif
```
Space (spatialcheck):

```
TIGHT   shot 0 t=0.02  gun1's head fills 56% of the frame's width (camera 2.68 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 0 t=0.02  a 0.36 x 0.39 x 0.24 m prop at 1.30, 1.27, -2.74: 127 cm over the surface
FLOAT   shot 0 t=0.02  a 0.20 x 0.02 x 0.02 m prop at 3.90, 1.01, -2.58: 15 cm over the surface
REACH   shot 0 t=2.02  gun1: the right hand stops 8 cm short of what it was sent to touch (at 0.04, 0.80, -0.88): move the actor closer
LIMB    shot 1 t=3.45  pet: the left leg passes through a box at -5.16, 0.12, 2.99
LIMB    shot 1 t=3.45  pet: the right leg passes through a box at -5.34, 0.12, 3.01
LIMB    shot 1 t=3.45  gun: the left leg passes through a box at 4.24, 0.12, 2.99
LIMB    shot 1 t=3.45  gun: the right leg passes through a box at 4.06, 0.12, 3.01
TANGENT shot 1 t=3.45  in the picture gu2's foot is on pet's head (101.1 m apart in depth): move one of them, or the camera
HIDDEN  shot 1 t=3.45  gu2 (mid-frame) is hidden behind a roundedbox 11.16 m from the camera, at -5.82, 1.58, -1.00
TANGENT shot 1 t=3.70  in the picture gu1's foot is on dor's head (102.1 m apart in depth): move one of them, or the camera
HIDDEN  shot 1 t=4.95  gu1 (mid-frame) is hidden behind a plane 105.56 m from the camera, at 9.23, 1.34, -95.50
FEET    shot 1 t=7.45  gun: feet 10 cm into the surface (at 4.14, 0.02, 2.88)
FEET    shot 1 t=7.70  pw: feet 3 cm above the surface (at 0.30, 0.04, 4.42)
TANGENT shot 1 t=7.70  in the picture gu2's foot is on fra's head (102.4 m apart in depth): move one of them, or the camera
BLOCK   shot 1 t=10.20  something 39.33 m from the camera hides the aim point (48.35 m away) at 6.46, 6.76, -100.40
FEET    shot 2 t=11.29  p3: feet 3 cm above the surface (at -1.10, 0.01, 2.93)
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 442.00, 1.95, -37.40: 197 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 451.00, 1.95, -30.40: 197 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 460.00, 1.95, -23.40: 197 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 469.00, 1.95, -16.40: 197 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 478.00, 1.95, -9.40: 197 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 442.00, 1.95, -2.40: 197 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 451.00, 1.95, 4.60: 197 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 460.00, 1.95, 11.60: 197 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 469.00, 1.95, 18.60: 87 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 478.00, 1.95, 25.60: 197 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 442.00, 1.95, 32.60: 34 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 451.00, 1.95, 39.60: 197 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 460.00, 1.95, 46.60: 197 cm over the surface
FLOAT   shot 2 t=11.29  a 0.60 x 0.50 x 0.05 m prop at 469.00, 1.95, 53.60: 50 cm over the surface
FEET    shot 2 t=12.04  g3: feet 3 cm above the surface (at 0.98, 0.01, 3.02)
REACH   shot 3 t=16.06  dor4: the left hand stops 31 cm short of what it was sent to touch (at 3.11, 1.49, -0.35): move the actor closer
TIGHT   shot 3 t=18.56  dor4's head fills 46% of the frame's width (camera 3.06 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
FEET    shot 3 t=20.06  ptr4: feet 3 cm above the surface (at 4.02, 0.03, -0.15)
FEET    shot 4 t=25.51  jDor: feet 4 cm above the surface (at 258.16, 0.10, 0.40)
FEET    shot 4 t=26.01  jAnd: feet 9 cm above the surface (at 257.33, 0.07, 0.89)
LIMB    shot 4 t=26.01  jPet: the right leg passes through a tube at 256.68, 0.55, 0.58
FEET    shot 4 t=26.26  jPet: feet 9 cm above the surface (at 256.46, 0.07, 0.87)
FEET    shot 4 t=26.26  jFra: feet 7 cm into the surface (at 257.70, 0.07, -0.07)
INSIDE  shot 4 t=26.26  jFra: the legs are inside a lathe at 257.70, 0.27, -0.09: walk round it, or move it
FEET    shot 5 t=27.49  gun6: feet 9 cm into the surface (at -3.23, 0.02, 0.12)
LIMB    shot 5 t=27.99  gun6: the left leg passes through a roundedbox at -2.69, 0.63, 0.57
FEET    shot 5 t=28.24  ptr6: feet 7 cm into the surface (at -3.29, 0.01, 0.26)
LIMB    shot 5 t=28.24  gun6: the right leg passes through a roundedbox at -2.52, 0.30, 1.13
LIMB    shot 5 t=28.49  ptr6: the left leg passes through a roundedbox at -2.96, 0.19, 0.77
TANGENT shot 5 t=28.99  in the picture dor6's foot is on pet6's head (3.1 m apart in depth): move one of them, or the camera
REACH   shot 5 t=29.24  dor6: the left hand stops 10 cm short of what it was sent to touch (at 0.39, 0.76, -0.96): move the actor closer
FEET    shot 6 t=30.22  sPet: feet 5 cm above the surface (at 148.12, 0.03, 82.01)
FEET    shot 6 t=30.22  sGun: feet 5 cm above the surface (at 151.90, 0.03, 81.87)
FEET    shot 6 t=31.72  sAnd: feet 5 cm into the surface (at 150.34, 0.13, 79.40)
ACTOR   shot 7 t=38.81  nPet's head is inside nDor's right arm by 10 cm at -0.78, 1.33, 0.20: move one of them, or send the fall or walk another way
ACTOR   shot 7 t=38.81  nGun's head is inside nPtr's left arm by 11 cm at 0.71, 1.37, 0.20: move one of them, or send the fall or walk another way
FEET    shot 7 t=39.31  nPtr: feet 4 cm into the surface (at 0.67, 0.08, -0.39)
FEET    shot 7 t=39.31  nPet: feet 7 cm into the surface (at -0.72, 0.06, 0.28)
FEET    shot 7 t=39.56  nPw: feet 12 cm into the surface (at 0.26, 0.07, 0.64)
FEET    shot 7 t=39.56  nDor: arms or legs 11 cm into the surface (at -0.67, 0.07, -0.19)
FEET    shot 7 t=39.56  nAnd: feet 12 cm into the surface (at 0.28, 0.07, -0.60)
ACTOR   shot 7 t=39.56  o1's hat is inside o2's hat by 14 cm at 5.68, 1.55, 0.09: move one of them, or send the fall or walk another way
ACTOR   shot 7 t=39.81  nAndi's head is inside nPet's body by 27 cm at -0.32, 0.79, 0.62: move one of them, or send the fall or walk another way
FEET    shot 7 t=40.06  nPet: feet 8 cm above the surface (at -0.03, 0.06, 0.94)
FEET    shot 7 t=40.06  o1: feet 4 cm above the surface (at 5.35, 0.02, 0.45)
INSIDE  shot 7 t=40.06  o1: the body are inside a icosahedron at 5.39, 0.79, 0.41: walk round it, or move it
ACTOR   shot 7 t=40.06  nPw's body is inside nPet's left arm by 4 cm at 0.26, 0.46, 0.62: move one of them, or send the fall or walk another way
FEET    shot 7 t=40.31  nGun: feet 6 cm above the surface (at 1.14, 0.04, 1.12)
FEET    shot 7 t=40.56  o2: feet 3 cm above the surface (at 5.35, 0.01, 1.51)
INSIDE  shot 7 t=40.56  o2: the body are inside a icosahedron at 5.42, 0.79, 1.51: walk round it, or move it
FEET    shot 7 t=41.06  o2: feet 8 cm into the surface (at 4.41, 0.01, 1.81)
ACTOR   shot 7 t=41.06  nPet's head is inside nGun's head by 8 cm at 1.05, 1.34, 1.92: move one of them, or send the fall or walk another way
FEET    shot 7 t=41.81  o1: feet 6 cm into the surface (at 3.58, 0.01, 2.26)
ACTOR   shot 8 t=45.90  r0's head is inside r1's head by 15 cm at 4.10, 0.64, 0.19: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r0's head is inside r2's head by 8 cm at 4.10, 0.64, 0.19: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r0's head is inside r6's head by 20 cm at 4.10, 0.64, 0.19: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r0's head is inside r7's head by 6 cm at 4.10, 0.64, 0.19: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r1's head is inside r2's head by 4 cm at 4.28, 0.69, 0.19: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r1's head is inside r3's head by 13 cm at 4.28, 0.69, 0.19: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r1's head is inside r4's head by 3 cm at 4.28, 0.69, 0.19: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r1's head is inside r5's head by 3 cm at 4.28, 0.69, 0.19: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r1's head is inside r6's head by 13 cm at 4.28, 0.69, 0.19: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r1's head is inside r7's head by 25 cm at 4.28, 0.69, 0.19: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r2's head is inside r3's head by 13 cm at 3.99, 0.82, -0.09: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r2's head is inside r4's head by 36 cm at 3.99, 0.82, -0.09: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r2's head is inside r5's head by 18 cm at 3.99, 0.82, -0.09: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r2's head is inside r6's head by 35 cm at 3.99, 0.82, -0.09: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r2's head is inside r7's head by 8 cm at 3.99, 0.82, -0.09: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r3's head is inside r4's head by 24 cm at 4.41, 0.82, -0.08: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r3's head is inside r5's head by 32 cm at 4.41, 0.82, -0.08: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r3's head is inside r6's head by 8 cm at 4.41, 0.82, -0.08: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r3's head is inside r7's head by 35 cm at 4.41, 0.82, -0.08: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r4's head is inside r5's head by 32 cm at 4.14, 0.79, -0.17: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r4's head is inside r6's head by 20 cm at 4.14, 0.79, -0.17: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r4's head is inside r7's head by 12 cm at 4.14, 0.79, -0.17: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r5's head is inside r6's head by 6 cm at 4.28, 0.74, -0.18: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r5's head is inside r7's head by 16 cm at 4.28, 0.74, -0.18: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=45.90  r6's head is inside r7's head by 12 cm at 3.98, 0.82, 0.12: move one of them, or send the fall or walk another way
FLOAT   shot 8 t=45.90  a 1.06 x 0.06 x 1.06 m prop at 0.00, 0.05, 0.00: 5 cm over the surface
TANGENT shot 8 t=49.15  in the picture r4's foot is on r0's head (0.4 m apart in depth): move one of them, or the camera
TANGENT shot 8 t=49.15  in the picture r5's foot is on r0's head (0.4 m apart in depth): move one of them, or the camera
TANGENT shot 8 t=49.15  in the picture r5's foot is on r1's head (0.4 m apart in depth): move one of them, or the camera
FLOAT   shot 8 t=53.40  a 0.47 x 1.24 x 0.40 m prop at 3.40, 0.84, 1.07: 84 cm over the surface
FEET    shot 9 t=54.83  d0: feet 3 cm above the surface (at -1.60, 0.01, 2.63)
FEET    shot 9 t=54.83  d1: feet 3 cm above the surface (at -0.95, 0.01, 3.18)
FEET    shot 9 t=54.83  d2: feet 5 cm into the surface (at -0.30, 0.01, 2.68)
FEET    shot 9 t=54.83  d3: feet 3 cm above the surface (at 0.35, 0.01, 3.13)
FEET    shot 9 t=54.83  d4: feet 3 cm above the surface (at -1.25, 0.01, 3.88)
FEET    shot 9 t=54.83  d5: feet 3 cm above the surface (at -0.55, 0.01, 4.12)
FEET    shot 9 t=54.83  do1: feet 3 cm above the surface (at 5.59, 0.01, 1.57)
FEET    shot 9 t=55.83  d6: feet 6 cm above the surface (at 0.10, 0.04, 3.97)
FEET    shot 9 t=56.58  d7: feet 3 cm above the surface (at 0.68, 0.01, 3.77)
FEET    shot 9 t=56.83  d7: feet 10 cm into the surface (at 0.65, 0.01, 3.77)
```

## 038-cracked-one-hand

Camera (flightcheck):

```
0   0.00   7.83      6 /    7     0.140 / 0.536    0.020    0.02  0.10    5.17 s  SLIDE,PAN       study: he cracks his left knuckles; 1998; the ph
2  14.05  25.40      4 /   10     0.051 / 0.421    0.010    0.04  0.01   22.47 s  SLIDE           den: the rule, left and right
4  29.99  37.02      1 /    1     0.126 / 0.386    0.015    0.08  0.09   35.03 s  SLIDE,PAN       den: fifty years, and he checks
7  45.93  54.31     10 /   15     0.031 / 1.119    0.076    0.06  0.03   50.70 s  SLIDE           reveal: the joint separates, a space opens, the
```
Space (spatialcheck):

```
REACH   shot 0 t=6.52  unger: the left hand stops 11 cm short of what it was sent to touch (at 0.67, 0.89, -0.83): move the actor closer
REACH   shot 2 t=15.57  donald: the right hand stops 33 cm short of what it was sent to touch (at 0.35, 0.88, -0.55): move the actor closer
FLOAT   shot 5 t=37.29  a 2.90 x 0.04 x 0.04 m prop at 0.00, 3.53, -2.34: 293 cm over the surface
FLOAT   shot 5 t=37.29  a 0.27 x 0.08 x 0.38 m prop at -1.20, 2.51, 1.69: 189 cm over the surface
FLOAT   shot 5 t=37.29  a 0.32 x 0.08 x 0.39 m prop at -0.34, 2.92, 2.70: 292 cm over the surface
FLOAT   shot 5 t=37.54  a 0.27 x 0.13 x 0.38 m prop at -1.63, 2.72, 3.46: 272 cm over the surface
FLOAT   shot 5 t=38.04  a 0.21 x 0.13 x 0.35 m prop at 0.72, 2.65, 3.31: 265 cm over the surface
FLOAT   shot 5 t=38.79  a 0.22 x 0.09 x 0.35 m prop at -0.51, 2.41, 3.16: 241 cm over the surface
REACH   shot 5 t=39.04  host: the right hand stops 16 cm short of what it was sent to touch (at -0.02, 1.57, 0.41): move the actor closer
FLOAT   shot 5 t=39.04  a 0.28 x 0.13 x 0.38 m prop at 2.04, 2.53, 3.46: 253 cm over the surface
FLOAT   shot 5 t=39.54  a 0.27 x 0.14 x 0.37 m prop at 0.98, 2.18, 3.46: 218 cm over the surface
FEET    shot 5 t=40.04  host: feet 4 cm above the surface (at 0.43, 0.64, 0.63)
FLOAT   shot 5 t=40.29  a 0.25 x 0.10 x 0.37 m prop at -1.76, 2.57, 2.74: 257 cm over the surface
FLOAT   shot 7 t=46.20  a 2.72 x 1.02 x 1.02 m prop at 1.41, 1.24, 0.00: 85 cm over the surface
FLOAT   shot 7 t=49.20  a 0.05 x 0.05 x 0.05 m prop at 0.20, 1.78, 0.22: 138 cm over the surface
```

## 039-pudding-bought-miles

Camera (flightcheck):

```
8  49.18  62.21      5 /   16     0.103 / 0.397    0.044    0.12  0.01   59.87 s  SLIDE,PAN       reveal: paid by the barcode
```
Space (spatialcheck):

```
REACH   shot 4 t=31.02  david: the left hand stops 10 cm short of what it was sent to touch (at 0.19, 1.07, -0.89): move the actor closer
REACH   shot 4 t=37.02  cindy: the right hand stops 12 cm short of what it was sent to touch (at -0.32, 1.07, -0.88): move the actor closer
FEET    shot 7 t=44.23  david: feet 3 cm above the surface (at 1.99, 0.01, 4.54)
FEET    shot 7 t=45.23  cindy: arms or legs 5 cm above the surface (at 2.38, 0.03, -0.84)
HIDDEN  shot 7 t=45.23  cindy (mid-frame) is hidden behind a cylinder 5.64 m from the camera, at 2.44, 1.44, 4.69
```

## 040-screwed-lighthouses-into-sea

Camera (flightcheck):

```
5  32.72  43.15      6 /    8     0.044 / 0.372    0.065    0.08  0.08   39.50 s  SLIDE           1840, dusk: the Wyre light comes on; up the seve
```
Space (spatialcheck):

```
FEET    shot 0 t=0.02  man0: arms or legs 3 cm above the surface (at 2.29, 0.01, 5.77)
FEET    shot 0 t=0.02  man2: arms or legs 6 cm above the surface (at -2.27, 0.01, 4.28)
FEET    shot 0 t=0.02  guide: feet 3 cm above the surface (at 4.04, 0.02, 3.73)
REACH   shot 0 t=0.02  man0: the left hand stops 8 cm short of what it was sent to touch (at 2.42, 0.88, 6.05): move the actor closer
REACH   shot 0 t=0.02  man0: the right hand stops 8 cm short of what it was sent to touch (at 1.97, 0.88, 5.85): move the actor closer
REACH   shot 0 t=0.02  man1: the left hand stops 8 cm short of what it was sent to touch (at -1.05, 1.00, 7.42): move the actor closer
REACH   shot 0 t=0.02  man1: the right hand stops 8 cm short of what it was sent to touch (at -0.85, 1.00, 6.97): move the actor closer
REACH   shot 0 t=0.02  man2: the left hand stops 8 cm short of what it was sent to touch (at -2.42, 0.88, 3.95): move the actor closer
REACH   shot 0 t=0.02  man2: the right hand stops 8 cm short of what it was sent to touch (at -1.97, 0.88, 4.15): move the actor closer
REACH   shot 0 t=0.02  man3: the left hand stops 8 cm short of what it was sent to touch (at 1.05, 1.00, 2.58): move the actor closer
REACH   shot 0 t=0.02  man3: the right hand stops 8 cm short of what it was sent to touch (at 0.85, 1.00, 3.03): move the actor closer
REACH   shot 0 t=0.02  mitchell: the left hand stops 14 cm short of what it was sent to touch (at 4.32, 0.96, 2.67): move the actor closer
ACTOR   shot 0 t=0.02  mitchell's body is inside guide's left arm by 4 cm at 4.26, 0.60, 3.12: move one of them, or send the fall or walk another way
TANGENT shot 0 t=0.02  in the picture man3's foot is on mitchell's head (4.0 m apart in depth): move one of them, or the camera
TANGENT shot 0 t=0.52  in the picture man2's foot is on guide's head (6.3 m apart in depth): move one of them, or the camera
FEET    shot 0 t=0.77  man1: feet 3 cm above the surface (at -1.35, 0.01, 7.03)
TANGENT shot 0 t=2.27  in the picture man2's foot is on mitchell's head (5.5 m apart in depth): move one of them, or the camera
FLOAT   shot 1 t=3.45  a 0.78 x 0.32 x 0.78 m prop at 16.60, 1.64, -4.10: 4 cm over the surface
FLOAT   shot 1 t=3.45  a 0.09 x 0.21 x 0.15 m prop at 11.73, 2.33, -3.24: 40 cm over the surface
REACH   shot 2 t=6.47  prober: the left hand stops 6 cm short of what it was sent to touch (at -0.15, 1.01, 0.38): move the actor closer
REACH   shot 2 t=6.47  prober: the right hand stops 21 cm short of what it was sent to touch (at -0.20, 1.47, 0.27): move the actor closer
ZFIGHT  shot 2 t=6.47  two flat surfaces in one plane overlap (8000 x 1092 cm) at -0.00, -0.29, 28.80: they will flicker; move one 1-3 mm in front
ZFIGHT  shot 2 t=7.47  two flat surfaces in one plane overlap (8000 x 125 cm) at -0.00, 0.06, 52.47: they will flicker; move one 1-3 mm in front
ZFIGHT  shot 2 t=8.72  two flat surfaces in one plane overlap (8000 x 66 cm) at -0.00, 0.06, 58.68: they will flicker; move one 1-3 mm in front
ZFIGHT  shot 2 t=9.47  two flat surfaces in one plane overlap (8000 x 70 cm) at -0.00, 0.07, 56.28: they will flicker; move one 1-3 mm in front
ZFIGHT  shot 2 t=9.47  two flat surfaces in one plane overlap (8000 x 70 cm) at -0.00, 0.08, 56.28: they will flicker; move one 1-3 mm in front
ZFIGHT  shot 2 t=9.47  two flat surfaces in one plane overlap (9000 x 910 cm) at 30.00, -0.29, -26.91: they will flicker; move one 1-3 mm in front
ZFIGHT  shot 2 t=10.22  two flat surfaces in one plane overlap (8000 x 69 cm) at -0.00, 0.07, 53.88: they will flicker; move one 1-3 mm in front
FEET    shot 2 t=10.72  prober: feet 4 cm above the surface (at -0.05, 0.03, 0.03)
ZFIGHT  shot 3 t=12.31  two flat surfaces in one plane overlap (7 x 5 cm) at 12.69, 2.33, -2.72: they will flicker; move one 1-3 mm in front
REACH   shot 3 t=13.06  mitch2: the left hand stops 6 cm short of what it was sent to touch (at 11.34, 3.04, -2.18): move the actor closer
ZFIGHT  shot 3 t=14.56  two flat surfaces in one plane overlap (7037 x 1259 cm) at 22.57, 0.01, 77.47: they will flicker; move one 1-3 mm in front
ZFIGHT  shot 3 t=18.81  two flat surfaces in one plane overlap (7037 x 1259 cm) at 22.57, 0.01, 77.47: they will flicker; move one 1-3 mm in front
REACH   shot 3 t=20.81  mitch2: the right hand stops 6 cm short of what it was sent to touch (at 11.27, 2.49, -1.66): move the actor closer
FEET    shot 4 t=24.35  man3: feet 3 cm above the surface (at 0.82, 0.01, 7.27)
HIDDEN  shot 4 t=25.10  man2 (mid-frame) is hidden behind a cylinder 10.81 m from the camera, at -0.11, 1.49, 5.07
TANGENT shot 4 t=25.35  in the picture guide's foot is on man0's head (6.6 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=25.60  in the picture mitchell's foot is on man0's head (7.0 m apart in depth): move one of them, or the camera
ZFIGHT  shot 5 t=39.24  two flat surfaces in one plane overlap (4600 x 1040 cm) at 33.30, 2.41, -3.00: they will flicker; move one 1-3 mm in front
BLOCK   shot 5 t=39.74  something 11.60 m from the camera hides the aim point (14.38 m away) at 6.68, 4.08, 8.09
FLOAT   shot 6 t=47.92  a 0.37 x 1.26 x 0.37 m prop at 0.42, 0.33, 2.60: 285 cm over the surface
TANGENT shot 7 t=56.62  in the picture man3's foot is on mitchell's head (5.4 m apart in depth): move one of them, or the camera
TANGENT shot 7 t=57.37  in the picture man2's foot is on man0's head (5.0 m apart in depth): move one of them, or the camera
HIDDEN  shot 7 t=57.37  man2 (mid-frame) is hidden behind a cylinder 13.15 m from the camera, at 0.12, 1.64, 5.04
```

## 041-stole-a-warship

Camera (flightcheck):

```
1   3.03   8.23     23 /   31     0.491 / 1.295    0.239    0.27  2.49    7.97 s  SLIDE,PAN       wharf (day, earlier): Smalls at the wheel; the P
2   8.23  10.61      1 /    1     0.189 / 0.218    0.035    0.19  0.23    9.87 s  PAN             wharf (night): the three white officers go ashor
4  17.19  22.72     44 /   53     0.190 / 0.345    0.078    0.04  0.03   19.90 s  TURN,PAN        wharf (night, second wharf): she comes in and th
5  22.72  36.82     38 /  338     3.386 / 4.684    0.058    2.97  0.10   30.53 s  TURN,SLIDE,PAN  harbour: the forts; coat, hat pulled low, arms f
6  36.82  48.23     53 /  447     0.831 / 1.911    0.189    2.37  0.10   44.07 s  TURN,SLIDE,PAN  onward: a Union gun runs out at a steamer; the w
7  48.23  58.34     51 /   75     0.463 / 2.119    0.197    0.45  0.12   54.43 s  TURN,SLIDE,PAN  reveal: from a fort wall, a sentry sees the capt
```
Space (spatialcheck):

```
INSIDE  shot 0 t=0.02  the camera is inside geometry at 6.40, 5.60, 2.10
INSIDE  shot 1 t=3.30  the camera is inside geometry at 6.96, 5.84, 2.20
FEET    shot 2 t=8.50  offA: feet 161 cm above the surface (at 7.31, 1.61, 4.86)
FEET    shot 2 t=8.50  offB: feet 165 cm above the surface (at 7.61, 1.65, 3.37)
INSIDE  shot 2 t=8.50  the camera is inside geometry at 10.57, 2.74, 10.80
FEET    shot 2 t=9.00  offC: feet 3 cm above the surface (at 7.89, 1.66, 3.07)
ACTOR   shot 3 t=10.88  smalls's head is inside doubter's hat by 22 cm at 0.05, 1.33, -0.59: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=10.88  smalls's head is inside c3's hat by 20 cm at 0.05, 1.33, -0.59: move one of them, or send the fall or walk another way
TIGHT   shot 3 t=10.88  smalls's head fills 49% of the frame's width (camera 2.61 m away, fov 42): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 3 t=10.88  a 0.24 x 0.68 x 0.24 m prop at 0.55, 1.92, 0.35: 130 cm over the surface
ACTOR   shot 3 t=12.38  c0's head is inside c3's hat by 8 cm at -0.77, 1.34, -0.24: move one of them, or send the fall or walk another way
TIGHT   shot 3 t=13.38  doubter's head fills 50% of the frame's width (camera 2.55 m away, fov 42): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 3 t=13.63  smalls: the right hand stops 15 cm short of what it was sent to touch (at 0.15, 0.72, -0.06): move the actor closer
INSIDE  shot 4 t=17.46  the camera is inside geometry at -222.50, 4.27, -2.76
FEET    shot 4 t=18.46  fam0: feet 5 cm into the surface (at -225.41, 1.56, 5.72)
FEET    shot 4 t=18.46  fam4: feet 4 cm into the surface (at -227.98, 1.56, 5.80)
FEET    shot 4 t=18.71  fam0: feet 157 cm above the surface (at -225.42, 1.57, 5.26)
FEET    shot 4 t=18.96  fam1: feet 4 cm into the surface (at -225.41, 1.56, 5.76)
FEET    shot 4 t=18.96  fam5: feet 4 cm into the surface (at -227.99, 1.56, 5.80)
FEET    shot 4 t=19.21  fam1: feet 157 cm above the surface (at -225.40, 1.57, 5.33)
FEET    shot 4 t=19.21  fam2: feet 3 cm into the surface (at -225.34, 1.57, 5.81)
FEET    shot 4 t=19.71  fam2: feet 157 cm above the surface (at -225.39, 1.57, 5.25)
FEET    shot 4 t=19.71  fam4: feet 159 cm above the surface (at -227.78, 1.59, 3.98)
FEET    shot 4 t=19.71  fam6: feet 157 cm above the surface (at -227.99, 1.57, 5.44)
ACTOR   shot 4 t=19.71  fam6's head is inside fam7's head by 17 cm at -227.99, 2.87, 5.43: move one of them, or send the fall or walk another way
FEET    shot 4 t=19.96  fam3: feet 4 cm into the surface (at -225.39, 1.56, 5.80)
FEET    shot 4 t=19.96  fam6: feet 3 cm into the surface (at -228.01, 1.58, 4.87)
FEET    shot 4 t=19.96  fam7: feet 5 cm into the surface (at -228.02, 1.56, 5.71)
TANGENT shot 4 t=19.96  in the picture fam7's foot is on fam0's head (4.0 m apart in depth): move one of them, or the camera
FEET    shot 4 t=20.21  fam7: feet 157 cm above the surface (at -228.00, 1.57, 5.18)
TANGENT shot 4 t=20.21  in the picture fam4's foot is on fam0's head (3.2 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=20.21  in the picture fam5's foot is on fam0's head (3.9 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=20.21  in the picture fam6's foot is on fam0's head (3.8 m apart in depth): move one of them, or the camera
ACTOR   shot 4 t=20.46  fam5's head is inside fam6's head by 7 cm at -228.38, 2.50, 4.40: move one of them, or send the fall or walk another way
TANGENT shot 4 t=20.46  in the picture fam6's foot is on fam2's head (3.1 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=20.46  in the picture fam7's foot is on fam2's head (3.2 m apart in depth): move one of them, or the camera
TANGENT shot 4 t=20.71  in the picture fam4's foot is on fam2's head (2.6 m apart in depth): move one of them, or the camera
FEET    shot 4 t=20.96  fam3: feet 157 cm above the surface (at -225.40, 1.57, 4.12)
TANGENT shot 4 t=20.96  in the picture fam7's foot is on fam3's head (2.3 m apart in depth): move one of them, or the camera
ACTOR   shot 4 t=21.21  fam0's head is inside fam2's head by 13 cm at -224.97, 2.93, 2.61: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=21.46  fam1's head is inside fam2's body by 6 cm at -224.28, 2.55, 3.01: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=21.96  fam0's head is inside fam3's head by 3 cm at -224.97, 2.94, 2.61: move one of them, or send the fall or walk another way
REACH   shot 5 t=22.99  smalls5s: the left hand stops 8 cm short of what it was sent to touch (at -73.78, 5.15, -0.27): move the actor closer
REACH   shot 5 t=22.99  smalls5s: the right hand stops 8 cm short of what it was sent to touch (at -73.78, 5.15, 0.25): move the actor closer
REACH   shot 5 t=26.24  smalls5: the left hand stops 8 cm short of what it was sent to touch (at -54.29, 5.13, -0.25): move the actor closer
TIGHT   shot 5 t=27.74  smalls5's head fills 45% of the frame's width (camera 3.93 m away, fov 31): pull back or widen (25-40% is a Ricks close-up)
BLOCK   shot 5 t=32.99  something 8.90 m from the camera hides the aim point (12.09 m away) at -19.73, 9.42, -0.92
BLOCK   shot 6 t=39.59  something 38.66 m from the camera hides the aim point (53.88 m away) at 16.27, 1.66, 35.57
REACH   shot 6 t=39.84  gun1: the left hand stops 13 cm short of what it was sent to touch (at 1.17, 3.49, 2.50): move the actor closer
REACH   shot 6 t=39.84  gun1: the right hand stops 13 cm short of what it was sent to touch (at 1.16, 3.50, 2.51): move the actor closer
REACH   shot 6 t=39.84  gun2: the left hand stops 13 cm short of what it was sent to touch (at 1.91, 3.43, 2.54): move the actor closer
REACH   shot 6 t=39.84  gun2: the right hand stops 13 cm short of what it was sent to touch (at 1.81, 3.49, 2.50): move the actor closer
BLOCK   shot 6 t=39.84  something 30.44 m from the camera hides the aim point (51.99 m away) at 13.29, -0.00, 27.35
ACTOR   shot 6 t=40.34  gun2's hat is inside gun3's hat by 2 cm at 2.09, 4.39, 2.85: move one of them, or send the fall or walk another way
BLOCK   shot 6 t=41.09  something 20.45 m from the camera hides the aim point (34.54 m away) at 9.37, 0.45, 18.50
TIGHT   shot 6 t=41.34  gun2's head fills 49% of the frame's width (camera 2.73 m away, fov 40): pull back or widen (25-40% is a Ricks close-up)
FEET    shot 6 t=42.34  officer: arms or legs 256 cm above the surface (at 0.04, 2.56, 3.93)
FEET    shot 6 t=44.09  gun3: feet 4 cm above the surface (at 2.70, 2.82, 3.70)
TIGHT   shot 6 t=45.59  officer's head fills 47% of the frame's width (camera 2.84 m away, fov 40): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 7 t=48.50  sentry's head fills 70% of the frame's width (camera 2.06 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
TANGENT shot 8 t=58.61  in the picture m3's foot is on smalls's head (2.2 m apart in depth): move one of them, or the camera
FLOAT   shot 8 t=58.61  a 0.90 x 2.83 x 0.90 m prop at 0.00, 6.17, 0.50: nothing under it
TIGHT   shot 8 t=59.61  smalls's head fills 47% of the frame's width (camera 3.48 m away, fov 33): pull back or widen (25-40% is a Ricks close-up)
INSIDE  shot 9 t=60.90  the camera is inside geometry at 6.55, 5.58, 2.20
```

## 042-falling-cat-broke-physics

Camera (flightcheck):

```
0   0.00   4.04     48 /   56     0.206 / 0.329    0.052    0.05  0.27    1.97 s  TURN,PAN        yard: the operator drops the cat, the camera fil
1   4.04  11.95      3 /    3     0.645 / 0.809    0.066    0.54  0.52   11.07 s  SLIDE,PAN       workshop: Paris, 1894, Marey and his camera
2  11.95  20.59     32 /  619     0.082 / 0.757    0.016    0.03  0.59   16.83 s  TURN,SLIDE      yard: back down; the eye sees the landing, the p
4  30.25  40.29      6 /   10     0.600 / 1.775    0.086    0.11  0.14   32.60 s  SLIDE,PAN       academy: the first pictures, no turn; the body b
5  40.29  44.07     18 /   19     0.136 / 0.189    0.010    0.13  0.03   42.57 s  PAN             yard: it changes shape, turns over, lands on its
```
Space (spatialcheck):

```
FEET    shot 0 t=0.02  op: feet 46 cm above the surface (at -0.00, 0.47, -0.57)
FLOAT   shot 0 t=0.02  a 1.20 x 0.56 x 0.28 m prop at -0.15, 1.10, -0.10: 90 cm over the surface
FLOAT   shot 1 t=4.31  a 0.24 x 0.24 x 0.05 m prop at -2.25, 1.48, -1.25: 145 cm over the surface
TIGHT   shot 1 t=7.31  marey's head fills 47% of the frame's width (camera 3.38 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 1 t=8.06  marey: the right hand stops 6 cm short of what it was sent to touch (at 0.71, 1.45, -1.26): move the actor closer
ACTOR   shot 3 t=20.86  sceptic's head is inside friend's hat by 28 cm at 0.05, 1.34, -0.49: move one of them, or send the fall or walk another way
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at -5.25, 2.25, -1.00: 224 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at -4.75, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at -4.25, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at -3.75, 2.25, -1.00: 224 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at -3.25, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at -2.75, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at -2.25, 2.25, -1.00: 143 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at -1.75, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at -1.25, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at -0.75, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at -0.25, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at 0.25, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at 0.75, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at 1.25, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at 1.75, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at 2.25, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at 2.75, 2.25, -1.00: 151 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at 3.25, 2.25, -1.00: 151 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at 3.75, 2.25, -1.00: 177 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at 4.25, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at 4.75, 2.25, -1.00: 225 cm over the surface
FLOAT   shot 3 t=20.86  a 0.50 x 0.25 x 0.00 m prop at 5.25, 2.25, -1.00: 225 cm over the surface
LIMB    shot 3 t=23.61  friend: the left leg passes through a cylinder at -0.34, 0.48, 0.00
LIMB    shot 3 t=23.61  friend: the right leg passes through a cylinder at -0.44, 0.48, 0.18
TIGHT   shot 3 t=24.86  sceptic's head fills 47% of the frame's width (camera 3.36 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 4 t=30.52  a 0.79 x 0.99 x 0.04 m prop at -3.60, 1.85, -3.24: 185 cm over the surface
FLOAT   shot 4 t=30.52  a 0.79 x 0.99 x 0.04 m prop at 3.00, 1.85, -3.24: 185 cm over the surface
FLOAT   shot 4 t=30.52  a 0.79 x 0.99 x 0.04 m prop at 4.70, 1.85, -3.24: 185 cm over the surface
FLOAT   shot 4 t=30.52  a 0.60 x 1.49 x 0.60 m prop at 0.00, 3.11, 0.20: 309 cm over the surface
TIGHT   shot 4 t=32.27  marey's head fills 50% of the frame's width (camera 3.14 m away, fov 35): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 4 t=37.77  sceptic: the right hand stops 44 cm short of what it was sent to touch (at 3.79, 1.28, -0.51): move the actor closer
TIGHT   shot 4 t=38.52  sceptic's head fills 49% of the frame's width (camera 3.11 m away, fov 35): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 6 t=44.34  a 2.83 x 1.44 x 0.94 m prop at -0.31, 1.78, 0.03: 145 cm over the surface
```

## 043-fining-late-parents

Space (spatialcheck):

```
ACTOR   shot 4 t=17.10  parentA's head is inside parentB's head by 55 cm at -3.97, 1.33, -3.95: move one of them, or send the fall or walk another way
TIGHT   shot 4 t=19.10  manager's head fills 59% of the frame's width (camera 2.47 m away, fov 37): pull back or widen (25-40% is a Ricks close-up)
HIDDEN  shot 4 t=25.10  parentB (mid-frame) is hidden behind a roundedbox 7.36 m from the camera, at -2.57, 1.34, -3.00
HIDDEN  shot 4 t=25.85  parentA (mid-frame) is hidden behind a roundedbox 7.13 m from the camera, at -2.57, 1.34, -2.68
TIGHT   shot 6 t=36.51  manager's head fills 46% of the frame's width (camera 2.78 m away, fov 42): pull back or widen (25-40% is a Ricks close-up)
```

## 044-flame-into-explosive-gas

Space (spatialcheck):

```
ACTOR   shot 3 t=16.44  steph's hat is inside moodie's head by 11 cm at 0.23, 1.68, 0.80: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=16.44  moodie's head is inside wood's hat by 6 cm at -0.35, 1.33, 0.28: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=23.44  steph's hat is inside wood's hat by 7 cm at 0.20, 1.67, 5.13: move one of them, or send the fall or walk another way
HIDDEN  shot 4 t=29.05  moodie (mid-frame) is hidden behind a roundedbox 8.69 m from the camera, at -0.63, 1.34, -7.66
HIDDEN  shot 4 t=29.30  wood (mid-frame) is hidden behind a plane 9.48 m from the camera, at 0.84, 1.30, -8.53
TIGHT   shot 4 t=31.30  steph's head fills 46% of the frame's width (camera 4.03 m away, fov 30): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 5 t=40.90  steph2's head fills 46% of the frame's width (camera 4.14 m away, fov 29): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 5 t=42.65  mA's head is inside mB's hat by 15 cm at 13.95, 1.33, 0.47: move one of them, or send the fall or walk another way
```

## 045-tunnel-copied-from-worm

Camera (flightcheck):

```
1   6.83  13.86     17 /   25     0.272 / 0.529    0.119    0.04  0.07   10.23 s  SLIDE,PAN       section: 1807, the driftway floods twice; soft g
8  45.33  58.69      9 /   12     0.130 / 1.025    0.048    0.23  0.11   49.20 s  SLIDE,PAN       reveal: the shipworm, the shield, the brick lini
```
Space (spatialcheck):

```
TIGHT   shot 0 t=0.02  brunel's head fills 62% of the frame's width (camera 2.97 m away, fov 30): pull back or widen (25-40% is a Ricks close-up)
FLOAT   shot 1 t=6.85  a 0.16 x 0.40 x 0.25 m prop at -0.02, 8.00, 0.02: 100 cm over the surface
FLOAT   shot 1 t=6.85  a 0.16 x 0.40 x 0.25 m prop at -0.02, 8.00, 0.02: 100 cm over the surface
REACH   shot 1 t=7.85  miner: the right hand stops 10 cm short of what it was sent to touch (at -3.19, -5.26, -0.98): move the actor closer
FEET    shot 1 t=11.35  miner: arms or legs 5 cm into the surface (at -11.22, -6.69, -1.15)
FEET    shot 1 t=13.35  miner: arms or legs 3 cm above the surface (at -19.89, -6.56, -1.00)
TIGHT   shot 2 t=14.13  brunel2's head fills 45% of the frame's width (camera 4.39 m away, fov 28): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 2 t=17.13  brunel2: the right hand stops 24 cm short of what it was sent to touch (at -36.60, 2.48, 0.71): move the actor closer
REACH   shot 2 t=20.63  brunel2: the left hand stops 16 cm short of what it was sent to touch (at -36.00, 2.48, 0.61): move the actor closer
REACH   shot 3 t=24.20  b4a: the right hand stops 253 cm short of what it was sent to touch (at -3.81, 2.77, 1.49): move the actor closer
HIDDEN  shot 3 t=24.20  m4_1 (mid-frame) is hidden behind a cylinder 9.19 m from the camera, at -3.03, 1.42, -0.02
ACTOR   shot 3 t=25.95  m4_0's hat is inside m4_1's hat by 4 cm at -4.04, 1.62, -1.53: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=25.95  m4_1's hat is inside m4_2's hat by 2 cm at -3.16, 1.62, -1.53: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=25.95  m4_2's hat is inside m4_3's hat by 4 cm at -2.24, 1.62, -1.53: move one of them, or send the fall or walk another way
FEET    shot 3 t=27.20  b4a: feet 4 cm above the surface (at -3.85, 1.28, 1.85)
FEET    shot 3 t=27.95  m4_2: arms or legs 3 cm above the surface (at -2.51, 0.03, -0.31)
FEET    shot 3 t=28.20  brunel4: arms or legs 4 cm above the surface (at -1.28, 0.04, 3.13)
ACTOR   shot 3 t=28.20  m4_0's hat is inside m4_2's hat by 16 cm at -2.15, 1.46, 1.76: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=28.45  m4_0's hat is inside brunel4's head by 14 cm at -1.50, 1.42, 2.83: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=28.70  m4_0's head is inside m4_3's head by 9 cm at -1.29, 1.33, 3.24: move one of them, or send the fall or walk another way
TANGENT shot 3 t=28.70  in the picture b4a's foot is on m4_2's head (1.5 m apart in depth): move one of them, or the camera
FEET    shot 3 t=29.95  m4_3: arms or legs 3 cm above the surface (at -0.96, 0.04, 8.32)
FEET    shot 3 t=30.95  m4_1: arms or legs 3 cm above the surface (at -3.11, 0.04, 15.21)
FEET    shot 3 t=31.20  m4_0: arms or legs 3 cm above the surface (at -1.31, 0.03, 16.40)
FEET    shot 4 t=33.60  onlooker3: feet 4 cm above the surface (at 39.43, 1.64, 1.16)
REACH   shot 5 t=36.65  b6a: the left hand stops 253 cm short of what it was sent to touch (at 3.81, 2.77, 1.49): move the actor closer
HIDDEN  shot 5 t=36.65  m6_1 (mid-frame) is hidden behind a cylinder 8.89 m from the camera, at 2.26, 1.44, -0.01
ACTOR   shot 5 t=39.40  m6_0's hat is inside m6_1's hat by 4 cm at 1.36, 1.63, -1.53: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=39.40  m6_1's hat is inside m6_2's hat by 2 cm at 2.24, 1.63, -1.53: move one of them, or send the fall or walk another way
ACTOR   shot 6 t=40.44  gent's hat is inside lady's hat by 7 cm at -2.11, 1.63, -7.84: move one of them, or send the fall or walk another way
BLOCK   shot 7 t=44.75  something 21.29 m from the camera hides the aim point (27.52 m away) at -2.39, 1.82, -13.78
TIGHT   shot 9 t=58.71  brunel's head fills 67% of the frame's width (camera 2.74 m away, fov 30): pull back or widen (25-40% is a Ricks close-up)
```

## 046-street-safer-than-hospital

Space (spatialcheck):

```
ACTOR   shot 1 t=6.78  stuA's head is inside momA's head by 4 cm at 0.44, 1.28, -7.47: move one of them, or send the fall or walk another way
TANGENT shot 2 t=16.44  in the picture m4's foot is on semm's head (12.2 m apart in depth): move one of them, or the camera
TIGHT   shot 2 t=18.19  semm's head fills 48% of the frame's width (camera 3.27 m away, fov 35): pull back or widen (25-40% is a Ricks close-up)
TANGENT shot 5 t=29.62  in the picture p1's foot is on stu's head (16.9 m apart in depth): move one of them, or the camera
TANGENT shot 5 t=29.62  in the picture m0's foot is on semm2's head (4.3 m apart in depth): move one of them, or the camera
TANGENT shot 5 t=30.37  in the picture p2's foot is on stu's head (17.1 m apart in depth): move one of them, or the camera
TIGHT   shot 5 t=33.12  semm2's head fills 47% of the frame's width (camera 2.70 m away, fov 42): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 5 t=33.37  stu's head fills 54% of the frame's width (camera 2.35 m away, fov 43): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 5 t=42.12  p1's head fills 45% of the frame's width (camera 3.15 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 7 t=48.77  s1's head fills 45% of the frame's width (camera 3.17 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 7 t=49.02  s2's head fills 50% of the frame's width (camera 2.92 m away, fov 37): pull back or widen (25-40% is a Ricks close-up)
TANGENT shot 7 t=49.27  in the picture momW's foot is on s1's head (5.5 m apart in depth): move one of them, or the camera
ACTOR   shot 9 t=55.70  semm3's head is inside prof2's hat by 10 cm at -39.76, 1.48, -2.85: move one of them, or send the fall or walk another way
TIGHT   shot 10 t=58.69  surgeon's head fills 45% of the frame's width (camera 3.14 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
```

## 047-painted-duck-vanished-in-sight

Space (spatialcheck):

```
TIGHT   shot 1 t=3.52  thayer's head fills 66% of the frame's width (camera 2.45 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 2 t=8.52  thayer's head fills 47% of the frame's width (camera 3.87 m away, fov 30): pull back or widen (25-40% is a Ricks close-up)
TANGENT shot 3 t=13.49  in the picture chapman's foot is on thayer4's head (8.8 m apart in depth): move one of them, or the camera
TIGHT   shot 3 t=13.49  thayer4's head fills 46% of the frame's width (camera 3.47 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 4 t=22.81  thayer's head fills 47% of the frame's width (camera 3.38 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 5 t=32.32  roosevelt's head fills 46% of the frame's width (camera 3.52 m away, fov 34): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 6 t=45.42  cott's head fills 45% of the frame's width (camera 3.11 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
```

## 048-own-goal-to-win-match

Space (spatialcheck):

```
TANGENT shot 1 t=6.40  in the picture grKeeper's foot is on thorne's head (10.3 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=7.90  in the picture grKeeper's foot is on bar3's head (7.7 m apart in depth): move one of them, or the camera
TANGENT shot 7 t=34.80  in the picture grKeeper's foot is on thorne's head (11.1 m apart in depth): move one of them, or the camera
```

## 049-bridge-saved-by-three-holes

Camera (flightcheck):

```
5  29.46  39.17     10 /   16     0.097 / 0.440    0.058    0.26  0.34   34.10 s  SLIDE           cottage: the debts, the drawing, the official at
7  47.30  61.44      4 /    5     0.033 / 0.484    0.052    0.09  0.04   59.00 s  SLIDE           reveal: the arch, its weights, the squeeze and t
```
Space (spatialcheck):

```
TIGHT   shot 5 t=31.48  ed's head fills 47% of the frame's width (camera 2.83 m away, fov 41): pull back or widen (25-40% is a Ricks close-up)
HIDDEN  shot 6 t=43.19  farmer (mid-frame) is hidden behind a extrude 42.49 m from the camera, at 1.87, 13.90, 3.12
```

## 050-ice-ship-bullet-bounced

Camera (flightcheck):

```
1   3.56   9.34      6 /   10     0.186 / 0.395    0.179    0.46  0.10    5.40 s  SLIDE           Atlantic: the periscope, the convoy, the plane t
2   9.34  22.00      9 /   17     0.089 / 0.508    0.026    0.11  0.03   14.73 s  SLIDE           lab: Pyke and his iceberg, the ice that shatters
5  50.80  62.90      3 /   11     0.071 / 0.481    0.070    0.19  0.00   55.27 s  SLIDE           reveal: plain ice cracks straight through; in py
```
Space (spatialcheck):

```
TIGHT   shot 0 t=1.52  pyke's head fills 49% of the frame's width (camera 2.64 m away, fov 41): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 2 t=9.61  navyA's head is inside navyB's hat by 7 cm at 0.10, 1.33, -6.77: move one of them, or send the fall or walk another way
TIGHT   shot 2 t=10.61  pyke's head fills 45% of the frame's width (camera 2.96 m away, fov 40): pull back or widen (25-40% is a Ricks close-up)
TANGENT shot 2 t=15.11  in the picture navyB's foot is on sciC's head (5.2 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=16.61  in the picture navyA's foot is on sciB's head (4.6 m apart in depth): move one of them, or the camera
ACTOR   shot 3 t=22.27  admiral's hat is inside genB's hat by 10 cm at -1.42, 1.55, -1.30: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=22.27  genB's hat is inside genC's hat by 3 cm at -0.49, 1.55, -1.38: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=27.52  genC's head is inside general's hat by 7 cm at 0.45, 1.33, -1.42: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=28.02  general's hat is inside aide1's hat by 19 cm at 0.80, 1.54, -0.60: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=28.02  general's hat is inside aide2's hat by 16 cm at 0.80, 1.54, -0.60: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=29.27  admiral's hat is inside aide1's hat by 8 cm at -1.42, 1.55, -1.30: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=31.27  genB's hat is inside general's hat by 2 cm at -0.49, 1.55, -1.38: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=35.02  aide1's hat is inside officer's hat by 9 cm at -0.95, 1.63, -0.45: move one of them, or send the fall or walk another way
ACTOR   shot 3 t=36.77  genB's hat is inside aide1's hat by 6 cm at -0.45, 1.55, -1.36: move one of them, or send the fall or walk another way
HIDDEN  shot 4 t=43.12  pyke (mid-frame) is hidden behind a roundedbox 1.87 m from the camera, at 0.25, 1.85, 1.02
```

## 051-tiny-ship-hugged-giant

Space (spatialcheck):

```
TIGHT   shot 0 t=2.77  cochrane's head fills 49% of the frame's width (camera 2.82 m away, fov 39): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 1 t=10.04  cochrane's head fills 45% of the frame's width (camera 3.85 m away, fov 31): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 3 t=16.80  gunner1's head is inside gunner2's hat by 16 cm at -5.19, 2.89, -1.32: move one of them, or send the fall or walk another way
REACH   shot 3 t=18.05  signal: the left hand stops 25 cm short of what it was sent to touch (at -9.88, 3.32, 0.05): move the actor closer
ACTOR   shot 3 t=20.55  cochrane's head is inside bosun's hat by 4 cm at -7.83, 3.03, 0.67: move one of them, or send the fall or walk another way
FEET    shot 4 t=25.10  spanish0: nothing under the feet (at -4.51, 3.68, 4.67)
FEET    shot 4 t=25.10  spanish1: nothing under the feet (at -0.01, 3.64, 4.67)
FEET    shot 4 t=25.10  spanish2: nothing under the feet (at 4.59, 3.65, 4.67)
FEET    shot 4 t=25.10  spanish3: nothing under the feet (at 7.99, 3.69, 4.67)
FEET    shot 4 t=25.10  spanish4: nothing under the feet (at -8.01, 3.77, 4.67)
TANGENT shot 4 t=29.60  in the picture crew2's foot is on crew0's head (6.6 m apart in depth): move one of them, or the camera
FEET    shot 4 t=31.10  crew0: feet 3 cm above the surface (at 2.75, 1.56, 1.64)
ACTOR   shot 6 t=36.83  cochrane's head is inside boarder1's hat by 18 cm at -3.00, 2.85, -0.95: move one of them, or send the fall or walk another way
ACTOR   shot 6 t=36.83  boarder0's head is inside boarder1's hat by 14 cm at -2.30, 2.84, -1.08: move one of them, or send the fall or walk another way
LIMB    shot 6 t=37.33  cochrane: the left leg passes through a roundedbox at -3.23, 1.86, -0.56
FEET    shot 6 t=37.58  cochrane: feet 35 cm above the surface (at -3.29, 1.88, 0.05)
LIMB    shot 6 t=37.58  cochrane: the right leg passes through a roundedbox at -3.38, 2.18, -0.11
TANGENT shot 6 t=37.83  in the picture cochrane's foot is on doctor's head (4.0 m apart in depth): move one of them, or the camera
FEET    shot 6 t=38.33  boarder0: feet 34 cm above the surface (at -3.31, 1.87, -0.08)
REACH   shot 6 t=38.58  boarder3: the right hand stops 23 cm short of what it was sent to touch (at -5.14, 2.06, -0.93): move the actor closer
ACTOR   shot 6 t=38.58  boarder2's hat is inside boarder4's head by 10 cm at -5.47, 2.95, -0.32: move one of them, or send the fall or walk another way
LIMB    shot 6 t=38.83  boarder1: the left leg passes through a roundedbox at -3.23, 1.86, -0.57
TANGENT shot 6 t=38.83  in the picture boarder0's foot is on doctor's head (4.1 m apart in depth): move one of them, or the camera
FEET    shot 6 t=39.08  boarder1: feet 35 cm above the surface (at -3.30, 1.87, 0.10)
LIMB    shot 6 t=39.08  boarder1: the right leg passes through a roundedbox at -3.38, 2.18, -0.12
TANGENT shot 6 t=39.33  in the picture boarder1's foot is on doctor's head (4.0 m apart in depth): move one of them, or the camera
FEET    shot 6 t=39.58  cochrane: nothing under the feet (at -3.29, 4.71, 3.84)
LIMB    shot 6 t=39.58  boarder0: the left leg passes through a roundedbox at -3.23, 3.75, 2.05
ACTOR   shot 6 t=39.58  boarder2's hat is inside boarder3's hat by 13 cm at -4.58, 3.11, -0.45: move one of them, or send the fall or walk another way
FEET    shot 6 t=40.08  boarder2: arms or legs 7 cm above the surface (at -3.38, 1.57, -0.64)
ACTOR   shot 6 t=40.08  boarder3's head is inside boarder4's head by 10 cm at -4.05, 2.85, -0.88: move one of them, or send the fall or walk another way
FEET    shot 6 t=40.33  boarder0: feet 5 cm into the surface (at -3.28, 4.70, 3.68)
FEET    shot 6 t=40.83  boarder1: nothing under the feet (at -3.29, 4.39, 3.37)
FEET    shot 6 t=40.83  boarder4: feet 34 cm above the surface (at -3.30, 1.85, -0.11)
FEET    shot 6 t=41.08  boarder1: feet 11 cm into the surface (at -3.27, 4.71, 3.78)
LIMB    shot 6 t=41.08  boarder2: the left leg passes through a roundedbox at -3.21, 2.79, 0.72
TANGENT shot 6 t=41.08  in the picture boarder2's foot is on doctor's head (4.2 m apart in depth): move one of them, or the camera
TANGENT shot 6 t=41.08  in the picture boarder4's foot is on doctor's head (4.1 m apart in depth): move one of them, or the camera
TANGENT shot 6 t=41.33  in the picture boarder3's foot is on doctor's head (4.2 m apart in depth): move one of them, or the camera
FEET    shot 6 t=41.83  boarder3: feet 165 cm above the surface (at -3.30, 3.15, 1.62)
```

## 052-concrete-boats-bridge-folly

Camera (flightcheck):

```
1   1.88   9.36     19 /   26     0.244 / 0.563    0.050    0.37  0.03    5.60 s  SLIDE,PAN       section: across the lake, down through 200 ft of
3  16.32  22.96     15 /   19     0.117 / 0.483    0.069    0.08  0.06   21.00 s  SLIDE,PAN       club: the rich man laughs, drops a pebble in his
```
Space (spatialcheck):

```
TANGENT shot 2 t=14.38  in the picture digger's foot is on hadley's head (7.4 m apart in depth): move one of them, or the camera
TIGHT   shot 3 t=21.09  rich's head fills 47% of the frame's width (camera 2.82 m away, fov 41): pull back or widen (25-40% is a Ricks close-up)
```

## 053-fake-head-found-sniper

Camera (flightcheck):

```
2   6.54  13.56      5 /   26     0.064 / 0.359    0.044    0.15  0.05    9.40 s  SLIDE           dugout: eighteen empty caps; 20,000 sights again
8  34.56  43.36     12 /   14     0.126 / 0.478    0.048    0.66  0.01   34.70 s  SLIDE,PAN       front: the head drops, the officer gloats, the b
9  43.36  54.07      8 /   71     0.210 / 0.660    0.058    0.05  1.58   51.63 s  TURN,SLIDE,PAN  front: the trick, the holes, the line, the peris
```
Space (spatialcheck):

```
HIDDEN  shot 5 t=21.93  officer (mid-frame) is hidden behind a lathe 5.15 m from the camera, at -6.25, 1.36, -0.20
HIDDEN  shot 7 t=30.93  tommy (mid-frame) is hidden behind a plane 24.47 m from the camera, at -0.19, 0.00, -5.89
ACTOR   shot 7 t=34.18  tommy's hat is inside hp's hat by 13 cm at 0.54, -0.07, -0.60: move one of them, or send the fall or walk another way
```

## 054-railway-kept-cold-on-purpose

Camera (flightcheck):

```
3  19.66  30.74     11 /   19     0.242 / 0.608    0.073    0.35  0.33   24.47 s  SLIDE,PAN       section: frozen ground under the bank; it thaws,
7  48.68  57.68      2 /    7     0.230 / 0.548    0.106    0.39  0.23   53.00 s  SLIDE,PAN       reveal: winter, the pipe at work
```

## 055-slept-in-fever-sheets

Camera (flightcheck):

```
3  12.48  22.08      4 /    9     0.104 / 0.585    0.123    0.21  0.04   19.10 s  SLIDE           camp lazear: in 1900 Walter Reed came to test it
8  46.08  52.22      5 /    7     0.049 / 0.402    0.032    0.04  0.02   49.37 s  SLIDE           hut two, Christmas Day: fever; he recovered; the
9  52.22  60.72     10 /   25     0.128 / 0.695    0.052    0.33  0.01   53.93 s  SLIDE,PAN       reveal: the fever does not sit on things; it rid
```
Space (spatialcheck):

```
TANGENT shot 2 t=7.10  in the picture del0's foot is on finlay's head (3.8 m apart in depth): move one of them, or the camera
TIGHT   shot 2 t=10.35  finlay's head fills 45% of the frame's width (camera 3.15 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
HIDDEN  shot 3 t=12.75  sold1 (mid-frame) is hidden behind a box 16.46 m from the camera, at -1.68, 1.34, -6.83
HIDDEN  shot 3 t=12.75  sold2 (mid-frame) is hidden behind a box 13.56 m from the camera, at -1.57, 1.38, -3.92
TIGHT   shot 3 t=18.25  reed's head fills 45% of the frame's width (camera 3.33 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 4 t=29.10  m3's head fills 46% of the frame's width (camera 2.54 m away, fov 45): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 5 t=30.95  cafe0's hat is inside cafe1's head by 28 cm at 2.39, 1.43, -30.74: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=30.95  cafe0's hat is inside cafe2's head by 10 cm at 2.39, 1.43, -30.74: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=30.95  cafe0's hat is inside reader's head by 11 cm at 2.39, 1.43, -30.74: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=30.95  cafe1's head is inside cafe2's hat by 8 cm at 3.16, 1.21, -30.72: move one of them, or send the fall or walk another way
TIGHT   shot 7 t=43.35  moran's head fills 46% of the frame's width (camera 2.73 m away, fov 43): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 8 t=46.10  sick's head fills 49% of the frame's width (camera 2.61 m away, fov 42): pull back or widen (25-40% is a Ricks close-up)
HIDDEN  shot 8 t=47.60  w1 (mid-frame) is hidden behind a roundedbox 2.98 m from the camera, at -0.04, 1.42, 0.04
```

## 056-river-made-to-run-backwards

Camera (flightcheck):

```
1   3.18  11.00     13 /   17     0.229 / 0.557    0.175    0.50  0.06    4.90 s  SLIDE           mouth: a woman drinks from the lake; the sewage
2  11.00  17.84      9 /   17     0.062 / 0.525    0.076    0.77  0.01   11.30 s  SLIDE           canal: 1871, the diggers deepen the old canal; t
3  17.84  21.65      6 /   18     0.153 / 0.453    0.061    0.38  0.02   19.73 s  SLIDE,PAN       mouth: the 1885 storm; the brown surge reaches t
4  21.65  33.75     11 /   26     0.124 / 0.465    0.146    0.28  0.01   29.13 s  SLIDE           cut: the great cut, 1892; up and along it to the
5  33.75  39.50      8 /   10     0.067 / 0.496    0.035    0.20  0.01   35.00 s  SLIDE           stlouis: Missouri says the sewage will reach St.
6  39.50  44.20      5 /    7     0.109 / 0.566    0.081    0.33  0.01   41.77 s  SLIDE,PAN       gates: January 1900, the men crank; the gate ris
9  47.75  61.89      6 /    8     0.103 / 0.336    0.024    0.51  0.01   59.60 s  PAN             reveal: the land in section: almost level, the c
```
Space (spatialcheck):

```
FEET    shot 2 t=12.02  digger2: nothing under the feet (at 9.04, -3.24, 3.00)
FEET    shot 4 t=22.42  navvy0: nothing under the feet (at 47.55, -0.24, -7.37)
FEET    shot 4 t=22.92  navvy1: nothing under the feet (at 36.03, -0.24, -8.13)
BLOCK   shot 4 t=25.92  something 51.08 m from the camera hides the aim point (72.67 m away) at -15.00, 7.26, -0.05
```

## 057-fleet-sailed-over-hill

Camera (flightcheck):

```
2   8.37  21.56     16 /   27     0.211 / 0.641    0.065    0.31  0.16   12.00 s  SLIDE,PAN       mouth: the chain, the city ships, the galleys fo
4  25.47  29.62     10 /   12     0.113 / 0.440    0.052    0.07  0.03   27.80 s  SLIDE,PAN       mouth: dusk on the Galata shore, Mehmed turns fr
5  29.62  35.54     21 /   36     0.214 / 0.968    0.141    0.24  0.06   32.37 s  SLIDE,PAN       wall: dawn, 22 April; he looks down and freezes;
8  42.55  56.10     28 /   62     0.317 / 0.872    0.063    0.02  0.04   53.07 s  TURN,SLIDE,PAN  hill reveal: water blocked, land open; greased l
```
Space (spatialcheck):

```
FEET    shot 0 t=0.02  mehmed: feet 4 cm above the surface (at -3.43, 13.93, -16.37)
HIDDEN  shot 0 t=0.02  kE0 (mid-frame) is hidden behind a buffer 16.83 m from the camera, at -1.44, 17.83, -9.04
HIDDEN  shot 0 t=0.02  kE2 (mid-frame) is hidden behind a roundedbox 21.29 m from the camera, at -0.57, 15.80, -12.94
HIDDEN  shot 0 t=0.27  kE1 (mid-frame) is hidden behind a roundedbox 22.56 m from the camera, at -0.10, 15.34, -14.45
BLOCK   shot 0 t=1.77  something 14.52 m from the camera hides the aim point (18.34 m away) at -1.47, 18.17, -10.75
HIDDEN  shot 1 t=2.70  mehmed (mid-frame) is hidden behind a cone 22.58 m from the camera, at 1.59, 2.69, 3.54
HIDDEN  shot 1 t=6.95  walker (mid-frame) is hidden behind a cylinder 13.98 m from the camera, at -2.31, 1.63, -2.74
TANGENT shot 1 t=8.20  in the picture walker's foot is on mehmed's head (8.9 m apart in depth): move one of them, or the camera
BLOCK   shot 2 t=19.64  something 31.73 m from the camera hides the aim point (37.61 m away) at 30.69, 10.96, 10.25
BLOCK   shot 5 t=31.39  something 10.55 m from the camera hides the aim point (13.98 m away) at 46.91, 9.24, -49.05
ACTOR   shot 7 t=39.85  def1's head is inside def4's hat by 4 cm at 47.37, 9.33, -132.00: move one of them, or send the fall or walk another way
ACTOR   shot 7 t=40.35  def2's hat is inside def3's hat by 17 cm at 47.27, 9.55, -126.99: move one of them, or send the fall or walk another way
ACTOR   shot 7 t=40.85  def2's head is inside def4's head by 11 cm at 47.37, 9.33, -127.00: move one of them, or send the fall or walk another way
ACTOR   shot 7 t=41.85  def3's head is inside def4's head by 21 cm at 47.37, 9.33, -122.50: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=42.57  hW1's head is inside gr0's hat by 15 cm at -2.95, 15.62, -1.03: move one of them, or send the fall or walk another way
TANGENT shot 8 t=42.57  in the picture hW1's foot is on hW0's head (2.0 m apart in depth): move one of them, or the camera
TANGENT shot 8 t=42.57  in the picture gr0's foot is on hW0's head (1.9 m apart in depth): move one of them, or the camera
TANGENT shot 8 t=42.57  in the picture hW2's foot is on hW1's head (2.0 m apart in depth): move one of them, or the camera
TANGENT shot 8 t=46.07  in the picture hE2's foot is on hE1's head (2.0 m apart in depth): move one of them, or the camera
TANGENT shot 8 t=46.32  in the picture hE1's foot is on hE0's head (2.0 m apart in depth): move one of them, or the camera
HIDDEN  shot 8 t=46.82  hE0 (mid-frame) is hidden behind a cylinder 37.37 m from the camera, at -0.09, 19.74, 12.79
HIDDEN  shot 8 t=46.82  hE1 (mid-frame) is hidden behind a cylinder 36.91 m from the camera, at -0.20, 20.46, 13.01
HIDDEN  shot 8 t=46.82  hE2 (mid-frame) is hidden behind a cylinder 39.77 m from the camera, at 0.38, 20.09, 10.17
FEET    shot 8 t=48.07  hE0: arms or legs 4 cm into the surface (at 2.63, 14.02, 0.36)
FEET    shot 8 t=48.07  hE1: arms or legs 4 cm into the surface (at 2.91, 14.30, -1.34)
FEET    shot 8 t=48.07  hW0: arms or legs 4 cm into the surface (at -2.67, 14.02, 0.36)
FEET    shot 8 t=48.07  hW1: arms or legs 4 cm into the surface (at -2.93, 14.30, -1.34)
REACH   shot 8 t=48.07  hW2: the left hand stops 6 cm short of what it was sent to touch (at -3.09, 15.73, -3.31): move the actor closer
REACH   shot 8 t=48.32  hE2: the right hand stops 6 cm short of what it was sent to touch (at 3.08, 15.84, -4.29): move the actor closer
ACTOR   shot 8 t=48.32  hW0's head is inside gr0's head by 2 cm at -2.67, 15.44, -0.58: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=48.57  hE1's head is inside gr1's hat by 17 cm at 2.93, 15.83, -3.31: move one of them, or send the fall or walk another way
ACTOR   shot 8 t=49.07  hE0's head is inside gr1's head by 29 cm at 2.63, 15.88, -3.67: move one of them, or send the fall or walk another way
FEET    shot 8 t=50.32  hE2: feet 4 cm above the surface (at 3.23, 14.89, -12.25)
FEET    shot 8 t=50.32  hW2: feet 4 cm above the surface (at -3.27, 14.89, -12.25)
HIDDEN  shot 8 t=50.57  gr1 (mid-frame) is hidden behind a roundedbox 20.22 m from the camera, at 1.13, 15.86, -2.31
FEET    shot 8 t=50.82  hE1: feet 4 cm above the surface (at 2.93, 14.83, -12.61)
FEET    shot 8 t=50.82  hW1: feet 4 cm above the surface (at -2.97, 14.83, -12.61)
FEET    shot 8 t=52.32  hE2: feet 4 cm into the surface (at 3.23, 12.18, -20.31)
FEET    shot 8 t=52.32  hW2: feet 4 cm into the surface (at -3.26, 12.18, -20.31)
FEET    shot 8 t=53.07  hE0: feet 3 cm above the surface (at 2.69, 13.55, -17.36)
HIDDEN  shot 9 t=56.12  kE0 (mid-frame) is hidden behind a buffer 18.75 m from the camera, at -1.38, 17.89, -8.64
HIDDEN  shot 9 t=56.12  kE2 (mid-frame) is hidden behind a roundedbox 23.49 m from the camera, at -0.48, 15.75, -12.78
```

## 058-forger-painted-to-escape

Camera (flightcheck):

```
5  37.77  44.74      7 /   10     0.091 / 0.499    0.063    0.20  0.00   41.00 s  SLIDE           court: the scientists cut samples; treason dropp
7  52.11  61.02     12 /   19     0.093 / 0.795    0.080    0.15  0.02   57.80 s  SLIDE           reveal: the cutaway; the paint sets rock hard; t
```
Space (spatialcheck):

```
ACTOR   shot 0 t=0.02  guard's hat is inside wit0's head by 21 cm at -0.50, 1.57, -2.58: move one of them, or send the fall or walk another way
HIDDEN  shot 0 t=0.02  guard (mid-frame) is hidden behind a roundedbox 4.87 m from the camera, at -0.28, 1.44, -1.25
ACTOR   shot 2 t=10.94  han's head is inside officer's hat by 9 cm at 0.00, 1.20, -0.89: move one of them, or send the fall or walk another way
TIGHT   shot 3 t=23.78  expert's head fills 49% of the frame's width (camera 2.75 m away, fov 40): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 3 t=29.53  officer's head fills 45% of the frame's width (camera 3.04 m away, fov 39): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 4 t=32.55  guard's head is inside rep0's hat by 4 cm at -0.49, 1.33, -2.57: move one of them, or send the fall or walk another way
ACTOR   shot 4 t=32.55  wit0's head is inside rep0's hat by 17 cm at -1.03, 1.33, -2.27: move one of them, or send the fall or walk another way
ACTOR   shot 5 t=37.79  han's head is inside guard's hat by 6 cm at 1.13, 1.33, -1.18: move one of them, or send the fall or walk another way
TIGHT   shot 5 t=38.04  sci's head fills 47% of the frame's width (camera 2.90 m away, fov 40): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 6 t=45.26  han's head fills 46% of the frame's width (camera 2.83 m away, fov 41): pull back or widen (25-40% is a Ricks close-up)
HIDDEN  shot 8 t=61.04  guard (mid-frame) is hidden behind a roundedbox 5.18 m from the camera, at -0.29, 1.44, -1.25
```

## 059-statues-walked-to-coast

The check could not run:

```
```
Camera (flightcheck):

```
5  20.07  27.76      7 /   15     0.038 / 0.370    0.060    0.10  0.01   25.00 s  SLIDE           trial 1986: twisting it forward upright; chipped
6  27.76  36.82      8 /    9     0.071 / 1.285    0.064    0.12  0.01   33.03 s  SLIDE           road: broken statues along the old road; uphill
8  48.08  63.42     12 /   30     0.107 / 0.442    0.116    0.23  0.01   51.80 s  SLIDE           field reveal: the lean, the curved base, two tea
```

## 060-jaffa-cake-legally-cake

Space (spatialcheck):

```
ACTOR   shot 0 t=0.02  rep0's head is inside baker0's hat by 3 cm at -0.94, 1.33, -0.92: move one of them, or send the fall or walk another way
TIGHT   shot 0 t=0.02  rep0's head fills 54% of the frame's width (camera 2.82 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 0 t=0.02  baker0's head fills 52% of the frame's width (camera 2.92 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
ACTOR   shot 0 t=3.77  baker's hat is inside rep's head by 5 cm at -0.60, 1.62, -6.55: move one of them, or send the fall or walk another way
TANGENT shot 1 t=20.31  in the picture baker's foot is on officer's head (7.5 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=20.31  in the picture rep's foot is on officer's head (8.1 m apart in depth): move one of them, or the camera
HIDDEN  shot 1 t=20.31  baker (mid-frame) is hidden behind a roundedbox 7.74 m from the camera, at -0.07, 1.39, -4.62
TIGHT   shot 1 t=20.31  officer's head fills 61% of the frame's width (camera 2.37 m away, fov 38): pull back or widen (25-40% is a Ricks close-up)
TANGENT shot 1 t=21.56  in the picture memA's foot is on officer's head (4.5 m apart in depth): move one of them, or the camera
HIDDEN  shot 1 t=23.06  rep (mid-frame) is hidden behind a roundedbox 6.99 m from the camera, at -0.07, 1.41, -4.62
REACH   shot 1 t=25.56  officer: the right hand stops 8 cm short of what it was sent to touch (at 1.53, 1.24, 0.47): move the actor closer
TIGHT   shot 1 t=30.81  rep's head fills 46% of the frame's width (camera 3.31 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
TANGENT shot 1 t=34.31  in the picture chair's foot is on officer's head (4.5 m apart in depth): move one of them, or the camera
TANGENT shot 1 t=34.31  in the picture memB's foot is on officer's head (4.7 m apart in depth): move one of them, or the camera
TANGENT shot 2 t=57.47  in the picture memA's foot is on baker's head (2.9 m apart in depth): move one of them, or the camera
TIGHT   shot 2 t=57.47  baker's head fills 68% of the frame's width (camera 2.29 m away, fov 35): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 3 t=60.88  rep0's head fills 52% of the frame's width (camera 2.92 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 3 t=60.88  baker0's head fills 50% of the frame's width (camera 3.02 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
```

## 097-wheel-lifts-boats

Camera (flightcheck):

```
0   0.00  18.70      4 /    6     0.101 / 0.218    0.029    0.03  0.11   15.17 s  PAN             hillside: two canals 24 m apart; a lock is dug;
2  29.20  39.90      4 /    7     0.160 / 0.409    0.114    0.01  0.26   38.67 s  SLIDE,PAN       reveal: the boat lowered in; the ghost tips; it
4  47.40  51.70      2 /    3     0.152 / 0.210    0.012    0.20  0.07   47.60 s  PAN             wheel: the wheel turns, the boat rises 24 m, the
```
Space (spatialcheck):

```
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 15.90, 25.20, -3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 15.90, 25.20, 3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 23.90, 25.20, -3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 23.90, 25.20, 3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 31.90, 25.20, -3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 31.90, 25.20, 3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 39.90, 25.20, -3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 39.90, 25.20, 3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 47.90, 25.20, -3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 47.90, 25.20, 3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 55.90, 25.20, -3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 55.90, 25.20, 3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 63.90, 25.20, -3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 63.90, 25.20, 3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 71.90, 25.20, -3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 71.90, 25.20, 3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 79.90, 25.20, -3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 79.90, 25.20, 3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 87.90, 25.20, -3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 87.90, 25.20, 3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 95.90, 25.20, -3.45: 8 cm over the surface
FLOAT   shot 1 t=18.97  a 0.12 x 1.00 x 0.12 m prop at 95.90, 25.20, 3.45: 8 cm over the surface
BLOCK   shot 1 t=25.97  something 26.47 m from the camera hides the aim point (36.19 m away) at -14.95, 6.29, 3.65
FLOAT   shot 2 t=29.22  a 0.12 x 1.70 x 0.08 m prop at 0.00, 10.45, -0.20: 55 cm over the surface
FLOAT   shot 2 t=31.72  a 0.33 x 1.70 x 0.08 m prop at -0.10, 10.44, -0.10: 54 cm over the surface
FLOAT   shot 2 t=38.97  a 2.25 x 1.06 x 0.26 m prop at 0.00, 13.27, 0.20: 337 cm over the surface
BLOCK   shot 4 t=50.17  something 34.74 m from the camera hides the aim point (45.87 m away) at -11.69, 19.13, -6.64
BLOCK   shot 4 t=50.67  something 35.66 m from the camera hides the aim point (45.37 m away) at -10.22, 20.47, -5.72
BLOCK   shot 4 t=51.67  something 37.45 m from the camera hides the aim point (44.82 m away) at -7.93, 21.96, -4.28
BLOCK   shot 6 t=60.72  something 58.71 m from the camera hides the aim point (69.73 m away) at -13.41, 16.30, -1.59
```

## 098-road-vanishes-twice-a-day

Camera (flightcheck):

```
0   0.00   9.54      8 /   28     0.350 / 1.760    0.092    0.06  0.47    6.87 s  SLIDE,PAN       shore: the island across the flats; the 4 KM tap
1   9.54  16.85     20 /   44     0.455 / 2.994    0.096    0.45  0.18   11.67 s  SLIDE,PAN       tide: the sea rises over the road; the pole read
2  16.85  22.38     10 /   11     0.050 / 0.353    0.079    0.47  0.04   17.17 s  SLIDE           caught: cars stall halfway; the water is rising
6  38.21  49.07      7 /   13     0.025 / 0.460    0.090    0.26  0.00   40.47 s  SLIDE           hero: a car crawls onto the island, the sea wash
```
Space (spatialcheck):

```
FLOAT   shot 0 t=2.02  a 2.91 x 1.74 x 2.99 m prop at 604.33, 20.34, -73.53: nothing under it
FLOAT   shot 1 t=10.31  a 2.91 x 1.75 x 2.97 m prop at 513.31, 21.44, 10.49: nothing under it
FLOAT   shot 1 t=13.06  a 2.98 x 1.70 x 2.99 m prop at 337.79, 14.75, -65.64: nothing under it
```

## 099-gates-hide-under-the-sea

Camera (flightcheck):

```
4  34.12  46.22     10 /   15     0.021 / 0.508    0.078    0.04  0.05   40.43 s  SLIDE           barrier: the gates are dropped in and counted; t
```
Space (spatialcheck):

```
BLOCK   shot 1 t=13.75  something 23.46 m from the camera hides the aim point (28.37 m away) at -0.04, 3.16, -7.89
```

## 101-dug-under-leaning-tower

Camera (flightcheck):

```
2   3.69   7.83     15 /   40     0.385 / 0.807    0.198    0.48  0.20    7.03 s  SLIDE,PAN       piazza: Italy shut it to visitors
3   7.83  13.42     14 /   17     0.125 / 1.144    0.105    0.17  0.09   11.87 s  SLIDE,PAN       piazza: 600 tons of lead, like a paperweight
10  25.34  31.90     14 /   48     0.106 / 0.260    0.088    0.06  0.19   31.40 s  TURN            office: an idea that sounded mad
16  48.30  54.48     11 /   30     0.258 / 0.786    0.097    0.58  1.00   54.33 s  SLIDE,PAN       cafe: a table with one short leg
17  54.48  60.15      8 /   13     0.371 / 0.856    0.145    1.30  0.21   54.83 s  SLIDE,PAN       section: the soft south side; lowering the north
```
Space (spatialcheck):

```
HIDDEN  shot 2 t=6.96  guard (mid-frame) is hidden behind a plane 7.34 m from the camera, at -0.34, 1.37, 14.07
FEET    shot 9 t=23.87  eng1: arms or legs 3 cm above the surface (at -14.87, 0.03, 9.59)
ACTOR   shot 9 t=23.87  eng1's hat is inside eng2's hat by 12 cm at -14.87, 1.46, 9.59: move one of them, or send the fall or walk another way
REACH   shot 10 t=28.11  burland: the right hand stops 11 cm short of what it was sent to touch (at -0.24, 0.98, -0.34): move the actor closer
TIGHT   shot 10 t=29.61  burland's head fills 49% of the frame's width (camera 2.89 m away, fov 39): pull back or widen (25-40% is a Ricks close-up)
TIGHT   shot 11 t=31.92  worker's head fills 56% of the frame's width (camera 2.69 m away, fov 36): pull back or widen (25-40% is a Ricks close-up)
FEET    shot 14 t=43.73  driller: feet 4 cm above the surface (at -17.06, 0.04, 8.66)
BLOCK   shot 14 t=43.73  something 39.29 m from the camera hides the aim point (56.25 m away) at 1.16, 31.51, 7.46
BLOCK   shot 14 t=44.23  something 39.52 m from the camera hides the aim point (54.47 m away) at 1.13, 31.77, 6.32
BLOCK   shot 14 t=44.48  something 39.14 m from the camera hides the aim point (53.40 m away) at 1.09, 31.54, 6.00
FLOAT   shot 15 t=47.67  a 0.91 x 1.55 x 0.74 m prop at 3.24, 0.04, 22.60: 4 cm over the surface
FLOAT   shot 15 t=47.67  a 1.17 x 1.69 x 1.17 m prop at 3.35, 0.05, 17.34: 5 cm over the surface
FLOAT   shot 15 t=47.67  a 0.97 x 1.76 x 0.97 m prop at 7.95, 0.04, 22.72: 4 cm over the surface
FLOAT   shot 15 t=47.67  a 0.71 x 1.47 x 0.86 m prop at 7.71, 0.04, 17.79: 4 cm over the surface
FLOAT   shot 15 t=47.67  a 1.07 x 1.73 x 0.98 m prop at 6.95, 0.04, 16.27: 4 cm over the surface
FLOAT   shot 15 t=47.67  a 0.75 x 1.63 x 0.85 m prop at 8.56, 0.04, 18.47: 4 cm over the surface
FLOAT   shot 15 t=47.67  a 1.05 x 1.59 x 1.05 m prop at 6.42, 0.04, 17.36: 4 cm over the surface
FLOAT   shot 15 t=47.67  a 0.94 x 1.77 x 0.98 m prop at 4.67, 0.04, 19.21: 4 cm over the surface
TIGHT   shot 16 t=51.32  waiter's head fills 47% of the frame's width (camera 2.87 m away, fov 40): pull back or widen (25-40% is a Ricks close-up)
REACH   shot 16 t=53.32  waiter: the right hand stops 8 cm short of what it was sent to touch (at -0.29, 0.18, -0.59): move the actor closer
HIDDEN  shot 16 t=53.32  waiter (mid-frame) is hidden behind a roundedbox 1.30 m from the camera, at -0.12, 0.71, 0.39
ACTOR   shot 18 t=60.17  t1's hat is inside t2's head by 14 cm at -0.61, 1.64, 12.17: move one of them, or send the fall or walk another way
ACTOR   shot 18 t=60.17  t2's head is inside t3's hat by 23 cm at -0.01, 1.34, 11.67: move one of them, or send the fall or walk another way
```

## Clean

061-rocket-newspaper-said-couldnt-fly, 062-monk-lifted-oxen-with-mud, 063-plane-window-inside-eye, 064-lighthouse-built-like-oak, 065-warship-sent-to-change-lunch, 066-tunnel-crews-missed-each-other, 067-same-island-two-shipwrecks, 068-mortar-fired-at-shipwreck, 069-lungs-should-have-been-crushed, 070-rescue-bell-on-sunken-sub, 071-rifles-fired-by-dripping-water, 072-glider-built-in-prison-attic, 073-gauze-mask-doctor-refused, 074-swaying-pagoda-nailed-still, 075-tiny-animals-in-a-drop, 076-blood-goes-in-a-circle, 077-water-pumped-uphill-to-desert, 078-pigeons-steered-a-bomb, 079-sailed-without-compass-or-map, 080-tally-sticks-burned-parliament, 081-sculpture-taxed-as-utensil, 082-dug-up-street-for-palace, 083-bridge-that-sprays-water, 084-cat-food-tin-hovercraft, 085-lily-leaf-held-palace, 086-wire-thorns-held-longhorns, 087-ran-out-of-boiling-oil, 088-froze-hillside-to-stop-slide, 089-boulder-rolled-on-bronze-balls, 090-noise-caught-fake-deafness, 091-paralysed-volunteers-to-test-breathing, 092-car-built-to-crumple, 093-syrup-barrels-full-of-water, 094-train-reversed-up-mountain, 095-bats-saw-with-their-ears, 096-straight-cable-beaten-by-air, 100-worm-tunnel-remake

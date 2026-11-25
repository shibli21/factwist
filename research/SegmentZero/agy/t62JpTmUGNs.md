I am analyzing the video file `../videos/t62JpTmUGNs.mp4`. The scene detection script is currently processing all 1,851 frames. I will inspect the frames and report the complete analysis shortly.
I am checking the frame difference peaks to pinpoint every shot boundary and camera move. I will review the results in a moment.
### 1) Character Motion
* **Style & Rigging**: 2D digital cutout/vector puppets parented to 3D surfaces. Uniform-width black strokes, circular mitten hands, and zero squash-and-stretch or overshoot.
* **Interpolation**: Stepped/held poses (animated on 2s and 3s) rather than smooth spline interpolation.
* **Facial Rigging & Lip Sync**: Mouths do **not** lip-sync with speech. Facial expressions are static 2D decals that switch via instant stepped sprite swaps (no blending/morphing).
  * **0.0–2.8s (Pouring)**: Sand engineer stands on boiler; static slight smile (`:)`). Arms are black stick lines bent at the elbow holding the sack (`SAND 100 LB`), tipping sand into the dome.
  * **7.4–9.2s (Idle)**: Static pose atop boiler with hand on hip; zero breathing, sway, or blinking.
  * **11.0–12.8s (Taunting/Laughing)**: Red engineer leans out cab; holds a static wide open-mouth grin (`:D`) without mouth flap.
  * **18.6–20.0s (Idle in Cab)**: Blue engineer and cat in cab window; held deadpan expression (`-_-`); no blinking or bobbing.
  * **40.2–41.2s (Panic)**: Instant stepped swap from smirk to wide eyes, circular open mouth (`:O`), and sweat drops popping beside his cap.
  * **41.4–44.6s (Walk/Run Cycle)**: Stick figure in striped socks runs in place on 2s. Legs bend in exaggerated circular arcs at the knees; arms pump in opposition; torso bobs vertically.
  * **50.6–51.4s (Pulling Lever)**: Blue engineer’s straight stick arm linearly rotates backward with the red lever knob.
  * **56.6–58.6s (Waving/Begging)**: Red engineer flails one stick arm up and down frantically in a stepped 2-frame cycle.
  * **58.8–59.8s (Deadpan)**: Blue engineer looks back with a rigid, flat-mouth expression.
  * **60.2–61.6s (Cat)**: Sits in dome; at 61.2s, eyes close and mouth snaps open into a 2-frame meow (`:D`).

---

### 2) Camera & Transitions
1. **0.0–4.6s**: Medium profile shot pushing in along the boiler toward the drive wheels. *Transition (4.6s)*: Fast whip blur pan to the right.
2. **4.8–7.2s**: High-angle crane/tracking shot moving backward overhead following the freight train. *Transition (7.3s)*: Fast whip blur pan left.
3. **7.4–9.4s**: Medium profile shot of blue locomotive at station; static with slight drift. *Transition (9.6s)*: Whip blur right.
4. **9.6–13.0s**: Low tracking shot following red engine pulling up beside blue engine. *Transition (13.1s)*: Fast whip blur pan right.
5. **13.2–15.7s**: Side tracking shot alongside red tender car. *Transition (15.8–16.1s)*: White flash / overexposure washout.
6. **16.2–20.2s**: Low-angle ground tracking shot as red train rushes past, panning to blue cab. *Transition (20.3–20.5s)*: White flash washout.
7. **20.6–24.4s**: High aerial drone/crane shot pulling backward over both racing trains. *Transition (24.5–24.7s)*: White flash washout.
8. **24.8–28.4s**: Low tracking shot along red wheels tilting to cab, then pulling back to high rear chase. *Transition (28.5–28.7s)*: White flash washout.
9. **28.8–35.4s**: Low-angle track up Hill 2, fast push-in to slipping drive wheels, whip up to cab. *Transition (35.5–35.7s)*: White flash washout.
10. **35.8–41.3s**: Low track over leaf-covered rails, rapid push-in to spinning wheels, tilt up to panicked cab. *Transition (41.33s)*: Hard cut.
11. **41.33–44.77s**: Static front low-angle shot in kitchen interior. *Transition (44.77s)*: Hard cut.
12. **44.77–49.0s**: Macro close-up on slipping wheel and wet rail contact. *Transition (49.0–49.4s)*: Whip pan right.
13. **49.4–53.4s**: Lateral tracking shot with blue cab, pushing in to wheel sanders. *Transition (53.3s)*: Whip blur right.
14. **53.6–58.8s**: Lateral tracking shot as blue train overtakes sliding red train. *Transition (58.8s)*: Whip pan right.
15. **58.8–60.0s**: Close tracking shot on blue cab window. *Transition (60.1s)*: Whip pan forward along boiler.
16. **60.2–61.7s**: Low-angle medium close-up tracking cat in sand dome.

---

### 3) Effects
* **Motion Blur**: Heavy horizontal directional blur on whip transitions; rotational blur on wheel spokes (30.6s, 38.6s, 45.0s).
* **Depth of Field (DoF)**: Shallow focus with blurred backgrounds in close-up/macro shots (3.4s, 11.5s, 45.2s, 60.5s).
* **Bloom & Glare**: Specular sun glints on brass fixtures (0.8s, 8.4s); high bloom on friction sparks; 5 full-screen whiteout bloom flashes (16.0s, 20.4s, 24.6s, 28.6s, 35.5s).
* **Particles**: Volumetric smoke plumes from stacks; dense orange friction spark showers (30.6–35.0s, 38.4–41.2s, 44.8–48.8s); vertical rain streaks (29.4–41.2s, 49.0–61.7s).
* **Diagram Overlays & Labels**: 3D bounding boxes with `$ PAID` (5.6s); cyan internal blueprint with `1 TON` and `$0` badges (7.4–9.2s); tender cutaway with `COAL` and `WATER` layers (14.4–15.6s); top elevation profile HUD with hill numbers `1`, `2`, `3` (20.6–24.2s); `HILL 1/2/3` badges; `GRIP ❌` (48.3s) and `GRIP ✔` (52.6s); UI pill `🔔 Subscribe for more` (60.6s); watermark `@ SEGMENT ZERO` (top-left).

---

### 4) Captions
* **Pacing**: Rapid 1–3 words per pop, synced tightly to voice cadence.
* **Placement**: Lower-third center (y ≈ 70%).
* **Styling & Animation**: Bold rounded sans-serif font, solid white with heavy black stroke. Snaps in with a fast scale-pop on key words; no opacity fades.

---

### 5) Audio
* **Voice**: Mid-20s/30s American male; brisk, engaging edutainment pace (~165 wpm). Voice acts characters (mocking/arrogant red engineer, deadpan blue engineer).
* **Music**: Driving acoustic guitar with double bass and light percussion, building tension during wheel slip and resolving on the punchline.
* **SFX**: Chuffing steam engine, whistles, pouring sand hiss, metallic screeching/sparking friction, lever click (50.8s), kitchen sock slides (41.5s), and a clean cat "meow" (61.2s).

---

### 6) AI vs 3D Render
* **Verdict**: **100% consistent 3D CGI render + 2D motion graphics. No AI generation.**
* **Evidence**:
  * Mechanical assemblies (side rods, valve gear, brake shoes, boiler rivets) maintain rigid geometric accuracy and correct rotational axes across full camera moves (e.g., 3.8s, 25.4s, 46.0s).
  * Graphic overlays and texture labels (`SAND 100 LB`, `SAND CREEK`, engine `#1`) are locked in 3D space with zero temporal jitter, boiling, or morphological warping.

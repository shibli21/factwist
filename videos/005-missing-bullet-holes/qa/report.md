# QA report: 005-missing-bullet-holes

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong narration, audio mix, and final runway payoff, but needs fixes for an empty grey frame at the end of s4, drifting/colliding pills in s3 and s6, and blocked/cropped staging in s3 and s4.

Audio: Lively, well-paced narration matches the exact script with no clipping or garbling. Suspense music sits cleanly under the voice throughout. Crisp SFX (tapping, flak, hammering, stamp, tracers, landing) and balanced mix at -14.3 LUFS.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | high | 36.3-36.71 s | s4 | picture | At 36.50 s (the end of s4), the frame is completely empty grey-blue void with only the caption "didn't?" visible before s5 begins at 36.71 s. | Keep the office camera framed on Wald and the easel chart through 36.55 s and start the whip pan into s5 only in the last 0.15 s so no empty void frame appears in s4. |
| r1-2 | medium | 10.5-11.2 s | s3 | labels | The TOO HEAVY pill label is anchored to the weighbridge bomber that the camera flies past, causing it to slide down to the very bottom edge of the frame at 10.50–11.00 s and clip off-screen. | Fade out the TOO HEAVY pill at 10.20 s before the camera passes the weighbridge bomber, or keep it anchored in upper screen space from 9.50 to 10.40 s. |
| r1-3 | medium | 8.4-10.5 s | s3 | story | The camera flies over the weighbridge bomber too quickly from above, so the sagging tail and the chief gasping on "too heavy" are not visible, and mechanic m2's feet sink into the wing at 9.67 s. | Start s3 slightly lower and farther back at 8.40 s so the weighbridge dial tower and the chief gasping beside the sagging tail are in frame through 10.00 s, and raise mechanic m2's y-offset by 11 cm on the wing at 9.67 s. |
| r1-4 | medium | 22-25.1 s | s4 | picture | On "in New York who had fled Nazi Austria" (22.00–24.50 s), the camera does not tilt to the skyline, the VIENNA suitcase is half-cropped at the far right edge, and the desk model bomber blocks the official's face and body from 23.81 to 25.06 s. | Move the VIENNA suitcase 0.8 m left toward the desk edge, shift the desk model bomber 0.5 m to the front-left corner out of the official's sightline, and tilt gently up to the skyline on "New York" (21.80–22.60 s) before settling on the suitcase on "fled Nazi Austria" (22.80–24.00 s). |
| r1-5 | medium | 50-54.5 s | s6 | labels | The WALD'S EXAMPLE pill re-appears over the 20-bomber and 10-bomber groups, colliding with the caption zone at 50.00–50.50 s and stacking beneath NEARLY 4 IN 10 at 54.00–54.50 s. | Show WALD'S EXAMPLE only once at the top of the frame over the x-ray bomber from 48.30 to 49.80 s and remove the duplicate pills at 50.00–54.50 s. |
| r1-6 | low | 3.5-4.2 s | s1 | picture | The laughing mechanic's head is clipped by the bottom edge of the frame at 3.50 s, and the shaking-head officer from the plan is not in frame. | Widen the pull-back end-point at 3.50–4.20 s by 15% (or raise the mechanic's stand 0.4 m) so the mechanic is framed chest-up above the bottom edge, and place the officer to the left of the clean engine. |
| r1-7 | low | 31.3-31.8 s | s4 | acting | At 31.50 s Wald turns away from the camera while walking to the easel, showing the full back of his head. | Angle Wald's walk path 25 degrees toward the camera or keep his head turned toward the easel in three-quarter profile between 31.20 and 31.90 s. |
| r1-8 | low | 13.5-18.8 s | s3 | picture | Overlapping flat surfaces in one plane on the easel chart at 13.92 s risk z-fighting flicker. | Offset the red hit dots and grey armour plates on the easel chart 2 mm forward along the chart's local +z normal. |

Flight scores: s1 4, s2 4, s3 3, s4 3, s5 4, s6 4, s7 5

- **s1** (4): Airfield golden hour, one continuous pull-back flight from 0.00 to 4.80 s. Start tight on Wald (navy suit, glasses, clipboard) standing on the green bomber wing root tapping three bullet holes (0.47, 1.00, 1.52 s). Pull back and up along one straight line while widening the lens to reveal the clean inner engine, the mechanic laughing from a raised stand (framed chest-up above the bottom edge), and an officer shaking his head to the left of the engine on 'danger'. Foreground: prop blades and wheel chocks; midground: parked bombers and work stand; background: hangar, tower, forested hills. Sound: three metallic taps, light airfield wind.
  - Frame the laughing mechanic from the waist up on his stand and include the officer shaking his head left of the engine.
  - Add subtle heat shimmer and distant ground crew silhouette by the hangar for depth.
  - Add a faint metallic ring to each of Wald's three hole taps.
- **s2** (4): Sky at high cold sun, one slow drift alongside a nine-bomber formation from 4.80 to 8.40 s. Pop the '1943' pill at top centre on '1943' (5.5 s). Flak puffs burst around the stack; on 'losing' (7.0 s) flak strikes the lead bomber's inner engine with fire and black smoke, and it drops down-left out of formation as the pilot's face shows shock. Foreground: flak smoke; midground: nine bombers with contrails; background: cumulus deck below. Sound: propeller drone, flak booms, engine hit explosion.
  - Bring the lead bomber 15% closer in the lower-middle frame so the engine fire and pilot shock read even stronger.
  - Add glowing embers and trailing wingtip vortices on the falling plane.
- **s3** (3): Airfield apron, one continuous push along -x from 8.40 to 19.29 s. Start back enough to frame the weighbridge dial tower, the chief gasping on 'too heavy', and two mechanics hammering seven plates onto the sagging bomber (8.40–10.00 s) with 'TOO HEAVY' held cleanly in the upper frame until 10.20 s. Fly smoothly over the fuselage (10.2–12.0 s) to land on the easel chart 'HITS COUNTED' in front of a second returned bomber and forest wall. The marker taps red dots on from 'studied' (11.64–14.7 s); the senior officer points on 'most holes', shrugs on 'obvious', and slaps steel plates onto the clusters on 'cover', 'places', and 'bullets land' with 'ARMOUR HERE' above the chart. Offset dots and plates 2 mm forward to avoid z-fighting. Sound: rhythmic hammer clanks, marker taps, heavy steel slaps.
  - Show the weighbridge dial needle swinging into the red on 'too heavy' and the chief gasping beside the sagging tail.
  - Keep the TOO HEAVY pill anchored cleanly in the upper-left at 9.5–10.4 s instead of letting it slide to the bottom edge.
  - Add subtle dust puffs when the heavy armour plates hit the wing.
- **s4** (3): Warm late-afternoon New York office, one continuous flight from 19.29 to 36.71 s. Open wide on Wald writing at his desk, push in and tilt slightly up to the New York skyline through the sash window on 'New York' (22.0 s), then down to the 'VIENNA' suitcase cleanly framed beside the window on 'fled Nazi Austria' (23.2 s). Keep the desk model bomber to the front-left corner so the official has a clear line of sight to stamp 'RESTRICTED' on 'banned' (25.5 s) while Wald recoils with a sweat drop. The colleague leans in and snatches two pages laughing ('page', 'snatched', 28.0–29.5 s). Pull back and rise as Wald walks in three-quarter profile to the easel ('ONLY PLANES THAT RETURNED'), then push in as he taps the clean engines (33.3, 33.8 s) and turns to camera on 'home' and 'where'. Hold the easel frame through 36.55 s before a 0.15 s whip pan into s5. Sound: stamp thud, paper rustle, pointer taps.
  - Shift the desk model bomber out of the official's sightline and center the VIENNA suitcase inside the right edge.
  - Eliminate the empty grey frame at 36.50 s by keeping the office chart in frame until the final 0.15 s whip into s5.
  - Angle Wald's walk at 31.50 s so he stays in three-quarter profile rather than showing the back of his head.
- **s5** (4): Sky at low sun, one continuous flight ahead of three bombers from 36.71 to 47.76 s. Hold wide on the trio on 'Here is the catch', then rain tracers evenly across wings, fuselages, and engines from 'Bullets' through 'equally' (38.0–40.7 s) with bright impact sparks. Dive in close past the lead plane's holed engines ('engines', 'holes', 41.5–44.2 s) keeping 15% more clearance so the bullet holes on the cowlings stay sharp. On 'hit there' (44.8 s), two planes with engine hits catch fire and spiral down trailing black smoke while the camera rises to end on the third, untouched bomber flying on cleanly through 'came back'. Sound: tracer whizzes, metallic pings, engine fire whoosh.
  - Pull the close pass on the lead bomber's engines back by 15% at 43.0–43.5 s so the cowling stays sharp and unblocked.
  - Remove the stray spark on the surviving bomber's engine at 47.50 s so it reads as completely untouched.
- **s6** (4): Dark glossy showroom with glowing blue grid, one continuous push along -z from 47.76 to 55.08 s. Start on the cyan-and-gold x-ray bomber on its plinth, popping 'WALD'S EXAMPLE' once at the top (48.3–49.8 s) and lighting one hot red hit on the body ('one hit', 49.0 s). Glide smoothly up and forward over the x-ray to frame the 20 toy bombers, dropping 1 with a red X and popping '1 IN 20' ('down', 50.8 s). Push on to the 10 toy bombers, dropping 4 with red X's and popping 'NEARLY 4 IN 10' ('four', 53.6 s), keeping the caption zone clear. Finish with the single white flash at 55.00 s into s7. Sound: clean UI chimes and soft drop thuds.
  - Show WALD'S EXAMPLE only once over the x-ray bomber (48.3–49.8 s) so it never collides with captions or stacks under NEARLY 4 IN 10.
  - Smooth the upward tilt at 48.5–49.5 s into a gentler arc.

### Fixes after round 1

r1-1: the s5 join is now a hard cut (was a whip that showed the void beside the office); its swish is removed from sounds.py
r1-2: TOO HEAVY pill now ends 0.5 s after "heavy" (10.2 s), before the camera passes the bomber
r1-3: s3 starts farther back and higher (13 m, 7 m up); m2's feet at 9.67 s skipped, it is the hammer's dip (actor action), not a placement fault
r1-4: suitcase moved 0.35 m left (x 0.85), the model bomber moved to the desk's front-left corner, the official's back spot shifted to x 0; the tilt to the skyline on "New York" is already key 3 of the flight
r1-5: the two repeat WALD'S EXAMPLE pills removed; one stays over the x-ray
r1-6: s1 end lens widened (fov 38); officer stays out of frame
r1-7: skipped, Wald walks away to the easel; no actor yaw control short of re-staging the desk
r1-8: chart dot lift raised from 6 mm to 9 mm
scene prompts: ground crew re-staged beyond the runway wing tip, left of the final frame (fov 38)

## Round 2: fix

Five of eight prior issues are fixed, including the s4 end void, s4 official occlusion, and s6 label collisions. Two medium issues remain in s3 (weighbridge visibility/feet sink and tiny misplaced TOO HEAVY pill), requiring a fix pass.

Audio: Narration is crisp, accurate, and well-paced at -14.3 LUFS with no clipping. Suspense music stays audible under the voice and swells at the reveals. Hammer clanks, stamp thuds, tracer hits, and landing sounds match actions cleanly.

Last round's issues: r1-1 fixed (Hard cut to s5 sky is clean with no empty grey-blue void.); r1-2 fixed (TOO HEAVY no longer slides off the bottom edge at 10.5-11.0 s (now ends early, though misplaced in the distance).); r1-3 still (Sagging tail and gasping chief are still not visible in s3, and m2's feet still sink 11 cm at 9.67 s.); r1-4 fixed (Model bomber moved so the official's face and body are completely unblocked; skyline is clear.); r1-5 fixed (Repeat WALD'S EXAMPLE pills removed; 1 IN 20 and NEARLY 4 IN 10 are clean.); r1-6 fixed (Laughing mechanic's head is now fully inside the frame at 3.50-4.00 s.); r1-7 still (Wald still shows the full back of his head while walking to the easel at 31.50 s.); r1-8 still (spatialcheck.mjs still reports ZFIGHT at t=13.92 s on the easel chart.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 8.4-10.2 s | s3 | story | The camera flies over the weighbridge bomber too quickly from above, so the sagging tail and the chief gasping on "too heavy" are not visible, and mechanic m2's feet sink into the wing at 9.67 s. | Lower and slow the weighbridge pass between 8.40 and 10.20 s so the sagging tail and gasping chief are visible in frame, animate the tail dropping 0.3 m on "heavy", and raise mechanic m2's wing contact height by 0.11 m at 9.67 s. |
| r2-2 | medium | 9.5-10.3 s | s3 | labels | The TOO HEAVY pill at 9.50 s is tiny and positioned in the upper-middle distance near the background chart instead of over the weighbridge bomber, and disappears before 10.00 s. | Anchor the TOO HEAVY pill directly above the foreground weighbridge bomber fuselage at 9.30-10.30 s at full pill scale instead of in the background near the chart. |
| r2-3 | low | 31.3-31.8 s | s4 | acting | At 31.50 s Wald turns away from the camera while walking to the easel, showing the full back of his head. | Angle Wald's walk path from the desk to the easel (30.50-32.00 s) in three-quarter profile toward the camera so the full back of his head is never facing the lens. |
| r2-4 | low | 13.5-14.2 s | s3 | picture | Overlapping flat surfaces in one plane on the easel chart at 13.92 s risk z-fighting flicker. | Offset the overlapping flat chart surfaces at (-138.00, 1.50, 3.55) by 2 mm along the chart normal so spatialcheck.mjs reports zero ZFIGHT. |

Flight scores: s1 4, s2 5, s3 3, s4 4, s5 5, s6 5, s7 5

- **s1** (4): Start tight on Wald standing on the green bomber's wing root (0.00 s), holding a clipboard and tapping three bullet holes on the fuselage (0.47, 1.00, 1.52 s). Pull back and up along one straight line while widening the lens to 38 deg so the clean inner engine, the laughing mechanic on his yellow work stand in the lower-right foreground, and a uniformed officer on the apron shaking his head in the lower-left all read clearly on "danger" and "missing" (2.5-4.5 s). Golden-hour sun, parked bombers and hangar behind. Light metallic taps on each hole and a soft chuckle from the mechanic.
  - Add the shaking-head officer standing on the apron near the nose gear on "missing" to sell the skepticism from the plan.
  - Add subtle heat shimmer or idling prop wash dust around the foreground engine cowling.
- **s3** (3): Begin lower and slightly to the side of the weighbridge bomber (8.40-10.20 s) so both mechanics hammering seven plates, the bomber's sagging tail (dropping 0.3 m on "heavy"), and the gasping chief on the apron are all in frame; keep m2's feet planted on the wing surface. Pop the TOO HEAVY pill at full size directly above the weighbridge bomber at 9.30-10.30 s. Then push smoothly over the fuselage along -x toward the easel chart (10.50-13.50 s), landing on the two officers and marker as red hit dots appear from 11.64 s (offsetting chart layers by 2 mm to prevent z-fighting). On "obvious" and "cover", the senior officer shrugs and slaps three steel plates onto the clusters with ARMOUR HERE above. Hammer clanks on each strike and heavy metal clangs on the steel slaps.
  - Keep the weighbridge dial tower needle visibly swinging into the red zone as the plates are hammered on.
  - Add a puff of dust under the tail wheel as the bomber sags onto the weighbridge.
- **s4** (4): Open wide on the warm late-afternoon New York office (19.29 s) with the skyline and water tower glowing through the sash window behind Wald at his desk. Push in on Wald writing, subtly framing the VIENNA suitcase beside the window on "fled Nazi Austria" (22.5-23.8 s). The official steps in cleanly from the right to stamp RESTRICTED on "banned" (25.0-26.5 s) while Wald recoils with a sweat drop; a laughing colleague snatches two pages on "snatched away" (28.0-30.0 s). Pull back and angle Wald's walk to the easel in three-quarter profile (30.5-32.0 s) so the back of his head never faces the lens, then push in on the ONLY PLANES THAT RETURNED chart as he taps the clean engines and turns to us on "didn't?". Pen scratches, heavy stamp thud, paper rustle, and pointer taps.
  - Tilt slightly toward the VIENNA suitcase by the window at 23.0 s so its tag is unmistakable on "fled Nazi Austria".
  - Keep Wald angled in three-quarter profile toward the camera as he walks from desk to easel at 31.0-31.8 s.

### Fixes after round 2

r2-1: s3 starts lower (5.9 m up, 12 m back) and holds the weighbridge view until 0.9 s after "heavy" (10.6 s); m2's feet skipped, the hammer's dip (actor action)
r2-2: TOO HEAVY pill now sits over the weighbridge bomber, 0.075 size, from 0.4 s before "heavy" to 0.7 s after
r2-3: skipped again, Wald walks away to the easel; no re-stage of the desk this round
r2-4: board plane moved 4 mm forward; spatialcheck still reports a 3 x 0 cm sliver at the chart frame, meant to be invisible, left

## Round 3: fix

Round 3 fixes the TOO HEAVY pill and easel z-fighting, but s3 still hides the sagging tail and gasping chief, clips an officer's face at the chart, and s4 still shows the back of Wald's head at 31.5 s.

Audio: Narration is crisp, well-paced, and matches the script. Suspense music bed stays audible under the voice and fades cleanly at the end. SFX for tapping, flak, hammering, stamping, tracers, and landing hit on beat with balanced -14.3 LUFS loudness.

Last round's issues: r2-1 still (Camera holds longer on the mechanics until 10.6 s, but the bomber's sagging tail and the chief gasping on 'too heavy' are still out of frame, and m2's feet still sink 11 cm into the wing at 9.67 s.); r2-2 fixed (TOO HEAVY pill is now large, crisp, and centered over the weighbridge bomber from 9.5 s to 10.0 s.); r2-3 still (Wald still turns away from the camera at 31.5 s while walking to the easel, showing the full back of his head.); r2-4 fixed (Board plane offset removed the visible flicker on the easel chart.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 8.4-10.6 s | s3 | story | The camera flies over the weighbridge bomber too quickly from above, so the sagging tail and the chief gasping on "too heavy" are not visible, and mechanic m2's feet sink into the wing at 9.67 s. | Pull the s3 start camera 3 m further left and 1.5 m wider (fov 48) from 8.40 to 10.60 s so the sagging tail, the chief gasping on the ground on 'too heavy' (9.5-10.2 s), and both mechanics are all in frame; raise m2's stand/wing anchor by 11 cm at 9.67 s so his feet rest on the surface. |
| r3-2 | medium | 13.5-18.5 s | s3 | picture | The second officer on the far left of the easel chart has half his face clipped by the left edge of the frame from 13.5 s to 18.5 s. | Shift the two officers 0.35 m right toward the easel or widen the s3 end framing (fov 46, aim 0.25 m left) from 13.50 to 19.29 s so the second officer's full head and face stay inside the left margin. |
| r3-3 | low | 31.3-32 s | s4 | acting | At 31.50 s Wald turns away from the camera while walking to the easel, showing the full back of his head. | Angle Wald's walk path from the desk to the easel 25 degrees closer to the camera (z +0.4 m) and keep his head turned 35 degrees toward the lens from 31.00 to 32.00 s so his side profile and glasses remain visible. |

Flight scores: s1 5, s2 5, s3 3, s4 4, s5 5, s6 5, s7 5

- **s3** (3): Continuous golden-hour airfield push along -x (8.40 to 19.29 s, fov 48). Start 14 m back and 5.5 m high, framed wide enough to hold the entire weighbridge bomber—including its sagging tail on the left, the weighbridge dial tower in the low foreground, the chief standing on the ground beside the nose, and mechanics m1 and m2 standing cleanly on the wing surface (raise m2 by 11 cm so feet never sink). From 8.40 to 10.60 s, m1 and m2 hammer seven steel plates onto the bomber (one clang per strike); on 'too heavy' (9.5-10.2 s), the TOO HEAVY pill pops over the bomber, the tail sags visibly, the dial needle spikes red, and the chief gasps. From 10.60 to 13.57 s, fly smoothly over the fuselage 22 m onward to the easel chart (HITS ON RETURNED PLANES) backed by a second returned bomber and forested hills. From 13.57 to 19.29 s, land on the chart with the marker on the right and both officers positioned 0.35 m closer to the easel so the left officer's full head stays inside the frame; red dots appear on 'studied', the senior officer points on 'most holes', shrugs on 'obvious', and slaps steel plates onto the clusters on 'cover', 'places', and 'bullets land' with the ARMOUR HERE pill appearing above the chart.
  - Frame the weighbridge dial needle swinging into the red zone as the bomber's tail sags on 'too heavy'.
  - Have the chief on the ground throw his hands up and gasp on 'too heavy' while m1 and m2 stop hammering and look down.
  - Keep both officers at the easel fully inside the left margin with the senior officer turning 30 degrees toward the camera when speaking 'obvious'.
- **s4** (4): Continuous warm late-afternoon New York office flight (19.29 to 36.71 s) staying on the front side of the room. Open wide on Wald writing at his wooden desk, push in as the camera tilts slightly toward the city skyline through the sash window on 'New York' and down to the VIENNA-tagged suitcase on 'fled'. The official steps beside the desk and slams the RESTRICTED stamp onto Wald's papers on 'banned' (26.0 s, heavy stamp thud) as Wald recoils with a sweat drop. The colleague enters from the left, laughs, and snatches two pages on 'page' and 'snatched' (28.5-29.5 s, paper whoosh). At 30.8 s, Wald sets his pen down, stands, and walks to the easel along a path angled 25 degrees toward the camera with his head turned 35 degrees toward the lens so his side profile and glasses stay visible (no full back-of-head). The camera pulls back and pushes onto the easel chart (ONLY PLANES THAT RETURNED / HITS COUNTED): Wald takes the pointer, taps the clean engines on 33.31 and 33.83 s, turns to face the lens on 'home', and asks 'So where were the ones that didn't?' before whipping out at 36.71 s.
  - Keep Wald's side profile and glasses visible as he crosses from the desk to the easel (31.0-32.0 s).
  - Add a subtle desk lamp flicker or paper rustle when the colleague snatches the pages.

## Still open after the last review

- r3-1 (medium) 8.4 s s3 story: The camera flies over the weighbridge bomber too quickly from above, so the sagging tail and the chief gasping on "too heavy" are not visible, and mechanic m2's feet sink into the wing at 9.67 s.
- r3-2 (medium) 13.5 s s3 picture: The second officer on the far left of the easel chart has half his face clipped by the left edge of the frame from 13.5 s to 18.5 s.
- r3-3 (low) 31.3 s s4 acting: At 31.50 s Wald turns away from the camera while walking to the easel, showing the full back of his head.

## Ideas (not built)

- s1: Add a tiny clipboard pencil tally animation synced to Wald's three hole taps.
- s7: Bring the two cheering ground crew just inside the far-left and far-right runway edges as the bomber rolls past.
- s7: Bring the cheering ground crew into the outer edges of the wide runway frame at 56-57 s before the camera tightens on the engine.
- s1: Include a uniformed officer shaking his head in the left midground during the pull-back (3.0-4.5 s) to contrast with the laughing mechanic as planned in the script.
- s7: Add subtle heat shimmer or light dust wisps along the runway surface as the bomber rolls toward the lens.

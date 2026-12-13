# QA report: 019-bank-came-in-the-mail

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong narration, audio mix, and opening/ending flights, but s8 has jagged brown terrain artifacts and a missing 54¢ pill, s2 has an unreadable NO RAILROAD pill, s4 blocks the clerk's face, s5 drifts off-subject, and s6 lacks flames and visible driver.

Audio: Lively, clear narration matching the exact script with no mispronunciations or clipping. Suspense music stays audible under the voice, builds through the crash and map reveal, and fades cleanly. SFX (bill slap, stamp, chain snap, crash, whip swishes) are well-balanced at -14.4 LUFS.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | high | 41-54.29 s | s8 | picture | Large jagged, pixelated brown patches appear on the relief map terrain south of Vernal and near the left edge throughout the flight. | Raise or remove the sunken/coplanar terrain patch meshes (including the SUNK mesh at 46.27 s) so the relief map surface is smooth and continuous from 41.00 to 54.29 s. |
| r1-2 | medium | 53.18-54.06 s | s8 | labels | The SENDER PAID 54¢ pill never appears on 'The sender paid fifty-four.' (53.18-54.06 s). | Add the SENDER PAID 54¢ pill anchored near Vernal/the truck at 53.18 s on 'The sender paid fifty-four.' so the 75¢ vs 54¢ contrast reads clearly. |
| r1-3 | low | 41-47.5 s | s8 | labels | The SALT LAKE CITY town sign on the left (41.00-44.00 s) and MACK, COLO. on the right (46.50-47.50 s) are partially clipped by the frame edges. | Widen the initial map framing slightly or shift the SALT LAKE CITY and MACK, COLO. sign boards 0.4 units inward so both remain fully inside the frame. |
| r1-4 | medium | 6.5-7.3 s | s2 | labels | The NO RAILROAD pill at 6.50-7.00 s is anchored too far down the road, making it tiny and unreadable. | Anchor the NO RAILROAD pill closer to the camera (or scale it in screen space) at 6.30-7.20 s above the dirt road so it matches the size of 1916 and VERNAL, UTAH. |
| r1-5 | medium | 16.44-19.5 s | s4 | acting | During the clerk's lines (16.44-19.20 s), the clerk's mouth and lower face are blocked behind the crate on the scale, and Coltharp shows only the back of his head/hat for 4 seconds. | Shift the scale/crate slightly left of the clerk's sightline and turn Coltharp 30 degrees toward the camera in three-quarter profile from 15.00 to 19.50 s so the clerk's face is unobstructed and Coltharp's expression is visible. |
| r1-6 | medium | 24-24.23 s | s5 | camera | At 24.00 s, the camera drifts far left away from the post office crate stacks, leaving the stacks out of frame and showing an empty street. | Keep s5's camera push centered on the stacked crates and head-shaking clerk through 24.23 s instead of drifting left onto the empty street. |
| r1-7 | medium | 31.5-34.2 s | s6 | story | On 'and caught fire' (31.50-32.50 s) there is smoke and an orange glow but no visible flames, and the driver has run off-screen before 'The driver was fine' (32.64-33.26 s). | Add visible orange-yellow flame tongues to the overturned truck from 31.50 to 34.50 s, and keep the driver standing visibly in the right third of the frame shrugging on 'The driver was fine' at 32.64 s. |

Flight scores: s1 5, s2 3, s3 5, s4 3, s5 3, s6 3, s7 4, s8 2, s9 5

- **s2** (3): Golden-hour aerial push south along the single dirt road out of 1916 Vernal, Utah. Camera starts above the town grid with the red bank on the corner, cottonwoods along irrigation ditches, and irrigated fields; pushes steadily south toward distant flat-topped mesas. Pop pill 1916 at 3.5 s and VERNAL, UTAH at 4.5 s in the lower-middle frame. At 6.3 s, pop a large, screen-readable NO RAILROAD pill directly over the empty dirt road ahead, with a faint dust wisp drifting across the track.
  - Scale and anchor the NO RAILROAD pill near the camera so it reads clearly over the empty road.
  - Add a small dust devil or rolling sagebrush crossing the dirt road at 5.5 s to keep the push alive.
  - Add faint chimney smoke wisps rising from the town roofs in the foreground.
- **s4** (3): Warm post-office interior push along the counter. Foreground right: Coltharp angled in three-quarter profile so his face and expression stay visible; middle: brass platform scale with the open parcel-post crate slightly left of the clerk's sightline; background: the clerk behind the counter, face fully clear above/right of the crate, eyeing it and speaking 'That's a package. Where do you plan to put the other ones?' (16.4-19.2 s) before pointing to floor stacks by the door. On 19.6 s, Coltharp turns toward the lens, lifts a paper-wrapped brick as 10 BRICKS = 50 LB pops up, and the clerk stamps the crate label on 'crate'.
  - Keep the clerk's full face unobstructed above or beside the scale crate during his dialogue.
  - Turn Coltharp into three-quarter profile so we see his expressions instead of the back of his hat.
  - Add a puff of ink dust and a crisp thud when the clerk stamps the crate on 'crate'.
- **s5** (3): Street view outside the U.S. Post Office. Camera starts medium-wide on the growing pyramid of parcel-post crates on the boardwalk and pushes gently in as a drayman carries a crate from the left and drops it onto the stack on 'stacked' (23.2 s) while the clerk behind the stack shakes his head. Hold the framing centered on the stacks and clerk through 24.23 s until the cut.
  - Hold the framing on the stacked crates and head-shaking clerk until the cut at 24.23 s instead of drifting onto an empty street.
  - Have a second drayman wheel a hand truck of crates in the background porch.
- **s6** (3): Downhill roadside view looking up the dusty canyon road as the chain-drive U.S. Mail truck climbs toward camera. At 27.5 s, bright sparks burst from the rear sprocket on 'snapped' with CHAIN SNAPS pill. Driver hauls the brake lever, jumps clear to the right roadside at 29.3 s, and stays visible in the right third of the frame. Truck rolls backward, flips onto its side at 31.0 s scattering crates and bricks, and erupts in visible orange-yellow flames and dark smoke on 'caught fire' (31.5-34.5 s). Driver shrugs visibly on 'The driver was fine' as DRIVER UNHURT pops at 33.0 s, followed by MOST BRICKS LOST at 33.5 s.
  - Add bright stylized orange-and-yellow flame tongues to the overturned truck on 'caught fire'.
  - Keep the driver visible on the roadside at 30.5-34.5 s so he can shrug on 'The driver was fine'.
  - Scatter a few more loose red bricks and splintered crate planks around the wreck.
- **s7** (4): Street push toward the clerk standing in front of the Bank of Vernal, stacks of crates on the left, masons tapping courses of glossy pressed brick onto the rising facade behind him. At 34.5-35.5 s, the mail truck whooshes in and brakes to a visible stop at the far left edge on 'still the crates came'. MORE THAN 37 TONS pops over the stacks at 36.5 s. The clerk glances up at the rising wall, adjusts his glasses, then turns wide-eyed with a sweat drop to face the camera on 'front go up' (39.5-41.0 s).
  - Have the clerk glance up at the rising wall and adjust his glasses around 37.5 s before his wide-eyed turn to camera at 39.5 s.
  - Have the mail truck pull up and park visibly at the left edge on 'still the crates came' instead of vanishing immediately.
- **s8** (2): Dark room with warm overhead lamp on a glossy 3D relief map of eastern Utah and western Colorado, framed wide enough at 41.0 s that SALT LAKE CITY (left) and MACK, COLO. (right) signs sit cleanly inside the frame. Smooth continuous terrain mesh with no sunken or z-fighting brown patches. Slow eastbound push: PRICED BY DISTANCE at 42.5 s; cyan crow line and flapping toy crow to Vernal with ABOUT 125 MILES at 44.0 s; glowing orange rail route through Colorado with smoking toy train and NEARLY 400 MILES at 45.5 s; red truck route from Watson to Vernal at 48.5 s; POST OFFICE PAID 75¢ at 51.0 s, followed by SENDER PAID 54¢ at 53.18 s on 'fifty-four'.
  - Eliminate the jagged brown sunken/z-fighting terrain patches on the relief map.
  - Add the missing SENDER PAID 54¢ pill at 53.18 s to contrast with POST OFFICE PAID 75¢.
  - Keep SALT LAKE CITY and MACK, COLO. town signs fully inside the frame margins.

### Fixes after round 1

r1-1: the brown stepped patches were the table's wood top z-fighting through the plains (relief clamped to the table height); relief now floors at 0.06 above it. Terrain also no longer casts.
r1-4: NO RAILROAD pill anchored at z 38 (near the camera's path) and enlarged to 0.085.
r1-5: Coltharp turned to three-quarter (yaw -0.55), clerk moved left of the scale (x 0.3) and the camera to x 1.0, so his face clears the crate.
r1-6: flight 5 camera x held (PO_X + 5.0 to 4.8) so the stacks stay centred.
r1-7: flames 1.5x larger; the driver now stops at (1.4, 1.4) to the right of the lens line, facing the camera, and stays in frame.
r1-2: SENDER PAID 54 pill moved to the right (z 0.2) so it no longer sits behind the 75 pill.
r1-3: map start widened (fov 50, camera further west).
flights s7: truck now stops at the left edge (x -7.8) and stays visible; s2/s4/s5/s6/s8 per the above.

## Round 2: fix

Five of seven round-1 issues are fixed. Two issues remain: the tiny NO RAILROAD pill in s2 and clipped map town signs in s8, plus a new pill overlap at 53.3 s in s8.

Audio: Clear, lively narration matching the script. Bouncy suspense music stays audible under the voice throughout. Crisp SFX hit the bill slap, stamp, chain snap, crash, fire, and truck whoosh; mix is well balanced.

Last round's issues: r1-1 fixed (Relief map terrain is smooth with no jagged brown patches.); r1-2 fixed (SENDER PAID 54¢ now appears around 53.4 s, though it overlaps POST OFFICE PAID 75¢ (logged as a new issue).); r1-3 still (SALT LAKE CITY on the left (41-43 s) and MACK, COLO. on the right (45.5-46.5 s) are still clipped at the frame edges.); r1-4 still (NO RAILROAD pill at 6.5-7.0 s is still tiny and unreadable.); r1-5 fixed (Clerk is positioned left of the scale so his face is clear, and Coltharp is angled in three-quarter profile.); r1-6 fixed (Crate stacks remain centered in frame through 24.0 s.); r1-7 fixed (Visible flames rise from the wreck at 32-34 s and the driver stays in frame facing the camera.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 6.5-7 s | s2 | labels | The NO RAILROAD pill at 6.50-7.00 s is anchored too far down the road, making it tiny and unreadable. | Anchor the NO RAILROAD pill in s2 closer to the camera at 6.20 s (e.g. z = 18 instead of z = 38, or in screen space just above the caption zone) and increase its scale so it matches the size and readability of the 1916 and VERNAL, UTAH pills. |
| r2-2 | low | 41-47.5 s | s8 | labels | The SALT LAKE CITY town sign on the left (41.00-44.00 s) and MACK, COLO. on the right (46.50-47.50 s) are partially clipped by the frame edges. | In s8, shift the SALT LAKE CITY sign slightly east and the MACK, COLO. sign slightly west on the relief map, or pull the camera back 10% at 41.00-47.50 s so both signs sit inside the 9:16 safe margin. |
| r2-3 | medium | 53.3-54 s | s8 | labels | The SENDER PAID 54¢ pill (53.3-54.0 s) appears directly on top of the POST OFFICE PAID 75¢ pill, obscuring its text before the whip pan. | In s8, either dismiss POST OFFICE PAID 75¢ at 53.00 s before showing SENDER PAID 54¢ at 53.18 s, or offset SENDER PAID 54¢ downward by ~0.35 m below POST OFFICE PAID 75¢ so both pills are simultaneously readable from 53.18 to 54.00 s. |

Flight scores: s1 4, s2 3, s3 4, s4 4, s5 5, s6 5, s7 5, s8 3, s9 5

- **s1** (4): Camera starts wide on the Bank of Vernal from the dirt street, pushing smoothly forward and slightly upward toward the mason on the upper scaffold deck on 'that came in the mail'. Foreground: Coltharp in green suit and fedora beside open parcel-post crates and paper scraps, lifting a paper-wrapped brick and glancing at the camera; frame him slightly higher so his hat clears the bottom edge until 2.3 s. Midground: red brick bank front with timber scaffold, mortar tub, and brick piles. Background: false-front town buildings, cottonwoods, and golden hills. Labels: BY PARCEL POST pill at 1.5 s. Sounds: paper rustle, brick tap.
  - Keep Coltharp's fedora clear of the bottom frame edge until 2.3 s
  - Add a subtle dust puff when the mason taps the brick into mortar at 2.4 s
- **s2** (3): Camera starts high above 1916 Vernal looking south along the single dirt road and pushes steadily south toward the mesas. Foreground/lower frame: town grid with the red bank, false-front shops, cottonwoods along irrigation ditches, and faint chimney smoke. Midground: sagebrush flats and the empty dirt road stretching straight ahead. Background: red-rock mesas and distant hills under warm golden afternoon light. Labels: 1916 pill at 3.5 s, VERNAL, UTAH pill at 4.5 s, and a full-sized, clearly readable NO RAILROAD pill centered over the empty road at 6.2-7.1 s. Sounds: gentle desert wind.
  - Enlarge and bring the NO RAILROAD pill closer to the camera at 6.2 s so it matches the 1916 pill size
  - Add drifting chimney smoke from the town houses for life
- **s3** (4): One slow push along the lens toward Coltharp's desk. Foreground: Coltharp in green suit behind the desk holding a glossy red pressed brick next to the SALT LAKE PRESSED BRICK sample box, with a brass lamp, inkwell, and framed bank drawing nearby. Right midground: the freight agent in a peaked cap (tilted slightly higher so his eyes and smug expression show) slapping a freight bill onto the desk on 'Private freight was expensive' (12.0 s). Coltharp sweats and gasps, then smiles and holds up the parcel-post rate card on 'checked parcel post' (13.8 s). Labels: SALT LAKE CITY (10.0 s), EXPENSIVE (12.8 s), PARCEL POST (14.0 s). Sounds: paper slap, smug chuckle.
  - Tilt the freight agent's cap brim slightly up so his eyes are visible
  - Add a subtle smug nod from the agent when slapping down the bill
- **s4** (4): Push along the post office counter through Coltharp on the right, the brass platform scale in the middle, and the clerk behind the counter on the left. Coltharp sets the crate on the scale (15.0 s); the clerk eyes it, delivers 'That's a package. Where do you plan to put the other ones?' (16.4-19.2 s) clearly visible to the left of the crate, then stamps the label on 'crate' (21.5 s). Coltharp shrugs and lifts a paper-wrapped brick (20.5 s), turning slightly so his face shows under his fedora. Place the 10 BRICKS = 50 LB pill slightly right of the scale dial at 21.0 s. Sounds: scale clunk, paper crinkle, rubber stamp thud.
  - Offset the 10 BRICKS = 50 LB pill slightly right so the scale dial stays visible
  - Angle Coltharp's head slightly up during 16-20 s so his eyes show under the brim
- **s8** (3): Camera starts high over the west side of the glossy relief map of eastern Utah and western Colorado, pushing slowly east along the route. Keep SALT LAKE CITY on the left and MACK, COLO. on the right inside the frame margins. Show PRICED BY DISTANCE (42.5 s), the cyan crow line and flapping toy crow with ABOUT 125 MILES (44.0 s), the glowing orange railway route and smoking toy mail train with NEARLY 400 MILES (45.5 s), and the red truck stretch from Watson to Vernal (48.5 s). Show POST OFFICE PAID 75¢ at 51.0 s, then either dismiss it at 53.0 s or stack SENDER PAID 54¢ cleanly below it at 53.18-54.00 s without overlap. Sounds: crow caw, train whistle, truck chug.
  - Stack SENDER PAID 54¢ cleanly below POST OFFICE PAID 75¢ without overlap
  - Nudge SALT LAKE CITY and MACK, COLO. signs inward from the frame edges

### Fixes after round 2

r2-1: NO RAILROAD pill anchored nearer again (z 10); at 6.9 s it already reads large in stills.
r2-3: SENDER PAID 54 pill moved nearer the camera and lower (0.5, 1.05, 0.1) so it sits below the 75 pill.
r2-2: map framing widened (fov 54 at the start, wider through Mack) so the SALT LAKE CITY and MACK boards stay inside the frame.

## Round 3: fix

Strong, clear, and well-paced video overall. Two of three round-2 label issues are fixed, but the NO RAILROAD pill in s2 remains tiny at the bottom edge.

Audio: Crisp, lively narration matches the script word-for-word. Suspense music stays audible under the voice, builds through the truck crash, and fades cleanly. Sound effects and mix are well balanced.

Last round's issues: r2-1 still (At 6.50-7.00 s, the NO RAILROAD pill is still tiny and sits right at the bottom edge of the frame.); r2-2 fixed (SALT LAKE CITY (41.00-41.50 s) and MACK, COLO. (46.50-47.00 s) now sit cleanly inside the frame before the camera pushes past them.); r2-3 fixed (SENDER PAID 54¢ at 53.50 s now sits below POST OFFICE PAID 75¢ with no overlap.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 6.5-7 s | s2 | labels | The NO RAILROAD pill at 6.50-7.00 s is anchored too far down the road, making it tiny and unreadable. | Move the NO RAILROAD pill anchor in places/valley.js closer to the camera along the road (around z = 4 and raised to y = 2.5) so it renders at the same readable scale as VERNAL, UTAH in the lower-middle third between 6.40 and 7.20 s. |
| r3-2 | low | 7.5-10 s | s3 | picture | The left edge of the SALT LAKE PRESSED BRICK sample box on the desk is clipped by the left frame edge from 7.5 to 10.0 s, reading 'LT LAKE PRESSED BRICK'. | Shift the sample box 8-10 cm toward the center of the desk (positive x) in places/office.js so the full 'SALT LAKE PRESSED BRICK' label stays inside the frame from 7.30 to 10.50 s. |

Flight scores: s1 5, s2 3, s3 4, s4 5, s5 4, s6 5, s7 5, s8 5, s9 5

- **s1** (5): 
  - Add a subtle puff of mortar dust when the mason taps the top-course brick at 2.40 s.
- **s2** (3): One continuous aerial push south along the single dirt road out of Vernal, Utah, starting high above the false-front town grid with the red bank on the corner (2.76 s) and pushing steadily toward the desert mesas (7.30 s) on a fixed aim down the road. Foreground: false-front roofs, cottonwoods, and chimney smoke drifting from houses. Midground: irrigated green squares among sagebrush and the straight dirt road. Background: layered sandstone mesas and distant ridges under warm golden afternoon sunlight from behind the camera. No stickmen in frame. Labels: '1916' pops at 3.40 s above the town, 'VERNAL, UTAH' pops at 4.40 s over the right side of town, and 'NO RAILROAD' pops large and centered over the empty dirt road at 6.40-7.20 s (anchored close to the camera so it matches the scale of VERNAL, UTAH). Gentle wind ambience under the narration.
  - Raise and enlarge the NO RAILROAD pill near the camera so it lands as a clear, punchy visual beat on 'railroad'.
  - Add a small dust devil or wagon wheel ruts along the empty dirt road between 5.00 and 6.40 s to keep visual interest during the push.
- **s3** (4): One slow push along the lens toward Coltharp's wooden office desk (7.30 to 14.86 s) under warm interior light and a glowing green-shaded desk lamp. Foreground: polished wooden desk with the open sample box of pressed bricks shifted 10 cm inward so 'SALT LAKE PRESSED BRICK' is fully visible, inkwell, and ledger. Midground: Coltharp seated behind the desk in a green suit, turning a glossy red pressed brick in his hand, pointing at the sample box on 'Salt Lake City' (10.00 s), gasping with sweat drops as the peaked-cap freight agent on the right slaps down the freight bill on 'expensive' (12.60 s), then smiling smugly while holding up the parcel-post rate card (13.80 s). Background: sunlit window looking onto the street, red curtains, framed drawing of the bank's new front, and 1916 calendar. Labels: 'SALT LAKE CITY' at 9.80 s, 'EXPENSIVE' at 12.60 s, 'PARCEL POST' at 13.80 s. Crisp paper-slap and card-snap SFX.
  - Nudge the sample box slightly right so the full 'SALT LAKE PRESSED BRICK' lettering is unclipped.
  - Add a subtle glint on the brass safe dial in the background.
- **s4** (5): 
  - Add a faint paper-rustle sound as Coltharp lifts the wrapped brick at 20.50 s.
- **s5** (4): Whip pan into the boardwalk outside the U.S. Post Office (22.10 to 24.23 s), sliding gently along the tall stacks of wooden parcel-post crates. Foreground: dirt street and bottom row of crates. Midground: a drayman in a brown hat walks in from the left and sets another crate onto the stack on 'stacked' (23.00 s), while the bespectacled clerk stands behind the stack shaking his head. Background: false-front post office and general store porches under golden afternoon light. Heavy wooden crate-thud SFX on 'stacked'.
  - Keep the crate stack centered slightly longer through 24.00 s before the cut to the road.
  - Add a couple of loose wrapping-paper scraps fluttering near the boardwalk.
- **s6** (5): 
  - Add a brief metallic clink as the broken drive chain hits the dirt road at 28.00 s.
- **s7** (5): 
  - Add subtle trowel-tap SFX synced to the masons laying bricks at 38.50 s.
- **s8** (5): 
  - Add a tiny puff of white steam from the miniature mail train as it rounds Colorado at 47.00 s.
- **s9** (5): 
  - Add a gentle breeze sway to the red-white-and-blue bunting at 56.00 s.

### Fixes after round 3

r3-1: NO RAILROAD pill anchored at (0, 2.5, 4), nearer the camera's path (applied after the last review; not re-reviewed).
r3-2: sample box moved 9 cm toward the desk centre (x -0.41) and Coltharp's point with it (applied after the last review; not re-reviewed).

## Still open after the last review

- r3-1 (medium) 6.5 s s2 labels: The NO RAILROAD pill at 6.50-7.00 s is anchored too far down the road, making it tiny and unreadable.
- r3-2 (low) 7.5 s s3 picture: The left edge of the SALT LAKE PRESSED BRICK sample box on the desk is clipped by the left frame edge from 7.5 to 10.0 s, reading 'LT LAKE PRESSED BRICK'.

## Ideas (not built)

- s1: Add a small paper-shredding or unpacking puff when Coltharp lifts the wrapped brick out of the crate.
- s3: Give the framed 'NEW FRONT' drawing on the office wall a subtle golden highlight when Coltharp glances at it.
- s7: Keep the front hood/bumper of the parked mail truck peeking in at the far left edge after 35.5 s so it visually anchors the ongoing deliveries.
- s1: Have a second faint stamp mark appear on the open crate lid as Coltharp lifts the first wrapped brick.

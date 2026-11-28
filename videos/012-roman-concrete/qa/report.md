# QA report: 012-roman-concrete

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong story, narration, mix, and cutaway reveal, but needs fixes for back-of-head framing (s1, s4, s9), clipped subjects (s2, s8), obstructing survey pole (s5), static/sliding camera stretches (s2, s6, s7), and overlapping chalkboard text (s6).

Audio: Narration is clear, well-paced, and matches the script. The suspense music bed sits cleanly under the voice throughout and fades at the end. SFX (whips, concrete thud, steam hiss, mallet crack, water, seal chime) land on beat.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 0-2.5 s | s1 | picture | Both the professor and the clerk face away from the camera, showing the backs/sides of their heads for the first 2.5 seconds of the hook. | Rotate the professor and clerk at t=0.00 s to 3/4 profile facing toward the camera and the wall so their faces and expressions are visible from frame 1. |
| r1-2 | medium | 6.5-8 s | s2 | picture | The piazza tourists are clipped at the bottom edge at 6.50 s and out of frame by 7.00 s (losing their pointing/gasping beat), and the Pantheon inscription is clipped on both sides from 6.50 to 8.00 s. | Start the s2 flight 4 m farther back and slightly lower at 6.24 s so the tourists are framed from waist-up in the lower third and the full M·AGRIPPA·L·F·COS·TERTIVM·FECIT frieze fits inside the 9:16 width before pushing in. |
| r1-3 | medium | 8.5-12.89 s | s2 | camera | After climbing over the pediment at 8.50 s, the flight lingers on the plain grey dome for over 4 seconds with no new subject in view and a noticeable sideways slide. | Tighten the climb over the pediment from 8.50 to 10.50 s, push closer to the golden oculus and sun shaft from 10.50 to 12.89 s, and keep the camera centered on the dome's axis to eliminate the sideways slide. |
| r1-4 | low | 15.4-15.8 s | s3 | captions | When the worker flinches as the concrete chunk hits at 15.42 s, the caption 'a few decades.' overlaps his eyes and hard hat. | Raise the worker's camera framing slightly or keep his crouch above 65% frame height at 15.42 s so his face stays clear of the caption at 69% down. |
| r1-5 | medium | 16-23.5 s | s4 | picture | The foreman shows only the back/side of his head with no visible face from 16.00 to 21.50 s, and dense white steam obscures the worker's face and torso from 21.00 to 23.50 s. | Turn the foreman to 3/4 profile toward the camera from 16.00 s, and reduce the steam particle opacity by 50% and shift the emitter slightly forward toward the pit edge from 20.50 to 24.00 s so the worker's face stays clearly visible. |
| r1-6 | medium | 25.5-29.48 s | s5 | picture | The vertical red-and-white survey pole in the foreground cuts directly across the leftmost scientist's face and body throughout the flight. | Move the red-and-white survey pole 0.8 m to the left (out of the scientist's silhouette) at 25.39 s so all three scientists are unobstructed. |
| r1-7 | medium | 29.48-35.36 s | s6 | camera | The camera holds on Admir Masic at the desk for nearly 6 seconds (29.48 to 35.36 s) with almost no new visual information. | Start pushing in closer to Masic and the Roman concrete chunk from 30.00 to 35.36 s (ending with him at 45% frame height) and have him hold up and rotate the chunk toward the lens on 'careful builders' at 33.50 s. |
| r1-8 | medium | 37-42 s | s6 | labels | On the lab chalkboard, the text `WHY LUMPS?` overlaps directly with `HOT MIX`, reading as garbled `WHY LUMPHOT MIX`. | Separate the two chalkboard lines vertically or place `WHY LUMPS?` on the left half and `HOT MIX` on the right half of the chalkboard so they do not overlap. |
| r1-9 | medium | 39-42 s | s6 | picture | During the sideways pan across the bench, Masic's face is sliced in half by the left frame edge (39.00-40.00 s), followed by empty cabinets from 41.00 to 42.00 s. | Re-stage the microscope, heat-map monitor, quicklime jar, and test rig closer in depth along the camera's push line so the camera pushes past Masic without slicing him at the edge or panning across empty cabinets. |
| r1-10 | medium | 45-50.07 s | s7 | camera | The 5-second flight is completely static, leaving the sealed vs. leaking cylinders small in the wide frame, and the `STILL LEAKING` pill overlaps the `DAY 30` wall calendar at 48.50-49.50 s. | Push the camera in toward the two test rigs from 45.00 to 50.00 s so the water level and droplets in the `NO LUMPS` cylinder are clearly visible, and shift the `DAY 30` calendar 0.4 m higher or to the right so `STILL LEAKING` does not cover it. |
| r1-11 | medium | 50-50.6 s | s8 | picture | A stickman in a lab coat on the far right is sliced in half by the right edge of the frame at the start of the cutaway shot. | Remove the background stickman from the right edge of the cutaway stage or move them 1.0 m inward/behind the block out of the entry frame at 50.07 s. |
| r1-12 | medium | 56.04-57.2 s | s9 | picture | The foreman shows the back/side of his head with no visible face for the first 1.2 s of the closing flight, and his feet float 3 cm above the ground at 57.06 s. | Face the foreman in 3/4 profile toward the worker and camera from 56.04 s and ground his feet to y = 0.00 m. |

Flight scores: s1 3, s2 3, s3 4, s4 3, s5 3, s6 2, s7 3, s8 4, s9 3

- **s1** (3): Ruin A at golden hour. Camera starts 4.5 m back in a medium two-shot, pushing smoothly in toward the professor and the lumpy Roman wall from 0.00 to 6.24 s, landing on 'experts' (2.68 s), 'sloppy' (3.48 s), and 'You see' (4.55 s). Depth: tall grass tufts and a small red toolbox in foreground; professor (tweed suit, fedora, glasses, moustache) and clerk (navy suit, bun, clipboard) in middle ground in 3/4 profile facing toward the camera and wall so both faces are visible from frame 1; broken concrete core wall with proud white lime lumps and diamond reticulatum facing behind, cypresses and pines on a ridge in back. Professor holds a magnifier to a large lump to 2.51 s, turns to camera and shakes his head on 'sloppy', points on 'You see'; clerk jots on her clipboard, nods on 'experts', and laughs on 'sloppy'. Label `SLOPPY MIXING?` pops at 3.48 s. Keep subtle magnifier glint chime and whip swish at 6.24 s.
  - Add subtle dust motes in the golden sunlight around the wall lumps
  - Have the clerk jot a quick note on her clipboard before laughing on 'sloppy'
- **s2** (3): Pantheon piazza in bright day light (sun at 40 degrees). Camera starts 4 m farther back and slightly lower at 6.24 s, framing three tourists from waist-up in the lower third pointing up at the portico while the full `M·AGRIPPA·L·F·COS·TERTIVM·FECIT` frieze fits cleanly inside the 9:16 width. Push straight along the central axis past the portico from 6.24 to 8.50 s, climb cleanly over the pediment by 10.50 s (avoiding sideways slide), and push close to the bronze-rimmed oculus with a visible sun shaft from 10.50 to 12.89 s, landing on 'largest', 'dome', 'steel' (label `NO STEEL` at 9.47 s), and '1,900 YEARS' (at 11.36 s). Depth: tourists and obelisk fountain in near foreground, 16-column portico in middle, ribbed lead dome and ochre/terracotta town houses behind.
  - Add a visible sun shaft descending through the oculus into the drum
  - Add two café tables with espresso cups near the piazza fountain
- **s3** (4): Modern car-park deck in low-angle daylight reaching under the slab. Camera pushes straight in from low angle from 12.89 to 16.00 s toward the worker in hi-vis overalls and yellow helmet standing behind yellow-and-black caution tape and orange cones, keeping his head above 65% frame height so captions at 69% never cover his eyes. Depth: cones and tape in foreground, worker in middle, stained concrete deck with exposed rusty rebar and `BUILT 1975` pillar behind, apartment block in back. On 'crumble' (14.57 s) the concrete chunk and two crumbs break from the ceiling hole and fall down the frame, hitting the ground beside the worker at 15.42 s with dust puffs and a heavy thud; worker flinches and shakes his head as `A FEW DECADES` pops at 15.44 s.
  - Add a faint dust cloud lingering under the ceiling hole after the chunk breaks free
  - Add a parked car's hazard lights blinking softly in the background
- **s4** (3): Roman building site in warm daylight. Camera pushes in toward the plank hot-mix trough from 16.00 to 25.39 s. Depth: dry quicklime heap on its board and soaking tub in foreground; worker (tan tunic, red scarf) and foreman (white tunic, red scarf, grey hair, moustache) behind the trough in 3/4 profile facing toward the camera from 16.00 s so both faces are visible; Roman wall under construction and cypresses in back. Worker scoops quicklime at 17.22 s, pours it at 17.92 s (label `QUICKLIME`), flinches on 'hisses' (20.08 s) as moderate, 50%-opacity steam rises from the front of the pit without hiding his face (label `HISS!`). Foreman scoffs and points to his soaking tub on 'Soak it first' (label `SOAK IT FIRST!` at 22.18 s); worker shrugs as white lumps remain visible in the mortar (`LUMPS` at 24.52 s). Keep shovel scrape, hiss, and whip swish at 16.00 s.
  - Add glowing orange embers or heat shimmer around the freshly poured quicklime lumps
  - Add a second Roman worker carrying a basket of volcanic ash in the far background
- **s5** (3): Ruin B in golden hour light, 40 m along the Roman wall. Move the red-and-white survey pole 0.8 m left out of the scientists' silhouettes. Camera pushes straight in from 25.39 to 29.48 s toward three scientists in white lab coats standing shoulder to shoulder in front of the lumpy wall, with a red toolbox and fallen column drum in the near grass. From 25.39 to 26.64 s each scientist turns slightly to tap a lump on the wall as a bright red chalk ring springs up around it; on 'sided with the doubter' (28.14 s) all three turn to the camera and nod sternly. Labels `LUMPS EVERYWHERE` (27.42 s) and `LAZY MIXING` (28.14 s) pop cleanly above their heads.
  - Have the middle scientist hold a small magnifying loupe while tapping her lump
  - Add a clipboard and sample bags resting on the grass in the foreground
- **s6** (2): MIT lab in bright indoor lighting. Stage the bench in depth along the camera's push line so the camera pushes forward without sliding past empty cabinets or slicing Masic at the frame edge. From 29.48 to 35.36 s, push smoothly in toward Admir Masic (label `ADMIR MASIC` at 30.5 s) seated behind the bench holding a Roman concrete chunk; on 'careful builders' (33.50 s) he holds the chunk up toward the lens. From 35.36 to 41.80 s, push past Masic toward the microscope, the `LIME LUMP x200` / `HEAT MAP` monitor (`GREAT HEAT` at 39.8 s), the quicklime jar (`QUICKLIME` at 41.3 s), and a clean chalkboard behind with `WHY LUMPS?` on the left and `HOT MIX` on the right (no overlap). From 41.80 to 44.92 s, push onto the female researcher at the test rig as she taps the lumpy cylinder with a mallet (`CRACKED` at 43.5 s) and opens the valve to run water through the crack.
  - Add a faint red thermal glow pulsing on the heat-map monitor on 'great heat'
  - Add subtle water ripples inside the glass reservoir above the test rig
- **s7** (3): MIT lab one month later, entered via the single white flash at 44.92 s. Move the `DAY 30` wall calendar 0.4 m higher or to the right so pills never overlap it. Camera pushes steadily in from 44.92 to 50.07 s toward the two concrete cylinder rigs (`WITH LUMPS` left, `NO LUMPS` right) so the sealed crack vs. dripping water in the right cylinder fill the middle third of the frame. Left researcher smiles and gestures to the dry `WITH LUMPS` rig (`1 MONTH` at 45.5 s, `SEALED` at 46.5 s); right researcher sweats and watches water continuously drip through the `NO LUMPS` rig (`STILL LEAKING` at 48.5 s).
  - Add a slow drip of water falling into a catch tray under the leaking right cylinder
  - Add a subtle green checkmark glow on the left cylinder's sealed crack
- **s8** (4): Dark cutaway stage. Remove the background stickman from the right edge of the entry frame (50.07 s) so the cut-open concrete block and its large white lime lump command the frame cleanly. Camera pushes smoothly into the lump from 50.07 to 56.04 s (`INSIDE ROMAN CONCRETE` at 50.5 s): a dark crack splits down through the lump (`CRACK` at 51.0 s, `LIME` at 52.0 s), blue water droplets flow down the crack (`WATER` at 52.5 s) and dissolve the lime (`LIME DISSOLVES` at 53.0 s), then white-cyan crystals recrystallize (`HARDENS AGAIN` at 54.5 s) and plug the gap completely (`SEALED` at 55.5 s).
  - Add a subtle warm shimmer inside the lime lump as crystals lock the crack shut
- **s9** (3): Roman building site, later. Ground the foreman's feet at y = 0.00 m and face both the worker (left) and foreman (right) in 3/4 profile toward the camera from 56.04 s. Camera pushes gently in from 56.04 to 58.87 s as the worker smiles smugly and taps the white lumps in the finished wall with his trowel handle on 'never', 'mistake' (`NOT A MISTAKE` at 56.5 s), and 'repair'; the foreman shrugs, then widens his eyes and sweats sheepishly as `REPAIR KIT` pops at 57.8 s.
  - Have the foreman take off his cap or scratch his head in sheepish realization on 'repair kit'

### Fixes after round 1

r1-1: professor yaw 2.3 to 1.0 (3/4 to the camera), the clerk looks at the professor instead of the wall
r1-2: s2 start pulled back to z 49 (frieze fits), look lowered so tourists sit low in frame
r1-3: s2 climb re-staged: ends closer (z 5) and nearer the oculus; the climb over a dome 30 m away is a tilt, so a SLIDE flag stays (deliberate)
r1-4: s3 end look point lowered so the worker's head sits higher, clear of the caption
r1-5: foreman yaw -0.55 to -0.1 (face to us); steam opacity roughly halved
r1-6: survey pole moved from B-2.0 to B-3.8, out of the scientists' silhouettes
r1-7: s6 starts wider (z 5.6) and pushes in to z 3.0 on "careless"; Masic's look point moved off the rock in his hand (it bent him behind the bench)
r1-8: chalkboard text smaller and apart (WHY LUMPS? left, HOT MIX right)
r1-9: heat leg widened (fov 44, centred between Masic and the monitor) so Masic is whole; the jar-to-rig drift stays (deliberate SLIDE)
r1-10: s7 push now zooms to two-shot (fov 46 to 31, z 6.6 to 3.9); DAY calendar moved to x 5.8 y 1.5; pills raised to CY + 0.8
r1-11: reveal Masic moved from x 2.45 to 1.9 (whole in the wide opening)
r1-12: foreman yaw 0.05, looks to camera side rather than the wall; the 3 cm foot lift is a shrug pose, left
Flights scored 4 or less: all rebuilt to their scene prompts' staging (depth, push, faces) as above; the optional '+' enhancements (dust motes, embers, extra props) were not built.

## Round 2: fix

All 12 round-1 issues are fixed. Three medium framing/label-clipping issues remain in s4, s6, and s7 (SOAK IT FIRST! pill clipped at 23.5 s, Masic sliced at 40.5 s, both researchers sliced at 47.5-49.5 s).

Audio: Fenrir narration is crisp, lively, and matches context.md word-for-word at 222 wpm. Suspense music bed stays audible under the voice and fades cleanly at the end. SFX (shovel, hiss, thud, chalk taps, mallet, water, whip swishes) are well-timed and balanced.

Last round's issues: r1-1 fixed (Clerk now faces the professor from 0.00 s; professor turns at 2.50 s.); r1-2 fixed (Tourists are whole at 6.50 s and the Pantheon inscription fits cleanly at 6.50-7.50 s.); r1-3 fixed (Climb reaches the oculus by 10.50 s with no 4-second empty dome stretch.); r1-4 fixed (Caption 'a few decades.' sits below the worker's eyes at 15.50 s.); r1-5 fixed (Foreman's face is visible from 16.00 s and halved steam opacity keeps the worker visible.); r1-6 fixed (Survey pole was moved out of the scientists' silhouettes.); r1-7 fixed (Shot now opens wide and pushes in smoothly on Masic.); r1-8 fixed (Chalkboard cleanly reads WHY LUMPS? HOT MIX with no overlap.); r1-9 fixed (Masic is whole at 39.00-40.00 s and the quicklime jar fills the pan to the rig.); r1-10 fixed (Zoom pushes in on both cylinders and the DAY 30 calendar is clear of the pill.); r1-11 fixed (The researcher on the right is whole inside the frame at 50.00-50.50 s.); r1-12 fixed (Foreman's face is visible from 56.00 s and his feet look planted during the shrug.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 23.5-24 s | s4 | labels | The `SOAK IT FIRST!` pill is clipped at the top-right edge of the frame from 23.50 to 24.00 s as the camera pushes past the foreman. | In s4 (places/site.js), shift the SOAK IT FIRST! pill anchor 0.4 m to the left (toward the center of the pit) or raise camera fov slightly at 23.0-24.2 s so the pill is not clipped by the top-right frame edge. |
| r2-2 | medium | 40.5-40.7 s | s6 | picture | Admir Masic's head is sliced in half by the left frame edge at 40.50 s during the sideways pan toward the quicklime jar. | In s6 (places/lab.js), widen the heat-map leg or adjust the pan curve at 40.0-41.0 s so Masic clears the left edge before 40.5 s or remains whole in frame until the camera moves to the quicklime jar. |
| r2-3 | medium | 47.5-49.8 s | s7 | picture | Both Admir Masic on the left and the female researcher on the right have their faces sliced in half by the frame edges from 47.50 to 49.50 s at the end of the zoom-in. | In s7 (places/lab.js), pull the end of the zoom back from z 3.9 / fov 31 to z 4.6 / fov 36 so both Masic on the left and the female researcher on the right stay whole inside the frame from 47.50 to 49.50 s. |

Flight scores: s1 4, s2 4, s3 5, s4 4, s5 5, s6 4, s7 4, s8 5, s9 5

- **s1** (4): At 0.00 s on the golden-lit Roman ruin, open on a two-shot of the professor (tweed suit, fedora, glasses, moustache) and the clerk (navy suit, bun, clipboard) in front of the lumpy concrete wall, with grass tufts in the foreground and cypresses behind. Angle the professor 3/4 toward the camera from 0.00 s so his eyes and magnifying glass are both visible as he inspects the big white lump, pushing in smoothly along the lens line to land on 'experts' (2.68 s), 'sloppy' (3.48 s) with the SLOPPY MIXING? pill, and 'You see' (4.55 s) as the clerk laughs. Keep the whip pan at 6.24 s with swish SFX.
  - Keep the professor angled 3/4 toward the camera from 0.00 s so his face is visible while inspecting the lump.
  - Add subtle floating dust motes in the golden sunlight around the broken wall.
- **s2** (4): Whip-pan into the sunny Pantheon piazza at 6.24 s with the three tourists in the lower foreground pointing up and gasping at the portico, keeping the full M·AGRIPPA·L·F·COS·TERTIVM·FECIT frieze in frame at 6.50-7.50 s. Push straight along the central axis past the pediment and climb smoothly over the seamed lead dome toward the golden oculus, landing on 'no steel' (9.47 s, NO STEEL pill) and '1,900 years' (11.36 s, 1,900 YEARS pill) with terracotta rooftops behind. Keep the sun at 40 degrees and birds/ambient city tone.
  - Soften the sideways tilt/slide feel over the upper dome by aligning the climb closer to the central oculus axis.
  - Add a faint warm sunbeam shaft rising from the oculus at 11.5 s.
- **s4** (4): Whip-pan into the Roman building site at 16.00 s: plank trough foreground, worker (tan tunic, red scarf) and foreman (white tunic, grey hair, moustache) behind it, soaking tub and quicklime heap at the sides. Push in as the worker shovels dry quicklime into the mix (QUICKLIME pill at 18.5 s), flinches on 'hisses' (HISS! pill at 20.0 s) through half-opacity steam, and the foreman scoffs and points to the tub (SOAK IT FIRST! pill at 22.2 s anchored 0.4 m further left so it remains unclipped at 23.5-24.0 s). End on the worker's shrug and LUMPS pill at 25.0 s.
  - Anchor the SOAK IT FIRST! pill slightly further left so it stays whole inside the frame through 24.0 s.
  - Add glowing orange embers or heat shimmer rising from the pit on 'hisses and steams'.
- **s6** (4): Cut into the MIT lab at 29.48 s wide on Masic at the bench with the microscope, monitor, and chalkboard behind him; push in to 35.36 s as he holds the Roman chunk and gestures. Pan right across the microscope and LIME LUMP x200 monitor to the thermal map (GREAT HEAT at 40.0 s), keeping Masic either whole or cleanly cleared before 40.5 s, past a populated benchtray and the quicklime jar (QUICKLIME at 41.5 s) to the second researcher cracking the concrete cylinder with a mallet (CRACKED at 43.5 s).
  - Widen the heat-map to quicklime-jar transition slightly so Masic exits cleanly or stays whole without being sliced at 40.5 s.
  - Keep a visual prop (beaker rack or sample tray) in the mid-bench area at 41.0-42.0 s so the pan never passes bare cabinets.
- **s7** (4): White-flash at 44.92 s into the lab two-shot of Masic (left) and the female researcher (right) flanking the WITH LUMPS and NO LUMPS test cylinders, with the DAY 30 calendar clear on the right wall. Push in from z 6.6 to z 4.6 (fov 46 to 36) so both cylinders fill the center while both researchers' heads remain completely inside the left and right frame edges through 50.07 s. Pop 1 MONTH (45.5 s), SEALED (46.5 s), and STILL LEAKING (48.5 s) cleanly above the cylinders.
  - Pull the final zoom-in back slightly (fov 36 or z 4.6) so both researchers stay whole inside the frame at 47.5-49.5 s.
  - Add a small puddle/drip ripple under the leaking cylinder for extra clarity.

### Fixes after round 2

r2-1: SOAK IT FIRST! pill anchor moved from x 1.0 to 0.5 (clear of the right edge)
r2-2: heat and jar legs widened (fov 46 and 50) and centred left (-0.55, -0.2) so Masic stays whole until the camera moves on to the rig
r2-3: s7 end pulled back from z 3.9 / fov 31 to z 4.6 / fov 36 so both people stay whole

## Round 3: pass

All three round-2 framing issues are fixed. All nine flights are cleanly framed, well-paced, and synced to the lively narration, with clear labels, captions, and audio mix throughout.

Audio: Narration is crisp, fast, and matches the script word-for-word. Suspense music stays audible beneath the voice, sound effects land on key actions, and the overall mix is balanced.

Last round's issues: r2-1 fixed (SOAK IT FIRST! pill is now well inside the top-right frame edge from 22.5 to 24.0 s.); r2-2 fixed (Admir Masic stays cleanly inside the frame at 40.5 s before the camera pans right to the quicklime jar.); r2-3 fixed (Both Admir Masic and the female researcher remain fully inside the frame from 47.5 to 49.5 s.)

Flight scores: s1 5, s2 5, s3 5, s4 5, s5 5, s6 5, s7 5, s8 5, s9 5


## Still open after the last review

Nothing.

## Ideas (not built)

- s2: Add sunlit dust motes drifting inside the Pantheon oculus sun shaft.
- s8: Add a subtle warm inner glow to the lime lump as the crystals seal the crack.
- s2: Add a subtle golden sunbeam shaft descending through the Pantheon oculus at 11.5 s to accentuate the dome's height.
- s6: Place a small rack of labelled Roman mortar samples on the bench between the quicklime jar and the test rig at 41.5 s for extra lab detail.

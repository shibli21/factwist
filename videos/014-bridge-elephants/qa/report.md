# QA report: 014-bridge-elephants

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong story, clear narration, and great x-ray cable reveal, but needs fixes for clipped faces and blocking signs in the office, a smeared camera swing into the cable wall, and label/cable collisions.

Audio: Narration matches the script cleanly with lively pacing and no clipping. Suspense music sits well under the voice and fades nicely at the end. Add a fall thud and crowd gasp at 12.5-14 s.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | high | 21.5-22.5 s | s4 | picture | Barnum's face and top hat are clipped by the right edge of the frame while he is speaking and pointing at the Jumbo poster. | Shift the camera 0.6 m left (or move Barnum 0.5 m left toward the desk) from 20.5 to 22.5 s so Barnum's full head, hat, and pointing arm stay inside the right frame edge. |
| r1-2 | high | 23-26.4 s | s4 | picture | The `NO` and `YES` signs overlap the official's face/eyes, the 1883-1884 calendar is half-hidden behind the curtain while the official is sliced at the left edge, and Barnum is off-screen for his cheering reaction. | Lower the `NO` and `YES` cards by 25 cm to chin/chest height so the official's eyes remain visible; move the wall calendar 0.5 m right of the red curtain so `1883`->`1884` is unobstructed; widen the 24.8-26.6 s shot to keep the official, calendar, and Barnum's cheering reaction in frame. |
| r1-3 | high | 43.5-44.3 s | s6 | camera | A violent 77 deg/s camera swing causes heavy smear at 43.5 s and brings the camera flush against the dark grey cable cylinder wall at 44.0 s, blocking ~90% of the frame. | Re-stage the x-ray bridge and cut cable end along a single forward push axis so the camera pushes smoothly from the glowing cables (43.0 s) directly into the cable cross-section (44.5 s) without a 77 deg/s side swing or passing alongside the dark cylinder wall. |
| r1-4 | medium | 17-17.7 s | s3 | camera | Fast sideways pull-back smears the stairs at 17.0-17.5 s and pushes the `12 DIED` pill label down to the very bottom edge of the frame. | Smooth the 15.5-18.0 s camera pull into a steady upward/backward crane push (sideways slide under 0.3 frame widths/s) and anchor `12 DIED` higher on the mid-stairs so it stays clear of the bottom edge. |
| r1-5 | medium | 18.5-19.64 s | s3 | acting | Dozens of stickmen right behind the two worried foreground figures have big happy smiles while the narrator says "but the fear stayed". | Change the midground and background crowd expressions on the plaza from 18.0 to 19.64 s from smiling to worried/nervous (wide eyes, frowns) to match "but the fear stayed". |
| r1-6 | medium | 28-28.6 s | s5 | picture | The thick diagonal main cable cuts across the middle of the frame in front of the marching elephants and camels. | Raise or shift the camera path 1.5 m inward over the promenade from 27.0 to 29.0 s so the camera flies clear above/inside the diagonal main cable. |
| r1-7 | medium | 30.5-32.6 s | s5 | labels | `21 ELEPHANTS` sits right below the caption at 30.5 s, `17 CAMELS` drops to the bottom edge at 31.0 s, and `FROM MANHATTAN` covers the word "SHOW" on the red Barnum banner at 32.0-32.5 s. | Anchor `21 ELEPHANTS` (29.5-30.5 s) and `17 CAMELS` (30.5-31.5 s) in the upper-third above the animals (never below the caption zone), and raise `FROM MANHATTAN` (31.5-32.5 s) above the red banner or delay it until past the banner. |
| r1-8 | medium | 50-50.8 s | s7 | picture | The large foreground wire reel hides the supplier and most of the inspector behind it, and the `BAD WIRE` pill covers the supplier's face/hat. | Stage the supplier and inspector side-by-side behind or beside a smaller 45-degree-angled wire reel from 49.5 to 51.0 s so both faces and the pointing arm are clear, and place the `BAD WIRE` pill above the reel instead of over the supplier's face. |
| r1-9 | low | 12.5-14.5 s | s3 | sfx | Missing distinct fall thud on "A woman fell" (12.5 s) and distinct scream/gasp on "Someone screamed" (13.8 s). | Add a soft body-thud/clatter at 12.55 s and a sharp shout/crowd gasp at 13.80 s under the narration. |
| r1-10 | low | 36.5-37.2 s | s5 | picture | Jumbo's head and eyes are cropped off at the top of the frame during "The crowd held its breath", leaving mostly his legs and trunk. | Pull the camera 1.2 m back and slightly right from 36.0 to 37.2 s so Jumbo's worried eyes, Barnum, and the gasping crowd stay framed together before tilting down to Jumbo's feet at 37.4 s. |

Flight scores: s1 4, s2 5, s3 3, s4 2, s5 3, s6 3, s7 3, s8 5

- **s1** (4): Moonlit Brooklyn Bridge promenade at night (lamp globes and distant Manhattan/Brooklyn windows glowing). Camera starts low at Barnum's waist height in the left foreground, pushing gently forward 0.8 m toward the oncoming line of grey elephants with red caps emerging from the granite tower arch in the midground. Foreground left: P. T. Barnum in black top hat and plum suit waves on "marched" (0.4 s) and points up toward the glowing cables on "prove" (2.1 s), keeping his face clear of the 69% caption line as much as possible. Midground: 21 elephants marching in single file, with two cheering spectators leaning on the right railing behind Barnum. Pill label `21 ELEPHANTS` pops above the lead elephant at 1.0 s. Sound: lively narration, suspense bed, subtle elephant footstep thump at 0.5 s and label pop at 1.0 s.
  - Add two cheering New Yorkers leaning over the promenade railing behind Barnum on the right to establish the crowd scale early.
  - Push the camera 0.8 m forward along the promenade between 0.5 and 3.2 s so the elephants grow slightly larger in frame.
  - Add a subtle low elephant footstep thump under "marched" at 0.5 s.
- **s2** (5): 
  - Add a gentle distant ferry horn toot at 5.0 s as the camera approaches the boat.
- **s3** (3): Daytime Manhattan bridge wooden stairs under a `DECORATION DAY` banner (`MAY 30, 1883` pill top-center at 10.0 s). Camera starts at the foot of the packed stairs and pushes steadily upward over the holiday crowd. At 12.5 s ("A woman fell") a woman in a cream dress trips forward onto the steps (thud SFX); at 13.8 s ("Someone screamed") the man above her throws his hands up and shouts (`IT'S FALLING!` pill above him, sharp shout/gasp SFX). From 15.5 to 18.0 s ("In the crush..."), crane smoothly backward and upward along the stairs with minimal sideways slide (keeping `12 DIED` anchored in the upper-mid frame clear of the bottom edge) while the crowd shuffles down and hats tumble. Land at 18.2 s on the upper plaza looking toward the sunlit bridge tower (`THE BRIDGE: FINE` pill top-center), with the entire packed crowd around the two foreground figures looking nervous and wide-eyed (no smiles) on "but the fear stayed" (18.5-19.6 s).
  - Add a soft body-thud at 12.55 s when the woman falls and a sharp shout/crowd gasp at 13.80 s on "Someone screamed".
  - Add two hats tumbling down the wooden steps in front of the fleeing crowd at 16.0-16.8 s.
- **s4** (2): Warm-lit Bridge Trustees office (desk with oil lamp, inkwell, papers, Jumbo poster on an easel left, sash window with Brooklyn Bridge outside, wall calendar unobstructed to the right of the red curtain). Camera frames a clean two-shot from 19.8 to 22.8 s with Barnum fully inside the right third (never clipped by the right edge) and the official seated behind the desk left-center. Barnum sweeps his hat on "Showman" (`P. T. BARNUM` pill above him) and points to the Jumbo poster on "offered". At 22.9 s, push smoothly in toward the official; he shakes his head and holds the red `NO` card at chest/chin height (leaving his eyes and glasses completely visible) on "turned down" and "circus stunt". From 24.8 to 26.6 s, widen slightly to keep the official on the left, the unobstructed wall calendar flipping from `1883` to `1884` center-right on "A year later", and Barnum stepping back in on the right to cheer as the official flips the card to green `YES` at chin height on "was yes".
  - Have Barnum sweep his top hat off his head in a theatrical bow on "Showman P. T." (20.0-20.5 s) before pointing at the Jumbo poster.
  - Add a crisp paper-flip sound on the 1883-to-1884 calendar page turn at 25.2 s.
- **s5** (3): Moonlit Brooklyn Bridge promenade on May 17, 1884. Camera starts high above the promenade inside/clear of the main diagonal cables (never crossing behind a cable) looking down at the 21 elephants and 17 camels marching from Manhattan (`MAY 17, 1884` top-center at 27.5 s). Push smoothly forward down the center of the parade; place `21 ELEPHANTS` (29.5 s) and `17 CAMELS` (30.5 s) in the upper-third above the animals (never below the caption zone), and show `FROM MANHATTAN` (31.8 s) above or past the red `P. T. BARNUM'S GREATEST SHOW ON EARTH` banner without covering its text. Push down to Jumbo at the rear as he raises his trunk and trumpets at 34.5 s (`JUMBO` pill). From 36.0 to 37.2 s ("The crowd held its breath"), stay 1.2 m further back and slightly right so Jumbo's worried eyes, Barnum, and the gasping railing crowd are all framed together, then tilt down to Jumbo's stepping feet on "Nothing broke" (`NOTHING BROKE` pill at 37.5 s), and pull smoothly up the cables toward the lit granite tower (`38.2-41.5 s`).
  - Add a soft rhythmic rumble of heavy footsteps under the parade at 29.5-33.5 s.
  - Have two spectators in the right crowd raise their hats in a cheer at 37.8 s on "It was great advertising".
- **s6** (3): Dark blue blueprint/x-ray reveal stage. Camera starts on the glowing x-ray Brooklyn Bridge with the toy elephant on its deck (41.8 s), as light pulses race up the suspenders into the four main cables (`4 MAIN CABLES` pill at 43.0 s). Instead of swinging sideways past a cylinder wall, align the cut cable end directly ahead along the camera's forward push axis so the camera pushes smoothly from the glowing bridge cables (43.2 s) straight into the 19-strand circular cross-section of the cable (44.5 s, `5,000+ STEEL WIRES` pill top-center) with zero blocked frames. At 46.5 s, pull gently back and left to reveal the single blue `NEEDED` block on its plinth (keep `NEEDED` pill clear of the bottom edge) as five gold blocks drop onto it with crisp clacks (`JOHN ROEBLING`, `ABOUT 6x` pills) by 49.2 s.
  - Add a subtle electrical hum as the glowing x-ray pulses travel up the cables at 42.5-43.5 s.
- **s7** (3): Dark blue reveal stage, 1878 (`1878` pill top-center at 49.8 s). Stage the supplier (left) and inspector (right) side-by-side behind or beside a smaller, 45-degree-angled wooden wire reel in the lower-left foreground so both characters' faces and the inspector's pointing arm are completely unobstructed from 49.5 to 51.0 s; place `BAD WIRE` pill above the reel rather than over the supplier's face. At 51.2 s, push smoothly to the cable cross-section as ~140 red bad-wire dots light up inside the strands, followed by a bright glowing ring of 150 golden wires clicking in around the perimeter (`+150 WIRES` pill top-center) from 52.5 to 54.8 s.
  - Add a metallic clink/ringing chime as the 150 bright wires snap into place around the cable at 52.8-54.2 s.
- **s8** (5): 
  - Add a gentle distant ferry or harbor ambient swell under the final line as the music fades out.

### Fixes after round 1

# Fixes after review 1 (014-bridge-elephants)

- r1-1: Barnum moved to x = 1.2 and the wide office keys aim at x = 0.8 (fov 42), so his hat and arm stay inside the frame.
- r1-2: the NO/YES card is held to the official's right and lower (point target 1.05, 1.5, -1.05) so it no longer covers his eyes; the calendar moved to x = 1.2 (right of the curtain); the calendar beat is framed with fov 44 to 46 so the official and the calendar are both whole; the last keys pull back (fov 46) so Barnum cheers in frame.
- r1-3: flight 6 re-staged on one line of the lens: the cable assembly (cut end, cradles, ring, blocks) is turned half a round and stands beyond the model along +x; the camera pushes over the model and on to the cut end (turn max 9 deg/s, was 77), then pulls back along the same line to take in the cut face and the six blocks. No truck past a cable wall any more.
- r1-4: the camera rise at the end of the stairs flight uses smaller moves (aim climbs less); the 12 DIED pill moved up to (-258, 1.2, 2.0).
- r1-5: the far crowd on the approach and the plaza (farCrowd, `mood: 'worried'`) now has wide eyes, brows and a frown on the day of the crush.
- r1-6: flight 5 now starts inside the cable planes (z = 3.2) so no diagonal cable crosses the frame.
- r1-7: labels raised: 21 ELEPHANTS y 6.6, 17 CAMELS y 5.6, FROM MANHATTAN y 10.5 (clear of the banner and the caption zone).
- r1-8: the wire reel is smaller (x0.75) and rolls beside the supplier, not in front; BAD WIRE pill above the reel; the inspector stands between the supplier and the cable end, facing the camera.
- r1-9: added a soft body thud on "fell" (impactSoft_heavy_001) and raised the crowd surge at "screamed" (-16 to -13 dB); the library has no scream or gasp.
- r1-10: Jumbo's close shot pulled back and right (fov 40, aim higher) so his head and eyes stay in frame.

## Round 2: fix

Much cleaner second pass: Barnum, the NO/YES signs, the crowd mood, and the x-ray cable transition are fixed. Remaining medium issues are two label overlaps, the inspector hidden behind the supplier, and edge-clipped characters.

Audio: Clear, energetic narration matching the script; continuous suspense music bed well-balanced under the voice and fading cleanly at the end. SFX land well overall, though a distinct scream or gasp at 13.8 s is still missing.

Last round's issues: r1-1 fixed (Barnum and his top hat now stay cleanly inside the frame while speaking and pointing at 20.0-22.0 s.); r1-2 fixed (NO/YES signs sit clear of the official's eyes, the 1883-1884 calendar is fully visible right of the curtain, and Barnum cheers in frame at 26.0 s.); r1-3 fixed (Flight 6 now glides smoothly from the x-ray bridge straight to the cable cut-end with no violent swing or blocked frame.); r1-4 fixed (The 12 DIED pill now stays in the upper/middle frame at 16.5-17.5 s instead of dropping to the bottom edge.); r1-5 fixed (The far crowd behind the two foreground figures now shows worried eyes, brows, and frowns at 18.5-19.5 s.); r1-6 fixed (Flight 5 now stays inside the cable planes so no diagonal cable cuts across the marching parade.); r1-7 fixed (The labels were moved up clear of the caption zone and the Barnum banner (though 17 CAMELS and 21 ELEPHANTS now overlap each other at 30.5 s, filed separately).); r1-8 fixed (The wire reel is smaller and no longer hides the supplier, and BAD WIRE no longer covers his face (though it now overlaps 1878 and the inspector stands behind the supplier, filed separately).); r1-9 still (A soft thud was added at 12.5 s, but a distinct scream/gasp SFX on "Someone screamed" (13.8 s) is still missing.); r1-10 fixed (Jumbo's head and eyes remain cleanly inside the frame during "The crowd held its breath" (36.0-37.0 s).)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 30.5-31 s | s5 | labels | At 30.5 s, the 17 CAMELS pill label overlaps the top of the 21 ELEPHANTS pill label. | Raise 21 ELEPHANTS to y = 7.4 and delay 17 CAMELS to 30.6 s at y = 5.4 (or fade out 21 ELEPHANTS by 30.3 s) so the two pills never overlap at 30.5 s. |
| r2-2 | medium | 50.5-51 s | s7 | labels | At 50.5 s, the BAD WIRE pill pops up directly on top of the 1878 pill, covering it. | Clear the 1878 pill at 50.3 s before spawning BAD WIRE at 50.6 s, or offset BAD WIRE to y = 1.6 near the reel so it never overlaps 1878. |
| r2-3 | medium | 50-50.6 s | s7 | picture | From 50.0 to 50.5 s, the inspector stands directly behind the supplier along the camera line, hiding the inspector's face behind the supplier's head and hat. | Shift the inspector ~0.8 m to the left (x - 0.8) or widen the camera angle at 49.8-50.6 s so the inspector stands beside the supplier, not hidden behind his head. |
| r2-4 | medium | 25-25.6 s | s4 | picture | During the calendar flip at 25.0-25.5 s, the official's face/head is sliced at the left edge of the frame and Barnum's face is sliced at the right edge. | Widen the office camera fov from 44 to 48 (or pull back 0.4 m) during 24.8-25.6 s while framing the 1883-1884 calendar so the official and Barnum are not sliced in half at the left and right edges. |
| r2-5 | medium | 36.5-36.8 s | s5 | picture | At 36.5 s ("held its breath"), Barnum is half-clipped at the right edge of the frame. | Shift the camera aim slightly right (+0.4 m) or widen fov from 40 to 43 during 36.2-36.8 s so Barnum's full face and top hat stay inside the right frame edge. |
| r2-6 | low | 43.5-43.6 s | s6 | labels | At 43.5 s, the 4 MAIN CABLES pill drops to the very bottom edge of the frame below the caption zone. | Raise the 4 MAIN CABLES pill anchor by +1.2 m (or fade it out at 43.3 s) so it does not drop to the bottom edge of the frame during the glide to the cable end. |
| r2-7 | low | 12.5-14 s | s3 | sfx | Missing distinct fall thud on "A woman fell" (12.5 s) and distinct scream/gasp on "Someone screamed" (13.8 s). | Add a distinct female or crowd scream/gasp SFX at 13.8 s on "Someone screamed" (e.g., layer a sharp vocal gasp/scream at -12 dB over the crowd surge). |

Flight scores: s1 5, s2 5, s3 4, s4 4, s5 4, s6 5, s7 3, s8 5

- **s1** (5): 
  - Add subtle dust puffs and faint footstep thuds as the lead elephant steps onto the deck.
  - Add a gentle sway to the hanging bridge lamp globes in the night breeze.
- **s2** (5): 
  - Add gentle bow wake ripples behind the paddle-steamer ferry.
  - Have one or two background dockworkers on the far wharf turn toward the bridge.
- **s3** (4): Continuous flight up and back over the wooden Manhattan bridge stairs on Decoration Day (May 30, 1883). Camera starts low at the foot under the DECORATION DAY banner (MAY 30, 1883 pill), pushes up over the packed holiday crowd to the woman in the polka-dot skirt who pitches forward onto the steps on "A woman fell" (12.5 s, soft thud SFX). Camera holds on the man above her throwing his hands up and shouting on "Someone screamed" (13.8 s, IT'S FALLING! pill, add a distinct gasp/scream SFX over the crowd surge). As the crowd turns and shuffles downward with hats tumbling (15.5-17.5 s), camera rises smoothly to frame the 12 DIED pill in the upper-middle frame, then lifts past the worried faces at the top of the stairs ("but the fear stayed") toward the sunlit bridge tower (THE BRIDGE: FINE pill). Keep golden daylight and worried expressions on the far crowd.
  - Add a distinct panicked gasp/scream SFX at 13.8 s on "Someone screamed".
  - Have two nearby stickmen reach out in alarm as the woman pitches forward at 12.5 s.
- **s4** (4): Continuous flight in the Bridge Trustees' office (1883 to 1884). Start in a medium two-shot (fov 44) with the official behind his desk on the left and Barnum in plum suit and top hat on the right by the Jumbo poster; Barnum sweeps his hat on "Showman P. T. Barnum" (P. T. BARNUM pill) and points at the poster on "offered". Push gently toward the official as he shakes his head and holds the NO card to his right (clear of his eyes) on "turned down" and laughs on "circus stunt". At 24.8-25.6 s, pull back slightly (fov 48) as the camera pans to the 1883-1884 wall calendar right of the curtain so the calendar flips cleanly without slicing the official on the left edge or Barnum on the right edge. Pull back to frame both as the official turns the card to YES (clear of his face) and Barnum cheers with hat raised, then execute the fast whip pan with swish SFX at 26.6 s into the night parade.
  - Widen or pull back slightly during the 1883-1884 calendar flip (25.0-25.6 s) so neither character is sliced in half at the frame edges.
  - Add a crisp paper-flip SFX synced to the calendar page turning at 25.3 s.
- **s5** (4): Continuous moonlit night flight along the Brooklyn Bridge promenade on May 17, 1884, inside the cable planes (z = 3.2) so no diagonal cable crosses the foreground. Start high and wide over the line of 21 elephants and 17 camels flanked by cheering New Yorkers behind the railings (MAY 17, 1884 pill at 27.5 s). Glide forward down the line: show 21 ELEPHANTS at y = 7.4 (29.5-30.2 s) and fade/clear it before 17 CAMELS appears at y = 5.4 (30.5-31.3 s) so the pills never overlap, then FROM MANHATTAN above the red P. T. BARNUM'S GREATEST SHOW ON EARTH banner (31.5-33.0 s). Drop low in front of Jumbo (JUMBO pill) and frame both Jumbo and Barnum cleanly inside the right edge (widen fov to 44 or shift aim right at 36.0-36.8 s) as the crowd holds its breath. Dip to Jumbo's feet on "Nothing broke" (NOTHING BROKE pill), pull back past the cheering crowd and banner, and climb up the suspenders toward the glowing tower and cables.
  - Separate the 21 ELEPHANTS and 17 CAMELS pill heights/timings so they never touch at 30.5 s.
  - Keep Barnum fully inside the right frame edge at 36.5 s during "held its breath".
  - Add subtle warm breath puffs from Jumbo and the elephants in the night air.
- **s6** (5): 
  - Hold the 4 MAIN CABLES pill slightly higher so it does not drop to the bottom edge at 43.5 s.
  - Add subtle sparks or energy hum as the light pulses travel up the x-ray cables.
- **s7** (3): Continuous flight in the reveal space (1878 time jump). At 49.5-50.8 s, frame a clear two-shot beside the 6x block stack and cable cut-end: place the supplier on the right rolling the x0.75 wire reel and the inspector clearly separated to the left (not directly behind the supplier's head) facing the camera, pointing and shaking his head as he catches him. Place the 1878 pill at the top center (49.6-50.4 s) and clear it before popping the BAD WIRE pill above the reel at 50.6 s so the two pills never overlap. Push straight into the cable cut-end at 51.0-51.8 s as ~140 bright-red wires flash in the upper strands (BAD WIRE pill), then hold centered at 52.0-55.0 s as the glowing ring of +150 bright wires clicks in around the perimeter (+150 WIRES pill at top).
  - Stage the inspector to the left of the supplier (not behind him) so both faces and the inspector's pointing gesture read clearly at 50.0 s.
  - Stagger or offset the 1878 and BAD WIRE pills so BAD WIRE does not cover 1878 at 50.5 s.
  - Make the ~140 red bad wires slightly brighter so they pop at 51.5 s before the +150 WIRES ring clicks in.
- **s8** (5): 
  - Add faint distant ferry lights moving slowly on the dark river below.

### Fixes after round 2

# Fixes after review 2 (014-bridge-elephants)

- r2-4: the office calendar beat is pulled back 0.4 m and widened to fov 48/50 (keys 5 to 8 at 48, 50, 48, 48) so the official and Barnum are not cut at the edges.
- r2-1: 21 ELEPHANTS raised to y 7.6 and cleared at W.seventeen - 0.15, so it never touches 17 CAMELS.
- r2-5: Jumbo's held-breath key widened to fov 45, pulled back and right (-64.8, 3.9, 3.6), aim moved to z -1.7, so Barnum stays inside the right edge.
- r2-3: the inspector moved to the left and in front of the supplier's line (TAB-relative -2.7, -1.5, yaw 0.7), so he is no longer behind the supplier's head from the camera.
- r2-2: 1878 pill raised to y 3.3; BAD WIRE pill now follows the reel (y 1.25), so the two never overlap.
- r2-7: skipped (still open): the sound library has no scream or gasp, and the ElevenLabs free tier is out of credits (9,986 of 10,000 used), so the crowd surge at "screamed" (raised in round 1) and the thud at "fell" stay the only cues.
- r2-6: 4 MAIN CABLES pill raised 0.5 m and cleared 0.3 s earlier (W.bundle - 0.6), before the glide to the cable end drops it to the bottom edge.

## Round 3: fix

Round 2 framing and label overlaps are all fixed. One new medium issue remains: at 35.5-36.0 s in s5, a lamp post passes right in front of the lens and blocks Jumbo. r2-7 (scream SFX) is still open.

Audio: Narration matches script cleanly with lively pacing. Music bed stays audible under the voice, swells nicely, and fades at the end. Mix is balanced (-14.3 LUFS), but the stair fall/scream beat still lacks a distinct gasp or scream SFX.

Last round's issues: r2-1 fixed (21 ELEPHANTS clears before 17 CAMELS appears at 30.5 s; no overlap.); r2-2 fixed (1878 stays at the top while BAD WIRE sits down by the reel; no overlap.); r2-3 fixed (Inspector stands clearly to the left of the supplier; both faces are visible.); r2-4 fixed (Both the official and Barnum stay inside the frame edges during the 1883-1884 calendar flip.); r2-5 fixed (Barnum is fully inside the right frame edge at 36.5 s.); r2-6 fixed (4 MAIN CABLES clears at 43.0-43.3 s before dropping to the bottom edge.); r2-7 still (Skipped by fixer due to missing scream/gasp asset and ElevenLabs credit limit; only crowd surge plays at 13.8 s.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 35.5-36.2 s | s5 | picture | From 35.5 to 36.0 s, a dark promenade lamp post passes 0.44 m in front of the camera lens, blocking the center of the frame and hiding Jumbo during 'Barnum's giant star' and 'The crowd'. | Move or hide the promenade lamp post at (-65.93, 3.74, 3.15) or shift the camera key at 35.5-36.0 s 0.8 m further onto the promenade centerline so no pole passes in front of the lens. |
| r3-2 | low | 12.5-14.2 s | s3 | sfx | Missing distinct fall thud on "A woman fell" (12.5 s) and distinct scream/gasp on "Someone screamed" (13.8 s). | Add a distinct body-fall thud at 12.52 s on 'A woman fell' and a sharp human scream/gasp SFX at 13.75 s on 'Someone screamed'. |

Flight scores: s1 5, s2 4, s3 4, s4 5, s5 4, s6 5, s7 5, s8 5

- **s2** (4): Continuous flight from 3.51 to 9.56 s in Manhattan by day (golden sun). Start wide facing the sunlit Manhattan granite tower with US flags on top and a Fulton ferry steaming across the river in the foreground (MAY 1883 pill). Push and glide along the main span over the river traffic (tugs, schooners), keeping the LONGEST IN THE WORLD pill centered with generous top margin. Descend to land on the ferry bow behind the iron railing on 'Many people did not trust it': a woman in purple polka-dots looks up worried, a man in a bowler points back at the bridge and shakes his head, and a man in a top hat shrugs. Ferry horn and water wash under narration.
  - Lower the LONGEST IN THE WORLD pill anchor slightly so it sits comfortably below the top margin.
  - Add subtle bobbing wake ripples behind the Fulton ferry bow.
- **s3** (4): Continuous flight from 9.56 to 19.82 s on the Manhattan bridge stairs (May 30, 1883). Start at the foot of the wooden stairs under the DECORATION DAY banner and US flag (MAY 30, 1883 pill). Push up over the packed holiday crowd; on 'A woman fell' (12.5 s) a woman in a cream blouse pitches forward onto the steps with a thud; on 'Someone screamed' (13.8 s) the man above her throws his hands up and shouts (IT'S FALLING! pill) with a sharp gasp/scream SFX. On 'crush' (15.7 s) the crowd shuffles down and hats tumble as the camera rises smoothly away (12 DIED pill), revealing the sunlit tower (THE BRIDGE: FINE pill) before landing on worried faces at the top of the stairs on 'fear stayed'.
  - Add a distinct human gasp/scream SFX at 13.8 s when the man shouts 'Someone screamed'.
  - Soften the camera's lateral slide during the rise away from the stairs at 16.5-17.5 s.
- **s5** (4): Continuous flight from 26.75 to 41.60 s on the moonlit bridge promenade (May 17, 1884). Start high and wide looking down the plank promenade lined with cheering New Yorkers and glowing lamp posts as 21 elephants and 17 camels march from Manhattan (MAY 17, 1884, 21 ELEPHANTS, 17 CAMELS, FROM MANHATTAN pills). Swoop down over the camels and under the 'P. T. BARNUM'S GREATEST SHOW ON EARTH' banner to meet Jumbo (JUMBO pill, trunk raised). Keep the camera path clear of all lamp posts between 35.0 and 36.5 s so Jumbo and Barnum on the right remain completely unobstructed on 'Barnum's giant star' and 'The crowd held its breath'. Dip low to Jumbo's feet on 'Nothing broke' (NOTHING BROKE pill), then pull back past the banner and rise up the suspenders to the lit tower on 'really was that strong'.
  - Offset or remove the promenade lamp post near x=-65.93, z=3.15 so it never crosses in front of the lens at 35.5-36.0 s.
  - Add subtle warm breath puffs from Jumbo and the crowd on 'held its breath' at 36.5 s.

### Fixes after round 3

# Fixes after review 3 (014-bridge-elephants), the last review

- r3-1: the held-breath key of the parade flight moved to (-62, 3.9, 1.8), inside the lamp posts at x = -66 (z = +-3.15), so no post passes the lens and Jumbo stays in view.
- r3-2: skipped (still open): the library has no scream or gasp and the ElevenLabs free tier is out of credits; the thud on "fell" and the crowd surge on "screamed" stay.

## Still open after the last review

- r3-1 (medium) 35.5 s s5 picture: From 35.5 to 36.0 s, a dark promenade lamp post passes 0.44 m in front of the camera lens, blocking the center of the frame and hiding Jumbo during 'Barnum's giant star' and 'The crowd'.
- r3-2 (low) 12.5 s s3 sfx: Missing distinct fall thud on "A woman fell" (12.5 s) and distinct scream/gasp on "Someone screamed" (13.8 s).

## Ideas (not built)

- s2: Add a tiny wake trail behind the Fulton ferry bow as it glides past the Manhattan tower.
- s8: Let a couple of tiny distant lanterns or window lights twinkle softly on the Brooklyn skyline during the final pull-away.
- s3: Add subtle camera shake (1-2 px) for 0.3 s on "Someone screamed" to heighten the panic without smearing the stairs.
- s6: Add a tiny floating paper blueprint icon next to the JOHN ROEBLING pill when the blue NEEDED block lands at 47.0 s.
- s2: Lower the LONGEST IN THE WORLD pill anchor slightly at 6.0-7.0 s so it has more breathing room below the top edge of the frame.

# QA report: 034-drank-bacteria-to-prove-it

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong story, narration, and 3D mucus-reveal diagram, but needs fixes for a missing endoscope beat (s7), empty bathroom-run frame (s8), two clipped pill labels (s5, s10), hidden/clipped faces (s2, s3), and stool intersection (s9).

Audio: Lively, clear narration matches the script word-for-word with no clipping. Suspense music bed stays audible under the voice throughout and carries cleanly into the loop seam. SFX and whip swishes land on beats.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | high | 31.5-33.56 s | s7 | story | Missing story beat: on 'a camera down his throat showed a healthy stomach', no endoscope is shown (only a clipboard), and the colleague shows the back of their head from 32.0 to 35.0 s. | In s7 (31.5-33.5 s), add a flexible endoscope tube/monitor beside Marshall so the camera down his throat is shown, and angle the green-capped colleague 35 degrees toward camera so their face is visible instead of the back of their cap. |
| r1-2 | medium | 36.3-37.8 s | s8 | story | Marshall exits left by 36.3 s, leaving an empty lab counter for 1.5 s during 'ran to the bathroom to throw up' (and spatialcheck reports his feet 3 cm above the floor at 37.13 s). | In s8, add a bathroom door on the back-right lab wall and keep Marshall in frame running toward and through it from 36.2 to 37.6 s with feet grounded at y=0. |
| r1-3 | medium | 47.3-48.2 s | s10 | labels | The ACID CAN'T REACH pill label is clipped off the top-right edge of the frame at 47.5-48.0 s, leaving only 'T REACH' visible. | In s10 (47.0-48.5 s), anchor the ACID CAN'T REACH pill in the upper-center safe zone (x=0.5, y=0.25) so the full text stays inside the frame. |
| r1-4 | medium | 22.4-23.1 s | s5 | labels | The REJECTED pill label is clipped off the top-right edge at 22.5-23.0 s ('EJECTED'), and Marshall's blurred head blocks the right half of the frame at 23.0 s. | In s5, move the REJECTED pill anchor lower and left over the desk papers (22.0-22.8 s) and delay or widen the camera push past Marshall at 23.0 s so his head does not block half the frame. |
| r1-5 | medium | 6.5-8.1 s | s2 | acting | The businessman turns/tilts his head down and away from 6.5 to 8.0 s so only the top/back of his hair is visible and his face is hidden. | In s2 (6.3-8.2 s), limit the businessman's head pitch/yaw so he stays angled at least 45 degrees toward the camera and his face remains visible. |
| r1-6 | medium | 13-16.5 s | s3 | camera | Robin Warren's fast arm swing creates a grey motion-blur smear at 13.0 s, and the camera pan right clips half of Warren's face on the left edge from 14.5 to 16.5 s. | In s3, slow Warren's arm gesture at 12.8-13.3 s to remove the blur smear, and widen fov to 47 (or pull back 0.4 m) from 14.0 to 16.5 s so Warren stays inside the left frame edge. |
| r1-7 | medium | 37.9-42.5 s | s9 | picture | Marshall's legs intersect the step-stool/roundedbox at 37.89 s (flagged by spatialcheck), and he is smiling happily on the exam bed at 42.0 s right after vomiting. | In s9, move Marshall or the step-stool 0.25 m apart at 37.89 s so his legs clear the box, and set Marshall's expression to queasy/wincing at 41.5-42.5 s. |
| r1-8 | low | 2.8-3.3 s | s1 | labels | ON PURPOSE pill appears at 2.8 s and is caught in the s1-to-s2 whip pan blur at 3.0 s. | Show the ON PURPOSE pill 0.4 s earlier (2.5 s) in s1 so it is read before the 3.0 s whip pan. |
| r1-9 | low | 4.5-43.6 s | s2 | labels | 1982 pill (4.0-5.0 s) and STOMACH pill (43.0-43.5 s) sit very close to the top frame edge. | Lower the 1982 pill in s2 (4.0-5.0 s) and the STOMACH pill in s10 (43.0-43.5 s) by ~5% of frame height so they clear the top edge. |
| r1-10 | low | 23.4-25 s | s5 | story | Piglets in s5 (23.4-25.0 s) just stand in the pen without any visible infection attempt action or prop. | Add a gloved hand with a sample vial/feed bowl or a clipboard with a red cross in s5 at 23.4-24.8 s to visually show the failed piglet infection attempt. |

Flight scores: s1 4, s2 4, s3 3, s4 5, s5 3, s6 5, s7 3, s8 3, s9 4, s10 4, s11 5, back 5

- **s1** (4): Continuous slow push across a glossy toy-world lab bench toward Barry Marshall (white lab coat, tie) standing behind the counter, holding a glass beaker of brown broth just under his chin at t=0.00 s. Foreground: petri dishes and a labeled BROTH bottle on the grey counter. Midground: Marshall lifts and drinks from the beaker on 'drank a brew' (0.5-1.5 s), lowers it by 2.2 s, with LIVING BACTERIA pill at 1.4 s and ON PURPOSE pill at 2.5 s before a fast whip pan right at 3.05 s with a swish SFX. Background: two shelves of colourful reagent bottles, a framed stomach-lining histology print, and a JULY 1984 calendar on the pale green wall. Bright overhead lab lighting, crisp ink outlines.
  - Show the ON PURPOSE pill 0.4 s earlier (2.5 s) so it is fully read before the 3.0 s whip pan.
  - Add a subtle condensation/liquid slosh inside the brown broth beaker as Marshall raises it.
- **s2** (4): Continuous downward push from the ROYAL PERTH HOSPITAL facade (columns, windows, tiled plaza) onto a doctor in a white coat and a stressed businessman in a brown suit holding a briefcase (3.38-10.08 s). Pill 1982 sits at 18% from top at 4.0-4.8 s. Doctor points toward businessman's temple on 'Stress' (5.8 s, STRESS pill) and holds out an antacid/pill bottle on 'too much acid' (7.2 s, ACID pill), keeping businessman's head pitched no more than 15 degrees so his worried face stays visible. Businessman swallows a pill on 'Pills could heal' (8.0 s), smiles with ULCER HEALED pill (8.5 s), then clutches his stomach in pain with CAME BACK pill (9.4 s). Daylight plaza shadows, swallow gulp and pop SFX.
  - Keep the businessman's head angled at least 45 degrees toward camera during 6.5-8.2 s so his stressed expression stays visible.
  - Swap the liquid bottle for a small pill bottle/tablet prop on 'Pills could heal' at 7.8 s.
- **s3** (3): Continuous push and gentle right drift across the Royal Perth Hospital Pathology lab bench (10.08-18.53 s). Foreground: microscope slides, staining bottles, and trash bin. Midground: pathologist Robin Warren (grey hair, glasses, white coat) peers into a microscope at 10.5-12.5 s (ROBIN WARREN pill), then gestures smoothly without fast arm whips toward the CRT monitor showing pink inflamed stomach lining and spirals (SPIRALS pill at 13.0 s, INFLAMED STOMACHS pill at 14.5 s). Keep framing wide enough (fov 47) that Warren remains fully inside the left edge as young doctor Barry Marshall walks in from the right at 15.5 s (BARRY MARSHALL pill) and points at the monitor on 'doing the damage' (17.5 s, DOING THE DAMAGE? pill). Background: PATHOLOGY sign, wall clock, histology print. Warm lab light, microscope click and monitor hum SFX.
  - Keep camera slightly wider (fov 47) from 14.0 to 16.5 s so Robin Warren's face is never clipped on the left edge.
  - Slow Warren's arm gesture at 12.8-13.3 s to remove the grey motion-blur smear over the microscope.
- **s5** (3): Continuous push from Marshall's desk past him into the animal room pigpen (21.48-25.13 s). Foreground/Midground: Marshall stands behind a wooden desk holding a letter titled THE EDITOR as REJECTED papers lie on the desk; REJECTED pill pops cleanly inside the upper-left/center safe zone (22.0-22.8 s) before the camera glides past Marshall's left shoulder (23.0 s, avoiding blocking half the frame) toward PEN 3 PIGLETS behind metal bars on yellow straw. A gloved hand holds a sample vial/clipboard with a red cross near the trough on 'infect piglets' (23.4 s, INFECT PIGLETS pill), then DIDN'T WORK pill pops at 24.4 s as the piglets sniff unharmed. Background: corkboard JOURNALS SAY NO, hanging red barn lamps. Stamp thud and soft piglet grunt SFX.
  - Keep REJECTED pill anchored lower and further left over the desk papers so it is never clipped at the top-right edge.
  - Add a syringe or feed bowl prop and a clipboard with a red cross in the pigpen beat so the failed infection attempt reads visually.
- **s7** (3): Continuous push along the 1984 lab counter toward Marshall (28.22-35.36 s). Background: JULY 1984 calendar, shelves of bottles, histology print. Marshall taps his chest on 'test animal' (30.2 s, 1984 pill at 29.0 s, TEST ANIMAL pill at 31.0 s). At 31.5 s, a colleague in a green surgical cap stands on the left angled 35 degrees toward camera (face visible) holding a flexible endoscope tube near Marshall and a SCOPE CHECK / HEALTHY clipboard (HEALTHY STOMACH pill at 33.0 s). On 'drank the brew in one gulp' (33.8 s, ONE GULP pill), Marshall raises the beaker of brown broth and drinks it down before a 0.3 s white flash at 35.1 s. Gulp and clipboard click SFX.
  - Show an endoscope cable/monitor or scope tube beside Marshall on 'a camera down his throat' (31.5-33.5 s) instead of only a clipboard.
  - Angle the green-capped colleague 35 degrees toward the camera so their face is visible rather than the back of their cap.
- **s8** (3): After the 0.3 s white flash (DAYS LATER pill at 35.5 s), camera tracks backward slightly as Marshall stands in the lab hunched over, clutching his stomach with a nauseated expression (35.5-36.2 s). Behind him on the back-right wall is a labeled BATHROOM door. On 'ran to the bathroom to throw up' (36.3-37.7 s), Marshall stays in frame with feet firmly on the tiled floor, sprinting toward and pushing open the bathroom door as the camera pushes after him into a hard cut at 37.87 s. Footsteps and door swing SFX.
  - Add a visible bathroom door on the right/back wall and keep Marshall in frame running toward it from 36.2 to 37.6 s with feet grounded on the floor.
- **s9** (4): Continuous push into the endoscopy room toward a rolling cart with BEFORE and AFTER monitors (37.87-42.86 s). On the left, Marshall sits on the exam table with his legs clearly in front of the step-stool (0.25 m clearance) looking queasy and uncomfortable. Green-capped doctor stands beside the cart holding the endoscope control (SECOND LOOK pill at 38.2 s). Camera pushes onto the twin monitors: BEFORE shows pale pink lining; AFTER glows red and inflamed at 39.5 s (RED, INFLAMED pill), then zooms/switches to a microscope view teeming with green spirals at 40.5 s (TEEMING WITH SPIRALS pill). Pull slightly back/left at 42.0 s for GERM CAME FIRST pill before a push/whip into the reveal at 42.86 s. Monitor beep SFX.
  - Separate Marshall and the step-stool/exam table by 0.25 m so his legs do not intersect the box at 37.89 s.
  - Give Marshall an uncomfortable/wincing expression at 41.5-42.5 s instead of a happy smile.
- **s10** (4): Continuous push into the glowing 3D cutaway stomach model and cross-section wall block (42.86-52.48 s). Top: glowing yellow-green cutaway stomach (STOMACH pill at 15% from top at 43.0 s). Bottom/Middle: brown muscle base, pink epithelial cell layer, translucent blue-green mucus blanket, and falling yellow acid drops. Camera pushes onto the mucus layer at 45.2 s (MUCUS pill), then closer onto green corkscrew spirals wriggling beneath the mucus at 46.0 s (SPIRALS HIDE HERE pill). Keep ACID CAN'T REACH pill centered in the upper-middle safe zone (47.3-48.3 s) as acid drops splash harmlessly off the top of the mucus. On 'acid pills healed ulcers' (48.8 s), acid drops thin and the red patch heals pink (ULCER HEALED pill at 49.5 s), spirals remain beneath (GERMS STAYED pill at 50.5 s), then the lining reddens again (CAME BACK pill at 52.0 s). Bubble, sizzle, and heal chime SFX.
  - Keep the ACID CAN'T REACH pill anchored in the upper-center safe zone so it is never clipped at the top-right edge (47.3-48.2 s).
  - Lower the STOMACH pill slightly at 43.0-43.5 s so it does not touch the top frame edge.

### Fixes after round 1

# 034 fixes after review round 1

- r1-1: s7 now shows the endoscope: the colleague carries the scope's control head and black tube (left hand) and the SCOPE CHECK clipboard; a beige scope monitor on the bench switches from off to the healthy stomach view on "camera"; HEALTHY STOMACH pill anchored on that monitor. The colleague's walk now ends turned 0.6 rad toward the camera and he looks at the camera, face visible (his earlier turnTo stopped his walk behind the incubator; removed).
- r1-5: s2 the businessman's stomach clutch is shorter (0.9 s) and he looks at the doctor, not down at the bottle, while taking it; the two stand 0.8 m apart, turned more toward the camera (yaw 0.3 / -0.2).
- r1-6: s3 Warren no longer swings his arm to point at the monitor (he turns his head to it); fov widened to 40-44 from "inflamed" to the end, so Warren stays inside the left edge.
- r1-4: s5 REJECTED pill anchored lower and left, over the desk papers; Marshall and his desk moved 0.2 m further right so the push passes him without his head filling half the frame.
- r1-2: s8 a BATHROOM door on the back wall (dark doorway, leaf swings open on "bathroom"); Marshall runs round the bench's end to it, in frame, and hunches at the doorway on "throw up". The island's left-end incubator (which hid the run) is gone; the sink unit is gone (the door took its place); the waste basket moved out of the path. Feet: spatialcheck's 3 cm is the run's stride lift.
- r1-7: s9 the couch's step moved away from his legs; the couch and Marshall moved 0.25-0.28 m right so he is whole in the final wide; his face on "the germ had come first" is worried (queasy), not happy. spatialcheck's INSIDE at 37.89 s is the seated legs against the couch front at the first sample; stills show the legs hanging clear in front of it.
- r1-3: s10 ACID CAN'T REACH and ACID PILLS pills anchored mid-frame on the mucus front, inside the safe zone.
- r1-8: s1 ON PURPOSE pill shows 0.35 s earlier (LIVING BACTERIA leaves earlier to make room).
- r1-9: 1982 pill lowered 1 m on the hospital front; STOMACH pill lowered 0.6 m.
- r1-10: s5 a test card on the pen's front rail, INFECTED? with a big red cross, beside the trough with the brew dish (the card hangs on the rail; spatialcheck's FLOAT for it is by design).
- Flight rebuilds (scores 4 or less): s1, s2, s3, s5, s7, s8, s9, s10 were changed as above to their scene prompts. Not built: a slosh in the hook's beaker (s1 +), a pill-bottle swap in s2 (the ANTACID bottle stays), a white flash before s8 (the flash already is the join into s8), a gloved hand in s5.

## Round 2: fix

Eight of ten round-1 issues are fixed, including the endoscope, bathroom run, and label clipping. Two remain (hidden businessman face in s2, static piglets in s5) plus a 'TEAMING' typo in s9.

Audio: Narration matches context.md cleanly with lively pacing and no clipping. Suspense music bed stays audible under the voice to the end for the loop. Whip swishes, senior doctor laugh, gulp, running footsteps, and applause all land cleanly.

Last round's issues: r1-1 fixed (s7 now shows the colleague facing the camera with the endoscope control head, black tube, and healthy stomach monitor.); r1-2 fixed (Marshall is now tracked running around the counter to the open bathroom door in s8.); r1-3 fixed (ACID CAN'T REACH is now positioned on the left inside the safe zone at 47.5-48.0 s.); r1-4 fixed (REJECTED pill is fully readable over the desk papers at 22.5-23.0 s without Marshall blocking the frame.); r1-5 still (The businessman still turns his head away from 6.5 to 8.0 s, hiding his face behind his dark brown hair.); r1-6 fixed (Warren stays fully inside the left edge of the frame and no longer has an arm-swing blur smear.); r1-7 fixed (Marshall's legs hang clear in front of the exam bed and his expression at 42.0 s is worried/queasy.); r1-8 fixed (ON PURPOSE now appears earlier at 2.45 s and reads cleanly at 2.5 s before the 3.0 s whip pan.); r1-9 fixed (1982 and STOMACH pills are lowered away from the top frame edge.); r1-10 still (No INFECTED? card or infection attempt action is visible in the piglet pen from 23.4 to 25.0 s.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 6.5-8 s | s2 | acting | The businessman turns/tilts his head down and away from 6.5 to 8.0 s so only the top/back of his hair is visible and his face is hidden. | In s2, adjust the businessman's head lookAt/yaw between 6.3 s and 8.1 s so he turns no more than 35 degrees toward the doctor and keeps his face visible to the camera. |
| r2-2 | medium | 40.5-41.7 s | s9 | labels | The pill label at 40.5-41.5 s is misspelled 'TEAMING WITH SPIRALS' instead of 'TEEMING WITH SPIRALS'. | In s9, fix the pill label text at 40.3-41.7 s from 'TEAMING WITH SPIRALS' to 'TEEMING WITH SPIRALS'. |
| r2-3 | low | 23.4-25 s | s5 | story | Piglets in s5 (23.4-25.0 s) just stand in the pen without any visible infection attempt action or prop. | In s5, mount an INFECTED? card with a red X visibly on the Pen 3 front rail (at eye/trough level in frame) and place the broth dish inside the trough with a piglet sniffing and turning away between 23.4 and 25.0 s. |
| r2-4 | low | 32.5-32.7 s | s7 | picture | Marshall's fast head turn at 32.5 s creates multi-eye motion-blur ghosting across his face. | In s7, slow Marshall's head turn toward the monitor around 32.3-32.7 s (or reduce its angular velocity) so motion blur does not ghost multiple eyes across his face at 32.5 s. |

Flight scores: s1 5, s2 3, s3 4, s4 4, s5 3, s6 4, s7 4, s8 4, s9 4, s10 5, s11 5, back 5

- **s1** (5): 
  - Add a subtle liquid slosh or bubble swirl inside the brown broth beaker as Marshall raises it to his lips.
  - Have a background colleague briefly glance over from the far bench at 1.5 s.
- **s2** (3): Outside Royal Perth Hospital in bright daylight: start high on the hospital facade sign and crane down across the tiled plaza (3.4-5.0 s) to a two-shot of the doctor (left) and businessman in brown suit (right), angled 35 degrees toward camera. At 5.0 s ('what caused stomach ulcers'), the businessman grimaces and clutches his stomach briefly without turning his head away from camera. At 6.3 s ('Stress, and too much acid'), the doctor points toward the businessman's temple (STRESS pill) then holds out an antacid bottle (ACID pill) while both faces remain clearly visible. At 7.8 s ('Pills could heal an ulcer'), the businessman takes the bottle, drinks, and smiles (ULCER HEALED pill), then at 9.2 s ('often came back') winces and clutches his stomach again (CAME BACK pill) before the whip pan to s3.
  - Keep the businessman angled 35 degrees toward camera during his stomach clutch and antacid handoff so his worried face stays visible.
  - Add a subtle heat-shimmer or passing pedestrian in the background plaza for street life.
- **s3** (4): In the Royal Perth Hospital pathology lab: start on the PATHOLOGY sign and push in toward Robin Warren seated at his microscope (10.1-12.5 s, ROBIN WARREN pill). At 12.5 s ('tiny spiral bacteria'), slide smoothly right while widening to fov 44 so Warren remains fully inside the left edge and the benchtop monitor fills center-right, showing pink spiral bacteria (SPIRALS pill at 13.0 s, INFLAMED STOMACHS pill at 14.5 s). At 15.5 s ('A young doctor, Barry Marshall'), Barry Marshall rolls into the right side on a lab stool (BARRY MARSHALL pill) and points at the monitor (DOING THE DAMAGE? pill at 18.0 s) as Warren looks across at him.
  - Add a subtle glowing highlight pulse on the spiral bacteria on the monitor when 'tiny spiral bacteria' is spoken.
  - Have Warren's pen tap his notepad thoughtfully as Marshall leans in.
- **s4** (4): In the wood-paneled meeting room: hard cut to a medium two-shot-width framing of the senior doctor seated behind the conference table with the glowing green glass stomach model (STOMACH ACID plaque) on the left of the table. From 18.5 to 20.0 s ('A senior doctor laughed'), he leans back and laughs heartily (A SENIOR DOCTOR pill above him). From 20.0 to 21.4 s ('Nothing lives in stomach acid'), he stops laughing, frowns, and taps the glass stomach model while the NOTHING LIVES IN ACID pill appears above the stomach model rather than covering the middle of it, before the whip pan to s5.
  - Add rising fizz bubbles inside the glowing green glass stomach model when the senior doctor taps it.
  - Have a faint reflection of the green stomach glow on the senior doctor's glasses.
- **s5** (3): In the animal research room: whip pan onto Marshall on the right holding a paper stamped REJECTED in front of a desk stacked with REJECTED letters and a corkboard reading JOURNALS SAY NO (21.5-22.8 s, REJECTED pill over the desk). From 22.8 to 25.1 s ('He tried to infect piglets. It didn't work'), push past Marshall toward Pen 3 (PEN 3 PIGLETS sign on the rail) where three piglets stand over straw, a trough holds a brown bacteria-broth dish that one piglet sniffs and ignores, and a hanging clipboard card on the front rail reads INFECTED? with a big red cross (INFECT PIGLETS pill at 23.5 s, DIDN'T WORK pill at 24.5 s).
  - Mount a visible INFECTED? test card with a bold red X on the front rail of Pen 3 and place a spilled or untouched brew dish inside the pen in front of the piglets.
  - Have one piglet sniff the brew dish and turn away on 'It didn't work'.
- **s6** (4): In the meeting room: cut to the senior doctor standing beside a flip chart reading DAMAGE -> ? -> BACTERIA on the left and a second critic seated with crossed arms on the right (25.1-28.2 s). Keep the senior doctor slightly right of the chart's center arrow so DAMAGE -> ? -> BACTERIA stays fully legible as he points to DAMAGE then BACTERIA (THE CRITICS pill at 25.5 s, DAMAGE FIRST? pill at 27.5 s), while the seated critic nods firmly.
  - Shift the senior doctor 0.15 m right so the flip chart's arrow and question mark stay unobstructed the whole shot.
  - Have the second critic cross his arms and nod sceptically on 'doubled down'.
- **s7** (4): In the lab (JULY 1984 calendar on wall): push in on Marshall behind the counter (1984 pill at 29.0 s) as he taps his chest (TEST ANIMAL pill at 31.0 s). At 31.5 s ('First, a camera down his throat'), the colleague in a green cap walks in on the left facing the camera, holding a black endoscope control head and tube in one hand and a CHECK HEALTHY clipboard in the other, while the beige monitor on the counter switches on to show a pink healthy stomach lining (HEALTHY STOMACH pill at 33.0 s). Marshall turns his head smoothly toward the monitor (avoiding a rapid snap at 32.5 s), then at 33.8 s ('Now he drank the brew in one gulp') lifts the brown broth beaker and drinks it in one gulp (ONE GULP pill at 34.0 s) as a white flash blooms at 35.0 s.
  - Slow Marshall's head turn at 32.5 s slightly so the motion blur does not ghost multiple eyes across his face.
  - Add a subtle green LED indicator light on the scope monitor that turns on when the healthy stomach image appears.
- **s8** (4): In the lab (continuous from the 35.0 s white flash): open on Marshall in the foreground clutching his stomach in nausea (DAYS LATER pill at 35.5 s). From 36.0 to 37.8 s ('woke up and ran to the bathroom to throw up'), he turns left and sprints around the end of the lab island toward the back wall where the BATHROOM door swings open, hunching into the doorway at 37.5 s as the camera tracks smoothly with him.
  - Add a small green nausea sweat-drop or pale tint on Marshall's face as he clutches his stomach at 35.5-36.0 s.
  - Swing the bathroom door slightly wider with a subtle creak/footstep cadence as he reaches it.
- **s9** (4): In the endoscopy room: cut to Marshall sitting with a queasy, worried expression on the blue exam bed on the left (legs hanging clear in front of the bed) and the green-capped colleague holding the endoscope beside a rolling cart with BEFORE and AFTER monitors (SECOND LOOK pill at 38.0 s). Push in on the two monitors (39.0-41.5 s): BEFORE stays healthy pink while AFTER shows a red inflamed lining (RED, INFLAMED pill at 39.5 s) and then switches to a zoomed-in view teeming with spiral bacteria (pill spelled TEEMING WITH SPIRALS at 40.5 s). Pull slightly wide at 42.0 s ('The germ had come first') showing Marshall looking queasy (GERM CAME FIRST pill) before the whip pan to s10.
  - Fix the pill label typo from 'TEAMING WITH SPIRALS' to 'TEEMING WITH SPIRALS' at 40.5-41.5 s.
  - Add a subtle red pulse on the AFTER monitor border when 'red and inflamed' is spoken.
- **s10** (5): 
  - Add a faint shimmering glow around the healing ulcer patches as the acid layer thins at 49.5 s.
- **s11** (5): 
  - Add a subtle camera-flash sparkle in the audience foreground as they hold up their Nobel medals.
- **back** (5): 
  - Keep the smooth push into Marshall's exact opening pose; no changes needed.

### Fixes after round 2

# 034 fixes after review round 2

- r2-1: still checked at 6.8 s and 7.8 s: the businessman's lookAt was aimed at the doctor, so his head turned the back of his hair to the lens. He now looks at a point between the doctor and the camera from "stress" to the end of the handover; stills show his whole face at 6.8 s and 7.8 s.
- r2-2: skipped. The pill text in places/endo.js already reads 'TEEMING WITH SPIRALS' (unchanged since round 1); a misread of the small pill. No change.
- r2-3: still checked at 23.6 s: the INFECTED? card hung outside the narrow frame. It now hangs on the front rail beside the trough, in frame (big red cross, stills at 23.6 s and 24.7 s); the brew dish moved inside the pen in front of the piglet; that piglet noses the brew and then turns away on "didn't work".
- r2-4: Marshall no longer snaps his head to the clipboard at 32.4 s; he keeps looking out and smiles on "healthy".

## Round 3: fix

All four round-2 issues are fixed and the audio, loop seam, and mucus reveal are strong, but s5 clips Marshall's face in half at 22.5 s during the pan to the piglets.

Audio: Lively, clear Fenrir narration matching the script; suspense music bed stays audible under the voice without fading at the loop seam; swishes, gulps, stamps and splashes land on beat; mix is balanced at -14.3 LUFS.

Last round's issues: r2-1 fixed (Businessman's full face is now clearly visible from 6.5 to 8.0 s.); r2-2 fixed (The pill at 40.5-41.5 s reads 'TEEMING WITH SPIRALS'.); r2-3 fixed (INFECTED? red X sign and piglet nosing the trough and turning away are clearly visible.); r2-4 fixed (Marshall's face is crisp at 32.5 s with no motion-blur ghosting.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 22.5-22.8 s | s5 | picture | Marshall's face is clipped in half by the right edge of the frame at 22.5 s during the pan left toward the piglet pen, with the REJECTED pill overlapping his chin. | In s5 (animal room), delay the pan left by 0.3 s (start moving after 22.6 s) or shift Marshall 0.25 m left so his head is not clipped by the right frame edge at 22.5 s, and place the REJECTED pill above the desk papers instead of over his chin. |
| r3-2 | low | 7.5-8.1 s | s2 | labels | The ACID pill label at 7.5 s disappears before 8.0 s, leaving it on screen for only ~0.5 s. | In s2, start the ACID pill at 7.3 s and hold it until 8.4 s (about 1.1 s total) before ULCER HEALED appears at 8.5 s. |
| r3-3 | low | 26.8-27.8 s | s6 | acting | The senior doctor's body covers the word BACTERIA on the flip chart at 26.5-27.0 s, and he points awkwardly behind his own head at 27.5 s. | In s6, move the senior doctor 0.2 m right so he does not block the word BACTERIA on the flip chart, and rotate him 30 degrees toward the chart when he taps it at 27.3 s. |

Flight scores: s1 5, s2 4, s3 5, s4 5, s5 3, s6 4, s7 5, s8 5, s9 5, s10 5, s11 5, back 5

- **s1** (5): 
  - Add subtle rising steam or condensation on the chilled broth beaker to sell the live culture.
- **s2** (4): Vertical 9:16 glossy 3D toy-world shot outside Royal Perth Hospital in 1982. Camera cranes down from the ROYAL PERTH HOSPITAL entrance sign (1982 pill at 4.0 s) toward two stickmen on the patterned plaza: a doctor in a white coat on the left and a stressed businessman with a briefcase and sweat drop on the right. Keep the doctor angled three-quarter toward camera as he gestures to the businessman's head (STRESS pill at 6.5 s) and holds out an antacid bottle (ACID pill held from 7.4 to 8.6 s). Businessman drinks the antacid and smiles (ULCER HEALED at 8.5 s), then clutches his stomach (CAME BACK at 9.5 s). Add a gentle pill-bottle rattle and sigh SFX.
  - Hold the ACID pill label for a full 1.2 s so it reads effortlessly.
  - Turn the doctor slightly more toward camera (three-quarter front) when he speaks on 'Stress, and too much acid.'
- **s3** (5): 
  - Add a subtle green glow or scanline shimmer on the microscope monitor when the spirals appear.
- **s4** (5): 
  - Add gentle rising bubbles inside the glowing green glass stomach model as the senior doctor taps it.
- **s5** (3): Vertical 9:16 glossy 3D toy-world shot in the animal room. Start framed on Barry Marshall standing behind a small wooden desk on the right, holding a paper stamped REJECTED in front of a corkboard reading JOURNALS SAY NO, with stamped REJECTED letters on the desk. Keep Marshall's full head inside the frame (positioned slightly further left, or delay the pan left until 22.7 s) and anchor the REJECTED pill above the desk papers from 21.8 to 22.6 s. Camera then pushes smoothly left to the metal piglet pen (PEN 3 PIGLETS sign, INFECTED? red X card on the front rail, INFECT PIGLETS pill at 23.5 s). Inside the straw-lined pen, a piglet lowers its snout to the grey trough of broth, sniffs, and turns away on 'It didn't work' (DIDN'T WORK pill at 24.5 s). Add a crisp paper-stamp thud at 22.0 s and soft piglet snort at 23.6 s.
  - Stage Marshall slightly further left beside the desk so he stays fully inside the frame until the camera sweeps past him.
  - Keep the REJECTED pill anchored above the stamped papers on the desk rather than over Marshall's chin.
- **s6** (4): Vertical 9:16 glossy 3D toy-world shot in the meeting room. Two stern stickmen critics in dark suits sit/stand beside a wooden easel flip chart reading DAMAGE -> ? -> BACTERIA (THE CRITICS pill at 25.5 s). Position the senior doctor slightly further right of the easel so BACTERIA remains uncovered, and have him turn three-quarter toward the chart as he taps DAMAGE with a wooden pointer on 'move in after the damage' (DAMAGE FIRST? pill at 27.5 s) while the second critic crosses his arms and scowls. Add a sharp pointer-tap SFX at 27.3 s.
  - Step the senior doctor slightly to the right of the flip chart so the word BACTERIA stays fully legible throughout the beat.
  - Have the senior doctor turn three-quarter toward the chart when tapping DAMAGE FIRST? instead of pointing behind his head.
- **s7** (5): 
  - Add a soft monitor beep when the healthy stomach image appears on the endoscope screen.
- **s8** (5): 
  - Add hurried footstep SFX as Marshall dashes toward the bathroom door.
- **s9** (5): 
  - Slightly adjust Marshall's starting leg pose at 37.89 s so his shins sit cleanly in front of the exam bed rather than grazing it.
- **s10** (5): 
  - Add tiny sizzling/fizzing micro-particles where the yellow acid droplets hit the top of the green mucus layer.
- **s11** (5): 
  - Add a subtle warm spotlight shimmer on the Nobel medals as Marshall and Warren raise them.
- **back** (5): 
  - Keep the smooth push-in matching frame 1's exact focal length and beaker height.

### Fixes after round 3

# 034 fixes after review round 3 (the last review; checked on stills, not reviewed again)

- r3-1: Marshall and his desk moved 0.23 m left and the push past him now starts on "rejected" (0.2 s later); the REJECTED pill sits over the desk papers. Stills at 22.0, 22.5 and 23.0 s: his head is whole until the push carries him off the right edge.
- r3-2: the ACID pill now shows from 0.2 s before "acid" to just before ULCER HEALED (about 0.9 s); STRESS holds 0.25 s longer.
- r3-3: the sceptic stands 0.17 m further right, turned toward the chart, and keeps his face to the camera while he taps (no look back at the chart); BACTERIA stays readable. The second critic no longer turns his head to the chart either.

## Still open after the last review

- r3-1 (medium) 22.5 s s5 picture: Marshall's face is clipped in half by the right edge of the frame at 22.5 s during the pan left toward the piglet pen, with the REJECTED pill overlapping his chin.
- r3-2 (low) 7.5 s s2 labels: The ACID pill label at 7.5 s disappears before 8.0 s, leaving it on screen for only ~0.5 s.
- r3-3 (low) 26.8 s s6 acting: The senior doctor's body covers the word BACTERIA on the flip chart at 26.5-27.0 s, and he points awkwardly behind his own head at 27.5 s.

## Ideas (not built)

- s2: Add a tiny thought-bubble or steaming coffee cup next to the stressed businessman to reinforce 'Stress' visually.
- s11: Add subtle camera-flash pops in the dark auditorium foreground during the Nobel Prize applause.
- s1: Add a faint swirling motion to the brown bacteria broth inside Marshall's beaker in s1 and back so it looks alive.
- s4: Add rising green fizz bubbles inside the glass stomach prop when the senior doctor taps it.
- s10: Add a subtle fizzing sound and tiny splash ring each time a yellow acid drop bounces off the mucus layer.

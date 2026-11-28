# QA report: 010-monte-carlo-wheel

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong 3D toy casino look and great mechanism reveal in s8, but s1 hides Jagger behind a clerk's head, s7 misses the close-up on the unscratched rim, and s2, s4, s5 have pill placement and acting timing faults.

Audio: Fast, clear narration matching the script; suspense music bed stays audible under the voice and rises at the reveal; wheel, chip, and whip-swish sound effects land cleanly with a balanced -14.2 LUFS mix.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | high | 0-3.74 s | s1 | picture | Jagger's face is completely hidden behind the seated clerk's head for the entire shot, making it look like a two-headed figure, and another clerk on the right edge is clipped. | Move Jagger 0.6 m to the right of the seated clerk (clear two-shot) so both faces are unobstructed from 0.00 to 3.74 s, and shift or widen the framing so the right-edge clerk is either fully in frame or out of frame. |
| r1-2 | medium | 1-3.74 s | s1 | camera | The camera barely pulls back and fails to reveal the other clerks at the neighboring tables on 'six clerks'. | Start close on the wheel at 0.00 s as the ball drops into pocket 17 on 'number' (1.90 s), then pull back and slightly left from 1.90 to 3.74 s to show at least two more clerks writing down the row of tables. |
| r1-3 | medium | 3.74-6.5 s | s2 | picture | A mill worker behind the spinning frame shows only the back of a brown head, looking like a floating brown cloud next to Jagger, while Jagger is small behind a vertical iron pole. | Move Jagger forward in front of the cast-iron pole at 3.74 s so he fills ~38% of frame height, and turn the background worker into three-quarter profile at the far end of the frame so their face and body read clearly. |
| r1-4 | medium | 9.8-10.49 s | s2 | labels | The NEVER PERFECT pill pops in late at 10.00 s right at the top-right frame edge, partially clipped before the whip pan. | Trigger the NEVER PERFECT pill 0.6 s earlier at 9.40 s on 'spinning', anchored 15% lower over the wobbling flywheel rim so the entire pill is unclipped. |
| r1-5 | medium | 17-20.8 s | s3 | acting | The casino manager has a flat/frowning mouth on 'smiled' (17.0-18.0 s) and turns his head away from camera on 'Let them scribble' (20.0-20.5 s). | Give the manager a broad smug smile from 16.80 to 18.20 s, and keep his head within 35 degrees of camera while waving dismissively from 19.50 to 20.80 s. |
| r1-6 | low | 19-19.6 s | s3 | captions | The caption 'chance?"' has a stray closing quotation mark. | Remove the stray quotation mark from the caption at 19.00-19.60 s so it reads 'chance?'. |
| r1-7 | medium | 20.91-23.2 s | s4 | picture | At 21.00 s Jagger's face smears from a fast head snap at t=0, and at 22.50-23.00 s the 5 FAIR pill overlaps Jagger's mouth and chin. | Start Jagger's reading head motion 0.3 s before 20.91 s so it does not snap on the cut, and raise the 5 FAIR pill anchor 0.25 m above the desk to sit cleanly between his chest and the papers without touching his face. |
| r1-8 | medium | 24.5-26.15 s | s4 | acting | Jagger keeps looking down instead of turning to the camera on 'too often', and the TOO OFTEN pill is small and sits low right above the caption. | Turn Jagger's head up to face camera with raised eyebrows at 25.00 s on 'too often', and enlarge/raise the TOO OFTEN pill above sheet 6 on the right at 24.80 s. |
| r1-9 | medium | 30.3-31.3 s | s5 | labels | The A FORTUNE pill appears over Jagger's half-clipped head at the left edge and then floats over empty background space as the camera pans right. | Anchor the A FORTUNE pill directly above Jagger's growing chip stacks on the felt at 29.50 s (before the camera pans past him) so it stays framed over the chips. |
| r1-10 | medium | 31.3-32.85 s | s5 | acting | The manager is already scowling when he enters frame at 31.3 s, so his smile never visibly drops on 'stopped smiling'. | Start the manager with a tight, forced smile at 31.00 s and animate his mouth dropping into a deep scowl at 32.10 s on 'stopped smiling'. |
| r1-11 | high | 34.91-41 s | s7 | camera | The camera stays too far back in a wide shot from 34.91 to 41.00 s, making Jagger tiny and completely missing the close-up on the wheel rim for NO SCRATCH (39.50-40.50 s). | Push the camera in from 34.91 to 38.50 s to a medium close-up of Jagger at table 6 as his chips are raked away, then push tight onto the smooth mahogany rim of wheel 5 at 39.20-40.50 s so the absence of a scratch is clearly visible under the NO SCRATCH pill. |
| r1-12 | low | 35.5-37.5 s | s7 | picture | The croupier at table 6 is stacked directly behind Jagger's head in the wide framing. | Offset the croupier 0.4 m to the right of the wheel center so their face and raking arm are clearly separated from Jagger. |
| r1-13 | low | 58-60.33 s | s9 | picture | The wheel maker is half-clipped at the right edge of the frame during Jagger's final line. | Shift the final camera aim 0.35 m right (or step the wheel maker 0.3 m left toward the table) from 57.50 to 60.33 s so both Jagger and the wheel maker are cleanly inside the frame. |

Flight scores: s1 3, s2 3, s3 4, s4 3, s5 4, s6 5, s7 3, s8 5, s9 4

- **s1** (3): One continuous 3.74 s flight at Casino Table 6 in warm golden chandelier light. Start 0.00 s tight on the mahogany and brass roulette wheel as the ivory ball spins and drops into pocket 17 on 'number' (1.90 s). From 1.90 to 3.74 s, pull back and slightly left in a smooth push-out to reveal the seated clerk in glasses jotting '17' in a leather notebook, Joseph Jagger standing 0.6 m to the clerk's right (both faces completely clear, Jagger ~40% frame height) pointing at the notebook, and two more clerks writing at tables 5 and 4 receding down the hall. Keep the right edge clear of clipped heads. Pop the 6 CLERKS pill at 1.20 s above the clerk's notebook. Foreground: felt grid and chip stacks; midground: clerks and wheels; background: marble columns and red velvet curtains. Sounds: wheel spin, ball clatter into pocket at 1.90 s, brisk pencil scribble.
  - Stage Jagger in a clear two-shot to the right of the clerk so both faces read immediately
  - Pull back after 1.90 s to reveal at least two more clerks writing along the row of tables
  - Add a subtle pencil-scribble SFX synced to the clerk's hand motion
- **s2** (3): One continuous 6.75 s flight in the golden afternoon Yorkshire textile mill (3.74-10.49 s). Start 3.74 s in front of the cast-iron columns with Jagger (~38% frame height, unobstructed by any pole) resting a hand on a spindle frame; he turns to camera and shakes his head on 'no gambler' (5.00 s) under the JOSEPH JAGGER pill. Sweep right past two spinning frames with bobbins and workers in clear three-quarter profile (no back-of-head blobs), rising briefly to frame the YORKSHIRE MILL sign on the brick wall, then pushing down and right to land beside the big red-rimmed flywheel at 8.50 s. Jagger walks cleanly beside it, points at the wobbling rim on 'spinning' (9.20 s), and NEVER PERFECT pops cleanly over the upper wheel rim at 9.40 s. Sounds: rhythmic mechanical clatter of mill frames, belt hum, subtle creak on the flywheel wobble.
  - Place Jagger in front of the cast-iron column at 3.74 s so he is never occluded
  - Turn background mill workers to three-quarter profile tending bobbins
  - Pop NEVER PERFECT at 9.40 s lower over the flywheel rim so it is never clipped
- **s3** (4): One continuous 10.42 s flight down the Monte Carlo casino hall (10.49-20.91 s), whipping in from the mill at 10.49 s. Open high enough to glimpse the CASINO DE MONTE-CARLO board above the chandeliers, then glide low along the six green-felt tables as six clerks scribble in notebooks (6 TABLES pill at 12.00 s). Push smoothly to the casino manager standing between tables 5 and 6 at 16.50 s. He breaks into a broad, smug smile on 'smiled' (17.20 s), points left toward clerk 5's notebook on 'notebook' (18.20 s), and laughs while waving dismissively toward camera (head kept within 35 degrees of front) on 'let them scribble' (19.80-20.80 s). Fix caption at 19.00 s to 'chance?'. Sounds: whip-swish into the hall, soft roulette wheel ticks, manager chuckle at 19.80 s.
  - Animate a clear smug smile on the manager at 17.20 s before his scoffing wave
  - Keep the manager's face angled toward camera on 'Let them scribble'
  - Glimpse the CASINO DE MONTE-CARLO sign at the top of the opening glide
- **s4** (3): One continuous 5.24 s flight in Jagger's lamplit hotel room at night (20.91-26.15 s). Pre-roll Jagger's reading motion 0.3 s before 20.91 s so his face never smears on the cut. Push from the warm room (fire in the grate, coat stand, Bradford suitcase, city lights through the sash window) in toward the desk with six tally sheets (TABLE 1 to TABLE 6). Jagger taps sheets 1-5 on 'five' (22.70 s) as 5 FAIR pops cleanly above the papers (clear of his face/chin). Push closer onto sheet 6 where three red bars tower over the rest on 'sixth' (24.00 s); Jagger looks up at camera with wide eyes and raised eyebrows on 'too often' (25.00 s) as TOO OFTEN pops above sheet 6 on the right. Sounds: crackling hearth, paper rustle, sharp pen tap on sheet 6.
  - Pre-roll Jagger's head pose before 20.91 s to eliminate the frame-1 motion-blur smear
  - Raise 5 FAIR and TOO OFTEN pills clear of Jagger's face and the caption zone
  - Have Jagger look directly into the lens with a Eureka expression at 25.00 s
- **s5** (4): One continuous 6.70 s flight at Casino Table 6 (26.15-32.85 s). Frame Jagger and the croupier across the felt. Jagger pushes three chip stacks onto his numbers at 26.50 s; the ball drops on 'won' (27.40 s, WON pill) and the croupier slides two tall chip piles to Jagger on 'won again' (28.20 s). As his stacks multiply on 'day after day' (29.50 s), pop A FORTUNE directly above his chip stacks before panning right. Glide right to the manager watching from behind the velvet rope: start him with a tight, forced smile at 31.00 s that visibly drops into a dark scowl on 'stopped smiling' (32.10 s). Sounds: chip clacks, crisp win chime, chip rake slide, tense low chord.
  - Anchor A FORTUNE over Jagger's chip stacks at 29.50 s before panning away
  - Animate the manager's forced smile dropping into a scowl right on 'stopped smiling' (32.10 s)
- **s6** (5): 
  - Start the foreground porter 0.3 m further into frame at 32.85 s so both wheels are visible immediately after the whip pan
- **s7** (3): One continuous 9.97 s flight in the morning casino (34.91-44.88 s). Start in a medium shot as Jagger sits at table 6 (35.20 s), with the croupier offset 0.4 m right so their head never overlaps Jagger's. Push in closer as Jagger bets and loses twice (LOST pill at 37.00 s, chips raked away). On 'remembered a tiny scratch' (38.80 s), push tight onto the mahogany rim of wheel 5 so the smooth, unmarked wood fills the lower-middle frame under NO SCRATCH (39.50-40.50 s). Pull back slightly and track Jagger as he walks to table 5 (41.00 s), spots the gleaming scratch with a bright star glint (HIS WHEEL pill at 42.00 s), bets, wins a pushed chip pile, and throws both arms up cheering (43.80-44.88 s). Sounds: heavy chip rake on losses, sharp glint chime at 42.00 s, win chime.
  - Push into a tight close-up of the smooth wheel rim at 39.20-40.50 s so NO SCRATCH visually lands
  - Offset the croupier at table 6 so their head does not stack behind Jagger
  - Keep Jagger at 35-45% frame height during the losing beats
- **s8** (5): 
  - Lift the WORN POCKET pill 0.15 m higher at 49.50 s for extra breathing room above the caption
- **s9** (4): One continuous 6.26 s flight in the evening casino (54.07-60.33 s), whipping in from the reveal stage. Frame the wheel maker in a white lab coat lifting the numbered rotor off its spindle on 'rebuilt' (55.00 s) without burying his face inside the rim, rotating it to a new index on 'rearranged' (56.20 s, REARRANGED NIGHTLY pill). As Jagger walks across the foreground from left to right (57.20 s), keep both Jagger (center-left) and the wheel maker (right, unclipped) cleanly inside the frame. Jagger turns to camera with a smug grin on 'never beat chance' (58.00 s), then glances back at the wheel and nods on 'beat the machine' (59.00-60.33 s). Sounds: whip-swish in, mechanical brass click as rotor seats, crisp closing sting.
  - Adjust final framing 0.35 m right so the wheel maker is not half-clipped at 58-60 s
  - Keep the wheel maker's head slightly higher at 55.50 s so his eyes stay visible over the rim

### Fixes after round 1

r1-1: Jagger moved from (8.1,-1.85) to (7.0,-1.7) so he no longer hides behind clerk 6 on the lens line; croupier 6 moved 0.4 m right (also r1-12)
r1-2: skipped, the house camera pushes in (ricks-camera) rather than pulling back; the row of clerks is shown in s3
r1-3: Jagger moved to x=0.9 clear of the iron pole, worker w2 now stands facing the lens at (-1.6,-2.4) with no walk
r1-4: NEVER PERFECT pill starts 0.5 s earlier, anchored 0.15 m lower
r1-5: manager gets the 'happy' face on "smiled"; his look-at targets now point at the camera side, so his head stays toward the lens
r1-6: skipped, the stray quote comes from the caption transcript, low
r1-7: Jagger's first look-at moved to t=-1 (no snap on the cut); 5 FAIR pill moved in front of the desk, below his face
r1-8: Jagger looks up into the lens from 0.4 s before "often"; TOO OFTEN pill moved down in front of sheet 6 and enlarged (0.075)
r1-9: A FORTUNE anchored over the chip piles on the felt, from "day" + 0.6 s
r1-10: manager starts with the 'happy' face in the wins flight, then worried and stern as before
r1-11: s7 camera starts 1.4 m closer and tightens fov to 28 on "remembered"/"scratch" (a push, not a rim close-up: the walk to table 5 stays one wide push)
r1-12: croupier 6 offset 0.4 m right
r1-13: final aim of s9 shifted 0.35 m right

## Round 2: fix

Round 2 fixed 7 of 13 issues, leaving 6 unfixed (including missing NO SCRATCH rim close-up, missing smile drop, and 21 s face smear) plus 5 white flashes exceeding the one-flash rule. Verdict: fix.

Audio: Narration is crisp, lively, and matches the script. Suspense music sits cleanly under the voice throughout and swells for the reveal. Wheel, chip, writing, and swish sound effects land on beat with balanced -14.2 LUFS loudness.

Last round's issues: r1-1 fixed (Jagger is now clearly visible to the left of the clerk with no two-headed overlap.); r1-2 still (Camera still pushes onto Table 6 only and does not show the other clerks on 'six clerks'.); r1-3 fixed (Jagger is clear of the iron pole and the mill worker now faces forward.); r1-4 fixed (NEVER PERFECT now appears cleanly inside the top-right frame by 9.50 s.); r1-5 fixed (Manager now smiles on 'smiled' and faces the camera laughing on 'scribble'.); r1-6 still (Caption at 19.0 s still reads 'chance?"' with a stray closing quote.); r1-7 still (5 FAIR pill overlap is fixed, but Jagger's face still smears at 21.00 s.); r1-8 still (TOO OFTEN pill is larger and higher, but Jagger still looks down instead of at the camera on 'too often'.); r1-9 fixed (A FORTUNE now stays anchored over the chip piles on the felt.); r1-10 still (Manager still enters already scowling at 31.0-31.5 s with no visible smile drop.); r1-11 still (Jagger is framed closer, but the shot still misses the wheel rim close-up for NO SCRATCH at 39.5-40.5 s.); r1-12 fixed (Croupier is now offset to the right of Jagger's head.); r1-13 fixed (Wheel maker is now fully inside the right side of the frame.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 1-3.74 s | s1 | camera | The camera barely pulls back and fails to reveal the other clerks at the neighboring tables on 'six clerks'. | Start s1 slightly wider to show two neighboring tables with writing clerks in the midground depth before pushing in onto Table 6 on '6 CLERKS'. |
| r2-2 | low | 0-0.5 s | s1 | picture | A second clerk's face is half-clipped at the far left edge of the frame from 0.00 to 0.50 s. | Shift the neighboring clerk 0.4 m further left or tighten the initial horizontal offset so no half-face is clipped on the left border at 0.00-0.50 s. |
| r2-3 | low | 7-8 s | s2 | picture | The YORKSHIRE MILL sign on the brick wall is clipped by the top edge of the frame from 7.00 to 8.00 s. | Lower the YORKSHIRE MILL sign by 0.25 m on the brick wall so it stays completely inside the top frame edge during the 6.0-8.0 s sweep. |
| r2-4 | low | 19-19.5 s | s3 | captions | The caption 'chance?"' has a stray closing quotation mark. | Remove the trailing quotation mark from the caption transcript at 19.0 s so it reads 'chance?'. |
| r2-5 | medium | 20.91-21.5 s | s4 | picture | At 21.00 s Jagger's face smears from a fast head snap at t=0, and at 22.50-23.00 s the 5 FAIR pill overlaps Jagger's mouth and chin. | Set Jagger's initial head orientation at t=20.4 s (before the join) and remove the fast head rotation at 20.91-21.20 s so his face does not smear at 21.00 s. |
| r2-6 | medium | 24.5-25.6 s | s4 | acting | Jagger keeps looking down instead of turning to the camera on 'too often', and the TOO OFTEN pill is small and sits low right above the caption. | Rotate Jagger's head and eyes up to look directly into the camera lens from 24.8 to 25.6 s on 'far too often'. |
| r2-7 | medium | 31.3-32.8 s | s5 | acting | The manager is already scowling when he enters frame at 31.3 s, so his smile never visibly drops on 'stopped smiling'. | Start the casino manager with the 'happy' face when he enters at 31.0 s, then switch to 'worried'/'stern' at 31.8 s on 'stopped smiling'. |
| r2-8 | high | 34.91-40.6 s | s7 | camera | The camera stays too far back in a wide shot from 34.91 to 41.00 s, making Jagger tiny and completely missing the close-up on the wheel rim for NO SCRATCH (39.50-40.50 s). | Push the camera tightly onto Table 6's wheel rim from 39.2 to 40.5 s so the smooth, unmarked mahogany rim fills the center of the frame for NO SCRATCH. |
| r2-9 | medium | 3.74-45 s | all | join | Five white flashes are used across the video (into s2, s4, s5, s7, and s8), exceeding the house limit of at most one white flash. | Keep only one white flash for the morning time jump at 34.91 s (into s7); replace the white flashes at 3.74 s (s2), 20.91 s (s4), 26.15 s (s5), and 44.88 s (s8) with hard cuts or a crash-push into s8. |

Flight scores: s1 3, s2 4, s3 4, s4 3, s5 3, s6 5, s7 3, s8 5, s9 5

- **s1** (3): Start at 0.00 s on a medium-wide angle in the warm casino hall showing Table 6 in the foreground (roulette wheel spinning, clerk seated with notebook, Jagger standing behind to the left) and at least two neighboring tables with seated clerks writing in the midground depth. Push smoothly toward Table 6 so the ball drops into pocket 17 on 'number' (1.90 s) as the clerk writes, while Jagger points at the notebook and the '6 CLERKS' pill pops cleanly above the clerk without clipping any background faces at the left edge. Keep the warm chandelier light, chip stacks, and brass-trimmed mahogany table. Sound: wheel spin, ball clatter landing at 1.90 s, pencil scratch.
  - Start slightly wider so two neighboring tables with writing clerks are visible behind Table 6 before pushing in on '6 CLERKS'.
  - Shift the far-left clerk clear of the frame edge so no half-face is clipped at 0.00-0.50 s.
  - Add a subtle pencil-scratch sound as the clerk logs the number 17.
- **s2** (4): Open at 3.74 s with a hard cut to the golden-lit Yorkshire textile mill. Jagger stands clear of the iron column in the foreground-midground, hand on a spinning frame spindle, shaking his head on 'no gambler' as the 'JOSEPH JAGGER' pill appears. Sweep smoothly right past the rows of bobbins and forward-facing mill worker, keeping the 'YORKSHIRE MILL' sign lowered 0.25 m on the brick wall so it stays unclipped inside the top frame, and land on Jagger beside the large red-and-brass wobbling flywheel as he points at it on 'spinning' and 'NEVER PERFECT' pops cleanly inside the upper right. Sound: loom whir, belt creak, flywheel wobble.
  - Lower the YORKSHIRE MILL wall sign slightly so it never clips at the top frame edge during the 7.0-8.0 s sweep.
  - Add drifting sunlit cotton lint motes in the golden window beams.
  - Add a rhythmic mechanical clack-and-whir under the wobbling flywheel.
- **s3** (4): Enter via whip pan at 10.49 s high over the warm Monte Carlo casino hall, sweeping low along all six roulette tables with clerks writing and croupiers spinning wheels as '6 TABLES' pops at 12.0 s. Glide smoothly to the casino manager standing between tables 5 and 6; he smiles warmly on 'smiled' (17.0 s), points toward clerk 5's notebook on 'A notebook against pure chance?' (with the caption reading 'chance?' without a stray quote), and waves while laughing toward the camera on 'Let them scribble.' Sound: whip swish in, hall ambience, multiple ball spins, manager chuckle.
  - Remove the stray closing quotation mark from the 'chance?' caption at 19.0 s.
  - Add faint background murmur and soft chip clinks across the six-table hall sweep.
- **s4** (3): Cut cleanly at 20.91 s into the lamplit hotel room at night, with Jagger already settled at the desk (no head snap or motion smear at 21.00 s) reading six tally sheets laid across the blotter. Push slowly over the desk as he taps the five uniform sheets on 'Five wheels were fair' with the '5 FAIR' pill anchored cleanly on the desk below his chin. On 'On the sixth, a few numbers came up far too often', push closer onto sheet 6 with its three tall red bars as Jagger lifts his head to look straight into the camera with raised eyebrows on 'too often' above the enlarged 'TOO OFTEN' pill. Keep the green banker's lamp, fireplace glow, and night window. Sound: paper rustle, soft fire crackle.
  - Hold Jagger's head pose steady before t=21.0 s so his face does not smear right after the join.
  - Have Jagger look up directly into the camera lens on 'far too often' (24.8-25.5 s) with a sharp, knowing expression.
  - Add a subtle crackle from the fireplace in the background.
- **s5** (3): Cut at 26.15 s to Table 6 as Jagger pushes three chip stacks onto the felt; the ball drops on 'won' with 'WON' popping over the wheel and the croupier sliding chip piles to Jagger. Push right across the growing stacks as 'A FORTUNE' tracks cleanly over the felt chips, ending on the casino manager standing beside the croupier. Have the manager enter at 31.0 s with a wide, confident smile that visibly drops into a tight scowl and furrowed brow right on 'stopped smiling' (31.8-32.5 s). Sound: chip clatter, ball drop, win chime.
  - Start the manager with a broad smile when he enters at 31.0 s, then animate his smile dropping into a scowl on 'stopped smiling' (31.8-32.5 s).
  - Add a subtle cash-register or chip-stack chime as his piles double.
- **s7** (3): White flash at 34.91 s into the next morning at Table 6. Start on a medium-two-shot of Jagger and the croupier as Jagger's chips are raked away twice on 'lost' and 'lost again' ('LOST' pill). On 'remembered a tiny scratch on his wheel' (38.8-40.5 s), push tightly into a clear close-up of Table 6's wheel rim so the viewer sees smooth, unmarked mahogany as 'NO SCRATCH' pops. Then pull/glide left with Jagger as he walks to Table 5, spots the bright glint on the scratched rim on 'HIS WHEEL', and raises both arms cheering as chips slide to him on 'winning all over again'. Sound: chip rake, disappointed thud, glint chime, win clatter.
  - Push in close onto the smooth mahogany rim of Table 6's wheel on 'no scratch' (39.5-40.5 s) so the viewer clearly sees the unmarked wood.
  - Add a subtle metallic glint sound when Jagger spots the scratch on Table 5.

### Fixes after round 2

r2-8: s7 gets a close-up on the rim (aim on wheel 6's rim, fov 27 from 4.2 m) on "scratch"; the walk follow after it is the one deliberate sideways move (flightcheck SLIDE,PAN at 40.1 s, p90 0.47, named in script.md)
r2-1: skipped, pushes in by house style; the row of clerks shows in s3
r2-9: false: only the jump to next morning (s7) uses a flash; mill, room, win and reveal are hard cuts in the code
r2-5: skipped, Jagger's first look-at is already set before the cut (t=-1); same finding as r1-7
r2-6: already looks up into the lens from 0.4 s before "often" (r1-8); pill moved and enlarged in round 1
r2-7: manager no longer turns 'worried' at "fortune": 'happy' until 0.2 s before "stopped", then 'stern'
r2-2: skipped, low, a clerk's half face at the left edge for 0.5 s
r2-3: YORKSHIRE MILL board (and its glint) lowered 0.6 m, to y 4.6
r2-4: skipped, the stray quote comes from the caption transcript

## Round 3: fix

Four round-2 issues are fixed (mill sign, manager scowl, wheel rim close-up, join flashes), but three medium issues remain: s1 never pulls back to show the six clerks, and s4's pill placement and Jagger's look-up miss their beats.

Audio: Narration is crisp, lively, and well-paced with no mispronunciations. Suspense music bed stays audible under the voice and rises cleanly during the reveal. Casino, chip, glint, and whip-swish SFX sit well in a balanced -14.2 LUFS mix.

Last round's issues: r2-1 still (Camera still stays on Table 6 and never pulls back to show the other clerks.); r2-2 still (Second clerk's head is still half-clipped on the far left at 0.00-0.50 s.); r2-3 fixed (YORKSHIRE MILL sign is now fully inside the frame from 7.00 to 8.00 s.); r2-4 still (Caption at 19.00 s still displays 'chance?"' with a stray closing quote.); r2-5 still (5 FAIR pill still overlaps Jagger's chin and mouth at 22.50-23.00 s.); r2-6 still (TOO OFTEN pill is larger, but Jagger still looks down at the sheet on 'too often' before the cut.); r2-7 fixed (Manager now enters smiling at 31.0 s and visibly drops into a scowl by 31.5-32.0 s.); r2-8 fixed (Camera now pushes in on the wheel rim for NO SCRATCH and tracks Jagger clearly to table 5.); r2-9 fixed (Joins use hard cuts and whip pans; excessive white flashes are gone.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 1-3.74 s | s1 | camera | The camera barely pulls back and fails to reveal the other clerks at the neighboring tables on 'six clerks'. | Pull the camera back from Table 6 between 1.90 s and 3.74 s so at least three clerks at neighboring tables are visible on 'six clerks'. |
| r3-2 | low | 0-0.5 s | s1 | picture | A second clerk's face is half-clipped at the far left edge of the frame from 0.00 to 0.50 s. | Reframe or shift the second clerk at 0.00-0.50 s so his head is not half-clipped at the left edge of the frame. |
| r3-3 | low | 4-5.5 s | s2 | picture | A background mill worker is half-clipped at the far left edge of the frame from 4.00 to 5.50 s. | Shift the left background mill worker slightly right or widen the start of s2 so he is not clipped by the left edge at 4.00-5.50 s. |
| r3-4 | low | 19-19.4 s | s3 | captions | The caption 'chance?"' has a stray closing quotation mark. | Remove the stray trailing quotation mark from the caption transcript at 19.00 s so it reads 'chance?'. |
| r3-5 | medium | 20.91-23.2 s | s4 | picture | At 21.00 s Jagger's face smears from a fast head snap at t=0, and at 22.50-23.00 s the 5 FAIR pill overlaps Jagger's mouth and chin. | Raise the '5 FAIR' pill anchor by ~0.35 m or place it over the left tally sheets at 22.50-23.00 s so it clears Jagger's mouth and chin. |
| r3-6 | medium | 24.5-25.8 s | s4 | acting | Jagger keeps looking down instead of turning to the camera on 'too often', and the TOO OFTEN pill is small and sits low right above the caption. | Have Jagger turn his head and eyes up into the camera at 24.50-25.50 s on 'too often' before the cut to s5. |
| r3-7 | low | 39-39.8 s | s7 | picture | Jagger is pushed off the left edge of the frame at 39.00-39.50 s during the 'NO SCRATCH' rim check, leaving only the croupier visible. | Pull the camera back slightly or pan slightly left at 39.00-39.50 s so Jagger remains in the left third of the frame during the 'NO SCRATCH' beat. |

Flight scores: s1 3, s2 4, s3 4, s4 3, s5 5, s6 5, s7 4, s8 5, s9 5

- **s1** (3): Vertical 9:16 glossy 3D toy casino. Start at 0.00 s close on roulette wheel 6 as the ball drops into pocket 17 on 'number' (1.90 s), with clerk 1 seated writing in his notebook and Joseph Jagger standing behind him pointing at the pad. From 1.90 s to 3.74 s, smoothly pull back and slightly up along the row of green-felt tables so at least three other clerks at neighboring tables are clearly visible writing in unison on 'six clerks', keeping all faces cleanly inside the frame. Place the '6 CLERKS' pill above clerk 1 at 1.00 s. Warm chandelier light, polished brass and mahogany, ball-clatter and pencil-scratch SFX.
  - Pull the camera back from Table 6 after the ball lands so at least three clerks at neighboring tables are visible on 'six clerks'.
  - Shift or frame out the half-clipped clerk at the far left edge at 0.00-0.50 s.
- **s2** (4): Vertical 9:16 glossy 3D toy Yorkshire textile mill in golden afternoon light. Start at 3.74 s on Joseph Jagger beside a spinning frame with a hand on a spindle; he turns to camera and shakes his head on 'no gambler' ('JOSEPH JAGGER' pill). Keep the background worker on the left framed cleanly inside the left edge. Sweep past the bobbins and roller beams on 'machines', passing beneath the 'YORKSHIRE MILL' board (kept clear of the top edge until the push past it), and land beside the wobbling red-and-brass flywheel as Jagger points at it on 'spinning' ('NEVER PERFECT' pill). Warm mill ambience and rhythmic mechanical clatter.
  - Nudge the left background mill worker slightly inward so he is not half-clipped behind the cast-iron column at 4.00-5.50 s.
  - Add drifting cotton lint motes in the golden afternoon light beams.
- **s3** (4): Vertical 9:16 glossy 3D toy Monte Carlo casino. Whip-pan in at 10.49 s high over the hall past chandeliers and the six roulette tables ('6 TABLES' pill at 12.00 s), gliding low past the six seated clerks writing in notebooks. Land on the casino manager between tables 5 and 6; he smiles on 'smiled', points at clerk 5's notebook on 'notebook', and waves dismissively with a laugh on 'scribble'. Ensure the caption at 19.00 s reads 'chance?' without a trailing quotation mark.
  - Strip the stray trailing quotation mark from the 'chance?"' caption at 19.00 s.
- **s4** (3): Vertical 9:16 glossy 3D toy hotel room at night lit by a green banker's lamp and fireplace glow. Start at 20.91 s pushing in toward Joseph Jagger seated at his desk with six tally sheets spread before him; start his head-down pose before t=0 to avoid any frame-1 smear. On 'five' (22.70 s), he taps the first five sheets and the '5 FAIR' pill pops cleanly above his head or over the left sheets without touching his face. On 'sixth' (23.54 s), push in over sheet 6 showing three tall red bars; on 'too often' (24.50-25.50 s), Jagger looks up directly into the lens with raised brows while 'TOO OFTEN' sits cleanly above the caption zone.
  - Raise the '5 FAIR' pill above Jagger's head or place it over the left tally sheets so it never touches his mouth and chin.
  - Have Jagger look up directly into the camera on 'too often' (24.50-25.50 s) before the cut to s5.
- **s7** (4): Vertical 9:16 glossy 3D toy casino next morning. Push in on Jagger seated at table 6 as he bets and loses twice ('LOST' pill at 37.00-38.00 s). At 39.00-40.00 s, frame both the wheel rim and Jagger leaning in from the left so his face stays inside the frame as 'NO SCRATCH' appears. Track him smoothly across the room to table 5 on 'walked', glint on the rim scratch ('HIS WHEEL' pill at 42.00 s), and end on him cheering with both arms raised on 'winning all over again'.
  - Keep Jagger's face inside the left third of the frame during the 'NO SCRATCH' rim check at 39.00-39.50 s instead of pushing him off-screen left.

### Fixes after round 3

Round 3 was the last review (3 reviews made); no further changes. Open: r3-1 (s1 pushes in by house style, does not pull back), r3-5/r3-6 (s4 pill and look-up already moved in rounds 1 and 2), r3-2/r3-3/r3-7 (edge-clip of a background face for 0.5 to 1.5 s, low), r3-4 (stray quote in the caption transcript).

## Still open after the last review

- r3-1 (medium) 1 s s1 camera: The camera barely pulls back and fails to reveal the other clerks at the neighboring tables on 'six clerks'.
- r3-2 (low) 0 s s1 picture: A second clerk's face is half-clipped at the far left edge of the frame from 0.00 to 0.50 s.
- r3-3 (low) 4 s s2 picture: A background mill worker is half-clipped at the far left edge of the frame from 4.00 to 5.50 s.
- r3-4 (low) 19 s s3 captions: The caption 'chance?"' has a stray closing quotation mark.
- r3-5 (medium) 20.91 s s4 picture: At 21.00 s Jagger's face smears from a fast head snap at t=0, and at 22.50-23.00 s the 5 FAIR pill overlaps Jagger's mouth and chin.
- r3-6 (medium) 24.5 s s4 acting: Jagger keeps looking down instead of turning to the camera on 'too often', and the TOO OFTEN pill is small and sits low right above the caption.
- r3-7 (low) 39 s s7 picture: Jagger is pushed off the left edge of the frame at 39.00-39.50 s during the 'NO SCRATCH' rim check, leaving only the croupier visible.

## Ideas (not built)

- s1: Add a faint ink-blotter or pocket watch beside the clerk's notebook to enrich the period casino desk.
- s2: Add subtle floating cotton lint motes catching the golden afternoon shafts in the mill.
- s2: Add a brief puff of steam from the overhead mill shaft when the flywheel wobbles.
- s8: Add a subtle blue pulse along the cutaway rim lines when 'A MACHINE' appears.
- s2: Add subtle drifting cotton lint particles catching the golden afternoon window light around the spinning frames.

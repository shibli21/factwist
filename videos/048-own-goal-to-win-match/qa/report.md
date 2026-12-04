# QA report: 048-own-goal-to-win-match

Reviewer: agy gemini-4-hydrogen-medium. 2 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong story flow and clear marble-run payoff, but held back by overlapping heads on the touchline (s9), colliding pill labels (s2, s4), a 6-second static stretch (s2), a late 2-2 pill (s4), and a lateral slide in s10.

Audio: Lively, clear narration matches the exact script with zero mispronunciations. Suspenseful music bed stays audible under the voice throughout and cuts cleanly at the loop. SFX land well on kicks, cheers, whistle, and marble-run bins, though coach's clipboard throw lacks punch.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | high | 38.45-45.14 s | s9 | picture | On the touchline, the reporter's head and face clip directly into coach James Clarkson's head and ear (merging around 40.0 s), the reporter's microphone is missing, and Clarkson stands stiffly with his left arm extended for 3.5 seconds. | In s9 (38.45-45.14 s), move the reporter 0.6 m to the left so there is clear space between the two stickmen, place a visible handheld microphone between them, and animate Clarkson gesturing with both arms toward the reporter instead of freezing his left arm straight out from 41.0 to 44.5 s. |
| r1-2 | medium | 4-7 s | s2 | labels | The BARBADOS v GRENADA pill at top-center collides with and is partially covered by the JAN 1994 pill in the top-right corner, making the team names unreadable. | In s2, dismiss the JAN 1994 pill at 4.0 s before showing BARBADOS v GRENADA at 4.1 s, or stagger them vertically so neither pill overlaps the other. |
| r1-3 | medium | 3-9 s | s2 | camera | The flight drags for 6 seconds with nothing new in view—just a slow push on a static 1-0 scoreboard and motionless keeper—while the 2-0 scorer at 9.5 s is tiny at the bottom-left edge under the captions. | In s2 (2.88-10.46 s), stage a Barbados striker scoring the first goal around 5.5 s (flipping 0-0 to 1-0) and the second goal in mid-frame around 9.0 s (flipping 1-0 to 2-0), keeping the camera lower toward the goalmouth so the action fills the middle third. |
| r1-4 | medium | 16-16.5 s | s4 | labels | The TERRY SEALEY pill pops up directly overlapping the 87' pill at the top of the frame, clipping the end of his name. | In s4, dismiss the 87' pill at 15.8 s before showing TERRY SEALEY at 16.0 s, or offset TERRY SEALEY 120 px lower above his head so the two pills never collide. |
| r1-5 | medium | 19-20.36 s | s4 | sync | The 2-2 pill pops up late at 20.0 s during the whip-pan motion blur into s5, making it unreadable, and the Barbados keeper stands motionless instead of reacting to the own goal. | Move the 2-2 pill 0.8 s earlier to 19.2 s right as the ball hits the net, and animate the orange keeper throwing his hands to his head in shock at 19.0 s. |
| r1-6 | medium | 47-59 s | s10 | camera | The camera performs a fast diagonal slide/pan from NO DRAWS to BARBADOS OWN GOAL 2-2 at 47.3 s (flagged SLIDE,PAN), and the OUT/THROUGH labels on the red and green bins at 51.0-59.0 s are cut off by the bottom edge of the frame. | In s10, stack the NO DRAWS sign directly above the EXTRA TIME chute so the camera pushes straight down without a lateral slide at 47.3 s, and pull back 10% from 51.0 to 59.0 s so the OUT and THROUGH labels on the red and green bins are fully visible. |
| r1-7 | low | 0.5-2.88 s | s1 | acting | After kicking the ball at 0.5 s, the defender stands completely still for over 2 seconds, and no goalpost, crossbar, or keeper is visible to confirm he kicked it into his own goal. | In s1, widen the framing slightly to show white goalposts and crossbar framing the net edges, have the keeper step aside to the left at 0.3 s, and keep the defender holding his follow-through pose until 1.6 s before settling. |
| r1-8 | low | 49.8-50.6 s | s10 | labels | The 1 GOAL = 2 pill sits directly over the two soccer balls in the blue doubling tray, partially obscuring the visual payoff of one ball becoming two. | Move the 1 GOAL = 2 pill 140 px higher above the GOLDEN GOAL = 2 GOALS box at 49.8-50.6 s so both balls in the blue tray remain completely unobstructed. |

Flight scores: s1 4, s2 3, s3 5, s4 3, s5 5, s6 4, s7 4, s8 5, s9 2, s10 3, back 5

- **s1** (4): A low-angle continuous push from inside the Barbados goal net looking out onto a sunlit toy-world pitch. Foreground: white goalposts, crossbar, and thin net mesh frame the edges. Midground: Barbados defender #5 in blue-and-gold kit stands at the edge of the box facing the camera with a soccer ball at his right foot; two steps to his left, his orange-shirted keeper steps aside with arms out at 0.3 s. On 'kicked the ball' (0.4 s), the defender swings his right leg and blasts the ball straight through the mesh toward the camera, holding his follow-through until 1.6 s before settling. Background: tiered stands with colourful stickmen, palm trees, and the CARIBBEAN CUP scoreboard reading BARBADOS 2, GRENADA 1, 87'. Sound: crisp leather kick thud and net ripple at 0.5 s over the pulsing suspense bed.
  - Show white goalposts and crossbar framing the foreground edges so the net reads unmistakably as a goalmouth.
  - Animate the Barbados keeper stepping aside to the left at 0.3 s with arms out in disbelief.
  - Keep the defender holding his follow-through pose until 1.6 s instead of snapping to a static stance.
- **s2** (3): A continuous crane-down and push toward the Barbados end and giant toy flip scoreboard in bright tropical daylight. Start high showing the scoreboard at 0-0 with the JAN 1994 pill at top-right (2.9-4.0 s), then dismiss it and pop BARBADOS v GRENADA at top-center (4.1-6.5 s). Midground on the pitch: a Barbados striker in blue-and-gold dribbles into the box and scores past the purple Grenada keeper at 5.5 s, flipping the board to 1-0. Pop MUST WIN BY 2 at 7.2 s as the striker runs onto a second pass and slots it in at 9.0 s ('They led 2 to 0'), flipping the board to 2-0 with the 2-0 pill below it. Background: colourful crowd stands, palm trees, and waving striped flags. Sound: two distinct kick-and-cheer bursts at 5.5 s and 9.0 s with mechanical scoreboard flip clacks.
  - Stage a Barbados striker scoring the 1-0 goal at 5.5 s and the 2-0 goal at 9.0 s in mid-frame so the 6-second stretch stays active.
  - Sequence JAN 1994 and BARBADOS v GRENADA pills cleanly so they never overlap.
  - Add waving team-colour flags in the stands behind the scoreboard.
- **s4** (3): A continuous push behind Barbados defender Terry Sealey (#5) facing away from his own goalmouth in late-afternoon sun. Pop the 87' pill at 14.8 s and dismiss it at 15.8 s before popping TERRY SEALEY above his head at 16.0 s ('Terry Sealey had the ball'). The orange keeper in the goalmouth rolls the ball to Terry's feet at 15.5 s. On 'turned around' (17.4 s), Terry pivots toward his own net, and on 'smashed it' (18.2 s) blasts the ball past his stunned keeper into the top corner. At 19.0 s the keeper throws his hands to his head in shock and the 2-2 pill pops cleanly at 19.2 s before the whip pan left at 20.0 s. Sound: kick thud, net snap, and crowd gasp at 18.5 s.
  - Move the 2-2 pill earlier to 19.2 s right when the ball hits the net, before the whip pan starts.
  - Separate the 87' and TERRY SEALEY pills so they never overlap at 16.0 s.
  - Animate the orange Barbados keeper throwing his hands to his head in shock at 19.0 s.
- **s6** (4): A continuous slow descent from straight overhead over the centre circle to a low 3/4 pitch view. Start looking straight down at the green (Grenada) and blue (Barbados) players around the centre circle. On 'either net' (25.2 s), glowing green arrows split out toward both goals (offset slightly from the center caption band) with the EITHER NET pill centered above the caption zone, and Grenada players sprint toward both ends. Pop GRENADA THROUGH at 28.0 s. On 'split up and guarded both goals' (28.5-30.5 s), tilt smoothly to a 3/4 view as blue Barbados players divide into two defensive knots with blue guard arrows and the GUARD BOTH pill. Sound: crisp tactical pop SFX on each arrow and pill.
  - Route the central green attack arrows slightly left/right of center or fade their glow behind the caption band at 69% height.
  - Add active running stride cycles to the overhead stickmen so they sprint rather than glide along the pitch.
- **s7** (4): A continuous low push from behind the Grenada goal net looking out onto the box. Midground: Barbados defender #3 blocks and clears a shot from a green Grenada striker at 31.3 s while a second pair duels near the edge of the box; the Grenada striker throws his hands up in frustration as NO GOAL pops at 31.6 s. On '2 to 2 at full time' (32.5 s), FULL TIME 2-2 pops at top-left as the referee blows full time. At 33.4 s a single 0.3 s white flash blooms into extra time. Sound: ball clearance thud at 31.3 s, sharp referee whistle at 32.5 s, and white-flash whoosh at 33.4 s.
  - Show a second attacker and defender scrambling near the far corner of the box to sell 'either end' pressure.
  - Add a quick goal-line clearance kick SFX before the referee whistle at 32.5 s.
- **s9** (2): A continuous push onto the dusk-lit touchline toward Grenada coach James Clarkson (green tracksuit, moustache) and a reporter (cream shirt, glasses) standing 0.7 m apart facing each other at a 3/4 angle to camera. Pop JAMES CLARKSON and GRENADA COACH pills at 39.3 s. On 'was furious' (40.3 s), Clarkson slams his clipboard down to the turf (visible clatter) while the reporter holds a visible handheld microphone up between them without overlapping Clarkson's face. From 41.2 to 45.0 s, Clarkson leans toward the mic, gesturing emphatically with both arms and scowling as he delivers his quote. Background: warm dusk-lit stadium stands. Sound: sharp clipboard thud/clatter at 40.5 s over low crowd murmur.
  - Separate the reporter and coach James Clarkson by 0.6 m so their heads and faces never clip or overlap.
  - Place a visible handheld reporter microphone between them and add a clipboard clatter SFX at 40.5 s.
  - Animate Clarkson gesturing with both arms and turning toward the reporter during his quote instead of freezing one arm out.
- **s10** (3): A continuous vertical push and pull-back on a giant glowing marble-run rule board inside the dark floodlit stadium. Top center: NO DRAWS sign with an equals sign that gets stamped with a red circle-slash at 46.5 s (X NO DRAWS pill). Push straight down in depth—no lateral slide—onto the BARBADOS OWN GOAL 2-2 box and EXTRA TIME chute at 47.5-49.0 s. A ball drops into GOLDEN GOAL = 2 GOALS and splits into two balls on the blue tray at 50.0 s, with the 1 GOAL = 2 pill positioned cleanly above the box. Pull back 10% from 51.0 to 59.0 s so all three chutes (NO MORE GOALS 2-1 -> red OUT bin; BARBADOS OWN GOAL 2-2 -> +2 -> 4-2 -> green THROUGH bin; GRENADA OWN GOAL 3-2 -> red OUT bin) and their bottom bin labels stay 100% inside the frame as levers flip on each beat. Sound: mechanical lever clacks, doubling-gate chime, and distinct red-buzzer / green-chime bin hits.
  - Stack NO DRAWS directly above the EXTRA TIME chute so the camera pushes straight down in depth without a lateral slide at 47.3 s.
  - Pull back 10% from 51.0 to 59.0 s so the OUT and THROUGH labels on the red and green bins are fully visible inside the frame.
  - Move the 1 GOAL = 2 pill higher above the GOLDEN GOAL box at 50.0 s so both balls in the blue tray stay unobstructed.

### Fixes after round 1

# Fixes after round 1

- r1-1: s9: the reporter moved 0.6 m away from the coach (2.15, 22.15) and turned to face him; the microphone is 1.7x bigger and held out between them; the camera re-aimed between the two (both faces in frame); the coach's frozen left arm replaced by two open-armed gestures (handsUp low) and a short right-hand point at the pitch; a clatter added under the clipboard slap.
- r1-2: s2: JAN 1994 now ends 0.12 s before BARBADOS v GRENADA appears, in the same spot (no overlap).
- r1-3: s2 restaged: Thorne scores 1-0 at 5.5 s (the board flips 0 to 1), a second forward (#7) runs onto a ball and scores 2-0 at 9.0 s in mid-frame (flip 1 to 2 on "two"); the keeper dives both times; the camera starts lower and nearer the goalmouth; roars, kicks and net sounds added for both goals.
- r1-4: s4: 87' ends 0.12 s before TERRY SEALEY appears; the pills are in different places.
- r1-5: s4: 2-2 now pops as the ball hits the net (K4 + 0.45 = 18.65 s); the keeper nods twice, hands on hips, after the goal (he was in on it, so shock would be wrong).
- r1-6: s10: NO DRAWS moved in and the opening framing widened (fov 50) so the first two keys share one x; the descent to the funnel now moves 0.45 m sideways instead of 1.1 m (flightcheck still flags the vertical crane down with the ball at 47.3 s: intended); pulled back about 10% from 51 s and aimed lower, and the bin plates moved in front of the bins, so OUT and THROUGH read in full.
- r1-7: s1: the follow-through is held to 1.6 s (kick `after` 1.2). The goal frame and keeper are not added: the camera sits inside the goal, so posts and bar are outside a 24-degree lens; the net is behind the camera by design (the ball flies past it).
- r1-8: s10: the 1 GOAL = 2 pill moved up and right of the gate, clear of the two balls in the tray.
- flight s1 (4): follow-through held; the rest as r1-7.
- flight s2 (3): rebuilt as r1-2 and r1-3.
- flight s4 (3): r1-4 and r1-5.
- flight s6 (4): the green attack arrows moved off the centre line (z = +-3.2) out of the caption band; players already run (jog cycle).
- flight s7 (4): a second pair (Grenada #11 jogging in on the far side, Barbados #2 marking) added in the box.
- flight s9 (2): rebuilt as r1-1.
- flight s10 (3): r1-6 and r1-8.

## Round 2: pass

All seven high and medium round-1 issues are fixed. Framing, labels, sync, narration, and the marble-run reveal are clear and readable throughout, leaving only one minor low-severity acting/staging note in the opening hook.

Audio: Narration is crisp, lively, and matches the script word-for-word. The suspense music bed sits cleanly under the voice throughout without dropouts, and kicks, crowd roars, whip swishes, clipboard clatter, and marble-run chimes are well-timed and balanced.

Last round's issues: r1-1 fixed (Reporter and Clarkson are well separated, the microphone is clearly visible between them, and Clarkson throws his clipboard and gestures expressively.); r1-2 fixed (JAN 1994 now disappears before BARBADOS v GRENADA appears; no overlap.); r1-3 fixed (Both 1-0 and 2-0 goals with diving keeper and scoreboard flips fill the flight cleanly.); r1-4 fixed (87' ends before TERRY SEALEY appears; no overlap.); r1-5 fixed (2-2 pill now pops at 18.5 s before the whip-pan, and the keeper nods with hands on hips.); r1-6 fixed (Framing is widened so all OUT and THROUGH bin labels are fully visible inside the frame and the crane-down is smooth.); r1-7 still (Defender still stands motionless after ~1.0 s through 2.88 s and no goalpost, crossbar, or keeper is visible in s1.); r1-8 fixed (1 GOAL = 2 pill is moved up and right, completely clear of the two balls in the tray.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | low | 0.5-2.88 s | s1 | acting | After kicking the ball at 0.5 s, the defender stands completely still for over 2 seconds, and no goalpost, crossbar, or keeper is visible to confirm he kicked it into his own goal. | In s1, keep Terry Sealey in a subtle breathing/weight-shift idle from 1.2 s to 2.88 s instead of freezing motionless, and add faint foreground goalpost/net-mesh framing at the edges to confirm the own goal visually. |

Flight scores: s1 4, s2 5, s3 5, s4 5, s5 4, s6 4, s7 4, s8 5, s9 5, s10 5, back 5

- **s1** (4): Low angle from inside the Barbados goal looking out through faint foreground net mesh at defender Terry Sealey (#5, blue-and-gold kit) at the edge of the box, with the stadium crowd and CARIBBEAN CUP BARBADOS 2 GRENADA 1 scoreboard behind him. Camera holds briefly as he winds up, then pushes smoothly forward on 'kicked the ball' as he blasts it toward the lens at 0.4 s, holding a follow-through until 1.2 s before settling into a subtle weight-shift idle until 2.88 s. Kick thud on 0.4 s, crowd murmur and suspense bed underneath.
  - Add subtle goalpost edges or faint net mesh lines at the frame borders to visually confirm the ball enters his own goal.
  - Add a slight breathing/weight-shift idle motion after the kick follow-through ends at 1.2 s.
- **s5** (4): Medium shot on the Grenada dugout touchline after a fast whip-pan from the goalmouth, settling at 20.6 s on two coaches and three subs in green-and-yellow kits seated and standing by the red bench. The lead coach steps forward laughing and pointing toward the pitch on 'laughed' and 'scored for us', while the subs beside him lean in chuckling. Crowd bed and bench laughter SFX under the voice.
  - Frame the dugout slightly wider at 20.5 s so the leftmost sub is not clipped by the left edge during the whip settle.
- **s6** (4): High overhead shot over the full pitch slowly descending into a high 3/4 view from 22.75 s to 30.82 s. Green-ringed Grenada players and blue-ringed Barbados players jog around the center circle until 25.5 s, when two glowing green arrows shoot toward both goals under the 'EITHER NET' pill; at 28.0 s 'GRENADA THROUGH' pops, followed at 29.0 s by blue arrows and 'GUARD BOTH' as Barbados splits to cover both boxes.
  - Add subtle running dust puffs or brighter jersey contrast on the top-down players so the split is even easier to read at a glance.
- **s7** (4): Low angle behind Barbados #3 at the goalmouth looking toward a Grenada attacker and a second marking pair in the box. At 31.0 s #3 clears the ball away as 'NO GOAL' pops at 31.5 s; the Grenada player throws his arms up in frustration on 'full time' under the 'FULL TIME 2-2' pill and referee whistle at 32.5 s, leading into a 0.3 s white flash at 33.5 s.
  - Keep the cleared ball in frame slightly longer at 31.5 s so the defensive block reads even faster.

## Still open after the last review

- r2-1 (low) 0.5 s s1 acting: After kicking the ball at 0.5 s, the defender stands completely still for over 2 seconds, and no goalpost, crossbar, or keeper is visible to confirm he kicked it into his own goal.

## Ideas (not built)

- s6: Pulse miniature glowing goal-net icons at both ends of the pitch when 'either net' is spoken so the two-way threat reads even faster.
- s9: Add a quick touchline camera flash from a background photographer as James Clarkson shouts 'I feel cheated.'
- s6: Pulse the glowing green and blue arrows briefly when they first appear at 25.5 s and 29.0 s to draw the eye immediately to the split-goal chaos.

## Camera pass against the skill ricks-camera (2026-12-04)
- s3 (83'): the last leg now lands on "out" and holds (end speed 0.11, was 0.28, start 0.14).
- s4 (87'): the camera moved from behind Sealey to the pitch just outside goal A's near post, pushing in; he turns to face it and strikes past the lens, then looks at it smug (no back of the head; the ball into the net is not seen in this shot, the hook shows it).
- s5 bench, s9 coach, s2 run-up: longer pushes (s9 eased at the end so the coach's face stays whole).
- s6 overhead: one push down a nearly fixed line (74 to 60 degrees), turn p90 3 deg/s (was 17, max 25).
- s10 reveal: no sideways slide (side p90 0.215, was 0.426, no SLIDE flag): the top of the board whole, one push down onto the gate, then all three lanes in frame with a slow push; the lamps pick the lane.
- flightcheck: no shot flagged; spatialcheck: no findings; loopcheck PASS; flicker 1,655 frames with any flicker (1,707 before).
- Still short of the reference: measure_pace still 0.56 (target about 0.30), median motion 0.025 (target 0.07). Closing that needs bigger re-staging of several shots.

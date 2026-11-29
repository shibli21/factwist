# QA report: 006-closed-street

Reviewer: agy gemini-4-hydrogen-medium. 3 review round(s). Written by `engine/tools/qa.mjs report`.

## Round 1: fix

Strong hook, voice, music, and puzzle mechanics, but fails on the payoff: the shortcut bridge never retracts and cars stay jammed on "spread out again" (high), plus several clipped pills, static camera stretches, and weak Manhattan/traffic framing.

Audio: Fast, lively narration matches the script cleanly (minor "the cab driver" / "across the city" reads noted in context). Suspense music bed stays audible under voice and fades in the final second. Whip swishes, horns, and UI pops land well.

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r1-1 | medium | 7-7.2 s | s1 | labels | At 7.0 s the 42ND ST CLOSED pill drops directly underneath and touches the caption text. | Raise the 42ND ST CLOSED pill anchor in s1 so it stays above mid-frame (or end it at 6.8 s) and never enters the caption zone at 69% down. |
| r1-2 | medium | 7.5-9.12 s | s1 | story | From 7.5 to 9.0 s the crane-up pitches down onto dark empty intersection asphalt with 3 cars instead of showing the Manhattan grid on "right across the middle of Manhattan". | Crane the camera higher (22-28 m) with a shallower pitch from 7.2 to 9.12 s in s1 so 42nd Street and the Manhattan block grid fill the frame instead of empty intersection asphalt. |
| r1-3 | medium | 11-11.5 s | s2 | labels | The TROUBLE? pill at 11.0 s is clipped by the top edge of the frame. | Lower the TROUBLE? pill anchor in s2 so the full pill sits ~15% below the top frame edge at 10.8-11.5 s. |
| r1-4 | medium | 9.5-15.1 s | s2 | camera | The s2 camera holds a nearly static medium close-up for ~6 s, hiding the office dressing and keeping the clogged side streets barely visible at the bottom edge. | In s2, start wider over the desk nameplate at 9.12 s, push to the commissioner at 10.5 s, then pull back and tilt slightly down from 12.0 to 15.0 s so the toy barrier and clogged side streets fill the lower-mid frame. |
| r1-5 | medium | 16-18.2 s | s3 | picture | The pal and his newspaper are half-hidden directly behind the cab driver, and at 18.0 s the GRIDLOCK BY LUNCH? pill is clipped off the top edge of the frame. | Offset the pal 0.7 m to screen-right in s3 so both stickmen and the 42ND ST CLOSED! newspaper are clearly visible side-by-side, and lower the GRIDLOCK BY LUNCH? pill anchor into the upper third of the frame. |
| r1-6 | medium | 18.5-18.6 s | s3 | camera | At 18.5 s the camera has panned off both stickmen onto an empty yellow window and grey wall while "he said." is still finishing. | Delay or reduce the rightward pan at the end of s3 so both stickmen remain framed through 18.60 s instead of panning onto an empty wall. |
| r1-7 | medium | 23.5-25.4 s | s4 | story | At 23.5-25.0 s the lower two-thirds of the frame is mostly empty dark asphalt with only 2-3 distant cars at the top, failing to show briskly flowing traffic, and FLOWING hugs the top-left edge. | Increase traffic density across all three avenue lanes from 23.0 to 25.59 s in s4, pitch shallower so flowing cabs fill mid-frame instead of dark foreground asphalt, and nudge FLOWING inward from the top-left edge. |
| r1-8 | low | 27-28 s | s5 | labels | The GERMANY pill at 27.0-27.5 s is slightly clipped by the top edge of the frame. | Lower the GERMANY pill anchor in s5 by ~10% of frame height so its top rim is never clipped. |
| r1-9 | medium | 43-50.5 s | s6 | camera | The s6 camera stays nearly still in the same high wide angle for ~7.5 s from 43.0 to 50.5 s. | Add gentle camera motion in s6 between 43.0 and 50.5 s: push toward the jammed right junction and dial at 44.5-46.5 s, drift left toward the stuck yellow cab at 47.5 s, and track Braess setting the barrier at 49.0 s. |
| r1-10 | medium | 46.5-46.8 s | s6 | labels | The SLOWER pill drifts upward and clips off the top edge of the frame at 46.5 s. | Anchor the SLOWER pill lower (near the TRIP TIME dial at ~20% from the top) from 45.5 to 46.8 s so it never clips at the top edge. |
| r1-11 | high | 49-51.09 s | s6 | story | On "Take the shortcut away, and the cars spread out again", the shortcut bridge never leaves the river and the top-right narrow road remains jammed bumper-to-bumper at 50.5 s when SPREAD OUT appears. | Animate the yellow-kerbed shortcut bridge sliding back into its housing at 49.0-49.8 s in s6 and update the car simulation from 49.5 to 51.09 s so the narrow-road queue clears and cars visibly spread across both routes on SPREAD OUT. |
| r1-12 | low | 52-53.2 s | s7 | labels | The CHEONGGYECHEON sign is clipped by the left frame edge at 52.0-52.5 s and the SEOUL pill clips at the top-left corner at 53.0 s. | Shift the CHEONGGYECHEON sign 1.5 m right into the frame in s7 and anchor the SEOUL pill lower/inward from the top-left corner through 53.2 s. |

Flight scores: s1 3, s2 3, s3 2, s4 3, s5 4, s6 3, s7 4, s8 5

- **s1** (3): Start low at eye level in closed 42nd Street under the green EARTH DAY 1990 banner, with two stickmen walking toward camera past orange cones and a ROAD CLOSED sawhorse barrier while yellow cabs cross the avenue behind. Push forward past the walkers on "New York closed one of its busiest streets" and pop the BETTER pill above the barrier at 3.5 s. Fly over the ROAD CLOSED barrier at 5.5–6.5 s, popping 42ND ST CLOSED in the upper-mid frame well clear of the caption zone, then crane high up (22–28 m) with a shallow downward pitch from 7.2 to 9.12 s to reveal 42nd Street cutting across the glowing Manhattan block grid and flowing avenues. Golden hour lighting, light traffic hum and subtle UI pops.
  - Lift the final crane-up higher and shallower so 42nd Street cutting across the Manhattan grid is clearly visible.
  - Add more yellow cabs and pedestrians along the sidewalks to enrich the opening city energy.
  - Keep the 42ND ST CLOSED pill anchored above mid-frame so it never enters the caption zone.
- **s2** (3): Start low across the commissioner's desk past his nameplate at 9.12 s, pushing toward his worried, sweating face behind the midtown table model. Pop TROUBLE? 15% below the top edge at 10.8 s as he shakes his head. Pull back slightly and tilt down from 12.0 to 15.0 s as he sets the toy ROAD CLOSED barrier onto the main street on "Close a main road", keeping the table model's clogged side streets clearly visible in the lower-mid frame above the captions. He points at the side streets, pops GRIDLOCK? above the caption line, and facepalms on "beside it". Warm sunlight through the office window, soft clack on barrier placement.
  - Animate the desk nameplate and APRIL 1990 calendar into the opening push before framing the commissioner.
  - Add tiny brake lights and subtle horn chirps as the toy cars clog the side streets.
  - Keep the TROUBLE? pill anchored 15% below the top edge so it never clips.
- **s3** (2): Whip-pan in at 15.10 s onto a wider two-shot of the cab driver (left) and his fedora-wearing pal (0.7 m to screen-right) standing on the 42nd Street sidewalk beside a street clock, with the pal holding up the 42ND ST CLOSED! newspaper. Push slowly toward them as the cab driver laughs on "laughed" and points at the paper on "idea", then turns toward camera with a smug grin and points up at the street clock on "Gridlock by lunch". Anchor the GRIDLOCK BY LUNCH? pill cleanly in the upper third of the frame at 17.5 s and hold both characters framed until the hard cut at 18.60 s. Golden hour light, city ambience.
  - Stage the pal beside the cab driver rather than behind him so both faces and the 42ND ST CLOSED! newspaper read clearly.
  - Frame the street clock in the upper-right and keep both characters in view until the 18.60 s cut.
- **s4** (3): Hard cut at 18.60 s onto the yellow cab crawling left-to-right alongside a fire hydrant, camera tracking beside the driver's window as he looks out smugly on "ready to be right". At 21.6 s ("He wasn't"), hold close at 45 degrees on his wide-eyed shocked face with a sweat drop as the cab stops at the corner. From 22.4 to 25.59 s, rise smoothly above the cab roof and angle shallowly down the avenue under the W 42 ST sign so all three lanes of briskly moving cabs and cars fill the middle of the frame. Pop the FLOWING pill cleanly inside the upper-left safe area at 23.5 s, ending with a whip pan at 25.59 s. Morning sun, cab engine purr and steady traffic rush.
  - Populate all three avenue lanes with denser moving cabs and cars from 23.0 to 25.59 s to visually prove smooth traffic flow.
  - Frame the avenue higher in the shot so flowing traffic fills mid-frame instead of empty foreground asphalt.
- **s5** (4): Whip-pan in at 25.59 s to Braess at his blackboard (S, A, B, E network, t=45, dashed red shortcut, Paradoxon). He turns from the board to face the camera on "German", nods on "Braess", and points at the dashed shortcut on "predicted" with a confident grin on "1968". Keep GERMANY, DIETRICH BRAESS, and 1968 pills anchored at least 12% below the top edge, and pull back gently from 29.0 to 30.95 s to reveal the 1968 calendar beside the board. Warm low sun, quiet study room tone.
  - Lower the GERMANY pill by 10% of frame height so its top rim is never clipped.
  - Tilt slightly wider at 29.5–30.95 s to include the desk edge with the 1968 calendar or typed paper.
- **s6** (3): Hard cut at 30.95 s to Braess on the wooden toy puzzle board (ground his feet cleanly on the board), pulling up to frame both routes between HOME and CITY across the blue river. Glow the two routes at 32.5 s, popping NARROW (red kerbs), WIDE (visibly wider green kerbs), and HALF/HALF pills as cars split evenly. At 37.6 s Braess pulls the lever and the yellow-kerbed SHORTCUT bridge slides out across the river; cars divert onto it (QUICKER at 41.5 s). From 43.0 to 46.5 s push gently closer toward the jammed red roads with brake lights and toy horns (JAM at 44.5 s) and the TRIP TIME dial swinging into the red, keeping SLOWER anchored below the dial at 20% from top. Drift left at 47.2 s to the yellow cab stuck at B (STILL STUCK), then to Braess setting the ROAD CLOSED barrier at A at 49.0 s as the shortcut bridge slides back into its housing and cars immediately clear the queue and spread evenly across both routes (SPREAD OUT at 50.2 s) while the dial returns to green. Dim blue room with warm board key light.
  - Slide the yellow-kerbed shortcut bridge back into its housing at 49.0 s and spread the cars evenly onto both wide and narrow routes by 50.5 s.
  - Keep the camera moving gently between 43.0 and 50.5 s toward the jam, dial, stuck cab, and barrier placement.
  - Make the wide green-kerbed roads visibly wider (two lanes) than the single-lane red-kerbed narrow roads.
- **s7** (4): Whip-pan in at 51.09 s high beside the elevated Cheonggye expressway as a yellow crawler crane lifts the middle deck section out in a puff of dust, keeping the SEOUL pill anchored cleanly inside the upper-left safe area. Descend smoothly from 52.5 to 55.5 s down to the stone-walled stream with stepping stones, reeds, strolling stickmen, the full CHEONGGYECHEON sign visible inside the left edge, and steady flowing traffic on the side road, popping NO CHAOS at 55.0 s before the single white flash at 55.84 s. Bright daylight, crane rumble fading into stream and traffic hum.
  - Shift the CHEONGGYECHEON sign right so its full text stays inside the left edge at 52.0–52.5 s.
  - Keep the SEOUL pill anchored inward from the top-left corner through 53.2 s.

### Fixes after round 1

r1-11: the narrow roads now recover from 47.8 s and drain fast, the last car enters the shortcut 0.9 s before the barrier lands, so the shortcut slides back by about 49.3 s and the cars spread on the wide roads at SPREAD OUT
r1-1: 42ND ST CLOSED pill ends at 6.95 s (before the caption zone)
r1-2: s1 crane up now ends at 14 m with a shallower look (10, 0.5, -1.5) and fov 44 to 46; kept a SLIDE flag (0.47) as the deliberate crane
r1-4: s2 starts wider (2.8, 1.8, 0.6) and the look drops to the model from 12 s
r1-3: TROUBLE? pill anchor lowered to 2.05 m
r1-5: the pal moved beside the driver (23.2, 6.3); the aim point sits between them; GRIDLOCK BY LUNCH? pill moved to just above them (23.7, 2.9, 6.6)
r1-6: s3 last look point equals the mid one, no pan to the wall
r1-7: avenue lanes 9 to 10 m apart (was 14 to 17), FLOWING pill moved to (3, 3.2, -12), the look aims at the avenue (10, 1.8, -8)
r1-9: s6 camera pushes from z 13 to 11 between 43 and 50 s
r1-10: SLOWER pill anchored at the dial centre height
r1-8: GERMANY pill lowered to 1.98 m
r1-12: CHEONGGYECHEON sign moved to x = -3, SEOUL pill moved to (-3, DY + 2.2)

## Round 2: fix

Eight fixes landed, but four remain: s1's crane shows dark asphalt instead of Manhattan's grid, s3 pans off both actors at 18.5 s, s6 holds a 7.5 s static wide shot, and s6's shortcut bridge never retracts.

Audio: Lively, clear narration matching the script; suspense music bed stays audible under the voice without clipping (-14.2 LUFS); whip swishes, street ambience, and toy SFX land on beat, with a silent flash into s8.

Last round's issues: r1-1 fixed (42ND ST CLOSED pill now ends before 7.0 s and sits cleanly above the caption zone at 6.5 s.); r1-2 still (From 7.5 to 9.0 s the frame is still mostly dark empty intersection asphalt with 1-3 cars rather than the Manhattan grid.); r1-3 fixed (TROUBLE? pill at 11.0 s is cleanly inside the frame below the top edge.); r1-4 fixed (Camera now drops onto the table model from 12.5 to 14.5 s, clearly showing the barrier and clogged side streets.); r1-5 fixed (Pal now stands beside the cab driver in clear view, and GRIDLOCK BY LUNCH? sits inside the top edge.); r1-6 still (At 18.500 s3 still shows only the empty yellow window and grey wall with both stickmen out of frame.); r1-7 fixed (Avenue lanes now show 6-8 flowing cars across the middle/upper frame and FLOWING is cleanly inside the top-left.); r1-8 fixed (GERMANY pill at 27.0-27.5 s is cleanly inside the top edge.); r1-9 still (Camera still holds nearly the same high wide framing of the board for 7.5 s from 43.0 to 50.5 s.); r1-10 fixed (SLOWER pill now sits cleanly over the TRIP TIME dial inside the frame.); r1-11 still (Shortcut bridge still remains across the river through 50.5 s and the left narrow road remains jammed bumper-to-bumper when SPREAD OUT appears.); r1-12 fixed (CHEONGGYECHEON sign and SEOUL pill are both cleanly inside the frame at 52-53 s.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r2-1 | medium | 7.5-9.12 s | s1 | story | From 7.5 to 9.0 s the crane-up pitches down onto dark empty intersection asphalt with 3 cars instead of showing the Manhattan grid on "right across the middle of Manhattan". | Raise the s1 crane-up end height from 14 m to 18-20 m and pitch the look shallower toward the horizon over the W 42 ST sign from 7.0 to 9.12 s so the Manhattan street grid and flowing avenues fill the frame instead of dark intersection asphalt. |
| r2-2 | medium | 18.5-18.6 s | s3 | camera | At 18.5 s the camera has panned off both stickmen onto an empty yellow window and grey wall while "he said." is still finishing. | Hold the s3 camera aim point centered between the cab driver and his pal from 17.5 to 18.60 s instead of drifting right onto the empty yellow shopfront window and grey wall. |
| r2-3 | medium | 43-50.5 s | s6 | camera | The s6 camera stays nearly still in the same high wide angle for ~7.5 s from 43.0 to 50.5 s. | Replace the slow 43.0-50.5 s z-creep in s6 with active camera pushes: push toward the TRIP TIME dial at 45.0-46.5 s, down to the stuck yellow cab at junction B at 47.0-48.5 s, and over to junction A as the barrier lands and the bridge retracts at 48.9-50.5 s. |
| r2-4 | high | 49-51.09 s | s6 | story | On "Take the shortcut away, and the cars spread out again", the shortcut bridge never leaves the river and the top-right narrow road remains jammed bumper-to-bumper at 50.5 s when SPREAD OUT appears. | Animate the yellow-kerbed shortcut bridge sliding completely back into its brass housing between 49.0 and 49.6 s when Braess places the barrier, and drain the left red-kerbed narrow road from 48.8 s so cars spread evenly across both wide and narrow routes by 50.5 s when SPREAD OUT appears. |

Flight scores: s1 3, s2 4, s3 3, s4 4, s5 4, s6 2, s7 4, s8 5

- **s1** (3): Continuous flight in closed 42nd Street, Golden Hour light (68 deg). Start low at street level facing two stickmen (yellow and red jackets) walking toward camera past orange-and-white ROAD CLOSED barriers and orange cones, with yellow cabs flowing across the avenue behind them; EARTH DAY 1990 banner overhead. Pop BETTER pill at 3.5 s. At 4.2 s push forward past the walkers and through the barrier (42ND ST CLOSED pill at 6.5 s above caption zone), then from 7.0 to 9.12 s crane smoothly up to y=18 m with a shallow pitch looking north-east over the W 42 ST sign so the long Manhattan street grid, cross avenues, and yellow cabs fill the frame on 'right across the middle of Manhattan'. Keep street ambience and light cab horns.
  - Pitch the crane-up from 7.0 to 9.12 s higher and shallower so the Manhattan street grid and avenues fill the frame instead of dark intersection asphalt.
  - Add a subtle steam puff from a manhole cover near the crosswalk at 6.5 s.
- **s2** (4): Continuous flight in the transportation commissioner's warm sunlit office. Start past the desk nameplate on a medium shot of the commissioner (suit, glasses, moustache, sweat drop) behind the midtown table model; pop TROUBLE? pill at 11.0 s. On 'Close a main road' (12.0 s), drop the camera look down onto the model as he sets a toy ROAD CLOSED barrier across the main street (CLOSED pill at 12.5 s). Hold the model and filing cabinets in depth as toy cars divert and jam the side streets; pop GRIDLOCK? pill at 13.5-14.5 s cleanly above the 69% caption line while he facepalms. End on a fast whip pan right at 15.0 s with a swish SFX.
  - Lower the GRIDLOCK? pill slightly at 14.0 s so it sits cleanly above the caption zone with breathing room.
  - Add a gentle steam puff from the coffee cup on the commissioner's desk.
- **s3** (3): Continuous slow push on the 42nd Street cab rank sidewalk in Golden Hour light. Frame both the cab driver (blue shirt, cap, moustache) on the left and his pal (brown suit, fedora, holding newspaper) on the right in front of the shopfront window and street clock. On 'laughed' (15.5 s) the driver laughs; on 'idea' (16.2 s) he points at the paper; on 'Gridlock by lunch' (17.2 s) he points up toward the street clock as the GRIDLOCK BY LUNCH? pill pops cleanly below the top edge. Keep both stickmen centered in frame all the way to the hard cut at 18.60 s without panning onto the empty wall. Include street ambience and a light chuckle.
  - Hold the camera framed on both the cab driver and his fedora pal through 18.60 s instead of panning off to the empty wall.
  - Lower the GRIDLOCK BY LUNCH? pill slightly from the top edge at 17.5-18.0 s.
- **s4** (4): Continuous flight beside the yellow hero cab crawling left-to-right up 42nd Street in low morning sun. Track alongside the driver's window as he looks out smugly on 'crawled' and 'ready to be right' (18.7-21.3 s). Stop at the corner; on 'He wasn't' (21.7 s), cut to a 45-degree front-side angle as his eyes widen and a sweat drop appears. From 22.4 to 25.5 s, rise smoothly up and over the cab roof onto the W 42 ST intersection, keeping 6-8 yellow cabs and cars briskly flowing along the avenue in the middle third of the frame with the FLOWING pill at top-left. Whip pan right at 25.5 s with a swish SFX.
  - Smooth the camera turn onto the avenue at 22.4 s to reduce the slide/pan flag while keeping the flowing cabs centered.
- **s5** (4): Continuous flight in Braess's warm sunlit study. Start on a medium shot of Braess (dark suit, glasses) in front of the green blackboard showing the network (S, A, B, E, t=45, dashed red shortcut, 'Paradoxon'). He turns to camera on 'German' (27.0 s, GERMANY pill), nods on 'Braess' (28.5 s, DIETRICH BRAESS pill), and points to the dashed shortcut on 'predicted' (29.0 s). From 29.5 to 30.95 s, pull back slightly to reveal the desk with his typed paper ÜBER EIN PARADOXON and the 1968 calendar alongside the 1968 pill. Hard cut at 30.95 s.
  - Pull out slightly wider at 29.5-30.5 s so the desk, ÜBER EIN PARADOXON paper, and 1968 calendar are clearly visible beside Braess.
- **s6** (2): Continuous flight over Braess's glossy toy board (brass-trimmed plinth, river, HOME and CITY tunnels, red-kerbed narrow roads, green-kerbed wide roads, TRIP TIME dial) in dim blue PUZZLE lighting. Start on Braess at the left edge (feet grounded) and pull up to the full board (31-33 s, glowing blue/yellow routes). Push toward the left narrow road on NARROW (34.0 s), pan gently to the right wide road on WIDE (35.0 s), and show cars splitting evenly (HALF/HALF at 36.8 s). Push down to junction A as the yellow-kerbed SHORTCUT bridge slides out across the river (38.0 s) and cars take it (QUICKER at 41.5 s). At 43.0-46.5 s, push in toward the right narrow pile-up and swing smoothly to the TRIP TIME dial turning red (JAM at 44.5 s, SLOWER at 46.0 s). At 47.0-48.5 s, push down to the yellow cab stuck at junction B on the empty wide road (STILL STUCK at 47.8 s). At 48.9-50.5 s, pan to Braess placing a ROAD CLOSED barrier at A, retract the shortcut bridge completely back into its brass housing, and drain both narrow roads rapidly so cars spread evenly across both routes as the dial returns to green (SPREAD OUT at 50.5 s). Whip pan at 51.0 s with swish SFX.
  - Retract the yellow-kerbed shortcut bridge back into its brass housing at 49.0-49.5 s and drain the left narrow road so both routes flow freely on SPREAD OUT.
  - Add a push-in or angle change at 44.5-48.5 s toward the TRIP TIME dial and the stuck yellow cab so the camera does not sit still for 7.5 s.
  - Ground Braess's feet flush on the board surface at 30.97 s and 48.72 s.
- **s7** (4): Continuous flight in bright DAY light beside the elevated Cheonggye expressway. Start high beside the deck as a yellow crawler crane lifts the middle highway section out in a cloud of dust (SEOUL pill at 51.5-52.5 s), while cars flow on the street below. Descend smoothly in front of the piers (keeping 1.5 m clear of concrete columns at 53.0-53.5 s) down to the stone-walled stream with walkers and the CHEONGGYECHEON sign, with steady traffic flowing along the adjacent roads (NO CHAOS pill at 55.0 s). End on the single silent white flash at 55.5-55.84 s.
  - Shift the flight path 1.5 m clear of the highway pier around 53.0-53.5 s to avoid brief foreground occlusion.

### Fixes after round 2

r2-4: the shortcut now retracts from W.take + 0.1 (about 49.0 s) instead of waiting for the last car; spawns thin out after 44 s so the queue drains
r2-1: s1 crane up now ends at 19 m, looking at (20, 0, -1.5)
r2-2: s3 fov widened to 38-40 so both men stay framed to the end (the aim point was already between them)
r2-3: s6 camera pushes on the dial (45 s), drops to the stuck cab at B (47 s), then swings to A (49 s)
Flags left in flightcheck, all deliberate: s1 crane (slide 0.57), s4 cab to avenue (0.57), s6 B-to-A swing (0.43), s2 and s7 gentle PAN

## Round 3: fix

Three of four round-2 fixes landed, including the puzzle shortcut retraction and Manhattan crane-up. Three medium issues remain: s3 still pans off both stickmen at 18.5 s and clips 'GRIDLOCK BY LUNCH?', and s8 hides the driver's face under his cap at 56.0 s.

Audio: Lively Fenrir narration is clear and well-paced with no garbled words. Suspense music bed stays audible under the voice, rises during the puzzle jam, and fades cleanly at the end. Pill pops, whips, horns, and crane SFX land on beat.

Last round's issues: r2-1 fixed (Crane-up now shows the street and long cab queue along 42nd Street.); r2-2 still (At 18.50 s in s3, both stickmen are still out of frame on an empty yellow window and grey wall.); r2-3 fixed (Camera now pushes to the dial, drops to the stuck cab at B, swings to A, and pulls back up.); r2-4 fixed (Shortcut now retracts at 49.5 s and cars spread out on both routes.)

| id | sev | time | flight | kind | problem | fix |
|---|---|---|---|---|---|---|
| r3-1 | medium | 18.5-18.6 s | s3 | camera | At 18.5 s the camera has panned off both stickmen onto an empty yellow window and grey wall while 'he said.' is still finishing. | Keep s3's camera aimed between the cab driver and his pal until the cut to s4 at 18.60 s (stop the rightward slide at 17.8 s or widen the framing so both stickmen remain in frame through 18.60 s). |
| r3-2 | medium | 17.5-18.3 s | s3 | labels | The 'GRIDLOCK BY LUNCH?' pill is clipped off the top-right edge of the frame, leaving only 'NCH?' readable. | Lower the 'GRIDLOCK BY LUNCH?' pill anchor in s3 by ~0.35 m and shift it left toward the center above the two stickmen so the full pill sits inside the upper-middle frame at 17.3–18.3 s. |
| r3-3 | medium | 56-56.6 s | s8 | acting | At the start of s8 (56.0–56.5 s), the cab driver's head is pitched down so his cap brim completely hides his eyes, moustache, and expression. | Raise the cab driver's head pitch in s8 from 55.84 to 56.70 s so his eyes and moustache remain visible beneath the cap brim as he looks at the hot dog and shrugs. |
| r3-4 | low | 44.5-45.2 s | s6 | labels | The 'JAM' pill appears at the very bottom-left corner below the caption zone instead of near the jammed narrow road. | Move the 'JAM' pill anchor in s6 onto the right-hand jammed narrow road near junction B (above the caption zone) at 44.4–45.3 s. |
| r3-5 | low | 53.5-53.8 s | s7 | labels | The 'SEOUL' pill drifts to the very top-left edge of the frame at 53.5 s before disappearing. | Keep the 'SEOUL' pill anchored slightly lower on the lifted highway section or fade it out by 53.2 s so it never crowds the top edge. |

Flight scores: s1 5, s2 4, s3 3, s4 5, s5 5, s6 4, s7 4, s8 3

- **s1** (5): 
  - Add faint street steam from a manhole or hot-dog cart in the background to deepen the Manhattan morning atmosphere.
- **s2** (4): One continuous push from 9.12 to 15.10 s in the commissioner's warm-lit office. Start past the desk nameplate toward the worried commissioner (glasses, moustache, sweat drop) behind his midtown table model; on 'trouble' (11.0 s) pop TROUBLE? cleanly above his head; on 'Close' (12.2 s) he sets the toy ROAD CLOSED barrier across the main street with a crisp wooden tap and CLOSED pops over the barrier below his chin; pan gently across the model as 18 cm toy cars turn off and jam the side streets, popping GRIDLOCK? above the caption zone on 'beside it' (13.6 s) while he facepalms. Keep desk lamp, filing cabinets, globe, and APRIL 1990 calendar in background.
  - Offset the CLOSED pill slightly lower over the toy barrier so it never covers the commissioner's mouth at 12.5 s.
  - Add a subtle paper-rustle or desk-lamp hum and keep the GRIDLOCK? pill above the caption zone.
- **s3** (3): One continuous slow push from 15.10 to 18.60 s on the 42nd Street cab rank in golden light, keeping both the cab driver (cap, moustache, blue shirt) on the left and his pal (fedora, brown suit, folded newspaper) on the right framed together all the way to 18.60 s. Start at medium two-shot width (fov 40) and push gently toward a point between their chests without sliding off them. On 'laughed' (15.8 s) the driver throws his head back laughing; on 'Gridlock by lunch' (17.2 s) he points toward the street clock and GRIDLOCK BY LUNCH? pops centered above their heads, well clear of the top-right edge, holding cleanly until the cut at 18.60 s. Keep the yellow cab bumper in the bottom-right foreground and the street clock behind them.
  - Add a steam vent or passing pedestrian behind the cab rank so the background feels alive while they talk.
  - Give the pal's folded newspaper a visible headline texture ('42ND ST CLOSED!') instead of reading like a plain stick.
- **s4** (5): 
  - Add a subtle brake-squeak and surprised gasp SFX when the cab stops at the corner on 'He wasn't'.
- **s5** (5): 
  - Add a faint chalk-tap sound when Braess taps the network diagram on the blackboard.
- **s6** (4): One continuous aerial flight over Braess's puzzle board from 30.95 to 51.09 s in dim blue room light with a warm key over the board. Start with Braess grounded on the left edge (BRAESS pill), pull up to show HOME, CITY, the river, and both routes; highlight the left narrow road cyan (NARROW at 34.0 s) and right wide road yellow (WIDE at 35.0 s) with HALF/HALF pills (36.6 s). Push toward junction A as Braess pulls the lever on 'add' (38.0 s) and the yellow-kerbed SHORTCUT bridge slides across the river; show cars taking it (QUICKER at 41.5 s), then push toward the TRIP TIME dial and right narrow road as cars pack bumper-to-bumper with horns and brake lights, popping JAM directly over the jammed road above the caption zone (44.5 s) and SLOWER over the red dial (45.5 s). Drop to the stuck yellow cab at B (STILL STUCK at 47.5 s), swing to A as Braess sets the ROAD CLOSED barrier and the shortcut retracts (49.0 s), then pull back up as cars flow on both routes (SPREAD OUT at 50.5 s).
  - Anchor the JAM pill directly over the right-hand jammed narrow road at 44.5 s instead of the bottom-left corner.
  - Ensure Braess's feet stay planted on the board surface at 30.97 s and 48.72 s.
- **s7** (4): One continuous flight in Seoul from 51.09 to 55.84 s in bright daylight. Start high beside the elevated expressway as a yellow crawler crane lifts the middle deck section out in a cloud of dust, keeping the camera path clear of foreground piers so the lifted slab and SEOUL pill (anchored on the deck, fading by 53.2 s before reaching the top edge) stay unobstructed. Descend smoothly to the stone-walled Cheonggyecheon stream with pedestrians strolling along the water, framing the blue CHEONGGYECHEON sign and flowing traffic on the side roads, popping NO CHAOS at 55.0 s just before the white flash join at 55.5–55.84 s.
  - Clear the foreground concrete pier slightly to the left of the camera path at 51.5–52.5 s so the crane lift is unobstructed.
  - Add subtle water shimmer and gentle ambient stream/traffic audio as the camera lands by the Cheonggyecheon sign.
- **s8** (3): One continuous pull-back and crane-up from 55.84 to 58.57 s on closed 42nd Street in bright midday light after the white flash. Start close on the cab driver seated on the green park bench holding a hot dog, keeping his head level or slightly raised from 55.84 s onward so his eyes, eyebrows, and moustache are clearly visible beneath his cap brim right from the first frame. On 'Sometimes, the road is the traffic jam' (55.6–57.86 s), he looks up, smiles wryly, and shrugs with the hot dog while the camera pulls back and up to reveal a bystander at a street stall and people strolling down the open roadway.
  - Add a couple of background strollers on the closed street and soft midday park ambience under the final punchline.

### Fixes after round 3

Review 3 verdict: fix (high 0, medium 3, low 2). Fixed after it, without a 4th review (the limit is 3):
r3-2: GRIDLOCK BY LUNCH? pill moved to (24.1, 2.55, 6.5)
r3-1: skipped, the aim point is already between the two men and the camera barely moves; the reviewer may be seeing the cut frame
r3-3: the driver in s8 now looks toward the camera side (-13, 1.7, 1.0) instead of down at the bench
r3-4: JAM pill moved onto the right-hand jammed road (1.6, BY+1.0, -3.6)
r3-5: SEOUL pill ends at 53.2 s
r3-1 (follow-up pass, no review): checked on stills. Both men stay in frame through 18.5 s; the reviewer's 18.5 s is the last frame of s3. The real fault was the s4 cut at 18.60 s: the cab started off screen at x 18.2, so the new scene opened on an empty wall for about 0.6 s while "he said." ended. Fixed: the cab's route starts at x 16.4 (places/street.js, the stop stays at 13.6), so the cab is in frame from the cut (still 18.60 s checked).
Stills checked after the r3 fixes: 17.5 s (both men, GRIDLOCK pill whole), 18.5 s (both men), 18.6 s (cab in frame after the change), 19.2 s, 44.5 s (JAM pill on the jammed road), 53.5 s (no SEOUL pill), 56.0 s (cab driver's eyes and moustache visible under the cap). r3-2, r3-3, r3-4 and r3-5 landed.
flightcheck: the same 5 shots as before (0, 1, 3, 5, 6); the change moved the cab, not the camera.
spatialcheck: 14 findings, none in shots 2 or 3 (the cab's stretch). Open for the next pass: braess FEET at 30.97 and 48.72 s, braess REACH at 47.97 s, chief REACH at 12.14 s, shot 6 BLOCK and INSIDE (the pillars and the hanging cab walk through p1 to p3), shot 0 LIMB and INSIDE, eater SEAT 50 cm at 56.11 s.

## Still open after the last review

- r3-1 (medium) 18.5 s s3 camera: At 18.5 s the camera has panned off both stickmen onto an empty yellow window and grey wall while 'he said.' is still finishing.
- r3-2 (medium) 17.5 s s3 labels: The 'GRIDLOCK BY LUNCH?' pill is clipped off the top-right edge of the frame, leaving only 'NCH?' readable.
- r3-3 (medium) 56 s s8 acting: At the start of s8 (56.0–56.5 s), the cab driver's head is pitched down so his cap brim completely hides his eyes, moustache, and expression.
- r3-4 (low) 44.5 s s6 labels: The 'JAM' pill appears at the very bottom-left corner below the caption zone instead of near the jammed narrow road.
- r3-5 (low) 53.5 s s7 labels: The 'SEOUL' pill drifts to the very top-left edge of the frame at 53.5 s before disappearing.

## Ideas (not built)

- s6: Add subtle floating dust motes or a warm spotlight rim around the puzzle board to heighten the tabletop miniature feel.
- s8: Add a wisp of rising steam from the hot-dog cart in the background as the camera pulls back.
- s5: Add a subtle chalk dust puff when Braess taps the blackboard on 'predicted'.
- s8: Add a faint wisp of steam rising from the hot dog in the cab driver's hand.
- s1: Add a tiny pigeon or newspaper fluttering past the ROAD CLOSED barrier in the opening second for extra toy-world life.

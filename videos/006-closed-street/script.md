# Why Closing a Road Makes Traffic Faster

Factwist video 006, remade from scratch in the Glossy Toy look on 2026-11-26 (the first version, in the removed Painted Cel look, is in git history). Format: hidden system. Hook formula: the paradox. 208 words. Narration: the Fenrir style (preset `fenrir`), one Gemini request, re-paced to the house pace on 2026-11-28: 57.86 s of narration, video 58.57 s (1757 frames at 30 fps), about 216 wpm. Title is 39 characters.

Status: script and narration locked (the script is the old `voiceover.v2.txt`, now `voiceover.txt`). Picture and cue sheet built; the full render is queued centrally.

## Beats (real times from `sentence_times.json`)

| Place visit | Time | Beat | Line | On screen |
|---|---|---|---|---|
| s1 street | 0.00-3.74 | Hook | New York closed one of its busiest streets for a day, and the traffic got better. | Low in the closed 42nd Street, people walking toward us; over the ROAD CLOSED barriers to the avenue, where cabs flow. Pill `BETTER`. |
| s1 street | 4.20-8.96 | Setup | You see, on Earth Day in 1990, the city shut Forty-second Street, right across the middle of Manhattan. | The row of `EARTH DAY 1990` banners down the closed street, the `W 42 ST` sign (pill `42ND ST CLOSED`), then a crane up over the Manhattan grid. |
| s2 office | 9.50-15.02 | Stakes | The city's own transport chief expected trouble. Close a main road, and every car squeezes onto the streets beside it. | The transportation commissioner at a table model of midtown, worried (pill `TROUBLE?`); he sets a toy barrier across the main street (`CLOSED`) and every car after it turns off and clogs the side streets (`GRIDLOCK?`); facepalm. |
| s3 street | 15.30-18.58 | Mockery | A cab driver laughed at the whole idea. Gridlock by lunch, he said. | The cab rank on 42nd east: a pal with the paper `42ND ST CLOSED!`; the driver laughs, points at it, then at the street clock: pill `GRIDLOCK BY LUNCH?`. |
| s4 street | 18.74-25.44 | False alarm / twist | That morning, he crawled toward the barriers, ready to be right. He wasn't. Traffic around Forty-second Street flowed more easily than on a normal day. | Beside his window as his cab crawls up 42nd, smug; it stops at the corner, his face drops on "wasn't"; the camera rises over the avenue flowing as he turns into it. Pill `FLOWING`. |
| s5 study | 25.82-30.62 | Turn | It sounds impossible. But a German mathematician named Dietrich Braess had predicted it in 1968. | Braess at a blackboard with the two-route network chalked on it, a dashed red shortcut and a "?"; his paper `ÜBER EIN PARADOXON` on the desk, a `1968` calendar. Pills `GERMANY`, `DIETRICH BRAESS`, `1968`. |
| s6 puzzle | 31.30-37.16 | Reveal 1 | Here is his puzzle. Two routes cross a city. Each has one narrow road that clogs, and one wide road that never does. Drivers split evenly. | A toy board: HOME and CITY towns, a river down the middle. Braess on the board. The two routes glow; pills `NARROW` (red kerbs), `WIDE` (green kerbs), `HALF`, `HALF`; toy cars flow half and half. |
| s6 puzzle | 37.66-41.86 | Reveal 2 | Now add a shortcut between the two narrow roads. Every driver takes it, because alone, it's quicker. | He pulls a lever; a yellow-kerbed road slides out across the river from A to B (`SHORTCUT`); the shortcut route glows; every new car takes it (`QUICKER`). |
| s6 puzzle | 42.30-46.58 | Disaster | So everyone piles onto the narrow roads. They jam, and every trip gets slower than before. | Both narrow roads pack bumper to bumper with brake lights on, toy horns; the wide roads empty (`JAM`); the TRIP TIME dial swings into the red (`SLOWER`). |
| s6 puzzle | 47.10-51.00 | Reveal 3 | No single driver can fix it by switching. Take the shortcut away, and the cars spread out again. | One yellow cab takes the empty wide road and sits stuck at B anyway (`STILL STUCK`); Braess sets a ROAD CLOSED barrier at A; the shortcut slides back in; cars take both routes again (`SPREAD OUT`), the dial returns. |
| s7 Seoul | 51.30-55.60 | Second case | Seoul later tore down a whole highway through its centre, and the chaos people feared never came. | An elevated expressway over a stream; a crane lifts a section out in a cloud of dust (`SEOUL`); down to the stream with people strolling and the roads either side flowing (`NO CHAOS`). |
| s8 street | 55.60-57.86 | Last line | Sometimes the road is the traffic jam. | Lunch in the closed 42nd Street: the cab driver on a bench with a hot dog, shrugging; people strolling; pull back and up. |

Joins (finish pass, 2026-11-28, Ricks Clips style): s1 to s2 hard cut, s2 to s3 whip, s3 to s4 hard cut (the time jumps to "that morning" but the picture matches), s4 to s5 whip, s5 to s6 hard cut, s6 to s7 whip, s7 to s8 the one white flash (the time jumps to lunch). Whips have a library swish; the flash is silent. Cut times are in `timing.json` (`CUT`).

## Rulebook check

- Hook: the paradox formula, a concrete fact in the first sentence, first word at 0.0 s.
- "You see," opens the setup (4.08 s). Stakes by 15 s (the commissioner's prediction).
- Doubter: the cab driver laughs and predicts gridlock (15.2 to 18.5 s), dramatised.
- Twist at 21.6 s ("He wasn't"); the reveal fills the last 40% (31.2 to 50.9 s) with its own disaster beat (the jam at 44.4 s).
- Last line: 7 words, a paradox punchline. No outro, no call to action.
- 208 words (target 210 to 230), 58.4 s (target 55 to 70), about 216 wpm, 8 place visits, 7 joins (target 6 to 10 visits).
- Title: "Why Closing a Road Makes Traffic Faster", 39 characters.

## Fact map

| Claim | Status | Sources |
|---|---|---|
| New York closed 42nd Street for Earth Day 1990 and congestion around it fell | Confirmed | Gina Kolata, "What if They Closed 42d Street and Nobody Noticed?", New York Times, 25 Dec 1990, https://www.nytimes.com/1990/12/25/health/what-if-they-closed-42d-street-and-nobody-noticed.html (title and summaries read; the page could not be fetched); Wikipedia "Braess's paradox", https://en.wikipedia.org/wiki/Braess%27s_paradox |
| The city's transportation commissioner expected trouble | Confirmed (from the earlier fact check) | Same New York Times article, as summarised in the 2026-11-25 fact map |
| Dietrich Braess, German mathematician, published the paradox in 1968 | Confirmed | Braess, "Über ein Paradoxon aus der Verkehrsplanung", Unternehmensforschung 12 (1968) 258-268; Wikipedia "Braess's paradox" (German mathematician) |
| The puzzle: two routes, each one congestible road and one fixed-time road; a link between the congestible roads makes everyone use it and every trip slower; no driver gains by switching alone | Confirmed | Braess (1968), the standard network (travel time x/100 on the narrow roads, 45 on the wide roads); Wikipedia "Braess's paradox" |
| Seoul removed the elevated Cheonggye expressway and the feared traffic chaos did not come | Confirmed | Wikipedia "Cheonggyecheon", https://en.wikipedia.org/wiki/Cheonggyecheon (project started July 2003, stream opened September 2005; "The project sped up traffic around the city when the motorway was removed"); Wikipedia "Braess's paradox" |
| 42nd Street runs right across the middle of Manhattan | Common knowledge | Any street map |
| Earth Day 1990 was 22 April (on the banners and calendar) | Confirmed | Earth Day is 22 April; 1990 was its 20th anniversary |

## Left out on purpose

- **Seoul's traffic figures.** Sources give different vehicle counts and no measured speeds; no number is said or shown.
- **Why Seoul worked.** New bus lanes, longer subway hours and other changes helped, and some trips disappeared, so Seoul is offered as a matching case, not a pure test of the paradox.
- **The commissioner's name** (the Times names him); he is shown only as `TRANSPORTATION COMMISSIONER`.
- **Stuttgart 1969** and other often-cited cases that could not be confirmed.
- **Where Braess worked in 1968**: not shown; the study is generic and has no university name.

## Wording to watch

- "the traffic got better" / "flowed more easily": one day's observation reported by the Times, not a study.
- "one narrow road that clogs, and one wide road that never does" stands for a road whose travel time grows with traffic and one whose time is fixed. On the board the wide road's cars move a little slower than the narrow road's when it is empty, as in the maths.
- The cab driver, his pal, the newspaper, the clock and every sign (`ROAD CLOSED`, `MIDTOWN TRAFFIC`, `GRIDLOCK?`, `TRIP TIME`, `HOME`, `CITY`, `CHEONGGYECHEON`) are set dressing; the driver and his lines are dramatised. The commissioner's table model is our illustration of his prediction.
- The take says "the cab driver" for "a cab driver" and "two routes across the city" for "cross a city"; the burned captions follow the script, which is fine.
- The calendar shows April 1990 and the Earth Day date; the commissioner's prediction is placed before the day.
- On the board, Braess blocks the shortcut with a ROAD CLOSED barrier before it slides back in: a picture of "take the shortcut away" that echoes 42nd Street.

## Places (one card each)

**Street (s1, s3, s4, s8): Manhattan, 42nd Street at an avenue.** Purpose: the closure, the doubter, the flow, the last line. Hero prop: the yellow cab (`@kit/toy/vehicles.js`: body, glazed cabin, roof and pillars, tyres, hub caps and nuts, bumpers, grille and slats, head lamps with chrome rings, tail lamps that brighten, mirrors, door seams and handles, plates, exhaust, seats, steering wheel, lit TAXI sign, checker band). People: walkers in the closed street walk toward the camera in the hook; stall keepers wave and nod; a kid with a balloon; the driver (cap, moustache) and his pal (fedora, newspaper) at the cab rank: laugh on "laughed", point on "idea", says on "Gridlock by lunch", point at the clock on "lunch"; seated in his cab for s4 (looks out at us on "crawled", smug on "ready", shock on "wasn't"); on a bench with a hot dog for s8 (shrug on "road"). Flights: s1 low in the closed street, over the barriers to the avenue, along the banner row, to the sign, crane up over the grid; s3 a slow push on the two men from the roadway; s4 riding beside his window, a wider look at the cab, his face at 45 degrees on "wasn't", then up and back over the avenue as he turns in; s8 pull back and up from the bench. Dressing: foreground barriers, cones, hydrants, newsboxes, trash cans, mailbox, planters, benches, hot-dog cart, steam stack; midground stalls, banners on lamp posts, traffic lights, corner signs, street clock, parked cars; background a grid of hundreds of merged buildings with shopfronts, awnings, cornices and roof water towers. Ground: asphalt texture, lane dashes, zebra crossings, stop lines, manholes, litter. Light: GOLDEN turned to 68 degrees (s1, s3), a low morning sun (s4), DAY for lunch (s8). The avenue's three lanes flow toward -z, every car a pure function of t; the hero cab drives a route with a speed profile.

**Office (s2): the transportation commissioner, spring 1990.** Purpose: the prediction. Hero prop: the midtown table model (base with rim, main street and two side streets, three cross streets, merged little buildings, street-end arches, a sign `MIDTOWN TRAFFIC`) with 18 cm toy cars from a build-time simulation (`sim.js`): after the toy barrier lands, every car turns off and the side streets clog. People: the commissioner (suit, glasses, moustache) holds the toy barrier, shakes his head on "trouble", sets it down on "close", points at each side street on "every car" and "squeezes", facepalms on "beside it". Flight: past his nameplate on the desk to his face, over the model for the barrier, across to the clogged side streets, pulling back. Dressing: desk with nameplate, telephone, lamp, papers, cup; swivel chair; two filing cabinets with a globe; coat stand; waste basket; wall clock; framed Manhattan map with 42nd St circled; `APRIL 1990` calendar; rug; sash window with radiator and the skyline beyond; skirting, picture rail and cornice. Light: warm room with the sun through the window.

**Study (s5): Dietrich Braess, 1968.** Purpose: the man and the date. Hero prop: the blackboard with the network (S, A, B, E, travel times, a dashed red shortcut, "?", "Paradoxon"). People: Braess (suit, glasses) taps the chalk network, turns to us on "German", nods on "Braess", points at the shortcut on "predicted", smug on "1968". Flight: a slow push from the room to him, then out to include the calendar. Dressing: desk with his typed paper, typewriter, lamp, papers, slide rule, cup; chair; bookcase; filing cabinet; coat stand; waste basket; wall clock; `1968` calendar; framed picture; globe; rug; window with a town. Light: warm low sun.

**Puzzle (s6): Braess's two routes, the reveal.** Purpose: the mechanism. Hero prop: the board (wooden plinth with brass trim, felt fields, river with banks and reeds, four roads with coloured kerbs and dashes, two junction rings, the sliding shortcut with bridge rails and its brass housing, HOME and CITY tunnel mouths with towns, houses, trees, bushes and flowers, a lever, a ROAD CLOSED barrier, a TRIP TIME dial on a post). Cars: about 60 toy cars from a build-time simulation; narrow roads slow down after the shortcut arrives, cars keep their gaps, wait at junctions and queue; brake lights come on when they crawl. People: Braess on the board: waves, points at each route on its word, pulls the lever on "add", watches the cars, nods on "quicker", worried on "jam", shakes his head at the stuck cab, walks to A and sets the barrier down on "take", smug nod on "spread". Flight: from Braess up to the whole board, down to the narrow road, across to the wide one, up, down to A for the shortcut, along it, up for the pile-up, down to the jam, across to the dial, to the stuck cab, to Braess at A, and up again. Light: a warm key over the board in a dim blue room (mood `PUZZLE`).

**Seoul (s7): the Cheonggye expressway coming down.** Purpose: the second case. Hero prop: the elevated deck on piers with rails and lane marks, broken ends with rebar, a crawler crane (tracks, cab, lattice boom, guy cables, hook block, slings) lifting the middle section out. People: a site worker in a helmet waves at the crane; four people walk the stream paths. Flight: high beside the deck as the section lifts, then down to the stream and the flowing roads. Dressing: stone channel walls, water, stepping stones, reeds, trees, kerbs, a `CHEONGGYECHEON` sign, two rows of buildings, a forested mountain behind. Light: DAY, sun turned to 150 degrees.


## Finish pass (2026-11-28): camera, space, sound

Decisions: one continuous flight per place visit, no `CUT` key inside a place. Every time literal in the places and the cue sheet was moved with `engine/tools/retime.py --map` (largest shift 0.11 s). The cab shot and the Seoul shot keep a gentle PAN flag (median slide 0.15 to 0.19 widths/s, p90 under 0.35, turns under 12 degrees a second): the look point eases from the stopping cab to the avenue, and from the deck down to the stream. Both are deliberate.

Depth plans (near / middle / far, and the push):
- **s1 street (hook):** the camera walks up the closed street's axis. Near: walkers and a planter row; middle: the EARTH DAY 1990 banner hung across the street at x = -17 (new, so the push passes under it); far: the ROAD CLOSED barrier with its pill and the avenue's cabs (BETTER pill over the avenue). On "Manhattan" it rises over the grid along the same line.
- **s2 office:** the camera stands at the right end of the model table and pushes left along the main street. Near: the model with its toy cars; far: the commissioner in profile at its end (barrier, pointing at the side streets, facepalm). The side-street jams stack up in depth.
- **s3 cab rank:** unchanged slow push on the two men (no flag).
- **s4 morning:** the camera stands on the pavement and does not chase the cab: it crawls in from the right, stops mid-frame (his face in profile through the window), pulls away across the frame and turns into the avenue; the camera climbs a little toward the flowing avenue.
- **s5 study:** unchanged slow push (no flag).
- **s6 puzzle:** the board's shortcut is now 5.6 m (A and B at x = -2.8 / 2.8, was 7.2 m) so the narrow frame holds it. The camera hovers on the board's axis behind HOME, high, and pushes down it toward CITY (near: HOME and the split; middle: the junction rings and the shortcut across the river; far: CITY and the dial). The look point drifts a little; the pills sit over the roads on the axis. Braess now stands on the board top (cast ground), the barrier prop moved clear of him.
- **s7 Seoul:** the crane moved behind the deck (z = -16.5, boom reaching over it) and the camera shoots from the near pavement: near the road and the camera, middle the deck and the lifted section, far the crane; then it comes down along the same line to the stream and the roads.
- **s8 lunch:** unchanged pull back and up (no flag).

Spatial check: the floating balloons and the wall picture carry `userData.floats`; the cab BLOCK at 23.1 s is the cab itself crossing the frame (meant). Other findings fixed (Braess's feet, the barrier prop, the banner path).

Narration (not retaken; for the orchestrator): `wordcheck.py` hears "a cab driver" as "the cab driver" (also in the 2026-11-26 take), "Drivers split evenly" as "driver split", "the cars spread out" as "the car is spread out", and the transcriber writes "Bross" for Braess and "Soul" for Seoul; "42nd" and "center" are only the transcriber's spelling. Someone has to listen to confirm whether the audio itself says "Bross", "Soul" or "car is".

QA: three reviews (round 1 fix: high 1, medium 9, low 2; round 2 fix: high 1, medium 3; round 3 fix: medium 3, low 2); the round-3 fixes were applied after the last review and not re-reviewed. The motion test could not run: `remotion render --gl=angle` times out on the WebGPU stage, so consecutive stills (frames 650 to 680) were used. Open: the s3 "pans off the men at 18.5 s" note (aim point already between them), Braess's FEET findings in spatialcheck (9 cm into, 17 cm above the board at 30.97 s and 48.72 s; the board cast `ground` made no difference), BLOCK findings on the Seoul deck at 51.4, 51.9 and 54.9 s (the deck and the lifted section in front of the aim point, meant).

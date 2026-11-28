# Why Welders Fixed a Skyscraper at Night

Factwist video 015, remade in the Glossy Toy look (2026-11-26). Format: mocked maker / hidden system (the engineer is his own doubter). Hook formula: the baffling act ("He told a bank that its brand-new skyscraper could blow over in a storm."). 220 words (`voiceover.txt`, the former `voiceover.v2.txt`, locked). Narration: the locked Fenrir style (preset `fenrir`), one request. Title is 39 characters.

Status: brought up to the current pipeline on 2026-11-28 (finish brief): the narration is at the house pace (59.83 s from first word to last, 221 words, 222 wpm; the video is 60.33 s, 1810 frames at 30 fps), `W` and `CUT` in `timing.json` moved by `engine/tools/retime.py`, every flight re-staged the `ricks-camera` way (`pace: 'push'`, one continuous flight per place visit, no cut inside a place), physics and space checked, joins reduced to hard cuts, two whips and one white flash. The transcriber spells "blow", "Citicorp", "storeys", "LeMessurier", "down", "offices", "sea" differently ("flow", "Citicore", "stories", "LeMejiret", "town", "office is", "see"): `wordcheck.py` reports them, none is a wrong word (listen to be sure).

## Beats (real times from `sentence_times.json`)

| Beat | Time (s) | Line | Flight (visit, join in) |
|---|---|---|---|
| Hook | 0.00 to 3.54 | He told a bank that its brand-new skyscraper could blow over in a storm. | 1 boardroom (cut) |
| Setup | 4.02 to 9.02 | You see, in 1978, the Citicorp Center in New York stood on four stilts, nine storeys tall. | 2 street (cut) |
| Stakes | 9.50 to 13.56 | They sat under the middle of each side, not the corners, because a church kept one corner of the block. | 2 street |
| The doubt | 13.82 to 18.32 | Then a student questioned the design. Its engineer, William LeMessurier, was sure it was safe. | 2 street, 3 office (whip) |
| Escalation | 18.66 to 27.52 | Still, he ran the sums again. And he learned that the steel joints had been bolted, not welded as he had drawn. By his numbers, a strong storm could tear them apart and bring the tower down. | 3 office |
| The choice | 27.82 to 30.36 | He could have kept quiet. Instead, he told the bank himself. | 4 boardroom (cut) |
| Secret repair | 30.94 to 36.70 | So every night, after the offices emptied, welders climbed inside the tower. Tenants were told only that the bracing was being strengthened. | 5 floor, night (white flash: the time jump), 6 floor, morning (cut) |
| Disaster looms | 37.16 to 45.30 | Then, in September, Hurricane Ella moved up the coast. With the repairs unfinished, a plan was ready to empty the tower and the streets around it. But the storm turned out to sea. | 7 storm room (whip) |
| Reveal | 45.58 to 55.42 | Here is the flaw. Wind on a corner pushes two walls at once. By his sums, that pulled one hundred and sixty percent harder on the bolts. So steel plates were welded over more than two hundred joints. | 8 reveal (cut) |
| Last line | 55.74 to 59.50 | The newspapers were on strike. The full story stayed hidden for seventeen years. | 9 street (cut) |

## Rulebook check

- Hook: 14 words, a concrete baffling act (an engineer warning about his own tower), first word at 0.0 s, no intro.
- "You see," opens the setup at 3.82 s; the stakes (corners hanging over nothing) by 13 s.
- Doubt: the engineer himself, sure his tower is safe (no mocker is invented). Escalation: bolts, then his numbers, then the hurricane.
- Disaster beat from 37.2 to 45.3 s: the storm on the clock with the repairs unfinished; the twist is that it turned away.
- Mechanism reveal in the last quarter (from 45.6 s of 60.3), with his figures.
- Last line: 14 words, a final fact. No outro, no call to action.
- 221 words, 60.33 s (target 55 to 70), 222 wpm after the repace. 9 place visits (target 6 to 10), 8 joins.
- Title: "Why Welders Fixed a Skyscraper at Night", 39 characters.

## Fact map

The fact map of the earlier version (web-checked 2026-11-25) still covers every claim; on 2026-11-26 the plywood enclosures, the hours, the plates, the 160 percent, the press release, Ella, the strike, the stilts and the church corner were re-read in Morgenstern's text.

| Claim | Status | Sources |
|---|---|---|
| He told the owner (Citicorp) himself; lawyers and insurers 31 July, the architect 1 August, Citicorp 2 August 1978 | Confirmed | Joseph Morgenstern, "The Fifty-Nine-Story Crisis", *The New Yorker*, 29 May 1995 (text: https://people.duke.edu/~hpgavin/cee421/citicorp1.htm) |
| Brand-new: completed and dedicated 12 October 1977 | Confirmed | https://en.wikipedia.org/wiki/Citigroup_Center |
| 1978; Citicorp Center, New York; four nine-storey stilts under the middle of each side | Confirmed | Morgenstern ("four massive, nine-story-high stilts"); https://99percentinvisible.org/episode/structural-integrity/ |
| A church (St. Peter's) kept one corner of the block | Confirmed | Morgenstern; Wikipedia "Citigroup Center" |
| A student questioned the design by phone in 1978 | Confirmed (who: see below) | Morgenstern; https://www.nist.gov/blogs/taking-measure/blown-away-revisiting-famous-engineering-case |
| William LeMessurier was the structural engineer and sure it was sound | Confirmed | Morgenstern |
| The joints were bolted, not welded as he had designed | Confirmed | Morgenstern; https://en.wikipedia.org/wiki/Citicorp_Center_engineering_crisis |
| By his numbers a strong storm could fail the joints and topple the tower | Confirmed as his 1978 conclusion | Morgenstern |
| Welders worked at night (about 8 pm to 4 am) inside plywood enclosures round the braces | Confirmed | Morgenstern ("plywood enclosures around the chevrons"; work after hours) |
| Tenants were told only that the wind bracing was being strengthened (press release 8 August 1978: "no danger") | Confirmed | Morgenstern |
| Hurricane Ella came up the coast in September 1978 with the repairs unfinished, then turned out to sea | Confirmed | Morgenstern (off Cape Hatteras, heading for New York); Wikipedia "Citicorp Center engineering crisis" |
| An evacuation plan for the tower and the neighbourhood was ready | Confirmed | Morgenstern; 99% Invisible |
| Corner (quartering) winds: 160 percent more on the bolts | Confirmed as his 1978 figure | Morgenstern ("a hundred-and-sixty-per-cent increase on the building's bolts") |
| Two-inch steel plates welded over more than two hundred bolted joints | Confirmed | Morgenstern |
| New York's major papers were on strike (10 August to 5 November 1978) | Confirmed | Morgenstern; https://en.wikipedia.org/wiki/1978_New_York_City_newspaper_strike |
| The full story became public in 1995 (17 years) | Confirmed | Morgenstern, *The New Yorker*, 1995 |

## Left out on purpose

- **Who the student was.** Morgenstern: a male engineering student; Diane Hartley (Princeton) came forward in 2011, Lee DeCarolis (NJIT) in 2022. Sources disagree, so the picture shows an unnamed student.
- **The odds** ("one storm in sixteen years") and the tuned mass damper. A NIST study (Duthinh) later found head-on winds the worse case; every risk claim stays "by his numbers" / "by his sums".
- **The 40 percent on some braces**, the Red Cross numbers, the ten-block radius, the other names (Stubbins, Robertson, Reed, Wriston, Koch), his thoughts of suicide.
- **When he learned of the bolts** (May 1978, before the call, in Morgenstern): the line says "And", claiming no order.

## Wording to watch

- **"told a bank"**: Citicorp, the owner; he told lawyers, insurers and the architect first.
- **"could blow over" / "bring the tower down"**: his 1978 conclusion, disputed later at NIST; the pill says `BY HIS NUMBERS`, the reveal `BY HIS SUMS`.
- **"a church kept one corner"**: the old church was rebuilt on the same corner under the tower; our church is a toy stand-in.
- **"after the offices emptied"**: the hours on screen are `8 PM TO 4 AM`.
- **"moved up the coast"**, not "hit New York": Ella stayed offshore.
- The student shown phoning from a booth at the corner, the desk model, the fan, the easel drawings, the storm room and its map, the table plan and the x-ray model are pictures of the idea, not records. Signs `NEW YORK 1978`, `CITICORP CENTER`, `ST PETER'S CHURCH`, `W. LEMESSURIER`, `BOLTED`, `WELDED`, `CITICORP`, `NOTICE: WIND BRACING BEING STRENGTHENED`, `SEPTEMBER 1978`, `STORM WATCH`, `JOINTS WELDED`, `NO PAPERS / STRIKE` are set dressing.
- Speech: the transcriber heard "LeMejiret" for "LeMessurier" and "Citicore" for "Citicorp"; listen to both. "1978" is read as a year, "160 percent" is spoken in full.

## Places

### Boardroom (`places/boardroom.js`), flights 1 (0 to 3.85, cut) and 4 (27.73 to 30.27, cut)
- **Purpose:** the hook, then "he told the bank himself" (the same moment, reached in story order).
- **Hero props:** the desk model of the tower (`tower.js`, scaled 1:294) on its baseboard; the long table.
- **People:** LeMessurier (grey hair, glasses, blue suit) at the head of the table: points at the model on "skyscraper", it rocks on "blow over", he warns them (`says`). Five bankers seated down both sides gasp on "storm". In flight 4 he stands by the end of the table with his folder, looks down on "quiet", walks to the head on "Instead" and puts the folder down on "himself".
- **Flight 1:** close on him and the model, then a push back and up the table for the gasp (depth: him and the model near, bankers down both sides, the room far). **Flight 4 (re-staged):** a nearly still frame from the door side that the walker crosses (ricks-camera rule 4); the camera only pushes in, aimed at the middle of his walk from the table's end to its head; folder set down on "himself".
- **Dressing:** window wall over Manhattan, `CITICORP` brass letters, credenza with vase and bottles, portraits, framed `1812` and skyline, flag, plant, globe on a side table, coat stand, clock, rug, pads, pens, glasses, water jug, ashtray, phone, paper stack.
- **Light:** a cool daylight room (`BOARD_MOOD`), key from the open front, one fill lamp.

### Street (`places/street.js`), flights 2 (3.85 to 15.72, cut) and 9 (55.90 to end, cut)
- **Purpose:** the tower on its stilts, the corners hanging, the church; the student; the strike and the hidden years.
- **Hero prop:** the Citicorp Center (`tower.js`): ribbon-window skin, louvred 45-degree crown, coping, mechanical bands, soffit with lights, four stilts with granite plinths and caps, glass lobby round the core, red crown lights, and the granite church with its copper roof, stained-glass slit, bronze doors, cross and sign.
- **People:** walkers on the plaza and both sidewalks; the student (orange sweater, glasses) on the phone at the corner of 54th points back up at the tower on "questioned"; in flight 9 the news-stand man shrugs on "strike", a reader with a coffee shakes her head.
- **Flight 2 (re-staged):** one push north along the Lexington sidewalk, in depth along the tower's east face: the whole tower far, the east stilt (`9 STOREYS`), the hanging north-east corner (`NOT THE CORNERS`), the church beneath it, the student on the phone at the end of the line. The camera passes the curb-side lamp posts and drifts past the face, so SLIDE/PAN stay flagged (median side 0.14, p90 0.8): a deliberate pass-by, no turn over 37 deg/s. **Flight 9:** a pull-back from the news-stand (`ON STRIKE`) along its own line with the tower rising behind it (`HIDDEN UNTIL 1995`); the flag PAN is the pull-back itself. Walkers have a `ground` function (kerbed slab or road).
- **Dressing:** the Manhattan grid (`city.js`, merged buildings), lamp posts, traffic lights, corner signs, hydrants, mailbox, trash cans, phone booth, news-stand, bundled papers, planters, benches, flags, steam vent, parked cars and traffic (`kit/toy/vehicles.js`), park with trees and grass, road markings, litter.
- **Light:** clear morning (`MOOD.DAY` turned to light the east faces), golden for flight 9.

### Office (`places/office.js`), flight 3 (15.72 to 27.73, whip)
- **Purpose:** sure it was safe; the sums; bolted, not welded; the storm by his numbers.
- **Hero props:** the desk model with a desk fan aimed at its corner; the easel with the builder's sheet (`BOLTED`) and his own drawing (`WELDED`).
- **People:** LeMessurier at his desk on the phone, pats the model on "sure", hangs up, writes and taps the calculator, turns to the easel and points at each sheet on "bolted" and "welded", switches the fan on ("numbers"); the model shakes, its foot pops in sparks ("tear", "apart"), it tips into his hand on "down".
- **Dressing:** bookcase, blackboard with sums and a tower sketch, filing cabinets, wall clock, framed tower, bridge and diploma, drafting table with T-square, coat stand, side chair, waste basket, plant, rug, desk lamp, phone, calculator, paper stack, slide rule, cup, name plate, ribbon window on a skyline.
- **Light:** warm afternoon (`ROOM_MOOD`), lamp glow.
- **Labels:** `BOLTED`, `DRAWN: WELDED`, `BY HIS NUMBERS`.

### Floor (`places/floor.js`), flights 5 (30.27 to 34.52, flash: the one white flash, the time jump) and 6 (34.52 to 37.06, cut: the next morning)
- **Purpose:** the secret night work, then what the tenants were told.
- **Hero props:** a steel brace rising through a plywood enclosure, a welding machine, gas bottles, cables, cage work lamps; by morning the box closed with its notice.
- **People:** night: a welder (helmet down) inside the box in a shower of sparks, a carpenter nailing up the next box, a second welder walking in from the lifts (helmet up) who nods on "climbed". Morning: a tenant with a coffee reads the notice, turns and shrugs on "strengthened"; another types.
- **Dressing:** six desks with typewriters, phones, lamps and chairs, filing cabinets, water cooler, plants, coat stand, clock (9 pm / 9 am), `AUG 1978` calendar, stepladder, plywood sheet, a second half-built box, ribbon windows on the night (or day) skyline.
- **Light:** night (`NIGHT_ROOM`) with the flickering arc and work lamps; morning (`DAY_ROOM`).
- **Labels:** `8 PM TO 4 AM`, `TOLD: "STRENGTHENING"`.

### Storm room (`places/weather.js`), flight 7 (37.06 to 45.51, whip)
- **Purpose:** Hurricane Ella on the clock, the evacuation plan, the storm turning away.
- **Hero props:** the wall map of the coast with a turning red hurricane marker and a dashed forecast line to New York; the table plan of the blocks with the toy tower, a red ring that widens on "streets", and figures that move out on "empty"; the `JOINTS WELDED` board half full.
- **People:** LeMessurier and an official at the table, watching the map, then the plan; the official points on "empty"; on "sea" the official cheers and LeMessurier nods.
- **Dressing:** `SEPTEMBER 1978` calendar, `STORM WATCH` sign, cork board, shelf with binders and a radio, barometer, clock, teleprinter, television, filing cabinets, coat stand, phone, cup, radio, chair, chequered lino.
- **Light:** cool storm-grey room (`STORM_ROOM`) with a lamp on the map.
- **Labels:** `HURRICANE ELLA`, `REPAIRS UNFINISHED`, `EVACUATION PLAN`, `OUT TO SEA`.

### Reveal (`places/reveal.js`), flight 8 (45.51 to 55.90, cut)
- **Purpose:** the mechanism: corner wind loads two walls at once; the bolts; the welded plates.
- **Hero props:** the x-ray tower on a brass-ringed plinth with its gold chevrons (`makeBraces`); red wind arrows; one joint at full size (`makeJoint`: I-beams, splice plates, bolts, the two-inch cover plates with weld beads).
- **People:** a welder (helmet down) who welds the plate on "welded".
- **Flight (re-staged):** the joint stands between the lens and the model on one line, so the push passes both: from far the arrows hit the corner and split onto the two walls, then in to the joint (bolts glow, splice opens), the plate drops and is welded in sparks, back to the model as more than two hundred joint beads light up.
- **Light:** dark showroom (`STAGE`), bloom on the glowing parts.
- **Labels:** `WIND ON A CORNER`, `TWO WALLS AT ONCE`, `BY HIS SUMS`, `+160% ON THE BOLTS`, `2-INCH STEEL PLATE`, `200+ JOINTS`.

## Camera and space notes (2026-11-28)

- **Storm room re-staged:** the wall map moved to the back wall above the table with the plan (the calendar, sign, cork board, shelf and barometer moved to the left wall); one push from the door toward the wall passes the plan (near) and the map (far), with a gentle tilt down to the plan on "plan" and back up for "sea". Remaining flag: SLIDE (p90 0.37) on that tilt back to the map.
- **Office:** the desk fan moved onto the desk (it stood 13 cm beside it). Remaining flag: SLIDE (p90 0.38, limit 0.35) where the camera trucks from the easel sheets across to the fan and the model.
- **Spatialcheck findings left on purpose:** the `NEW YORK` banner hangs from the lamp (marked `floats`), the wind arrows fly (marked `floats`), the blackboard hangs on the office wall (reported 28 cm over the floor, wall-mounted), BLOCK in the street flight is the camera passing curb lamp posts and traffic lights, BLOCK in the reveal at 54.3 s and in the last street flight is the foreground joint/stand. Two seated or walking tenants and the official stand 3 to 10 cm off their floor in the check (the check's floor under a desk or table edge).
- **Joins:** hard cuts everywhere except the whip into the office (15.72) and into the storm room (37.06), and the white flash into the night floor (30.27, a time jump). Sounds: a swish on each whip; the flash is silent.

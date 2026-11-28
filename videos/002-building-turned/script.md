# The Building That Turned Around

Factwist video 002, remade from scratch in the Glossy Toy look on 2026-11-26 (the first version, in the Painted Cel look, is in git history). Format: mocked maker. Hook formula: the baffling act. Title: 31 characters.

- Words: 211 (`voiceover.txt`, locked; it was `voiceover.v2.txt`).
- Narration: the Fenrir style (preset `fenrir`), re-paced to 222 wpm on 2026-11-28 (`retime.py`; the old times are in `audio/sentence_times.before-repace.json`); 58.32 s from first word to last. Video 1771 frames at 30 fps.
- Status: script, narration and timing locked. Picture and cue sheet built 2026-11-26; checked on stills and a 3-second motion test. Full render queued centrally.
- The plan for this remake is `breakdown.md`.

## Beats (real times from `sentence_times.json`)

| Time | Beat | Line | Place (visit) |
|---|---|---|---|
| 0.00 | Hook | He put an eleven-thousand-ton building on rollers, with six hundred people still working inside. | Street, on rollers (s1) |
| 5.56 | Setup | You see, in 1930, the phone company in Indianapolis needed a bigger headquarters. But the old one stood right in the way. | Street, before the move (s2) |
| 11.76 | Stakes | Knock it down, and the city's phones go quiet. | Street, before (s2) |
| 13.96 | The strange idea | So the architect, Kurt Vonnegut Senior, said something strange. Don't knock it down. Turn it around. | Boardroom (s3) |
| 18.84 | Mockery | The managers laughed. You can't spin a brick building like a dinner plate. | Boardroom (s3) |
| 22.26 | The test | One manager put a full cup of coffee on his desk. When this spills, he said, we stop. | Office (s4) |
| 26.88 | The work | The crew lifted the building on jacks, set it on rollers, and began to push. | Street, the work (s5) |
| 30.98 | Escalation | The manager watched his cup all morning. Not a ripple. He moved it to the window ledge, where it would feel every bump. Still nothing. | Office (s6) |
| 37.84 | Twist | By the end of the week, he had stopped looking. | Office (s6) |
| 39.62 | Reveal 1 | Here is why. The building crept just fifteen inches an hour. A garden snail is faster. | Street, the corner (s7) |
| 44.26 | Reveal 2 | Pipes and phone cables were made longer and flexible, so they stretched as it went. | Cutaway (s8) |
| 48.08 | Reveal 3 | And a walkway swung along with the front door, so people came and went all day. | Street, the door (s9) |
| 52.14 | Payoff | It turned ninety degrees in about a month. The phones never stopped. | Street, the turn (s9) |
| 55.46 | Last line | Six hundred people rode it round, and never stopped working. | Street, the operators' windows (s9) |

## Rulebook check

- Hook: 15 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," opens the setup at 5.5 s.
- Stakes by 13.5 s ("the city's phones go quiet"). Mockery at 18.8 s (the managers laugh, the dinner plate).
- Escalation from 26.8 s: the push starts, the cup test, the ledge. This story has no disaster: the twist is that the feared bump never comes ("he had stopped looking", 37.8 s).
- Mechanism reveal in the last quarter (39.6 to 52 s): speed and the snail, the flexible lines (an x-ray cutaway), the walkway.
- Last line: 10 words, a callback to the hook's six hundred. No outro, no call to action.
- 211 words, 58.9 s (target 55 to 70), about 218 wpm. Nine place visits, eight joins.

## Fact map

| Claim | Status | Sources |
|---|---|---|
| 11,000 tons | Agreed by four sources | Wikipedia, "AT&T Building (Indianapolis)" (https://en.wikipedia.org/wiki/AT%26T_Building_(Indianapolis)) gives 11,000 short tons; Indiana Historical Society blog (https://indianahistory.org/blog/instead-of-moving-mountains-they-moved-a-building/); ArchDaily (https://www.archdaily.com/973183/the-building-that-moved-how-did-they-move-an-11000-ton-telephone-exchange-without-suspending-its-operations) |
| 600 people working inside | ArchDaily ("the 600 employees who worked inside"); Logically Facts rated the 600 claim true; not in Wikipedia or the Historical Society | ArchDaily; https://logicallyfacts.com/en/fact-check/true-in-1930-the-indiana-bell-building-was-rotated-90-and-over-a-month-the-structure-was-moved-15-inch-hr-all-while-600-employees-still-worked-there |
| 1930, Indianapolis, Indiana Bell | Agreed | Wikipedia; Indiana Historical Society |
| Needed a larger headquarters; the old building stood on the site | Agreed | Wikipedia; ArchDaily |
| Demolition would have disrupted phone service | Two sources | Wikipedia ("would have caused disruptions in telephone service"); ArchDaily ("an immediate cut in the supply of services") |
| Kurt Vonnegut Sr. proposed moving it | Wikipedia and ArchDaily name him; the Historical Society credits his firm, Vonnegut, Bohn & Mueller | Wikipedia; ArchDaily; Historical Society |
| Lifted on jacks, set on rollers, pushed | Agreed in outline | Historical Society ("rollers and 75-ton jacks"); ArchDaily ("lifted using hydraulic jacks", rollers) |
| 15 inches an hour | Historical Society ("15 inches per hour"); ArchDaily gives 40 cm an hour, the same | Historical Society; ArchDaily |
| A garden snail is faster | University of Exeter tracking study (2013): top speed about 1 metre (39 inches) an hour | https://news-archive.exeter.ac.uk/2013/august/title_315519_en.html; https://phys.org/news296463879.html |
| Pipes and cables lengthened and made flexible | Agreed | Wikipedia (lines changed "to add flexibility or length as needed"); Historical Society ("heavily armored cables to operate with plenty of slack") |
| A movable walkway kept the entrance open | Three sources | Historical Society ("a sort of steel sidewalk ... to allow entry and exit"); ArchDaily ("a mobile entrance walkway"); Open Culture |
| Turned 90 degrees | Agreed | all |
| About a month | Sources give 30, 31 and 34 days | Wikipedia (30 or 34); Historical Society (31, 14 Oct to 15 Nov 1930); ArchDaily (34) |
| Phone service never stopped | Agreed | Wikipedia ("without interrupting customer telephone service"); ArchDaily |
| Staff kept working and did not notice | Two sources | Historical Society ("couldn't even tell it was moving"); ArchDaily |

## Left out on purpose

- Exact start and end dates and the day count: sources differ (12 or 14 October to 12, 14 or 15 November).
- Crew size (8 or 18 men), the number of jacks and rollers: single-source or disputed.
- Whether the jacks were hand-worked or hydraulic: sources differ, so the script says only "jacks". The picture shows lever-pumped jacks.
- The number of storeys (7 or 8): the script gives none; the model has seven.
- The straight moves before and after the turn (about 52 feet south, 100 feet west): the picture shows a turn about the centre; the words claim only the turn.
- The walkway's material (steel or wood): sources differ. The picture's walkway is a plank ramp.
- The moved building's demolition in 1963, and that the architect was the novelist's father: true, but they pull away from the ending.

## Wording to watch

- The laughing managers, the dinner plate, the doubting manager and his coffee cup are invented. No source records doubt or a cup. The facts under them (staff worked through the move and felt nothing) are sourced.
- "By the end of the week" belongs to the invented manager, not to a dated record.
- "the city's phones go quiet" is stronger than the sources' "disruptions in telephone service".
- "said something strange" credits Vonnegut personally; one source credits his firm.
- "never stopped working" stands for the sourced "staff kept working and did not notice the motion".
- The transcriber heard "Here's why" and "Jax"; the take says the script's words.
- The picture speeds the creep up so it can be seen (the corner moves a few centimetres a second, the street outside the office window slides), and the turn is a two-second time-lapse. Signs `INDIANA BELL TELEPHONE COMPANY`, `NEW HEADQUARTERS ON THIS SITE 1930`, `K. VONNEGUT ARCHITECT`, `NOTICE: THE BUILDING WILL BE MOVED`, the calendar `OCT 14 ... 20 1930` and the pills are set dressing.

## Places (one card each)

### Street (`places/street.js`), five visits

- **Purpose:** the hero prop in its world: the hook, the before, the work, the speed, the door and the turn.
- **Hero prop** (`building.js`): seven storeys of glossy brick over a cream stone ground floor; window rows with sills, lintels and keystones; corner quoins; a cornice with dentils and brackets; a parapet; a brass-framed entrance with doors standing open, canopy, lamps, plaque; the sign band; copper drainpipes; a flag and a water tank on the roof; a real room behind every window (desks, green lamps, chairs, ceiling globes, filing cabinets, a lit back wall). Under it: a riveted red-oxide grillage, lift jacks with pump levers on timber blocks, three ring runways on cribbing with striped steel rollers that roll at half the building's turn, flexible hoses and a lead cable from street mains, the hinged walkway on a curved plank walk.
- **People:** clerks at the front windows (one on the telephone), four operators at switchboards behind the side windows (they plug cords all the way through), the crew (two on lift jacks, one on the push jack), a foreman, walkers on the walkway, three onlookers behind a rope.
- **s1 hook (0 to 5.22):** low wide under the corner looking up at the whole building on its rollers, a worker pumping a jack beside us; down to the striped rollers on "rollers"; up the front to the windows on "six hundred"; rests on a clerk on the phone on "working inside". Pills `11,000 TONS`, `600 INSIDE`.
- **s2 before (5.22 to 13.74, flash, time jump back):** the building on its stone foundation with front steps; wide on the facade and sign; pill `1930`; across to the `NEW HEADQUARTERS` board on "headquarters"; the stake line marching into its wall on "in the way"; the wrecking crane draws its ball back on "knock"; up to the telephone wires on "phones go quiet" (pill `PHONES GO QUIET`). It follows s1 directly because the time changes.
- **s5 the work (26.52 to 30.74, whip):** low along the front: the foreman points on "crew", two men pump the lift jacks and it rises on "lifted", it comes down onto the rollers on "set it on rollers" (dust), the push jack man pumps on "began to push" and the rollers turn. The walkway is not built yet.
- **s7 why (39.45 to 44.08, flash):** at the corner: a plumb bob hangs from the grillage over a measuring board; pill `15 INCHES AN HOUR`; a garden snail on the board overtakes the bob on "snail". A low sun from behind the camera lights the ground under the edge.
- **s9 the door and the turn (47.90 to 58.93, flash):** the walkway swings with the door, two people come down it toward us and one goes in; up high the building turns 90 degrees in a two-second time-lapse (pills `90°`, `ABOUT A MONTH`); down to the side windows, now facing the street, where the operators are still plugging calls (pill `600 PEOPLE`).
- **Dressing (16+):** sidewalks with curbs and fallen leaves, streetcar rails, telephone poles, lamp posts, autumn trees, a hydrant, a mailbox, three 1930 sedans, timber cribs, drums, crates, a tool chest, sawhorses with a rope, the board, the stake line, the crane, city blocks in three layers with water tanks and signs, chimney smoke, the Soldiers' and Sailors' Monument in the haze.
- **Light:** `GOLDEN` turned to az 32, el 30 (az 28, el 36 for s9), so the front and the operators' side are sunlit.

### Boardroom (`places/boardroom.js`), one visit (s3, 13.74 to 22.06, whip)

- **Purpose:** the strange idea and the mockery.
- **Hero prop:** a model of the building on the site plan (`MERIDIAN ST.`, `NEW YORK ST.`, the new tower dashed in red).
- **People:** the architect (glasses, grey hair, moustache) stands behind the model, a nameplate `K. VONNEGUT / ARCHITECT`; three managers sit round the table.
- **Flight:** wide over the table; in to the architect on "Kurt" (pill `KURT VONNEGUT SR.`); he lifts a finger on "said"; shakes his head on "don't knock it down"; turns the model a quarter turn by its corner on "turn it around"; the managers laugh on "laughed"; one spins a dinner plate on "spin" and points at it on "plate".
- **Dressing:** panelled walls with raised panels, a window with curtains and the city, two portraits, a framed map of Indianapolis, a clock, a pendant light, chairs, papers, rolled plans, a carafe and glasses, an ashtray, a telephone, a coffee pot on a tray.
- **Light:** warm room mood with the sun through the window.

### Office (`places/office.js`), two visits

- **Purpose:** the doubter's test, inside the building.
- **Hero prop:** the full coffee cup on its saucer (inked, held), and the window ledge.
- **s4 (22.06 to 26.52, whip):** the manager behind his desk holds the cup, puts it down on "desk", points at it and says "When this spills, we stop"; the typist and clerk look up, the filer shrugs.
- **s6 (30.74 to 39.45, whip):** seated, he stares at the cup while the wall clock races through the morning; close on the flat coffee on "not a ripple" (pill `NOT A RIPPLE`); he takes it to the window ledge; close on it there with the street sliding past outside (pill `STILL NOTHING`); the calendar flips 14 to 20 October on "by the end of the week"; he is back at his desk writing, his back to the cup, on "stopped looking". s4 and s6 are separated by the street (s5).
- **Dressing (12+):** two sash windows with curtains and blinds, radiators, a geranium, the city outside, a partner's desk with lamp, telephone, in-tray, papers and inkwell, a typist's table and typewriter, a clerk's desk with telephone and calculator, a bookcase, three filing cabinets, a wall clock, the calendar, a notice `THE BUILDING WILL BE MOVED / WORK AS USUAL`, a framed picture of the building, a coat stand, a water cooler, a rug, a waste basket, two pendants.
- **Light:** low sun behind the windows, light shafts, warm lamps.

### Cutaway (`places/cutaway.js`), one visit (s8, 44.08 to 47.90, flash)

- **Purpose:** the flexible lines.
- **Hero prop:** the building as a glowing x-ray model a quarter of full size on its runways and rollers, with five glowing lines (water, gas, steam, two phone cables) from mains in the floor to its basement.
- **Flight:** on the mains, the lines short and tight; they grow loops of slack on "longer" (pill `MADE LONGER`), flex on "flexible" (pill `FLEXIBLE`); the camera rises and pulls back as the building turns and the lines pay out on "stretched". An engineer in a lab coat points them out.
- **Light:** the dark navy reveal stage of 005, strong bloom on the glow.

## Finish pass (2026-11-28)

Brought up to the current pipeline: every time literal moved onto the new word times (street.js turn start is now `W.turned - 0.15`, the walkers, the labels, the cue sheet), every flight restaged as push(es) with `pace: 'push'`, joins reduced to hard cuts, two whips (into the boardroom and into the street work) and one white flash (into the cutaway), music and swishes on the new times.

Decisions:
- A place may hold several pushes joined by hard cuts (Ricks Clips cuts inside a scene). New CUT keys in `timing.json`: `s3b` (18.84, boardroom: architect, then the laugh and the plate), `s5b` (29.5: lift jack, then push jack), `s6b` (34.61: the cup on the desk, then the window ledge), `s6c` (37.84: the calendar and the manager back at work), `s9b` (52.14: the walkway, then the turn from above), `s9c` (54.26: the operators). Subjects of a place were on opposite sides of the room or street; two lines in depth beat one pan.
- Street s2 is one push down the right-hand side: board, stake line, crane and wires were moved onto that line (board to x 11, z 17.4; crane to x 22.2; the `1930` pill to the right corner).
- The office calendar moved to x = -0.6, behind the manager's desk, so one push shows both.
- Flightcheck left: shot 0 (street hook) SLIDE 0.46 (the camera rises 4 m while it pushes), shot 1 (street 1930) SLIDE/PAN at 10.8 s (the look moves from the stake line to the crane's ball on "knock", a deliberate move), boardroom laugh SLIDE 0.45 (tilt from his face to the plate on "spin").
- Spatialcheck left, all meant or false alarms: BLOCK at 8.0 s and shots 13 (the aim point is inside the board / the building, so the object hides it by definition), FLOAT of the fountain pen on the blotter (office offset 3000 m, it lies on the desk), FEET of 3 to 8 cm on the swinging walkway and for a walker mid-stride (animation-driven slope), cheering onlookers (jumping).
- Time literals still in the places are moved ones (48.08, 49.37, 51.06, ..., 52.7, 53.1, 55.09), listed with their words: the walkway people and the turn's onlookers on the new times.

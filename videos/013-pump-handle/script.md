# The Doctor Who Blamed a Water Pump

Factwist video 013, remade on 2026-11-26 in the Glossy Toy look (the Painted Cel version and its build files were deleted; `out/final.mp4` is still the old version until the central render replaces it). Format: mocked maker (the doubted expert). Hook formula: the baffling act. 201 words (`voiceover.txt`, script version 2, the former `voiceover.v2.txt`, locked). Narration: the locked Fenrir style (preset `fenrir`), one request. Title is 34 characters.

Status: locked words. Re-paced and finished 2026-11-28 to the current pipeline (`docs/finish-brief.md`): the narration is the house pace (54.34 s from first word to last, video 55.10 s, 1653 frames at 30 fps; the old take was 51.18 s: its times are in `audio/sentence_times.before-repace.json`), every flight re-staged as one push along the lens (`ricks-camera`), cast and props on the ground, joins cut to Ricks Clips' (hard cuts, three whips, one white flash into 1855). `W` and `CUT` in `timing.json` are the word times from `sentence_times.json` moved by `engine/tools/retime.py`. `wordcheck.py` (93.6%): the transcriber writes "collar" for "cholera" (twice), "so ho" for Soho, "debt" for "dead" and "babies" for "baby's"; nobody has listened to check the take says "cholera", "dead" and "baby's" (the last one is the only one that could be a real change of word: the narration may say "babies'").

Decisions made while building (2026-11-28): the door at which Snow asks is **No. 40** (the house behind the pump, the one the reveal's mother lives in), not No. 39, so that the door and the pump share one lens line and the flight needs no swing; the cutaway of the well stands **behind** the model table (x = 0, z = -4.2) instead of beside it, so the reveal is one push over the model onto it; the white flash is kept only for the jump to 1855 (flight 10); whips at 13.18 (map room to street), 29.43 (street to brewery) and 39.2 (workhouse to the cutaway map room); every other join is a hard cut.

## Beats (real times from `sentence_times.json`)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.9 | He asked the parish to take the handle off a water pump, in the middle of a cholera outbreak. | 1 street, the pump |
| Setup and stakes | 4.29 to 13.0 | You see, in 1854, cholera struck Soho in London. Around one street corner, more than five hundred people died in ten days. Doctors blamed bad air. | 2 map room, the model of Soho |
| The odd idea | 13.28 to 19.54 | Doctor John Snow blamed the water. He went house to house with a list of the dead. Nearly all lived near one pump, on Broad Street. | 3 street, door to door |
| Mockery | 19.72 to 23.72 | So he told the parish board to shut it. They didn't believe him. Everyone knew it was the air. | 4 vestry |
| Turn | 24.06 to 29.46 | But the next day, the handle came off anyway. Snow admitted the outbreak was already fading. So he kept looking for proof. | 5 street, the handle comes off |
| Escalation (proof 1) | 29.46 to 34.54 | A brewery near the pump had over seventy workers. They drank beer, not water, and not one died. | 6 brewery |
| Escalation (proof 2) | 34.82 to 39.02 | The workhouse nearby had its own well. Of five hundred and thirty-five people, only five died. | 7 workhouse yard |
| Twist and reveal | 39.36 to 47.82 | Months later, the parish dug beside the well. Less than three feet away sat a leaking cesspool. Into it, a mother had poured the water from her sick baby's nappies. | 8 map room: the cutaway behind the model |
| Denial | 48.2 to 52.28 | The government's health board studied it all, and wrote: we see no reason to adopt this belief. | 9 board of health |
| Last line | 52.5 to 54.34 | They took his advice, but never his reason. | 10 street, the pump with no handle |

`W` keys (the word each is tied to, index in `voiceover.txt` from 0): asked 1, handle 7, pump 11, cholera 17, youSee 19, y1854 22, soho 25, london 27, corner 31, fiveHundred 34, died 37, tenDays 39, doctors 41, badAir 43, doctor 45, snow 47, water 50, house 53, list 58, dead 61, nearly 62, pump2 67, broad 69, told 73, board 76, shut 78, believe 82, everyone 84, air 89, nextDay 92, handle2 95, off 97, admitted 100, fading 105, kept 108, proof 111, brewery 113, seventy 119, beer 123, water2 125, notOne 127, died2 129, workhouse 131, own 135, well 136, n535 138, onlyFive 143, died3 145, months 146, dug 150, well2 153, three 156, feet 157, leaking 161, cesspool 162, mother 166, poured 168, nappies 175, government 177, board2 179, studied 180, wrote 184, noReason 187, adopt 190, belief 192, took 194, advice 196, never 198, reason 200. `CUT.sN` sits in the gap before the first word of flight N: 0.00, 4.11, 13.18, 19.65, 23.89, 29.43, 34.67, 39.20, 48.00, 52.41; end 55.10.

## Rulebook check

- Hook: 19 words, a concrete baffling act ("take the handle off a water pump" in an epidemic), first word at 0.0 s, no intro.
- "You see," opens the setup at 4.0 s; stakes (500 dead in ten days) by 11.3 s.
- Doubters: the doctors' bad air (12.7 s), then the parish board's disbelief (22 s); both documented, the words dramatised.
- Turn at about 25 s (the handle comes off anyway), with the honest catch that the outbreak was already fading.
- Escalation: two proofs, each a picture (beer drinkers, a private well).
- Twist and mechanism reveal in the last third (from 39.4 s of 55.1): the cutaway of the pump, its well and the leaking cesspool beside it, with the drain the mother's pail emptied into.
- Last line: 8 words, ending 0.76 s before the video does. No outro, no call to action.
- 201 words (target 210 to 230; the script was locked short), 55.1 s (54.34 s of speech, about 222 wpm, the house pace): inside the 55 to 70 s target.
- 10 place visits (target 6 to 10), 9 joins (target 8 to 12): 5 hard cuts, 3 whips, 1 flash. Places: street (4 visits), map room (2), vestry, brewery, workhouse, board of health.
- Title: "The Doctor Who Blamed a Water Pump", 34 characters.

## Fact map

Checked 2026-11-26 on the UCLA John Snow site (which reproduces Part 2 of Snow's book) and the earlier version's fact map.

| Claim | Status | Source |
|---|---|---|
| Snow asked the parish (Board of Guardians of St James's), evening of Thursday 7 September 1854; the handle came off the next day | Confirmed | Snow, *On the Mode of Communication of Cholera*, 2nd ed. (1855): "I had an interview with the Board of Guardians of St. James's parish, on the evening of Thursday, 7th September... In consequence of what I said, the handle of the pump was removed on the following day." https://epi-snow.ph.ucla.edu/Stream2_BSPoutbreak_a.html |
| 1854, Soho, London | Confirmed | Same page; outbreak from the night of 31 August |
| More than five hundred died in ten days around one street corner | Confirmed | Snow (1855): "Within two hundred and fifty yards of the spot where Cambridge Street joins Broad Street, there were upwards of five hundred fatal attacks of cholera in ten days." Same page |
| Doctors blamed bad air (miasma) | Confirmed | https://epi-snow.ph.ucla.edu/Stream2_BSPoutbreak_e.html (the Medical Committee rejected Snow; most of the profession explained epidemics by "miasmata") |
| He went house to house with a list of the dead; nearly all lived near the pump | Confirmed | Snow (1855): a list of 83 deaths from the General Register Office; "nearly all the deaths had taken place within a short distance of the pump"; he inquired at the houses. Page a |
| The board did not believe him; the handle came off anyway | Confirmed | Richardson (1858): "The Vestry was incredulous but had the good sense to carry out the advice." Lankester (1866): "not an individual in the parish believed that Snow was right." Page e |
| The outbreak was already fading, and Snow said so | Confirmed | Snow (1855): "the attacks had so far diminished before the use of the water was stopped, that it is impossible to decide whether the well still contained the cholera poison". Page a |
| A brewery near the pump, over seventy workers, none died, they drank beer | Confirmed | Snow (1855): "above seventy workmen employed in the brewery"; none died; Mr Huggins "believes they do not drink water at all". Page a |
| The workhouse had its own well; of 535, only five died | Confirmed | Snow (1855): "out of five hundred and thirty-five inmates only five died of cholera... The workhouse has a pump-well on the premises". Page a |
| Months later the parish dug beside the well; less than three feet away, a leaking cesspool | Confirmed | The Board of Guardians' surveyor (J. York) excavated over several months; report of 1 May 1855: decayed brickwork, the well 2 ft 8 in away, "percolation" into the well; another account says "less than three feet away". Page e |
| A mother had poured the water from her sick baby's nappies into it | Confirmed | Rev H. Whitehead's inquiry (1855): Sarah Lewis, 40 Broad Street, soaked her baby's soiled nappies and emptied the water into the cesspool by the front door. Page e |
| The government's health board wrote "we see no reason to adopt this belief" | Confirmed | General Board of Health, Committee for Scientific Inquiries report (1855), quoted on page a (Summers): "we see no reason to adopt this belief" |

## Left out on purpose

- **"He drew a map and found the pump."** Snow suspected the water first and worked from a death list and house calls; his map came in December 1854. The model in the map room shows the deaths as bars the way his later map did, as a picture of his finding, not as the tool he used in September.
- **"Removing the handle stopped the outbreak."** Not claimed; the script says it was already fading.
- **The total death toll** (616, 574 bars, other counts): sources differ. Only Snow's "upwards of five hundred... in ten days" is used.
- **Whether the handle went back,** when the germ was accepted, the parish committee's own 1855 verdict (which blamed the well on a casting vote): left out (disputed or too long).
- **Names:** Whitehead, York, the Lewis family, Huggins (only on the brewery's sign). The baby's death and her father's illness: left out; no baby and no death is shown on screen.

## Wording to watch

- **"asked the parish" / "told the parish board to shut it":** he advised; he had no power to order. On screen he points and argues; a workman takes the handle off.
- **"more than five hundred people died":** Snow's "fatal attacks" within 250 yards; "around one street corner" stands for the 250 yards. The pill says `500+ DEAD IN 10 DAYS`.
- **"Doctors blamed bad air":** most did, not every doctor.
- **"Months later, the parish dug":** the parish surveyor's excavation, report of 1 May 1855. The pill says `1855`.
- **"Less than three feet":** 2 ft 8 in. Pill `UNDER 3 FEET`.
- **"a mother had poured the water":** Whitehead's finding, which he thought the probable origin; the script does not say it started the outbreak. The quarter-scale figure pours a pail into the drain at No. 40; no baby on screen.
- **"The government's health board... wrote":** the General Board of Health's Committee for Scientific Inquiries, 1855. The page on screen reads "AFTER CAREFUL INQUIRY, WE SEE NO REASON TO ADOPT THIS BELIEF."; the pill `REJECTED` is our summary.
- Dramatised: the vestryman shaking his head at the pump, the guardians laughing, the chairman pointing at "the air", the doctors with handkerchiefs, the matron and the brewers' cheer. Signs `BROAD STREET`, `CAMBRIDGE STREET`, `NOTICE CHOLERA`, `BOARD OF HEALTH · AVOID BAD AIR`, `PARISH OF ST JAMES · BOARD OF GUARDIANS`, `LION BREWERY · HUGGINS & CO`, `ST JAMES'S WORKHOUSE · POLAND STREET`, `GENERAL BOARD OF HEALTH`, `SOHO · 1854`, `40 BROAD STREET` and pills `CHOLERA`, `DR JOHN SNOW`, `BROAD STREET PUMP`, `7 SEPTEMBER 1854`, `SHUT THE PUMP`, `IT'S THE AIR`, `8 SEPTEMBER 1854`, `ALREADY FADING`, `70+ WORKERS`, `BEER, NOT WATER`, `0 DIED`, `OWN WELL`, `535 PEOPLE`, `ONLY 5 DIED`, `LONDON 1854`, `BREWERY · 0`, `WORKHOUSE · 5`, `1855`, `UNDER 3 FEET`, `LEAKING CESSPOOL`, `WELL`, `BOARD OF HEALTH · 1855`, `REJECTED` are set dressing. The model's street plan is simplified, not a survey of Soho.

## Shot list (ten flights, one per place visit, each one push along the lens)

| # | Place | From to (s) | Join in | Depth plan and what happens |
|---|---|---|---|---|
| 1 | Street, the pump | 0.00 to 4.11 | (start) | Camera in from the south at x about 0.5: Snow near, the pump and the woman pumping, the houses far. Snow points at the handle on "handle"; the vestryman shakes his head on "pump"; pill `CHOLERA`. |
| 2 | Map room | 4.11 to 13.18 | cut | From above the table's end the push goes down onto the model (`LONDON 1854`; bars rise from "corner", `500+ DEAD IN 10 DAYS`) and on over it; the two doctors stand beyond it and rise into the top of the frame (green fog, `BAD AIR?`). |
| 3 | Street, door to door | 13.18 to 19.65 | whip | From the pump side, a push toward the door of No. 40 (2 m left of the pump): Snow holds the glass (`DR JOHN SNOW`), walks to the door, knocks, the resident steps out and nods; the camera eases back to take in door and pump (`BROAD STREET PUMP`). |
| 4 | Vestry | 19.65 to 23.89 | cut | From the door along the line: Snow in profile near, five guardians behind him; the push lands on the chairman (`7 SEPTEMBER 1854`, `SHUT THE PUMP`, they shake heads and laugh, `IT'S THE AIR`). |
| 5 | Street, the handle | 23.89 to 29.43 | cut | Push onto the pump from the south: Snow near, workman unbolting, vestryman behind; the handle comes off on "off" (`8 SEPTEMBER 1854`), Snow shrugs (`ALREADY FADING`) and walks off across the frame. |
| 6 | Brewery | 29.43 to 34.67 | whip | From the door past the copper and vats, one push to the trestle: four brewers lift tankards on "beer" (`70+ WORKERS`, `BEER, NOT WATER`), cheer on "not one died" (`0 DIED`); Snow ticks his list at the edge. |
| 7 | Workhouse yard | 34.67 to 39.20 | cut | From the gate: the long front with its windows (`535 PEOPLE`) behind the pump (`OWN WELL`) and the queue; the push ends on the matron and Snow in front (`ONLY 5 DIED`). |
| 8 | Map room, the reveal | 39.20 to 48.00 | whip | Start over the model (`BREWERY · 0`, `WORKHOUSE · 5`) with the quarter-scale cutaway of No. 40 standing far behind it; one push over the table onto the cutaway: the earth front drops on "dug" (`1855`), `UNDER 3 FEET`, `LEAKING CESSPOOL`, `WELL`; the mother pours her pail into the drain. |
| 9 | Board of Health | 48.00 to 52.41 | cut | Push from the door over the officials onto the report on its stand as the conclusion appears line by line; `REJECTED`. |
| 10 | Street, 1855 | 52.41 to 55.10 | flash (the only one: the jump to 1855) | Dusk, lamps lit: the pump with no handle, the handle leaning by the wall; Snow looks at the empty bracket, then at us. |

Street visits 1, 3, 5 and 10 are never back to back. Map room visits 2 and 8 are separated by five other flights. Whips at 13.18, 29.43 and 39.2 (real jumps in space), one flash at 52.41. `flightcheck.mjs` flags no shot.

## Place cards

### Street (`places/street.js`), flights 1, 3, 5, 10

- **Purpose:** the hook, the door-to-door search, the handle coming off, the last line.
- **Hero prop:** the Broad Street pump (`props.js` `makePump`): granite steps, a panelled pedestal with brass bosses and rivets, a fluted column with brass bands, capital, domed cap and brass finial, a name plate, a spout with a brass lip over an iron trough with a brass rim, a chained iron cup, a drain grate, and a handle on a forked bracket that swings, comes off and leans by the wall.
- **People:** Snow (dark frock coat, pale cravat, topper); a vestryman (brown suit, topper, moustache); a woman pumping (flight 1); a resident at No. 40 (flight 3); a workman with a spanner (flight 5).
- **Depth plan:** every street flight comes in from the south along the lens with the actors in line (Snow near, pump middle, house fronts far); flight 3 comes from the pump side toward the door of No. 40 so Snow shows a three-quarter face at the door. People and the cast stand on the pavement (`makeCast` ground, 0.15 m); the hall floor of No. 40 has a sill.
- **Dressing:** foreground: buckets, bollards, the trough, straw in the gutter; midground: terrace houses with sash windows, area railings, fanlit doors with black mourning bows (the only marks of death), shop fronts (`TAILOR`, `BAKER`, `GROCER`, `BOOTMAKER`, `COFFEE ROOM`), gas lamps, a water butt, barrels, crates, a handcart, sacks, window boxes, notices, a broom; background: Cambridge Street, rooftops, chimneys with smoke, a church tower. Setts with puddles, flagged pavements with kerbs, pebbles, weeds.
- **Light:** golden morning (flights 1, 3, 5, the sun turned to the camera side); dusk with lit lamps (flight 10).
- **Labels:** `CHOLERA`, `DR JOHN SNOW`, `BROAD STREET PUMP`, `8 SEPTEMBER 1854`, `ALREADY FADING`.

### Map room (`places/maproom.js`), flights 2 and 8

- **Purpose:** the setup (where, how many, the doctors' theory) and the reveal (the map's evidence, then the cutaway).
- **Hero props:** the glossy model of Soho on a walnut table with a brass edge: streets, about 700 house blocks, Golden Square with trees, the brewery (copper roof), the workhouse (grey stone round a yard, with its own tiny pump), the pump with a glowing ring, and the death bars (black, stacked out from the houses, more the nearer the pump; none at the brewery; five at the workhouse). The cutaway of No. 40 on a navy plinth with a brass trim, at quarter scale: the house front with the bow, the flagged pavement, the pump, the brick well shaft cut in half with lit water, the rising main, the brick cesspool with sludge and a cracked wall, the drain pipe from the grate, an earth front that drops away, a brass caliper, glowing drops along the leak and down the drain.
- **People:** two doctors (flight 2); the mother at quarter scale (flight 8).
- **Dressing:** lamp stands, brass stanchions with a red rope, a framed map `SOHO · 1854`, wall panels, a bookcase, chairs, a side table with ledgers, a globe; green fog (flight 2).
- **Light:** a dark navy showroom, warm key from the front, lamp glows, bloom on the glow parts.

### Vestry (`places/vestry.js`), flight 4

- **Purpose:** the mockery.
- **People:** Snow (no hat), five guardians seated behind the green baize table; the chairman in the middle.
- **Dressing:** two night windows with curtains, a marble fireplace with glowing coals, a clock, candles, the board's name board, two portraits, the parish map, a bookcase, a coat stand and toppers, a long-case clock, a rug, a gasolier, paper stacks, inkwells, a ledger, a quill, a water carafe and glasses.
- **Light:** warm evening room, gas and candle lights.

### Brewery (`places/brewery.js`), flight 6

- **Hero prop:** the riveted copper on its brick base (brass bands, rivet rows, domed lid, vent pipe, gauge glass, red valve wheel, outlet tap, plank walk and rail).
- **People:** four brewers at the trestle with tankards, two at work behind, Snow.
- **Dressing:** two great vats, a rack of casks, a hoist chain and hook, malt sacks, standing casks, crates, a cask on a cradle with a brass tap, tankards, high windows with sun shafts, roof beams, the `LION BREWERY` sign; steam.

### Workhouse yard (`places/workhouse.js`), flight 7

- **Hero prop:** the workhouse's own pump (the same pattern, grey-blue, plate `WORKHOUSE`).
- **People:** an inmate pumping, three queuing with buckets, the matron with a ledger, Snow.
- **Dressing:** the long pale-brick front with three floors of windows, sign and clock, yard walls and an iron gate, a bell, a washing line with sheets, benches, barrels, a water butt, a handcart, buckets, crates, sacks, rooftops and chimney smoke beyond.

### Board of Health (`places/board.js`), flight 9

- **People:** the chairman (seated, writing), an official with a stack of reports, an official with Snow's book.
- **Dressing:** a tall window with a light shaft, a fireplace, candlesticks, a clock, the board's name, a map of London, two bookcases, a globe, a coat stand, a rug, paper stacks on the floor, a side table with a cup and an ink pad, the partners' desk, inkwell, pen, candle, paper stacks, a minute book, the report on its reading stand.
- **Light:** cool daylight from the window, a warm fill.

## Physics and space (spatialcheck.mjs), 2026-11-28

Left on purpose: the brewers' feet 3 to 5 cm above the floor at 33.95 to 34.2 s (the cheer hop on "not one died"). Marked `userData.floats` (hung or fixed to something): the rope between the map-room posts, the hoist chain and hook, the cask's tap, the workhouse clock and bell. The workman's one-sample FEET finding is described in the report.

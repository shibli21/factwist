# Why 21 Elephants Crossed the Brooklyn Bridge

Factwist video 014, remade in the Glossy Toy look on 2026-11-26 from scratch (the earlier Painted Cel build was deleted; only the facts of its old `script.md` were reused). Format: mocked maker (the distrusted bridge). Hook formula: the baffling act. 212 words (`voiceover.txt`, script version 2, the former `voiceover.v2.txt`). Narration: the locked Fenrir style (preset `fenrir`). Title is 44 characters.

Narration: the Fenrir style, second take (the first said "set off for Manhattan"); slowed to 222 wpm by `narrate.py` (2026-11-28 repace): 57.65 s of speech, video length 58.15 s (1744 frames at 30 fps). The earlier times are in `audio/sentence_times.before-repace.json`; every `W` and `CUT` was moved by `engine/tools/retime.py`. `wordcheck.py` finds only transcriber differences ("20 1" for 21, "here's", "5 ,000", "150"); no word of the script is missing or changed.

Status: words, narration and timing locked. Phase 1 was built on estimated times (218 wpm); phase 2 put in the real word times from `sentence_times.json` (below).

**Word check:** the first take said "set off **for** Manhattan"; the orchestrator had one new take made, which says "from Manhattan" (checked by the orchestrator). Its `base.en` transcript still shows "Here's why" (script: "Here is why"), "each bundle" (script: "each a bundle"), "planted about" (script: "planned it about") and "Then the supplier" (script: "Then a supplier"); in the first take `small.en` heard "each a bundle" correctly where `base.en` did not, so some of these may be the transcriber. Nobody has listened to the take.

## Beats (real times from `sentence_times.json`)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.28 | He marched twenty-one elephants across the Brooklyn Bridge, to prove it would not fall. | 1 promenade, night 1884 |
| Setup | 3.72 to 7.66 | You see, in May 1883, New York opened the longest suspension bridge in the world. | 2 the river, May 1883 |
| Stakes | 8.08 to 9.40 | Many people did not trust it. | 2 the Fulton ferry |
| False alarm | 9.68 to 17.44 | Six days later, a holiday crowd packed the bridge stairs. A woman fell. Someone screamed that the bridge was falling. In the crush to get off, twelve people died. | 3 the stairs |
| Turn | 17.86 to 19.64 | The bridge itself was fine. But the fear stayed. | 3 up to the tower |
| Mockery | 19.96 to 24.80 | Showman P. T. Barnum offered to walk his star elephant across. He was turned down. A circus stunt, on a bridge? | 4 the office |
| Escalation | 25.24 to 35.76 | A year later, the answer was yes. On the night of May 17, 1884, twenty-one elephants and seventeen camels set off from Manhattan. Thousands watched. At the back came Jumbo, Barnum's giant star. | 4 office, 5 promenade |
| Payoff | 36.14 to 41.44 | The crowd held its breath. Nothing broke. It was great advertising for the circus. But the bridge really was that strong. | 5 promenade, up to the cable |
| Reveal | 41.86 to 54.92 | Here is why. It hangs from four main cables, each a bundle of more than five thousand steel wires. Its designer planned it about six times as strong as it needed to be. Then a supplier was caught slipping in bad wire. So the builders added about one hundred and fifty wires to every cable. | 6 reveal model and cable, 7 reveal 1878 |
| Last line | 55.28 to 57.65 | The bridge was never the danger. The panic was. | 8 promenade, up and away |

## Rulebook check

- Hook: 14 words, a concrete baffling act, first word at 0.0 s, no intro.
- "You see," opens the setup (3.70 s). Stakes ("Many people did not trust it") by 9.4 s.
- False alarm with a real disaster (the crush, 9.7 to 17.4 s); mockery by the bridge company ("A circus stunt, on a bridge?", dramatised, 23.7 s).
- Payoff: nothing breaks under Jumbo (37.2 s). Mechanism reveal from 41.6 s of 57.8 (72% in), 13 s long; the last line ends 0.8 s before the video.
- 212 words, 57.8 s (target 55 to 70), about 223 wpm (a little above the 215 to 220 house pace; the take is locked).
- 8 place visits (target 6 to 10), 7 joins. Two back-to-back pairs share a place because the time jumps (opening day, then six days later; the design, then 1878).
- Title: "Why 21 Elephants Crossed the Brooklyn Bridge", 44 characters.

## Fact map

The fact map of the earlier version was rechecked against the new words; the History.com and Linda Hall Library pages were fetched again on 2026-11-26.

| Claim | Status | Source |
|---|---|---|
| The bridge opened on 24 May 1883 | Confirmed | ASCE https://www.asce.org/about-civil-engineering/history-and-heritage/historic-landmarks/brooklyn-bridge ; Wikipedia https://en.wikipedia.org/wiki/Brooklyn_Bridge |
| Longest suspension bridge in the world when it opened | Confirmed | NYC DOT https://www.nyc.gov/html/dot/html/infrastructure/brooklyn-bridge.shtml ; ASCE |
| Many people doubted the bridge was safe | Confirmed | History.com https://www.history.com/articles/brooklyn-bridge-elephant-procession-p-t-barnum-jumbo-1884 |
| 30 May 1883 (six days after opening, Decoration Day): a crowd on a stairway at the bridge, a woman fell, a scream that the bridge was falling, a crush; 12 dead | Confirmed | History.com ("left 12 dead", fetched 2026-11-26); Wikipedia https://en.wikipedia.org/wiki/Brooklyn_Bridge_stampede |
| The bridge itself was not damaged or failing | Confirmed | Same sources |
| Barnum offered to parade Jumbo across and was turned down | Confirmed | History.com (his first offer "was turned down"; after the disaster the company reconsidered) |
| Evening of 17 May 1884: 21 elephants and 17 camels crossed from Manhattan | Confirmed | History.com (fetched 2026-11-26); Britannica https://www.britannica.com/topic/Ringling-Bros-and-Barnum-and-Bailey-Circus ; CBC https://www.cbc.ca/natureofthings/features/jumbos-stroll-over-new-yorks-brooklyn-bridge |
| Jumbo at the back | Confirmed, one dissent | History.com ("with Jumbo bringing up the rear") |
| Thousands watched | Confirmed | History.com ("thousands of spectators") |
| It was advertising for the circus | Confirmed | AOL / History retelling https://www.aol.com/lifestyle/did-21-elephants-really-stress-153337067.html |
| Four main cables, each of more than 5,000 steel wires | Confirmed | ASCE ("over 5,000"); Wikipedia (5,282) |
| Its designer (John Roebling) planned it about six times as strong as needed | Confirmed, range noted | Wikipedia (six to eight times); Structure magazine https://www.structuremag.org/article/brooklyn-bridge-part-2/ (cable safety factor 6) |
| A supplier was caught slipping in bad wire | Confirmed | Linda Hall Library https://www.lindahall.org/about/news/scientist-of-the-day/washington-a-roebling/ ("fraudulently substituted reels of defective wire", fetched 2026-11-26) |
| About 150 wires were added to every cable | Confirmed | Linda Hall Library ("add 150 wires to each of the four suspension cables") |

## Left out on purpose

- The exact wire count (5,282 or 5,434) and the safety factor after the fraud (four or five, sources differ).
- The diagonal stays as a fact in the words (they are drawn in every bridge picture and glow in the reveal).
- J. Lloyd Haigh's name; Emily Roebling's work; John Roebling's death in 1869 and Washington Roebling's illness.
- The 5,000 dollar toll Barnum offered (some say toll, some say fee); the injured in the crush; the time the parade started.

## Wording to watch

- "He marched": Barnum arranged the crossing; no source says he walked with the animals. The picture shows him standing by the railing waving them on, never leading.
- "to prove it would not fall": the stated purpose; it was also publicity, which the narration says.
- "Someone screamed that the bridge was falling": who screamed is not known; the man in a cap is dramatised, and so is the pill `IT'S FALLING!`.
- "He was turned down": History.com alone; who refused and how is not known. The office, the official, the `NO` and `YES` cards and the calendar are dramatised.
- "A year later": the crossing was a week short of a year after the opening.
- "Its designer": John Roebling (pill `JOHN ROEBLING`). "the builders added" stands for Washington Roebling's decision.
- "Then a supplier was caught": in 1878, during cable spinning, before the opening; the reveal's second flight carries a `1878` pill so it is not read as after the elephants.
- The six blocks (`NEEDED`, `ABOUT 6x`) and the ring of 150 bright wires are diagrams, not drawings of the real cable.
- The span is shortened for the toy world, and the camels and elephants are spaced closer than they walked.

## Place cards

### 1. Promenade (flights 1, 5, 8), the night of 17 May 1884
- Purpose: the hook, the parade and its payoff, the last line. Hero prop: the bridge (`bridge.js`): granite towers with pointed arches, arch rings, keystones, pilasters, blind lancets, cornice, steel saddles with brass rivets; four main cables with cable bands; suspenders; the diagonal stays; lattice trusses; plank promenade, iron railing, lamp posts with globes; anchorages and arched approach viaducts. 21 elephants (kit `makeElephant`, some with blankets and caps), 17 camels, Jumbo (bigger, big ears, red blanket).
- People: Barnum (topper, plum suit) waves on "marched" and points up at the cables on "prove" (flight 1); in flight 5 he points at Jumbo on "giant", gasps on "held", cheers on "broke", waves on "advertising". About 60 New Yorkers on the railings cheer and wave on "thousands", look at Jumbo worried on "held", cheer on "broke"; a distant crowd of small figures on the far promenade, both roadways and both quays.
- Flight 1: low by Barnum, the head of the line coming out of the tower's arch. Flight 5: high and wide on "May 17", down over the last elephants and the camels, along the line over the crowd, low on Jumbo, high over Barnum and the crowd, low on Jumbo's feet ("nothing broke"), back to the circus banner, up the suspenders to the cables and the tower. Flight 8: up and away over the river.
- Layers: railing crowd and lamps; the parade; towers, cables and the lit cities of Manhattan and Brooklyn. Light: a bright moonlit night (custom `NIGHT`, sun turned per flight), lamp globes and windows glowing.
- Labels: `21 ELEPHANTS`, `MAY 17, 1884`, `21 ELEPHANTS`, `17 CAMELS`, `FROM MANHATTAN`, `JUMBO`, `NOTHING BROKE`. Sign: `P. T. BARNUM'S GREATEST SHOW ON EARTH`.

### 2. Manhattan by day (flights 2 and 3), May 1883
- Purpose: the opening, the doubt, the crush. The same bridge with flags on the towers, the river with steamers, schooners and tugs, wharves, both cities with church spires.
- Flight 2 (24 May): the Manhattan tower (`MAY 1883`), a pan along the main span (`LONGEST IN THE WORLD`), down to the bow of a Fulton ferry: a man points back at the bridge and shakes his head on "many", a woman looks up worried, a man in a topper shrugs on "trust".
- Flight 3 (30 May, six days later: a time jump in the same place): the foot of the wooden stairs under a `DECORATION DAY` banner (`MAY 30, 1883`); up over the packed crowd; a woman falls on "fell"; the man above her flinches with his arms up and shouts on "screamed" (`IT'S FALLING!`); the crowd turns; the crush on "crush" (everyone shuffles down and flinches, three hats tumble down the steps); `12 DIED` while the camera rises away (no one on the ground is shown); up to the tower standing in the sun (`THE BRIDGE: FINE`); two people at the top of the stairs, afraid, on "fear".
- Dressing: gas lamps, a news kiosk, two carts, barrels, crates, a hydrant, benches, posters, bunting, flags, the queue on the approach, the plaza crowd. Light: golden sun turned to light the faces.

### 3. Office (flight 4), 1883 to 1884 (dramatised)
- Barnum sweeps his hat on "showman" (`P. T. BARNUM`), points at his Jumbo poster on "offered" and talks; the official shakes his head and holds up `NO` on "turned"; he laughs on "circus stunt"; the calendar page flips from 1883 to 1884 on "a year later"; he holds the card up again, turns it to `YES` and nods; Barnum cheers.
- Dressing: desk with an oil lamp, inkwell, pen, papers, tray and a rolled plan; swivel and side chairs; bookcase; two filing cabinets; wall clock; a framed drawing of the bridge; a portrait; coat stand; rug; globe on a side table; waste basket; a `BRIDGE TRUSTEES` plate; the sash window with the bridge and the city outside.

### 4. Reveal (flights 6 and 7)
- Flight 6: a glowing x-ray model of the bridge with a toy elephant on its deck; points of light run from the deck up the cables to the towers; the four cables light one by one (`4 MAIN CABLES`); the cut end of a giant cable, 19 strands of about 5,100 wires (`5,000+ STEEL WIRES`); a stack of blocks: one blue (`NEEDED`) then five gold (`JOHN ROEBLING`, `ABOUT 6x`).
- Flight 7 (1878, a time jump in the same place): a supplier rolls in a reel of wire and is caught by an inspector who points and shakes his head (`1878`, `BAD WIRE`); about 140 wires in the cable's end turn red (`BAD WIRE`); a ring of 150 bright wires clicks in round it (`+150 WIRES`).

## Camera and joins, restaged 2026-11-28 (finish brief)

Joins: hard cuts at s2, s3, s4, s7 and s8; one whip at s5 (the office to the parade, a jump in space; a swish); one white flash at s6 (into the reveal, silent). One continuous flight per place visit (8 visits, 8 shots, no `CUT` key inside a place).

`flightcheck.mjs` after the restage (turn max in degrees a second / sideways slide p90 in frame widths a second; the limits are 45 and 0.35): flight 1 1 / 0.03; 2 (ferry) 9 / 0.35; 3 (stairs) 22 / 1.03; 4 (office) 16 / 0.53; 5 (parade) 24 / 0.66; 6 (cables) 77 / 2.0; 7 (1878) 10 / 0.66; 8 (last line) 0 / 0. Flagged moves left, each deliberate:
- Flight 3 (stairs), 16.6 to 18.4 s: the camera rises from the crowd to the top of the stairs ("the bridge was fine, but the fear stayed"); the aim climbs 6 m in 1.5 s.
- Flight 4 (office): close shots (3 to 4 m) of the official, the calendar and Barnum; the aim moves 0.3 to 0.5 m between beats, which reads as about 0.5 widths a second at that range.
- Flight 5 (parade), 38 to 40.6 s: the rise from Jumbo's feet up the suspenders to the cable.
- Flight 6 (reveal), 42.7 to 45 s: the 9 m move from the x-ray model, up and over the cut cable, to its cut end (two separate props of the showroom), given 2.3 s; it reads as a quick truck, and the turn peaks (77) as the camera settles in 4 m from the cut face.
- Flight 7 (1878): sideways p90 0.66 while the camera passes the reel and the two men on its way to the cable end.

Re-staging done: flight 2 is one push along a line (far out on the water behind the ferry, the Manhattan tower and the span dead ahead, in to the bow; the ferry now steams at z = 30 so the bridge is beside its line and the `LONGEST IN THE WORLD` pill moved to the span by the tower); flight 3 looks up the stairs along +x (crowd, top of the stairs, tower beyond) instead of swinging to the tower; the office calendar moved to x = 0.9 on the wall right behind the official so one push reaches the official, the calendar and the card (the plan moved to x = 2.45); the 1878 tableau is turned a quarter (`tw`, `TG` in `reveal.js`) so the supplier, the inspector and the reel stand on the same line as the cable end (flight 7 used to swing 90 degrees); flight 8 is a pure pull-back along one line.

`spatialcheck.mjs`: findings left are meant or negligible: the woman falling (26 cm, 12.8 s); the crush on the stairs (3 to 18 cm for a moment, people shuffling down steps); the blocks that drop in (13 to 16 cm, 47 to 48 s); the toy elephant on the model's glass deck (33 cm over the sheet below, 43.9 s); a few elephants and people 3 cm over the plank mid-stride. The crowd and Barnum stand 3.5 cm lower than the deck so their soles meet it.

# The Railway That Floats on a Swamp

Factwist video 004, remade from scratch in the Glossy Toy look on 2026-11-26 (the first version, in the Painted Cel look, is in git history). Format: mocked maker (old engineering, a doubted expert). Hook formula: the baffling act ("He laid a railway across a bog too soft for a man to stand on."), then "You see,". 216 words. Narration: the Fenrir style (preset `fenrir`), 59.5 s, about 218 words a minute. Video length: 60.0 s (1800 frames at 30 fps). Title is 34 characters.

Status: script locked (the former `voiceover.v2.txt`), narration locked (`audio/voiceover.raw.wav`), timing locked (`timing.json`). The picture and the cue sheet are built; the full render is queued centrally.

## Beats (real times from `sentence_times.json`)

| Shot | Time | Beat | Line | Place |
|---|---|---|---|---|
| 1 | 0:00.0 | Hook | He laid a railway across a bog too soft for a man to stand on. | Moss, the finished line |
| 2 | 0:03.3 | Setup | You see, in 1825, builders planned a railway between Liverpool and Manchester. | Committee room, the map |
| 3 | 0:07.6 | Stakes | Right in the way sat Chat Moss, miles of wet peat, thirty feet deep in places. One surveyor slipped off a plank and nearly vanished. | Moss, the bog edge |
| 4 | 0:14.7 | Mockery | In Parliament, rival engineer Francis Giles mocked the plan. No engineer in his senses, he said, would go through Chat Moss. You would have to dig to the bottom. | Committee room |
| 5 | 0:22.6 | Escalation | George Stephenson started anyway. For weeks, crews tipped earth into the moss. Wagon after wagon sank out of sight. The line did not rise an inch. Giles had been right, people said. | Moss, the bank head |
| 6 | 0:31.1 | Low point | Worried directors met on the bog itself, ready to quit. Stephenson told his men to keep going. | Moss, the board meeting |
| 7 | 0:35.2 | Payoff | Then, in January 1830, his locomotive Rocket rolled straight across. Giles had said the crossing would cost two hundred and seventy thousand pounds. It cost twenty-eight thousand. | The crossing |
| 8 | 0:43.9 | Reveal | Here is how. Stephenson never tried to reach the bottom. Workers wove heather, branches and wooden hurdles into a wide mat, then laid gravel and rails on top. Like a snowshoe, the mat spread the train's weight across the soft peat. The railway floats. | The cut-open bog |
| 9 | 0:55.4 | Last line | Nearly two hundred years later, the bog that couldn't hold a man still carries trains. | The line today |

## Rulebook check

- Hook: a concrete baffling act, first word at 0.0 s, no intro; "You see," at 3.4 s.
- Doubter: Francis Giles in Parliament (real evidence, 1825), then the locals' "Giles had been right".
- Escalation: weeks of tipped spoil sinking; the directors ready to quit (real board meeting on the Moss).
- Payoff at 0:35 (Rocket crosses) with Giles's own estimate set against the real cost.
- Mechanism reveal in the last quarter (0:44 to 0:55), inside the world: a cut-open slice of the bog.
- Last line flips the hook (too soft for a man, still carries trains). No outro.
- 216 words, 60.0 s, 9 place visits, 8 joins.

## Fact map

Checked on 2026-11-26 against Samuel Smiles's text (downloaded from the Project Gutenberg mirror) and Wikipedia.

| Claim | Status | Sources |
|---|---|---|
| A Liverpool and Manchester railway was planned in 1825; the bill went to Parliament that year (rejected, passed in 1826) | Confirmed | Wikipedia, "Liverpool and Manchester Railway" (https://en.wikipedia.org/wiki/Liverpool_and_Manchester_Railway): "A bill was drafted in 1825 to Parliament"; "The first bill was rejected but the second passed" |
| Chat Moss lay on the route; about 4 to 4.75 miles across | Confirmed | Wikipedia L&MR ("the 4 3/4-mile crossing of Chat Moss"); Smiles, *Lives of the Engineers: George and Robert Stephenson* (Gutenberg #27710, https://www.gutenberg.org/ebooks/27710), Ch. X ("four miles through Chat Moss") |
| Peat about 30 feet deep in places | Confirmed | Wikipedia, "Chat Moss" (https://en.wikipedia.org/wiki/Chat_Moss): "The depth of peat ranges from 24 to 30 feet (7 to 9 m)" |
| A man on the line slipped off a plank and nearly disappeared | Confirmed (he was the resident engineer, John Dixon, July 1826) | Smiles Ch. X: "the new resident ... slipped off the plank on which he walked, and sank to his knees in the bog ... he might have disappeared altogether, but for the workmen" |
| Francis Giles told Parliament: "No engineer in his senses would go through Chat Moss" and the line could not be made "without going to the bottom of the Moss" | Confirmed | Smiles Ch. X, quoting the 1825 evidence |
| Giles's estimate for Chat Moss: about £270,000 | Confirmed | Smiles Ch. X: "My estimate for the whole cutting and embankment over Chat Moss is £270,000 nearly" |
| For weeks the filling sank out of sight without making a bank | Confirmed | Smiles Ch. X: "the stuff broke through the heathery surface of the bog and sank out of sight ... for weeks the filling was continued without any visible embankment having been made" |
| The directors held a board meeting on Chat Moss to decide whether to go on; Stephenson went on | Confirmed | Smiles Ch. X (Stephenson's own account): "a board meeting was held on Chat Moss to decide whether I should proceed any further ... There was no help for it, however, but to go on" |
| Heather, branches and hurdles under gravel, sleepers and rails | Confirmed | Smiles Ch. X: "branches of trees and hedge-cuttings ... rude gates or hurdles, some 8 or 9 feet long by 4 feet wide, interwoven with heather ... upon this floating bed was spread a thin layer of gravel, on which the sleepers, chairs, and rails were laid" |
| The wide bed spreads the load, like a raft; a "floating road" | Confirmed | Smiles Ch. X ("extension of the bearing surface"; "his floating road ... something like an elongated raft") |
| Rocket crossed with a train in January 1830 | Confirmed, with a date to watch | Smiles Ch. X: "The road across Chat Moss was finished by the 1st January, 1830, when the first experimental train of passengers passed over it, drawn by the 'Rocket'". Wikipedia L&MR gives 28 December 1829 for Rocket's first run over the line |
| The crossing cost £28,000 | Confirmed | Smiles Ch. X: "The total cost of forming the line over the Moss was £28,000, whereas Mr. Giles's estimate was £270,000!" |
| The line is still in use | Confirmed | Wikipedia "Chat Moss": "the line is still in use today" |

## Left out on purpose

- **John Dixon's and Joseph Locke's names**, and Robert Stannard (who advised on the mat): kept to two named men, Stephenson and Giles. Dixon is the man who slips in shot 3 ("one surveyor"); Locke kneels to help him.
- **The tar-barrel drains** (Smiles): cut for length; the drains beside the line in shot 7 carry no label.
- **The 1825 bill's defeat** and Stephenson's own bad survey: too much parliamentary detail for a minute.
- **The exact crossing length** (4 or 4 3/4 miles) and Blackpool Hole's depth: "miles" and "thirty feet in places" stay inside every source.
- **28 December 1829 vs 1 January 1830**: the script says "January 1830" (Smiles); see below.

## Wording to watch

- **"One surveyor"**: Dixon was the resident engineer, not a surveyor; he was walking the staked line on his first inspection. A fair plain-words description, not exact.
- **"In Parliament"**: Giles gave evidence to the Commons committee on the 1825 bill.
- **"You would have to dig to the bottom"** paraphrases Giles's "cannot be safely made ... without going to the bottom of the Moss".
- **"The line did not rise an inch"** dramatises Smiles's "without any visible embankment having been made".
- **"Giles had been right, people said"** is a dramatised chorus (Smiles reports locals and coach drivers saying the work was impossible).
- **"In January 1830 ... Rocket rolled straight across"**: Smiles dates it 1 January 1830; Wikipedia gives 28 December 1829 for Rocket's first trip over the line. Not changed (the script is locked); both are within days.
- **"Like a snowshoe"** is our analogy; Smiles compares the road to a raft and a water-bed. The man on board "pattens" in the reveal is from Smiles (the engineers walked the moss on boards tied to their feet).
- Pills and signs (`1825`, `LIVERPOOL`, `MANCHESTER`, `CHAT MOSS`, `30 FT DEEP`, `FRANCIS GILES`, `IMPOSSIBLE`, `DIG TO THE BOTTOM`, `NOT AN INCH`, `READY TO QUIT`, `KEEP GOING`, `JANUARY 1830`, `ROCKET`, `GILES: £270,000`, `ACTUAL: £28,000`, `30 FT OF PEAT`, `THE BOTTOM`, `HEATHER`, `BRANCHES`, `HURDLES`, `GRAVEL`, `RAILS`, `LIKE A SNOWSHOE`, `WEIGHT SPREAD WIDE`, `IT FLOATS`, `NEARLY 200 YEARS LATER`, `STILL FLOATING`, `BOARD MEETING`, the map) are set dressing; Rocket's name plate is set dressing (the real engine had none).

## Places (one card each)

### Moss (`places/moss.js`): shots 1, 3, 5, 6
- **Purpose**: the bog itself, in four spots far apart on one moss (only the one on screen is drawn).
- **Hero prop**: the floating line (heather mat, gravel, sleepers, iron chairs and rails); at the bank head, three tip wagons (iron wheels with brass hubs, tipping plank boxes, iron bands).
- **Shot 1 (0.00 to 3.31)**: Stephenson stands on his line, hands on hips, smug. A navvy with a spade walks off the mat (0.85) and sinks to the knees on "soft" (1.74), flailing; Stephenson looks and points at him (2.05). Flight: low over the moss toward the two, ending close. Pill `TOO SOFT`.
- **Shot 3 (7.55 to 14.74)**: the `CHAT MOSS` sign in the foreground on "Chat Moss"; a navvy behind the rod pushes it into the peat, lets go once it is below his waist and looks up at us wide-eyed as it goes on sinking until it is gone (9.95 to 11.4), pill `30 FT DEEP` on "30"; Dixon walks the planks toward us, steps off on "slipped" and sinks, deeper on "nearly vanished"; Locke runs down the plank behind him, kneels and reaches for him (both faces to camera). Flight: high and wide, down past the sign, round the prober, to the plank.
- **Shot 5 (22.55 to 31.09)**: Stephenson at the bank head points out into the bog on "started", his face turned to the camera side; three navvies push wagons to the head; they tip on 24.95, 26.6, 27.15; the spoil splashes onto the moss and sinks; the striped level staff in the bog does not move (pill `NOT AN INCH` on "rise", the aim held on the staff); two locals laugh and point on "Giles had been right". Flight: on Stephenson, back and up over the tracks, low to the sinking spoil, the staff, then across to the locals. Back to back with shot 6 in the same place because the time jumps (weeks later, a board meeting).
- **Shot 6 (31.09 to 35.24)**: four directors in toppers sit round a green-clothed table on a plank deck; worried; the chairman shrugs on "ready", others shake their heads or facepalm (pill `READY TO QUIT`); Stephenson, beside the table, watches his two navvies the whole time (every look at the directors would be a back to camera), bangs the table twice (33.86, 34.2) and points to the works on "keep going" (pill `KEEP GOING`); the two navvies walk back to work. Flight: from front right, swinging left round the table so his face and the directors' both read.
- **Dressing** (each spot): fore: heather hummocks, cotton grass, pools, spades, barrows, tar barrels, heather bundles, hurdles, turf stacks; mid: survey pegs with flags, the sign, the level tripod, lamp pole, the staff; back: navvies' huts with smoking stovepipes, birch scrub, a low wooded rise in the haze.
- **Light**: `MOOD.GOLDEN`, sun turned per shot with `sunAt`.

### Committee room (`places/room.js`): shots 2, 4
- **Purpose**: 1825: the plan, then Giles's mockery.
- **Hero prop**: the map on the table (our own drawing: Mersey, Irwell, the brown Chat Moss blot), toy towns for Liverpool (with a ship) and Manchester (with a mill chimney), pins, and a red line drawn from Liverpool to Manchester straight over the moss as the words run.
- **Shot 2 (3.31 to 7.55)**: Stephenson leans over the map from the far side and points along the line as it is drawn; pills `1825`, `LIVERPOOL`, `MANCHESTER`. Flight: from low over Liverpool, up and back to see him, down to the blot.
- **Shot 4 (14.74 to 22.55)**: four members sit across the table; Giles stands at the end, laughs on "mocked", points at the map on "No engineer", shakes his head on "senses", taps his easel drawing (a section down to the `BOTTOM`) on "dig ... bottom"; he speaks to the house (towards the camera), never turning to the members behind him; the members laugh and nod; Stephenson sits at the far end, stern. Flight: wide on the room, then held on Giles from his name to "bottom" with the nearest member beside him. Pills `FRANCIS GILES`, `IMPOSSIBLE`, `DIG TO THE BOTTOM`.
- **Dressing**: two sash windows with curtains and a stone frontage outside, panelled wainscot, cornice, two gilt portraits, bookcase, wall clock, fireplace with a fire, candle chandelier, rug, long table, five chairs, inkwells and quills, paper stacks, candlesticks with smoke wisps, water jug, rolled plan, easel.
- **Light**: a warm room mood with the sun through the windows behind the table, a chandelier light and the fire.

### The crossing (`places/crossing.js`): shot 7
- **Purpose**: January 1830, the payoff.
- **Hero prop**: Rocket (`rocket.js`): yellow boiler with brass bands and rivets, white chimney with a black crown, brass safety-valve dome and spring balance, copper firebox with a glowing door, two inclined cylinders with brass bands, piston rods, crossheads and connecting rods worked from the wheel turn, twelve-spoke drivers with brass hubs and crank bosses, buffer beam, handrails, steam and exhaust pipes, name plate; a tender with a water cask and coal; an open maroon carriage.
- **Acting**: Stephenson on the footplate waves and laughs on "Rocket"; the driver at the regulator; four directors in the carriage laugh and wave on "across"; a crowd of eight on a plank stand cheers or waves as the engine passes each of them.
- **Flight**: rides alongside the train (front three-quarter, the footplate, the carriage), then rises over the moss while `GILES: £270,000` and `ACTUAL: £28,000` come up. Pills `JANUARY 1830`, `ROCKET`.
- **Dressing**: drains either side, mileposts, survey pegs, the sign, tar barrels, a hut, turf stack, bunting on poles, birches, pools, heather, cotton grass. Smoke trail, valve steam, cylinder puffs, glints on the brass.
- **Light**: `MOOD.GOLDEN`, low winter sun.

### The cut-open bog (`places/reveal.js`): shot 8
- **Purpose**: the mechanism.
- **Hero prop**: a 60 m slice of Chat Moss cut open on a dark stage like a museum diorama: living moss on top, 9 m of layered peat with buried wood and water pockets, the clay below, a navy plinth with brass trim, a brass depth rule.
- **Acting and events**: a glowing dashed line runs down the face to a red cross at the bottom (pills `30 FT OF PEAT`, `THE BOTTOM`); the mat goes down layer by layer, each from the left: heather, branches dropping in, woven hurdles dropping in (pills on their words), then gravel, sleepers and rails; one navvy kneels on the far side of the mat, gives the edge two blows and looks up at us, one puts down a heather bundle; a navvy on board pattens on bare moss, arrows under his boards (`LIKE A SNOWSHOE`); Rocket rolls on and stops; big gold arrows at its wheels, then a wide fan of small blue arrows on the cut face (`WEIGHT SPREAD WIDE`); the whole line bobs on "floats" (`IT FLOATS`).
- **Flight**: wide on the whole face, down it to the bottom, up to the workers on the surface, along the layers, to the patten man, to the train and the arrows, pulling out.
- **Light**: a dark showroom mood with a warm key; the arrows glow for the bloom.

### Today (`places/today.js`): shot 9
- **Purpose**: the last line.
- **Hero prop**: a two-car electric train (white, blue band, yellow cabs, pantograph, bogies) on concrete sleepers under wide portal masts.
- **Acting**: a walker on the boardwalk watches the train come (towards the camera), looks down at the moss on "hold a man", waves at the passing cars on "carries".
- **Flight**: low by the boardwalk on the side the train comes from, the walker just right of centre; the train sweeps in behind him on "trains". Pills `NEARLY 200 YEARS LATER`, `STILL FLOATING`.
- **Dressing**: boardwalk, green `CHAT MOSS / RAILWAY SINCE 1830` sign, fence, drains, birches, pools, heather, cotton grass, wires.
- **Light**: `MOOD.DAY`.

## Finish pass (2026-11-28): re-paced narration, push camera

Narration re-paced to 222 wpm; every `W`/`CUT` moved by `engine/tools/retime.py` and every time literal in `places/*.js` and `sounds.py` moved with the same mapping (shifts were under 0.3 s). Joins: whip only on the three jumps in space (into the room at 3.4 s, onto the bog at 22.6 s, into the line today at 55.4 s, each with a swish); hard cuts at 7.6, 14.8, 31.0 and 43.8 s; one white flash (into Rocket, 35.2 s, silent).

Place cards (depth plan, all with `pace: 'push'`):
- Moss, hook: navvy sinks beside the float line; one push along the line.
- Moss, Chat Moss (7.6 to 14.8): one push down the planks: sign (left, near), probing rod beside the planks (middle, landing 11.3 s), Dixon slipping off the planks (far, landing 13.3 s). Rod moved to the planks' edge, sign moved onto the line.
- Room, plan: pull up and back over the map, landing on Liverpool and Manchester.
- Room, Giles: starts already near Giles; pushes to the board on "dig".
- Moss, tip (22.6 to 31.0): one push down the line of the three spoil piles (near to far), landing on Stephenson ("anyway"), the tips (25.0), the staff (28.3, NOT AN INCH) and the laughing locals beyond it (30.4). Stephenson and the locals moved onto that line.
- Moss, board: unchanged push.
- Crossing: the camera no longer rides with the train; it stays by the line and pushes in while Rocket crosses the still frame (the loco now starts at x = -9.5 so it enters about 2 s in), then lifts to the two sums. Labels anchored in the world.
- Reveal: one push at the cut face on one line (bottom, mat, snowshoe man, loco); snowshoe man moved next to the loco's stop. Join changed from flash to cut.
- Today: unchanged.

Deliberate leftover flightcheck flags (all one continuous flight per place, no cuts inside a place):
- Shot 1 (room, plan) SLIDE at 3.7 s: the opening close-up of the map pulls up and back; the aim travels about 1 m across the map in the first leg.
- Shots 2 and 4 (moss) PAN: the push is long and slow (about 1 m/s down the line), so the 0.5 to 1.5 m the aim moves sideways between subjects (sign to rod to Dixon; Stephenson to piles to staff) outweighs it. Turn rates stay under 10 degrees a second.
- Shot 6 (crossing) SLIDE: the aim moves 2 m along the line from the crowd to the stopped Rocket while it brakes (35 to 39.5 s).
- Shot 7 (reveal) SLIDE: the vertical tilt from the bottom of the peat up to the mat (the tilt counts as slide), 45.9 to 47.4 s.
spatialcheck (262 findings, none left unexplained): bunting flags, the map's town models and the Rocket-day sleepers float or sink by design (flags hang on a line; hurdles are inset 8 cm in the mat; the line settles 4 cm on "floats"); the pushers' and Stephenson's feet are within 8 cm of the bank top; Dixon and navvy1 sink on purpose; BLOCK at 46.6 to 46.8 s is the navvy and the dropping heather crossing the aim for under a second. Footsteps in `sounds.py` are hand-placed (this video's cue sheet does not read `cast.events()`).

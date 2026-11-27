# Why Pilots Can't Trust Their Ears

Factwist video 026. Format: the mocked maker (a pilot whose own senses fail him, doubted by other pilots). Hook formula: the baffling act ("He sat in a spinning chair with his eyes shut, and thought it had stopped."). 217 words (`voiceover.txt`, locked; corrected after the fact check: "Now the surgeon spun him in a chair"). Title is 33 characters.

Narration: one Gemini request in the locked Fenrir style (made 2026-11-27, checked by the orchestrator); 52.46 s from first word to last, so about 248 words a minute. Video length: 53.37 s (1601 frames at 30 fps, set by `narrate.py`). The transcriber writes "spiraled", "He felt" and "When you feel"; spelling and hearing only.

Status: picture built on the real word times (phase 2); sound cue sheet written and checked with `mix.py --wav-only`; the full render is queued centrally.

## Beats (real times from `sentence_times.json`)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.24 | He sat in a spinning chair with his eyes shut, and thought it had stopped. | 1 exam room: the chair spins past, then the camera locks on and he seems still |
| Setup | 3.74 to 8.72 | You see, in 1926, at an Army airfield in San Francisco, a flight surgeon was testing William Ocker. | 2 Crissy Field: crane down to the surgeon walking Ocker in |
| Stakes (the old fright) | 9.08 to 15.02 | The pilot had once flown into a cloud. His turn needle showed a turn. His body said he was level. He nearly spiralled into the ground. | 3 sky: into the cloud, the needle, his calm face, the spiral out over farmland |
| The test | 15.50 to 19.96 | Now the surgeon spun him in a chair. Ocker couldn't tell whether it was moving. He'd felt that same thing in the plane. | 4 exam room: the push, the shrug |
| Mockery | 20.50 to 24.70 | Other pilots doubted his answer. Trust a needle over your own body? Ocker had a way to show them. | 5 hangar: two pilots laugh |
| Escalation | 24.92 to 27.12 | He put a turn needle and a little light in a shoebox. | 5 hangar bench: needle and light into the box |
| Payoff | 27.34 to 33.12 | The surgeon spun him again. This time there was nothing to see but the needle. Eyes on the needle, Ocker called the direction as the chair turned. | 6 exam room: the box goes see-through on the needle; he points the right way |
| Proof | 33.48 to 38.24 | Years later, he flew across several states in a covered cockpit. The instruments were his only view of the turn. | 7 sky, 1930: the hooded biplane; the hood goes see-through |
| Mechanism reveal | 38.50 to 50.50 | Here is why. Your inner ear has tiny loops filled with fluid. When a turn starts, the fluid lags, and you feel the motion. In a steady turn, it catches up. Slow the turn down and the fluid keeps moving. Suddenly it feels like you're turning the other way. | 8 reveal: the x-ray head on a turntable, the loops, the beads and the flap |
| Last line | 50.78 to 52.46 | The chair was spinning. His ears said otherwise. | 9 exam room: spinning, then locked on, he looks perfectly still |

Joins (CUT, in the gaps between sentences): s2 3.50, s3 8.90, s4 15.26, s5 20.23, s6 27.23, s7 33.30, s8 38.37, s9 50.64, end 53.37.

## Rulebook check

- Hook: 15 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," opens the setup at 3.74 s; the stakes (the near crash) by 15 s.
- Mockery: the documented doubt of other pilots, with one dramatised line ("Trust a needle over your own body?") at 21.9 s.
- Escalation and payoff: the shoebox (24.9 s) and the second spin (27.3 to 33.1 s); the covered-cockpit flight as proof (33.5 s).
- Mechanism reveal from 38.5 s of 53.4 (the last 28%), inside the world: a see-through head on a turntable with the inner ear in it.
- Last line: 8 words, ends 0.9 s before the video does. No outro, no call to action.
- 217 words (target 210 to 230). The take runs at about 248 words a minute (target 215 to 220), so the video is 53.4 s, under the 55 to 70 s target; kept, since the narration is locked.
- 9 place visits (target 6 to 10), 8 joins (target 8 to 12): cut, flash, whip, whip, whip, flash, whip, flash, flash.
- Title: "Why Pilots Can't Trust Their Ears", 33 characters ("Why Humans Can't [Simple Task]" pattern).

## Fact map

Checked 2026-11-26 (see `facts.md`; pages fetched and read).

| Claim in the script | Status | Sources |
|---|---|---|
| 1926, an Army airfield in San Francisco (Crissy Field, Presidio) | confirmed | [Invention & Technology, "The Father of Blind Flying"](https://www.inventionandtech.com/content/father-blind-flying-0); [Davis-Monthan Airfield Register, Ocker](https://dmairfield.org/people/ocker_wc/index.html); [NPS, Crissy Airfield](https://www.nps.gov/articles/crissy-airfield-presidio-of-san-francisco.htm) (Army airfield 1919 to 1936) |
| A flight surgeon tested William Ocker in a spinning chair with his eyes shut | confirmed | Invention & Technology and dmairfield: Capt. David Myers, flight surgeon, Jones-Barany chair, eyes closed. [Smithsonian Air & Space, "The Disorient Express"](https://www.smithsonianmag.com/military-aviation/the-disorient-express-474780/) |
| Ocker "couldn't tell whether it was moving" | confirmed | Invention & Technology: he "couldn't tell whether the chair was spinning or stationary" |
| Hook: "thought it had stopped" | confirmed in substance, the exact feeling dramatised | as above; the standard canal illusion in a steady spin (FAA below) |
| He had once flown into a cloud; the turn needle showed a turn; his body said level; he nearly spiralled into the ground | confirmed (1918) | Invention & Technology and dmairfield (testing a Sperry turn indicator in cloud; a spiral dive; "just enough time to regain control"); [earlyaviators.com](https://earlyaviators.com/eocker1.htm) |
| "He'd felt that same thing in the plane" | confirmed | dmairfield: "Myers had re-created the same disorientation that Ocker had experienced eight years earlier" |
| "Now the surgeon spun him in a chair" | confirmed (the word "Now" replaced "So", which implied the cloud flight caused the test; it was a routine flight physical) | Invention & Technology, dmairfield, Smithsonian |
| Other pilots doubted him | confirmed | earlyaviators ("resistance, ridicule"); Invention & Technology; Smithsonian |
| A turn needle and a little light in a shoebox | confirmed | Invention & Technology and dmairfield: "a turn indicator and penlight inside a covered shoe box with a viewing hole cut in one end" |
| Spun again, eyes on the needle, he called the direction | confirmed | Invention & Technology / dmairfield: he could tell Myers "which way he moved and how fast" |
| Years later he flew across several states in a covered cockpit, on instruments only | confirmed | dmairfield, earlyaviators: 24 June 1930, Brooks Field, Texas, to Scott Field, Illinois, completely covered cockpit; [Wikipedia, William Ocker](https://en.wikipedia.org/wiki/William_Ocker) |
| Inner ear: fluid-filled loops; the fluid lags at the start of a turn | confirmed | [FAA, Spatial Disorientation](https://www.faa.gov/sites/faa.gov/files/2022-11/spatial_disorientation.pdf): three semicircular canals with endolymph; at the start of a turn the fluid does not move because of its inertia |
| In a steady turn the fluid catches up | confirmed | FAA: after a constant-rate turn the sensation fades |
| Slow the turn and the fluid keeps moving; it feels like turning the other way | confirmed | FAA: on rolling out the fluid keeps moving and signals a turn the opposite way |

## Left out on purpose

- **The date of the first test.** Some accounts say January 1926, others only 1926. The script and the pill say 1926.
- **What else was in the box.** One account adds a magnetic compass; the script names only the needle and the light, which all agree on. The box on screen holds a turn needle and a penlight.
- **The 1930 destination.** Most sources say Scott Field, Illinois; one photo caption says March Field, California. The script and the picture name no destination; the pill says only 1930.
- **Psychiatric referrals, the 1934 court-martial, the "Ocker Box" name, the 1932 manual with Carl Crane.** True but outside the story. The pill on the bench says TURN NEEDLE, not "Ocker Box".
- **The 20-second figure and the graveyard spiral.** Kept out to hold the reveal to one picture.
- **Myers's name and rank** (Capt. and Major in different sources). The script says "a flight surgeon"; the hut's sign says FLIGHT SURGEON.
- **A safety pilot on the 1930 flight.** Not checked, so the picture shows the front cockpit under a cover and no second person.

## Wording to watch

- "Trust a needle over your own body?" is a dramatised line for the doubting pilots; the doubt is documented.
- "thought it had stopped" dramatises the documented "couldn't tell whether spinning or stationary".
- "nearly spiralled into the ground": no height is recorded. The picture shows the plane pulled out over farmland with no height label.
- "Years later" is four years (1926 to 1930).
- "his ears" means the inner-ear balance organs, not hearing.
- "tiny loops" simplifies three semicircular canals. The reveal model is many times life size and moves only the level loop's fluid (the one a turn like the chair's moves).
- The fluid on screen follows a simple lag with its timing compressed to fit the words; real adaptation takes about 20 seconds (FAA).
- The cloud flight's plane is the same toy biplane design as the 1926 and 1930 ones; the 1918 aircraft type is not named.

## Places (cards)

Times in the cards below are word names (`W`), so they follow the real narration.

### Place: exam room (flights 1, 4, 6, 9) — `places/exam.js`
- **Purpose:** the hero set. The spinning chair, the test, the second test with the box, the last line.
- **Hero prop:** the Barany-type chair (`props.js baranyChair`): cast-iron foot with bolts and a brass ring, enamelled column with brass bands, brass bearing bell, a turn counter, a brake pedal; the turning part: hub, leather seat and back with brass buttons, a headrest on a bent bracket, wooden arms on steel posts, a ribbed footrest, a push handle with a wooden grip, a brass BÁRÁNY plate. Its angle is a pure function of t (`SPIN`, keyed speeds integrated exactly): spinning in flights 1 and 9, pushed into a spin in 4 and 6.
- **People:** Ocker (flight jacket, white scarf) sits in the chair's turning group, eyes shut. Flight 1: smirk on "thought". Flight 4: shrug on "couldn't", worried from "felt". Flight 6: the shoebox at his eyes in both hands; on "called" his left hand lets go and points to his left (the way the chair turns) and he speaks. The surgeon (white coat, glasses, moustache, head mirror, a stopwatch): stands behind the handle, pushes it on "spun" and "spun again", walks out past the camera's circle, nods on the call.
- **Flight:** the camera circles the chair's axis (`orbitAngle`): free, then locked to the chair, so Ocker stands still while the room turns behind him. 1: from a near-still camera (the chair visibly spins) to locked on from "thought". 4: a slow orbit on the push, locked from "chair". 6: locked from the spin-up, round to over his left shoulder for "nothing to see but the needle" (the box fades to a see-through glow and the lit needle shows), back round to the front for the call. 9: the chair spins past, then locked for "his ears said otherwise".
- **Dressing:** four dressed walls (the camera sees them all): a sash window onto the field and bay, radiators, eye charts, an ear chart, a clock, a bookcase, shelves with jars and books; the desk with lamp, typewriter, telephone and papers; filing cabinets, a globe, a coat stand with a flight jacket, certificates, a bay map, photographs of biplanes; the door with its FLIGHT SURGEON plate, side chairs, a waste basket; an examination couch, a medicine cabinet, a beam scale, a sink and mirror; an instrument trolley, a stool, a rug, four pendant lamps, a checker linoleum floor.
- **Light:** `EXAM`, a high warm sun as through skylights (walls and ceiling cast no shadow).
- **Labels:** CAN'T TELL ("couldn't"), TURNING LEFT (by the box, on "needle"), LEFT with a tick ("direction").

### Place: Crissy Field (flights 2, 5) — `places/field.js`
- **Purpose:** where and who (flight 2); the doubters and the shoebox (flight 5).
- **Hero props:** three parked biplanes (`biplane.js`); the hut with its FLIGHT SURGEON sign; at the hangar, the bench with the open shoebox, the turn indicator and the penlight.
- **People:** flight 2: the surgeon (clipboard) walks Ocker (flight helmet, goggles, scarf) in along the path; the surgeon speaks on "surgeon", writes on "testing"; Ocker nods. Flight 5: pilot 1 (red scarf) laughs on "pilots", points at Ocker and says the line on "Trust"; pilot 2 (uniform, peaked cap) laughs on "doubted", shakes his head on "needle"; Ocker nods at us on "way", picks up the dial on "put", puts it in the box on "needle", picks up the penlight and puts it in on "light"; the box lights up.
- **Flight:** 2: a crane from high over the biplanes and hangars, past the windsock and flag, down to the two men walking in. 5: from the laughing pilots across to Ocker and in to the bench.
- **Dressing:** the bay and the hills across it, two hangars (CRISSY FIELD, AIR SERVICE), the flagpole (48 stars), the windsock, drums, crates, a picket fence, a lamp, trees; at the hangar: a tool board, a vise, a hammer, an oil can, a ladder, a spare propeller, drums, crates, a chair, a biplane at the door. Tufts and pebbles on the grass, a concrete apron.
- **Light:** `MOOD.DAY` with the sun turned to the camera side.
- **Labels:** SAN FRANCISCO, 1926 ("1926"), WILLIAM OCKER ("William"), TURN NEEDLE ("turn needle"), LIGHT ("light").

### Place: the sky (flights 3, 7) — `places/sky.js`
- **Purpose:** the old fright (3) and the proof (7).
- **Hero prop:** the biplane (`biplane.js`): lofted fabric fuselage, aluminium cowl with louvres and a rivet line, radiator with filler cap and motometer, exhaust stacks, two-blade propeller (a blurred disc in flight), staggered wings with ribs, ailerons and star roundels, cabane and interplane struts, flying and landing wires, pitot tube, venturi, V gear with wheels, tail skid, striped rudder, cockpits with coamings and windscreens, a tilted dash with the turn indicator; in flight 7 a canvas hood on steel hoops over the rear cockpit.
- **People:** Ocker in the cockpit (a smaller stickman so the dash shows past him): looks at the needle, then smug on "body said he was level", shocked as the plane drops out of the cloud base. Flight 7: eyes on the dash under the hood.
- **Flight:** 3: chase into the cloud bank; over his shoulder onto the needle (it swings right as the bank grows); round in front to his calm face; out wide as the spiral drops below the cloud base over farmland and is pulled out. 7: alongside, up over the plains, in to the hood, which fades to a see-through glow on "instruments": Ocker and the lit needle (it swings as the plane banks).
- **Dressing:** cloud puffs round the path (kept clear of the plane and the camera), the cloud base; farmland with fields, roads, hedgerows, a river, trees, farms with barns, houses and silos, a pole line; fair-weather clouds in 1930.
- **Light:** `CLOUDY` (grey, soft) and `PLAIN_SUN` (clear afternoon).
- **Labels:** TURNING ("showed"), FEELS LEVEL ("level"), 1930 ("Years"), COVERED COCKPIT ("covered").

### Place: the reveal (flight 8) — `places/reveal.js`
- **Purpose:** the mechanism.
- **Hero prop:** a giant x-ray stickman head on a brass turntable on a plinth; inside, the inner ear: glass vestibule, three glass loops with glowing fluid, the cochlea, the nerve, an ampulla with a soft flap (cupula) and hair tufts, gold beads in the level loop's fluid, an arrow for what is felt (gold the right way, red the wrong way) and a white arrow for the table's real turn.
- **Motion:** the table's speed is keyed (start on "starts", steady, slow on "slow"); the fluid is a first-order lag of it, tabled at build time. Beads drift back (lags), ride along (catches up), run on (keeps moving); the flap bends one way, stands, bends the other way.
- **Flight:** from wide on the head, in to the ear and down over the level loop; the camera turns with the table at 70% so the loops stay in frame and the room wheels behind.
- **Dressing:** dark glossy floor with a grid and a glowing ring, fourteen light posts, a curved back wall.
- **Light:** a dark showroom with a cool key (`STAGE`).
- **Labels:** INNER EAR, FLUID, FLUID LAGS, FEELS THE TURN, STEADY TURN, FEELS NOTHING, SLOWING DOWN, FEELS THE OTHER WAY, each on its word.

## Checks

- Phase 1 (estimated times): half-size stills one a second over the whole video and at and between the beats of every flight, re-rendered after each fix; one 3 s motion test (flight 4: the push, the spin-up, the lock-on, the shrug), six frames looked at.
- Phase 2 (real times): half-size stills at every beat of every flight (64 frames), then flight 2 again after moving the surgeon to the camera side of Ocker and reframing its end. `mix.py --wav-only`: 65 sounds placed, -19.7 LUFS before the final -14 normalisation (the narration alone measures -19.8, so the voice leads), peak -0.9 dBFS, 53.37 s long.
- Nobody has watched it in motion at full length or listened to the mix.
- Weak spots: the cockpit close-ups (flights 3 and 7) are cramped, the pilot's head fills a third of the frame and under the hood it is seen from above; the box shot in flight 6 sees the see-through box from above and beside, not his face; the field opening shows grass and hangars more than the bay; the hangar flight opens on the two pilots with Ocker just out of frame; flight 1 shows the back of Ocker's head for about a second (0.4 to 1.4 s, on "spinning chair") as the chair turns past the camera; the reveal holds one close framing on the loops for about 9 s (the beads, flap, arrows and pills change, and the room wheels behind); the biplane engine is a library machine loop, not a propeller recording; the narration is fast (248 wpm) and the video is 53 s, under the 55 s floor.

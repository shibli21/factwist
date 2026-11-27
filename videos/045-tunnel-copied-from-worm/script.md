# The Tunnel Copied From a Shipworm

Factwist video 045. Format: the mocked maker (an engineer who takes his idea from a worm, under a river that has beaten everyone before him). Hook formula: the baffling act ("Marc Brunel borrowed an idea from a shipworm to tunnel under the Thames."). 207 words (`voiceover.txt`, locked, approved). Narration: the locked Fenrir style (preset `fenrir`), one request, **not made yet**. Title is 33 characters.

**All times in this file and in `timing.json` are estimates** (phase 1 of the builder brief): 207 words at 218 words a minute from 0.0 s (`words.estimated.json`), so 56.97 s of speech and `frames` = 1724 (57.47 s). Phase 2 puts the real word times from `sentence_times.json` into `W` and `CUT` (every key is named after its word, numbered when the word comes back: `brunel2`, `river3`), keeps the `frames` that `narrate.py` sets, and re-checks every beat. Time literals in the places to look at in phase 2: the hammer and brick-laying times in `places/tunnel.js` (20.7 to 22.05, 31.5 to 34.1, `SET4`, `SET6`) and the pick strokes in `places/section.js` (7.62 to 9.22); everything else is `W.x`, `CUT.x` or an offset from one.

Status: phase 1 (picture built on estimated times, no sound yet, no thumbnail).

## Beats (estimated times)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.58 | Marc Brunel borrowed an idea from a shipworm to tunnel under the Thames. | 1 riverside: Brunel with the bored timber, the worm noses out |
| Setup | 3.58 to 7.43 | You see, in the 1820s, Brunel wanted to put a tunnel under London's river. | 1 riverside: back and round, he points over the Thames |
| Stakes | 7.43 to 12.39 | Dig into the soft ground and it could come down around you. Then there was the water overhead. | 2 section: the soft roof falls round a miner; up to the river overhead |
| The idea | 12.39 to 15.69 | Brunel had seen holes made by a creature that bored through wood. | 3 riverside: the holes, the worm |
| Mockery | 15.69 to 20.64 | An onlooker might have laughed. A worm can have its hole. You've got a river to hold up. | 3 riverside: the onlooker laughs, points, "holds up a river" |
| Work begins, disaster | 20.64 to 26.42 | In 1825, work began. Then the Thames broke in. In one flood six men died and Brunel's son was badly hurt. | 4 tunnel: the shield at work; muddy water bursts in, everyone runs |
| Escalation | 26.42 to 31.10 | The work stopped for years. The onlooker would have had every reason to think it was over. | 5 riverside, grey: the boarded shaft, the onlooker shrugs |
| Turn | 31.10 to 36.33 | But money came through to restart it, the digging carried on, and the crews finally reached the other bank. | 6 tunnel: work again, then daylight through the face |
| Payoff | 36.33 to 44.59 | In 1843, people could walk under the Thames. Today the tunnel carries trains. The people who came down the stairs saw brick arches where the river had once broken in. | 7 the gas-lit arches; 8 a modern train; 9 down the shaft stairs into the arches |
| Mechanism reveal | 44.59 to 55.32 | Here is the trick. A shipworm has hard shell at the end that bores. Brunel put an iron shield at the front to help hold back the ground. As it went forward, bricklayers lined the space it left behind. | 10 reveal: the worm in its timber, the shield model, the rings of brick |
| Last line | 55.32 to 56.97 | The worm had shown the way. | 10 reveal: back over the worm pointing at the tunnel |

## Rulebook check

- Hook: 12 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," opens the setup at 3.6 s; the stakes (soft ground, the river overhead) by 12.4 s.
- Mockery: a dramatised onlooker (allowed: the engineering world was astonished, per Beamish), 15.7 to 20.6 s.
- Disaster at 22.3 s ("the Thames broke in"), earlier than the usual 45 s: this story's twist is the long stoppage and the comeback; the escalation (stopped for years, the onlooker smug) runs to 31 s and the payoff to 44.6 s.
- Mechanism reveal in the last fifth (from 44.6 s of 57.5): an in-world showroom with a cut-open timber and its shipworm, and a cutaway tunnel model whose shield moves forward while rings of brick appear behind it.
- Last line: 6 words, ends 0.5 s before the video does. No outro, no call to action.
- 207 words (target 210 to 230: a little short); about 57.5 s (target 55 to 70) at the estimated pace. A real Fenrir take (often about 230 wpm) may land near 55 s.
- 10 place visits (target 6 to 10), 9 joins (target 8 to 12): whip, cut, whip, flash, whip, flash, whip, whip, flash.
- Title: "The Tunnel Copied From a Shipworm", 33 characters (pattern: "The [Old Object] That [...]", an object and its unlikely source).

## Fact map

Checked 2026-11-27 (see `facts.md`; pages fetched and read). The shipworm source is Richard Beamish's *Memoir of the Life of Sir Marc Isambard Brunel* (1862), where Beamish, an engineer on the tunnel, gives the story "as he himself related to me". There is no letter: the picture shows no letter or document.

| Claim in the script | Status | Sources |
|---|---|---|
| Marc Brunel took an idea from a shipworm | confirmed (Brunel's account, via his engineer) | [Beamish, Memoir (1862), p. 207](https://archive.org/stream/memoiroflifeofsi00beamuoft/memoiroflifeofsi00beamuoft_djvu.txt); [Brunel Museum](https://thebrunelmuseum.com/in-defence-of-pests-terredo-navalis/); [London Museum](https://www.londonmuseum.org.uk/collections/london-stories/thames-tunnel-marc-brunels-engineering-marvel/) |
| He had seen holes made by a creature that bored through wood | confirmed | Beamish p. 207: old ship timber "perforated by ... the Teredo navalis" |
| 1820s, a tunnel under London's river | confirmed | Beamish p. 208 (first general meeting, February 1824); [Wikipedia, Thames Tunnel](https://en.wikipedia.org/wiki/Thames_Tunnel) |
| Soft ground could come down; water overhead | confirmed | Beamish p. 208 (the ground "had already defeated the best efforts of skilled miners"); [ASCE](https://www.asce.org/about-civil-engineering/history-and-heritage/historic-landmarks/thames-tunnel) (1807 attempt stopped at quicksand) |
| In 1825, work began | confirmed | Wikipedia (February 1825; Rotherhithe shaft in place by November 1825) |
| Then the Thames broke in | confirmed | Beamish: first irruption, 18 May 1827 |
| In one flood six men died and Brunel's son was badly hurt | confirmed | Beamish pp. 262-263 (12 January 1828; six named; Isambard injured, in bed for months); London Museum |
| The work stopped for years | confirmed | Beamish p. 264 (1828), resumed 1835; ASCE (1828 to 1834). No number on screen |
| Money came through to restart it | confirmed | Beamish p. 288 (Treasury loan, 1834); Wikipedia (December 1834) |
| The crews finally reached the other bank | confirmed | Wikipedia (tunnelling finished November 1841); Beamish p. 303 (junction with the Wapping shaft, January 1842) |
| In 1843 people could walk under the Thames | confirmed | Beamish p. 303; London Museum (opened 25 March 1843); ASCE (pedestrians only at first) |
| Today the tunnel carries trains | confirmed | London Museum (East London Railway 1865, now London Overground); ASCE (first trains 1869) |
| People came down the stairs and saw brick arches | confirmed | Wikipedia (shafts with staircases); Beamish p. 303; ASCE (brick lining) |
| A shipworm has hard shell at the end that bores | confirmed | Beamish p. 207 ("a pair of strong shelly valves"); Brunel Museum |
| An iron shield at the front held back the ground | confirmed | ASCE ("cast-iron shield that supported the earth"); [Wikipedia, Tunnelling shield](https://en.wikipedia.org/wiki/Tunnelling_shield) |
| As it went forward, bricklayers lined the space behind | confirmed | Wikipedia, Thames Tunnel ("the bricklayers formed at the other the top, sides and bottom"); ASCE |

## Left out on purpose

- **How long the work stopped** (six, seven or eight years by source). The picture says WORK STOPPED and nothing else; no year count, no calendar.
- **The 1827 flood's details, the banquet in the tunnel, the diving bell, the later floods (1837, 1838), the gas.**
- **The second shield, the number of cells (36), the 1818 patent and Lord Cochrane, the visitor numbers.** The shield in the picture has 12 frames of 3 cells, but nothing on screen counts them.
- **Chatham dockyard.** The riverside in flights 1, 3 and 5 is Rotherhithe on the Thames; the timber is a piece Brunel carries, not shown being found anywhere.
- **The burrow-lining analogy** (the shipworm lines its burrow with shell). Beamish does not say Brunel took it from the worm. In the reveal the worm's burrow behind it is plain dark wood, and the brick is tied only to the shield moving forward.
- **Isambard Kingdom Brunel by name.** He is not shown at all.

## Wording to watch

- The onlooker and his lines are dramatised (a composite). He wears a brown coat and topper and is the only person who laughs.
- "Then the Thames broke in. In one flood six men died": the first flood (1827) killed nobody; the deaths were in the second (January 1828). Flight 4 shows one flood with the pill `1828 FLOOD` on "flood". **Nobody is shown hurt or caught**: muddy water pours through the top of the face and rises, every miner, the bricklayer and Brunel run back up the passage past the camera, the water front follows slower than they run, and the shot ends on the empty flooding passage. Brunel's son is not in the picture.
- "The work stopped for years": the hoarding sign reads THAMES TUNNEL / WORKS STOPPED; the pill reads WORK STOPPED. No dates.
- "money came through": the pill says TREASURY LOAN (Beamish p. 288; Wikipedia).
- "reached the other bank": shown as daylight through two cells high in the face and the pill OTHER BANK. In fact the shield reached the Wapping shaft (an open shaft on the north bank), so daylight from ahead is a fair simplification.
- The shield was rectangular with stacked cells (built), not a round worm-shaped head (the 1818 patent). The model and the full-size shield are rectangular; the reveal matches the worm's hard shell to the shield's working face, never its shape.
- "Today the tunnel carries trains": a generic modern two-car train (white, teal stripe), no operator name, no line colours, no logo.
- "came down the stairs": a spiral stair round the shaft wall; the visitors (1843 dress) walk in under the arches. The signs read THAMES TUNNEL / OPENED 1843.
- The reveal is a model: the worm is shown many times life size and the tunnel model about a fifth of full size; the glowing arrows stand for the ground's push on the shield.

## Shot list (ten flights, one per place visit)

| # | Place | From to (s) | Join in | What happens |
|---|---|---|---|---|
| 1 | Riverside, the quay | 0.00 to 7.43 | (start) | Brunel holds the worm-bored timber at his chest and looks at us, smug; the worm noses out of a hole on "shipworm" and he glances at it. The camera draws back and round; he lowers the timber and points out over the river on "wanted"; pills `1820s`, `THE THAMES`. |
| 2 | Section of the riverbed | 7.43 to 12.39 | whip | A cutaway: a miner picks at the face of a heading in soft sand (`SOFT GROUND`); the roof bellies and lumps fall on "come down"; he flinches and runs, his mate gasps and waves. The camera rises past gravel and the riverbed to the glass-faced river and a moored brig (`THE RIVER ABOVE`). |
| 3 | Riverside, the quay | 12.39 to 20.64 | cut | Close on the timber: Brunel taps the holes; the worm comes out (`SHIPWORM`). The onlooker strolls up, laughs on "laughed", points at the worm on "worm", sweeps an arm at the river on "river" and holds up his hands on "hold up". |
| 4 | The tunnel, left passage | 20.64 to 26.42 | whip | Brunel with a lantern in front of the shield; miners dig at their boards, a bricklayer sets ring pieces (`1825`). On "broke" muddy water bursts through the top of the face; everyone turns and runs back past us; the water spreads up the passage, lanterns swing (`1828 FLOOD`). |
| 5 | Riverside, the shaft | 26.42 to 31.10 | flash | Grey day: the boarded shaft, its idle headframe, the engine house chimney; the notice THAMES TUNNEL / WORKS STOPPED (`WORK STOPPED`). The onlooker walks up, looks at it, turns to us, shrugs on "reason" and laughs on "think"; a watchman shakes his head. |
| 6 | The tunnel, right passage | 31.10 to 36.33 | whip | Work again (`TREASURY LOAN`): boards out, dig, boards back; a bricklayer lays three ring pieces; the shield creeps forward. On "finally" two boards high in the face come out onto daylight; the crew turns and cheers; Brunel looks up and nods (`OTHER BANK`). |
| 7 | Opened, the arches | 36.33 to 38.53 | flash | Gas-lit twin passages; a gentleman, a lady and a boy stroll toward us; the boy points up at the vault (`1843`). |
| 8 | Today | 38.53 to 39.91 | whip | The same brick passages, sooty, with rails, cables and lights; a modern train runs at us with its headlights on (`TODAY`). |
| 9 | Opened, the shaft | 39.91 to 44.59 | whip | Visitors come down the spiral stairs (the camera follows them), cross the floor and walk in under the twin arches; we wait inside the passage; the lady looks up and gasps, the gentleman points up at the vault (`BRICK ARCHES`, `THE RIVER IS UP THERE`). |
| 10 | Reveal | 44.59 to 57.47 | flash | Wide on two exhibits in a dark showroom, one behind the other: a cut-open ship timber with a shipworm, and a cutaway tunnel model. Close on the worm's two shell valves rasping the wood (`HARD SHELL`); over to the model: a glowing outline lights the shield (`IRON SHIELD`); arrows of ground press on its top and face and stop (`HOLDS BACK THE GROUND`); the shield moves forward and rings of brick appear behind it as two small bricklayers follow and tap them in (`BRICK LINING`). On the last line the camera rises back over the worm, which points straight at the tunnel. |

## Places (cards)

### Place: the riverside at Rotherhithe (flights 1, 3, 5) — `places/river.js`
- **Purpose:** the hook and the setup; the idea and the mockery; the long stoppage.
- **Hero props:** the bored ship timber (`props.js` `boredTimber`: weathered plank texture with 22 painted holes, four real holes with rims on the face, an inked shipworm with ringed body, collar and two ridged shell valves that rock); the shaft (round brick shaft head with a stone cap, a dark well, a timber headframe with a red winding drum, rope and bucket, an engine house with a tall banded chimney, a hoarding with an iron bar and chain, the notice, a lamp, weeds, puddles).
- **People:** Brunel (dark blue suit, cream cravat, black topper, grey hair, wrinkles). Flight 1: holds the timber at his chest, looks at us (smug), glances at the worm on "shipworm", lowers the timber on "tunnel", points over the river with his left hand on "wanted", looks back at us on "London's". Flight 3: lifts the timber, taps three holes on "holes", looks at us on "creature", holds it out to the onlooker. The onlooker (brown suit, brown topper, moustache): walks up on "Brunel", laughs on "laughed", points at the worm on "worm" (speaking), sweeps his left arm at the river on "you've", hands up on "hold". Flight 5: the onlooker walks up to the hoarding, looks at the notice, turns to us, shrugs on "reason", laughs on "think"; a watchman (overalls, cap) with hands on hips shakes his head.
- **Flights:** 1: from a medium close (timber and face) back and round to a wide with Brunel on the left and the Thames, brigs and the far bank behind him. 3: close on the timber and face, pushing in on the taps, back to a two-shot with the river behind. 5: over the water's edge, from the notice left to the onlooker.
- **Dressing:** foreground: kerb stones, bollards, casks and crates, rope coils, a hand cart, timber baulks, pebbles and tufts. Midground: the quay wall with fenders and weed, a hand crane, lamp posts, a rowing wherry. Background: four moored brigs (furled sails, rigging, names on the stern and bows, pennants), the far bank of brick warehouses, a church spire, masts at the Wapping wharves, chimney smoke, hazy hills. Warehouses line the back of the quay.
- **Light:** golden, low sun from the camera side (flights 1 and 3); overcast (flight 5).
- **Labels:** `1820s`, `THE THAMES`, `SHIPWORM`, `WORK STOPPED`.

### Place: the section (flight 2) — `places/section.js`
- **Purpose:** why the job was so dangerous: soft ground that falls, and a river on top.
- **Hero prop:** the cut face: blue clay, soft sand, gravel, topsoil; a shaft from the left bank down to a heading with timber props and caps, plank floor, a windlass, rope and kibble, a barrow, a spoil heap, three lanterns; the river in a glass-faced channel with pebbles and weed on its bed, its surface rippling, a brig moored on it.
- **People:** the miner (overalls, cap, pick) picks at the face from "dig", flinches on "come", runs on "down"; his mate by the barrow gasps and waves.
- **Flight:** level with the miner, then up the face past the gravel and the riverbed to the water and the brig.
- **Dressing:** banks with grass, warehouses and houses on both sides, a wooded rise beyond.
- **Light:** golden, sun from the front; warm lanterns in the heading.
- **Labels:** `SOFT GROUND` (on "soft"), `THE RIVER ABOVE` (on "water").

### Place: the tunnel under construction (flights 4, 6) — `places/tunnel.js`
- **Purpose:** the work, the flood, the restart, the breakthrough.
- **Hero prop:** the shield (`props.js` `makeShield`): 12 red-lead iron frames with posts and braces, three decks with brass edges, iron top and side staves, 360 poling boards, 72 screw jacks with brass caps, 39 push screws with brass collars and tommy bars, rivets, numbered plates 1 to 12, ladders, hanging lanterns; behind it the newest ring of the vault being turned (laid in pieces), timber centering, and the earth above it.
- **People:** flight 4: Brunel (lantern) faces us, four miners dig at their boards, a bricklayer on a trestle sets ring pieces; on "broke" all turn and run past us. Flight 6: Brunel (lantern) on the left; five miners (three on the floor tier, two in the high cells), a bricklayer on a trestle; boards out and back while they dig; two high cells open on "finally"; all turn and cheer on "reached".
- **Flights:** 4: down the left passage toward the shield, a push in, then back fast and low ahead of the runners. 6: down the right passage, rising toward the two high cells and the daylight.
- **Dressing:** the twin brick passages with cross arches, trestles, brick stacks, mortar tubs, rails with spoil wagons, timber, lanterns on hooks with their own lights.
- **Light:** lantern-lit; the flood adds swinging lamps and muddy water; the breakthrough adds daylight and light beams.
- **Labels:** `1825`, `1828 FLOOD`, `TREASURY LOAN`, `OTHER BANK`.

### Place: the tunnel opened, 1843 (flights 7, 9) — `places/opened.js`
- **Purpose:** the payoff: people walk under the Thames; down the stairs to the arches.
- **Hero props:** the gas-lit twin passages (cross arches, gas lamps on brackets, kerbs, benches, a THAMES TUNNEL / OPENED 1843 plaque); the round shaft with a spiral stair (treads, risers, an iron rail and balusters), gas lamps round the wall, daylight at the top, and the twin arches with stone bands and keystones.
- **People:** flight 7: a gentleman (green suit, topper), a lady (dress, straw hat), a boy (red jacket, cap) walk toward us; another lady and gentleman further off; the boy points at the vault on "walk". Flight 9: the same four come down the stairs and in under the arches; the lady looks up and gasps on "river"; the gentleman points up and speaks.
- **Flights:** 7: a slow drift back ahead of the walkers, tilting up to the vault. 9: following the visitors down the stairs (the camera's aim tracks them), then into the left passage, waiting for them to walk in.
- **Light:** warm gas light; daylight from the top of the shaft.
- **Labels:** `1843`, `BRICK ARCHES`, `THE RIVER IS UP THERE`.

### Place: today (flight 8) — `places/today.js`
- **Hero prop:** a two-car modern train (white body, dark window band, teal stripe, doors with yellow edges, bogies, wheels, cab windscreen, destination panel, headlights and tail lights) rushing at us.
- **Dressing:** sooty brick, rails on sleepers in a concrete bed, a third rail, cable trays, a strip of lights, green signs, a signal.
- **Label:** `TODAY`.

### Place: the reveal (flight 10) — `places/reveal.js`
- **Purpose:** the mechanism: the worm's shell bores, the shield holds the ground at the front, bricklayers line behind it.
- **Hero props:** a cut-open ship timber (lower half solid wood with old burrows, upper half see-through) with a large shipworm whose two shell valves rasp while it moves forward and wood chips spurt; a cutaway tunnel model (a fifth of full size): the same shield as the tunnel, its frames lighting up in a glowing outline on "iron shield", see-through ground in front, glowing arrows pressing on its top and face and stopping, rings of brick (cut away down the right passage) appearing behind it as it moves.
- **People:** two small bricklayers inside the model's open passage follow the shield and tap the new ring.
- **Flight:** wide over both, close on the worm's head, over to the shield's face, round to the side of the open passage, back up over the worm to the end.
- **Light:** a dark navy showroom, cool key, a warm spot over each exhibit and a light on the shield's face.
- **Labels:** `HARD SHELL`, `IRON SHIELD`, `HOLDS BACK THE GROUND`, `BRICK LINING`.

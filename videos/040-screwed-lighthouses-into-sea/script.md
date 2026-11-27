# The Lighthouse Screwed Into the Sea

Factwist video 040. Format: the mocked maker (a blind engineer with an odd idea, a doubting sailor, the storm question, the mechanism that answers it). Hook formula: the baffling act ("A blind engineer screwed a lighthouse into a sandbank."). 210 words (`voiceover.txt`, locked, approved). Narration: the locked Fenrir style (preset `fenrir`), one request, **not made yet**. Title is 35 characters.

**All times in this file and in `timing.json` are estimates** (phase 1 of the builder brief): 210 words at 218 words a minute from 0.0 s (`words.estimated.json`), so 57.8 s of speech and `frames` = 1749 (58.3 s). Phase 2 puts the real word times from `sentence_times.json` into `W` and `CUT` (the key names are tied to words), keeps the `frames` that `narrate.py` sets, and re-checks every beat. Time literals that are not `W.x` or `CUT.x`: a few camera keys between beats (site 7.9 / 15.3 / 15.9 / 17.5 in `bank.js`, 22.4 in `quay.js`, 34.9 in `site.js`), the capstan's slow sink (`sinkT` switches at t = 20, between its two flights) and the boat's visibility (from `CUT.thin` to `CUT.lit`). Retime those with the rest.

Status: phase 1 (picture built on estimated times, no sound yet, no thumbnail).

## Beats (estimated times)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 2.48 | A blind engineer screwed a lighthouse into a sandbank. | 1 site, 1839: Mitchell with his stick and guide, a hand on a finished pile; men walk a capstan round |
| Setup | 2.48 to 6.88 | You see, in the 1830s, Alexander Mitchell had a problem that had sunk plenty of ships. | 2 quay: Mitchell and his guide walk the quay; out to a wreck on a sandbank |
| Stakes | 6.88 to 18.99 | Sandbanks were dangerous enough to need a light, and soft enough to be a terrible place to put one. There was no handy rock to build on. A ship could go aground there, but the sand couldn't carry the weight of a stone tower. | 3 bank: breakers, a probe sliding into soft sand, no rock, a ship aground, a stone tower sinking |
| Doubt | 18.99 to 29.72 | A sailor might have asked, what happens when a storm gets hold of it? Mitchell proposed a light on iron legs that would go down into the sand. He'd already patented a way to screw the legs into place. | 4 quay: the sailor's question; Mitchell's model in a tray of sand; the patent; a hand-sized screw pile turned into the sand |
| Escalation | 29.72 to 32.48 | Men walked round a capstan, turning one pile after another. | 5 site: the capstan crew, then up over the ring of piles |
| Mockery | 32.48 to 39.63 | From above, the finished legs looked thin. The sailor could still point at them and say, that's all you've got between the light and the sea? | 6 site, finished (flash: later): from high above the thin legs; down to the sailor in a rowing boat, pointing and laughing |
| Payoff | 39.63 to 45.96 | In 1840, the Wyre light came on off Fleetwood. The lantern stood high above the water. Waves could roll right between the legs. | 7 site, 1840 dusk (flash): the lamp comes on; up to the lantern; down to the swells rolling between the legs |
| Mechanism reveal | 45.96 to 56.42 | Here is the trick. At the bottom of each pile was a broad screw blade. The sand sat on top of it. Pull on the pile, and that buried blade has a whole mass of sand resisting it. | 8 reveal: see-through model, the blade, the sand on top, the pull, the cone of sand |
| Last line | 56.42 to 57.80 | The sandbank became the anchor. | 8 reveal: up and back, a lit cone under every pile, THE ANCHOR |

## Rulebook check

- Hook: 9 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," opens the setup at about 2.5 s; the stakes (ships lost on banks nobody could build on) by 19 s.
- Doubt and mockery: a dramatised composite sailor asks the storm question (19 to 23 s) and mocks the thin legs from his boat (34 to 40 s).
- Payoff at 39.6 s (the light comes on, waves pass through), mechanism reveal in the last quarter (from 46.0 s of 58.3): an in-world see-through model with the blade, the sand above it and the cone it must lift, pills on their words, the camera moving throughout.
- Last line: 5 words, ends about 0.5 s before the video does. No outro, no call to action.
- 210 words (target 210 to 230), about 58 s (target 55 to 70) at the estimated pace. A real Fenrir take (often about 230 wpm) may land near 55 s.
- 8 place visits (target 6 to 10), 7 joins (target 8 to 12, one short): cut, whip, whip, whip, whip, flash, flash, flash. Flights 5, 6 and 7 are the same place at three different times (building in 1839; finished, by day; first lit, dusk 1840), each joined by a whip or a flash and set apart by tide, light and set.
- Title: "The Lighthouse Screwed Into the Sea", 35 characters.

## Fact map

Checked 2026-11-27 (see `facts.md`; pages fetched and read; Mitchell's own 1848 paper read in its Franklin Institute reprint).

| Claim in the script | Status | Sources |
|---|---|---|
| Alexander Mitchell was a blind engineer | confirmed | [Wikipedia](https://en.wikipedia.org/wiki/Alexander_Mitchell_(engineer)); [Linda Hall Library](https://www.lindahall.org/about/news/scientist-of-the-day/alexander-mitchell/); [Science Museum Group](https://collection.sciencemuseumgroup.org.uk/people/cp83989/alexander-mitchell); [Irish Times](https://www.irishtimes.com/news/blind-brick-maker-s-idea-to-fix-lighthouses-in-sand-1.369620) |
| He screwed a lighthouse into a sandbank | confirmed | [Mitchell, "On Sub-Marine Foundations", 1848 (Franklin Institute reprint)](https://zenodo.org/record/1582367/files/article.pdf): seven iron piles with 3 ft screws forced into a bank of loose sand at Fleetwood; crews did the turning, Mitchell designed and supervised (Irish Times: by touch) |
| 1830s; sandbanks a danger to ships and a terrible place to build | confirmed | Mitchell 1848 ("very hazardous, if not impracticable, to erect any permanent edifice"); Irish Times |
| No rock to build on; the sand couldn't carry a stone tower | confirmed | Linda Hall (stone lighthouses could not be built on sand or mud) |
| He proposed a light on iron legs going down into the sand | confirmed | Mitchell 1848; Maplin Sand plan of 1838 |
| He had already patented the screw | confirmed | Wikipedia, Science Museum Group (patent 1833, the screw mooring); Mitchell 1848 |
| Men walked round a capstan, turning the piles one after another | confirmed for his method, not recorded for Wyre itself | Linda Hall ("4 to 8 men turned a capstan"); [Wikipedia, Screw-pile lighthouse](https://en.wikipedia.org/wiki/Screw-pile_lighthouse) |
| In 1840 the Wyre light came on off Fleetwood | confirmed | [Wikipedia, Wyre Light](https://en.wikipedia.org/wiki/Wyre_Light) (lit 6 June 1840, 2 nautical miles out on North Wharf Bank); Linda Hall |
| The lantern stood high above the water | confirmed | Mitchell 1848 (supports 48 ft high); Wyre Light (focal height 14 m above half tide) |
| Waves could roll between the legs | confirmed by the structure | seven separate piles under a raised house (Wyre Light; Screw-pile lighthouse) |
| A broad screw blade at the foot of each pile | confirmed | Mitchell 1848 ("a broad spiral flanch"; 3 ft across at Wyre) |
| Pull on the pile and the blade must lift a mass of sand | confirmed | Mitchell 1848 (a mass of earth "of the form of the frustrum of a cone reversed") |

## Left out on purpose

- **When and why he went blind** (from 1802 in one source, childhood smallpox in others). The picture shows a stick and a guide, nothing more.
- **How deep the Wyre piles went** (11 1/2 ft in Mitchell's paper, 13 ft elsewhere). No depth label; the reveal model is not to a stated depth.
- **The timber upper supports** Mitchell's paper mentions over the iron piles. The model's legs are iron all the way up, true of the part in the sand.
- **Maplin Sand, the corkscrew story, Trinity House, the Tyne moorings.** Outside the story.
- **A crew count at Wyre.** Four men are shown at the capstan (inside the documented 4 to 8 for his method); no number is labelled.

## Wording to watch

- The sailor and both his lines are dramatised (pill: A SAILOR). He is a composite.
- "had sunk plenty of ships": the pill says SHIPWRECKS with no number; the wreck on the quay flight is illustrative.
- "screwed a lighthouse": the turning is done by work crews; Mitchell is shown supervising with a hand on a finished pile, never at the bars.
- The capstan is documented for his method, not for Wyre specifically.
- The stone tower that sinks on the bank is what would happen, shown; no such tower was built (pill: SINKS).
- "PATENTED 1833" on screen: the narration says only "already patented"; 1833 is from Wikipedia and the Science Museum Group.
- Mitchell is blind: a walking stick, a guide's hand on his arm, finding the model and the screw pile by touch, calm or happy faces. Never mocked; no cause or date for his blindness.
- "The sandbank became the anchor" simplifies: the blade also spread the tower's weight downward. The reveal shows only the pull, which answers the storm question.
- The lighthouse's house, colours, lantern and dressing are our design; the seven piles (six on a hexagon round a centre pile), the screw blades and a lantern on a raised house follow the sources. Fleetwood is a row of houses on a far shore; the quay is an unnamed harbour.

## Places (cards)

### Place: the site, North Wharf Bank (flights 1, 5, 6, 7) — `places/site.js`
- **Purpose:** the hook (the act itself), the capstan work, the finished light mocked from a boat, the light coming on and the waves passing through.
- **Hero prop:** the screw-pile light (`props.js`, `makeScrewLight`): seven iron piles with collars and bolts, broad helical screw blades and points under the sand, two rings of girders and spokes, crossed tie rods with brass turnbuckles, a planked hexagonal deck with a red fascia and a white rail, the keepers' house (white walls, red corner posts, windows, a green door, a red roof, a stove pipe), a gallery with brass rails, a glazed lantern with brass astragals, a lamp in a lens drum, a red dome, a vent ball and a weather vane, a ladder up one leg, a fog bell, a davit, water butts and a coal box. Building state: four finished pile stubs with coupling flanges, the pile being turned with a capstan head (oak drum, iron hoops, four bars), sheer legs over the next pile's mark.
- **People:** flights 1 and 5: four work hands walk the capstan round (`walkRound`, hands on the bars, the drum and pile turn and sink with the same angle); in flight 1 Mitchell (top hat, dark coat, white hair, stick) keeps his left hand on a finished pile, looks toward the capstan and nods on "lighthouse"; his guide (brown suit, cap) stands at his right with a hand on his shoulder (both stay there in flight 5, mostly out of frame). Flight 6: the sailor stands in a rowing boat by the legs, looks up at them, points up at them on "point", laughs and talks to us on "say", shrugs on "all you've got", points again on "between". Flight 7: no people (the lamp is lit).
- **Flight:** 1: on Mitchell at the pile (BLIND ENGINEER), across to the men at the capstan, rising. 5: low by the capstan crew, rising over the ring of piles. 6: high above the house (the legs thin below), dropping down to the sailor in his boat with the legs rising behind him. 7: wide on the light at dusk with Fleetwood behind; the lamp comes on; in under the deck to the lantern high above; down to the water between the legs.
- **Dressing:** foreground: tide pools, shells, weed and stones, a toolbox, buckets, rope coils; midground: two piles on skids, flagged stakes, a timber stack, barrels, crates, a sledge with a pile section, a lantern post, a beached work boat, an anchor; background: the bank's edge and the sea, a brig at anchor, a brig under sail, Fleetwood's low shore and houses (lit windows at dusk), fells in haze. High tide: the swells, foam rings round the legs.
- **Light:** `GOLDEN` turned toward the camera (flights 1, 5); `DAY` (flight 6); a cooled `DUSK` (flight 7) with a calmer sea.
- **Labels:** BLIND ENGINEER ("blind"), THIN? ("thin"), 1840 ("1840"), WYRE LIGHT ("Wyre"), OFF FLEETWOOD ("Fleetwood"), WAVES PASS THROUGH with a tick ("roll").

### Place: the quay (flights 2, 4) — `places/quay.js`
- **Purpose:** who and when; then the doubt, the proposal and the patent.
- **Hero prop:** flight 2: a brig wrecked on a sandbank offshore, heeled over, surf and spray round it. Flight 4: the model light on iron legs standing in a wooden tray of sand on a trestle table, and beside it a hand-sized brass screw pile that turns down into the sand.
- **People:** flight 2: Mitchell walks the quay with his stick, his guide's hand under his arm; he stops on "problem" and turns his head to the sea, worried; the guide looks out and points at the wreck on "sunk". Flight 4: the sailor on a crate asks us his question (talks from "sailor", shrugs on "what", points out to sea on "storm", then looks at Mitchell); Mitchell at the table puts his hand on the model on "proposed" and speaks, touches the sand on "down", turns the screw pile on "screw" and gives us a pleased look; the guide holds up the PATENT sheet on "patented", then looks at Mitchell.
- **Flight:** 2: in front of the pair as they walk, swinging round past them to the wreck far off. 4: on the sailor, across to Mitchell and the model, in on the tray, across to the guide and the patent, back to Mitchell and the screw pile.
- **Dressing:** setts with a granite coping and a weed-stained quay wall, stone steps, bollards, rope coils, barrels, crates, sacks, a handcart with a barrel, a net rack, lobster pots, a timber crane, gas-style lamp posts, three brick warehouses (SHIP CHANDLER, BONDED STORES), a brig alongside, two dinghies, a breakwater with a harbour light, hills behind; on the table a lamp, a rolled drawing, an inkwell and pen, a coil of line, Mitchell's stick leaning on it.
- **Light:** a clearer `GOLDEN` (sun turned per flight).
- **Labels:** 1830s ("1830s"), ALEXANDER MITCHELL ("Alexander"), SHIPWRECKS with a cross ("sunk"), A SAILOR ("sailor"), IRON LEGS with a tick ("iron"), PATENTED 1833 ("patented"), SCREW PILE ("screw").

### Place: the bank (flight 3) — `places/bank.js`
- **Purpose:** why a bank needs a light and why nobody could build one there.
- **Hero prop:** the bank itself and what happens on it: a probe that slides into the sand, a ship aground (heeled over, crates and a broken spar on the sand, spray), a stone tower that sinks and leans into a bulge of sand.
- **People:** a surveyor (plain red shirt, cap, moustache) holds an iron probe; it slides down into the sand on "soft" (a puff of sand, a surprised face); he lets go, looks one way and the other on "There", shrugs on "rock".
- **Flight:** high over the breakers on the bank's edge, down to the surveyor, along the bank past the ship aground, on to the stone tower as it sinks. Camera points are evened out (`path.js`) so the spline cannot loop.
- **Dressing:** foreground: tide pools, shells, weed, stones, his tool bag, flagged pegs, footprints; midground: the wreck and its spilled cargo; background: breakers and surf, a brig standing off, a low coast and hills.
- **Light:** `DAY`, sun from the camera side.
- **Labels:** NEEDS A LIGHT ("light"), SOFT SAND ("soft"), NO ROCK with a cross ("rock"), SINKS with a cross ("weight").

### Place: the reveal (flight 8) — `places/reveal.js`
- **Purpose:** the mechanism, then the last line.
- **Hero prop:** a glossy half-size model of the light standing in a see-through block of layered sand under a glass slab of rippling water, with brass edges, on a blue plinth with a brass ring and a WYRE LIGHT, 1840 plate, in a dark studio with lit posts. Moving parts: a column of lit sand over the front blade, a red arrow tugging up on the pile, the lit sand widening into an upside-down cone full of glinting grains (Mitchell's "frustum of a cone reversed"), then a cone under every pile.
- **People:** none.
- **Flight:** from three-quarter on the model, down through the sand face to the front pile's blade, back out to see the pull and the cone, then up and back to the whole light with every cone lit.
- **Light:** a dark showroom mood (`STAGE`), cool key, strong bloom on the lamp and the cones.
- **Labels:** SCREW BLADE ("broad"), SAND ON TOP ("sand"), PULL ("pull"), MASS OF SAND ("mass"), THE ANCHOR with a tick ("sandbank").

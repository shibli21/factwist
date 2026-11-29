# The Steamer That Carried Sixteen to Freedom

> **2026-11-29: rewritten for the loop.** The approved words are now in `voiceover.txt` (from `script.loop.md`, the
> `writing-shorts-scripts` rewrite, approved as the loop pilot). `script.loop.md` holds the beat table, seam, audit and the
> new facts with sources; the plan below is the earlier version and is kept for its fact map.


Factwist video 041. Format: the mocked maker turned escape (an enslaved pilot who takes the ship he works on, a crewman's doubts, the danger from the side he is trying to reach). Hook formula: the baffling act ("An enslaved sailor put on a captain's hat and took a Confederate steamer."). 216 words (`voiceover.txt`, locked, approved, the corrected script from `facts.md`). Narration: the locked Fenrir style (preset `fenrir`), one request, **not made yet**. Title is 43 characters.

**All times in this file and in `timing.json` are estimates** (phase 1 of the builder brief): 216 words at 218 words a minute from 0.0 s (`words.estimated.json`), so about 59.4 s of speech and `frames` = 1798 (59.93 s). Phase 2 puts the real word times from `sentence_times.json` into `W` and `CUT` (every key is named after its word), keeps the `frames` that `narrate.py` sets, and re-checks every beat. Time literals to re-check in phase 2: the Planter's arrival at the second wharf (`ARR` in `places/wharf.js`, tied to `CUT.s4`), her stop beside the Onward (`STOP` = 46.0 in `places/onward.js`, between "alongside" and "Smalls"), the harbour speed origin (28.5 in `places/harbour.js`), and the reveal's middle camera point (51.9 in `places/reveal.js`). Everything else is `W.x`, `CUT.x` or an offset from one.

Status: phase 1 (picture built on estimated times, no sound yet, no thumbnail).

## Beats (estimated times)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.58 | An enslaved sailor put on a captain's hat and took a Confederate steamer. | 1 wharf, night: Smalls takes the straw hat from the pilothouse ledge, puts it on, takes the wheel; the steamer moves off |
| Setup | 3.58 to 11.56 | You see, in 1862, Robert Smalls worked aboard the Planter in Charleston Harbour. The Confederacy used the ship in the war. Smalls and his fellow crew members were enslaved. | 2 wharf, by day (earlier): Smalls at the wheel, the captain in the straw hat, the name on the paddle box, two soldiers with cargo, the crew at work |
| The plan, the doubter | 11.56 to 22.57 | If they could get their families aboard and reach the Union fleet, they could be free. A crewman might have asked, what if someone recognises us? What if someone shoots? The men knew the water, but both sides had guns. | 3 cabin, night: a chart of the harbour, the route drawn out to the fleet, the crewman's two questions, Smalls traces the channel, guns ringed on both sides |
| Escalation | 22.57 to 27.52 | In the early hours, they set out and picked up their families. Sixteen people were aboard, including children. | 4 a second wharf, night: the Planter comes in, the families cross two planks and gather aboard |
| Escalation | 27.52 to 29.45 | They made it past the Confederate forts. | 5 harbour, first light: Smalls at the wheel in the straw hat, Fort Sumter sliding past behind him, a sentry watching |
| Disaster | 29.45 to 36.33 | Then a Union ship prepared to fire. The danger the crewman feared had followed them all the way to the people they'd come to find. | 6 USS Onward, dawn: the gun crew runs a gun out, the officer at his glass; along the gun's aim to a dark steamer in the haze |
| Disaster | 36.33 to 41.28 | After risking their lives to get this far, they still had to make themselves understood across the water. | 7 at sea, dawn: the families and crew on the foredeck, worried; Smalls above them at the wheel; a crewman points ahead |
| Twist | 41.28 to 48.99 | The Union crew spotted a white bedsheet on the mast. The ships drew alongside each other. Smalls handed over the Planter. The sixteen people aboard had reached freedom. | 8 Onward: the officer lowers the glass and points; the sheet on the mast; the gun crew stands back; alongside; Smalls takes off the hat and hands her over; the families cheer |
| Mechanism reveal | 48.99 to 57.52 | Here is why it mattered. To the Union crew, the ship looked like an enemy vessel. That ordinary sheet was the first thing they could see that told a different story. | 9 reveal: the Union officer by a big brass telescope; a model of the Planter glows red (enemy), the sheet lights up, a line of sight runs to it, the glow turns green |
| Last line | 57.52 to 59.45 | Thirteen years later, Smalls sat in Congress. | 10 the House, 1875: Smalls at his desk among the members |

## Rulebook check

- Hook: 13 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," opens the setup at about 3.6 s; the stakes (freedom for the crew and their families) by 16 s.
- Doubter: a dramatised crewman with two questions (recognised, shot), 16 to 20 s; the danger is documented ("certain death", House Report No. 120).
- Escalation and disaster: the escape and the pick-up (22.6 to 29.5 s), then the Union gun (29.5 s); the twist at the sheet (41.3 s).
- Mechanism reveal in the last quarter (from 49.0 s of 59.9): a built, lit in-world model with an x-ray glow that turns from red to green, the sheet lit, a line of sight from the telescope.
- Last line: 7 words, ends about 0.5 s before the video does. No outro, no call to action.
- 216 words (target 210 to 230); about 59.9 s (target 55 to 70) at the estimated pace. A real Fenrir take (often about 230 wpm) may land near 57 s.
- 10 place visits (target 6 to 10), 9 joins (target 8 to 12): whip, flash, whip, whip, flash, whip, whip, flash, flash.
- Flights 1 and 2 are both on the Charleston waterfront: the time jumps back from the night of the escape to an ordinary working day (whip). Flights 6 and 8 (the Onward) and 5 and 7 (the harbour) are each split by another place.
- Title: "The Steamer That Carried Sixteen to Freedom", 43 characters, no "warship".

## Fact map

Checked 2026-11-27 (see `facts.md`; pages fetched and read, including Du Pont's dispatch of 14 May 1862).

| Claim in the script | Status | Sources |
|---|---|---|
| An enslaved sailor put on a captain's hat and took a Confederate steamer | confirmed | [NPS, The Planter](https://home.nps.gov/articles/000/the-planter.htm); [NPS, Robert Smalls](https://www.nps.gov/people/robert-smalls.htm); [Wikipedia, Robert Smalls](https://en.wikipedia.org/wiki/Robert_Smalls) |
| 1862, Robert Smalls worked aboard the Planter in Charleston | confirmed | NPS, The Planter (crew list: Smalls, helmsman); NPS, Robert Smalls |
| The Confederacy used the ship in the war | confirmed | NPS, The Planter (leased; a dispatch and transport boat for Confederate troops and arms; laid harbour defences) |
| Smalls and his fellow crew were enslaved | confirmed | NPS, The Planter (three white officers, seven enslaved crewmembers) |
| Plan: families aboard, reach the Union fleet, be free | confirmed | NPS, The Planter; [NPS, "A Strike for Freedom"](https://www.nps.gov/reer/learn/historyculture/the-planter-a-strike-for-freedom.htm) (House Report No. 120: "Failure and detection would have been certain death") |
| A crewman's two questions | dramatised; the danger is documented | NPS, "A Strike for Freedom" |
| In the early hours they set out and picked up their families | confirmed | NPS, The Planter (about 3:00 a.m., 13 May 1862; families waiting on the Etiwan at North Atlantic Wharf); Wikipedia (stopped at another wharf) |
| Sixteen people aboard, including children | confirmed | NPS, The Planter ("16 freedom seekers"); [Du Pont's dispatch](https://www.battlefields.org/learn/primary-sources/robert-smalls-bold-feat-so-skillfully) ("eight contrabands ... Five colored women and three children") |
| They made it past the Confederate forts | confirmed | NPS, The Planter (Castle Pinckney, Fort Ripley, Fort Johnson, Fort Sumter about 4:15 a.m.) |
| Then a Union ship prepared to fire | confirmed | NPS, The Planter (USS Onward readied her guns); Du Pont |
| The Union crew spotted a white bedsheet on the mast | confirmed | NPS, The Planter ("a bedsheet up the mast"); Du Pont (the Onward's commander "made out the white flag"); Wikipedia |
| The ships drew alongside; Smalls handed over the Planter | confirmed | NPS, The Planter ("pulled alongside the Onward"); NPS, Robert Smalls |
| The sixteen had reached freedom | confirmed | NPS, The Planter |
| To the Union crew it looked like an enemy vessel; the sheet told them otherwise | confirmed (a fair reading) | NPS, The Planter; Du Pont |
| Thirteen years later, Smalls sat in Congress | confirmed | [US House History, Robert Smalls](https://history.house.gov/People/Detail/21764) (served from 4 March 1875) |

## Left out on purpose

- **The crew count.** Sources differ (seven, eight). Only "16" is on screen (16 PEOPLE ABOARD, 16 PEOPLE FREE); flight 4 shows five women, three children and the crew without a count.
- **When the sheet went up** relative to the Onward readying her gun (NPS and Du Pont differ). The picture never shows it being raised. In flight 6 the Planter is only a dark shape in the dawn haze, too far off to make anything out, with her own smoke blown ahead of her over the bow and foremast; her masthead is never in shot in the harbour flights; the sheet is first seen when the Union officer spots it (flight 8).
- **Who was at the wheel.** NPS says Abram Allston steered while Smalls played the captain. The picture shows only Smalls in the pilothouse in the straw hat; no one else is shown steering.
- **Signals at Fort Sumter, the fog, the four guns aboard, Smalls's words at the handover.** No signals are shown, the Planter carries no guns, and Smalls says nothing on screen at the handover (he takes off the hat and holds out his hand).
- **Fort Ripley, Castle Pinckney, Fort Johnson by name.** Only Fort Sumter is named; the cabin chart shows four forts as tokens.
- **The Etiwan.** The families wait on the second wharf ("NORTH WHARF" on a sign), not shown aboard the Etiwan.
- **The prize money, his later command of the Planter, his war service.**

## Wording to watch

- The crewman and his questions are dramatised; the danger is documented.
- "Took a Confederate steamer": a leased transport, not a warship. The Planter carries crates, not guns; the Confederate side is shown only by two soldiers in plain grey (no badges) and a pill CONFEDERATE TRANSPORT. No Confederate flag anywhere; Fort Sumter's flagstaff is bare.
- "Put on a captain's hat": a wide straw hat like the captain's (the captain wears the same hat and coat in flight 2), not a naval cap.
- "Picked up their families": the families board at a second wharf after she has set out (flight 4).
- "The Union crew spotted a white bedsheet": shown as the officer lowering his glass and pointing; the sheet is already up when it is first seen, and never shown going up.
- "Prepared to fire": the gun is run out and nothing is fired; no one is hit anywhere.
- "Charleston Harbour" and "recognises" are British spellings; the burned captions will show them.
- The pills say what the words say: CHARLESTON, 1862; THE PLANTER; CONFEDERATE TRANSPORT; ENSLAVED CREW; UNION FLEET; FREEDOM; GUNS ON BOTH SIDES; 16 PEOPLE ABOARD; FORT SUMTER; USS ONWARD; READY TO FIRE; WHITE BEDSHEET; HANDED OVER; 16 PEOPLE FREE; ENEMY VESSEL?; WHITE SHEET; HOLD FIRE; U.S. CONGRESS, 1875.
- The cabin meeting is a dramatisation; the chart is our own drawing of the harbour (not to scale).
- People: Smalls, the crew and the families are drawn with brown skin tones in plain period working clothes and dresses; no chains, no caricature. The Union officer is a composite (no rank marks). The 1875 chamber and its members are illustrative.

## Places (cards)

### Place: the Charleston waterfront (flights 1, 2, 4) — `places/wharf.js`
- **Purpose:** the hook (the hat and the steamer), the setup (who, where, what the ship was used for, the enslaved crew), and the pick-up of the families.
- **Hero prop:** the Planter (`ships.js`): a side-wheel steamer with a black hull and cream stripe, a planked deck and guards, a deckhouse with shuttered windows (lit at night), a hurricane deck on posts with a rail, two black stacks abreast with flared crowns, brass bands and guys, a steam whistle, a bell, paddle boxes painted with a gold and teal sunburst and PLANTER, the paddle wheels (spokes and buckets), an open pilothouse with a spoked wheel, red and green running lights and a PLANTER board, a foremast with a yard, shrouds and halyard, capstan, bitts, anchor, jackstaff and flagstaff (bare), firewood stacks, barrels, coils, a lifeboat on davits, portholes, the name on the bow, a rudder, lanterns.
- **People:** flight 1: Smalls in the dark coat looks at the straw hat on the ledge, picks it up on "captain's", puts it on on "hat", takes the wheel with both hands on "took". Flight 2: Smalls at the wheel in a work shirt; the captain beside the pilothouse in the same straw hat and coat, hands on hips; two soldiers in plain grey by their crates (one points at the cargo on "used", the other nods); four crewmen: two carry crates forward, one kneels at a coil at the bow, one hauls on the halyard; they look up at us on "enslaved". Flight 4: Smalls at the wheel in the hat; a deckhand waves the families on; five women (one with a lantern) and three children wait at the wharf's edge, cross on two planks from "picked", gather on the deck and guard and turn to us on "Sixteen".
- **Flight:** 1: close on Smalls through the pilothouse front, out and up over the wharf as the wheels start and the smoke thickens. 2: Smalls at the wheel, round and down to the paddle box name, along to the soldiers, round the bow to the crew walking toward us. 4: over the foredeck looking at the families on the wharf, up and round to the bow side as they gather.
- **Dressing:** foreground: bollards, coils, cotton bales, barrels, crates, a hand cart, a derrick, gas lamps, a WHARF 3 / NORTH WHARF sign, gravel on the planks; midground: the wharf edge with two rows of piles and a fender, the planks; background: brick warehouses (COTTON, SHIP STORES), the town's pastel roofs and four steeples, the far shore across the harbour.
- **Light:** `NIGHT` (a cool moonlit key, lit windows and lamps) for flights 1 and 4; golden day for flight 2.
- **Labels:** CAPTAIN'S HAT ("hat"), CHARLESTON, 1862 ("1862"), ROBERT SMALLS ("Smalls"), THE PLANTER ("Planter"), CONFEDERATE TRANSPORT ("used"), ENSLAVED CREW ("crew"), 16 PEOPLE ABOARD ("Sixteen").

### Place: the cabin (flight 3) — `places/cabin.js`
- **Purpose:** the plan and the doubter.
- **Hero prop:** the chart on the table: a hand-drawn harbour (Charleston, the islands, the channel, a compass rose, words), four brick-red fort tokens, three blue fleet ships, a small wooden Planter token that slides out along a red dashed route, brass weights, dividers, two cups; red rings pulse round every fort and every fleet ship on "both sides".
- **People:** Smalls behind the table taps the wharf on "families" and "aboard", slides the token out to the fleet from "reach" to "fleet", smiles on "free"; two crewmen nod. The crewman in the cap turns worried on "crewman", speaks his line from "asked", points at Smalls on "recognises", looks shocked and points at Fort Sumter on "shoots". Smalls traces the channel with four taps on "knew the water".
- **Flight:** low and close over the chart following the route, back to the faces on "free", on the crewman for his questions, back to Smalls tracing, up over the chart for the guns.
- **Dressing:** two bunks with blankets and pillows, a sea chest, barrels, crates, a coil of rope, an iron stove with a glowing door, a shelf of tins and bottles, a coat stand, a porthole with a night sky, a wall clock, papers pinned to the wall, a rug, a hanging lamp and a table lantern, ceiling beams, plank walls.
- **Light:** `LAMP`, warm lamplight (two point lights).
- **Labels:** UNION FLEET ("Union"), FREEDOM with a tick ("free"), GUNS ON BOTH SIDES with a cross ("both").

### Place: the harbour mouth and the sea (flights 5, 7) — `places/harbour.js`
- **Purpose:** past the forts; the danger still ahead.
- **Hero prop:** the Planter under way (her wheels turning, smoke, bow and stern wakes), and Fort Sumter (`makeFort`): a five-sided brick fort with two tiers of arched embrasures, a parapet with merlons, a bare flagstaff, rocks round its foot.
- **People:** flight 5: Smalls at the wheel in the straw hat, a glance back at the fort, then ahead; a sentry with a lantern on the wall watches. Flight 7: five women, three children and two crewmen on the foredeck, worried; a mother's hand on her child from "risking", two women look at each other on "still", a crewman points ahead on "understood" and everyone looks out; Smalls at the wheel above them.
- **Flight:** both ride with the ship. 5: Smalls at eye level, the fort wall behind him. 7: from the bow, low, looking back at the faces; the masthead never in shot.
- **Dressing:** channel buoys, the far shores with trees, a second low fort, a lighthouse, the sea.
- **Light:** `FIRST` (first light, blue with a pink east) for flight 5, `DAWN` for flight 7.
- **Labels:** FORT SUMTER ("made").

### Place: the USS Onward at the blockade (flights 6, 8) — `places/onward.js`
- **Purpose:** the disaster (a Union gun) and the twist (the sheet, alongside, freedom).
- **Hero prop:** the Onward (`ships.js`): a black hull with a white band of painted ports and copper below, bulwarks with a cap rail and an open gun port, three masts with tops, yards and furled sails, shrouds, a bowsprit, the stern wheel and binnacle, hatch gratings, casks, shot racks, a boat on skids, a capstan, a lantern, a bell, the US ensign; the hero carriage gun (wooden truck carriage, iron barrel) that runs out through the port.
- **People:** the Union officer (navy uniform, peaked cap, moustache) watches through his glass; two sailors run the gun out on "prepared", a third watches; on "spotted" the officer lowers the glass and points, the gun crew stand back; he raises a hand on "mast"; he nods at the handover. On the Planter: Smalls steers in, leaves the wheel, comes to the rail, takes off the hat on "Smalls", holds out his hand on "handed"; the families and crew on the foredeck cheer on "sixteen".
- **Flight:** 6: outside the hull at eye level on the gun crew and the officer, then along the gun's aim out to the steamer in the haze. 8: on the officer, up to the sheet on the mast, a high view over both ships, down to Smalls at the rail, across to the cheering families.
- **Dressing:** the sea, four other blockade ships on the horizon, the low coast far behind the Planter.
- **Light:** `DAWN`: hazier in flight 6 (the Planter is a ghost), clearer in flight 8.
- **Labels:** USS ONWARD ("Union"), READY TO FIRE with a cross ("prepared"), WHITE BEDSHEET ("bedsheet"), HANDED OVER with a tick ("handed"), 16 PEOPLE FREE with a tick ("sixteen").

### Place: the reveal (flight 9) — `places/reveal.js`
- **Purpose:** why the sheet mattered.
- **Hero prop:** a glossy model of the Planter turning on a round tile of water on a navy plinth (brass rings, brass studs); an x-ray copy over her that glows red on "enemy" and turns green on "different"; her sheet glows white on "sheet"; a big brass telescope on a wooden tripod (navy tube, brass draw tubes, rings, sunshade, lens, eyepiece, focus knob, yoke, leg bands) that follows the sheet, and a line of sight from its lens to the sheet on "first".
- **People:** the Union officer by the telescope: looks at us on "Union crew", stern at the model on "enemy", points at the sheet on "sheet", nods on "different".
- **Flight:** on the officer's face, out over him and the telescope, round to the model, in to the glowing sheet, back out over both.
- **Dressing:** a dark glossy floor with a grid, a back wall, four brass stanchions with a red rope.
- **Light:** `STAGE`, a dark showroom with a cool key.
- **Labels:** ENEMY VESSEL? with a cross ("enemy"), WHITE SHEET ("sheet"), HOLD FIRE with a tick ("different").

### Place: the House of Representatives, 1875 (flight 10) — `places/congress.js`
- **Purpose:** the last line.
- **Hero prop:** the chamber: two rows of members' desks with inkwells and papers, swivel chairs, the Speaker's rostrum, a US flag, columns, a gallery with a brass rail and red drapes, tall bright windows, two portraits, a chandelier, a rug.
- **People:** Smalls in a dark suit at his desk in the front row, nine other members seated; he looks up at us on "Smalls" and nods on "sat".
- **Flight:** a short push in on him from the rostrum side.
- **Light:** `HALL`, warm daylight.
- **Labels:** U.S. CONGRESS, 1875 ("Thirteen").

## Kit additions

- `engine/src/kit/toy/hull.js` (new file): `hullGeometry` and `bandTex`, the smooth ship hull and banded paint, lifted from 024's `ships.js` so any video can build a ship.
- `engine/src/kit/actor/wardrobe.js`: a `straw` hat (wide woven brim, low crown, dark band) in `HATS`. Additive.

**Narration changed (2026-11-29, the user's choice):** the Fenrir take was replaced by the ElevenLabs voice "Factwist Storyteller Bright" (`eleven_v4`, preset `el_bright`), picked from five ElevenLabs takes of this script (`audio/voice-samples/listen/`). Same words; W, CUT and the time literals in `places/` and `sounds.py` were moved onto it word by word (largest shift about 0.8 s). The Fenrir audio, sentence times and timing are kept in `audio/fenrir/`.

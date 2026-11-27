# The Man Who Shipped Ice to the Tropics

Factwist video 031. Format: the mocked maker (a merchant laughed at for shipping pond ice to the tropics). Hook formula: the baffling act ("He filled a ship with frozen pond water and sailed it to the Caribbean."). 207 words (`voiceover.txt`, locked; corrected after the fact check: "A Boston newspaper joked it might prove a slippery speculation"). Narration: the locked Fenrir style (preset `fenrir`), one request, **not made yet**. Title: "The Man Who Shipped Ice to the Tropics" (38 characters).

**All times in this file and in `timing.json` are estimates** (phase 1 of the builder brief): 207 words at 218 words a minute from 0.0 s (`words.estimated.json`), so about 56.97 s of speech and `frames` = round((207 / 218 x 60 + 0.5) x 30) = 1724 (57.47 s). Phase 2 puts the real word times from `sentence_times.json` into `W` and `CUT` (the key names are tied to words), keeps the `frames` that `narrate.py` sets, adjusts the few time literals in the places (in `boston.js`: `25.35`, the mason's pick-up just before the 1833 shot, and `30.65`, the deckhand looking up; in `martinique.js`: `10.3`, a point of the café flight), and re-checks every beat.

Status: phase 1 (picture built on estimated times, no sound yet).

## Beats (estimated times)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.85 | He filled a ship with frozen pond water and sailed it to the Caribbean. | 1 Boston wharf, 1806, snow: a rough slab lowers into the brig's hatch past Tudor; up and out to the whole brig |
| Setup | 3.85 to 9.36 | You see, in 1806, Frederic Tudor was a young Boston merchant with an idea. New England's ponds froze in winter. | 2 the frozen pond at Rockwood: Tudor, a finger up on "idea"; over the ice to the cutters sawing slabs |
| Stakes | 9.36 to 13.76 | In Martinique, people could buy a drink, but they could hardly buy ice to cool it. | 3 Saint-Pierre café: a warm drink, no ice, a shrug |
| Mockery | 13.76 to 17.89 | Tudor sent a shipload south. A Boston newspaper joked it might prove a slippery speculation. | 4 Boston wharf: the brig sails off; a merchant laughs over the Gazette |
| Disaster | 17.89 to 20.92 | In Martinique, there was nowhere cold to store what was left. | 5 Saint-Pierre quay: the slabs melt on the hot stones |
| Low point | 20.92 to 25.87 | Tudor lost money, and a few years later he landed in debtors' prison. But Tudor kept at it. | 6 debtors' prison: the ledger's loss; Tudor behind bars takes up the pen |
| Escalation | 25.87 to 31.65 | His suppliers learned to cut blocks that stacked like bricks. In 1833, he sent a new cargo from Boston to Calcutta. | 7 Boston wharf, 1833: a wall of square blocks laid like brickwork, old Tudor, the Tuscany's packed hold |
| Doubter | 31.65 to 39.36 | This time the ship crossed the equator twice. In the Indian heat, a dockworker looked up at the ship. Four months at sea? It'll be water by now. | 8 Calcutta: the Tuscany glides in; the dockworker looks up and laughs |
| Payoff | 39.36 to 44.31 | Then they opened the hold. Out came slabs of ice so clear a local writer marvelled at them. | 8 (same flight): boards off, cold air spills out, a clear block swings over to the quay; the writer writes |
| Mechanism reveal | 44.31 to 55.05 | Here is the trick. The blocks were packed tightly together. Around them was insulation made with dried bark from tanneries. That padding slowed the heat getting into the stack. Some ice melted, but a remarkable amount was still solid. | 9 reveal: a cut-open model of the hold; blocks pack tight, bark rises round them, hay drops on top, heat motes die in the bark, a few outer blocks shrink |
| Last line | 55.05 to 56.97 | Boston had just sold Calcutta a winter. | 10 Calcutta quay: the dockworker with a glass with ice in it |

## Rulebook check

- Hook: 14 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," opens the setup at about 3.9 s; the stakes (no ice in the tropics) by 13.8 s.
- Mockery: the documented Boston Gazette pun (about 15 s), worded as "joked it might prove"; a second, dramatised doubter in Calcutta (about 37 s).
- Escalation: the first cargo melts and Tudor ends in debtors' prison; he keeps at it; square blocks; the 1833 cargo crosses the equator twice.
- Payoff at about 39 to 44 s: the hold opens and clear ice comes out.
- Mechanism reveal in the last quarter (from 44.3 s of 57.5), inside the world: a built, lit, cut-open model of the hold with moving parts and pills on their words.
- Last line: 7 words, ends about 0.5 s before the video does. No outro, no call to action.
- 207 words (target 210 to 230: 3 short); about 57.5 s (target 55 to 70) at the estimated pace.
- 10 place visits (target 6 to 10), 9 joins: whip, whip, whip, whip, flash, flash, whip, flash, flash.
- Title: "The Man Who Shipped Ice to the Tropics", 38 characters (the "[Old Object / Man] That ..." family).

## Fact map

Checked 2026-11-27 (see `facts.md`; pages fetched and read; Smithsonian refused the fetch and is not used).

| Claim in the script | Status | Sources |
|---|---|---|
| He filled a ship with frozen pond water and sailed it to the Caribbean | confirmed | [Wikipedia, Frederic Tudor](https://en.wikipedia.org/wiki/Frederic_Tudor) (brig *Favorite*, ice from the family farm Rockwood, left 10 Feb 1806 for Martinique); [HistoryNet](https://www.historynet.com/how-pioneering-entrepreneurs-helped-19th-century-america-keep-cool/) ("ice cut from the family pond", bound for St. Pierre) |
| 1806, Frederic Tudor was a young Boston merchant | confirmed | Born 4 Sept 1783, so 22 (Wikipedia; HistoryNet "then 22") |
| New England's ponds froze; in Martinique ice could hardly be had | confirmed | [Wikipedia, Ice trade](https://en.wikipedia.org/wiki/Ice_trade); [National Geographic](https://www.nationalgeographic.com/culture/article/frederic-tudor-king-ice) |
| A Boston newspaper joked it might prove a slippery speculation | confirmed as worded | Boston Gazette: "No joke. A vessel has cleared at the Custom House for Martinique with a cargo of ice. We hope this will not prove a slippery speculation." (quoted by Wikipedia and HistoryNet) |
| Nowhere cold to store what was left | confirmed | National Geographic ("no ice houses in Martinique"); HistoryNet ("St. Pierre had no icehouse") |
| Tudor lost money | confirmed | about $4,500 (Wikipedia, HistoryNet) |
| A few years later, debtors' prison | confirmed | Wikipedia (1812 and 1813); [Saturday Evening Post](https://www.saturdayeveningpost.com/2023/07/the-surprisingly-cool-history-of-ice/) (1809 to 1813) |
| Suppliers learned to cut blocks that stacked like bricks | confirmed in substance | Wikipedia, Ice trade (Wyeth's cutter, uniform square blocks pack more ice); HistoryNet (Wyeth hired 1824) |
| In 1833 a new cargo from Boston to Calcutta | confirmed | HistoryNet (ship *Tuscany*, 180 tons); [Mechanics' Magazine 1836 reprint of the Journal of the Asiatic Society of Bengal, 1834](https://todayinsci.com/T/Tudor_Frederic/IceTradeAmericaToIndia.htm) (shipped May 1833, Calcutta September 1833) |
| Crossed the equator twice | confirmed | Asiatic Journal account ("crossing the line twice") |
| Four months at sea | confirmed | Asiatic Journal ("four months and seven days"); National Geographic |
| Slabs of ice so clear a local writer marvelled | confirmed | Asiatic Journal ("the clearest crystal ice") |
| Blocks packed tightly together | confirmed | Asiatic Journal ("packed or built together so close as to leave no space between them") |
| Insulation made with dried bark from tanneries | confirmed | Asiatic Journal (a foot of "tan; that is, the refuse bark from the tanners' pits, thoroughly dried"; a foot of hay on top) |
| Some melted, a remarkable amount still solid | confirmed | about 180 tons loaded, about 100 tons landed (Asiatic Journal, Wikipedia); HistoryNet "about two-thirds" |
| Boston had just sold Calcutta a winter | metaphor | the ice was sold in Calcutta (Wikipedia, Ice trade) |

## Left out on purpose

- **Tonnage** of the 1806 cargo (80 or 130 tons by source) and of the 1833 arrival (100 tons, two-thirds, 55 tons lost): no number on screen; the pills say SOME MELTED and STILL SOLID.
- **Years and number of prison terms** (1809 to 1813, 1812 and 1813, or 1816): no year on the prison; the pill says DEBTORS' PRISON.
- **Who proposed Calcutta** (Samuel Austin or Tudor): no partner named or shown.
- **Sawdust**: the *Tuscany*'s account names tanner's bark and hay, so the reveal shows bark round the sides and under the stack and hay on top; no sawdust anywhere.
- **The 1806 age** (22 or 23): the script says "young".
- The ledger's "-$4,500" is the documented Martinique loss; the prison is not tied to it by any "so" (see below).

## Wording to watch

- The Calcutta dockworker and "Four months at sea? It'll be water by now." are dramatised; that many thought the venture a joke is documented.
- "His suppliers": nobody is labelled as a named supplier; the pill says SQUARE BLOCKS.
- "Then they opened the hold": the opening moment is staged (boards lifted, cold air, a block hoisted).
- "Tudor lost money, and a few years later he landed in debtors' prison": the debts came from several ventures; the picture puts the loss and the prison in one flight but adds no "so".
- "a local writer": the writer is unnamed and no newspaper or journal title is shown in Calcutta.
- The 1806 slabs are rough, hand-cut pieces; the square brick-like blocks appear only from the 1833 visit on.
- The Boston Gazette masthead appears on the merchant's paper (it is the documented paper); its pill reads SLIPPERY SPECULATION? with a question mark, because the paper hoped it would not prove one.

## Place cards

Times are estimates. Every place is a pure function of t; positions are in the place's own space.

### Boston wharf (`places/boston.js`): visits 1, 4, 7

- **Purpose:** the hook (ice into a ship), the departure and the joke, and the 1833 cargo.
- **Hero props:** the brig *Favorite* (`makeSailShip` in `props.js`: copper-sheathed hull with a painted port band, deck with a cut hatch and brass-lipped coaming, two masts with tops, yards, furled or set sails, shrouds and deadeyes, channels, bowsprit, figurehead, anchors on catheads, wheel, binnacle, skylight, capstan, bell, casks, coils, pin rails, stern lantern and lit windows, name boards, pennant: well over 8 kinds of small part); the ship *Tuscany* (three masts, hold built and packed with square blocks and bark); the derrick and the hanging slab; the wall of square blocks.
- **Visit 1 (0 to 3.78, cut):** February snow. The camera is on the brig's deck by the hatch; a rough slab on the derrick's rope lowers past Tudor (on deck, facing us, smug) into the hatch while a deckhand guides it; on "sailed" Tudor points south and the camera rises out over the starboard rail to show the brig. Pill TO THE CARIBBEAN.
- **Visit 4 (13.68 to 17.81, whip):** wide on the brig sailing off under set sails; in to a merchant on a barrel at the wharf edge reading the Boston Gazette, the brig behind him; he laughs on "joked", shakes his head, smug on "slippery". Pills 1806 (over the ship), SLIPPERY SPECULATION?
- **Visit 7 (25.79 to 31.57, flash):** no snow. A deckhand carries a square block from a sled and lays it in the gap of a two-course wall laid like brickwork on "stacked"; past old Tudor (grey hair, wrinkles, hands on hips, nods on "1833"); up over the Tuscany's rail to look into the hold packed with blocks, where a hand lays another. Pills SQUARE BLOCKS, 1833, BOSTON TO CALCUTTA.
- **Dressing:** foreground: barrels, coils, bollards, sled of slabs, hay bales and bark sacks (1833); midground: plank wharf with piles, derrick, gangplanks, capstan, hand cart, crates, sacks, lamp posts; background: five brick warehouses with signs (J. TUDOR & CO., SHIP CHANDLER, LONG WHARF, SAIL LOFT), a church spire, the harbour.
- **Light:** winter golden (`WINTER`), sun over the water onto the faces; 1833 golden. Snow drift on the wharf and roofs, falling snow and breath in 1806.

### The frozen pond (`places/pond.js`): visit 2

- **Purpose:** who Tudor is, and where the ice comes from.
- **Hero prop:** the frozen pond: glossy pale ice with scratches, an open channel of dark water with floating slabs, saw lines scored beside it.
- **Acting:** Tudor faces us, smug on "Tudor", talks on "young", finger up on "idea", turns to the cutters on "ponds". Two cutters saw the ice in strokes (chips fly at each); one looks up and nods on "froze".
- **Flight (3.78 to 9.28, whip):** in on Tudor, then round to his right and across the ice to the cutters.
- **Dressing:** fence with a ROCKWOOD sign, stump with an axe, crate, lantern post, barrel, sled of slabs, tongs, pike pole, bare trees, a farmhouse with chimney smoke, a snowy wood.
- **Light:** winter golden, snow falling. Pills 1806, FREDERIC TUDOR, PONDS FREEZE.

### Saint-Pierre, Martinique (`places/martinique.js`): visits 3, 5

- **Visit 3 (9.28 to 13.68, whip):** from the harbour down over the bright houses to the Café du Port; a man lifts his drink on "drink", stares at it, looks round on "hardly", shrugs sadly on "ice"; the waiter shakes his head. Chalkboard: RHUM, LIMONADE, CAFÉ, GLACE ? (struck out). Pills MARTINIQUE, NO ICE.
- **Visit 5 (17.81 to 20.84, whip):** along the quay by the moored brig: rough slabs on the hot stones shrink and their puddles spread; the sailor throws his hands up on "nowhere" and facepalms on "left"; a local shrugs and shakes his head; a market woman stands hands on hips. Pill NO ICEHOUSE.
- **Dressing:** ten stucco houses with shutters and balconies, palms, a striped parasol, café tables and chairs, bottles, fruit, crates of limes, barrels, sacks, the green mountain behind.
- **Light:** tropical day (`TROPIC`), high sun.

### Debtors' prison (`places/prison.js`): visit 6

- **Flight (20.84 to 25.79, flash):** close on the ledger (LOSS, -$4,500) with Tudor slumped behind it; back out through the open cell door to the bars on "prison"; on "But" he looks up, takes the pen, writes on "kept". Pills LOSS, DEBTORS' PRISON, KEPT AT IT.
- **Dressing:** barred window with a light shaft, cot with blanket and pillow, table, stool, candle, inkwell and pen, jug and cup, papers, peg rail with his top hat and coat, wall clock, straw, crate, barrel, wall ring and chain, a rat along the back wall, keys, lamp, the gaoler's stool, pail.
- **Light:** warm room light (`CELL`).

### Calcutta waterfront (`places/calcutta.js`): visits 8, 10

- **Visit 8 (31.57 to 44.23, whip):** wide as the Tuscany (topsails set) glides in; in to a dockworker (turban) who looks up on "looked", says the line on "Four months", points at the ship, laughs on "water"; the camera rises over the rail as two sailors lift the hatch boards on "opened" and cold air spills out; a clear block is hoisted on "Out came" past the camera, glinting on "ice" and "clear", swung over and set on the quay by the writer (pith helmet, notebook), who gasps and writes on "marvelled". Pills CALCUTTA, EQUATOR, TWICE, 4 MONTHS, CLEAR ICE.
- **Visit 10 (54.97 to end, flash):** the dockworker holds up a glass with ice in it, grinning; the block steams on the quay; the writer nods.
- **Dressing:** stone quay and ghat steps, five arcaded godowns, palms, jute sacks, bales, crates, barrels, coils, bollards, a striped awning, country boats on the river.
- **Light:** hot golden (`HOT`), sun low over the river behind the ship.

### Reveal (`places/reveal.js`): visit 9

- **Flight (44.23 to 54.97, flash):** orbit round a glossy cut-open model of the hold on a brass-rimmed plinth in a navy showroom.
- **Moving parts:** square ice blocks (instanced, see-through with frosted cores) slide together on "packed"; dried tan bark rises round the sides and under the stack on "insulation"; hay drops on top on "tanneries"; two brass heat lamps throw glowing motes that cross the air fast, slow in the planking and die in the bark, only a few reaching the ice (from "padding"); outer blocks shrink and a meltwater film spreads on "melted"; the rest stay whole.
- **Pills:** PACKED TIGHT, DRIED TANNER'S BARK, HEAT SLOWED, SOME MELTED, STILL SOLID.

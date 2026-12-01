# The Lamp That Faced Explosive Gas

Factwist video 044. Format: the mocked maker (an engine man who carries a flame into gas, warned by a pitman). Hook formula: the baffling act ("George Stephenson took a burning lamp into a mine full of explosive gas."). 208 words (`voiceover.txt`, locked, approved). Narration: the locked Fenrir style (preset `fenrir`), one request, **not made yet**. Title is 33 characters.

**All times in this file and in `timing.json` are estimates** (phase 1 of the builder brief): 208 words at 218 words a minute from 0.0 s (`words.estimated.json`), so 57.25 s of speech and `frames` = 1732 (57.73 s). Phase 2 puts the real word times from `sentence_times.json` into `W` and `CUT` (the key names are tied to words: `W.october`, `W.walls`, ...), keeps the `frames` that `narrate.py` sets, and re-checks every beat. The places hard-code no times: every time is `W.x`, `CUT.x` or an offset from one (the reveal's flame path and the trial's flame curve are written in `W` too).

Status: phase 1 (picture built on estimated times, no sound yet, no thumbnail).

## Beats (estimated times)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.52 | George Stephenson took a burning lamp into a mine full of explosive gas. | 1 gallery: he walks up to the blower with his lamp burning |
| Setup | 3.58 to 13.98 | You see, in 1815, miners at Killingworth in northern England had to see where they were going. They worked by flame. But the mine could fill with firedamp, a gas that could turn a light into an explosion. | 2 roadway: miners with candles from the pit bottom; a hewer by candlelight; gas creeps from a crack |
| Setup (the man) | 14.04 to 19.21 | Stephenson worked there, looking after the engines. He wanted to carry a flame that couldn't spread outside its lamp. | 3 engine room: he oils the engine, then holds up his lamp |
| Mockery | 19.27 to 27.46 | A pitman might have told him, fire is fire. When the gas catches, you won't be arguing with it. In October, Stephenson took his first lamp down for a trial. | 4 pithead: the pitman warns him; the corf sinks down the shaft |
| Escalation and disaster that wasn't | 27.52 to 36.55 | There was flame inside the lamp. There was gas in the mine. It was the moment the pitman had warned about. There was no explosion. But the first lamp barely lit the mine. | 5 gallery: the lamp into the gas; the flame swells, flickers and goes out; no explosion |
| Payoff | 36.61 to 41.50 | Stephenson came back the next month with a better one, and some miners ended up choosing his lamp. | 6 pithead lamp cabin, November: the better lamp; miners take lamps |
| Rival effort | 41.56 to 44.80 | By then another inventor, Humphry Davy, was working on the same danger. | 7 Davy's laboratory: his gauze lamp, a jar of firedamp |
| Payoff (two lamps) | 44.86 to 47.55 | Miners would soon have two different lamps to choose from. | 8 roadway: two miners, one of each lamp |
| Mechanism reveal | 47.61 to 55.54 | Here is the trick. A flame needs heat to keep spreading. In a narrow metal passage, the walls take heat out of it before the flame can get through. | 9 reveal: x-ray lamp, the cut-open narrow tube; the flame front dies in it |
| Last line | 55.60 to 57.25 | The lamp kept the fire inside. | 10 gallery, November: the better lamp burning steadily in the gas |

## Rulebook check

- Hook: 13 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," opens the setup at about 3.6 s; the stakes (a gas that turns a light into an explosion) by 14 s.
- Mockery: a dramatised pitman ("fire is fire"), 19 to 24 s, with the real basis noted below.
- Escalation: flame and gas in the same frame (27.5 to 33 s); the twist is that nothing happens (33.3 s), then the honest catch (it barely lit the mine).
- Mechanism reveal in the last quarter (from 47.6 s of 57.7): an in-world cut-open tube model; only wall cooling is shown.
- Last line: 6 words, ends about 0.5 s before the video does. No outro, no call to action.
- 208 words (target 210 to 230: a little short); about 57.7 s (target 55 to 70) at the estimated pace. A real Fenrir take (often about 230 wpm) may land near 55 s.
- 10 place visits (target 6 to 10), 9 joins (target 8 to 12): whip, whip, whip, cut, flash, whip, whip, flash, flash.
- Title: "The Lamp That Faced Explosive Gas", 33 characters.

## Fact map

Checked 2026-11-27 (see `facts.md`; pages fetched and read).

| Claim in the script | Status | Sources |
|---|---|---|
| 1815, Killingworth, northern England | confirmed | [Wikipedia, Geordie lamp](https://en.wikipedia.org/wiki/Geordie_lamp); [Lancaster University, Stephenson's work on the lamp](https://wp.lancs.ac.uk/lettersandthelamp/sections/stephensons-work-on-the-lamp/) |
| Stephenson worked there, looking after the engines | confirmed (enginewright) | [Wikipedia, George Stephenson](https://en.wikipedia.org/wiki/George_Stephenson); [Smiles, ch. 6 (Grace's Guide)](https://www.gracesguide.co.uk/Lives_of_George_and_Robert_Stephenson_by_Samuel_Smiles:_Part_2:_Chapter_6) |
| Miners had to see; they worked by flame | confirmed, simplified | [Wikipedia, Safety lamp](https://en.wikipedia.org/wiki/Safety_lamp); Smiles (candles where gas was light, the steel mill in gassy parts) |
| Firedamp, a gas that could turn a light into an explosion | confirmed | [Royal Institution, Davy's safety lamp](https://www.rigb.org/explore-science/explore/collection/humphry-davys-miners-safety-lamp); Wikipedia, Safety lamp |
| He wanted a flame that couldn't spread outside its lamp | confirmed | Wikipedia, George Stephenson ("a lamp that could burn in gas without igniting it") |
| A pitman's warning | dramatised, with a real basis | Smiles: at the first trial Moodie warned that a light there would cause an explosion; he and Wood withdrew |
| In October he took his first lamp down for a trial, with gas in the mine | confirmed | Lancaster (21 October 1815); Smiles (a foul gallery, at a blower: gas from the roof); Wikipedia ("near a fissure that was releasing firedamp") |
| There was no explosion | confirmed | Smiles ("the flame ... increased, then flickered, and then went out ... but there was no explosion"); Lancaster |
| The first lamp barely lit the mine | confirmed | Lancaster ("did not light up the mine very well"); Smiles ("liable to go out") |
| He came back the next month with a better one | confirmed | Lancaster (4 November 1815); Smiles (second lamp, three small air tubes, burned better) |
| Some miners ended up choosing his lamp | confirmed | Lancaster ("Some miners chose to use Stephenson's safety lamp instead of Davy's"); Wikipedia, George Stephenson |
| By then Humphry Davy was working on the same danger | confirmed | Smiles (Davy at the Newcastle collieries, August 1815; paper read 9 November 1815); Royal Institution (prototypes October to December 1815) |
| Miners would soon have two lamps to choose from | confirmed | Wikipedia, Safety lamp (first trial of a Davy lamp, 9 January 1816) |
| A flame needs heat to keep spreading; in a narrow metal passage the walls take the heat out | confirmed (modern explanation) | Wikipedia, Safety lamp ("the metal conducting the heat away"; Stephenson's tubes "ensure that any back flow is cooled"); Royal Institution |
| The lamp kept the fire inside | confirmed | all sources: no explosion in gas |

## Left out on purpose

- **Stephenson's own theory** (air entering faster than a flame travels, "burnt air"): the reveal shows wall cooling only; no pill or picture says "air speed" or "faster than the flame".
- **The priority dispute,** the £2,000 to Davy and the £1,000 to Stephenson, the 1833 Commons committee.
- **The 5 December 1815 Lit & Phil presentation, the third lamp (30 November), later gauze versions of the Geordie lamp.**
- **Moodie and Wood by name.** The doubter is "A PITMAN".
- **Davy's job and where he worked** (no "London" or "Royal Institution" in the picture): only HUMPHRY DAVY and SAME DANGER.

## Wording to watch

- "a mine full of explosive gas" (hook): the picture shows gas hissing from one crack in a gallery roof (a blower), not a mine-wide cloud. The gas is drawn as pale green wisps; firedamp is invisible in life.
- "They worked by flame": candles in the picture (in gassy parts the steel mill was used; not shown).
- The pitman and his lines are dramatised; the real warning came from Moodie, who withdrew with Wood. In the trial he watches from far back and covers his ears (also dramatised).
- The trial shows the flame swell, flicker and go out, with no explosion anywhere on screen. The gallery stays readable (a soft key light), but the lamp's own light dies with its flame and the pill says BARELY LIT.
- "another inventor, Humphry Davy": Davy was a chemist; "inventor" is loose but not false. He is shown working, not winning or losing.
- The reveal is a model many times life size: one of the better lamp's narrow air tubes cut open, between a glass box (INSIDE THE LAMP) and a box of MINE GAS. The flame front enters, the walls glow as they take its heat (orange beads run into them), the flame shrinks and stops; the gas beyond stays dark. Nothing about air speed.
- The lamp cabin, the trestle table of lamps and the lampman are our own staging of "some miners ended up choosing his lamp"; the pill says SOME MINERS CHOSE IT.
- The lamps are toy-scale designs, not copies of the museum pieces; the better lamp has three copper air tubes at its foot (Smiles's second lamp).

## Places (cards)

### Place: the foul gallery (flights 1, 5, 10) — `places/gallery.js`
- **Purpose:** the hook, the trial, the last line.
- **Hero prop:** Stephenson's lamp (`props.js` `geordieLamp`): carry ring, hook eye, brass cap with a rolled lip and vents, perforated tin chimney, three guard pillars, glass chimney, brass collar, wick tube and flame, oil vessel with steel bands and rivets, wick pricker; the better lamp adds three copper air tubes; a light inside follows the flame. The blower: a crack running from the roof into the right-hand wall with loose shale, gas hissing out and along the roof.
- **People:** Stephenson (green coat, topper). Flight 1: walks up the gallery toward us, lamp burning; looks up at the crack on "explosive". Flight 5: looks at the flame on "flame inside", up at the crack on "gas in the mine", lifts the lamp up toward the gas on "the moment" (worried); relief and a look at us on "no explosion"; lowers the dead lamp and frowns on "barely lit". The pitman peeks from behind timber far back, covers his ears on "the moment", nods on "no explosion", shrugs on "barely". Flight 10: the better lamp held up in the gas, burning; the pitman beside him nods; Stephenson looks at us on "kept".
- **Flight:** 1: a slow retreat ahead of him, tipping up to the crack. 5: close on the flame, up to the crack, out to the raised lamp with the pitman behind, in again. 10: a slow drift round the two of them.
- **Dressing:** timber sets with wedges, rails and sleepers, coal tubs, two timber piles, brattice cloth, a door at the far end, a shovel, a pick, a bucket, puddles, a DANGER / FOUL AIR board, coal and stone scatter, the coal seam in the walls.
- **Light:** `GALLERY`, a warm key from the camera side, warm fill, brown haze; the lamp's own light.
- **Labels:** GEORGE STEPHENSON (start), EXPLOSIVE GAS ("explosive"), FLAME INSIDE ("flame"), FIREDAMP ("gas"), NO EXPLOSION ("no"), BARELY LIT ("barely"), FIRE KEPT INSIDE ("kept").

### Place: the roadway (flights 2, 8) — `places/roadway.js`
- **Purpose:** where and when; working by flame; the danger. Later, the two lamps.
- **Hero prop:** the pit bottom (the corf on the floor, its rope up the shaft, daylight falling down it, the KILLINGWORTH COLLIERY / HIGH PIT board) and the candles (a tallow candle in a lump of clay, its own light).
- **People:** two miners walk up from the pit bottom with candles (from "1815"), one holds his candle up on "see"; a hewer kneels at the coal on the left wall swinging a pick by candlelight; all look up at the gas on "firedamp"; gasp and flinch on "explosion". Flight 8: two miners side by side, one with Stephenson's lamp, one with Davy's, look at their lamps, then at us.
- **Flight:** 2: from the pit bottom back up the roadway ahead of the miners to the hewer, then tipping up to the gas. 8: a slow push in on the two.
- **Dressing:** timber sets, rails, a tub, a bucket, a timber pile, brattice cloth, a shovel, coal heaps under the walls, a half-full corf and a pick in the foreground, two wall candles on ledges, coal scatter.
- **Light:** `ROAD` (the gallery mood), candlelight, a cool daylight beam at the pit bottom.
- **Labels:** 1815 ("1815"), KILLINGWORTH, N. ENGLAND ("Killingworth"), OPEN FLAMES ("worked"), FIREDAMP ("firedamp"), EXPLOSIVE ("light"); STEPHENSON'S LAMP ("two"), DAVY'S LAMP ("different").

### Place: the engine room (flight 3) — `places/engine.js`
- **Purpose:** who he was: the enginewright, and his aim.
- **Hero prop:** the winding engine (`windingEngine`): a green cylinder with brass bands and rivets, valve chest, gauge, copper steam pipe, crosshead guides with oil cups, piston rod, connecting rod, a turning flywheel and rope drum; a bearing pillar with a brass oil cup.
- **People:** Stephenson pours oil into the cup ("looking"), looks at us ("engines"), sets the can down, turns to his bench, picks up his lamp ("carry") and holds the flame up beside his face ("flame"), then looks at us.
- **Flight:** from the right across the engine, round to him at the bench.
- **Dressing:** brick walls, two tall windows with light shafts, a firebox with fire and coal, a shovel, a tool board, a shelf of oil cans and tins, barrels, a coil of rope, a bucket, a stool, a framed lamp sketch, a clock, a NO. 2 ENGINE board, a steam pipe, a workbench with a vice and lamp parts.
- **Light:** `ENGINE`, warm daylight and the firebox glow.
- **Labels:** ENGINEWRIGHT ("Stephenson worked"), KEEP THE FLAME IN ("spread").

### Place: the pithead (flights 4, 6) — `places/pithead.js`
- **Purpose:** the warning and the descent (October); the better lamp and the miners' choice (November).
- **Hero prop:** the shaft: a brick collar over a dark hole, a timber headframe (posts, back-stays, braces, platform) with a turning sheave, the rope, and the corf (woven basket with iron hoops and bow) that Stephenson rides down.
- **People:** flight 4: Stephenson in the corf with his lit first lamp; the pitman points at the lamp ("pitman"), talks, shakes his head on "fire is fire", throws up his hands on "catches", laughs on "arguing", hands on hips on "October"; Stephenson smug, looks at us, looks at his lamp ("first lamp"), and sinks down the shaft on "down", looking up at us. Flight 6: Stephenson holds up the better lamp ("better"); two miners walk in behind a trestle table of lamps, pick one each up on "choosing", look happy; a lampman behind the counter points to them.
- **Flight:** 4: a slow move in on the two, then over the collar to look down after him. 6: a slow track along the lamp cabin.
- **Dressing:** cinder bank, grass and tufts, the engine house with a smoking chimney, coal heaps, a wagonway with tubs, a fence, a KILLINGWORTH COLLIERY sign, timber piles, a wheelbarrow, buckets, a row of cottages, trees, a forested hill; the lamp cabin with its rack of lamps and LAMP CABIN board.
- **Light:** `GOLDEN`, the sun turned to the camera side for each flight.
- **Labels:** A PITMAN ("pitman"), FIRE IS FIRE ("fire"), OCTOBER 1815 ("October"), FIRST LAMP ("first"); NOVEMBER 1815 ("came"), BETTER LAMP ("better"), SOME MINERS CHOSE IT ("choosing").

### Place: Davy's laboratory (flight 7) — `places/davy.js`
- **Purpose:** Davy working on the same danger.
- **Hero prop:** Davy's lamp (`davyLamp`): carry ring, top plate, wire gauze cylinder and cap, three brass pillars, collar, brass oil vessel with a band, flame; an unlit prototype on the bench.
- **People:** Davy (blue coat, side-parted hair) holds his lamp up beside him, looks at it, at us on "Davy", then points at the FIREDAMP jar on "same danger".
- **Flight:** a slow push in from the left.
- **Dressing:** a bench with gas jars (FIREDAMP, AIR), a retort stand with a flask over a spirit flame, flasks, a pneumatic trough, books, papers, an inkwell, gauze off-cuts; a blackboard with a chalk lamp, a bookcase, a sash window with curtains, a clock, a globe on a side table, a coat stand, a bin, a rug, a parquet floor.
- **Light:** `LAB`, daylight.
- **Labels:** HUMPHRY DAVY ("Humphry"), SAME DANGER ("same").

### Place: the reveal (flight 9) — `places/reveal.js`
- **Purpose:** the mechanism: wall cooling in a narrow metal passage.
- **Hero prop:** an x-ray of the better lamp on a brass-ringed plinth, its three narrow air tubes glowing copper; a giant cut-open copper tube (outer and inner skins, bright cut edges, brass end rings, stands) between a glass box marked INSIDE THE LAMP and a box of MINE GAS. A flame front (a glowing slab and real flames) spreads through the box with heat beads running ahead of it, enters the tube, and there the beads run into the walls, the walls glow, the flame shrinks in steps and dies before the far end; the gas beyond stays dark.
- **Flight:** round the x-ray lamp, across to the box, low along the cut tube following the front, back out to the dead tube and the gas box.
- **Dressing:** a dark blue glossy floor with a grid, the back wall with a lit panel, a row of glowing posts.
- **Light:** `STAGE`, a dark showroom with a cool key.
- **Labels:** STEPHENSON'S LAMP (start), NARROW TUBES ("Here"), INSIDE THE LAMP ("flame"), HEAT ("heat"), NARROW METAL TUBE ("narrow"), WALLS TAKE THE HEAT ("walls"), MINE GAS ("before"), FLAME STOPS ("through").

## Kit additions

None. Everything is in this folder (`props.js`); no shared kit file was changed.

## Checks (phase 1, 2026-11-27)

- Still frames at half size: one a second over the whole video (frames 0 to 1731), plus stills at and between the beats of every flight, re-rendered after each round of fixes (dense timber sets, gas hidden above the caps and then too bright, a hewer cut by the frame edge and showing his cap top, the headframe's front legs and brace across the two-shot, the pitman's back, faces under the topper brim, lamps and a prototype in front of faces, miners' backs at the lamp cabin, the edge-on flame front in the reveal, clipped pills, a lamp through a bench).
- Mean luma of checked frames: mine and pithead 0.37 to 0.42, reveal 0.30 to 0.35, Davy's lab about 0.45.
- One 3 s motion test (frames 930 to 1019, flight 5: the lamp lifted into the gas, the pitman covering his ears, the flame flickering out, NO EXPLOSION), six frames looked at: continuous, nothing pops.
- Nobody has watched it in motion at full length; there is no sound yet.
- Weak spots: the gas is a soft green glow that blooms at the top of the gallery frames more than it reads as wisps; Stephenson's topper brim shades his eyes whenever he looks down at his lamp; the pitman and Stephenson face each other at the shaft, so both are three-quarter rather than full face; the final half-second of the descent is mostly hat; the winding engine's flywheel stays out of frame; the reveal's flame in the box is a puffy column more than a sheet; Davy's lab is a little bright (luma about 0.45); the hewer in flight 2 is a big foreground figure near the left edge.

# The Little Boat That Outran the Navy

Factwist video 024. Format: mocked maker (the doubted engineer). Hook formula: the baffling act ("His little boat shot between Royal Navy warships"), then "You see," in sentence two. 210 words (`voiceover.txt`, locked, corrected after the fact check: "He rebuilt the engines", "The blades now gripped the water"). Narration: the locked Fenrir style (preset `fenrir`), one request; 54.06 s from first word to last, about 233 wpm. Video length 54.83 s (1645 frames at 30 fps). Title: 36 characters.

Status: **phase 2 done (picture retimed to the real narration, cue sheet mixed with `--wav-only`, thumbnail made).** The full render is queued centrally. The picture was first built on estimated times (218 wpm); `W` and `CUT` now hold the real word times from `sentence_times.json`, and the handful of literal times in the places are mapped onto the real narration by `rt()` in `retime.js` (a straight line between each word's estimated and real time). The transcriber heard "engines spun", "terminia" and "officers"; the take was checked against the script by the orchestrator.

## Beats (real times from `sentence_times.json`)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.76 | His little boat shot between Royal Navy warships, and nothing there could catch her. | 1 Spithead: low beside Turbinia between the lines; she passes a steam pinnace |
| Setup | 4.10 to 9.00 | You see, in June 1897, the navy lined up at Spithead for Queen Victoria's Diamond Jubilee. | 1 Spithead: up over the lines (`SPITHEAD, JUNE 1897`), across to a dressed battleship (`DIAMOND JUBILEE`) |
| Stakes | 9.32 to 16.62 | Charles Parsons wanted to show them what his new engine could do. The great ships ran on pistons that went back and forth. His steam drove blades round and round. | 2 Works: Parsons by his turbine; the piston engine pumps; steam on, the rotor spins up |
| Mockery | 16.86 to 26.02 | But when he first tried it at sea, the engine spun furiously and the boat fell well short of the speed he wanted. A naval officer laughed. All that spinning, Mr Parsons. Where's the speed? | 3 Tyne: the one-screw boat churns past slowly (`FIRST TRIALS`, `TOO SLOW`); on the pier the officer laughs, points, says his line and shrugs |
| Escalation | 26.44 to 28.98 | Parsons tried again. He rebuilt the engines, and ran more trials. | 4 Works: Parsons at Turbinia's stern; a new turbine goes in on the crane (`3 TURBINES`) |
| Payoff | 28.98 to 40.72 | Then came the review. The fleet was on display and the little Turbinia was out on the water. She tore between the lines of warships. The narrow hull threw up a bright wake. The officer stopped laughing. The boat was faster than the navy's fastest destroyers. | 5 Spithead: along the dressed line B; Turbinia waiting (`TURBINIA`); she tears up the channel; the officer stops laughing at the rail; she overtakes a destroyer (`FASTER THAN DESTROYERS`) |
| Reveal | 40.98 to 50.28 | Here is the trick. The first propeller was spinning so fast that pockets of vapour formed around its blades. It lost thrust. Parsons spread the work across nine propellers. The blades now gripped the water, and the boat took off. | 6 Under the water: vapour pockets (`VAPOUR POCKETS`), the jet fails (`LOST THRUST`); nine screws on three shafts (`3 SHAFTS`, `9 PROPELLERS`) grip, she takes off |
| Aftermath, last line | 50.54 to 54.06 | The Royal Navy went on to order turbine destroyers. It couldn't catch him. So it bought his engine. | 7 Tyne: a destroyer alongside (`TURBINE DESTROYERS`); the officer shrugs; her hull turns to x-ray and shows the turbines (`PARSONS TURBINES`) |

## Rulebook check

- Hook: 14 words, a concrete baffling act, first word at 0.0 s. "You see," opens sentence two at 4.10 s; stakes (show the navy his engine) by 11.8 s.
- Doubter: the composite officer laughs at 22.5 s and says his line from 23.6 to 26.0 s (the mockery lands just after the 15 to 25 s window).
- Escalation by 26.4 s; the payoff run from 33.3 s ("She tore"); the officer stops laughing at 37.3 s.
- Mechanism reveal in the last quarter (40.98 to 50.28 s of 54.8), a built in-world cutaway.
- Last line: 9 words, the punchline, ends 0.8 s before the video does. No outro, no call to action.
- 210 words (target 210 to 230); 54.8 s, just under the 55 to 70 s target, because the take came back at about 233 wpm (above the 215 to 220 house pace; kept, the narration is locked).
- 7 place visits (target 6 to 10), 6 joins (fewer than the usual 8 to 12, like 005).
- Title "The Little Boat That Outran the Navy", 36 characters.

## Fact map

From `facts.md` (checked 2026-11-26; the full notes and every quoted passage are there).

| Claim in script | Status | Sources |
|---|---|---|
| "His little boat shot between Royal Navy warships" | confirmed | Osler, *Turbinia* (Tyne and Wear Museums / ASME, 1981): "racing through an avenue of warships", https://www.asme.org/wwwasmeorg/media/ResourceFiles/AboutASME/Who%20We%20Are/Engineering%20History/Landmarks/73-Turbinia-1897.pdf ; ASME, https://www.asme.org/topics-resources/content/charles-a-parsons ; Grace's Guide, https://www.gracesguide.co.uk/Turbinia ; 100 ft and about 44 tons (Osler; Parsons, *The Steam Turbine*, https://en.wikisource.org/wiki/The_Steam_Turbine) |
| "nothing there could catch her" | confirmed (secondary sources) | North East Museums, http://www.northeastmuseums.org.uk/collections/stories/turbinia-at-speed-but-who-s-on-the-conning-tower ; IMarEST, https://www.imarest.org/resource/history-reliving-the-first-turbine-powered-destroyers.html ; Wikipedia, https://en.wikipedia.org/wiki/Turbinia |
| June 1897, the navy at Spithead for Queen Victoria's Diamond Jubilee | confirmed (26 June 1897) | Osler; Wikipedia; Grace's Guide; Royal Museums Greenwich, https://www.rmg.co.uk/collections/objects/rmgc-object-67214 |
| Parsons wanted to show what his new engine could do | confirmed | Osler ("an exceptionally successful publicity exercise"; the Marine Steam Turbine Co. was formed "to demonstrate the advantages of the turbine") |
| The great ships ran on pistons that went back and forth | confirmed | Osler and Parsons set the turbine against "reciprocating" machinery; IMarEST |
| His steam drove blades round and round | confirmed (simplification) | Osler; Parsons (rotary motion "without the intervention of any reciprocating apparatus") |
| First trials: the engine spun fast, the boat fell well short | confirmed | Osler: trials from 14 Nov 1894 "were disappointing, propeller slip was nearly 50% and speeds were low"; best single-shaft result 19¾ knots at 1,750 rpm. Grace's Guide; Science Museum Group, https://collection.sciencemuseumgroup.org.uk/people/cp137567/turbinia |
| A naval officer laughs: "All that spinning, Mr Parsons. Where's the speed?" | dramatised | Invented composite; no real scoffer is documented |
| "He rebuilt the engines, and ran more trials." | confirmed | Osler: "re-engined in 1895-96": three axial turbines on three shafts, installed by February 1896; the hull kept. SMG, RMG, Parsons agree |
| The fleet on display; Turbinia out on the water | confirmed | Osler; Wikipedia |
| She tore between the lines of warships | confirmed | Osler photo caption: "racing through an avenue of warships" |
| The narrow hull threw up a bright wake | confirmed | Osler: length to beam about 10 to 1 (100 ft by 9 ft); review photographs show a large white wake |
| The officer stopped laughing | dramatised | as above |
| Faster than the navy's fastest destroyers | confirmed | Osler (over 34 knots, "the fastest vessel in the world"); RMG 34.5 knots; ASME (the fleet's best about 27 knots); the newest destroyers were "thirty-knotters" (Wikipedia, HMS Viper, citing Lyon 2001 and Friedman 2009, https://en.wikipedia.org/wiki/HMS_Viper_(1899)) |
| The first propeller spun so fast that pockets of vapour formed round its blades | confirmed (simplification) | Osler ("vacuous cavities" behind the blades); Parsons ("the hollowing out of vacuous cavities"); Grace's Guide ("cavitation") |
| It lost thrust | confirmed | Parsons ("a great loss of power"); Osler (37.5 to 50% slip) |
| Parsons spread the work across nine propellers | confirmed | Osler: three propellers on each of three shafts, "making nine in all"; SMG, RMG, Wikipedia |
| "The blades now gripped the water, and the boat took off." | confirmed | Osler ("multiple propellers with increased blade area" gave "greatly increased propeller efficiency"); Parsons ("a large bearing surface on the water"); 29.6 knots by December 1896, then over 34 |
| The Royal Navy went on to order turbine destroyers | confirmed | HMS Viper ordered from Parsons Marine on 4 March 1898 (Wikipedia, citing Lyon and Friedman); RMG; IMarEST (Cobra, 1900); Osler names Viper and Cobra |
| "It couldn't catch him. So it bought his engine." | confirmed (punchline) | Viper's turbines came from Parsons, her hull from Hawthorn Leslie; Cobra had Parsons turbines too |

## Left out on purpose

- **Invited or gatecrashed.** Sources split (SMG "gatecrashed"; Wikipedia "unannounced"; Osler, the museum's keeper: "with the tacit approval of all concerned"; North East Museums: answering a request from Prince Henry of Prussia). The script never says she was uninvited, and the picture never shows anyone chasing her: in the hook she simply passes a steam pinnace going the same way, and in the review she overtakes a destroyer steaming up the channel. The folder slug says "gatecrashed"; the title does not.
- **Her speed on the day** (30, about 34, 34.5, and Leyland's "nearly 45" knots). No number is spoken or shown; the pill says only `FASTER THAN DESTROYERS`.
- **Who steered** (Christopher Leyland at the helm, Parsons aboard): two small figures stand in her conning position, neither is named.
- **The Queen** did not review the fleet in person (the Prince of Wales did); the script only says the review was for her Jubilee.
- **The picket boat details** (near swamping, the lieutenant ready to swim, the towed boat that hit a French yacht).

## Wording to watch

- **The naval officer** is an invented composite with invented lines and reactions; his uniform carries no rank marks that point at a real man. He appears at the 1894 trials, at the 1897 review and beside the destroyer: a dramatised throughline, not a documented person.
- **"When he first tried it at sea"**: the first trials ran on the Tyne and off its mouth from November 1894. The Tyne flight is set at the river-mouth pier; the pier, its sign `TYNE PIER` and the lighthouse are set dressing, not a model of the real North Pier.
- **"The first propeller"** stands for the whole single-shaft stage (several screws were tried on it; all cavitated). The reveal shows one three-bladed screw.
- **The mechanism picture** shows more blade area and less load per blade, so the vapour pockets stop. Nothing on screen says the screws turned slower (Osler: the turbine's speed could not be reduced). In the reveal B's screws are drawn turning slower than A's only so the two read differently; no label claims it.
- **"Nine propellers"** is the 1896 to 1897 layout (three shafts, three screws each); from 1902 each shaft had one.
- **The livery.** In 1897 the fleet wore black hulls, white upperworks and buff funnels. The battleships here have dark slate-grey hulls (a nod to the grey the brief asked for), cream upperworks and buff funnels; Turbinia's dark green hull with a gold line is stylised. The battleship model is a generic 1890s type (two funnels side by side, twin guns fore and aft), not a named ship.
- **The works**: the shop is a composite of Parsons's Heaton works (`C. A. PARSONS & CO. HEATON WORKS`, where the turbines were made) and the Marine Steam Turbine Co. at Wallsend (`MARINE STEAM TURBINE CO.`, where Turbinia was re-engined). The turbine on the stand is a generic axial rotor; Turbinia's very first turbine was a radial-flow machine. The piston engine is a generic triple-expansion engine.
- **The last flight**: the turbine destroyer lies alongside the same pier; Viper was built on the Tyne (Hawthorn Leslie, Hebburn) with Parsons turbines, so the setting is fair, but the scene (the officer and Parsons standing by her) is dramatised. The turbines inside her x-ray are drawn forward of her funnels for the camera, not where her engine rooms were.
- Signs and pills: `SPITHEAD, JUNE 1897`, `DIAMOND JUBILEE`, `CHARLES PARSONS`, `PISTONS`, `TURBINE`, `FIRST TRIALS`, `TOO SLOW`, `3 TURBINES`, `TURBINIA`, `FASTER THAN DESTROYERS`, `VAPOUR POCKETS`, `LOST THRUST`, `3 SHAFTS`, `9 PROPELLERS`, `TURBINE DESTROYERS`, `PARSONS TURBINES`.

## Shot list (seven flights, one per place visit; real times)

| # | Place | From to (s) | Join in | What happens |
|---|---|---|---|---|
| 1 | Spithead | 0.00 to 9.16 | (start) | Ahead of Turbinia's bow, low, as she runs between the two lines; the camera falls back along her side and behind her as she passes a steam pinnace ("nothing there could catch her"); then up over the lines (`SPITHEAD, JUNE 1897` on "June") and across to a dressed battleship's bridge, foremast and flags (`DIAMOND JUBILEE`). This flight is the review seen ahead of time; flight 5 comes back to it. |
| 2 | Works, bay A | 9.16 to 16.74 | whip | Down from the sign `C. A. PARSONS & CO.` to Parsons (`CHARLES PARSONS`), who points proudly at his turbine on "engine"; across to the piston engine pumping (`PISTONS`), Parsons shrugs at it; back to the turbine as the mechanic opens the steam valve on "steam" and the rotor spins up (`TURBINE`). |
| 3 | Tyne mouth | 16.74 to 26.23 | whip | The one-screw boat churns slowly past the pier and lighthouse, a mound of white water at her stern, black smoke (`FIRST TRIALS`); up and back as she crawls (`TOO SLOW` on "short"); round to the pier: the officer laughs on "laughed", points at the boat, says his line, turns to Parsons and shrugs; Parsons looks at his stopwatch, then sadly at him. |
| 4 | Works, bay B | 26.23 to 28.96 | flash (time jump) | Parsons at Turbinia's stern on her cradle, three shafts of screws behind him; up along her hull as the crane lowers a new turbine into her hatch (`3 TURBINES` on "engines"), the mechanic on deck signals it down; sparks from the staging. |
| 5 | Spithead | 28.96 to 40.85 | whip | High along the dressed line B; through a gap to the channel, where Turbinia waits (`TURBINIA`) as a destroyer steams past; she accelerates on "tore", the camera chases low; ahead of her bow wave on "narrow hull", round to her wake; up to the officer at a battleship's rail as he stops laughing on "stopped"; past his shoulder as she overtakes the destroyer (`FASTER THAN DESTROYERS`). |
| 6 | Reveal, under the water | 40.85 to 50.41 | flash | Two x-ray sterns under the glittering surface. In on A's single screw spinning hard; glowing vapour pockets grow on its blades on "pockets of vapour" (`VAPOUR POCKETS`) and stream off the tips; its green jet shrinks to a flickering red stub on "lost thrust" (`LOST THRUST`); across to B: three shafts, nine screws (`3 SHAFTS`, `9 PROPELLERS`), strong steady jets and water streaming back on "gripped the water"; B surges forward on "took off". |
| 7 | Tyne mouth, later | 50.41 to 54.83 | flash | Along a four-funnel destroyer lying alongside the pier (`TURBINE DESTROYERS` on "order"); to the officer and Parsons on the pier: the officer shrugs on "couldn't catch him", Parsons smiles; across to the destroyer as her hull turns to x-ray on "bought" and shows the gold turbines inside (`PARSONS TURBINES`). |

## Place cards

### Spithead (`places/spithead.js`), flights 1 and 5

- **Purpose:** the hook, the setting (the Jubilee review) and the payoff run; the officer's turn.
- **Hero prop:** Turbinia (`ships.js` `makeTurbinia`): a 28 m by 2.8 m hull (lofted, green with a gold sheer line, black boot-topping, red below), plank deck, buff funnel with black top, brass band and steam pipe, conning coaming with brass rim and wheel, white ventilator cowls with red throats, skylights, stanchions and rail, bollards, lifebuoys, brass portholes, gold name boards, a short mast, a bell; under water three shafts with nine brass screws, brackets and a rudder. Two figures stand in the coaming. Her wake is the new shared `wake()` (a bow V and a churned stern trail), with spray and funnel smoke from `fx.js`.
- **People:** the officer (composite) at the rail of the officer's ship with a telescope: watches, laughs as she comes (37.1), stops on "stopped" (shock, gasp), follows her with his eyes; two sailors on the deck point and cheer.
- **Flights:** 1: ahead of the bow, along her side, behind her past the pinnace, up and over the lines, across to a dressed battleship's bridge and foremast. 5: high outside line B, down through a gap to the channel, chase low behind and beside her, ahead of her bow, round to the wake, up to the officer, past his shoulder down the channel.
- **Dressing:** foreground buoys, rowing boats, the accommodation ladder and moored pinnace, rope coils, bollards, crates and the bell on the officer's deck; midground two lines of eight dressed battleships (two funnels side by side, fighting tops, twin-gun turrets, casemates, boats, ventilators, searchlights, bunting from jack staff over the mastheads to the ensign, Union Jack and White Ensign waving); a destroyer and a steam pinnace under way; spectator steam yachts; background two round sea forts, the Isle of Wight hills, the Southsea front. Ground: the shared glossy animated sea (`makeSea`).
- **Light:** golden afternoon (`SEA`, the sun at 232 degrees, 25 up) behind the camera's usual side.
- **Labels:** `SPITHEAD, JUNE 1897`, `DIAMOND JUBILEE`, `TURBINIA`, `FASTER THAN DESTROYERS`.

### Works (`places/workshop.js`), flights 2 and 4

- **Purpose:** the engine and the stakes (turbine against pistons); later the rebuild.
- **Hero props:** the turbine on its test stand (`machines.js`: green plinth with brass trim, iron bearing pedestals with brass caps, the open lower casing with flanges and 24 brass bolts, a stepped rotor with ten rings of 26 blades, the shaft, a coupling disc with red spokes, the steam inlet with a red valve wheel); the triple-expansion piston engine (three lagged cylinders with brass bands, slanted columns, guides, piston rods, crossheads, connecting rods and cranks all moving from one crank angle, a red flywheel, steam pipes); Turbinia on her cradle with an open hatch; the overhead crane lowering a turbine unit.
- **People:** Parsons (dark grey suit, red tie, moustache) proud at the turbine, points on "engine", shrugs at the pistons, smiles as it spins; the mechanic opens the steam valve on "steam". Bay B: Parsons at the stern with a spanner, then hands on hips and looks up at the crane, nods; the second mechanic on her deck signals the turbine down and points.
- **Flights:** 2: from the sign down to Parsons, across to the piston engine, back to the turbine. 4: from Parsons at the stern up along the hull to the crane.
- **Dressing:** foreground drums, crates, rope; midground the boiler with gauge and firebox glow, steam mains, a drawing table with a blueprint, a lathe, a blade rack, coal; background the brick wall with tall glazed windows, a blackboard with a chalk turbine, a clock, a workbench with tools, a filing cabinet, a ladder, the green signs, iron roof trusses, crane rail, gas pendants; bay B: cradle stacks, staging, two waiting turbine units, the open doors to the river.
- **Light:** warm works daylight (`WORKS`), the sun from the camera side through the open front so faces are lit.
- **Labels:** `CHARLES PARSONS`, `PISTONS`, `TURBINE`, `3 TURBINES`.

### Tyne mouth (`places/tyne.js`), flights 3 and 7

- **Purpose:** the mockery (the first trials) and the ending.
- **Hero props:** the first Turbinia (one shaft, one big screw) churning; the granite pier with its lighthouse (lantern, gallery, red cap); the four-funnel destroyer (turtle-back forecastle, bridge with gun, torpedo tubes, small guns, rails, ventilators, ensign) whose hull fades to x-ray with three gold turbine units inside.
- **People:** the officer (telescope) and Parsons (stopwatch) on the pier; the officer laughs, points, speaks, shrugs; Parsons worried, then sad. Later the officer shrugs and Parsons smiles and nods; a dock hand watches.
- **Flights:** 3: low behind the churning stern, up and back over the slow boat, round to the pier. 7: along the destroyer, to the two men, across to her x-ray.
- **Dressing:** foreground bollards, rope coils, a lifebuoy post; midground lobster pots, crates, drums, a bench, a hand crane, lamp posts, the `TYNE PIER` sign, rowing boats; background the headland with priory ruins, the far shore, buoys. Ground: the sea, granite paving.
- **Light:** a cooler northern golden light (`NORTH`).
- **Labels:** `FIRST TRIALS`, `TOO SLOW`, `TURBINE DESTROYERS`, `PARSONS TURBINES`.

### Reveal (`places/reveal.js`), flight 6

- **Purpose:** why one screw failed and nine worked.
- **Hero props:** two x-ray sterns (cyan rim-lit hulls) with gold shafts and real brass screws; A's screw with a blur disc, 42 glowing vapour bubbles that grow on the blade backs and turn with them, three helical streams of shed vapour; glowing water jets (green, A's turning to a flickering red); B's nine screws, three jets and 70 glowing streaks of water streaming back.
- **People:** none.
- **Flight:** wide under both sterns, in close on A's screw, back as the jet fails, across to B, after B as she takes off.
- **Dressing:** the bright rippling surface overhead, light shafts, a sand bed with ripples, 40 rocks, 46 swaying weed ribbons, a mooring chain and sinker, three fish, drifting motes.
- **Light:** under water (`UNDER`): teal haze, a high cool key, strong bloom.
- **Labels:** `VAPOUR POCKETS`, `LOST THRUST`, `3 SHAFTS`, `9 PROPELLERS`.

## Kit addition

- `engine/src/kit/toy/water.js` (new file, new exports only): `makeSea` (a glossy clear-coated sea plane with a long swell in the normal map and fine ripples in the clear coat, both sliding with t, and soft colour patches), `wake` (a foam ribbon laid behind a moving point, a bow V or churned stern wash, foam fixed to the water, fading with age and with the boat's speed; drawn with a small unlit fogged shader because vertex alpha on a standard material did not show), `bob` (heave, pitch and roll for anything afloat). Nothing existing was changed.

## Checks

- **Phase 1 (estimated times):** a sheet of one frame per second over the whole video and re-checks of every fixed frame; a motion test of 22.8 to 25.8 s on the pier (six frames looked at; it led to the two men keeping their faces to camera when they look at each other).
- **Phase 2 (real times):** stills at every beat of every flight (61 frames, half size), then re-checks of the Jubilee ending, the first-trials pill and Parsons at the stern (moved into frame). Mean luma of the beat stills 0.46 (bright golden sea, the windows of the works, the cyan reveal); the target is 0.33 to 0.42.
- **Sound:** `python engine/tools/mix.py 024-boat-gatecrashed-navy --wav-only` ran clean (68 sounds placed, pre-limit peak 0.88). Before normalisation the voice measures -21.2 LUFS and everything under it -34.3 LUFS (about 13 LU under the voice); the music sits at about -24 dB, rising to -17 at "stopped laughing". The final normalisation to -14 LUFS happens when the mix is attached to the render.
- **Not done:** nobody has watched it in motion at full length or listened to the mix; the final render is queued centrally; `node tools/regress.mjs check` was not run (the only kit change is the new file `water.js`).

## Weak spots

- The take runs at about 233 wpm, so the video is 54.8 s, just under the 55 s floor, and every flight is short.
- At about 36.7 s the camera swings from Turbinia's wake to the officer in under half a second (a frame or two of deck and boxes); the aim is then held on his face from about 36.8 to 38.2 s.
- In flight 7 the two men are on screen for about 1 s ("It couldn't catch him"), then a fast pan to the x-ray.
- The x-ray destroyer fades its hull with hashed (dithered) alpha, because a transparent clear-coated material hung the renderer on this machine; the fade is grainy and the turbines sit just above the waterline.
- The sea's ripples read as large dark cells close up; the reveal's surface rings are bright and graphic; many frames are brighter than the house luma target.
- The battleships are a generic 1890s type with dark slate-grey hulls (see "Wording to watch"); the review's approach passes close to a turret at about 30.5 s; the Jubilee ending passes about 7 m under a line of bunting.
- The two figures in Turbinia's conning position are small and only their heads show.
- Sound placement is by word times only; the officer's laugh is a 1.65 s cut of a library laugh (`audio/sfx/officer-laugh.wav`) and the "turbine whir" is a generic machine loop.

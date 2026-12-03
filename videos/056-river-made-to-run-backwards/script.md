# The River They Made Run Backwards

Factwist 056. APPROVED by the user on 2026-12-03 (batch approval of 047 to 096). Written 2026-12-03 with the writing-shorts-scripts skill from the research round "Factwist 50 more mechanism stories" (rank 10).

Format: the mocked maker (a city against its own river, a laughing doubter and a state that sued). Hook formula: the baffling act.

**Promise:** how a city made a river run backwards, and why.
**Payoff:** rivers really don't run uphill: the new canal was dug deep enough to sit lower than Lake Michigan, so the lake now pours downhill into the river and pushes it west, away from the city's drinking water.

## 1. Voiceover

A city made its river run backwards, to save its drinking water. You see, Chicago drank from Lake Michigan. But the Chicago River carried the city's sewage into that same lake. The water intakes sat just two miles offshore. In 1871, engineers deepened an old canal to turn the river around. It worked for one season. Then the river slid back. Worse, in 1885, a huge storm fouled the drinking water. So in 1892, Chicago began a far bigger canal. It cut through a ridge of clay and solid rock. Dynamite blasted the last 15 miles. A farmer watched the steam shovels and laughed. "Rivers don't run uphill, son." Downstream, Missouri said Chicago would pour its sewage into St. Louis's water. It rushed to court to stop the canal. So in January 1900, Chicago opened the canal early, before any court order. The river turned around. Missouri sued anyway, and lost in 1906. Here's the trick. Rivers really don't run uphill. The old river sat almost level with the lake, so it drifted in. The new canal was dug deep enough to sit lower than the lake. So the lake now pours downhill into the river, pushing it west. Drop the lake six inches, and it would flow back. And today, the river still runs backwards.

**216 words. Narration: ElevenLabs Bright (`el_bright`, `eleven_v4`), one request made by the orchestrator on 2026-12-03; 63.84 s of speech (203 wpm, under the 222 cap, so not slowed), video 64.33 s (1,930 frames) with the 0.1 s loop tail.** The estimate was 58.5 s; the take is slower. `wordcheck.py`: 99.1% of the script heard in order; "intakes" was heard as "intake" and "offshore" as "off shore" (see Wording to watch).

## 2. Beat table

Times below were the estimates at 222 wpm; the built times (from `sentence_times.json`) are in section 7. Joins: **B** = because, **T** = therefore, **X** = but / conflict.

| Time (s) | Line | On screen (place) | Join | Open loop |
|---|---|---|---|---|
| 0.0–3.2 | A city made its river run backwards, to save its drinking water. | **River mouth** (the opening pose, see Seam): a toy Chicago of 1900 (brick warehouses, a swing bridge, tugboats) where the river meets the blue lake; floating leaves and a small ice floe drift **away** from the lake, upriver; a water-intake crib stands out on the lake behind | — | **Opens Q1:** how do you turn a river round? |
| 3.2–10.5 | You see, Chicago drank from Lake Michigan. But the Chicago River carried the city's sewage into that same lake. The water intakes sat just two miles offshore. | **Lake and intake**: a long flight from a kitchen tap out along a pipe under the lake to the round intake crib (pill INTAKE · 2 MILES OUT); back at the mouth, a brown stain spreads from the river into the blue lake and creeps toward the crib | B, X, B | **Opens Q2:** what stops the sewage reaching the taps? |
| 10.5–16.5 | In 1871, engineers deepened an old canal to turn the river around. It worked for one season. Then the river slid back. | **Old canal**: a narrow canal with a towpath and a mule-drawn boat; workers deepen it with picks (pill 1871); flow arrows on the water turn west for a season (pill ONE SEASON), then turn back east | T, T, X | Q1 sharpened: it can be done, but it doesn't last |
| 16.5–19.2 | Worse, in 1885, a huge storm fouled the drinking water. | **Storm**: black sky over the lake; rain floods the streets and a brown surge pours out of the river mouth toward the crib (pill 1885) | X | Stakes raised |
| 19.2–29.5 | So in 1892, Chicago began a far bigger canal. It cut through a ridge of clay and solid rock. Dynamite blasted the last 15 miles. A farmer watched the steam shovels and laughed. "Rivers don't run uphill, son." | **The great cut**: one long flight along a vast trench through a low ridge, clay walls then grey rock (pill 1892); steam shovels, cableways, dump carts; a puff of dynamite smoke far down the cut (pill LAST 15 MILES: ROCK); a farmer in overalls leans on a fence at the rim, laughs and says his line | T, B, T, X | **Opens Q3:** can water go "uphill" out of a lake? |
| 29.5–38.4 | Downstream, Missouri said Chicago would pour its sewage into St. Louis's water. It rushed to court to stop the canal. So in January 1900, Chicago opened the canal early, before any court order. | **St. Louis**: a river city on the Mississippi with its own intake tower; a Missouri lawyer with a satchel hurries up courthouse steps (pill MISSOURI). **The gates, January 1900**: a frosty morning at the canal's gates; men turn the wheels and the gates lift (pill JANUARY 1900 · OPENED EARLY). **Re-hook (50–66%)**: the doubter laughs, then a whole state tries to stop it | X, T, T | **Opens Q4:** will it work, and will it be allowed? |
| 38.4–41.4 | The river turned around. Missouri sued anyway, and lost in 1906. | **River mouth**: the flow arrows swing round; the brown stain is drawn back off the lake into the river (pill RIVER REVERSED); a gavel comes down on a courtroom bench (pill 1906 · MISSOURI LOSES) | T, X | **Closes Q4**; Q1 still open: how? |
| 41.4–56.5 | Here's the trick. Rivers really don't run uphill. The old river sat almost level with the lake, so it drifted in. The new canal was dug deep enough to sit lower than the lake. So the lake now pours downhill into the river, pushing it west. Drop the lake six inches, and it would flow back. | **Reveal, the land cut in half**: a long side section from the lake through the city and the ridge to the canal, the water surfaces drawn as glowing lines; before: the river line nearly level with the lake, a slight tilt toward the lake, arrows east (pill ALMOST LEVEL); the canal is dug down through the ridge and its water line drops below the lake's (pill LOWER THAN THE LAKE); the arrows flip and water spills from the lake through the river into the canal, west (pill DOWNHILL = WEST); the lake line sinks a hair and the arrows waver toward the lake (pill −6 INCHES) and rise again | B, B, T, T, X | **Closes Q1, Q3** (the payoff, 71% to 97%) |
| 56.5–58.4 (+0.1) | And today, the river still runs backwards. | **River mouth**: back to the opening pose (see Seam) | T | Echoes the hook; frame 1 begins it again |

## 3. Seam

- **Seam line:** "And today, the river still runs backwards." → (loop) → "A city made its river run backwards, to save its drinking water."
- **Loop type:** echo. The last line returns to the hook's backwards river, now explained. The payoff is complete at "pushing it west"; the six-inch line adds the twist and the last line is the fact that it still holds.
- **Read across:** "…Drop the lake six inches, and it would flow back. And today, the river still runs backwards. A city made its river run backwards, to save its drinking water."
- **Shot note (frame 1 = final frame):** the river mouth, flight 1's start pose: a high three-quarter shot from over the lake looking inland, the river mouth at centre between brick warehouses and a swing bridge, the blue lake in the foreground, the intake crib small at the right edge, morning light from the left. Leaves and a small ice floe drift **upriver, away from the lake**, at one steady speed; their positions run on the loop phase (time ÷ length × 2π spacing), so the drift continues across the cut. The final flight (a whip out of the reveal) eases onto the pose and holds for the last 0.5 s; flight 1 starts still and pushes in. No brown stain in either frame (the reversed river has drawn it away). No changed detail.
- **Sound note:** the first word at 0.0 s and the last word ending 0.1 s before the cut. Music held at one level at both ends. The lakeside bed (small waves, gulls, a far tug whistle kept away from the seam) at one level in the first and last flights, crossfaded 0.1 to 0.2 s. No whoosh at the loop point.
- **Channel rules this clashes with:** none beyond those all loops share. "Last line: the last fact or punchline": the last line is a fact (the river's surface still flows away from the lake).

## 4. Hook alternates

1. **Paradox:** "Rivers flow downhill into lakes. Chicago's flows out of one." (10 words)
2. **Sharp claim:** "Chicago's river has run the wrong way for over a hundred years." (12 words)

Both work with the echo seam.

## 5. Audit

```
Script: 056 river made to run backwards (loop)    Words: 216    Est. length: 58.5 s    Verdict: PASS
```

| Check | Result | Line | Fix |
|---|---|---|---|
| H1 | pass | First word at 0.0 s | |
| H2 | pass | "A city made its river run backwards": the act first; Chicago named at 3 s | |
| H3 | pass | A river flowing away from its lake can be filmed, and it sounds impossible | |
| H4 | pass | How, and why? Why at 3 to 10 s (the "You see," setup); how at 42 to 56 s | |
| H5 | pass | 12 words, captions on | |
| C1 | pass | Every join is B, T or X (table). "Worse," replaces a "then" join; the dates run in order (1871, 1885, 1892, 1900, 1906) | |
| C2 | pass | Longest sentences 13 words (3.5 s) | |
| C3 | pass | Q1 open 0–56 s; Q2, Q3 and Q4 overlap it | |
| C4 | pass | The farmer laughs (44–50%), Missouri goes to court (50–60%), the early opening (60–66%) | |
| C5 | pass | Chicago against its river, the farmer (spoken in scene) and Missouri (on record, shown in scene) | |
| L1 | pass | Every sentence has an object, place or act; "Rivers really don't run uphill" plays on the section with the water lines | |
| L2 | pass | All 13 words or fewer, most 12 or fewer | |
| L3 | pass | No repeats; the farmer's "uphill" is paid back on purpose in the reveal | |
| L4 | pass | Lake Michigan, two miles, 1871, one season, 1885, 1892, 15 miles, St. Louis, January 1900, 1906, six inches | |
| P1 | pass | "Here's the trick" at 41.4 s of 58.5 (71%) | |
| P2 | pass | "The new canal was dug deep enough to sit lower than the lake. So the lake now pours downhill into the river, pushing it west." | |
| P3 | pass | Answers how the river was turned round | |
| P4 | pass | Ends on the seam line | |
| P5 | pass | Echo; complete without the replay | |
| P6 | pass | Shot note with loop-phase drift, sound note, clashes listed | |
| N1 | pass | 58.5 s | |
| N2 | pass | 216 words at 222 wpm, 0.06 s pauses, 0.1 s tail | |

Biggest single fix: the research card's reveal ("a canal dug deeper than the lake's outlet lets lake water fall west") was unchecked. It is now sourced to the river being kept below the lake (Wikipedia) and WBEZ's six inches, and the farmer's "Rivers don't run uphill" sets it up, so the reveal can say he was right.

## 6. Plan of places

1. **River mouth (hook and loop).** Purpose: the strange act. Hero prop: the river mouth with the swing bridge (iron truss, a pivot pier, a bridge-tender's hut, railings, gas lamps). Cast: a few small figures on the bridge, a tug. Flight: a slow push from over the lake into the mouth. Dressing: brick warehouses, piers and pilings, barrels, a grain elevator, moored schooners, the intake crib far out. Light: clear morning. No labels.
2. **Lake and intake.** Purpose: why it matters. Hero prop: the intake crib (round stone and timber crib, a keeper's house on top, a tunnel pipe running to shore). Cast: none, or a woman filling a glass at a tap at the start. Flight: from the tap along the pipe under the lake to the crib, then back over the surface to the mouth as the stain spreads. Label: INTAKE · 2 MILES OUT. Light: bright day; the stain plain brown.
3. **Old canal (1871).** Purpose: the failed attempt. Hero prop: the narrow canal with a lock gate, towpath, mule, canal boat. Cast: workers with picks and barrows; a boatman. Flight: along the towpath as the arrows on the water turn west and then back. Labels: 1871, ONE SEASON. Light: hazy summer, then autumn tones.
4. **Storm (1885).** Purpose: the stakes. Hero prop: the city streets and the river mouth in a storm. Flight: a fast low run down a flooded street to the mouth and out toward the crib. Label: 1885. Light: black storm. No people in danger.
5. **The great cut (1892 to 1899).** Purpose: the work and the doubter. Hero prop: the trench (clay walls, rock walls with drill marks, steam shovels, a cableway tower, dump carts on rails, a powder hut). Cast: workers; the farmer at a fence with a pitchfork, laughing on "laughed", wagging a finger on "uphill". Flight: one long flight down the trench and up to the rim at the farmer. Labels: 1892, LAST 15 MILES: ROCK. Light: dusty sun.
6. **St. Louis and the gates (1900).** Purpose: the opposition and the early opening. Hero prop: the courthouse steps (a domed courthouse, a Mississippi steamboat behind); then the canal gates (gate frames, hand wheels, chains, ice on the water). Cast: the lawyer hurries up the steps; at the gates, three men turn wheels. Flight: from the steamboat up the courthouse steps (a join to the gates if the place change reads badly, which makes this two flights). Labels: MISSOURI, JANUARY 1900 · OPENED EARLY. Light: grey winter.
7. **River mouth, reversed, and the courtroom gavel.** Purpose: it worked, and the court. Flight: a short push at the mouth as the arrows swing and the stain is drawn in; the gavel as an inset prop on a bench by the bridge is enough (no full courtroom needed). Labels: RIVER REVERSED, 1906 · MISSOURI LOSES.
8. **Reveal: the land cut in half.** Purpose: the mechanism. Hero prop: a long section block: lake on the right, the city and river in the middle, the ridge, the canal on the left; glowing water-level lines; flow arrows. Flight: one continuous move along the section from the lake to the canal and back as the levels change. Labels: ALMOST LEVEL, LOWER THAN THE LAKE, DOWNHILL = WEST, −6 INCHES. Light: clean studio light. Exaggerate the height differences and say so in a small pill (NOT TO SCALE) if the builder wants.
9. **River mouth (loop back).** The opening pose, by `loopBack()`.

Nine flights, eight joins (ten flights if place 6 splits).

## Facts and sources

- **Chicago drank from Lake Michigan; the river carried sewage into the lake; the intakes about two miles offshore:** [Wikipedia, Chicago Sanitary and Ship Canal](https://en.wikipedia.org/wiki/Chicago_Sanitary_and_Ship_Canal) (read 2026-12-03): early sewers drained into the lake or the river, which flowed into the lake; the city's water intakes sat about two miles offshore. [Wikipedia, Chicago River](https://en.wikipedia.org/wiki/Chicago_River) (read 2026-12-03): sewage went into "the clean-water source for the city".
- **1871: the old canal deepened; the reversal lasted one season:** Wikipedia, Chicago River ("the old canal was deepened in an attempt to completely reverse the river's flow"; "the reversal of the river only lasted one season"); Wikipedia, Sanitary and Ship Canal (reversed "for one season in 1871").
- **The old canal is the Illinois and Michigan Canal** (named only in `youtube.md` and on a sign in the picture): Wikipedia, Chicago River (the 1871 deepening of the Illinois and Michigan Canal). The canal's lock-keeper's sign reads I & M CANAL.
- **1885 storm fouled the water:** Wikipedia, Sanitary and Ship Canal (a major 1885 storm washed refuse into the lake); [Linda Hall Library, "A Reversal of the Chicago River"](https://www.lindahall.org/experience/digital-exhibitions/centuries-of-civil-engineering/02-water-supply/a-reversal-of-the-chicago-river/) (read 2026-12-03): heavy rain in August 1885 overwhelmed the sewers and the city's water supply was fouled.
- **1892, a far bigger canal:** Wikipedia, Sanitary and Ship Canal (infobox: built 1892; the Sanitary District created 1889).
- **Through a ridge of clay and solid rock; the last 15 miles through rock with dynamite:** Linda Hall: "a 28-mile channel through a glacial moraine and bedrock ridge"; the final 15 miles were dug through rock with dynamite.
- **Missouri: sewage into St. Louis's water; the bill filed January 1900; dismissed in 1906:** [Missouri v. Illinois, 200 U.S. 496 (1906), Cornell LII](https://www.law.cornell.edu/supremecourt/text/200/496) (read 2026-12-03): Missouri alleged the discharge would make the Mississippi unfit for drinking; the plaintiff had to show the typhoid bacillus could "reach the intake of St. Louis"; the bill was dismissed. The bill was filed in January 1900 (Justia summary of 180 U.S. 208, via search, 2026-12-03).
- **Opened early, before a court order, January 1900:** Wikipedia, Sanitary and Ship Canal: opened 2 January 1900 "in advance of an application by the Missouri Attorney General for an injunction"; full flow on 17 January. Linda Hall: the gates were opened at Lockport in January 1900 and "the river changed its direction as planned".
- **The river sits lower than the lake; six inches:** Wikipedia, Chicago River: the river surface is kept "0.5 to 2 feet … below the Chicago City Datum" and lake water enters through sluice gates; [WBEZ, "Drought could lead Chicago River to reverse course (again)"](https://www.wbez.org/stories/drought-could-lead-chicago-river-to-reverse-course-again/72ae1202-648b-4f3c-bb1e-55095c513cae) (read 2026-12-03): "the water in Lake Michigan only has to go down six inches to sit below the level of the Chicago River… At that point, gravity would send the river back".
- **The old river drifted into the lake:** Wikipedia, Chicago River: the river flowed sluggishly into Lake Michigan.
- **Today the river still runs backwards:** Wikipedia, Chicago River: "At the surface, the river flows east to west, away from Lake Michigan".

## Left out on purpose

- **The canal's length:** 28 miles (Linda Hall, Wikipedia infobox) vs 32 miles (Wikipedia lead). Only "the last 15 miles" is spoken.
- **"Opened quietly before dawn"** (in the research card): the [Encyclopedia of Chicago](https://encyclopedia.chicagohistory.org/pages/300054.html) and WTTW pages would not load on 2026-12-03, and the sources read say only "in advance of" the injunction. The words say "early, before any court order".
- **2 January vs 17 January 1900:** water let in on 2 January, full flow on 17 January (Wikipedia); the 1906 opinion says the canal opened on 17 January. The words say "January 1900".
- **A cholera epidemic in 1885:** Wikipedia calls reports of one untrue; the words say only that the storm fouled the water.
- **Typhoid numbers**, the 1893 strike and its deaths, the Lockport powerhouse, the 1938 locks, Asian carp, and the bottom current that still runs toward the lake in some seasons.
- **Engineer Isham Randolph** and the Sanitary District's name: "Chicago" carries the story.

## Wording to watch

- The take: `wordcheck.py` heard "The water intake sat" where the script says "intakes" (and "off shore" for "offshore", which is the same sound). It may be the transcriber dropping the plural or the voice saying "intake"; nobody has listened. If it is "intake", the sentence is still true (one crib, the two-mile intake). Not retaken (the orchestrator decides).
- The farmer and "Rivers don't run uphill, son." are invented. He is paid back in the reveal: "Rivers really don't run uphill."
- "Downstream, Missouri said Chicago would pour its sewage into St. Louis's water": Missouri's bill spoke of the Mississippi being unfit for drinking; the Court's opinion names St. Louis's intake.
- "It rushed to court to stop the canal": Missouri's Attorney General was applying for an injunction when the canal opened (Wikipedia).
- "Missouri sued anyway, and lost in 1906": the bill was dismissed without prejudice for lack of proof. "Lost" is fair; do not say "the court ruled the canal safe".
- "The new canal was dug deep enough to sit lower than the lake": the flow is also controlled by sluice gates and the Lockport works, which keep the river's surface below the lake's. The cutaway shows levels, not the gates.
- "Drop the lake six inches, and it would flow back": WBEZ's figure for the levels at the time of that story; the Wikipedia range for the river (0.5 to 2 ft below datum) is consistent. Keep the pill as −6 INCHES, no date.
- "And today, the river still runs backwards": at the surface. Wikipedia notes a seasonal bottom current toward the lake; not shown.
- The section's height differences must be exaggerated to be seen; a NOT TO SCALE pill is honest.

## Title and thumbnail ideas

- **The City That Made Its River Run Backwards** (43 characters)
- **Why Chicago's River Flows Out of a Lake** (39 characters)
- Thumbnail hook: "RIVER IN *REVERSE*"

## 7. As built (2026-12-03): timing, flights and place cards

Times from `sentence_times.json` (the el_bright take). `timing.json` holds `W` (named word times) and `CUT`. Eleven flights, ten joins (cuts, two whips, no flash); the video loops (`"loop": true`, closing shot `loopBack`).

| Flight | Time (s) | Place (file) | Join in | Words |
|---|---|---|---|---|
| s1 | 0.00–3.18 | river mouth, today (`mouth.js`) | — | A city made its river run backwards... |
| s2 | 3.18–11.00 | river mouth, before 1871 (`mouth.js`) | cut (time jump) | You see, Chicago drank... two miles offshore. |
| s3 | 11.00–17.84 | old canal, 1871 (`canal.js`) | cut | In 1871... Then the river slid back. |
| s4 | 17.84–21.65 | river mouth, 1885 storm (`mouth.js`) | cut | Worse, in 1885... |
| s5 | 21.65–33.75 | the great cut, 1892 (`cut.js`) | cut | So in 1892... "Rivers don't run uphill, son." |
| s6 | 33.75–39.50 | St. Louis, 1900 (`stlouis.js`) | whip | Downstream, Missouri said... stop the canal. |
| s7 | 39.50–44.20 | the canal gates, January 1900 (`gates.js`) | cut | So in January 1900... before any court order. |
| s8 | 44.20–45.36 | river mouth, 1900 (`mouth.js`) | cut | The river turned around. |
| s9 | 45.36–47.75 | St. Louis, 1906 (`stlouis.js`) | cut (time jump) | Missouri sued anyway, and lost in 1906. |
| s10 | 47.75–61.89 | the reveal, the land in section (`reveal.js`) | whip | Here's the trick... and it would flow back. |
| loop | 61.89–64.33 | river mouth, today (`mouth.js`) | cut | And today, the river still runs backwards. |

**River mouth** (`mouth.js`). Purpose: the strange act, the stakes, the turn. Hero: the mouth with the iron swing bridge (two trusses, a pivot pier with a turntable ring, a tender's hut, railings, gas lamps). Near/middle/far: the piers and the lighthouse / the river with a tug, arrows, leaves and ice floes / warehouses, the grain elevator, the city with chimneys and a spire, a forested horizon. The 2 Mile Crib out on the lake (keeper's house, lantern, railings, lifebuoys, davit). Acting: before 1871 a woman in a straw hat drinks from a tin cup on "drank", then looks worried at the lake on "sewage". The river's flow is shown by glowing arrows and drifting leaves (a pure function of the drift integral); a brown plume spreads from the mouth toward the crib (s2), surges onto it in the storm (s4, rain and white caps) and is drawn back as the arrows swing round on "turned" (s8). Labels: LAKE MICHIGAN, SEWAGE, INTAKE · 2 MILES OUT, 1885, WATER FOULED, RIVER REVERSED. Light: a clear morning (hook, loop), bright day, a grey storm, a cold clear January.

**Old canal** (`canal.js`). Hero: a timber cofferdam (planks, posts, iron bands, a walkway, seeping water) holding the canal back from a pumped-dry stretch. Three diggers deepen the floor with two picks and a shovel (strikes timed through the beat, chips flying). Beyond the dam a canal boat drifts west; a stone bridge, a lock-keeper's hut (I & M CANAL), trees and fences. The flight rises over the diggers and the dam and pushes along the water; the arrows swing west on "turn" and back east on "slid". Labels: 1871, ONE SEASON, SLID BACK.

**The great cut** (`cut.js`). Hero: three steam shovels on rail trucks (house, boiler, funnel with smoke, A-frame, boom, dipper stick, toothed bucket, hoist chain) digging on a 3.2 s cycle; a saddle-tank engine pulling six dump carts along the floor; a cableway with its skip; a powder hut. Rock walls below, clay slopes above, fields on the rim. A dynamite blast far down the cut on "dynamite" (flash, smoke column, flying rocks). The flight runs from low beside the first shovel, up and along the cut, onto the farmer at his split-rail fence on the rim (barn, haystacks, a turning farm windmill, a surveyor at his level behind him): he watches the shovels, laughs on "laughed", and wags a finger at us on "Rivers don't run uphill, son." Labels: 1892, CLAY, SOLID ROCK, LAST 15 MILES: ROCK.

**St. Louis** (`stlouis.js`). Hero: the domed courthouse (podium, six-column portico, pediment, drum with pilasters, ribbed dome, lantern, flag) with seven steps up from the street; the city's white column water tower behind; warehouses, gas lamps, trees; the cobbled levee with cotton bales and barrels; a side-wheel steamboat moored bow-on (behind the camera). 1900: a Missouri lawyer (topper, handlebar moustache, satchel) shakes his fist upriver, talks to us, then runs for the courthouse on "rushed to court"; the camera tilts up to the dome and the water tower. 1906: he comes out of the door, stops at the top of the steps, shakes his head on "lost" (a notice on a column: MISSOURI v. ILLINOIS, DISMISSED). Labels: MISSOURI, ST. LOUIS WATER, 1906 · MISSOURI LOSES.

**The canal gates** (`gates.js`). Hero: a timber lift gate in an iron frame between two stone towers, a walkway with three red hand wheels on pedestals and rack rods, a SANITARY DISTRICT board. Snow on the banks, ice floes behind the gate, frosty bare trees, light snowfall, a lamp and a hut with a lit window. Three men crank the wheels (hands following the rims), their breath showing; an official in a scarf checks his watch and waves on "opened". The gate rises and water bursts out under it, foaming, and the empty canal fills. The camera starts over the men and pulls back and down to the water. Labels: JANUARY 1900, OPENED EARLY.

**The reveal** (`reveal.js`). A toy diorama of the land cut in half along the river on a plinth: Lake Michigan, the river with toy Chicago on its bank (blocks, a spire), the ridge with trees, and the canal; the front face cut open to show earth, rock and water in section; a glowing line along the water surface, a dashed gold line at the lake's level, flow arrows on the water. Before: the river's line tilts slightly toward the lake, arrows drift east (ALMOST LEVEL). On "dug" a toy steam shovel crosses the ridge in a cloud of dust as the cut goes down to the deep bed; the cut fills below the dashed lake level (LOWER THAN THE LAKE); the river's line tips down to the west and the arrows swing round and run west (DOWNHILL = WEST); on "six inches" the lake sinks and the arrows turn back east (−6 INCHES). Heights exaggerated (NOT TO SCALE pill). The camera stays at the lake end looking west along the section, pushing in, pulling back for the whole slope, and settling on the lake end.

# How a Boat Climbs a 24-Metre Hill (097-wheel-lifts-boats)

- **Format:** Roadwoven-style engineering explainer (`engineering/`, `research/Roadwoven/script-pattern.md`): one second-person chain, "If you build X, you have Y, but [problem]. So you [fix]. But [new problem]...", ending "Congratulations. You've built...". No people on screen; each link builds a new thing into the scene.
- **Look:** Glossy Toy, bright daylight.
- **Narration:** ElevenLabs "Bright" (preset `el_bright`), one request for this script (the first take, for the earlier script, is in `audio/v1/`). 225 words, 61.02 s (take 223 wpm, slowed x0.994 to 222). Video 61.52 s = 1,846 frames (narration + 0.5 s).
- **Loop:** none. Roadwoven's closing line is "Congratulations...", not a seam, so this video does not loop (`"loop": false`); the user asked to follow Roadwoven's storytelling (2026-12-04).
- **Approved:** by the user on 2026-12-04 (AskUserQuestion), which also approved the new narration request.
- **Words:** `voiceover.txt` (locked).
- **Earlier version:** the first script (history-and-reveal story, 54 s, looping) was rejected by the user ("i do not like the script at all"); its files are in `audio/v1/`.

## Beat table (real times from `sentence_times.json`)

| Time | Line | What is built on screen | Place |
|---|---|---|---|
| 0.0 | If you dig two canals on a hillside, you have two canals, | a hillside with a canal at its foot (a boat sailing up to the slope) and a canal 24 m above | hillside |
| 3.1 | but one sits 24 meters above the other, and boats can't sail uphill, | a glowing ruler grows to the upper canal, "24 M"; the boat stops at the grass | hillside |
| 7.4 | so you build a lock. A chamber that fills with water and lifts the boat. | the first chamber is dug out of the slope, the boat sails in and rises 2.2 m | hillside |
| 10.5 | But one lock only lifts a few meters, so you stack 11 of them down the slope. | ten more chambers are dug, one after another, with numbers 2 to 11 | hillside |
| 14.7 | This is a staircase of locks, but a boat needs nearly a day to climb through it. | the boat climbs lock by lock, the keeper's clock races, "NEARLY A DAY" | hillside |
| 18.7 | So you replace them with one giant wheel. | the wheel rises out of the ground | wheel |
| 21.2 | It weighs 1,800 tons, and it has two arms. | "1,800 TONNES", "2 ARMS" | wheel |
| 24.2 | At the end of each arm hangs a gondola full of water, and a boat floats in at the bottom. | the boat floats into the lower gondola | wheel |
| 28.3 | The gates close, but a boat weighs tons, so that side should drop like a stone. | the gate slams shut; a studio balance with two gondolas; a crane lowers a toy boat; a red x-ray ghost beam tips ("SHOULD DROP") | wheel, reveal |
| 32.7 | It doesn't. | the ghost vanishes, the real beam stays level, "LEVEL" | reveal |
| 33.3 | A floating boat pushes aside exactly its own weight in water, and that water flows out. | a cyan x-ray boat of displaced water lifts out; water drops (Rapier) spill into a tray; "WATER OUT" | reveal |
| 37.9 | So both gondolas always weigh the same. | "=" lights, "SAME WEIGHT" | reveal |
| 40.0 | But turning an 1,800 ton wheel must take enormous power. It doesn't. | "ENORMOUS POWER?" with a cross | wheel |
| 44.2 | Half a turn uses about as much energy as boiling eight kettles. | eight giant kettles come to the boil one by one, "8 KETTLES" | wheel |
| 47.4 | So the wheel turns, the boat rises 24 meters, and the next one comes down. | the half turn; the ruler and "24 M" | wheel |
| 51.7 | At the top, the gates open, and the boat sails out onto a canal in the air. | the boat leaves the top gondola along the aqueduct, "CANAL IN THE AIR" | wheel |
| 55.8 | This is the Falkirk Wheel. In Scotland, congratulations. You've built a boatlift that climbs a hill. | the whole wheel from the basin; "FALKIRK WHEEL", "SCOTLAND" | wheel |

(The narrator read "in Scotland, congratulations" as one phrase; the text is "This is the Falkirk Wheel, in Scotland." then "Congratulations. You've built a boat lift that climbs a hill." Check by ear.)

Places: hillside (flight 1), wheel (flights 2, 4, 5, 6, 7), reveal (flight 3). Seven flights, six joins: a whip to the wheel, then cuts.

## Rulebook check (Roadwoven pattern, not the Factwist formula)

| Rule | Result |
|---|---|
| second person, "If you... you have..., but..." opening | yes |
| a But/So chain, each fix causing the next problem | yes: 10 links |
| naming sentence ("This is a staircase of locks") | yes, and "This is the Falkirk Wheel" |
| one number per problem or fix, shown as a pill | 24 M, 11 locks (numbered), 1,800 TONNES, 2 ARMS, 8 KETTLES, 24 M |
| escalation counter | the numbers 1 to 11 as the chambers are dug |
| real-world anchor near the end | the Falkirk Wheel, Scotland |
| "Congratulations. You've built..." closer | yes |
| 170 to 230 words, 55 to 80 s | 225 words, 61.0 s |
| at most 222 wpm | 222 after the x0.994 slow-down |
| scene grows as the script goes | yes: lock after lock, then the wheel |

## Fact map

| Claim | Status | Sources |
|---|---|---|
| The wheel lifts boats 24 m; the canals joined sit about that far apart | confirmed (the lift itself; some pages give 35 m for the whole canal difference, which includes an upper lock) | https://en.wikipedia.org/wiki/Falkirk_Wheel, https://structurae.net/en/structures/falkirk-wheel |
| A flight of eleven locks joined them, and a boat needed nearly a day | confirmed | https://en.wikipedia.org/wiki/Falkirk_Wheel, https://canmore.org.uk/site/218994 (11 locks, 110 ft rise) |
| The wheel weighs 1,800 tonnes, has two arms and a water-filled gondola on each | one clear source for the weight | https://artsandculture.google.com/story/vwWR0ggflzDytQ |
| A floating boat displaces its own weight of water, so the gondolas always weigh the same | confirmed (Archimedes) | https://www.lindahall.org/about/news/scientist-of-the-day/the-falkirk-wheel, and the Google Arts & Culture page above |
| A half turn takes about as much energy as boiling eight kettles (1.5 kWh) | confirmed per half turn | Google Arts & Culture page above |
| The boat sails out of the top gondola onto a canal in the air (the aqueduct) | confirmed | https://en.wikipedia.org/wiki/Millennium_Link |

## Left out on purpose
- Every date (the locks' closure in 1933 or 1938, the 2002 opening): the Roadwoven chain does not use dates, and the closure date is disputed.
- The rotation time (5.5 or 7 minutes in different sources), the gondola capacity, the cost, the builder and the tunnel.
- The old lock flight's real rise (110 ft) against the 24 m wheel: the video's staircase is eleven locks of 2.2 m each so that it matches the 24 m story. It is a toy, not a survey.
- "Perfectly balanced" was left out of the script (it is an inference); the line says "the wheel turns", the energy fact carries it.

## Wording to watch
- "pushes aside exactly its own weight in water, and that water flows out": the transcriber heard "a side"; the script word is "aside". Check by ear.
- "weighs tons" is a plain-words statement, not a number.
- "half a turn uses about as much energy as boiling eight kettles": one source, per half turn.

## Place cards
1. **Hillside (flight 1, 0 to 18.7 s).** Purpose: the chain's first links. A grass hillside climbing 24 m with a canal at its foot (boat, lamp posts, a sign) and a canal at its top; eleven lock chambers (floors, walls, copings, timber gates with balance beams, bollards, water) each hidden under a sloped earth block that sinks away on its dig time; a keeper's cottage with a racing clock; trees and forest. The boat sails up, stops, and is lifted. Flight: low from the foot, pushing up the hill; no cuts.
2. **Wheel (flights 2, 4, 5, 6, 7).** The hero: arm plates (extruded, with lightening holes and U notches), axle, brass bearings, A-frames, drive gear, two level-keeping gondolas with sliding gates and winch drums, the 30 m pool, the canal basin and the canal in the air on seven piers. It rises out of the ground at 18.9 s. Dressing: lamp posts, benches, bollards, a visitor centre, a sign, trees, forested hills, a moored boat, eight giant kettles on a steel counter, a glowing 24 m ruler. The boat's path and the wheel's turn are pure functions of t.
3. **Reveal (flight 3).** A bright studio, a balance beam on a plinth with a level dial, two glass gondolas, a crane, a catch tray. Rapier: 60 water drops rest on the water surface, are pushed over the weir and fall into the tray (baked once).

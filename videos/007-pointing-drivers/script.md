# Why Japanese Train Drivers Point at Nothing

Factwist video 007, remade in the Glossy Toy look on 2026-11-26. Format: the hidden system (a habit that looks silly and works). Hook formula: the baffling act. 201 words (`voiceover.txt`, locked; formerly `voiceover.v2.txt`). Narration: the locked Fenrir style (preset `fenrir`), one accepted take; 55.94 s from first word to last, 219 wpm. Video length 56.63 s (1699 frames at 30 fps). The automatic cut first clipped "Japanese"; the orchestrator rebuilt `voiceover.wav` from the same raw take with the cut at the real onset (no new request), and the picture and the cue sheet were retimed to it. Title is 43 characters.

Status: picture built and checked on stills and one motion test; `sounds.py` written and mixed to a WAV; thumbnail made. Times below are the real word times from `sentence_times.json` (phase 1 was built on estimates at 218 wpm and retimed). An earlier take that dropped the word "percent" was rejected; the accepted take's transcript has "85 %".

## Beats (real times from `sentence_times.json`)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 4.38 | Japanese train drivers point at empty air and talk to themselves, all day long. | 1 platform: the driver in his cab and the station master both point down the line |
| Setup | 4.76 to 13.92 | You see, a driver in Japan does not just glance at a signal. He raises a white-gloved hand, points right at it, and calls its colour out loud. He points at the speedometer and calls the speed. | 2 the line, the cab: the veteran |
| Mockery | 14.58 to 19.92 | Visitors film it and laugh. Now imagine you're the new driver. It feels ridiculous. Nobody is listening. | 3 platform: visitors, the new driver |
| Pressure | 20.20 to 23.54 | But your trainer makes you do it anyway, at every signal, every single day. | 4 the cab: trainer and new driver |
| Escalation and disaster | 23.90 to 32.90 | So one morning, tired, you skip it, just once. Your eyes pass over the next signal. Your brain has seen this track a thousand times. It sees what it expects. Green. But the signal is red. | 5 the line at dawn |
| Mechanism reveal | 33.22 to 44.70 | Here is why the pointing matters. A glance uses only your eyes, and tired eyes run on autopilot. Pointing makes your arm join in. Calling makes your mouth join in, and then your own ears hear it. Now four parts of you have to agree. | 6 reveal stage |
| Proof (history) | 45.04 to 49.12 | Japan's railways wrote calling into their rules by 1913, and added pointing later. | 7 railway office, 1913 |
| Proof (test) | 49.36 to 54.28 | In a test in the nineteen nineties, workers who pointed and called made almost eighty-five percent fewer mistakes. | 8 test room, 1990s |
| Last line | 54.64 to 55.94 | It looks silly. That's the whole point. | 9 platform |

## Rulebook check

- Hook: a concrete baffling act in the first sentence, first word at 0.0 s, no intro. "You see," opens the setup at 4.8 s.
- Mockery at 14.6 s (visitors laugh), pressure from the trainer at 20.2 s, the disaster (a red signal, the emergency brake) at 31.9 to 32.9 s.
- Mechanism reveal in the last 40 percent (33.2 to 44.7 s), then the proof, then a 4-word punchline that answers the mockery. No outro, no call to action.
- 201 words (target 210 to 230, slightly short), 56.6 s (target 55 to 70), 219 wpm.
- 9 place visits (target 6 to 10) and 8 joins: whip, whip, whip, flash, flash, whip, whip, whip.
- Title: "Why Japanese Train Drivers Point at Nothing", 43 characters.

## Fact map

| Claim | Status | Source |
|---|---|---|
| Japanese train crews point at signals, gauges and the track and call out what they see (shisa kanko, "pointing and calling") | Confirmed | Wikipedia "Pointing and calling" (https://en.wikipedia.org/wiki/Pointing_and_calling); nippon.com, "Pointing and Calling: Japan's Railway Safety Technique" (https://www.nippon.com/en/japan-topics/g02575/) |
| White gloves | Confirmed | nippon.com: conductors "point white-gloved hands in the direction of travel" |
| Calling was in the rules by 1913; pointing was added later | Confirmed, with a caveat | Japan Times, "JR gestures" (21 Oct 2008, https://www.japantimes.co.jp/news/2008/10/21/reference/jr-gestures/): by 1913 the call-and-response practice was in a railway manual; pointing came later, probably after 1925 (quoted in search results; the page refused automated fetches on 2026-11-26). nippon.com: calling spread from the 1910s and was in crew manuals; pointing was added from the late 1920s; JNR made pointing formal in 1970 |
| A 1990s test: almost 85 percent fewer mistakes | Confirmed | Japan's Ministry of Health, Labour and Welfare safety glossary (https://anzeninfo.mhlw.go.jp/yougo/yougo72_1.html): a 1994 Railway Technical Research Institute experiment on a button-pressing task; wrong presses 2.38% with neither, 1.0% calling only, 0.75% pointing only, 0.38% with both (about one sixth). 2.38 to 0.38 is an 84% drop. Wikipedia gives "almost 85 percent", 1994 |
| It works by adding the arm, the mouth and the ears to the eyes | Confirmed as the practice's own explanation | nippon.com: "Users view an object, point at it, call out its name, and confirm the information by hearing their own voice" |

## Left out on purpose

- **The exact year of the test** (most sources say 1994, one says 1996): the script says "the nineteen nineties"; the pill says `1990s TEST`.
- **The single-step results** (1.0% calling only, 0.75% pointing only): true, cut for length.
- **The origin story** of a driver with failing eyesight: not confirmed.
- **Other countries** (New York subway conductors) and accident statistics.

## Wording to watch

- "almost eighty-five percent fewer" is 2.38% down to 0.38% (84%) in a simple laboratory button task, not live driving. The narration says "test" and "workers". The chart in the test room shows 2.38 and 0.38 as our own set dressing.
- "by 1913": the Japan Times dates the manual to 1913; nippon.com says "the 1910s". The pill says `1913`; the office scene (the man writing "+ AND POINT AT IT") is an illustration, not a record.
- The tired driver who skips the call, the red signal and the emergency brake are inside "imagine"; no real accident is shown or implied, and the train stops short of the signal.
- "He": drivers are not all men.
- The station name MIDORI, train 7001, signal numbers and the timetable are made up.
- The transcript of the rebuilt narration reads "the speed of the speed" where the script says "the speedometer" (12.58 s); `W.speedometer` is set to the start of that stretch. Probably the transcriber, but nobody has listened to it.

## Shot list (nine flights, one per place visit)

| # | Place | From to (s) | Join in | What happens |
|---|---|---|---|---|
| 1 | Platform | 0.00 to 4.57 | (start) | Ahead of the standing train: the driver in his open cab and the station master on the platform edge point at the camera (the departure signal is far behind it) and call; a station melody; the clock and `ALL DAY` on "all day". |
| 2 | Line, the cab | 4.57 to 14.25 | whip | Over the cab and down the line to signal A, round to the windscreen; the veteran glances, raises his white glove and points with the finger out; A sweeps past on "calls its colour" (`SIGNAL: GREEN`); out to the side for the speedometer as he points at it (45 km/h), back to his face for "calls the speed" (`45 KM/H`). |
| 3 | Platform | 14.25 to 20.06 | whip | The station master points and calls while three visitors film him with a camera and phones (`FILMED`) and laugh; across to the new driver, who tries it, worried, then rubs his face on "ridiculous" (`SILLY?`); the visitors walk off on "nobody is listening". |
| 4 | Line, the cab | 20.06 to 23.72 | whip | Ahead of the windscreen: the trainer points at B and calls; the new driver points at B, then at C (`EVERY SIGNAL`); the trainer nods. A level crossing with its bell and a waiting car. |
| 5 | Line at dawn | 23.72 to 33.06 | flash | His tired face; signal S sweeps past unpointed (`SKIPPED`); his eyes pass over R far ahead; up high over the line (`1,000 TIMES`); down to R, shown green on "Green." (`GREEN`), then red on "But" (`RED`); back to his shocked face, he points and slams the emergency brake; sparks under the bogie. |
| 6 | Reveal | 33.06 to 44.87 | flash | A model signal lit green, four glossy models behind it on brass stands: the eye's beam reaches the lamp (`EYES`), its lid droops and the beam wanders (`AUTOPILOT`); the gloved arm swings up and points (`ARM`); the lips open and rings of sound fly to the lamp (`MOUTH`), then to the ear, which lights (`EARS`); on "four parts" all four beams lock and pulse, a ring bursts round the lamp (`4 CHECKS AGREE`). |
| 7 | Railway office, 1913 | 44.87 to 49.24 | whip | The official looks up from the book of rules, taps RULE 1 CALL OUT EVERY SIGNAL on "rules", nods on "1913" (`1913`, the calendar), then writes "+ AND POINT AT IT" on "added pointing later" (`POINTING: LATER`). |
| 8 | Test room, 1990s | 49.24 to 54.46 | whip | Two workers press buttons as lamps light; the left one only looks and now and then gets a red cross; the right one points with a white glove and calls, and gets ticks (`1990s TEST`, `POINT + CALL`); on "almost" the bars on the wall grow, red 2.38 and green 0.38 (`ALMOST 85% FEWER`). |
| 9 | Platform | 54.46 to 56.63 | whip | The station master shrugs on "looks silly", then he and the new driver point straight at us on "whole point", the visitors behind them copying. |

## Place cards

### Platform (`places/platform.js`), flights 1, 3, 9

- **Purpose:** the hook (pointing at nothing), the mockery, the last line.
- **Hero prop:** the train (`train.js`) standing at platform 1 with its open cab beside the platform.
- **People:** the driver (flight 1, seated, white gloves); the station master (navy uniform, red cap band, white gloves); the new driver (gold band); three visitors with a camera and two phones.
- **Flights:** 1: ahead of the train, pushing in on the cab and the station master. 3: from the visitors across to the new driver. 9: a slow push in on the two railwaymen.
- **Dressing:** foreground yellow tactile strip and edge line; midground canopy on green columns with light strips, benches, two vending machines, sorting bins, a fire box, plants, the station sign MIDORI, a hanging double-faced clock, EXIT and PLATFORM 1 signs, a departure board, posters on the back wall, a railing, a stairwell; background the far platform with its canopy, bench and vending machine, a second track, overhead wires, houses, poles and forested hills; the departure signal far down the line. Grass tufts and pebbles by the track.
- **Light:** morning (`sunAt(MOOD.GOLDEN, 72, 17)`), the sun behind the camera.
- **Labels:** `ALL DAY`, `FILMED`, `SILLY?`.

### Line (`places/line.js`), flights 2, 4, 5

- **Purpose:** the habit itself, the trainer's pressure, the skipped call and the red signal.
- **Hero prop:** the train (`train.js`): white with green stripes, a cutaway cab with the speedometer (bezel, glass, needle), two pressure gauges, indicator lamps, push buttons and an emergency mushroom, the one-handle controller with its notch plate, a pocket watch in a brass holder, the timetable card, a radio handset on a curly cord, wipers, sun visor, headlights, tail lights, destination sign, coupler, skirt, bogies with coil springs, doors, roof air conditioners and a pantograph. The train runs at 12.5 m/s; each flight rides with it.
- **People:** the veteran (moustache) in flight 2; the new driver and his trainer (glasses) in flight 4; the new driver alone in flight 5. A white-gloved finger shows while anyone points.
- **Dressing:** colour-light signals with hoods, number plates, ladders and platforms; track with ballast, sleepers, clips; overhead wire masts; rice paddies, houses with tiled roofs, trees, red shrine gates, a pole line, a low fence, forested hills; a level crossing with a bell, flashing lamps, barriers and a waiting yellow car; dawn mist.
- **Light:** morning gold (`sunAt(MOOD.GOLDEN, 128, 19)`) for flights 2 and 4; a cool dawn with a low sun ahead for flight 5; a red light from signal R on the cab.
- **Labels:** `SIGNAL: GREEN`, `45 KM/H`, `EVERY SIGNAL`, `SKIPPED`, `1,000 TIMES`, `GREEN`, `RED`.

### Reveal (`places/reveal.js`), flight 6

- **Purpose:** why it works: eyes alone run on autopilot; arm, mouth and ears join in.
- **Hero props:** the model signal (lit on both faces) on a short length of track; glossy models of an eye with a lid, a sleeve and white glove with its finger out, red lips, an ear, on brass stands; beams, rings of sound, a halo and a burst.
- **Flight:** wide, then in on each model as it joins, and out to the whole set.
- **Light:** a dark navy showroom with two lamp stands and strong bloom.
- **Labels:** `EYES`, `AUTOPILOT`, `ARM`, `MOUTH`, `EARS`, `4 CHECKS AGREE`.

### Railway office, 1913 (`places/archive.js`), flight 7

- **Purpose:** the rule, and the pointing added later.
- **Hero prop:** the book of rules open on the desk, with the line he adds.
- **Dressing:** desk, banker's lamp, inkwell, in-tray, paper stack, brass hand lantern, telegraph key, swivel chair, bookcase, filing cabinet, wall clock, a 1913 calendar, a framed engine picture, a line map, coat stand, rug, pendant lamp, side chair; through the window a semaphore signal, a steam engine with smoke, and the town.
- **Light:** warm lamp-lit room.
- **Labels:** `1913`, `POINTING: LATER`.

### Test room, 1990s (`places/lab.js`), flight 8

- **Purpose:** the test and its result.
- **Hero props:** two test consoles (lamps on a post, buttons, a result light with a cross or a tick) and the wall chart with bars that grow.
- **Dressing:** desk with a CRT computer, two filing cabinets, a whiteboard, a plant, a wall clock, a water cooler, a shelf of binders, a SAFETY FIRST poster, venetian blinds, ceiling light panels.
- **Labels:** `1990s TEST`, `POINT + CALL`, `ALMOST 85% FEWER`.

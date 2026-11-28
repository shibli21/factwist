# The Wheel That Broke Monte Carlo

Factwist video 010, remade on 2026-11-26 in the Glossy Toy look (the earlier Painted Cel version and its build files are gone). Format: mocked maker (the engineer the casino laughed at). Hook formula: the baffling act ("He paid six clerks to write down every number..."), then "You see,". 216 words (`voiceover.txt`, the former `voiceover.v2.txt`). Narration: the locked Fenrir style (preset `fenrir`: Gemini Fenrir, raised one semitone, pauses cut to 0.06 s), one request; 59.34 s from first word to last, 218 wpm. Video length: 60.17 s (1805 frames at 30 fps). On 2026-11-26 the orchestrator rebuilt `voiceover.wav` from the same raw take with the opening cut moved back to the real speech onset (the first word had been clipped); no new request. Every word moved about 0.12 to 0.3 s later and the timing was redone from the new `sentence_times.json`. Title is 32 characters.

Status: script, narration and timing locked. The plan for this remake is `breakdown.md`.

**Finish pass, 2026-11-28 (docs/finish-brief.md).** Narration rebuilt at the house pace (222 wpm cap): 59.46 s of speech, `frames` 1810 (60.33 s), every `W` and `CUT` moved by `retime.py`; the spin and cue literals in `places/casino.js` and `sounds.py` moved with `--map` (all under 0.1 s). The beat table below keeps the earlier times for orientation; the real ones are `sentence_times.json` and `timing.json`.
Decisions: (1) every flight restaged as a push along the lens (`pace: 'push'`), `flightcheck.mjs` flags no shot; (2) joins: hard cuts into the first visit, the mill, the room, the win and the reveal; a whip into the six tables, the night swap and the last casino visit (library swishes in `sounds.py`); the one white flash is the jump to next morning (silent); (3) the mill board moved to x = 1.0 and the first spinning frame to x = -2.4 so the board, Jagger and the flywheel stand in one line of sight; (4) the manager at the win stands at (11.3, -1.55) beside the croupier; (5) the morning visit is one wide push along the row from the left (table 5 in front, table 6 behind), so the walk from table 6 to 5 comes toward the lens and the camera never swings; the scratch is shown by its pills and glints, not a close-up; (6) `spatialcheck.mjs` leaves four findings, all meant: the wall clock (7.6, 4.65, -3.69) hangs, the mill flywheel on its A-frame stands 22 cm over the floor by design, the porters carry a wheel (night), and Jagger's seated foot passes 9 cm into the chair base for one frame while he taps the sheets (22.4 s).
Narration check (`wordcheck.py`, 98.6%): an extra "of" at word 9 ("every number of the roulette wheels"), "here is" heard as "here's", and "worn" heard as "warm" (word 175; the transcriber may be wrong, check by ear). Not retaken (no narration request in this pass).

## Beats (real times from `sentence_times.json`)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.64 | He paid six clerks to write down every number the roulette wheels landed on. | 1 casino: the ball lands, a clerk writes |
| Setup | 3.82 to 10.30 | You see, Joseph Jagger was no gambler. He worked with the machines of Yorkshire's textile mills, and he knew that no spinning wheel is perfect. | 2 mill |
| Stakes | 10.64 to 16.04 | Monte Carlo's casino had six roulette tables. So for days his clerks sat at them, writing down every result. | 3 casino: along the six tables |
| Mockery | 16.42 to 20.74 | The casino manager smiled. A notebook against pure chance? Let them scribble. | 3 casino: the manager |
| Discovery | 21.00 to 26.00 | Every night, Jagger read the lists. Five wheels were fair. On the sixth, a few numbers came up far too often. | 4 hotel room |
| Escalation | 26.20 to 32.66 | So he bet on them. He won. And won again. Day after day, the casino lost a fortune. The manager stopped smiling. | 5 casino: the wins |
| Counterattack | 32.90 to 34.64 | One night, the wheels were swapped between tables. | 6 casino at night |
| Disaster and twist | 35.04 to 44.66 | Next morning, Jagger sat at his usual table, and lost. And lost again. Then he remembered a tiny scratch on his wheel. He walked the room, found the scratch on another table, and started winning all over again. | 7 casino next morning |
| Mechanism reveal | 44.92 to 53.80 | Here is why it worked. A roulette wheel is a machine. A tilted spindle or one worn pocket nudges the ball the same way, thousands of times. One spin shows nothing. Thousands show everything. | 8 reveal stage |
| Last line | 54.12 to 59.34 | In the end, the casino rebuilt its wheels so they could be rearranged every night. He never beat chance. He beat the machine. | 9 casino, later |

## Rulebook check

- Hook: 14 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," at 3.82 s.
- Stakes by 16.0 s; mockery (the manager's dramatised line) 16.4 to 20.7 s.
- Twist: the swap at 32.9 s and the losses at 37.1 and 37.7 s; the scratch found at 42.0 s.
- Mechanism reveal in the last quarter (44.9 s of 60.2), the last line ends 0.8 s before the video does. No outro, no call to action.
- 216 words (target 210 to 230), 60.2 s (target 55 to 70), 218 wpm (target 215 to 220).
- 9 place visits (target 6 to 10) and 8 joins (target 8 to 12).
- Title: "The Wheel That Broke Monte Carlo", 32 characters.

## Fact map

Checked on the web on 2026-11-26 (snopes.com answered 402 to the fetch, so its claims are taken from search results and the earlier fact map of this video, not read in full).

| Claim | Status | Sources |
|---|---|---|
| Joseph Jagger was from Yorkshire and worked in the textile trade; called a textile engineer | Confirmed | Wikipedia "Joseph Jagger" (https://en.wikipedia.org/wiki/Joseph_Jagger): "English textile industry businessman from Yorkshire", "worked in the textile trade in Bradford"; Wikipedia "Men who broke the bank at Monte Carlo" (https://en.wikipedia.org/wiki/Men_who_broke_the_bank_at_Monte_Carlo): "a Bradford textile engineer"; Grunge (https://www.grunge.com/471983/how-a-broke-businessman-took-the-monte-carlo-casino-for-millions-using-math/): "an engineer in the textile industry" |
| He knew spinning wheels are never perfectly balanced | Confirmed (as reported) | Wikipedia "Joseph Jagger": he may have noticed that "spinning wheels were never perfectly balanced and always had some form of bias"; Grunge |
| He paid six clerks to log the numbers | Confirmed by two sources, disputed by others | Today I Found Out (https://www.todayifoundout.com/index.php/2015/08/man-broke-bank-monte-carlo/): "with the help of six hired clerks"; Snopes "Jagger's edge" (https://www.snopes.com/luck/monte.asp, via search result). Wikipedia says he travelled with his son Alfred and nephew Oates; Grunge says his son and nephew recorded the numbers. See "Wording to watch" |
| The casino had six roulette wheels; five were fair, one was biased toward a few numbers | Confirmed | Today I Found Out ("the casino's six roulette wheels", "one of the wheels wasn't giving truly random results"); Snopes (five of six wheels random, nine numbers on the sixth, via search result) |
| He bet on those numbers and won heavily, over several days | Confirmed; amount disputed | Wikipedia ("reputed to have won over 2 million francs over several days"); Today I Found Out (different dollar figures). The script names no amount |
| The casino moved the wheels between tables; he lost | Confirmed | Today I Found Out (the casino moved the wheel "without Jagger knowing"); Grunge ("employees rearranged the wheels"); Snopes (via search result) |
| He found his wheel again by a small scratch | Confirmed | Today I Found Out ("a small scratch it had on one of the numbers"); Snopes (via search result); Grunge calls it "a minor flaw in the wood" |
| The wheels were rebuilt so they could be rearranged | Confirmed | Wikipedia "Joseph Jagger": manufacturers "introduced movable partitions into their tables to frustrate Jagger's method"; Wikipedia "Men who broke the bank": "redesigning the wheels with moveable partitions"; Today I Found Out: "moving around the frets dividing each number" |
| A tilted spindle or a worn pocket biases a wheel | General fact about wheel bias | Wikipedia "Men who broke the bank" (imperfections in the balance of a wheel; spirit levels introduced afterwards). No source records what was wrong with Jagger's wheel |

## Left out on purpose

- **The year.** Snopes and Today I Found Out say 1873; Wikipedia says about 1880 to 1881. No year is stated.
- **How much he won.** 2 million francs (Wikipedia), various dollar sums elsewhere. "A fortune" only.
- **"Nine numbers"** and which ones. The script says "a few numbers"; the numbers marked on screen (12, 15, 18) are set dressing.
- **His son and nephew**, who some sources say did the recording.
- **The song** "The Man Who Broke the Bank at Monte Carlo", usually linked to Charles Wells.
- **His bankruptcy before the trip** and what he did with the money.

## Wording to watch

- **"six clerks"**: two sources say six hired clerks; Wikipedia and Grunge name his son and nephew instead. The locked word stays; the six clerks on screen follow it.
- **"worked with the machines of Yorkshire's textile mills"**: sources call him a textile businessman, a piece worker (1871 census) or a textile engineer. "Machines" is fair for an engineer; "mill engineer" is not in every source.
- **"Every night, Jagger read the lists"**, the manager, his smile and his lines are dramatised.
- **"One night, the wheels were swapped between tables"**: the sources say the wheels were moved; that it happened overnight is from Snopes (via the search result only).
- **"rearranged every night"**: the sources say movable partitions or frets that could be changed; "every night" (Snopes: daily) is not in Wikipedia.
- **"A tilted spindle or one worn pocket"** is how wheel bias arises in general. Nobody recorded his wheel's fault; the reveal says so in its pills' shape (`TILTED SPINDLE`, `WORN POCKET` are examples).
- **The title's "broke"** is a figure of speech: he won heavily; the casino did not close.
- **The take.** The transcriber writes "every number **of** the roulette wheels landed on", "And **one** again" and "one **warm** pocket". The second and third are homophones of the script's "won" and "worn"; the first may be an extra "of" Gemini added. Nobody has listened to it; check by ear before upload.
- Signs and pills on screen are set dressing: `YORKSHIRE MILL`, `CASINO DE MONTE-CARLO`, `CAISSE`, `TABLE 1` to `TABLE 6`, `BRADFORD` (suitcase tag), `6 CLERKS`, `6 TABLES`, `5 FAIR`, `TOO OFTEN`, `WON`, `A FORTUNE`, `SWAPPED`, `LOST`, `NO SCRATCH`, `HIS WHEEL`, `NEVER PERFECT`, `A MACHINE`, `TILTED SPINDLE`, `WORN POCKET`, `1 SPIN`, `THOUSANDS OF SPINS`, `REARRANGED NIGHTLY`. The tally sheets and the bar ring are our own drawings, not data.

## Camera plan (depth plan per visit, 2026-11-28)

| # | Near / middle / far along the lens | Push |
|---|---|---|
| 1 casino, hook | wheel 6 (near), clerk 6 and his notebook (middle), Jagger (far): all on one line | in from 5.3 m to 4.2 m, aim barely moves |
| 2 mill | spinning frame and Jagger (near), flywheel and the board on the back wall (far) | wide at 9 m, in to 3.9 m on the flywheel; Jagger crosses the frame on "machines" |
| 3 six tables | tables 1 to 6 and their clerks one behind another along the row | from the left end, 14 m to 6 m, ends on the manager behind clerk 5 |
| 4 room | sheets (near), Jagger behind the desk (far) | 5.2 m to 2.9 m |
| 5 wins | felt and piles (near), wheel and croupier, manager (far) | 5 m to 3.3 m, then a slow pull and aim drift to the manager |
| 6 night | porters cross each other in front of a still frame | slow push |
| 7 morning | table 5 (near), table 6 (far); Jagger walks toward the lens | wide push along the row, aim drifts 8.8 to 7.2 over 8 s |
| 8 reveal | wheel, cut open | as before, with `pace: 'push'` |
| 9 later | Jagger enters from the left edge; wheel and maker behind | in from 7.8 m to 4 m |

## Shot list (nine flights, one per place visit; the camera notes in the Camera plan above replace the older flight descriptions)

| # | Place | From to (s) | Join in | What happens |
|---|---|---|---|---|
| 1 | Casino, table 6 | 0.00 to 3.73 | (start) | Close on the wheel as the ball drops into 17 on "number" (1.90); the camera pulls back to the clerk writing it down and the clerks beyond; Jagger behind them points at the notebook. Pill `6 CLERKS`. |
| 2 | Mill | 3.73 to 10.47 | flash | Jagger with a hand on a spindle turns to us and shakes his head on "no gambler" (pill `JOSEPH JAGGER`); the camera sweeps the frames and workers on "machines", rises to the `YORKSHIRE MILL` board, then finds him beside the big flywheel, which wobbles as it turns; he points at it on "spinning", pill `NEVER PERFECT`. |
| 3 | Casino, the six tables | 10.47 to 20.87 | whip | From high over the hall (the `CASINO DE MONTE-CARLO` board) down along the six tables, pill `6 TABLES`; low past clerks writing and balls landing; to the manager between tables 5 and 6, who smiles on "smiled", points at clerk 5's notebook on "notebook", waves and laughs on "scribble". |
| 4 | Hotel room, night | 20.87 to 26.10 | flash | Jagger at the desk by lamplight reads six tally sheets; taps five on "five" (pill `5 FAIR`), points at sheet 6, where three bars stand tall, on "sixth"; turns to us on "often" (pill `TOO OFTEN`). Hat on the stand, fire in the grate, the town through the window. |
| 5 | Casino, table 6 | 26.10 to 32.78 | flash | Jagger bets three stacks on "bet"; the ball lands on "won" (pill `WON`); the croupier pushes two piles over; his piles grow on "day after day" (pill `A FORTUNE`); the camera ends on the manager, whose smile drops on "stopped". |
| 6 | Casino at night | 32.78 to 34.84 | whip | Two porters carry wheels 6 and 5 past each other in the dark hall; pill `SWAPPED`. |
| 7 | Casino, next morning | 34.84 to 44.79 | flash | Jagger sits at table 6 on "sat", bets, the ball lands on "lost" (pill `LOST`), his bets are raked away twice; he looks at the rim, no scratch (pill `NO SCRATCH`, the camera close on the rim); he walks to table 5 on "walked", finds the scratch and points (pill `HIS WHEEL`, a glint on the scratch), the ball lands on "winning" and a pile is pushed to him; he cheers. |
| 8 | Reveal stage | 44.79 to 53.96 | flash | The wheel three times life size on a plinth, its cabinet cut open: pill `A MACHINE`; the spindle and rotor lean against an upright cyan line on "tilted spindle"; one pocket glows on "worn pocket"; twelve ghost balls drop into and beside it; one bar of a ring of 37 rises on "one spin" (pill `1 SPIN`); all rise, three far taller, on "thousands" (pill `THOUSANDS OF SPINS`). |
| 9 | Casino, later | 53.96 to 60.17 | whip | A wheel maker lifts the rotor of the scratched wheel off its spindle on "rebuilt" and turns it to a new place on "rearranged" (pill `REARRANGED NIGHTLY`); Jagger walks in front of the table and turns to us, smug, on "never beat chance", then looks at the wheel and nods on "machine". |

## Place cards

### Casino (`places/casino.js`), flights 1, 3, 5, 6, 7 and 9

- **Purpose:** the hook, the six tables and the mockery, the wins, the swap, the losses and the scratch, the ending.
- **Hero prop:** the roulette wheel (`roulette.js`): mahogany cabinet with brass bands, maple ball track, eight brass diamonds, a numbered rotor (37 pockets in the European order) with brass frets, a polished cone with brass rings, the brass turret with four spokes and knobs, a steel spindle, the ball (a pure function of t: it runs the track, skips over the frets and lands on its `land` time), and on wheel 6 the scratch on the rim. The table: felt layout with the number grid, padded leather rail, brass trim, six turned legs with brass shoes, a `TABLE n` plaque, the bank's chip stacks.
- **People:** six clerks (seated, notebooks and pencils, writing after each landing); six croupiers behind the wheels (they reach to spin the turret before each ball); Jagger (brown suit, blue tie, moustache); the manager (navy suit, glasses, grey hair, moustache); two porters in overalls and caps (night); a wheel maker in a lab coat (flight 9).
- **Flights:** as in the shot list. Every flight is written as aim points and camera points pulled back from each aim (`fly()`), with focus following the distance.
- **Dressing:** foreground: palms, a side table with glasses and a smoking ashtray, the runner; midground: the six tables on blue rugs, chairs, chandeliers with crystal drops over every table, marble columns with gilt capitals, stanchions and velvet ropes; background: arched gilt mirrors between curtains and pilasters, sconces, settees, the cashier's cage `CAISSE` with chip stacks, the `CASINO DE MONTE-CARLO` board, windows and paintings on the side walls, a wall clock, a coat stand. Dropped chips and cards on the parquet.
- **Light:** a warm hall (`CASINO`, sun turned to suit each flight with `sunAt`), point lights at the chandeliers and sconces; moonlit blue for the swap (`HALL_NIGHT`); a warmer evening light for flight 9.
- **Labels:** `6 CLERKS`, `6 TABLES`, `WON`, `A FORTUNE`, `SWAPPED`, `LOST`, `NO SCRATCH`, `HIS WHEEL`, `REARRANGED NIGHTLY`.

### Mill (`places/mill.js`), flight 2

- **Purpose:** who Jagger was: a machine man, not a gambler.
- **Hero prop:** the big flywheel on its A-frame (red rim with brass ring, six spokes, brass hub, a chalk mark), turning and wobbling; two spinning frames with rows of spindles, cotton bobbins, threads, roller beams and brass gear trains.
- **People:** Jagger; two mill workers minding the frames.
- **Flight:** on Jagger at the frame, across the frames, up to the `YORKSHIRE MILL` board, down and round to him beside the flywheel.
- **Dressing:** brick walls with tall iron-barred windows, cast iron columns, the overhead line shaft with pulleys and belts, cotton bales, baskets of bobbins, a workbench with an oil can and tools, drums, crates, a wall clock, wall lamps, lint drifting, cotton fluff on the planks.
- **Light:** golden afternoon (`sunAt(MOOD.GOLDEN, -20, 42)`).
- **Labels:** `JOSEPH JAGGER`, `NEVER PERFECT`.

### Hotel room (`places/room.js`), flight 4

- **Purpose:** the discovery in the lists.
- **Hero prop:** the six tally sheets on the desk (`TABLE 1` to `TABLE 6`; sheet 6 with three tall red bars), the clerks' six notebooks.
- **People:** Jagger, seated, hat off.
- **Flight:** from the room in to the desk, over the sheets from above, round to sheet 6 and back to him.
- **Dressing:** desk with a banker's lamp, inkwell and cup; swivel chair; bed with a quilt; wardrobe; washstand with jug and bowl; fireplace with a fire and a mantel clock; gilt mirror; pictures; rug; coat stand with his coat and hat; suitcase tagged `BRADFORD`; striped wallpaper over dark panelling; the sash window with the town lit at night.
- **Light:** lamplight and firelight (`NIGHT_ROOM`).
- **Labels:** `5 FAIR`, `TOO OFTEN`.

### Reveal (`places/reveal.js`), flight 8

- **Purpose:** why a wheel can be beaten: it is a machine, and small faults repeat.
- **Hero prop:** the wheel three times life size, its cabinet cut open (cyan lines on the cut), the steel spindle with a glowing gold sleeve and brass bearings inside; the leaning gold axis against an upright cyan line; the glowing worn pocket; twelve ghost balls; a ring of 37 glossy bars on the plinth, three of them gold.
- **People:** none.
- **Flight:** round and in through the cut to the spindle, up over the pockets, then up and back over the bar ring.
- **Dressing:** dark glossy floor with a glowing grid, a navy back wall with brass ribs, a stepped plinth with brass rings, two glowing lamp stands.
- **Light:** a dark showroom with a strong key from the front (`SHOW`), bloom on the glowing parts.
- **Labels:** `A MACHINE`, `TILTED SPINDLE`, `WORN POCKET`, `1 SPIN`, `THOUSANDS OF SPINS`.

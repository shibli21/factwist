# The Lighthouse Screwed Into the Sea (looping version)

Factwist video 040. Format: the mocked maker (a blind engineer with an odd idea, a sailor who laughs at it, the light that works anyway, the mechanism that answers the storm question). Hook formula: the baffling act ("A blind engineer screwed a lighthouse into a sandbank."). **Loops** (`"loop": true`): the last line, "He checked the work with his own hands.", cuts back to the opening picture (Mitchell's hand on the pile) and the hook follows.

The script is the loop rewrite in `script.loop.md` (written with the skill `writing-shorts-scripts`, audit PASS), approved as written on 2026-12-02. 211 words (`voiceover.txt`, locked). The first version (210 words, not looping, never rendered) is kept in `audio/v0/` (its script, take, timing).

Narration: one Gemini request on 2026-12-02 in the locked Fenrir style (preset `fenrir`), key slot `GEMINI_API_KEY_1`; 218 wpm as generated (under `max_wpm`, not slowed). 58.36 s of speech + 0.1 s = 58.467 s = 1754 frames. Word check: the `base.en` transcript reads "around", "rode", "wire leg", "Pulled"; the `medium.en` model hears "round", "rode" (= rowed), "wire light" (= Wyre light), "Pull": the take matches the script.

## Beats (real times)

| Beat | Time (s) | Line | Place, flight | Join in |
|---|---|---|---|---|
| Hook | 0.00 to 3.18 | A blind engineer screwed a lighthouse into a sandbank. | Site 1839: Mitchell, his guide's hand on his shoulder, his left hand on a finished pile; behind them four men walk the capstan round (BLIND ENGINEER) | (frame 0) |
| Setup | 3.18 to 6.20 | You see, in the 1830s, sandbanks were wrecking ships. | Quay: from the quay's edge out over the harbour to a brig wrecked on a sandbank (1830s, SHIPWRECKS) | whip |
| Stakes | 6.20 to 12.04 | No one knew how to build a lighthouse on one. A stone tower needs rock. Put it on soft sand, and it sinks. | Bank: in over the breakers to a man whose probe slides into the sand (BUILD HERE?, NO ROCK, SOFT SAND); past him to a stone tower that sinks (SINKS) | whip |
| The idea | 12.04 to 24.08 | So Alexander Mitchell proposed a lighthouse on thin iron legs, with a screw at the foot of each. He'd already patented that screw, for anchoring ships' moorings. He was blind, so he drew the plans with specially modified drawing tools. | Quay, at a table: his hand on a model on iron legs in a tray of sand (ALEXANDER MITCHELL, IRON LEGS); a hand-sized screw pile turns into the sand (SCREW AT EACH FOOT); the guide holds up the patent (PATENTED 1833) and points at a screw mooring behind him (SHIP MOORINGS); Mitchell's fingers follow a raised-line plan with a toothed brass drawing tool (MODIFIED TOOLS) | whip |
| Mockery | 24.08 to 32.72 | On the sandbank, men walked round a capstan, turning each leg down into the sand. A sailor rowed past the site and laughed. "One good storm, and that's in the sea." | Site 1839: low by the capstan crew (CAPSTAN), on over them to a sailor in a rowing boat in the channel beside the bank (A SAILOR), who laughs, points and shrugs | whip |
| Payoff | 32.72 to 43.15 | But in 1840, the Wyre light came on off Fleetwood. Seven thin legs held its lantern high above the water. Waves rolled straight between them. The sailor pointed from his boat. "That's all that's holding it up?" | Site, dusk 1840, high tide: the lamp comes on (1840, WYRE LIGHT, OFF FLEETWOOD); in toward the seven legs (SEVEN LEGS) and up to the lantern; down to swells rolling between the legs (WAVES PASS THROUGH); the sailor in his boat points up at them, laughs, shrugs | flash |
| Reveal | 43.15 to 55.10 | Here's the trick. Each screw was a broad iron blade, three feet wide, buried in the sand. Pull on a leg, and that blade has to lift the whole cone of sand above it. So the soft sand that couldn't hold a stone tower became the anchor. | Reveal: a see-through model; down to the front pile's blade (SCREW BLADE, 3 FEET WIDE); the sand above it lights; a red arrow pulls (PULL) and the lit sand widens into a cone (CONE OF SAND); back and up, a cone under every leg (THE ANCHOR) | push |
| Turn | 55.10 to 56.60 | And Mitchell never saw any of it. | Reveal, wide: the lamp and the cones fade, only the seven blades glow | |
| Seam | 56.60 to 58.47 | He checked the work with his own hands. | Site 1839 again, played at t - 58.467 (the state just before frame 0): the camera pushes in to frame 0's pose, Mitchell's hand on the pile | cut |

7 joins (whip x4, flash x1, push x1, the loop cut), 8 place visits.

## Rulebook check

- Hook: 9 words, first word at 0.0 s, a concrete odd act. "You see," at 3.36 s. Mockery (the sailor) at 28.5 s and doubled down at 40.5 s. Reveal from 43.2 s (74%). Last line leads into the first.
- 211 words, 58.47 s, 218 wpm (limit 222). New beat in view every 1.5 to 4 s (pills and actions on their words).
- Camera: every flight `pace: 'push'`, staged in depth. `flightcheck.mjs` (after QA round 1): seven shots clean; one flagged SLIDE, kept on purpose: the dusk flight (p90 0.37) as it tilts up to the lantern and down to the waves between the legs.
- Joins after QA round 1: the lit-to-reveal flash became a push join, so there is one white flash (32.72 s).
- `loopcheck.mjs`: PASS picture (mean difference 1.65), PASS voice (starts 0.06 s, ends 0.19 s before the end).

## Fact map

Checked 2026-11-27 (see `facts.md`; Mitchell's own 1848 paper read in its Franklin Institute reprint) and, for the two lines new in this version, 2026-11-29 and again 2026-12-02 (web search).

| Claim in the script | Status | Sources |
|---|---|---|
| Alexander Mitchell was a blind engineer | confirmed | [Wikipedia](https://en.wikipedia.org/wiki/Alexander_Mitchell_(engineer)); [Linda Hall Library](https://www.lindahall.org/about/news/scientist-of-the-day/alexander-mitchell/); [Science Museum Group](https://collection.sciencemuseumgroup.org.uk/people/cp83989/alexander-mitchell); [Irish Times](https://www.irishtimes.com/news/blind-brick-maker-s-idea-to-fix-lighthouses-in-sand-1.369620) |
| He screwed a lighthouse into a sandbank | confirmed | [Mitchell, "On Sub-Marine Foundations", 1848](https://zenodo.org/record/1582367/files/article.pdf): seven iron piles with 3 ft screws forced into a bank of loose sand at Fleetwood; crews did the turning |
| 1830s; sandbanks wrecked ships; no one knew how to build on one | confirmed (paraphrase) | Mitchell 1848 ("very hazardous, if not impracticable, to erect any permanent edifice"); Irish Times |
| A stone tower needs rock; on soft sand it sinks | confirmed | Linda Hall (stone lighthouses could not be built on sand or mud) |
| He proposed a lighthouse on thin iron legs with a screw at the foot of each | confirmed | Mitchell 1848; Maplin Sand plan of 1838 |
| He'd already patented that screw, for anchoring ships' moorings | confirmed | Wikipedia, Science Museum Group (patent 1833, the screw mooring); Mitchell 1848 |
| He drew the plans with specially modified drawing tools | confirmed | Irish Times ("drew up the structural plans, with help from modified drawing tools"); [History Ireland](https://historyireland.com/alexander-mitchell-1780-1868-belfasts-blind-engineer/). What the tools were is not recorded: the toothed tracing wheel and raised lines are our illustration |
| Men walked round a capstan, turning each leg into the sand | confirmed for his method, not recorded for Wyre itself | Linda Hall ("4 to 8 men turned a capstan"); [Wikipedia, Screw-pile lighthouse](https://en.wikipedia.org/wiki/Screw-pile_lighthouse) |
| In 1840 the Wyre light came on off Fleetwood | confirmed | [Wikipedia, Wyre Light](https://en.wikipedia.org/wiki/Wyre_Light) (lit June 1840; the first screw-pile light to be lit) |
| Seven thin legs held its lantern high above the water | confirmed | Wyre Light (seven piles); Mitchell 1848 (supports 48 ft high) |
| Waves rolled between them | confirmed by the structure | seven separate piles under a raised house |
| Each screw a broad iron blade, three feet wide, buried in the sand | confirmed | Mitchell 1848 ("a broad spiral flanch"; 3 ft at Wyre) |
| Pull on a leg and the blade must lift a cone of sand | confirmed | Mitchell 1848 (a mass of earth "of the form of the frustrum of a cone reversed") |
| He checked the work with his own hands | confirmed for his marine work in general | Irish Times ("supervised all the marine work, using his acute sense of touch") |

## Left out on purpose

- When and why he went blind (1802 or 1803; childhood smallpox in some sources, "blind at twenty-two" in another). The script says only "blind".
- Pile depth (11 1/2 ft or 13 ft), the timber upper supports (hence "seven thin legs", not "iron legs", above the water), Maplin Sand (begun 1838, lit 1841), the exact lighting date (June or December 1840 in different sources), the Irish Times' "60 tons" (bearing, not pull-out).

## Wording to watch

- The sailor and both his lines are dramatised; he is a composite (pill: A SAILOR).
- "Put it on soft sand, and it sinks": shown on a hypothetical tower (pill: SINKS), not a real event.
- "Screwed a lighthouse": crews did the turning; Mitchell is shown with his hand on a pile, never at the bars.
- The patent sheet's wording, the model, the tracing tool and the raised-line plan are our design. PATENTED 1833 is from Wikipedia and the Science Museum Group.
- "The soft sand became the anchor" simplifies: the blade also spread the weight downward. The reveal shows only the pull, which answers the storm question.
- Mitchell is never mocked: a stick, a guide's hand, finding things by touch, calm or happy faces.

## Places (cards)

### The site, North Wharf Bank (`places/site.js`): hook, capstan, dusk, the loop
- **Depth plan.** Hook: Mitchell and his guide near (at pile 0, facing +x), the capstan crew 5 m behind them; the camera pushes in from +x. Capstan: the camera starts low on the -x side and pushes along +x, over the capstan, out to the sailor's boat in a tidal channel at x = 18, all on one line. Dusk: the camera pushes in along the line from (36, 42) to the light; the sailor's boat lies on that line in front of the legs, so the push ends on him.
- **Hero prop:** the screw-pile light (`props.js`, `makeScrewLight`), and in 1839 four finished pile stubs, the pile being turned by the capstan, sheer legs, piles on skids.
- **People:** four men walking the bars (`walkRound`, the capstan angle a pure function of time, so it runs on through the loop seam); Mitchell (hand on the pile, nods on "lighthouse" and on "leg"); his guide; the sailor A in the channel (laughs on "laughed", points on "storm", shrugs on "sea"), sailor B by the legs at dusk (points on "pointed" and "up", chuckles and shrugs on "holding").
- **Light:** GOLDEN by day, DUSK for 1840 (the lamp, Fleetwood's windows lit).
- **Loop:** `loopBack(shots[0], CUT.back, CUT.end - 1/30, { lead: 2 })`; `update(gt)` plays the place at `gt - CUT.end` after `CUT.back`.

### The quay (`places/quay.js`): the wreck; the table
- **Depth plan.** Flight 1: from the quay's edge straight out to the wreck 90 m off (one push). Flight 2: from the sea side straight at the table: Mitchell and the model near, the guide and the mooring screw behind the table, the plan at the front edge; pushes in on the model, eases back for the guide, pushes in on the plan.
- **Props:** the model light in a tray of sand, a hand-sized brass screw pile that turns down into it, the patent sheet (PATENT, SCREW MOORINGS), a full-size screw mooring leaning on a crate with its chain, a raised-line plan of the light held by brass weights, a toothed brass tracing tool that his right hand lifts from the paper and rolls along the drawn leg while his left fingers feel the line ahead of it.

### The bank (`places/bank.js`)
- **Depth plan.** One push from over the breakers (turned to the north edge) down to the prober, then past him to the stone tower 20 m behind him on the same line.

### The reveal (`places/reveal.js`)
- The see-through model as before; retimed to the new words, and on "never saw any of it" the lamp and the lit cones fade while seven glowing rings stay on the buried blades.

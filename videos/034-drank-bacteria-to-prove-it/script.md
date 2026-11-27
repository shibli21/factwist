# The Doctor Who Drank the Evidence

Factwist video 034. Format: the mocked maker (a young doctor whose idea is doubted, who tests it on himself). Hook formula: the baffling act ("A doctor swallowed living bacteria to show his own stomach could get infected."). 205 words (`voiceover.txt`, locked, approved). Narration: the locked Fenrir style (preset `fenrir`), one request, **not made yet**. Title is 34 characters.

**All times in this file and in `timing.json` are estimates** (phase 1 of the builder brief): 205 words at 218 words a minute from 0.0 s (`words.estimated.json`), so 56.42 s of speech and `frames` = 1708 (56.93 s). Phase 2 puts the real word times from `sentence_times.json` into `W` and `CUT` (the key names are tied to words), keeps the `frames` that `narrate.py` sets, adjusts the few time literals in the places (none are hard-coded; every time is `W.x`, `CUT.x` or an offset from one), and re-checks every beat.

Status: phase 1 (picture built on estimated times, no sound yet, no thumbnail).

## Beats (estimated times)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.52 | A doctor swallowed living bacteria to show his own stomach could get infected. | 1 lab: he drinks the brew, pats his stomach |
| Setup | 3.58 to 8.75 | You see, in Perth in the early 1980s, doctors commonly blamed stomach ulcers on things like stress and acid. | 2 outside Royal Perth Hospital: a doctor and a businessman with an ulcer |
| The clue | 8.81 to 16.73 | At the hospital, Robin Warren kept seeing little spirals in samples from inflamed stomachs. He and Barry Marshall thought the spirals might have something to do with the damage. | 3 pathology lab: microscope, the spirals on the monitor, Marshall joins |
| Mockery (doubt) | 16.79 to 26.64 | A sceptical doctor could have said, the stomach is full of acid. What could possibly live in there? Even if Warren was right about the bacteria, maybe they only showed up after the damage was done. | 4 meeting room: the glass stomach of acid, the laugh, the flip chart |
| Escalation | 26.70 to 31.87 | So in 1984 Marshall made himself the test. His stomach had been checked first. Then he swallowed the bacteria. | 5 lab, 1984: the normal report, the drink |
| Disaster | 31.93 to 33.24 | Days later he felt sick. | 6 lab, days later (flash): holding his stomach |
| Payoff | 33.30 to 42.33 | The sceptic's objection was about to meet a second look inside the same stomach. This time the lining was inflamed, and the bacteria were there. The experiment showed the infection could come first. | 7 endoscopy room: BEFORE and AFTER monitors |
| Mechanism reveal | 42.39 to 51.41 | Here is the trick. The stomach has a layer of mucus. The spiral bacteria can live close to the lining, where they're protected from the harshest acid. The infection can inflame that lining. | 8 reveal: x-ray stomach, the cut-away wall block |
| Last line | 51.47 to 56.42 | Marshall and Warren went on to share the 2005 Nobel Prize. The spirals were worth a second look. | 9 the prize: the two with medals, the spirals on the screen |

## Rulebook check

- Hook: 13 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," opens the setup at about 3.6 s; the stakes (a disease blamed on stress) by 9 s.
- Mockery: the documented doubts (acid; bacteria only after the damage) in one dramatised composite sceptic, 17 to 27 s.
- Escalation and disaster: the self-test (27 to 32 s) and the sickness (32 to 33 s); payoff at the second look (33 to 42 s).
- Mechanism reveal in the last quarter (from 42.4 s of 56.9): an in-world cut-away of the stomach wall with moving bacteria, falling acid and the lining reddening.
- Last line: 7 words, ends about 0.5 s before the video does. No outro, no call to action.
- 205 words (target 210 to 230: a little short); about 56.9 s (target 55 to 70) at the estimated pace. A real Fenrir take (often about 230 wpm) may land near 54 s.
- 9 place visits (target 6 to 10), 8 joins (target 8 to 12): cut, whip, whip, whip, flash, flash, whip, flash, whip.
- Title: "The Doctor Who Drank the Evidence", 34 characters.

## Fact map

Checked 2026-11-27 (see `facts.md`; pages fetched and read).

| Claim in the script | Status | Sources |
|---|---|---|
| A doctor swallowed living bacteria to show his own stomach could get infected | confirmed | [Marshall, Nobel lecture (PDF)](https://www.nobelprize.org/uploads/2018/06/marshall-lecture.pdf); [Marshall & Adams, Can J Gastroenterol 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2661189/) |
| Perth, early 1980s: ulcers blamed on stress and acid | confirmed | Nobel lecture; [Nobel press release, 2005](https://www.nobelprize.org/prizes/medicine/2005/press-release/) |
| At the hospital (Royal Perth Hospital), Robin Warren kept seeing spirals in samples from inflamed stomachs | confirmed | [Marshall, Nobel biography](https://www.nobelprize.org/prizes/medicine/2005/marshall/biographical/); 1983 Lancet letter ([Wikipedia, Barry Marshall](https://en.wikipedia.org/wiki/Barry_Marshall)) |
| He and Marshall thought the spirals might be linked to the damage | confirmed | Nobel biography; press release |
| Sceptic: the stomach is full of acid; what could live there? | dramatised; the doubt is documented | Nobel biography; Wikipedia (Academy of Achievement interview) |
| Sceptic: maybe they only showed up after the damage | dramatised; the objection is documented | Nobel lecture ("merely infected people who already had ulcers"); Marshall & Adams |
| So in 1984 Marshall made himself the test | confirmed | Nobel biography; Marshall & Adams |
| His stomach had been checked first | confirmed | Marshall & Adams (endoscopy, early July 1984); [MJA 1985 abstract](https://pubmed.ncbi.nlm.nih.gov/3982345/) ("histologically normal gastric mucosa") |
| Then he swallowed the bacteria; days later he felt sick | confirmed | Nobel lecture (sick from about day 5 to 8); Marshall & Adams |
| A second look inside the same stomach: lining inflamed, bacteria there | confirmed | Nobel lecture; MJA 1985 (gastritis) |
| The experiment showed the infection could come first | confirmed (for gastritis) | MJA 1985; Nobel lecture; Marshall & Adams |
| Mucus layer; the spirals live close to the lining, protected from the harshest acid | confirmed | Nobel lecture ("hiding under the mucus layer where the pH is neutral") |
| The infection can inflame the lining | confirmed | press release ("inflammation in the stomach (gastritis)") |
| Marshall and Warren shared the 2005 Nobel Prize | confirmed | press release |

## Left out on purpose

- **The day of the second endoscopy** (day 10 in the lecture and the paper, day 8 on Wikipedia). The screens say only BEFORE and AFTER; no day count anywhere.
- **Where the self-test was done** (Fremantle Hospital). The lab in flights 1, 5 and 6 has no name or sign; only the pathology lab and the hospital front carry "Royal Perth Hospital".
- **The third endoscopy, the cimetidine, the piglets, the ethics committee, the "bottom 10%" rejection.** Outside the story.
- **Ulcers in Marshall's stomach.** The self-test caused gastritis. The AFTER screen and the reveal show a red, swollen lining with no crater, and the pills say GASTRITIS and INFLAMED.
- **The bacterium's name** (then Campylobacter pyloridis, now Helicobacter pylori). The picture says SPIRALS and SPIRAL BACTERIA.

## Wording to watch

- The sceptic is a composite (pill: A SCEPTIC); both objections are on record, his exact lines are not.
- "to show his own stomach could get infected" simplifies his aim (to show the bacteria could infect a healthy stomach and cause disease).
- "This time the lining was inflamed" must never be shown as an ulcer: no crater in the picture, the pill says GASTRITIS.
- "The experiment showed the infection could come first" holds for gastritis in one person; the ulcer link came later from treatment trials. The pill says INFECTION FIRST, nothing about ulcers.
- "NORMAL STOMACH" on the first check follows the MJA abstract ("histologically normal gastric mucosa").
- The reveal's colours are a model: the mucus, acid and bacteria are shown many times life size; the falling drops of acid stand for its contact with the mucus.
- The Perth doctor and patient are illustrative (no named people); the calendar in the lab says JULY 1984 (the first check was early July 1984; the drink about three weeks later, so late July). The prize hall and the medals are our own design, not the real ceremony.

## Places (cards)

### Place: Marshall's lab (flights 1, 5, 6) — `places/lab.js`
- **Purpose:** the hook (he drinks), the self-test in 1984, the sickness days later.
- **Hero prop:** the culture bench: an incubator (glass door, shelves of dishes, a dial, a 37 °C display, a lamp), stacks of Petri dishes with colonies, an open dish, a tray with loop and spreader, BROTH and SALINE bottles, a test-tube rack, a Bunsen burner, a notebook; the beaker of brown broth (spout, marks, a draining level).
- **People:** Marshall (lab coat, dark hair) behind the bench. Flight 1: drinks on "swallowed" (the beaker tips toward his face, the level drops), lowers it, puts a hand on his stomach on "own stomach", a knowing look at us. Flight 5: taps his chest on "himself"; the colleague (teal scrubs and cap) walks in from the left on "1984" with the BIOPSY NORMAL clipboard, holds it up on "his stomach", nods on "checked"; Marshall smiles at it, picks up the beaker on "first" and drinks on "swallowed". Flight 6: in front of the bench, hunched, both hands on his stomach, a sad face; he mutters on "sick".
- **Flight:** 1: a slow push in on him across the bench. 5: from wide on the room and the calendar, in to the two of them and the report, close on the drink. 6: a slow drift round him in front of the bench.
- **Dressing:** shelves of bottles and binders, a micrograph print, a stomach poster, a JULY 1984 calendar, a clock, two windows on low city blocks, a fridge (CULTURES / KEEP SHUT), a sink unit, a fume hood with bottles, a side bench with a centrifuge and a second incubator, a filing cabinet, a coat stand, three stools, a plant, a bin, a near bench in the soft foreground.
- **Light:** `LAB`, a bright cool room light from the camera side.
- **Labels:** LIVING BACTERIA ("living"), 1984 ("1984"), NORMAL STOMACH with a tick ("checked"), DAYS LATER (at the flash).

### Place: Perth (flight 2) — `places/perth.js`
- **Purpose:** where and when, and the old belief.
- **Hero prop:** the hospital front: a long block with window bands, plant rooms on the roof, a glass entrance with doors, a blue canopy on four columns with the ROYAL PERTH HOSPITAL fascia, steps, planters of red flowers, a flagpole.
- **People:** a doctor (lab coat, moustache) with an ANTACID bottle; a businessman (brown suit, briefcase) holds his stomach on "blamed stomach ulcers"; the doctor points at the man's head on "stress" and talks, and holds the antacid out on "acid".
- **Flight:** a crane down from the sign to the two of them on the forecourt.
- **Dressing:** palms, trees, a low city in the distance, a lawn with tufts, paving, footpath, kerb, the road with parked cars and one driving past, street lamps, a bench, a bin, a bus stop.
- **Light:** `MOOD.DAY`, sun turned to the camera side.
- **Labels:** PERTH, EARLY 1980s ("Perth"), STRESS ("stress"), ACID ("acid").

### Place: the pathology lab (flight 3) — `places/pathology.js`
- **Purpose:** Warren's clue and the partnership.
- **Hero prop:** the microscope (base, lamp, arm, stage with clips and a slide, focus knobs, turret, three objectives, head, eyepieces, cable) with a camera unit feeding a beige 1980s monitor (bezel, knobs, power light, vents, badge) on its control box, showing a round stained field with dark spirals along the lining's surface.
- **People:** Warren (lab coat, grey hair, glasses) perched on a stool with his eyes at the eyepieces; on "spirals" he sits back, looks out, points at the monitor; taps the slide tray on "samples" and "inflamed". Marshall walks in from the right on "inflamed stomachs", looks at the monitor, points at it on "spirals", turns to Warren and speaks on "something to do"; Warren turns to him and nods.
- **Flight:** from high on the PATHOLOGY / ROYAL PERTH HOSPITAL sign, down to Warren in three-quarter view past the microscope, across to the monitor and out to the two of them.
- **Dressing:** a tray of slides with pink smears, a rack of staining jars, a microtome, a lamp, papers, a telephone, a cup, a wash bottle, a shelf of formalin jars, micrograph prints, a clock, a chart, filing cabinets, a side bench with tubes and bottles, a bookcase, a coat stand, a stool, a plant, a bin, a trolley of slide boxes in the foreground, a window.
- **Light:** `PATH`, a warm-white room light.
- **Labels:** ROBIN WARREN ("Robin"), SPIRALS ("spirals"), INFLAMED STOMACHS ("inflamed"), BARRY MARSHALL ("Barry"), LINKED? ("something").

### Place: the meeting room (flight 4) — `places/seminar.js`
- **Purpose:** the doubt, dramatised.
- **Hero prop:** a glass model of a stomach full of glowing acid on a walnut base: glass skin, the acid inside, the bulge of the fundus, brass collars, red stoppers, brass rods, rising bubbles, a STOMACH ACID plate.
- **People:** the sceptic (grey suit, tuft, glasses, moustache) behind the table: smug on "sceptical", talks from "said", taps the glass on "full of acid", laughs on "What could", shrugs on "live", points at Warren on "Even if", walks to the flip chart and taps DAMAGE on "after" and BACTERIA on "damage", then a smug look at us. Marshall (stern at the laugh) and Warren (lifts his print of the spirals on "Warren was right") stand at the side.
- **Flight:** on the sceptic and his model, out wide to include Marshall and Warren, across to the flip chart.
- **Dressing:** the table with papers, a water jug and glasses, five chairs, the flip chart on its easel, a pull-down screen, a slide projector on a trolley, a noticeboard with pinned notes, a micrograph print, a clock, a bookcase, a plant, a coat stand, a radiator, a bin, a window.
- **Light:** `ROOMM`, warm.
- **Labels:** A SCEPTIC ("sceptical"), FULL OF ACID ("full"), DAMAGE FIRST? ("damage").

### Place: the endoscopy room (flight 7) — `places/endo.js`
- **Purpose:** the second look and the result.
- **Hero prop:** the scope trolley: four castors, three shelves, a LIGHT source and a VIDEO unit with knobs, lamps and tags, two monitors with BEFORE (green) and AFTER (red) plates, a hook with the coiled scope. BEFORE shows a pale pink lining; AFTER is blank (READY), then a red, blotchy, swollen lining on "look", then the biopsy field with the spirals on "bacteria".
- **People:** Marshall (a blue gown) sits on the couch holding his stomach, sad; the endoscopist (scrubs, cap, glasses) holds the scope's control head, talks on "objection", points at AFTER on "second look". Marshall looks: worried, shocked on "inflamed", smug on "bacteria", points at the screen on "showed" and speaks, then a happy look at us; the endoscopist nods.
- **Flight:** from the two of them, across and in to the monitors, back out to the whole scene.
- **Dressing:** the couch (pad, raised head, paper sheet and roll, step), a sink with towels, a supplies cabinet, a drip stand, an oxygen cylinder, a lightbox with films, a curtain on a rail, a sharps bin, a clock, an instrument trolley, a stool, a plant, a bin, a glove box, a window.
- **Light:** `CLINIC`, cool white.
- **Labels:** SECOND LOOK ("second"), GASTRITIS ("inflamed"), BACTERIA THERE with a tick ("bacteria"), INFECTION FIRST with a tick ("infection").

### Place: the reveal (flight 8) — `places/reveal.js`
- **Purpose:** the mechanism.
- **Hero prop:** an x-ray stomach (pink skin, glowing acid inside) turning gently on a brass-ringed plinth; a beam from a marked spot on its wall to a giant cut-away block of the stomach wall in a brass-cornered tank: muscle, the folded lining with its glands on the cut face, a clear blue mucus layer, a glowing acid layer. Eleven spiral bacteria corkscrew in the mucus close to the lining; acid drops fall and flatten on the mucus with a splash; from "inflame" the lining turns red, glows and swells, with raised red patches (no crater).
- **Flight:** wide on the x-ray stomach, across to the block, low along the cut face among the bacteria, up to the drops, back to see the whole reddening lining.
- **Dressing:** a dark glossy floor with a grid, a row of glowing posts, the back wall, a lit panel behind the tank.
- **Light:** `STAGE`, a dark showroom with a cool key.
- **Labels:** STOMACH ACID (start), MUCUS ("mucus"), SPIRAL BACTERIA ("bacteria"), LINING ("lining"), SHIELDED FROM ACID with a tick ("protected"), INFLAMED ("inflame").

### Place: the prize (flight 9) — `places/nobel.js`
- **Purpose:** the outcome and the last line.
- **Hero prop:** the big screen with the spirals in a brass frame under a 2005 banner; two open blue medal cases with gold medals of our own design.
- **People:** Marshall and Warren in dinner suits hold up their medals, smile at us; Marshall laughs on "share", Warren nods on "Warren".
- **Flight:** from a two-shot of them up to the screen with the spirals, the two still in the bottom of the frame.
- **Dressing:** a blue carpeted stage edged with flowers, pillars, a lectern, a table with diploma folders, urns of flowers, chairs, a row of lights.
- **Light:** `HALL`, warm on a blue room.
- **Labels:** MARSHALL & WARREN ("Marshall"), 2005 NOBEL PRIZE ("2005").

## Kit additions

- `engine/src/kit/actor/actions.js`: `clutchBelly(dur, { face })` (both hands on the stomach, hunched) and `drink(prop, { hand, dur, grip, tilt })` (to the mouth, the prop tipped toward the face in the actor's own frame, head back). Additive; `bun test` passes.

## Checks (phase 1, 2026-11-27)

- Still frames at half size: one a second over the whole video, plus stills at and between the beats of every flight, re-rendered after each round of fixes (framing, faces hidden by props, pills off the frame edge, the people looking away in the last shot).
- One 3 s motion test (frames 870 to 959, flight 5: the nod, the pick-up and the drink), six frames looked at.
- Nobody has watched it in motion at full length; there is no sound yet.
- Weak spots: in the hook the beaker is hard to see before and after the drink (it sits low behind the bench); Warren's face is hidden by the microscope head for about a second; the sceptic shows the back of his head for about a second while he walks to the chart; the reveal's camera passes empty floor for about a second between the stomach and the block, and the beam from the stomach reads as a pale patch; the acid layer is a flat lime colour; the Perth doctor and patient are seen mostly in profile as they face each other; people in the prize shot are small at the end.

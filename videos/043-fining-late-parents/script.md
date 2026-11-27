# Why Fining Late Parents Made Them Later

Factwist video 043. Format: the hidden system (an incentive that backfired). Hook formula: the paradox ("Six day-care centres started fining late parents, and more parents came late."). 206 words (`voiceover.txt`, locked, approved). Narration: the locked Fenrir style (preset `fenrir`), one request, **not made yet**. Title is 39 characters.

**All times in this file and in `timing.json` are estimates** (phase 1 of the builder brief): 206 words at 218 words a minute from 0.0 s (`words.estimated.json`), so about 57.25 s of speech and `frames` = 1732 (57.73 s). Phase 2 puts the real word times from `sentence_times.json` into `W` and `CUT` (the key names are tied to words), keeps the `frames` that `narrate.py` sets, and re-checks every beat. The places use no hard-coded times: every time is `W.x`, `CUT.x` or a small offset from one. Two time-dependent things to recheck in phase 2: the room's fast clock in flight 5 (minutes run from `CUT.s5`) and the reveal's balance, whose swing is worked out on a grid from `CUT.s10` to `CUT.end`.

Status: phase 1 (picture built on estimated times, no sound yet, no thumbnail).

## Beats (estimated times)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 3.27 | Six day-care centres started fining late parents, and more parents came late. | 1 playroom: the notice, a late parent hurries in, the clock at 4:21 |
| Setup | 3.27 to 7.68 | You see, in 1998, day-care centres in Haifa, Israel, had a problem. They closed at four. | 2 street: Haifa on its hill, down to the day-care door, OPEN 7:30 - 16:00 |
| Stakes | 7.68 to 10.98 | If a parent arrived late, someone had to stay with the child. | 3 playroom, 4:12, no notice: the teacher waits with a child |
| The test | 10.98 to 18.14 | Economists Uri Gneezy and Aldo Rustichini wanted to see what happened if that came with a fine. In six centres the researchers put up a notice. | 4 office: the two at a model of ten centres; six raise a FINE flag |
| Mockery (doubter) | 18.14 to 27.77 | Come after ten past four, pay ten shekels. A manager could have looked at that and said, nobody likes a fine. That ought to get people through the door earlier. Instead, more parents came late. | 5 playroom: the notice's terms, the manager's smug line, then two parents come in late |
| Escalation | 27.77 to 31.35 | In four comparable centres with no fine, pickups didn't shift the same way. | 6 office: the tally board fills; red climbs, blue stays flat |
| False relief | 31.35 to 37.40 | Three months later, the fines came down. You could almost hear the manager say, surely things will go back to normal now. | 7 playroom (flash): the manager takes the notice down, on schedule, and hopes |
| Twist | 37.40 to 42.36 | The researchers kept counting for another four weeks. The sign was gone, but the results still looked different. | 8 office: four more weeks of bars; the red stays high |
| Payoff | 42.36 to 46.48 | For the rest of the study, late pickups stayed high. The teacher was still waiting. | 9 street: parents still hurry in late; through the window the teacher waits with a child |
| Mechanism reveal | 46.48 to 55.60 | Here is what may have happened. Staying late used to feel like doing someone a favour. Put a price on the extra time, and a parent might feel they're paying for a service. | 10 reveal (flash): a balance; a heart (the favour) outweighs the late minutes; swapped for a 10-shekel tag, the late side drops |
| Last line | 55.60 to 57.25 | The fine looked like a price. | 10 reveal: pull back, FINE = PRICE? |

## Rulebook check

- Hook: a paradox in the first sentence, first word at 0.0 s, no intro. "You see," opens the setup at about 3.3 s; the stakes (a teacher kept waiting) by 11 s.
- Mockery: the manager's dramatised line, 20.4 to 26.4 s; the disaster ("Instead, more parents came late") at 26.4 s, earlier than the usual 45 s because the story has two turns: the fine backfires, then its removal does not undo it (37 to 46 s).
- Mechanism reveal in the last fifth (from 46.5 s of 57.7): an in-world balance scale with moving parts, labelled as one possible reason.
- Last line: 6 words, ends about 0.5 s before the video does. No outro, no call to action.
- 206 words (target 210 to 230: a little short); about 57.7 s (target 55 to 70) at the estimated pace. A real Fenrir take (often about 230 wpm) may land near 54 s.
- 10 place visits (target 6 to 10), 9 joins (target 8 to 12): whip, whip, whip, whip, whip, flash, whip, whip, flash. Same place twice never back to back.
- Title: "Why Fining Late Parents Made Them Later", 39 characters ("Why [Perfect Thing] Doesn't Work" family).

## Fact map

Checked 2026-11-27 (see `facts.md`: the original paper read in full).

| Claim in the script | Status | Sources |
|---|---|---|
| 1998, day-care centres in Haifa, Israel | confirmed | [Gneezy & Rustichini, "A Fine Is a Price", J. Legal Studies 29 (2000) 1-17, PDF](https://rady.ucsd.edu/_files/faculty-research/uri-gneezy/fine.pdf), sec. II.A ("10 private day-care centers in the city of Haifa from January to June 1998"); [RePEc / IDEAS record](https://ideas.repec.org/a/ucp/jlstud/v29y2000i1p1-17.html) |
| They closed at four | confirmed | Paper II.A: open "between 0730 and 1600" |
| If a parent arrived late, someone had to stay with the child | confirmed | Paper II.A: "one of the teachers had to wait with the children concerned. Teachers would rotate in this task" |
| Economists Uri Gneezy and Aldo Rustichini | confirmed | Paper title page; [Wikipedia, Uri Gneezy](https://en.wikipedia.org/wiki/Uri_Gneezy) |
| Six centres got a notice; four had no fine | confirmed | Paper II.B: a fine "in six of the 10 day-care centers, which had been selected randomly", announced "with a note posted on the bulletin board" |
| Come after ten past four, pay ten shekels | confirmed | Paper II.B ("NIS 10 for a delay of 10 minutes or more"); Appendix A notice (after 16:10) |
| Instead, more parents came late | confirmed | Paper III: late arrivals "increased steadily in the first 3-4 weeks", settling "almost twice as large as the initial one" |
| Four comparable centres with no fine didn't shift the same way | confirmed | Paper II.A and III ("In the control group no noticeable change took place"); App. B |
| Three months later, the fines came down | confirmed | Paper II.B: removed "at the beginning of the seventeenth week ... with no explanation", as planned (weeks 5 to 16, plus a holiday week) |
| The researchers kept counting for another four weeks | confirmed | Paper Table 2 (weeks 17 to 20); IV.D |
| The sign was gone; late pickups stayed high for the rest of the study | confirmed | Abstract ("After the fine was removed no reduction occurred"); Fact 2 |
| A favour became a paid service ("may have happened") | confirmed as the authors' interpretation | Paper IV.D: a "generous, nonmarket activity" that now "has a price"; "A fine is a price". Other explanations in IV.A to C |

## Left out on purpose

- **"Almost doubled".** No multiplier on screen. The tally board's bars follow the shape of the paper's Figure 1 (a rise over weeks 5 to 8, then a plateau) with no numbers on their axis.
- **The other explanations** (information about the worst outcome, multiple equilibria). The reveal says ONE POSSIBLE REASON and ends on FINE = PRICE? with a question mark.
- **Per-child fine, monthly billing, the NIS 1,400 fee, the book coupons, the two centres dropped for incomplete records.**
- **The holiday break** after week 14: it is why the script says "three months later" and the picture says 3 MONTHS LATER, never a week number for the removal.
- **Month names.** The office calendar says only 1998 / JAN-JUN (the study's span); the playroom calendar says 1998 / HAIFA.

## Wording to watch

- "the researchers put up a notice": the notice in the picture is signed THE MANAGER (Appendix A), and nobody is shown pinning it up. The researchers are shown deciding it on their model (six houses raise a FINE flag); the board in the playroom already carries it when we next see it.
- The manager's lines are dramatised; the real managers knew of the study. She is never shown reacting to the results by removing the fine: in flight 7 she takes it down calmly under 3 MONTHS LATER and FINE ENDS, AS PLANNED.
- "more parents came late" counts late arrivals per week, not distinct parents: the pills say MORE LATE PICKUPS and MORE PARENTS LATE with no number, and the board's title is LATE PICKUPS EACH WEEK.
- "The teacher was still waiting": teachers waited in rotation and got none of the fine money; she is shown waiting, calm, with a happy child. The children are always safe and playing.
- "Here is what may have happened": the reveal's first pill is ONE POSSIBLE REASON; the service pill is PAYING FOR A SERVICE? and the last FINE = PRICE?, both with question marks. The balance is a model, not a measurement.
- The notice says 10 NIS (the paper's notation); the pills say 10 SHEKELS (the script's word). The ₪ sign is never used (the fonts may not carry it).
- The day-care, the economists' office and the street are our own invention (no real centre, campus or address is shown). The people are stick figures, not likenesses.

## Places (cards)

### Place: the playroom (flights 1, 3, 5, 7) — `places/room.js`
- **Purpose:** the hook, the problem (a teacher waits), the notice and the doubter's line, the late arrivals, the planned removal.
- **Hero prop:** the red schoolhouse clock (`schoolClock` in `props.js`): an octagon lacquered case, a brass bezel ring, a glass dome, a numbered face with minute ticks, hour, minute and second hands, a brass centre cap, a crown with a finial, a long case with brass rails, a window and a swinging brass pendulum, eight brass screws and a key hole. Each flight shows its own time: 4:21, 4:12, a fast run from 4:03 to 4:22, then 4:02. Beside it the cork board (framed cork, a menu, a photo, drawings, coloured pins) where the notice (red NOTICE band, A FINE FOR LATE PICKUP, 10 NIS, AFTER 16:10, THE MANAGER, a signature) hangs.
- **People:** the teacher (green dress, mustard cardigan, bun); kid A (red top, tuft); kid B (yellow dress) kneels at the toy train in every flight; the manager (navy suit, red tie, grey bun, glasses); parent A (grey suit) and parent B (orange top). Flight 1: parent A hurries in through the door from the hall, waves; the teacher glances at the clock then at him. Flight 3: the teacher sits on a kid's chair at the little table, looks up at the clock on "late", then back to kid A, happy, on "stay"; kid A builds and nods. Flight 5: the manager reads the notice, taps it on "looked", smug on "said", hands on hips and talks on "nobody likes a fine", points at the door on "door"; on "Instead" parent B then parent A hurry in from the hall; she gasps. Flight 7: she steps to the board, takes the notice down on "fines" (it goes into her hand), turns to us happy and talks on "surely", nods on "normal".
- **Flight:** 1: close on the notice, back and round to the door and the clock. 3: down from the clock to the teacher and child at the table. 5: close on the notice's terms, back to the manager, left to the door. 7: from the clock and calendar over to the manager at the board.
- **Dressing:** the door and a lit hall with coats; a window on Haifa; cubbies with name tags, bags and coats on brass hooks; a toy box; an easel with a child's painting; a picture-book case; framed children's drawings; two alphabet friezes; two strings of bunting; a 1998 calendar; a rug; the yellow table with blocks, crayons and paper; three kid's chairs; the toy train; two balls; a rocking horse; two bean bags; two plants; a waste bin.
- **Light:** `ROOM`, a warm room light from the camera side.
- **Labels:** FINE: 10 SHEKELS ("fining"), MORE LATE PICKUPS ("more"), A PARENT IS LATE ("parent"), A TEACHER STAYS ("stay"), AFTER 4:10 ("ten past"), 10 SHEKELS ("shekels"), MORE PARENTS LATE ("more", flight 5), 3 MONTHS LATER (start of flight 7), FINE ENDS, AS PLANNED ("down").

### Place: the street in Haifa (flights 2, 9) — `places/street.js`
- **Purpose:** where and when, the opening hours; then the payoff: lateness stayed, the teacher still waits.
- **Hero prop:** the day-care (`dayCare` in `props.js`): pale rusticated stone, a flat roof with a railing, a water heater and tank, a blue panelled door with a window, brass knob and the OPEN 7:30 - 16:00 sign, a red canopy on rods, a step, a painted DAY-CARE sign with a sun, a small blue clock over the door, two windows with white frames and green louvred shutters, a flower box, children's drawings in the big window.
- **People:** flight 2: a mother (purple dress) and her child walk off along the pavement before four. Flight 9: parent A hurries in from the left, parent B from the right, they meet at the door and look at each other on "high"; inside the big window the teacher sits at a little table and looks at kid A at the window, then at us on "teacher", nods on "waiting"; kid A looks at her, then out at us.
- **Flight:** 2: from high over the drop to the bay, looking up the hill of blocks of flats, down and round to the door. 9: along the pavement ahead of parent A, past the door, in to the big window.
- **Dressing:** blocks of flats in pastel stone climbing the hill, trees and cypresses, the Carmel ridge, rooftops of the next street down, the bay; the road with lane marks, kerbs, pavements; a fenced yard with a slide and a sandpit; palms; bushes; a low wall; a bench; two bins; a bus stop; lamp posts; three parked cars; the railing across the road. Inside: cubbies, a clock, bunting, drawings, a table with blocks, two lamps.
- **Light:** `MOOD.GOLDEN`, sun turned to the camera side (lower for flight 9).
- **Labels:** 1998 ("1998"), HAIFA, ISRAEL ("Haifa"), CLOSES AT 4:00 ("closed"), STILL LATE ("late", flight 9), STILL WAITING ("waiting").

### Place: the economists' office (flights 4, 6, 8) — `places/office.js`
- **Purpose:** who ran the test, the fined and unfined centres, the result before and after the fine was removed.
- **Hero props:** the model (`townModel`): a wooden board with a green hillside, the bay, two roads, ten little day-care houses (walls, roofs, doors, windows), six with red roofs that raise a red FINE flag on a pole, four with blue roofs, cypress trees. The tally board (`tallyBoard`): a framed board titled LATE PICKUPS EACH WEEK with two charts (6 CENTRES WITH THE FINE in red, 4 CENTRES, NO FINE in blue), axes, week numbers 1 to 20, a shaded FINE ON zone and a grey FINE GONE zone, glossy bars that grow from their base, brass pins, a ledge with markers.
- **People:** Uri Gneezy (blue shirt, glasses, short dark hair) and Aldo Rustichini (brown suit, green tie, moustache) behind the model table: each looks at us on his name; Rustichini looks at the model on "see"; Gneezy points at it, then reaches over as six flags rise on "six"; Rustichini nods on "notice". Flight 6: at the board, Rustichini points at the flat blue row on "comparable" and looks at us, smug, on "shift". Flight 8: he points at the four new weeks as they grow and turns to us, surprised, on "still"; Gneezy nods on "gone".
- **Flight:** 4: from the two over the model, down as the flags rise. 6: wide on the board as weeks 1 to 16 fill, in to the blue row and Rustichini. 8: close on the new weeks 17 to 20, down to the blue row, back for the verdict.
- **Dressing:** a desk with a beige 1990s computer, a telephone and papers; a swivel chair; a window on Haifa; a bookcase; two filing cabinets with a globe; a wall clock; a 1998 JAN-JUN calendar; a framed graph; a coat stand; a plant; a waste bin; a rug; a side chair; a cup and papers on the model table.
- **Light:** `OFFICE`, a bright cool room light.
- **Labels:** URI GNEEZY ("Uri"), ALDO RUSTICHINI ("Aldo"), WHAT IF IT COST A FINE? ("see"), 6 CENTRES: A FINE ("six"), NO SUCH RISE with a tick ("shift"), +4 WEEKS ("another"), FINE GONE ("gone"), STILL HIGHER ("still").

### Place: the reveal (flight 10) — `places/reveal.js`
- **Purpose:** the mechanism, as the authors' reading and no more.
- **Hero prop:** a giant balance scale (`balanceScale`): a navy plinth with a brass ring and four brass feet, a brass column with collars, a red beam with brass end balls, a brass pivot and rivets, a pointer over a ticked dial, brass pans on steel rods. Left pan: a red twin-bell alarm clock (its hands spinning, rattling now and then): staying late. A glossy pink heart with a brass ring (the favour) comes down on a cable onto the right pan on "feel" and the beam swings over (damped, worked out once at build time); on "put" the heart is lifted away and a gold price tag, 10 SHEKELS, comes down instead: too light, the late side drops. Behind, a giant schoolhouse clock, its hands running.
- **People:** a parent (grey suit) by the left pan: thinks, looks worried at the heart (a flinch on "feel"), then calm at the tag, shrugs and smirks on "paying". The teacher sits on a bench with kid A by the right pan: happy at the heart, deadpan at the parent after the swap.
- **Flight:** wide on clock and scale, left to the parent and the alarm clock, right to the heart and the teacher, back to see the beam swing, left to the parent's shrug, out wide for the last line.
- **Dressing:** a glossy grid floor, a round dais with a brass rim, a lilac cyclorama with glowing light posts, the bench with a cushion.
- **Light:** `STAGE`, a lilac showroom with a warm key.
- **Labels:** ONE POSSIBLE REASON ("here"), STAYING LATE ("staying"), A FAVOUR ("favour"), A PRICE ("price"), PAYING FOR A SERVICE? ("paying"), FINE = PRICE? ("fine", last line).

## Kit additions

None. Every prop is in this video's own `props.js` (the schoolhouse clock, notice, cork board, children's furniture and toys, the day-care, the town model, the tally board, the balance scale, alarm clock, heart and price tag).

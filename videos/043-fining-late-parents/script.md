# Why Fining Late Parents Made Them Later

Factwist video 043. Format: the hidden system (an incentive that backfired). Hook formula: the paradox. 223 words (`voiceover.txt`, locked; approved by the user on 2026-12-03 after a review with the skill `writing-shorts-scripts`). Narration: ElevenLabs Bright (preset `el_bright`), one request, 60.51 s at 222 wpm. The video **loops**: 60.6 s, 1,818 frames, `"loop": true`. Title is 39 characters.

Status: built, rendered and checked (see `youtube.md` and `qa/report.md`).

**Promise:** why a fine for late pickup made parents later, and kept them late after it was dropped.
**Payoff (the researchers' best guess, hedged):** the fine turned a teacher's favour into a service with a price, so parents bought it. When the fine went, the favour didn't come back; the service just became free.

## Beats (real times)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 4.18 | Six day-care centres started fining late parents. So more parents came late. | 1 playroom: close on the notice, straight back to the wide as the door bangs open at 4:21 and a parent hurries in |
| Setup | 4.18 to 8.62 | You see, in 1998, ten day-care centres in Haifa, Israel, closed at four. | 2 street: one push from across the road, the hill of flats behind, in to the door, OPEN 7:30 - 16:00 |
| Stakes | 8.62 to 11.36 | When a parent ran late, a teacher had to wait with the child. | 3 playroom, 4:12, no notice: the teacher waits at the little table with a child |
| The test | 11.36 to 17.08 | Economists Uri Gneezy and Aldo Rustichini wanted to test a fix. In six centres, a notice went up. | 4 office: the two at a model of ten centres; six raise a FINE flag |
| Mockery (doubter) | 17.08 to 26.45 | Come after ten past four, pay ten shekels. The manager tapped the notice. "Nobody likes paying a fine. They'll be here on time." But the clock passed ten past four, and the door kept banging open. | 5 playroom: the notice's terms, her tap and her line, back to the wide: the minutes run past 4:10, the door bangs open twice |
| Escalation | 26.45 to 31.99 | Late pickups climbed for three or four weeks, then stayed up. In the centres with no fine, nothing much changed. | 6 office: the board, both rows; red climbs and stays up, blue stays flat |
| False relief, re-hook | 31.99 to 38.39 | Three months later, the fine was dropped, as planned. The manager smiled at the empty board. "Now things go back to normal." They didn't. | 7 playroom (flash): she takes the notice down, smiles, says her line; on "didn't" the door bangs open |
| Twist | 38.39 to 43.09 | The researchers counted four more weeks. Late pickups stayed higher than in the centres with no fine. | 8 office: close on weeks 17 to 20, back to both rows |
| Mechanism reveal | 43.09 to 57.95 | Here's the researchers' best guess. Before the fine, a teacher staying late was a favour. Parents felt they shouldn't take advantage of her patience. The fine turned that favour into a service with a price. You can buy a service as often as you like. When the fine went, the favour didn't come back. The service just became free. | 9 reveal: a balance; a heart (the favour) outweighs the late minutes; it is lifted away and a 10-shekel tag comes down, too light; the tag is lifted off, nothing comes back |
| Seam line | 57.95 to 60.6 | So what happens when you put a price on a favour? | loop: back to the notice, flying into frame 0 |

## Seam

- **Seam line:** "So what happens when you put a price on a favour?" → (loop) → "Six day-care centres started fining late parents. So more parents came late." A question and its answer; the payoff is complete at "The service just became free."
- **Frame seam:** frame 0 is the fine notice close up on the cork board (A FINE FOR LATE PICKUP, 10 NIS). The last line cuts back to it, a little closer, and the camera eases back into frame 0's pose (`loopBack`); the playroom plays at `t - 60.6`, its state just before frame 0 (door shut, notice up, 4:20). `loopcheck.mjs`: picture PASS (mean difference 0.02), voice PASS (starts 0.01 s, ends 0.11 s before the end).
- **Not used from the draft:** the "one changed detail" (an empty board in the last frame). Frame 0 is a close-up of the notice, so an empty board would pop at the join.
- **Sound seam:** the music holds -24 dB at both ends; the playroom bed and the clock's tick run under the closing shot as under the opening, the tick timed in the place's own clock.

## Rulebook check

- Hook: a paradox in two sentences (12 words), first word at 0.0 s. "You see," opens the setup at 4.3 s; the stakes by 11 s.
- Mockery: the manager's committed line, 20.8 to 23.0 s; the first disaster (the door kept banging open) at 25 s; the second turn ("They didn't") at 37.9 s.
- Re-hook: "Three months later ... They didn't." runs 53% to 63% of the length.
- Mechanism reveal from 43.1 s (71%), an in-world balance scale with moving parts, labelled ONE POSSIBLE REASON and A FREE SERVICE? (the authors hedge it).
- 223 words (target 210 to 230); 60.6 s (target 55 to 70); 222 wpm.
- 10 place visits (target 6 to 10), 9 joins: whip, cut, whip, cut, cut, flash, cut, cut, cut. One white flash (the jump of three months).
- `flightcheck.mjs`: no shot flagged. `spatialcheck.mjs`: no findings.

## Script review (skill `writing-shorts-scripts`, 2026-12-03)

The 230-word draft passed 19 of 22 checks. Four lines were changed and the user approved the 223-word version:

| Check | Line | Change |
|---|---|---|
| L3 repeat | "The notice was gone. The lateness wasn't." | cut: it said again what the two lines before it said (also removed an eleventh place visit) |
| L2 hard to say | "A service, you buy as much as you like." | "You can buy a service as often as you like." |
| L2 can be misheard | "the fine came down" (sounds like it got smaller) | "the fine was dropped" |
| L2 too many fours | "In the four centres with no fine" | "In the centres with no fine" |

Hook alternates for A/B testing: "If you fine parents for picking up late, they come even later." and "A ten-shekel fine made parents later. Scrapping it didn't help."

## Fact map

Checked 2026-11-27 and 2026-11-29 (see `facts.md`: the original paper read in full). Source for every row: Gneezy & Rustichini, "A Fine Is a Price", *Journal of Legal Studies* 29 (2000) 1-17 ([PDF, Rady School](https://rady.ucsd.edu/_files/faculty-research/uri-gneezy/fine.pdf); [University of Zurich copy](https://ius.uzh.ch/dam/jcr:b7ac977e-aa63-4bd0-bdc1-de508325fb8e/Gneezy_%20Uri%20and%20Aldo%20Rustichini_%20A%20Fine%20is%20a%20Price.pdf); [RePEc record](https://ideas.repec.org/a/ucp/jlstud/v29y2000i1p1-17.html)).

| Claim in the script | Status | Where in the paper |
|---|---|---|
| 1998, ten day-care centres in Haifa, Israel | confirmed | II.A: "10 private day-care centers in the city of Haifa from January to June 1998" |
| closed at four | confirmed | II.A: open "between 0730 and 1600" |
| a teacher had to wait with the child | confirmed | II.A: "one of the teachers had to wait with the children concerned" |
| Economists Uri Gneezy and Aldo Rustichini | confirmed | title page |
| In six centres, a notice went up | confirmed | II.B: a fine "in six of the 10 day-care centers, which had been selected randomly", announced "with a note posted on the bulletin board" |
| Come after ten past four, pay ten shekels | confirmed | II.B ("NIS 10 for a delay of 10 minutes or more"); Appendix A (after 16:10) |
| Late pickups climbed for three or four weeks, then stayed up | confirmed | III: an increase "in the first 3-4 weeks", then a plateau |
| In the centres with no fine, nothing much changed | confirmed | III: "In the control group no noticeable change took place" |
| Three months later, the fine was dropped, as planned | confirmed | II.B: removed "at the beginning of the seventeenth week ... with no explanation", by design (weeks 5 to 16, plus a holiday week) |
| The researchers counted four more weeks | confirmed | Table 2 (weeks 17 to 20) |
| Late pickups stayed higher than in the centres with no fine | confirmed | Fact 2: the treatment group "remained higher" than the control group |
| a favour; parents shouldn't take advantage of her patience | the authors' reading | IV.D: "the teacher is just a nice and generous person. I should not take advantage of her patience." |
| a service with a price; buy it as often as you like | the authors' reading | IV.D: "this activity has a price (which is called a 'fine'). Therefore, I can buy this service as much as needed." |
| the favour didn't come back; the service became free | the authors' reading, hedged | IV.D: "Perhaps a third social norm is needed: 'Once a commodity, always a commodity.'" The script says "the researchers' best guess" |

## Left out on purpose

- **"Almost doubled".** No multiplier in the words or on screen. The board's bars follow the shape of the paper's Figure 1 with no numbers on their axis.
- **The other explanations** (information about the worst outcome, multiple equilibria). The reveal says ONE POSSIBLE REASON and ends on A FREE SERVICE? with a question mark.
- **Per-child fines, monthly billing, the NIS 1,400 fee, the book coupons, the two centres dropped for incomplete records, the holiday week, week numbers for the removal.**

## Wording to watch

- The manager and both her lines are dramatised; the real managers knew of the study. She takes the notice down calmly under FINE ENDS, AS PLANNED, never because it failed.
- "The manager tapped the notice": the notice was signed by the manager (Appendix A). Nobody is shown pinning it up.
- "the door kept banging open" and "more parents came late" mean more late pickups per week, not a count of different parents: the pills say MORE LATE PICKUPS and STILL LATE with no number.
- "Parents felt...": the paper says parents *may have* thought this. "Here's the researchers' best guess" covers it; do not cut that line.
- The notice says 10 NIS (the paper's notation); the pills say 10 SHEKELS (the script's word).
- "centres", "favour": British spellings in the captions.
- The day-care, the economists' office and the street are our own invention. The people are stick figures, not likenesses.

## Places (cards)

### The playroom (flights 1, 3, 5, 7 and the loop): `places/room.js`
- **Purpose:** the hook, the problem, the notice and the doubter's line, the late arrivals, the planned removal, the loop.
- **Staged for the tall frame:** the door (hinged, shut until it bangs open into the room), the cork board with the notice and the schoolhouse clock sit side by side in 3.2 m of wall, so one pull-back from the notice holds all three (the wide: 7.4 m back, fov 46).
- **Hero prop:** the red schoolhouse clock (`schoolClock`): each flight shows its own time: 4:21, 4:12, 4:05 then the minutes running past 4:10 to 4:20, then 4:17.
- **People:** the teacher and kid A wait under the clock (flight 1) or at the little table (flight 3); the manager stands beside the board turned to the lens (she presents the notice; a head turned to the wall reads as its back); parents A and B wait out of sight in the hall and hurry in when the door bangs open (2.7 s, 25.1 s, 25.8 s, 37.8 s).
- **Flights:** 1: close on the notice, straight back to the wide. 3: a slow push on the clock over the table. 5: the notice's terms, back to her tap and her line, back to the wide. 7: in on her taking the notice down, back to the wide on "They didn't". Loop: from a little closer than frame 0 back into its pose.
- **Labels:** FINE: 10 SHEKELS, MORE LATE PICKUPS, A PARENT IS LATE, A TEACHER WAITS, AFTER 4:10, 10 SHEKELS, PAST 4:10, MORE LATE PICKUPS, 3 MONTHS LATER, FINE ENDS, AS PLANNED, STILL LATE.

### The street in Haifa (flight 2): `places/street.js`
- **Purpose:** where and when, the opening hours.
- **Hero prop:** the day-care (`dayCare`): pale stone, a blue door with the OPEN 7:30 - 16:00 sign, a red canopy, a small clock over the door.
- **People:** a mother and her child walk off along the pavement before four; inside the window the teacher sits with a child.
- **Flight:** one straight push from 24 m across the road in to the door.
- **Labels:** 1998, HAIFA, ISRAEL, CLOSES AT 4:00.

### The economists' office (flights 4, 6, 8): `places/office.js`
- **Purpose:** who ran the test, the fined and unfined centres, the result before and after the fine was removed.
- **Hero props:** the model of ten day-care houses (six raise a FINE flag) and the tally board (LATE PICKUPS EACH WEEK, a red row over a blue row, 20 weeks).
- **Flights:** 4: a push down over the model as the flags rise. 6: both rows stacked high in the tall frame (captions run below them): in as weeks 5 to 8 climb and 9 to 16 stay up, back a little to take in Rustichini pointing at the flat blue row. 8: close on weeks 17 to 20 of both rows, back to the same wide.
- **Labels:** URI GNEEZY, ALDO RUSTICHINI, TESTING A FIX, 6 OF 10 CENTRES: A FINE, 3 TO 4 WEEKS UP, STAYED UP, NO SUCH RISE, +4 WEEKS, FINE GONE, STILL HIGHER.

### The reveal (flight 9): `places/reveal.js`
- **Purpose:** the mechanism, as the authors' reading and no more.
- **Staged for the tall frame:** the balance scale stands on a tall drum, its pans above; the people stand below and a little behind the pans; the captions run in the gap between them.
- **Hero prop:** the balance (`balanceScale`). Left pan: a red alarm clock, the minutes late. Right pan, three states: the heart (a favour) outweighs them; the heart is lifted away and a 10 SHEKELS tag comes down, too light, the late side drops; the tag is lifted off, nothing comes back, the late side drops all the way. The swing is worked out once at build time.
- **People:** a parent under the late pan (hesitates and shakes his head on "shouldn't", shrugs on "buy"); the teacher and kid A on a bench under the other.
- **Flight:** one slow push, no slides.
- **Labels:** ONE POSSIBLE REASON, STAYING LATE, A FAVOUR, A PRICE, PAYING FOR A SERVICE?, NO FAVOUR, A FREE SERVICE?.
- **In the air on purpose:** the heart and the tag hang on cables (`floats`).

## Fixed while building (2026-12-03)

- `props.js` `setTilt`: the pans moved opposite to the beam's ends (the heavy side's pan rose). Corrected; the reveal's own `panTop` follows it.
- The notice's pin sat on the T of NOTICE; it now has a pin at each top corner.

## Kit additions

None. Every prop is in this video's own `props.js`.

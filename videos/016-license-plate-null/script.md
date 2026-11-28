# The Licence Plate That Said NO PLATE

Factwist video 016, made from the backlog. Format: the hidden system (an odd rule). Hook formula: the baffling act. 217 words (`voiceover.txt`, locked). Narration: the locked Fenrir style (preset `fenrir`), one request. Title: 36 characters.

The folder is named `license-plate-null` after the backlog card; the script tells the 1979 NO PLATE story, not the 2019 NULL plate (see "Left out on purpose").

Status: narrated and retimed (W and CUT from the rebuilt take; "His" and the cut after it measured on the waveform, see `REAL_FIX` in `wordmap.py`). Narrated (Fenrir style, one request, made by the orchestrator): 51.3 s from first word to last, about 254 wpm, well above the 215 to 220 house pace; video 52.57 s (1577 frames; the orchestrator rebuilt voiceover.wav from the same raw take with an earlier cut, so every word is about 0.4 s later than in the first build). The picture was first built on estimated times (218 wpm) and retimed to the take with `python videos/016-license-plate-null/wordmap.py --real`, which aligns the script with the transcript in `sentence_times.json` (the transcriber writes "2 ,500" for "two thousand five hundred" and "take it at" for "ticketed"; those words are spread over the time of the tokens they stand against). The transcript otherwise matches the script except: "license" (spelling), "Barber" (Barbour, a transcriber spelling), "side" (sighed), and **"his new plate said" where the script has "plates"**: nobody has listened to check whether Gemini dropped the s.

## Beats (real times from `sentence_times.json`, house-pace take, 58.8 s of speech, 59.3 s video)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 4.12 | He asked California for a licence plate that said NO PLATE, and got it. | 1 house: close on the plate, out to Barbour |
| Setup | 4.32 to 9.66 | You see, in the spring of 1979, Robert Barbour of Los Angeles wanted a special plate for his Datsun. | 2 DMV: he walks in |
| The odd act | 9.92 to 16.02 | He asked for SAILING, or BOATING. No third choice, so he wrote, NO PLATE. And that is exactly what his new plates said. | 2 DMV: the form, the new plates |
| False alarm | 16.24 to 24.76 | Four weeks later, a court in San Francisco wrote to him. An unpaid parking ticket. He had never parked there. Then dozens more arrived. Then hundreds, from all over the state. | 3 house: the mailbox |
| Mockery | 25.00 to 27.30 | He wrote to the DMV. Their answer? Just change your plates. | 4 DMV: the clerk shrugs |
| Doubling down | 27.56 to 33.06 | He refused. He liked them. A stranger in a crosswalk even pounded on his car. Either they're plates or they're not plates! | 5 street: the crosswalk |
| Disaster / payoff | 33.46 to 40.74 | In six or seven months, about two thousand five hundred notices landed in his mailbox. For cars he had never seen. He answered every one with a form letter. | 6 house: the mountain of notices |
| Reveal, part 1 | 41.02 to 45.68 | Here is why. When police ticketed a car with no plate, they wrote two words in the plate box. No plate. | 7 street: the officer and the ticket |
| Reveal, part 2 | 45.84 to 50.06 | When the fine went unpaid, the computer searched for NO PLATE, and found exactly one car. His. | 8 reveal: the computer |
| Aftermath | 50.26 to 56.30 | About two years in, the DMV told police to write NONE instead. A court official sighed. Let's hope nobody asks for NONE. | 9 court |
| Last line | 56.30 to 58.78 | Barbour kept his plates. The DMV changed instead. | 10 house |

## Rulebook check

- Hook: 14 words, a concrete odd act, first word at 0.0 s.
- "You see," opens the setup at 3.80 s.
- False alarm and mockery: the court's notice (14.3 s), the DMV's "just change your plates" (23.5 s), the stranger in the crosswalk (25.4 to 29.2 s).
- Payoff: 2,500 notices at about 30.6 s; the reveal starts at 36.2 s (69% through), a little before the last quarter, because the aftermath (NONE) needs the mechanism first.
- Last line: 8 words, ends 0.8 s before the video does. No outro, no call to action.
- 217 words (target 210 to 230); 52.6 s, **below the 55 to 70 s target**, because the take ran at about 254 wpm (the narration is locked).
- 10 place visits (target 6 to 10), 9 joins. No two visits of one place are back to back.
- Title "The Licence Plate That Said NO PLATE", 36 characters.

## Fact map

Checked 2026-11-26 (`facts.md`). The primary source is the Los Angeles Times interview with Barbour (Idelle Davidson, "NO PLATES--But a Fistful of Citations", 23 June 1986), read in full. Verdict: OK as written.

| Claim in the script | Status | Sources |
|---|---|---|
| Robert Barbour, of Los Angeles, wanted personalised plates for his Datsun | Confirmed. He was Robert G. Barbour of West Los Angeles and the car was a Datsun Z | [LA Times, 23 Jun 1986](https://www.latimes.com/archives/la-xpm-1986-06-23-vw-20054-story.html); [California Sun, 6 Jun 2018](https://www.californiasun.co/?p=13590) |
| Spring 1979 | Confirmed: "It was a spring day in 1979" | LA Times 1986; California Sun 2018 ("In 1979") |
| He asked for SAILING or BOATING, had no third choice and wrote NO PLATE | Confirmed: "the ... form provided space for a third choice, he said he had none--and so he wrote 'NO PLATE' on that line" | LA Times 1986; California Sun 2018; [Futility Closet, 2010](https://www.futilitycloset.com/2010/04/17/nothing-doing-2) |
| His plates read NO PLATE | Confirmed: "And 'NO PLATE' is exactly what his new plates read." | LA Times 1986; California Sun 2018; Futility Closet |
| Four weeks later a San Francisco court wrote to him about an unpaid parking ticket | Confirmed: a notice from the San Francisco Municipal Court about a past-due illegal parking fine | LA Times 1986 |
| He had never parked there | Confirmed in substance: "I knew I hadn't been up there" | LA Times 1986 |
| Dozens more, then hundreds, from all over the state | Confirmed: "dozens of overdue notices began arriving from all over the state"; about 2,500 in six or seven months, so hundreds is implied | LA Times 1986 |
| He wrote to the DMV; they said "Just change your plates" | Confirmed: "I had written the DMV two or three times ... They said, 'Just change your plates.'" | LA Times 1986 |
| He refused because he liked them | Confirmed: "I had really grown to like my plates. I wanted to keep them" | LA Times 1986 |
| A stranger in a crosswalk pounded on his car: "Either they're plates or they're not plates!" | Confirmed as Barbour's account | LA Times 1986 |
| About 2,500 notices in six or seven months | Confirmed as Barbour's estimate | LA Times 1986; California Sun 2018; Futility Closet |
| He answered each one with a form letter | Confirmed | LA Times 1986 |
| Officers wrote "no plate" on tickets for cars without plates; unpaid fines led the computer to Barbour | Confirmed (Barbour's explanation): "if the fine remained unpaid, the computer would come up with Barbour's name and address" | LA Times 1986; California Sun 2018 |
| About two years in, the DMV told police to write NONE instead | Confirmed as Barbour's account; California Sun agrees. Futility Closet says MISSING (see below) | LA Times 1986; California Sun 2018 |
| A court official hoped nobody would ask for NONE | Confirmed: Gary Taulbee, San Francisco Municipal Court traffic division: "We're just hoping that no one will come up with plates that say NONE." | LA Times 1986 |
| Barbour kept his plates | Confirmed up to 1986 ("after living with his plates for seven years") | LA Times 1986 |

## Left out on purpose

- **NONE or MISSING.** Futility Closet says the DMV told officers to write MISSING, and that the tickets then went to Andrew Burg of Marina del Rey, whose plate read MISSING. The 1986 LA Times and the California Sun say NONE. The script follows the primary source (NONE) and leaves Burg out.
- **Whether he ever paid, and whether he feared jail.** Later retellings add both. The 1986 article says only that he "never had to show up in court".
- **The 2019 NULL plate** (Joseph Tartaro). A different case, and the totals reported for it differ.
- Snopes ("Licensed to Bill") is paywalled (HTTP 402), so it was not read.

## Wording to watch

- **"He asked California for a licence plate that said NO PLATE"**: he wrote NO PLATE on the third-choice line, meaning "no third choice". The script explains this in sentence four, so the hook is fair.
- **"A stranger in a crosswalk even pounded on his car"**: the article gives no date ("Even now, when people see them..."). The script places it during the flood of tickets for colour. The incident is real; only its place in the timeline is staged.
- **"Then hundreds"**: the middle step between "dozens" and about 2,500.
- **"they wrote two words in the plate box"** and **"the computer searched for NO PLATE, and found exactly one car"**: these simplify how the system worked, as Barbour explained it.
- **"A court official sighed. Let's hope nobody asks for NONE."**: the sigh is dramatised, and the line condenses Taulbee's real quote.
- **"The DMV changed instead"**: the DMV changed its instruction to police, not its plate rules.
- **"About two years in"** and the switch to NONE rest on Barbour's account as reported in the 1986 article.
- **Set dressing, not fact:** the car's orange colour (not recorded), the plate's look (California's 1970 to 1982 blue plate with gold letters), the form's wording, the ticket's date and street, the clerk, the mail carrier, the officers, the house and its street number, the DMV bulletin's wording, and the pills `SPRING 1979`, `NO 3RD CHOICE`, `SAN FRANCISCO COURT`, `UNPAID TICKET`, `DOZENS`, `HUNDREDS`, `6 OR 7 MONTHS`, `2,500 NOTICES`, `CARS HE NEVER SAW`, `NO PLATE?!`, `NO PLATE ON CAR`, `PLATE BOX`, `UNPAID`, `SEARCH: NO PLATE`, `1 MATCH`, `HIS`, `2 YEARS IN`, `WRITE "NONE"`. The computer, the toy cars and the scan beam are a picture of the idea, not of the DMV's real system.

## Timing keys

`W` and `CUT` in `timing.json` are filled by `wordmap.py`, which ties each key to a word number in `voiceover.txt` (for example `got` = word 12 "got", `twoThousand` = word 126 "two", `none1` = word 197 "NONE"). Each `CUT` falls in the gap before the first word of its sentence: s2 "You", s3 "Four", s4 "He wrote", s5 "He refused", s6 "In six", s7 "Here", s8 "When the fine", s9 "About", s10 "Barbour". The few literal times in the place files are offsets from these keys, so they move with them.

## Shot list (ten flights, one per place visit)

| # | Place | Words | Join in | What happens |
|---|---|---|---|---|
| 1 | House, the driveway | hook | (start) | Close on the rear plate NO PLATE; the camera pulls back as Barbour, kneeling, gives it three turns of the screwdriver, stands, puts his hands on his hips and nods on "got it". |
| 2 | DMV | "You see" to "plates said" | flash | From behind the counter: Barbour walks in from the sunny doors (`SPRING 1979`, `ROBERT BARBOUR`), his Datsun in the lot behind him; at the counter the clerk points at the form; the camera dips over the form as he writes SAILING, BOATING, pauses (`NO 3RD CHOICE`), writes NO PLATE; it rises back over the counter as the clerk hands him the plate and he holds it up, beaming. |
| 3 | House, the mailbox | "Four weeks" to "the state" | whip | He opens the mailbox and reads one notice (`SAN FRANCISCO COURT`, `UNPAID TICKET`), shakes his head on "never"; the mail carrier walks up and tips his sack: dozens, then hundreds spill round the post (`DOZENS`, `HUNDREDS`). |
| 4 | DMV | "He wrote" to "your plates" | whip | His letter on the counter; the clerk reads it, looks up and shrugs: "Just change your plates". |
| 5 | Street, crosswalk | "He refused" to "not plates" | whip | The Datsun rolls up to the crosswalk; Barbour at the wheel shakes his head, then smiles; a stranger crossing sees the front plate (`NO PLATE?!`), pounds the bonnet twice and shouts, pointing at the plate. |
| 6 | House, the mountain | "In six" to "form letter" | flash | The mailbox jammed open and spilling into a mountain of notices (`6 OR 7 MONTHS`); the camera climbs the heap to roof height (`2,500 NOTICES`), passes over notices for vans, pickups, Beetles (`CARS HE NEVER SAW`), and comes down to Barbour typing replies on the porch. |
| 7 | Street, the meter | "Here is why" to "No plate" | whip | An officer reaches a plateless car at an expired meter, points at the empty bracket (`NO PLATE ON CAR`), writes in his book, and lays the ticket on the windscreen: LICENSE NO. NO PLATE (`PLATE BOX`). |
| 8 | Reveal | "When the fine" to "His" | flash | A giant ticket with NO PLATE glowing in its box; UNPAID slams on; it slides into a 1970s computer (reels spin, lamps flicker); a scan beam sweeps fifteen x-ray toy cars (`SEARCH: NO PLATE`); one lights up, the orange Datsun (`1 MATCH`, `HIS`). |
| 9 | Court | "About two years" to "for NONE" | flash | The San Francisco Municipal Court traffic office (`2 YEARS IN`); an officer lays the DMV bulletin on the desk: WRITE "NONE" (`WRITE "NONE"`); the official sighs, then looks up: let's hope nobody asks for NONE. |
| 10 | House, the driveway | last line | whip | Barbour polishes the plate, stands and waves; the camera rises over the driveway and the house. |

## Place cards

### House (`places/house.js`), flights 1, 3, 6, 10

- **Purpose:** the hook, the first notice and the flood, the mountain of notices, the last line.
- **Hero props:** the Datsun (`props.js` `makeDatsun`: long bonnet, fastback glass, round headlamps in chrome rings, chrome bumpers with rubber overriders, black tail panel with red and amber lamps, DATSUN letters, slotted wheels with chrome caps and nuts, door mirrors, handles and seams, bonnet bulge and vents, fuel cap, Z badges, aerial, wipers, seats and steering wheel, NO PLATE plates front and rear); the curbside mailbox (`mailbox`: post, tunnel box, drop door, flag, BARBOUR on its sides); the notices (instanced envelopes, a heap dome wearing a collage of notices, five big notices with cars he never owned).
- **People:** Barbour (blue shirt, moustache): kneels and screws the plate (taps at 0.35, 0.75, 1.15 s), stands, hands on hips, nods on "got"; opens the mailbox, reads, shakes his head on "never", gasps on "hundreds"; types at the porch table (s6, ten keys 0.17 s apart from just before "answered"); polishes the plate, stands, waves (s10). The mail carrier (blue-grey uniform, cap) walks up the sidewalk and tips his sack twice (on "dozens" and "hundreds"), then looks at us, smug.
- **Flights:** 1 close on the plate, back and up to Barbour. 3 on the mailbox from the street, widening for the carrier. 6 low at the mailbox, up the heap to roof height, over the top, round and down to the porch. 10 close on the plate, rising over the driveway.
- **Dressing:** foreground lawn tufts, curb, house number, hydrant; midground hedges, flowering bushes, flower boxes, trash cans, hose reel, sprinkler, lawn chair, cactus pot, porch posts and lamp; background palms, street lights, telephone poles, neighbours' houses across the street and on both sides, parked cars, dry hills.
- **Light:** golden late sun from the street side (`sunAt(MOOD.GOLDEN, 24, 27)`), turned for each visit; exposure lowered for the white heap.
- **Labels:** `SAN FRANCISCO COURT`, `UNPAID TICKET`, `DOZENS`, `HUNDREDS`, `6 OR 7 MONTHS`, `2,500 NOTICES`, `CARS HE NEVER SAW`.

### DMV (`places/dmv.js`), flights 2 and 4

- **Purpose:** the odd request and its granting; then the DMV's brush-off.
- **Hero props:** the application form with three choice boxes and handwriting that writes itself on its words; the NO PLATE plate.
- **People:** Barbour walks from the doors to window 3, takes the pen, writes three lines, puts the pen down, takes the plate and holds it up. The clerk (mustard suit, bun, glasses) watches him come, points at the form, nods, lifts the plate and hands it over; in s4 she reads his letter and shrugs on "change". A man waits on the chairs; a woman stands in line.
- **Flight:** 2 from behind the counter toward the doors as he walks in, over the form for the writing, back behind the counter for the plate. 4 from the customer side, the letter, then the clerk's face.
- **Dressing:** counter with window numbers, bell, form pads, IN tray, rubber stamp and pad, phone; hanging PLATES sign; DMV sign, sample-plate board, rack of blank plates, clerk's desk with typewriter, lamp and papers, filing cabinets, clock, calendar, NOW SERVING sign; waiting chairs, queue posts and rope, take-a-number post, water cooler, plants, posters (DRIVE 55, BUCKLE UP, RENEW BY MAIL, SMOG CHECK), brochure rack, waste basket, LOS ANGELES FIELD OFFICE sign; outside, the lot with his Datsun, another car, palms and a low building.
- **Light:** sun through the front glass (`DMV_MOOD`), fluorescent panels.
- **Labels:** `SPRING 1979`, `ROBERT BARBOUR`, `NO 3RD CHOICE`.

### Street (`places/street.js`), flights 5 and 7

- **Purpose:** the stranger's outburst; then the first half of the mechanism, on a real street.
- **Hero props:** the Datsun driven by Barbour; the plateless white sedan, its expired meter and the parking ticket (LICENSE NO. box filled in with NO PLATE as he writes).
- **People:** Barbour at the wheel; the stranger (red shirt) crosses, stops, glares at the plate, pounds the bonnet on "pounded" (twice), points and shouts on "Either". The officer (navy uniform, peaked cap) walks up, points at the empty bracket, writes, puts the ticket on the windscreen.
- **Flights:** 5 low ahead of the car as it stops, then round to the stranger's face over the bonnet. 7 from the sidewalk side onto the officer, then up and over the bonnet to the windscreen.
- **Dressing:** ten shopfronts with awnings and signs, a second storey of blocks behind, barber pole, news boxes, bench, phone booth, traffic signals, street lights, palms, hydrants, parked cars on both kerbs, walkers on the far sidewalk, a zebra crosswalk and stop line, a dashed centre line, road grit.
- **Light:** golden, turned to each camera.
- **Labels:** `NO PLATE?!`, `NO PLATE ON CAR`, `PLATE BOX`.

### Reveal (`places/reveal.js`), flight 8

- **Purpose:** the mechanism, as a working toy.
- **Hero props:** a giant parking ticket on a stand with a glowing plate box; a stamp; three beige computer cabinets with spinning tape reels and a flickering lamp panel, a console with a feed slot and keys; fifteen toy cars on brass stands, fourteen as cyan x-rays with their own plates, one the solid orange Datsun; a scan beam; a gold ring.
- **People:** none.
- **Flight:** in front of the ticket, across to the computer as it swallows the ticket, up and over the rows as the beam sweeps, down onto the Datsun.
- **Light:** a dark showroom (cool key, navy all round, strong bloom).
- **Labels:** `UNPAID`, `SEARCH: NO PLATE`, `1 MATCH`, `HIS`.

### Court (`places/court.js`), flight 9

- **Purpose:** the aftermath.
- **Hero props:** the DMV bulletin (DO NOT WRITE "NO PLATE" / WRITE "NONE").
- **People:** the court official (grey suit, bald, glasses, moustache) behind his desk: reads, sighs (a shrug, sad), looks up and says the line. The officer walks in, lays the bulletin down and points at it.
- **Flight:** wide on the sign and the desk, down onto the bulletin on "NONE", back to the official's face.
- **Dressing:** SAN FRANCISCO MUNICIPAL COURT / TRAFFIC DIVISION sign, corkboard with pinned notices, flag, clock, panelling, two sash windows over the city, pendant lamps, desk with lamp, phone, trays, paper stacks, stamp and cup, swivel chair, filing cabinets, a mail cart of sacks, a bench, coat stand, plant, rug, waste basket.
- **Light:** low sun through the side windows (`COURT_MOOD`).
- **Labels:** `2 YEARS IN`, `WRITE "NONE"`.


## Finish pass (2026-11-28): the camera, joins and decisions

- Every flight is now `pace: 'push'` with its look held on one heading (re-staged with the Ricks Clips rules); no CUT key and no cut inside any place visit (10 visits, 10 flights).
- Joins: whip only where the place and time jump (s3 "four weeks later", s5 street, s10 last line); hard cuts at s2, s4, s6, s7, s9; ONE white flash, at s8 (the mechanism reveal). Swishes only on the three whips; the flash is silent.
- DMV (flight 2): one push from behind the counter, Barbour now walks in down the lens line (starts at x 1.5), the form faces the camera, ends on him holding the plate.
- Crosswalk (5): the Datsun crosses the still frame from the left, the camera pushes in on the stranger and bonnet.
- Mountain (6): one push on the line mailbox, heap, porch table: crane up over the growing heap, down the same line to the typist. Flightcheck still says SLIDE/PAN (0.39) for this flight; deliberate, the crane's vertical travel.
- Officer (7): one push down the sidewalk side onto the glass; no flag.
- Reveal (8): the ticket stands left (x -1.2), the cars moved behind the cabinets (rows at z -3.2 to -5.5, the Datsun last, at the far end of the line); camera pushes, cranes over the computer, lands on the Datsun. Flagged TURN (peak at about 46.7 s, the ticket sliding into the computer) and SLIDE: deliberate, a short follow of the sliding ticket.
- Court (9): one push down the room: bulletin, then the official behind it. Flagged PAN only because its small sideways drift is above the 0.1 median; the move is a straight push.
- Spatialcheck: remaining findings are held or animated props (pen, stamp, ticket, hanging sign, letters in flight, the carrier's and clerk's few-cm foot offsets); none is a resting prop in the air.
- Place cards above still describe the places; the flights are as listed here.
- Narration problems from `wordcheck.py` (the take is locked, nothing remade): "Barbour" heard as "Barber" and "bar were" (spelling), "plates" heard as "plate" (word 54), "them" heard as "him" (word 102), "ticketed" as "take it at", "sighed" as "side". Nobody has listened to check any of them.

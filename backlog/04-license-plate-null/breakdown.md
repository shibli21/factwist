### 1) TITLE-TOPIC
**"The License Plate That Broke California's DMV"** (45 characters; pattern "The [Thing] That Breaks [Country]'s [Law]", with the US spelling a US audience searches for): in spring 1979 Robert G. Barbour of West Los Angeles listed SAILING and BOATING for a personalised plate, wrote NO PLATE on the empty third line, and was issued NO PLATE. Police wrote "no plate" on tickets for cars without plates, the DMV computer matched every unpaid one to him, and about 2,500 overdue notices reached him in six or seven months. The DMV told him to change his plates; he refused, and about two years later the DMV told police to write NONE instead.

The folder is named `license-plate-null` after the idea card, but the script tells the 1979 NO PLATE story. The 2016 NULL plate is left out (see "Left out on purpose").

### 2) VISUAL STYLE
- **Medium**: Glossy Toy 3D world (physically lit, no outlines) with flat two-tone stickmen in near-black ink, per `docs/house-style.md`.
- **Places (one flight each)**: (1) a 1979 DMV counter with a big paper form, three lines, the third reading NO PLATE; (2) a Los Angeles driveway at dawn, a small orange sports coupe with a gleaming white-and-blue plate reading NO PLATE; (3) the mailbox: one letter, then a stream, then a flood of white envelopes from a toy map of California (San Francisco glowing hardest); (4) a crosswalk where an angry stranger pounds the bonnet; (5) the mechanism: a police officer at a plateless car writes NO PLATE in a ticket box, the ticket slides down a pneumatic tube into a room-sized 1970s computer with tape reels, which spits out one address card; (6) a DMV memo pinned to a police noticeboard, NONE circled; Barbour waving from his car as the camera pulls up.
- **Palette**: California sunshine, cream stucco, pale blue plate with dark blue letters, paper white, police navy, computer beige with orange lamps.
- **Camera**: one long flight per place. The payoff is a slow rise up a mountain of envelopes from mailbox height to rooftop. The mechanism flight follows a single ticket from the officer's pen through the tube into the computer and out to Barbour's door.
- **Labels**: `LOS ANGELES 1979`, `1: SAILING`, `2: BOATING`, `3: NO PLATE`, `SAN FRANCISCO`, `2,500 NOTICES`, `PLATE: NO PLATE`, `1 MATCH`, `WRITE "NONE"`.
- **Captions Style**: Poppins ExtraBold, sentence case, 1 to 2 words, white with a black outline, 69% down.
- **Seconds Per Shot**: one continuous flight per place, a new beat in view every 1.5 to 4 s, joins only between places (6 places).

### 3) AUDIO
- **Narrator**: the channel's Fenrir style (preset `fenrir` in `engine/tools/voices.json`): Gemini Fenrir with the locked fast storyteller direction, raised one semitone, every pause cut to 0.06 s.
- **Character Voices**: none separate; the narrator gives the DMV line flat and bored, the stranger's line shouted, the court official's line weary.
- **Music**: `music/bgm-decisions.mp3` suspense bed from the first second, about -24 dB, rising to about -17 under the envelope flood (0:33 to 0:41), back to -24 under the reveal.
- **SFX**: rubber stamp on the form, metal plate clank, mailbox flap, single envelope drop, then a growing rain of paper, typewriter for the form letter, fist thumps on a car bonnet, pen scratch on a ticket, pneumatic tube whoosh, computer relay clatter and one ding, pin pushed into a corkboard, car horn toot at the end.

### 4) HOOK
- **First 5s Spoken**: *"He asked California for a licence plate that said NO PLATE, and got it."*
- **Formula**: the baffling act (formula 1): a concrete, odd request that sounds harmless and is a trap; "You see," opens the setup at word 16.

### 5) BEATS
Times at 218 wpm from cumulative word counts.
- **0:00–0:04 (Hook)**: *"He asked California for a licence plate that said NO PLATE, and got it."*
- **0:04–0:15 (Setup and stakes)**: *"You see, in the spring of 1979, Robert Barbour of Los Angeles wanted a special plate for his Datsun. He asked for SAILING, or BOATING. No third choice, so he wrote, NO PLATE. And that is exactly what his new plates said."*
- **0:15–0:24 (False alarm)**: *"Four weeks later, a court in San Francisco wrote to him. An unpaid parking ticket. He had never parked there. Then dozens more arrived. Then hundreds, from all over the state."*
- **0:24–0:33 (Mockery)**: *"He wrote to the DMV. Their answer? Just change your plates. He refused. He liked them. A stranger in a crosswalk even pounded on his car. Either they're plates or they're not plates!"*
- **0:33–0:41 (Escalation and payoff)**: *"In six or seven months, about two thousand five hundred notices landed in his mailbox. For cars he had never seen. He answered every one with a form letter."*
- **0:41–0:51 (Mechanism reveal)**: *"Here is why. When police ticketed a car with no plate, they wrote two words in the plate box. No plate. When the fine went unpaid, the computer searched for NO PLATE, and found exactly one car. His."*
- **0:51–0:58 (Aftermath)**: *"About two years in, the DMV told police to write NONE instead. A court official sighed. Let's hope nobody asks for NONE."*
- **0:58–1:00 (Last line)**: *"Barbour kept his plates. The DMV changed instead."*

### 6) ENDING
- **Last Line**: *"Barbour kept his plates. The DMV changed instead."*
- **Type**: the doubter's own advice ("Just change your plates") comes back reversed: the man won and the system bent. No call to action, no outro.

### 7) LENGTH & PACING
- **Length**: 217 words, about 59.7 s at 218 wpm, so about 60 s of video with the 0.5 s tail.
- **Pacing**: the DMV's line lands at word 95 (0:25), the stranger at word 104; the payoff (2,500 notices) at words 121 to 140 (0:33 to 0:39); the reveal at word 150 (0:41, 69% through), with the aftermath and last line after it. The reveal starts a little before the last quarter because the aftermath (NONE) needs the mechanism first.

### 8) WHY IT HOLDS ATTENTION
1. **A joke that turns into a trap**: everyone gets the NO PLATE gag in the first second, and the next question (what could go wrong?) is answered only at 0:41.
2. **Two real doubters with real lines**: the DMV's "Just change your plates" and a stranger shouting in a crosswalk, both from the 1986 interview.
3. **A visible flood**: one envelope becomes a mountain; the number (2,500) lands on screen as the camera rises.
4. **Everyone has met a database**: the computer that finds "exactly one car" is a small, satisfying click, and every viewer has had a parking ticket. Strong comment bait ("this is why my plate is ...").

### 9) FACT NOTES

Researched 2026-11-26. The primary source is the Los Angeles Times interview with Barbour (Idelle Davidson, "NO PLATES--But a Fistful of Citations", 23 June 1986), read in full.

**Fact map**

| Claim in the script | Status | Sources |
|---|---|---|
| Robert G. Barbour, of (West) Los Angeles, wanted personalised plates for his Datsun (a Datsun Z) | Confirmed | [LA Times, 23 Jun 1986](https://www.latimes.com/archives/la-xpm-1986-06-23-vw-20054-story.html); [cockpitdz.com, 2024](https://cockpitdz.com/en/post/personalized-license-plate-the-1979-no-plate-misadventure) |
| Spring 1979 | Confirmed ("a spring day in 1979") | LA Times 1986; [California Sun, 6 Jun 2018](https://www.californiasun.co/?p=13590); [Futility Closet](https://www.futilitycloset.com/2010/04/17/nothing-doing-2) |
| He asked for SAILING or BOATING; the form had space for a third choice; he had none and wrote NO PLATE | Confirmed | LA Times 1986; California Sun 2018; Futility Closet |
| His plates read NO PLATE | Confirmed | LA Times 1986; California Sun 2018 |
| Four weeks later a San Francisco court notice for an unpaid parking ticket; he had not been there | Confirmed ("San Francisco Municipal Court") | LA Times 1986 |
| A few days later dozens of overdue notices came from all over the state | Confirmed | LA Times 1986 |
| He wrote to the DMV; they said "Just change your plates" | Confirmed (his account, quoted) | LA Times 1986 |
| He refused because he liked the plates | Confirmed ("I had really grown to like my plates") | LA Times 1986 |
| A man in a crosswalk yelled "Either they're plates or they're not plates" and pounded on his car | Confirmed (his account, quoted) | LA Times 1986 |
| About 2,500 notices in six or seven months | Confirmed as Barbour's own estimate | LA Times 1986; cockpitdz.com; 2,500 also in California Sun and Futility Closet |
| He answered each notice with a form letter | Confirmed | LA Times 1986 |
| Officers wrote "no plate" on tickets for cars without plates; when the fine went unpaid the DMV computer returned his name and address | Confirmed (as Barbour explained it) | LA Times 1986; California Sun 2018 |
| About two years in, the DMV asked police to write "none" instead of "no plate" | Confirmed by the 1986 article and California Sun; contested by Futility Closet (see below) | LA Times 1986; California Sun 2018 |
| A court official hoped nobody would get plates saying NONE | Confirmed: Gary Taulbee, San Francisco Municipal Court traffic division: "We're just hoping that no one will come up with plates that say NONE." | LA Times 1986 |
| He kept the plates | Confirmed to 1986 ("after living with his plates for seven years") | LA Times 1986 |
| Snopes rates the story true | Not read (paywalled); a claim-review aggregator lists the Snopes review "Licensed to Bill" | [Snopes](https://www.snopes.com/fact-check/licensed-to-bill/) |

**Left out on purpose**
- **The replacement word.** Futility Closet says that two years later the DMV asked officers to write MISSING, and that tickets then went to Andrew Burg of Marina del Rey, whose plate read MISSING. The 1986 LA Times and the California Sun say NONE. The script uses NONE (the primary source) and does not mention Burg or MISSING.
- **The 2016 NULL plate** (Joseph Tartaro, security researcher, about $12,049 in other people's tickets at one point, told at DEF CON 27; [Wired, 13 Aug 2019](https://www.wired.com/story/null-license-plate-landed-one-hacker-ticket-hell/)). Confirmed, but it is a different mechanism (a blank plate field read as NULL after he paid one ticket), it is the version Half as Interesting already told to 3.7M viewers, and it would push the script past 230 words. Totals for it also differ ($12,049 in Wired, $18,000 in Futurism).
- **Whether he ever paid.** The California Sun says he never had to pay; other retellings add a fear of jail that the 1986 article does not contain. The script says neither.
- **"Broke the DMV."** Nothing broke; the title's "broke" is figurative. The script never says the system crashed.
- The order of events in the middle is compressed: the crosswalk incident has no date ("Even now, when people see them..."), so it is placed in the escalation as colour, not as a dated event.
- One retelling (Advance Auto Parts) frames the story as "fact or internet myth?"; the 1986 named-source interview settles it, and no source contradicts the core.

**Wording to watch**
- "He asked for SAILING, or BOATING. No third choice, so he wrote, NO PLATE.": the 1986 article says the form had space for a third choice and he had none, so he wrote NO PLATE on that line. The script compresses this; the label `3: NO PLATE` on the form carries the detail.
- "And that is exactly what his new plates said": paraphrased, not copied from the article ("And NO PLATE is exactly what his new plates read").
- "He had never parked there": he said "I knew I hadn't been up there".
- "Then hundreds": the article says dozens within days and about 2,500 in six or seven months; "hundreds" sits between and is implied.
- "Their answer? Just change your plates.": his paraphrase of the DMV's reply, quoted in the article.
- "Either they're plates or they're not plates!": the stranger's real words as Barbour reported them; the script drops the rest of the line.
- "they wrote two words in the plate box": the article says officers wrote "no plate" on the citations; "plate box" is a simplification for the picture.
- "the computer searched for NO PLATE, and found exactly one car": simplified from "the computer would come up with Barbour's name and address".
- "A court official sighed": dramatised delivery of Taulbee's real line; "Let's hope nobody asks for NONE" condenses it.
- "The DMV changed instead": the DMV changed the instruction to police (per Barbour and the California Sun), not its plate rules.
- The narrator says "licence" (British spelling in the text; the sound is the same).

### 10) FULL SCRIPT
He asked California for a licence plate that said NO PLATE, and got it. You see, in the spring of 1979, Robert Barbour of Los Angeles wanted a special plate for his Datsun. He asked for SAILING, or BOATING. No third choice, so he wrote, NO PLATE. And that is exactly what his new plates said. Four weeks later, a court in San Francisco wrote to him. An unpaid parking ticket. He had never parked there. Then dozens more arrived. Then hundreds, from all over the state. He wrote to the DMV. Their answer? Just change your plates. He refused. He liked them. A stranger in a crosswalk even pounded on his car. Either they're plates or they're not plates! In six or seven months, about two thousand five hundred notices landed in his mailbox. For cars he had never seen. He answered every one with a form letter. Here is why. When police ticketed a car with no plate, they wrote two words in the plate box. No plate. When the fine went unpaid, the computer searched for NO PLATE, and found exactly one car. His. About two years in, the DMV told police to write NONE instead. A court official sighed. Let's hope nobody asks for NONE. Barbour kept his plates. The DMV changed instead.

### 11) SCORES

**Rubric (100 points, from `virality_evidence_and_taken_stories.md`)**

| # | Trait | Points | Reason |
|---|---|---|---|
| 1 | Person in trouble with a doubter | 20/20 | A named man does the odd act, the DMV and a stranger mock him, and the DMV ends up changing, not him. |
| 2 | One-line baffling act | 15/15 | "He asked for a licence plate that said NO PLATE" is a concrete act that sounds wrong. |
| 3 | Physical mechanism as a cutaway | 8/15 | A system (ticket box to computer to one address), clear on screen but not a physical cause. |
| 4 | Disaster or payoff on screen | 5/10 | A flood of envelopes; trouble and cost, nothing breaks. |
| 5 | Category fit | 10/10 | Hidden system / odd rule. |
| 6 | True, checkable, one concrete number | 8/8 | A 1986 newspaper interview with the man himself; 2,500 is his estimate and every source repeats it. |
| 7 | Title in a proven pattern | 7/7 | "The [Thing] That Breaks [Country]'s [Law]", 45 characters. |
| 8 | Stakes felt in five seconds | 3/5 | Thousands of fines and a fear of being blamed; no danger to life or home. |
| 9 | Not taken, not crowded | 3/5 | NO PLATE itself is almost untold on video; the NULL sequel has a 3.7M long-form video. |
| 10 | Reason to comment or share | 5/5 | Parking tickets, the DMV and vanity plates are universal; viewers will post their own plate jokes. |
| | **Total** | **84/100** | |

**Script score against Ricks Clips: 8.5/10.** The shape is right (odd act, two real doubters, a flood, a clean click of a reveal, a last line that flips the doubter's advice), and every line rests on a primary interview. What keeps it from 10: there is no physical disaster; the payoff is paper, and the reveal is a clerical rule rather than a mechanism the viewer can watch move.

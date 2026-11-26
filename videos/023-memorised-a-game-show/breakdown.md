### 1) TITLE-TOPIC
**"The Man Who Memorised a Game Show"** (33 characters): In 1984 Michael Larson, an Ohio ice-cream truck driver, studied *Press Your Luck* on a VCR, found that its "random" board ran only five light patterns, and on one taping hit the same two cash-plus-spin squares 29 times in a row for $110,237. CBS looked for a rule he had broken and found none.

Backlog script, written 2026-11-26 from card 12 in `research_notes/Factwist 50 video ideas ranked/hidden_system.md`. Not on the Ricks Clips exclusion list (the nearest, "He Could Spot Winning Tickets Just by Looking", is a scratch-card print flaw, not a game show).

### 2) VISUAL STYLE
- **Medium**: Glossy Toy 3D world (physically lit, no outlines) with flat two-tone stickmen in near-black ink, per `docs/house-style.md`.
- **Places**: (1) a 1983 TV studio: the big 18-square board in a glossy plastic frame, a lit border running round it, three podiums with red buttons, a red cartoon Whammy figure popping out of one square; (2) a CBS office in New York, a man at a desk laughing; (3) a small Ohio house in winter, an ice-cream truck parked under snow, a man on the floor in front of a fat 1980s TV and a VCR, notebooks of square numbers; (4) back in the studio, the streak; (5) the control room behind glass; (6) the cutaway: the board seen from behind, five coloured wires tracing five fixed paths.
- **Palette**: studio blue and gold, board lights warm yellow, Whammy red, snowy Ohio white with pastel truck pink and mint.
- **Camera**: one flight per place. The studio flight starts close on the button under Michael's thumb, pulls out across the board as the light runs, and drifts over the podiums. The streak is one slow orbit round Michael while squares 4 and 8 flash in turn. The reveal pushes through the board's face into the back, where the five light paths show as glowing tracks, two of them always landing on the same two squares.
- **Labels**: `PRESS YOUR LUCK, 1983`, `5 PATTERNS`, `OHIO`, `VCR`, `MAY 1984`, `WHAMMY`, `SQUARE 4`, `SQUARE 8`, `29 IN A ROW`, `$110,237`, `NO RULE BROKEN`.
- **Captions Style**: Poppins ExtraBold, sentence case, 1 to 2 words, white with a black outline, 69% down.
- **Seconds Per Shot**: one continuous flight per place, a new beat in view every 1.5 to 4 s, joins only between places (6 places, 7 joins).

### 3) AUDIO
- **Narrator**: the channel's Fenrir style (preset `fenrir` in `engine/tools/voices.json`): Gemini Fenrir with the fixed fast storyteller direction, raised one semitone, every pause cut to 0.06 s.
- **Character Voices**: none separate; the direction can ask for a smug executive voice on the network man's line and a hushed voice for "He's done it."
- **Music**: `music/bgm-decisions.mp3` suspense bed from the first second, about -24 dB, rising to about -17 through the streak, back to -24 under the reveal, fading only in the last second.
- **SFX**: game-show board ticking as the light runs, a button press (plastic clunk), a Whammy "boing", a cash ding on each hit (speeding up), studio applause swelling, a VCR tape clunk and pause click, wind on an Ohio winter street, a control-room murmur, a cheque envelope.

### 4) HOOK
- **First 5s Spoken**: *"An ice-cream man pressed a game show button twenty-nine times in a row, and hit the money every time."*
- **Formula**: the baffling act (formula 1); "You see," opens the setup.

### 5) BEATS
Times at 218 wpm from cumulative word counts (counted with Python).
- **0:00–0:05 (Hook, words 1–19)**: *"An ice-cream man pressed a game show button twenty-nine times in a row, and hit the money every time."*
- **0:05–0:19 (Setup and stakes, 20–69)**: *"You see, in 1983, CBS launched Press Your Luck. Lights jumped around a giant board. Press your button, the light stops, and you win cash, or a cartoon Whammy steals everything. The show's creator asked for more light patterns. CBS gave him five. He warned them someone could memorise that."*
- **0:19–0:23 (Mockery, 70–85)**: *"A network man scoffed. We should be so lucky to have viewers who care that much."*
- **0:23–0:34 (The odd act, 86–124)**: *"In Ohio, Michael Larson drove an ice-cream truck, and every winter he was out of work. So he bought a VCR. He taped the show, and played it back. Pause. Play. Pause. In May 1984, he flew to Hollywood."*
- **0:34–0:36 (False alarm, 125–132)**: *"On his first spin, he hit a Whammy."*
- **0:36–0:43 (Escalation, 133–155)**: *"Then, in round two, he hit square four. Then square eight. Twenty-nine times in a row. The half-hour taping ran on and on."*
- **0:43–0:50 (Twist: the network sees it, 156–181)**: *"In the control room, the creator said, He's done it. A CBS boss said something was very wrong. He won a hundred and ten thousand dollars."*
- **0:50–0:58 (Mechanism reveal, 182–211)**: *"Here is the trick. The lights were never random. They ran in five fixed paths, and two squares always paid cash plus another spin. He just knew when to press."*
- **0:58–1:01 (Aftermath, 212–221)**: *"CBS lawyers hunted for a broken rule. There wasn't one."*
- **1:01–1:03 (Last line, 222–229)**: *"He never pressed his luck. He memorised it."*

### 6) ENDING
- **Last Line**: *"He never pressed his luck. He memorised it."* (8 words)
- **Type**: a pun on the show's name that flips the hook: what looked like luck was homework. No call to action, no outro.

### 7) LENGTH & PACING
- **Length**: 229 words, about 63.0 s at 218 wpm, so about 63.5 s of video.
- **Pacing**: 33 sentences, the longest 19 words; a new beat every 2 to 4 s. The doubter lands at word 70 (0:19) and the network comes back at words 156–173 (0:43–0:48).

### 8) WHY IT HOLDS ATTENTION
1. **An impossible streak in the first line**: 29 in a row on a game "of luck" makes the viewer wait for the catch.
2. **The warning is real**: the show's creator said someone would memorise the board, and the network brushed it off; the viewer knows the ending before CBS does.
3. **An underdog with a VCR** against a TV network: the pause button is the weapon, and everybody has pressed one.
4. **One clear cutaway**: five glowing paths behind the board; nothing to explain twice.

### 9) FACT NOTES
Researched 2026-11-26. Pages fetched: Wikipedia (Michael Larson; Press Your Luck scandal; Press Your Luck), Adam Nedeff for The Strong National Museum of Play (researcher for the National Archives of Game Show History), Mental Floss (Chris Higgins, 2013). Snopes returned HTTP 402 and was not read.

**Fact map**

| Claim in the script | Status | Sources |
|---|---|---|
| Press Your Luck premiered on CBS in 1983 (19 September 1983) | Confirmed | [Wikipedia, Press Your Luck](https://en.wikipedia.org/wiki/Press_Your_Luck) |
| A light runs round the board; the player hits a buzzer to stop it and takes the space; a Whammy, a red cartoon creature, resets the total to zero | Confirmed | [Wikipedia, Press Your Luck](https://en.wikipedia.org/wiki/Press_Your_Luck) |
| The creator (Bill Carruthers) wanted more patterns (twelve); CBS gave him five, saying there was no money for more | Confirmed (one detailed source) | [Nedeff, Museum of Play](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/); five patterns also in [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson) |
| Carruthers warned that with five patterns "a contestant memorizes the board"; a network staffer replied "We should be so lucky if we get viewers who care about this show enough to watch it every day" | Confirmed (one source; wording shortened in the script) | [Nedeff, Museum of Play](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/) |
| Larson lived in Ohio (born Lebanon, Ohio) and drove an ice-cream truck (Mister Softee); out of work each autumn and winter | Confirmed | [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson); [Nedeff](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/); [Mental Floss](https://www.mentalfloss.com/article/28588/man-who-pressed-his-luckand-won) |
| He bought a VCR, taped the show and studied it with the pause button | Confirmed | [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson); [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal); [Mental Floss](https://www.mentalfloss.com/article/28588/man-who-pressed-his-luckand-won) |
| Audition in Hollywood in May 1984; episode taped 19 May 1984 | Confirmed | [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson); [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal) |
| His first spin hit a Whammy (square 17) | Confirmed | [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson); [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal) |
| In round two he hit squares 4 and 8 for 29 consecutive spins (spins 16 to 44) | Confirmed | [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson); [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal) |
| The 30-minute show was nearing the 45-minute mark | Confirmed | [Nedeff](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/) |
| In the control room Carruthers said "He's done it." | Confirmed | [Nedeff](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/) |
| CBS daytime head Michael Brockman: "Something was very wrong." | Confirmed (quoted later, in interview) | [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal) |
| Total $110,237 in cash and prizes | Confirmed, all sources | [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson); [Mental Floss](https://www.mentalfloss.com/article/28588/man-who-pressed-his-luckand-won); [Nedeff](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/) |
| Five fixed patterns; squares 4 and 8 always held cash and an extra spin | Confirmed | [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson); [Mental Floss](https://www.mentalfloss.com/article/28588/man-who-pressed-his-luckand-won) |
| Executives and lawyers looked for a rule to disqualify him and found none; CBS paid (mailed a cheque weeks later) | Confirmed | [Nedeff](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/); [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal) |

**Left out on purpose**
- How many patterns CBS added afterwards: 27 (Wikipedia) against 20 (Nedeff). The script does not say.
- Whether CBS at first refused to pay: Mental Floss says producers "initially tried to avoid paying him"; Wikipedia says only that Standards and Practices thought he cheated and the cheque came weeks later. The script says only that lawyers looked for a broken rule.
- How long he studied: six weeks (Mental Floss), several months (Wikipedia), six months (one other article in search). No time span in the script.
- "45 times": the card's hook number. He hit the bonus squares on 29 consecutive spins and missed on spin 45 of 47, so the script uses 29.
- His later life: the $1 bills stolen at a party, the fraud charge in 1995, his death in 1999. None of it is needed and it darkens the ending.
- Tax paid ($28,000 or $35,000; sources differ).

**Wording to watch**
- "every time" in the hook refers to the 29 consecutive spins named in the same sentence, not his whole game.
- "A network man scoffed" and his line: the speaker is an unnamed CBS staffer and the line is shortened from Nedeff's quotation; "scoffed" is our word for "dismissed the concern". The warning and reply came before the show launched, so the script tells them before Larson appears.
- "every winter he was out of work": sources say autumn and winter.
- "The lights were never random": they followed five preset sequences; "never random" is the plain-words version.
- "He just knew when to press": the sources say he memorised the patterns and the timing; that he also earned his spins by answering trivia is left out.
- "A CBS boss said something was very wrong": Brockman's words, said in a later interview, placed at the moment of taping.
- "He won a hundred and ten thousand dollars": the total of cash and prizes, rounded down from $110,237.

### 10) FULL SCRIPT
An ice-cream man pressed a game show button twenty-nine times in a row, and hit the money every time. You see, in 1983, CBS launched Press Your Luck. Lights jumped around a giant board. Press your button, the light stops, and you win cash, or a cartoon Whammy steals everything. The show's creator asked for more light patterns. CBS gave him five. He warned them someone could memorise that. A network man scoffed. We should be so lucky to have viewers who care that much. In Ohio, Michael Larson drove an ice-cream truck, and every winter he was out of work. So he bought a VCR. He taped the show, and played it back. Pause. Play. Pause. In May 1984, he flew to Hollywood. On his first spin, he hit a Whammy. Then, in round two, he hit square four. Then square eight. Twenty-nine times in a row. The half-hour taping ran on and on. In the control room, the creator said, He's done it. A CBS boss said something was very wrong. He won a hundred and ten thousand dollars. Here is the trick. The lights were never random. They ran in five fixed paths, and two squares always paid cash plus another spin. He just knew when to press. CBS lawyers hunted for a broken rule. There wasn't one. He never pressed his luck. He memorised it.

### 11) SCORES
**Rubric** (100 points, from `virality_evidence_and_taken_stories.md`):

| # | Trait | Points | Reason |
|---|---|---|---|
| 1 | Person in trouble with a doubter | 20/20 | A named underdog does an odd thing; a real network staffer brushes off the warning; CBS is proven wrong. |
| 2 | One-line baffling act | 15/15 | "Pressed a game show button twenty-nine times in a row" is concrete and sounds impossible. |
| 3 | Drawable physical mechanism | 12/15 | Five light paths behind a board is one picture, but it is a programmed sequence rather than a physical force. |
| 4 | Disaster or payoff on screen | 6/10 | A visible streak and a stunned control room; nothing breaks, the loss is money. |
| 5 | Category fit | 8/10 | Hidden system beaten by one person, with a mechanism. |
| 6 | True and checkable | 8/8 | Core facts agree across sources; the disputed numbers are left out. |
| 7 | Title pattern | 6/7 | "The Man Who..." is the proven "The [thing] Who" pattern, under 50 characters. |
| 8 | Stakes in five seconds | 3/5 | A fortune is at stake for a man with no winter job; nobody's life is at risk. |
| 9 | Not taken, not crowded | 2/5 | Not on the exclusion list, but well told: The Infographics Show 2.67M, episode uploads over 1M. |
| 10 | Reason to comment | 3/5 | "I'd have done that", "game shows are rigged" arguments; no national habit. |
| | **Total** | **83/100** | |

**Script score against Ricks Clips: 8/10.** Real doubter, real warning, a clean streak and a one-picture reveal. What keeps it from 10: there is no physical disaster at the 45-second mark (the payoff is a number on a scoreboard), and the story is already well known on YouTube.

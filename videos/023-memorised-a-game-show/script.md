# The Man Who Memorised a Game Show

Factwist video 023. Format: the hidden system (a "random" board that was not random) beaten by one person, with a real doubter. Hook formula: the baffling act ("An ice-cream man pressed a game show button twenty-nine times in a row"); "You see," opens the setup. 229 words (`voiceover.txt`, locked). Title is 33 characters.

Narration: the locked Fenrir style (preset `fenrir`), one request, made 2026-11-27: 61.24 s from first word to last (about 224 wpm). Video length 61.87 s (1856 frames at 30 fps). `timing.json` was filled with `python videos/023-memorised-a-game-show/wordmap.py --real` (word numbers aligned to `sentence_times.json`; the transcriber writes "ice cream", "half hour", "Here's", "The CBS boss" and "$110,000", spelling and transcription only as checked by the orchestrator). Phase 1 was built on estimates at 218 wpm and retimed.

Status: picture and cue sheet done on the real times; full render queued centrally.

The set is our own invented game show: a tall board of sixteen glossy tiles with chasing bulbs, three podiums with red buttons and LED scores, and our own cartoon thief creature (a purple bandit that springs out of a lose tile on a coil). Nothing copies the real show's logo, set, Whammy character or name styling. The show's name appears only as plain text in one pill ("PRESS YOUR LUCK, 1983").

## Beats (real times from `sentence_times.json`)

| Beat | Time (s) | Line | Flight |
|---|---|---|---|
| Hook | 0.00 to 5.30 | An ice-cream man pressed a game show button twenty-nine times in a row, and hit the money every time. | 1 studio, the streak (flash-forward) |
| Setup | 5.62 to 14.42 | You see, in 1983, CBS launched Press Your Luck. Lights jumped around a giant board. Press your button, the light stops, and you win cash, or a cartoon Whammy steals everything. | 2 studio, 1983 |
| Stakes, warning | 14.80 to 19.52 | The show's creator asked for more light patterns. CBS gave him five. He warned them someone could memorise that. | 3 office |
| Mockery | 19.68 to 22.90 | A network man scoffed. We should be so lucky to have viewers who care that much. | 3 office |
| The odd act | 23.16 to 26.86 | In Ohio, Michael Larson drove an ice-cream truck, and every winter he was out of work. | 4 Ohio street |
| The odd act | 27.14 to 30.72 | So he bought a VCR. He taped the show, and played it back. Pause. Play. Pause. | 5 den |
| False alarm, escalation | 30.86 to 41.78 | In May 1984, he flew to Hollywood. On his first spin, he hit a Whammy. Then, in round two, he hit square four. Then square eight. Twenty-nine times in a row. The half-hour taping ran on and on. | 6 studio, May 1984 |
| Twist | 42.10 to 48.88 | In the control room, the creator said, He's done it. A CBS boss said something was very wrong. He won a hundred and ten thousand dollars. | 7 control room |
| Mechanism reveal | 49.40 to 56.78 | Here is the trick. The lights were never random. They ran in five fixed paths, and two squares always paid cash plus another spin. He just knew when to press. | 8 reveal |
| Aftermath | 57.08 to 59.38 | CBS lawyers hunted for a broken rule. There wasn't one. | 9 office, the lawyers |
| Last line | 59.52 to 61.24 | He never pressed his luck. He memorised it. | 10 studio |

## Rulebook check

- Hook: 19 words, a concrete baffling act, first word at 0.0 s, no intro. "You see," opens the setup (5.62 s).
- Doubter: the real network staffer's line (19.7 to 22.9 s), after the creator's real warning.
- False alarm: his first spin is a thief (34.0 s). Escalation: 4, 8, 29 in a row, the taping running long. Twist at 42.1 to 48.9 s (the control room, the total).
- Mechanism reveal in the last quarter (49.4 to 56.8 s of 61.9): five fixed paths, squares 4 and 8.
- Last line: 8 words, a punchline on the show's name. No outro, no call to action.
- 229 words (target 210 to 230), 61.9 s of video (target 55 to 70).
- 10 place visits (target 6 to 10), 9 joins: flash, whip, whip, cut, flash, whip, flash, whip, whip.
- Title: "The Man Who Memorised a Game Show", 33 characters.

## Fact map

Checked 2026-11-26 (copied from `facts.md`). Pages fetched: Wikipedia (Michael Larson; Press Your Luck scandal), Adam Nedeff for The Strong National Museum of Play (two articles), Mental Floss (two articles), Biography.com, Damn Interesting, The A.V. Club. Verdict: OK as written; no locked word is wrong.

| Claim in the script | Status | Sources |
|---|---|---|
| Hook: he pressed the button 29 times in a row and hit the money every time | Confirmed | From spin 16 to spin 44 he hit only squares 4 and 8, 29 spins in a row, and both squares always held cash plus a spin: [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal); [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson). Nedeff has him "about to take his 30th spin" as the taping ran long: [Museum of Play](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/). Other counts measure other things (see "Left out on purpose") |
| CBS launched Press Your Luck in 1983 | Confirmed | It premiered on Monday 19 September 1983: [Museum of Play, "48 hours"](https://www.museumofplay.org/blog/48-hours-that-changed-the-game-show-landscape-40-years-later/); [Wikipedia, Press Your Luck](https://en.wikipedia.org/wiki/Press_Your_Luck); [Mental Floss, 11 facts](https://www.mentalfloss.com/article/76656/11-whammy-free-facts-about-press-your-luck) (1983 to 1986) |
| Lights jumped around a giant board; you stop the light with your button; you win cash, or a cartoon Whammy takes everything | Confirmed (simplified) | 18 squares held cash, trips and other prizes, and the animated Whammy "erased all of their money": [Mental Floss, 11 facts](https://www.mentalfloss.com/article/76656/11-whammy-free-facts-about-press-your-luck); [Wikipedia, Press Your Luck](https://en.wikipedia.org/wiki/Press_Your_Luck) |
| The show's creator asked for more light patterns; CBS gave him five | Confirmed | Carruthers asked for a 12-pattern system and got five; CBS said "We just don't have the money for it": [Museum of Play](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/). Five patterns were "a holdover from the pilot episode's limited budget": [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal). Carruthers is named as creator in both Nedeff articles; he co-created the show with Jan McCormack |
| He warned them someone could memorise that | Confirmed | "we're going to have a situation where a contestant memorizes the board": [Museum of Play](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/) |
| A network man scoffed: "We should be so lucky to have viewers who care that much" | Confirmed (real line, shortened; one source) | An unnamed staffer replied "We should be so lucky if we get viewers who care about this show enough to watch it every day": [Museum of Play](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/). Only Nedeff has it |
| Michael Larson, in Ohio, drove an ice-cream truck | Confirmed | Born in Lebanon, Ohio: [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson); [Biography.com](https://www.biography.com/history-culture/a64341652/michael-larson-press-your-luck-scandal). Mister Softee truck in summer: [Damn Interesting](https://www.damninteresting.com/who-wants-to-be-a-thousandaire/). "the better part of ten years driving an ice cream truck": [Museum of Play](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/) |
| Every winter he was out of work | Confirmed | "rendered unemployed every year when autumn and winter struck Ohio": [Museum of Play](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/); summers only, per [Damn Interesting](https://www.damninteresting.com/who-wants-to-be-a-thousandaire/) |
| He bought a VCR, taped the show and played it back, pausing | Confirmed | [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson) (practised timing with the pause button); [A.V. Club](https://www.avclub.com/when-an-unemployed-ice-cream-truck-driver-whammied-pres-1798238679) ("He bought a VCR"); [Damn Interesting](https://www.damninteresting.com/who-wants-to-be-a-thousandaire/); [Mental Floss](https://www.mentalfloss.com/article/28588/man-who-pressed-his-luckand-won) |
| In May 1984 he flew to Hollywood | Confirmed | Flew to Los Angeles in May 1984 and auditioned; taped 19 May 1984: [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson). "On the 19th of May 1984, at CBS Television City in Hollywood": [Damn Interesting](https://www.damninteresting.com/who-wants-to-be-a-thousandaire/); "flew to Hollywood": [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal) |
| On his first spin he hit a Whammy | Confirmed | First spin (in round one) stopped on square 17, a Whammy: [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson); [Damn Interesting](https://www.damninteresting.com/who-wants-to-be-a-thousandaire/); [Biography.com](https://www.biography.com/history-culture/a64341652/michael-larson-press-your-luck-scandal); [Mental Floss, 11 facts](https://www.mentalfloss.com/article/76656/11-whammy-free-facts-about-press-your-luck) |
| In round two he hit square four, then square eight, 29 times in a row | Confirmed | [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal); [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson); #4 and #8 never held Whammies: [Damn Interesting](https://www.damninteresting.com/who-wants-to-be-a-thousandaire/) |
| The half-hour taping ran on and on | Confirmed | "The taping for this 30-minute game show was approaching the 45-minute mark": [Museum of Play](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/). Aired as two parts, 8 and 11 June 1984: [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal); [A.V. Club](https://www.avclub.com/when-an-unemployed-ice-cream-truck-driver-whammied-pres-1798238679) |
| In the control room the creator said "He's done it." | Confirmed (one source) | Carruthers, his own director, watched from the control room, pulled off his headset and said "He's done it": [Museum of Play](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/) |
| A CBS boss said something was very wrong | Confirmed (said later) | Michael Brockman, CBS head of daytime, to TV Guide in 1994: "Something was very wrong": [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal); [Damn Interesting](https://www.damninteresting.com/who-wants-to-be-a-thousandaire/). Booth operators called him during the taping |
| He won a hundred and ten thousand dollars | Confirmed (rounded) | $110,237 in cash and prizes, "almost entirely cash", in every source: [Museum of Play](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/); [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson); [Mental Floss](https://www.mentalfloss.com/article/28588/man-who-pressed-his-luckand-won); [Biography.com](https://www.biography.com/history-culture/a64341652/michael-larson-press-your-luck-scandal) |
| The lights were never random; five fixed paths | Confirmed | "five predictable patterns": [Mental Floss](https://www.mentalfloss.com/article/28588/man-who-pressed-his-luckand-won); "always followed one of five lengthy sequences": [Damn Interesting](https://www.damninteresting.com/who-wants-to-be-a-thousandaire/); [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson). Biography.com says "six sequences" (outlier) |
| Two squares always paid cash plus another spin | Confirmed | "the fourth and eighth squares always contained cash and an extra spin": [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal); [Wikipedia, Larson](https://en.wikipedia.org/wiki/Michael_Larson). In his spin table neither square is marked as a prize square |
| CBS lawyers hunted for a broken rule; there wasn't one | Confirmed | "CBS executives and lawyers desperately searched ... wanted to find a rule to say that he wasn't entitled to the winnings"; producer Robert Noah: "nowhere in the rules did it say that you couldn't pay attention": [Museum of Play](https://www.museumofplay.org/blog/luckiest-man-in-game-shows/). No rule broken; cheque mailed weeks later: [Wikipedia, scandal](https://en.wikipedia.org/wiki/Press_Your_Luck_scandal); [Damn Interesting](https://www.damninteresting.com/who-wants-to-be-a-thousandaire/); [Biography.com](https://www.biography.com/history-culture/a64341652/michael-larson-press-your-luck-scandal) |

## Left out on purpose

- **Other streak counts.** Mental Floss gives "46 Whammy-free spins" after the first-spin Whammy. Damn Interesting gives "36 consecutive spins" in its intro and "40th spin" in its body. A Wikipedia-derived page says 40 Whammy-free spins, 37 of them for cash. All of these count something other than the 29 spins on squares 4 and 8, so the script keeps to 29, the number tied to the two squares. Total spins was 47.
- **Patterns added afterwards:** 20 (Nedeff) against 27 (Wikipedia).
- **Number of patterns:** five in nearly every source; Biography.com says six. The script says five.
- **How long he studied:** six weeks (Mental Floss), months (Wikipedia, Mental Floss "11 facts"), six months (Biography.com).
- **Whether CBS first refused to pay:** Mental Floss says producers "initially tried to avoid paying him"; the others say only that a cheque came weeks later.
- **Tax:** $28,000 or $35,000.
- **His unemployment scheme** (a fake business under a relative's name so he could lay himself off) and his later life (stolen cash, fraud, death in 1999).

## Wording to watch

- **"hit the money every time"**: true of the 29 spins on squares 4 and 8, each cash plus a spin. It is not true of his whole game: his first spin was a Whammy, which the script itself says.
- **"you win cash, or a cartoon Whammy steals everything"**: the board also held trips, cars and other prizes, so this is a simplification.
- **"The show's creator"**: Bill Carruthers, co-creator with Jan McCormack, also executive producer and director. Fine as "the creator" since the warning and "He's done it" are both his.
- **"CBS gave him five"**: CBS on budget grounds (Nedeff). Wikipedia says only "the pilot's limited budget"; nobody says the board builders chose it.
- **"A network man scoffed" and his line**: the real speaker is an unnamed staffer (gender not given, so "man" is our word). The line is shortened from the real quotation and keeps its meaning. The exchange happened at the pilot stage, before the series launched.
- **"every winter he was out of work"**: sources say autumn and winter.
- **"flew to Hollywood"**: Television City is in the Fairfax district of Los Angeles. Damn Interesting and Wikipedia both call it Hollywood, and this is the usual industry shorthand. Acceptable.
- **"On his first spin, he hit a Whammy"**: this was in round one. "Then, in round two" follows correctly.
- **"The half-hour taping ran on and on"**: it ran close to 45 minutes and aired as two episodes.
- **"A CBS boss said something was very wrong"**: these are Michael Brockman's real words, but he said them to TV Guide in 1994. The script places them at the taping. The wording "said" does not claim he said them in the control room, so it is acceptable. Do not put the line in a speech bubble on screen at the taping.
- **"He's done it"**: real, from a single source (Nedeff, a researcher for the National Archives of Game Show History).
- **"He won a hundred and ten thousand dollars"**: this is cash and prizes, rounded down from $110,237, and almost all of it was cash.
- **"The lights were never random"**: plain words for "five preset sequences".
- **"He just knew when to press"**: he also had to earn spins by answering trivia. Left out.
- **"CBS lawyers hunted for a broken rule"**: Nedeff says "executives and lawyers".
- **Last line, "He never pressed his luck. He memorised it."**: a punchline, not a factual claim.

### On screen, not in the words

- The creator's chart says "WE NEED 12" (Nedeff: he asked for a 12-pattern system and got five).
- The podium scores in the hook and the streak are set dressing; only the final `$110,237` is the real figure. The tape counter runs to about 0:44 (the taping neared the 45-minute mark).
- The board is ours: sixteen tiles with our own values and numbering (the real board had 18 squares and changing values). Squares 4 and 8 are numbered to match the story's words.
- The CBS boss in the control room frowns and shakes his head but has no speech bubble and no mouth movement: Brockman said "something was very wrong" to TV Guide in 1994, not at the taping.
- The reveal's five coloured paths are a picture of "five fixed sequences", not the real sequences; its Larson presses without looking as a picture of "he just knew when to press".
- The real show's name appears once, as plain pill text; no logo, set design, Whammy character or name styling of the real show is used. Our thief creature is our own.

## Cards (one per place visit; times as first built on estimates, CUT now in `timing.json`)

### 1. Studio, the hook (0 to 5.11 s, `cut`)
- Purpose: the impossible streak, in the first frame.
- Hero prop: the board: 16 glossy tiles (rounded navy rims, printed faces, brass bars that glow when lit, corner bolts), a chasing marquee of bulbs in brass sockets, red-and-white pillars with brass balls, a purple crest with a brass star, a centre panel with our gold star emblem, a steel plinth with a red band. Plus the podiums: LED score, name card, star panel, base bulbs, red dome button in a brass ring, gooseneck mic.
- Acting: Larson (blue shirt) presses on a rhythm from 0.6 s (eight presses); each press stops the light on 4, then 8; his score climbs; he watches the board, then looks at us, smug, on "money". The audience cheers on "twenty-nine"; the other two contestants gasp.
- Flight: starts on the board's right column (tiles 4 to 8) as the light stops, then glides across the stage and down to Larson's face and button, ending about 5 m from him.
- Dressing: foreground podium and riser with bulbs; midground the other podiums and a floor monitor; background the audience bleachers, the APPLAUSE sign, trusses, can lights and beams, the starry cyclorama and curtains.
- Light: STUDIO (dark navy, warm key from the front); a light over his podium flares at every stop.
- Labels: `29 IN A ROW` (tick) on "twenty-nine".

### 2. Studio, 1983 (5.11 to 13.64 s, `flash`: the time jumps back)
- Purpose: how the game works.
- Acting: the host waves and talks ("You see... Press Your Luck"), then points at the board; Doris (front podium) presses on "button", the light stops on $2,000 on "stops", she cheers on "win"; she presses again, the light stops on tile 10, our thief springs out on its coil on "Whammy", her score drops to $0, she gasps; the audience cheers, then gasps.
- Flight: a high wide from the front left (board near, podiums and audience far), into the board as the light jumps, round to Doris at her podium, then down to tile 10 and the thief.
- Labels: `PRESS YOUR LUCK, 1983` over the board; `$0` (x) beside the thief on "steals".
- Same place twice in a row: the time jumps from May 1984 back to 1983, so the join is a flash and the contestants change.

### 3. Office, 1983 (13.64 to 23.27 s, `whip`)
- Purpose: the warning and the mockery.
- Hero prop: the pattern box (beige case, 12 numbered lamps in steel rings, two dials, a label, a cable) and the creator's chart "LIGHT PATTERNS / WE NEED 12" on an easel.
- Acting: the creator (grey hair, glasses, brown suit) points at his chart and talks on "asked"; the network man (navy suit, seated) taps the box on "five" and only five lamps light; the creator points at the box, worried, and talks on "warned... memorise that"; the network man laughs on "scoffed", then talks, smug, and shrugs on "lucky"; a second suit by the window laughs and nods; the creator shakes his head.
- Flight: from the creator at his easel, across to the box on the desk, back to the creator's face, over to the network man.
- Dressing: desk with lamp, phone, in-tray, papers, cup, ashtray, nameplate; credenza with three TVs; bookcase, two filing cabinets, trophy, water cooler, plant, coat stand, clock, framed pictures, a "FALL 1983" poster, rug, side chair, window with a city behind.
- Light: OFFICE (warm room, key from the front left).
- Labels: `ONLY 5 PATTERNS` on "five".

### 4. Ohio street (23.27 to 27.67 s, `whip`)
- Purpose: who he is.
- Hero prop: the ice-cream truck: pink box, mint cab and band, chrome bumpers and grille, glass headlights, wheels with hubcaps in chrome arches, mirrors, a brass bell, a loudspeaker horn, a striped awning, a menu board, a closed shutter with a CLOSED FOR WINTER sign, painted stars, a giant cone on the roof, snow caps.
- Acting: Larson (red shirt, blue cap, scarf) walks down from his house to the truck, pats it on "truck", looks up at the snow on "winter" (sad), shrugs at us on "out of work".
- Flight: a high wide of the street, houses and the truck, descending to Larson by the truck.
- Dressing: three houses with glowing windows and chimney smoke, bare trees, picket fences, mailbox, hydrant, snowman, street lamp, power line, a parked car under snow, snow banks, falling snow.
- Light: WINTER (overcast, cool).
- Labels: `OHIO` over his house; `OUT OF WORK` (x) on "out of work".

### 5. Den (27.67 to 32.08 s, `cut`)
- Purpose: the method.
- Hero prop: the TV (wood cabinet, screen showing our board, dials, speaker grille, badge, rabbit-ear aerial) and the VCR under it (tape flap, buttons, LED display 12:00 / REC / PLAY / PAUSE, red REC lamp), with the VCR's open box on the floor.
- Acting: Larson (flannel shirt) on a floor cushion with a remote and a pencil, a notebook of square numbers on his knees; he aims the remote on "taped" and "played"; on Pause, Play, Pause he jabs the remote and writes.
- Flight: in front of the TV and VCR (the clock blinking 12:00, then REC, then PLAY), then round past the TV's side to his face.
- Dressing: couch, floor lamp, side table and mug, shelf of tapes, globe, notebooks, rug, cables, pictures, 1984 calendar, plant, panelled walls, the window with his truck under snow outside.
- Light: DEN (warm light from above) plus the TV's blue light, which stops flickering while paused.
- Labels: `VCR` on "VCR"; `PAUSE`, `PLAY`, `PAUSE` on their words.

### 6. Studio, May 1984 (32.08 to 42.54 s, `flash`)
- Purpose: the false alarm, then the streak.
- Acting: Larson walks on from behind the middle podium, waving, and takes the front podium; presses; the light stops on tile 6 and the thief springs out on "Whammy"; he flinches, worried. Round two: square 4 on "four", square 8 on "eight", then a press every 0.47 s; he looks at us, smug, on "twenty-nine"; the others gasp and facepalm; the host points at him, then looks at the tape counter and shrugs on "ran on and on"; the counter runs from 0:26 to 0:44.
- Flight: Larson walking in, his face as he presses, up to the thief on tile 6, out to the right column for 4 and 8, back to his face, then up past him to the TAPE TIME counter.
- Labels: `MAY 1984`; `SQUARE 4`, `SQUARE 8` (tick) on their tiles; `29 IN A ROW`.

### 7. Control room (42.54 to 49.69 s, `whip`)
- Purpose: the network sees it.
- Hero prop: the consoles (sloped tops with rows of coloured buttons, faders, lamps, a talkback mic) and the monitor wall (a big CRT with the total, five smaller ones), reel-to-reel machines with turning reels, an equipment rack, ON AIR signs; the studio below seen through the glass (a copy of the board, still stopping on 4 and 8).
- Acting: the creator (headset on) pulls the headset off and talks on "He's done it"; two technicians gasp and stare; the CBS boss behind them frowns and shakes his head on "very wrong" (no line on screen); everyone turns to the monitor wall on "won".
- Flight: from outside the booth glass (their faces lit), in through the glass to the creator, over to the boss, then to the monitor wall.
- Labels: `$110,237` (tick) on "hundred".

### 8. Reveal (49.69 to 57.95 s, `flash`)
- Purpose: the mechanism.
- Built cutaway: the board on a round plinth with its frame turned to cyan x-ray and its tiles solid; the lit tile hops and draws its trail; five coloured glowing paths arc from tile to tile, each with a running puck; squares 4 and 8 push forward with gold rings and a spinning coin each; Larson at a podium in front presses without looking and square 4 lights, with sparks.
- Flight: a full front view of the board, orbiting right to show the depth of the arcs, to the right column (4 and 8), down to Larson.
- Light: a dark showroom, cool key, strong bloom.
- Labels: `NOT RANDOM` (x) on "never"; `5 FIXED PATHS` on "five"; `SQUARE 4`, `SQUARE 8` (tick) on "two squares"; `CASH + SPIN` on "cash".

### 9. Office, the lawyers (57.95 to 60.70 s, `whip`)
- Purpose: no rule broken.
- Acting: a seated lawyer turns pages of the big rulebook on "hunted"; a standing lawyer runs her finger down it; both shrug at us, deadpan, on "wasn't".
- Labels: `NO RULE BROKEN` (tick) on "wasn't".
- The office again: weeks later, different people, the rulebook and law books instead of the pattern box (a join hides the change).

### 10. Studio, the last line (60.70 to end, `whip`)
- Acting: Larson at his podium showing `$110,237`, confetti falling, the audience and host cheering; he shrugs on "pressed his luck", points at us on "memorised", nods.
- Flight: a slow push in to his face.

## Contact fixes (2026-11-29)

The user saw Larson's legs behind the truck's wheel: his walk went in a straight line through the truck body, and he stepped out of its side. He now walks down the drive, round the back of the truck and along its side, stops 0.26 m nearer the truck and pats its mint band within reach. The executive taps the near side of the pattern box (the far side was out of reach); the creator takes the headset off by its ear cup. Seated legs and hands (office, den, control room, lawyers) are handled by the engine's contact solver (`@kit/actor/contact.js`). Still open: the studio crowd sits 46 cm above the risers with no bench under it (hidden behind the barrier in every shot).

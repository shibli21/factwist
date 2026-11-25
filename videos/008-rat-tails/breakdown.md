### 1) TITLE-TOPIC
**"The City That Paid for Dead Rats"**: The 1902 Great Hanoi Rat Hunt: rats climbed out of French toilets, sewer crews killed thousands a day and struck, and a one-cent bounty paid per tail led hunters to cut tails off live rats and let them breed; plague broke out anyway in 1903.

Script version 2 (rewrite of 2026-11-26), in `voiceover.v2.txt`. The words in `voiceover.txt` stay as they are, because they match the finished `out/final.mp4`. This plan is for a remake in the current look.

### 2) VISUAL STYLE
- **Medium**: Glossy Toy 3D world (physically lit, no outlines) with flat two-tone stickmen in near-black ink, per `docs/house-style.md`.
- Glossy Toy: a French colonial street of pale villas with a gleaming tiled bathroom, over a cutaway of brick sewers; a bounty counter with a jar of tails.
- Palette: cream villas, green shutters, white porcelain, wet brown sewers, lantern yellow.
- Camera: a flight from the bathroom down the toilet pipe into the sewer, back up through a manhole to the counter; the twist is a low shot at rat height as tailless rats run past the official's shoes.
- Labels: `HANOI 1902`, `PLAGUE`, `20,000 IN ONE DAY`, `ON STRIKE`, `1 CENT PER TAIL`, `1903`.
- **Captions Style**: Poppins ExtraBold, sentence case, 1 to 2 words, white with a black outline, 69% down.
- **Seconds Per Shot**: one continuous flight per place, a new beat in view every 1.5 to 4 s, joins only between places (10 beats).

### 3) AUDIO
- **Narrator**: the channel's Fenrir style (preset `fenrir` in `engine/tools/voices.json`): Gemini Fenrir with a fast, playful storyteller direction, raised one semitone, every pause cut to 0.06 s. Built as `audio/voiceover.v2.wav` from `audio/voiceover.v2.raw.wav` by `python engine/tools/narrate.py 008-rat-tails --version v2`. Measured 189 Hz median pitch, 179 Hz spread, 220 wpm.
- **Character Voices**: none separate; the direction asks for a gruff, amused old-man voice on the rat catcher's line.
- **Music**: `music/bgm-decisions.mp3` suspense bed from the first second, about -24 dB, rising to about -17 at the disaster beat, back to -24 under the reveal.
- **SFX**: A toilet lid rattling and a scream, dripping sewer, wading splashes, scurrying claws, tools thrown down for the strike, coins on the counter, the old catcher's laugh, tiny footsteps on cobbles, a sign taken down, a low bell for the plague.

### 4) HOOK
- **First 5s Spoken**: *"The city paid a cent for every rat tail, and ended up with more rats...."*
- **Formula**: the baffling act; "You see," opens the setup.

### 5) BEATS
- **0:00–0:04 (Hook)**: *"The city paid a cent for every rat tail, and ended up with more rats."*
- **0:04–0:17 (Setup and stakes)**: *"You see, in 1902, Hanoi was ruled by France. The French had built a modern quarter, with flush toilets and miles of new sewers. Rats loved those sewers. They bred in the pipes, and climbed up out of the toilets in French homes. And rats carry plague."*
- **0:17–0:26 (First try)**: *"So the city sent Vietnamese workers down into the sewers to kill them. On one day in June, they killed more than twenty thousand. It wasn't enough. Wading through filth, the workers went on strike."*
- **0:26–0:34 (The clever idea)**: *"So an official had a clever idea. Let the whole city hunt. One cent a rat. And to keep the bodies away, just bring in the tail."*
- **0:34–0:37 (Mockery)**: *"An old rat catcher laughed. You're paying for tails, sir. Not for rats."*
- **0:37–0:41 (False success)**: *"Tails poured in by the thousand. The official was delighted."*
- **0:41–0:45 (Twist)**: *"Then, one evening, a rat ran past his shoes. Alive. With no tail. Then another. And another."*
- **0:45–0:57 (Mechanism reveal)**: *"Here is what was happening. Hunters cut off the tail and let the rat go, so it could breed more rats, with more tails. Others smuggled rats in from the countryside. And outside town, people were breeding rats, just for their tails."*
- **0:57–0:59 (Aftermath)**: *"The city cancelled the reward. In 1903, plague broke out anyway."*
- **0:59–1:02 (Last line)**: *"Pay for tails, and you get tails."*

### 6) ENDING
- **Last Line**: *"Pay for tails, and you get tails."*
- **Type**: The doubter's warning comes back as the moral. No call to action, no outro.

### 7) LENGTH & PACING
- **Length**: 61.5 s of narration (the real take), so about 62 s of video. Beat times above are scaled to the take, not measured per word; use `sentence_times.v2.json` for exact times.
- **Pacing**: 224 spoken words at about 220 words per minute, no pauses.

### 8) WHY IT HOLDS ATTENTION
1. **A backfire in the first line:** paying to kill rats made more rats.
2. **Rats out of the toilet** is a physical, gross, unforgettable image in the first 15 seconds.
3. **The old catcher predicts the ending** at 0:40, so the last line lands as "he was right".
4. **Escalating failures** (the sewer crews, then the strike, then the bounty, then plague anyway), a new beat every 3 to 5 seconds.

### 9) FACT NOTES FOR VERSION 2
Every fact comes from the fact map in `script.md`. What is new, changed or dramatised:

- Final script, deep-checked 2026-11-26 against Wikipedia (Great Hanoi Rat Massacre), ScienceBlog (28 Oct 2026, summarising Vann 2003), Atlas Obscura and Saigoneer.
- "flush toilets": European residents had running water and flush toilets (ScienceBlog); Doumer wanted flushable toilets in French buildings (Wikipedia).
- "climbed up out of the toilets in French homes": Wikipedia, "out of the toilets in French houses".
- "Vietnamese workers... wading through filth": paid local crews moving through human waste (ScienceBlog; Vann).
- "more than twenty thousand" in one June day: 20,114 on 12 June (ScienceBlog, after Vann) or 20,112 on 21 June (Wikipedia). No date given.
- "went on strike": work stoppages in June and July 1902 (ScienceBlog); Wikipedia says the public bounty followed labour strikes.
- "to keep the bodies away, just bring in the tail": officials did not want carcasses brought in.
- The official, his walk and the old rat catcher's lines are dramatised. Paul Doumer is not named; his role in the bounty is disputed.
- "Hunters cut off the tail": sources disagree on whether it was the paid catchers or residents, so the script says "hunters".
- "smuggled rats in from the countryside": a black market moved rats in from elsewhere in northern Vietnam (Vann).
- "people were breeding rats, just for their tails": reported everywhere, but who found the farms and when is unclear (one summary ties it to a 1930 to 1931 municipal report Vann cites). The script does not say who found them.
- "In 1903, plague broke out anyway": 159 cases and 110 deaths among Vietnamese, 6 cases and 2 deaths among Europeans (ScienceBlog). The bounty cannot be shown to have caused it, and the script does not say it did.
- No total kill count (sources give hundreds of thousands to 55 million).

### 10) FULL SCRIPT (version 2)
The city paid a cent for every rat tail, and ended up with more rats. You see, in 1902, Hanoi was ruled by France. The French had built a modern quarter, with flush toilets and miles of new sewers. Rats loved those sewers. They bred in the pipes, and climbed up out of the toilets in French homes. And rats carry plague. So the city sent Vietnamese workers down into the sewers to kill them. On one day in June, they killed more than twenty thousand. It wasn't enough. Wading through filth, the workers went on strike. So an official had a clever idea. Let the whole city hunt. One cent a rat. And to keep the bodies away, just bring in the tail. An old rat catcher laughed. You're paying for tails, sir. Not for rats. Tails poured in by the thousand. The official was delighted. Then, one evening, a rat ran past his shoes. Alive. With no tail. Then another. And another. Here is what was happening. Hunters cut off the tail and let the rat go, so it could breed more rats, with more tails. Others smuggled rats in from the countryside. And outside town, people were breeding rats, just for their tails. The city cancelled the reward. In 1903, plague broke out anyway. Pay for tails, and you get tails.

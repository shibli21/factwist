# 033 loop script: The Water That Broke a Wall of Sand

Rewrite of `voiceover.txt` for a looping Short, written with the `writing-shorts-scripts` skill (write mode, steps 1 to 7). Nothing here is approved or narrated; `voiceover.txt`, `timing.json` and the build are unchanged. (033 has no narration yet, so adopting this costs no extra request.)

- **Promise:** how water hoses could break a fortress wall built to stop tanks.
- **Payoff (retellable):** sand only stands because each grain rests on the grains below, so the jets washed out the bottom of the wall, the sand above lost its support and fell, and the water carried that away too.

## 1. Voiceover

Egypt's army attacked a fortress wall with water hoses. You see, after the 1967 war, Israel held the east bank of the Suez Canal. Along the water's edge, it piled up a wall of sand. It lined almost the whole canal, steeper than most stairs. No tank could land there until the wall was breached. An Egyptian engineer, Baki Zaki Youssef, had an idea. He had worked on the Aswan High Dam. There, crews blasted hills of sand with Nile water until they collapsed. At a meeting, he said: do the same to the wall. The room went silent. Then an officer laughed. A hose against a fortress? But the top commanders approved it. In October 1973, Egyptian boats crossed the canal. Behind them came pumps on floating pontoons. The officer looked up at the wall. Go on, then. The pumps roared. Jets of water hit the bottom of the wall. The face cracked, slumped and slid into the canal. Gap after gap opened along the bank. Here is why. Sand stands up only because each grain rests on the grains below. The jets washed away the grains at the bottom first. The sand above lost its support and fell. Then the water carried the fallen sand away too. The wall was still just sand. Down the canal, another crew aimed its hose at the wall.

**226 words** (Python `split()`). **Estimated length: 61.2 s** = 226 / (222 / 60) = 61.1 s of speech (pauses cut to 0.06 s) + 0.1 s tail. At a slower 212 wpm take: about 64.1 s.

## 2. Beat table

Times are estimates at 222 wpm. Open loops: **Q1** how can water beat a fortress wall? **Q2** whose idea, and will anyone back it? **Q3** will it work on the day? **Q4** why does sand give way to water?

| Time (s) | Line | On screen | Loops |
|---|---|---|---|
| 0.0 to 2.4 | Egypt's army attacked a fortress wall with water hoses. | Canal. Frame 1: low over the water beside a pump pontoon, the crew swinging the brass monitor up at an intact stretch of the steep sand wall; the jet bursts out on "attacked" | opens Q1 |
| 2.4 to 9.5 | You see, after the 1967 war, Israel held the east bank of the Suez Canal. Along the water's edge, it piled up a wall of sand. | Canal: up over two soldiers with binoculars, across the water to the wall; pills AFTER 1967, EAST BANK | (because) |
| 9.5 to 14.9 | It lined almost the whole canal, steeper than most stairs. No tank could land there until the wall was breached. | Along the wall as it recedes; a staircase-angle guide line beside the face, the face steeper; a toy tank on a raft stops at the toe; pill STEEP SAND WALL | stakes; Q1 sharpened |
| 14.9 to 22.7 | An Egyptian engineer, Baki Zaki Youssef, had an idea. He had worked on the Aswan High Dam. There, crews blasted hills of sand with Nile water until they collapsed. | Aswan worksite: Youssef in a hard hat; the monitor washes the sand heap and its face slides on "collapsed"; pills BAKI ZAKI YOUSSEF, ASWAN HIGH DAM | opens Q2 (because) |
| 22.7 to 29.2 | At a meeting, he said: do the same to the wall. The room went silent. Then an officer laughed. A hose against a fortress? | Meeting room: Youssef points at the model wall; the officers freeze; the officer laughs and points at the jug, says his line | Q2 under attack (but) |
| 29.2 to 30.8 | But the top commanders approved it. | Commanders' room: the stamp comes down on the WATER folder; pill APPROVED | **re-hook (48%)**: reversal; closes Q2, opens Q3 |
| 30.8 to 37.6 | In October 1973, Egyptian boats crossed the canal. Behind them came pumps on floating pontoons. The officer looked up at the wall. Go on, then. | Canal 1973: boats reach the toe; the pontoons come in; the officer on the first pontoon looks up the face and says his line, arms folded | doubter doubles down (therefore, but) |
| 37.6 to 45.1 | The pumps roared. Jets of water hit the bottom of the wall. The face cracked, slumped and slid into the canal. Gap after gap opened along the bank. | Jets hit the toe; the lower face washes out; the upper face cracks and slides; the camera rises to see gaps along the bank; pill WATER CANNON | closes Q3; Q4 open (therefore) |
| 45.1 to 49.2 | Here is why. Sand stands up only because each grain rests on the grains below. | Reveal: a cut-open block of sand wall on the plinth, grains shown as gold beads stacked on each other; pill EACH GRAIN RESTS ON THE ONES BELOW | starts closing Q4 (because) |
| 49.2 to 56.5 | The jets washed away the grains at the bottom first. The sand above lost its support and fell. Then the water carried the fallen sand away too. | A jet washes beads out of the foot; an overhang forms; it slumps on "fell"; the flow carries the slumped beads off; pills BOTTOM WASHED OUT, NO SUPPORT | closes Q1 and Q4 |
| 56.5 to 58.1 | The wall was still just sand. | Canal: the officer at the open gap, looking into it | punchline |
| 58.1 to 61.1 | Down the canal, another crew aimed its hose at the wall. | The camera tracks along the bank past the gap to an intact stretch; a crew swings its monitor up; lands on frame 1's pose as the last word ends | seam |

## 3. Seam

- **Seam line:** "Down the canal, another crew aimed its hose at the wall." Read on into the opening: "...another crew aimed its hose at the wall. Egypt's army attacked a fortress wall with water hoses."
- **Loop type:** cycle (with the opening image staged inside the final place). Dozens of gaps were cut, so another crew starting on untouched wall is true, and the replay begins with that crew.
- **Shot note (frame seam):** the hook moves to the canal (the old flight 1 in the meeting room is no longer the opening). Frame 1 and the last frame are one image: low over the water beside a pump pontoon (drum floats, green engine, red pump, brass monitor), the crew swinging the monitor up at an intact stretch of steep sand wall, palms on the west bank behind the camera's shoulder, golden light, the jet not yet on. The final flight leaves the officer at the gap and tracks along the bank to this stretch, so the breach is out of frame and the wall in shot is intact, as in frame 1; it reaches flight 1's starting pose (position, look point, fov) on the last frame, moving at the speed and in the direction flight 1 starts with. The crew end in their frame-1 poses; the jet bursts out only after the cut, on "attacked". Everything that runs on t must match at the seam: the canal's water ripples, the engine's flywheel, the exhaust smoke, mist from other jets. Make them periodic with the video length, or start flight 1 with no other jets in view. No changed detail; the match must be exact.
- **Sound note:** first word at 0.0 s; the last word ends 0.1 s before the cut. The pump engine's idle under the last line runs on into frame 1 at the same level, and the jet's burst sits on "attacked" after the cut, never before it. Music at about -24 dB at both ends, no fade or sting; stretch the bed to a whole number of bars and cut on the bar line, with a 0.1 to 0.2 s constant-power crossfade. The canal water bed ends at its starting level.
- **Clashes with channel rules:** video length = narration + 0.5 s (`CLAUDE.md`, `narrate.py`) must become narration + 0.1 s; no final-second music fade. Both follow the user's loop decision. The build's place order changes (the canal opens instead of the meeting room); that is a build change, not a rule clash.

## 4. Hook alternates (for A/B)

- Paradox: "This wall was built to stop tanks. It fell to water." (11 words)
- If you, then this: "Spray a sand wall at its foot, and the whole face falls." (12 words; an imperative "if" shape)

## 5. Audit

```
Script: 033 loop    Words: 226    Est. length: 61.2 s    Verdict: PASS
```

| Check | Result | Line | Fix |
|---|---|---|---|
| H1 | pass | First word at 0.0 s over the pontoon | |
| H2 | pass | "Egypt's army" are the first two words | |
| H3 | pass | Water hoses against a fortress wall: an act a camera can film. The old hook ("pitched water as the answer to a fortress wall") was an idea, not an act | |
| H4 | pass | Opens "how can water beat a wall?"; answered at 45.1 to 56.5 s | |
| H5 | pass | 9 words; captions on | |
| C1 | pass | because ("You see"), therefore (no tank could land), because (Aswan), but (silence, laugh), but (approved), therefore (crossing), but ("Go on, then"), therefore (jets), because (reveal) | |
| C2 | pass | Longest single beat 4.1 s (the setup sentence) carries two images: the soldiers, then the wall on "east bank" | |
| C3 | pass | Q2 opens at 14.9 s, Q3 opens at 29.2 s as Q2 closes, Q4 stays open from the breach (43 s) into the reveal | |
| C4 | pass | "But the top commanders approved it." at 29.2 s (48%), then the officer doubles down at 34.9 s (57%) | |
| C5 | pass | Youssef vs the wall and a mocking officer; lines spoken in scene ("A hose against a fortress?", "Go on, then.") | |
| L1 | pass | Replaced: "From the other side, it looked like a great solid wall.", "The officer had seen it standing tall on the model.", "Now he could see it from the canal.", "At a river bend, sand moves the same way.", "Water can move a lot of sand by carrying a little at a time." | each now names a wall, jets, grains or a crew |
| L2 | pass | 27 of 28 sentences 12 words or fewer; the setup is 15 | |
| L3 | pass | No repeats or transitions; "Here is why" kept as the reveal marker | |
| L4 | pass | 1967, east bank, Suez Canal, steeper than most stairs, Baki Zaki Youssef, Aswan High Dam, Nile water, October 1973, pontoons | |
| P1 | pass | Explanation from 45.1 s of 61.2 (74%, the last 26%) | |
| P2 | pass | "Sand stands up only because each grain rests on the grains below." + "The jets washed away the grains at the bottom first. The sand above lost its support and fell." | |
| P3 | pass | The hook asks how hoses beat a wall; the reveal gives the mechanism directly (no river-bend analogy) | |
| P4 | pass | Ends on the seam line | |
| P5 | pass | Cycle reads as one breath; "The wall was still just sand." lands the punchline before the tag | |
| P6 | pass | Shot note, motion match, periodic water and smoke, sound seam, clashes | |
| N1 | pass | 61.2 s | |
| N2 | pass | 226 words; 226 / 3.7 + 0.1 = 61.2 s | |

Biggest single fix: the hook is now an act ("attacked a fortress wall with water hoses") and the reveal explains the wall itself, grain by grain, instead of comparing it to a river bend.

## New facts and sources

Checked on the web 2026-11-29.

- **The wall lined almost the whole canal; 45 to 65 degrees; no armour could land until it was breached.** Wikipedia, Bar Lev Line (https://en.wikipedia.org/wiki/Bar_Lev_Line): a sand wall "lining the entire canal" except at the Great Bitter Lake, "inclined at an angle of 45-65 degrees", which "prevented any armored or amphibious units from landing on the east bank" without engineering work first. "Steeper than most stairs" is our comparison: US code stairs work out to about 32 to 35 degrees (7-inch riser on an 11- or 10-inch tread; https://inspectapedia.com/Stairs/Stair-Angle-Slope-Specifications.php), and OSHA allows fixed stairs from 30 up to 50 degrees (https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.25). The wall's lowest figure, 45, is steeper than ordinary stairs; do not say "steeper than any stairs".
- **At Aswan, crews pumped Nile water at hills of sand until they collapsed.** Youm7 (https://www.youm7.com/story/2025/6/26/حتى-لا-ننسى-الأبطال-فى-ذكرى-وفاة-اللواء-باقى-زكى/7034828, Arabic, read in translation): he handled the pumps and the method was to pump Nile water onto the mountains so the sand would collapse; The National (in `script.md`): "high-pressure water cannon to rupture and remove heavy sand"; Egyptian Streets: water moved "enormous amounts of sand from the Aswan mountains".
- **The room went silent.** Youm7: "ساد الصمت الاجتماع" (silence fell over the meeting), with astonishment and doubt. Egyptian Streets: "a great deal of surprise".
- **The top commanders approved it.** Egyptian Streets (https://egyptianstreets.com/2023/02/23/baki-zaki-youssef-the-coptic-hero-behind-the-destruction-of-israels-bar-lev-line/): the top commanders approved it, then President Nasser.
- **Gap after gap.** Wikipedia: 81 breaches; other sources 60 or 65. Every count is dozens, so the script says "gap after gap" with no number.
- **The mechanism.** American Geosciences Institute (in `script.md`): "When high flows remove material from the base of the bank, the upper bank loses support" and it "can crack, slump, or collapse". "Each grain rests on the grains below" is the plain-words version.
- **Left out because sources disagree:** the wall's height (8 to 30 m), when the idea was pitched (1968 to 1971), how long breaching took (two to ten hours), the breach count, Youssef's rank; also left out: the trials (Helwan, Ballah Island; Youm7 only), "experts said only an atomic bomb could break it" (not in Wikipedia or Egyptian Streets), the commander's real question about the mud (Youm7 only).

## Wording to watch

- **The officer**, his laugh, "A hose against a fortress?" and "Go on, then." are invented, and so is his presence at the canal. The silence in the room is real (Youm7). No name or real insignia.
- **"Egypt's army attacked a fortress wall with water hoses"**: the hoses were fed by pumps on pontoons (Library of Congress Country Study; Wikipedia: "hoses attached to dredging pumps"). Show monitors on pontoons, not garden hoses or a wave.
- **"It piled up a wall of sand"**: Israel built it; the wall was one part of the Bar Lev Line (forts and minefields too).
- **"No tank could land there until the wall was breached"**: Wikipedia's wording is "armored or amphibious units". The toy tank on a raft is illustrative.
- **"In October 1973, Egyptian boats crossed the canal"**: 6 October; no fighting on screen, as before.
- **"The wall was still just sand"**: mostly true; some clay sections in the Third Army's sector resisted the jets (Wikipedia). Do not claim every stretch fell the same way.
- **The reveal** now cuts open a block of the wall itself instead of a river bend; the old river-bend diorama (`places/reveal.js`) would need its plaque and labels changed.
- New on-screen needs: flight 1 moves to the canal (a pontoon crew at an intact stretch), the stair-angle guide line, the officer's line at the wall, the end track along the bank to an intact stretch.

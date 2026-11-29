# He Cracked One Hand for Fifty Years (loop rewrite)

Rewrite of `voiceover.txt` with the `writing-shorts-scripts` skill, write mode, for a looping Short (video ends 0.1 s after the last word, music never fades, the last line cuts back to the opening place). Not approved; `voiceover.txt`, `script.md` and the build are untouched.

**Promise:** did fifty years of cracking one hand give that hand arthritis, and what is the crack?
**Payoff:** neither hand got arthritis, and the crack happens when the joint opens up: the bones pull apart and a tiny space forms in the joint fluid.

## 1. Voiceover

A man cracked only his left knuckles, every single day, for fifty years. You see, Donald Unger's mother had warned him when he was a boy. "Keep cracking those, Donald, and you'll get arthritis." So Donald turned his own two hands into a test. He cracked the left knuckles at least twice a day. He left the right ones alone. They cracked only by themselves, and rarely. Same man, same age, same life on both sides. But the warnings kept coming. His aunts said it. Years later, his mother-in-law said it too. "You're wearing those joints out, Donald." He kept cracking. By 1998, his left knuckles had cracked at least thirty-six thousand five hundred times. Then he checked both hands. No arthritis in the left. None in the right, either. No difference between them at all. He wrote it up for a medical journal. In 2009, it won him an Ig Nobel Prize. On stage, he called out, "Mother, you were wrong!" So what makes the crack? In 2015, scientists filmed a finger cracking inside an MRI scanner. As the bones pulled apart, the gap between them doubled. Right at the pop, a tiny space opened in the fluid inside the joint. The pop wasn't bone grinding on bone. It was the joint opening up. So how do you prove your mother wrong?

**223 words, 28 sentences. Estimated length 62.0 s:** 223 ÷ (222 ÷ 60) = 60.3 s of speech, plus 27 gaps × 0.06 s = 1.6 s, plus the 0.1 s tail. A take slower than 222 wpm runs longer; `narrate.py` only slows takes faster than that.

## 2. Beat table

Times are estimates at 222 wpm with 0.06 s gaps.

| Time (s) | Line | On screen | Open loop |
|---|---|---|---|
| 0.0–3.5 | A man cracked only his left knuckles, every single day, for fifty years. | **Study, 1998 (opening pose).** Old Unger faces us in front of the desk and cracks his left knuckles on "cracked". The right hand hangs still. Pill LEFT HAND ONLY, then 50 YEARS. | Opens A: why only one hand? |
| 3.6–9.3 | You see, Donald Unger's mother had warned him when he was a boy. "Keep cracking those, Donald, and you'll get arthritis." | Kitchen, childhood (flash). Little Donald cracks his fingers; his mother stops rolling pastry and points. ARTHRITIS? | Closes A. Opens B: is she right? |
| 9.4–21.0 | So Donald turned his own two hands into a test. He cracked the left knuckles at least twice a day. He left the right ones alone. They cracked only by themselves, and rarely. Same man, same age, same life on both sides. | Den (whip). MY RULE card. The giant orange LEFT hand pops twice (AT LEAST TWICE A DAY). The blue RIGHT hand has a HANDS OFF pill, then pops once by itself (RARELY, BY ITSELF). SAME MAN / SAME AGE / SAME LIFE over both hands. | B stays open |
| 21.0–28.0 | But the warnings kept coming. His aunts said it. Years later, his mother-in-law said it too. "You're wearing those joints out, Donald." He kept cracking. | Kitchen, years later (whip). Two aunts wag their fingers. The mother-in-law leans in and says her line. Grown-up Donald cracks his knuckles, smug. **Re-hook (34–44%): the doubters double down.** | Opens C: is the crack wear and tear? |
| 28.1–37.8 | By 1998, his left knuckles had cracked at least thirty-six thousand five hundred times. Then he checked both hands. No arthritis in the left. None in the right, either. No difference between them at all. | Den (flash). The pad flips YEAR 1 to 50 while the left hand pops. A counter climbs to AT LEAST 36,500. Old Unger looks over his own hands. NO ARTHRITIS above each hand, then NO DIFFERENCE. | Closes B (for him). C stays open |
| 37.8–45.0 | He wrote it up for a medical journal. In 2009, it won him an Ig Nobel Prize. On stage, he called out, "Mother, you were wrong!" | The journal page (1998) in the study, then the prize stage (whip). The host hands him the cup. Unger raises both hands and calls out. 2009, IG NOBEL PRIZE. | C stays open |
| 45.0–56.0 | So what makes the crack? In 2015, scientists filmed a finger cracking inside an MRI scanner. As the bones pulled apart, the gap between them doubled. Right at the pop, a tiny space opened in the fluid inside the joint. | **Reveal (flash), 73%.** The cut-away finger joint. The MRI scan (LATER RESEARCH, 2015). The right bone slides away and a GAP x2 pill appears. A glowing space grows in the blue fluid on "space" (TINY SPACE, AT THE POP). | C is answered here |
| 56.1–59.7 | The pop wasn't bone grinding on bone. It was the joint opening up. | The joint, wide. The bones are apart with the space between them. The pill JOINT OPENING appears. | Closes C (payoff) |
| 59.7–61.9 | So how do you prove your mother wrong? | **Cut back to the study, ending on the opening pose** (see Seam). Old Unger raises his left hand to crack it. | Opens the loop: the hook answers it |

Joins: flash, whip, whip, flash, whip, flash, cut. That is 9 place visits and 8 joins (the journal is a short stop inside the study visit).

## 3. Seam

- **Seam line:** "So how do you prove your mother wrong?" → "A man cracked only his left knuckles, every single day, for fifty years."
- **Loop type:** question and answer. The payoff has already landed (no arthritis, then the joint opening up), so the question works as a summary for a first-time viewer, and the hook answers it on the replay. The mother's "you'll get arthritis" and Unger's "Mother, you were wrong!" make "prove your mother wrong" a line the viewer has already heard set up.
- **Shot note (frame seam):** the last line cuts (`in: 'cut'`) from the reveal back to **the study, flight 1's opening composition**: old Unger in front of the walnut desk, facing camera, both hands at chest height, the journal on its stand behind his left shoulder, the same camera height, fov and light. Flight 1 opens with a slow push on him. The final shot must make the same push at the same speed and arrive exactly at flight 1's **start pose** (pos, look, fov) on the last frame, so frame 1 continues the motion. To do that, start the closing shot about 2 s of push further back along the same line. Unger's pose and hands come back to his frame-1 pose: hands rising into the squeeze, so the crack lands on "cracked" just after the loop restarts. **One changed detail:** his face. It is `smug` in the last shot and neutral in frame 1, which is small enough not to jump. No label is on screen at the cut; LEFT HAND ONLY comes in after frame 1, as it does now.
- **Sound note:** the narration ends at the last frame minus 0.1 s, and "A" starts at 0.0 s. The music bed (`bgm-decisions.mp3`) gets no fade. Cut it on a bar line so that its last bar leads into the bar it starts on, then smooth the join with a 0.1–0.2 s constant-power crossfade into the bed's own opening. The study's room tone must be at the same level at the end as at the start. No knuckle pop or swish may ring past the last frame. The opening pop at about 0.4 s should start dry, with no pre-roll.
- **Channel rules that block the seam (for the user to decide):**
  1. CLAUDE.md and `narrate.py` set the video length to narration + 0.5 s, which writes `frames` into `timing.json`. The smallest change: for loop videos, set `frames` to the last word's end + 0.1 s (3 frames), for example with a `--tail 0.1` flag.
  2. CLAUDE.md's music rule fades the bed "only in the final second", and so does `mixlib.py`. The smallest change: a no-fade option per video in `sounds.py`, plus the bar-line cut and crossfade above.
  3. The formula table's "Last line: final 3 s ... No outro" still holds. The seam line is the final line, not an outro.

## 4. Hook alternates

- **Paradox:** "Everyone's mother says cracking knuckles causes arthritis. One man tested it for fifty years." (14 words)
- **Sharp claim:** "One man cracked one hand thirty-six thousand five hundred times, just to prove his mother wrong." (16 words, so trim before testing it. Its payoff is the same.)

## 5. Audit

```
Script: 038 He Cracked One Hand for Fifty Years (loop)    Words: 223    Est. length: 62.0 s    Verdict: PASS
```

| Check | Result | Line | Fix |
|---|---|---|---|
| H1 | pass | "A man cracked..." at 0.0 s, no intro | |
| H2 | pass | "A man" plus his act in the first words. The unknown name comes in at 3.6 s, after the act. | |
| H3 | pass | Cracking one hand only, for fifty years, is a filmable act and odd. | |
| H4 | pass | It opens "why one hand?" (closed by the warning) and "was the warning right?" (closed by no arthritis and the joint opening up). | |
| H5 | pass | 13 words, said in word captions | |
| C1 | pass | You see (because), So (therefore), But (the warnings kept coming), He kept cracking (but), Then (therefore), So what makes the crack (but: the next question), So how (the seam). No "and then" join. | |
| C2 | pass | The longest sentence is 3.8 s ("thirty-six thousand five hundred times"), with the counter climbing under it. | |
| C3 | pass | B is open from 3.6 to 37.8 s. C opens at 25.5 s ("wearing those joints out") and stays open through the prize until the reveal. | |
| C4 | pass | The aunts and the mother-in-law double down at 34–44%. | |
| C5 | pass | Every doubter speaks a committed line: the mother at 7.1 s, the mother-in-law at 25.5 s. Unger's own reply is his real line from 2009. | |
| L1 | pass | Every line names a hand, a person, a number, the scan or the joint. "Same man, same age, same life on both sides" is shown as the two hands under three pills. | |
| L2 | pass | Mostly 12 words or fewer. Two lines have 14 words, each a number or an image. | |
| L3 | pass | "The warning followed him into adulthood" and "Here is what later researchers saw" are gone. No repeats. | |
| L4 | pass | 1998, 2009, 2015, 36,500, twice a day, the MRI, Ig Nobel. | |
| P1 | pass | The explanation starts at 45.0 s, 73% of 62 s. | |
| P2 | pass | "Right at the pop, a tiny space opened in the fluid inside the joint. ... It was the joint opening up." | |
| P3 | pass | The hook asks why one hand; the answer is a test of the warning, and its result plus the mechanism. | |
| P4 | pass | It ends on the seam line, with no outro. | |
| P5 | pass | Question and answer. It reads as one breath into the hook, and the payoff is complete before it. | |
| P6 | pass | The shot note gives the matched pose and motion, the sound note is written, and the clashes are listed. | |
| N1 | pass | 62.0 s, inside 55–70 s | |
| N2 | pass | 223 words, inside 210–230; the arithmetic is above | |

Biggest single fix: the hook now leads with the act instead of the name, and the reveal states the mechanism in one plain sentence.

## New facts and sources

- **At least 36,500 cracks.** *Scientific American*, "Crack Research", quoting Unger's 1998 letter ("at least 36,500 times"): https://www.scientificamerican.com/article/crack-research/ . This was "left out" in `script.md` without a disagreement; the letter's own figure is safe.
- **"Mother, you were wrong!"** Unger at the 2009 Ig Nobel ceremony: "Mother, I know you can hear me. Mother, you were wrong!" (The Tech, MIT, 2 October 2009): https://thetech.com/2009/10/02/ignobels-v129-n41 . The script uses the second sentence only. He "raised his hands in mock rebellion", which is the gesture shown.
- **The gap between the bones doubled.** Kawchuk et al. 2015, PLOS ONE: the joint space went from about 0.93 mm to 1.89 mm across the cracking frame, with "rapid cavity inception at the time of joint separation and sound production". It was filmed with real-time cine MRI (S1 Video). https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0119470
- Still left out: fifty against sixty years (The Tech also says "about 60"; the script keeps the letter's fifty), "never" against "rarely" for the right hand, the collapsing-bubble theory, and his age.

## Wording to watch

- The mother's line and the mother-in-law's line ("You're wearing those joints out, Donald.") are dramatised. The warnings are documented (Scientific American: his mother, several aunts and later his mother-in-law). The mother-in-law's "wearing out" wording is invented. It plants the wear idea the reveal answers, and no pill presents it as a quote.
- "Every single day": the letter says at least twice a day for fifty years. It is fair, but no pill should say "every day".
- "Mother, you were wrong!" is a real quote and may carry a QUOTE pill if wanted. He was 83, his mother was dead, and the stage shows only him and the host.
- "The pop wasn't bone grinding on bone. It was the joint opening up.": this is a fair reading of Kawchuk 2015 (the sound comes at separation, when a cavity forms). Never show or say "bubble bursting", and never say the crack is harmless or that cracking can't cause arthritis. That is one man's result plus one volunteer's scan, not proof.
- "Scientists filmed a finger cracking": it was one volunteer, not Unger. The scanner shows a generic finger.
- The number reads "thirty-six thousand five hundred" in the narration and "AT LEAST 36,500" on the pill.
- The seam question is rhetorical. No pill.

# The Lighthouse Screwed Into the Sea (loop rewrite)

Rewrite of `voiceover.txt` with the `writing-shorts-scripts` skill, write mode, for a looping Short (video ends 0.1 s after the last word, music never fades, the last line cuts back to the opening place). Not approved; `voiceover.txt`, `script.md` and the build are untouched.

**Promise:** how can a lighthouse stand on sand that sinks stone towers?
**Payoff:** each iron leg ended in a broad screw blade buried in the sand, so pulling a leg out means lifting the whole cone of sand above the blade. The soft sand became the anchor.

## 1. Voiceover

A blind engineer screwed a lighthouse into a sandbank. You see, in the 1830s, sandbanks were wrecking ships. No one knew how to build a lighthouse on one. A stone tower needs rock. Put it on soft sand, and it sinks. So Alexander Mitchell proposed a lighthouse on thin iron legs, with a screw at the foot of each. He'd already patented that screw, for anchoring ships' moorings. He was blind, so he drew the plans with specially modified drawing tools. On the sandbank, men walked round a capstan, turning each leg down into the sand. A sailor rowed past the site and laughed. "One good storm, and that's in the sea." But in 1840, the Wyre light came on off Fleetwood. Seven thin legs held its lantern high above the water. Waves rolled straight between them. The sailor pointed from his boat. "That's all that's holding it up?" Here's the trick. Each screw was a broad iron blade, three feet wide, buried in the sand. Pull on a leg, and that blade has to lift the whole cone of sand above it. So the soft sand that couldn't hold a stone tower became the anchor. And Mitchell never saw any of it. He checked the work with his own hands.

**211 words, 22 sentences. Estimated length 58.4 s:** 211 ÷ 3.7 = 57.0 s of speech, plus 21 gaps × 0.06 s = 1.3 s, plus the 0.1 s tail.

## 2. Beat table

| Time (s) | Line | On screen | Open loop |
|---|---|---|---|
| 0.0–2.4 | A blind engineer screwed a lighthouse into a sandbank. | **Site, 1839 (opening pose).** Mitchell with his stick, his guide at his arm, one hand flat on a finished iron pile. Behind him four men walk the capstan round, left to right. | Opens A: how can that hold? |
| 2.5–11.3 | You see, in the 1830s, sandbanks were wrecking ships. No one knew how to build a lighthouse on one. A stone tower needs rock. Put it on soft sand, and it sinks. | Quay (whip) to a wreck on a bank (SHIPWRECKS), then the bank (whip): the probe slides into the sand (NO ROCK), and a stone tower sinks (SINKS). | Opens B: what goes in place of stone? |
| 11.4–22.3 | So Alexander Mitchell proposed a lighthouse on thin iron legs, with a screw at the foot of each. He'd already patented that screw, for anchoring ships' moorings. He was blind, so he drew the plans with specially modified drawing tools. | Quay (whip). Mitchell's model in a tray of sand. A hand-sized screw pile (PATENTED 1833). A buoy on a screw mooring. His fingers follow raised lines on the plan with a modified drawing tool. | B half-answered (screws). A sharpens: will screws in sand hold? |
| 22.4–30.9 | On the sandbank, men walked round a capstan, turning each leg down into the sand. A sailor rowed past the site and laughed. "One good storm, and that's in the sea." | Site (whip). The capstan crew, then up over the ring of piles. Down to the sailor in his rowing boat, laughing (A SAILOR). | Opens C: will a storm take it? |
| 30.9–41.2 | But in 1840, the Wyre light came on off Fleetwood. Seven thin legs held its lantern high above the water. Waves rolled straight between them. The sailor pointed from his boat. "That's all that's holding it up?" | Site, dusk 1840 (flash). The lamp comes on (WYRE LIGHT, 1840). Up the seven legs to the lantern. Down to swells rolling between the legs. The sailor points. **Re-hook (53–68%): the light works, and the doubter doubles down.** | C stays open. A stays open |
| 41.2–54.1 | Here's the trick. Each screw was a broad iron blade, three feet wide, buried in the sand. Pull on a leg, and that blade has to lift the whole cone of sand above it. So the soft sand that couldn't hold a stone tower became the anchor. | **Reveal (flash), 71%.** A see-through model. The blade glows (3 FT BLADE). An arrow pulls up on the leg, and a cone of sand lights up above the blade and rises with it (CONE OF SAND). Wide: a lit cone under every leg (THE ANCHOR). | Closes A, B and C (payoff) |
| 54.2–56.1 | And Mitchell never saw any of it. | The model, still wide. The light fades, leaving the seven blades glowing. | Closes the man's story |
| 56.1–58.3 | He checked the work with his own hands. | **Cut back to the site, 1839, ending on the opening pose** (see Seam): Mitchell's hand on the pile. | Echo: the hook follows |

Joins: whip, whip, whip, whip, flash, flash, cut. That is 8 place visits and 7 joins (one short of the 8–12 target, as in the old version).

## 3. Seam

- **Seam line:** "And Mitchell never saw any of it. He checked the work with his own hands." → "A blind engineer screwed a lighthouse into a sandbank."
- **Loop type:** echo (callback). The last line brings back the hook's opening image, a blind man's hand on the iron, and on the replay the viewer now knows what that hand is checking. It is complete on its own, as a final fact.
- **Shot note (frame seam):** a hard cut from the reveal back to **the site, flight 1's opening composition**: Mitchell at frame centre-left, his stick in his left hand, his guide's hand on his arm, his right hand flat on a finished pile. The capstan crew walk round behind him, the low tide, the same light and camera height. **Match the motion:** the capstan turns in the same direction at the same speed, and on the last frame the crew must be at the same angle round the capstan as in frame 1. Set the capstan angle as a pure function of time that is periodic, so that its angle at the last frame equals its angle at frame 0 (choose the speed so a whole number of turns, or of the crew's spacing, fits the video's length). The camera lands on flight 1's **start pose** (pos, look, fov), arriving along flight 1's own path at its starting speed. Mitchell's hand slides onto the pile during the last line, so it is in place at the cut, as in frame 1. **One changed detail:** none. The site must be the 1839 site, with the finished house and lantern gone.
- **Sound note:** the narration ends 0.1 s before the last frame, and "A" starts at 0.0 s. No music fade. Cut the bed on a bar line with a 0.1–0.2 s constant-power crossfade into its opening. Surf and wind beds must be at the same level at the end as at 0.0 s. The capstan's creak and clank loop must be a seamless loop whose phase at the last frame matches its phase at 0.0 s, the same as the picture. No swish on the final cut.
- **Channel rules that block the seam:** narration + 0.5 s (change: +0.1 s for loops), and the music fades in the final second (change: a no-fade option). Also, the time literal `sinkT` (the capstan's sink switches at t = 20) means the capstan's state differs between the two site visits. For the seam, the closing site shot must use frame 1's capstan state, not the later one.

## 4. Hook alternates

- **Paradox:** "You can't build a lighthouse on sand. Yet in 1840, one stood on a sandbank." (15 words)
- **Show the destination:** "This lighthouse stood in the sea on seven thin legs, screwed into sand." (13 words; open on the lit Wyre light at dusk.)

## 5. Audit

```
Script: 040 The Lighthouse Screwed Into the Sea (loop)    Words: 211    Est. length: 58.4 s    Verdict: PASS
```

| Check | Result | Line | Fix |
|---|---|---|---|
| H1 | pass | "A blind engineer..." at 0.0 s | |
| H2 | pass | "A blind engineer" | |
| H3 | pass | Screwing a lighthouse into a sandbank is filmable and odd. | |
| H4 | pass | "How can that hold?" is answered by the cone of sand. | |
| H5 | pass | 9 words, in captions | |
| C1 | pass | You see (because), So (therefore), He'd already patented (because), He was blind, so (but/therefore), A sailor laughed (but), But in 1840, The sailor pointed (but: doubles down), Here's the trick (because), So (therefore), And Mitchell never saw (but: the last turn). "On the sandbank, men walked..." follows the plans as a therefore. | |
| C2 | pass | The longest sentence is 4.8 s (the proposal) and holds two images, the legs and the screw. The reveal's pull sentence (4.6 s) holds the pull, then the cone. | |
| C3 | pass | A is open from 0 s to the reveal. C opens at 28.7 s and is renewed at 39.5 s. | |
| C4 | pass | The light comes on and the sailor doubles down at 53–68%. | |
| C5 | pass | "A sailor might have asked..." is now a committed sailor who laughs and speaks twice in the scene. | |
| L1 | pass | "Had a problem that had sunk plenty of ships", "a terrible place to put one" and "There was no handy rock" become ships wrecked, a stone tower sinking and a probe with no rock. | |
| L2 | pass | Mostly 12 words or fewer. The proposal (18 words) is one spoken image. | |
| L3 | pass | "From above, the finished legs looked thin" and its repeat are gone. | |
| L4 | pass | 1830s, 1840, Wyre, Fleetwood, seven legs, three feet, the capstan, moorings. | |
| P1 | pass | The explanation starts at 41.2 s, 71%. | |
| P2 | pass | "Pull on a leg, and that blade has to lift the whole cone of sand above it. So the soft sand that couldn't hold a stone tower became the anchor." | |
| P3 | pass | It answers "how does a screw hold in sand" and the sailor's storm question. | |
| P4 | pass | It ends on the seam line. | |
| P5 | pass | It reads as an echo, and it is complete without the replay. | |
| P6 | pass | The shot note, the periodic capstan, the sound note and the clashes are written. | |
| N1 | pass | 58.4 s | |
| N2 | pass | 211 words | |

Biggest single fix: the hypothetical sailor is now a committed one who laughs on cue and doubles down. The reveal now says what a storm would have to lift.

## New facts and sources

- **Mitchell drew his plans with modified drawing tools, and supervised the marine work by touch.** Irish Times, "Blind brick-maker's idea to fix lighthouses in sand": "drew up the structural plans, with help from modified drawing tools"; "he supervised all the marine work, using his acute sense of touch to detect flaws that others missed". https://www.irishtimes.com/news/blind-brick-maker-s-idea-to-fix-lighthouses-in-sand-1.369620
- **The 1833 patent was for anchoring moorings** (the screw mooring). This is already in `script.md`'s fact map (Wikipedia; Science Museum Group). It is new in the narration only.
- **Seven piles at Wyre.** Already in `script.md` (Wikipedia, Wyre Light; Mitchell 1848). It is new in the narration only.
- Still left out: when and why he went blind (the Irish Times says childhood smallpox, another source says 1802, so the script says only "blind"); pile depth; the timber upper supports (hence "seven thin legs", not "iron legs", for the part above water); the Irish Times' "one screw turn ... 60 tons" (that is about bearing weight, not pull-out, so it would muddy the reveal).

## Wording to watch

- The sailor and both his lines are dramatised. He is a composite (pill: A SAILOR).
- "No one knew how to build a lighthouse on one" paraphrases Mitchell 1848 ("very hazardous, if not impracticable"). There were lightships, so no pill should say NO LIGHTS.
- "Put it on soft sand, and it sinks": what would happen, shown on a model tower, not a real event.
- "Mitchell screwed": crews did the turning. Mitchell is shown supervising by touch, never at the bars.
- "He checked the work with his own hands": the Irish Times says he supervised all the marine work by touch. That is documented for his marine work in general, not Wyre by name. Show him with his hand on a pile, not climbing the structure.
- "Never saw any of it": he was blind well before 1838 by every account. No cause and no age on screen.
- "Seven thin legs held its lantern": above the water the supports were partly timber, so the narration drops "iron" there. The model can keep iron below the sand.
- "The soft sand ... became the anchor" simplifies: the blade also spread the weight downward. The reveal shows only the pull, which answers the storm question.
- The capstan is documented for his method (4 to 8 men), not for Wyre itself.

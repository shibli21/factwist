# 036 — loop rewrite (writing-shorts-scripts, write mode)

Draft for approval. Nothing else in this folder was changed; `voiceover.txt`, `script.md` and the build still hold the old version.

**Promise:** why an engineer secretly lowered the timber his bosses said held up his bridge.
**Payoff:** a flat brick arch isn't held up from below: each brick is squeezed by its neighbours, the squeeze pushes sideways into the pier and the banks, and they push back, so the bricks lock tight; the timber was holding up nothing.

## 1. Voiceover

He quietly lowered the timber his bosses said held up his bridge. You see, in the 1830s, a new railway had to cross the Thames at Maidenhead. Barges needed room underneath. Trains needed a gentle slope. So engineer Isambard Kingdom Brunel drew two brick arches. Each was one hundred and twenty-eight feet across. But each rose just twenty-four feet. At the time, they were the flattest, widest brick arches in the world. But in 1838, the builder eased the timber down before the mortar had set. The bottom bricks of one arch sagged and pulled away. The critics pounced. Too flat, they said. It'll fall. The builder admitted the mistake, and the arch was repaired. But the railway's directors still didn't trust the shape. Leave the timber in, they ordered. So the wooden frame stayed under each arch. From the bank, it looked like it held the bridge up. But Brunel had quietly lowered it. A thin gap ran between wood and brick. So when bad weather tore the timber away, both arches stood. Here's why. A flat arch isn't held up from below. Each brick is squeezed by its neighbours. That squeeze pushes sideways into the ends. The flatter the arch, the harder it pushes. The river pier and the banks push back, so the bricks lock tight. The timber had been holding up nothing.

**226 words. Estimated length 62.8 s:** 226 ÷ (222 ÷ 60) = 61.1 s of speech, plus 27 gaps × 0.06 s = 1.6 s, plus the 0.1 s tail.

## 2. Beat table

Times are estimates at 222 wpm with 0.06 s gaps.

| Time (s) | Line | On screen | Join | Open loop |
|---|---|---|---|---|
| 0.0–3.2 | He quietly lowered the timber his bosses said held up his bridge. | Arch: under the brick arch, the navvy knocks out the folding wedges, Brunel points, the timber frame drops, a gap opens | (hook) | Opens Q1: why lower the thing holding it up? |
| 3.3–9.9 | You see, in the 1830s, a new railway had to cross the Thames at Maidenhead. Barges needed room underneath. Trains needed a gentle slope. | River before the bridge: embankments stop at the banks; a sailing barge passes; the dashed level line | because | Q1 open |
| 10.0–19.9 | So engineer Isambard Kingdom Brunel drew two brick arches. Each was one hundred and twenty-eight feet across. But each rose just twenty-four feet. At the time, they were the flattest, widest brick arches in the world. | Flash to the bridge built: Brunel on the bank; 128 FT mark, then 24 FT; FLATTEST, WIDEST | therefore / but | Opens Q2: can an arch that flat stand? |
| 19.9–26.5 | But in 1838, the builder eased the timber down before the mortar had set. The bottom bricks of one arch sagged and pulled away. | Arch: the frame eases down; the lowest courses of the east arch sag and part from the ring (no number on screen) | but | Q2 looks answered: no |
| 26.5–29.1 | The critics pounced. Too flat, they said. It'll fall. | Bank: critics in top hats point up at the sag and laugh | therefore (re-hook, 42–46%) | Q2 raised: will it fall? |
| 29.2–36.0 | The builder admitted the mistake, and the arch was repaired. But the railway's directors still didn't trust the shape. Leave the timber in, they ordered. | Masons re-lay the bricks; boardroom: directors shake their heads at the model, one jabs at its timber | but | Opens Q3: will Brunel obey? |
| 36.1–41.3 | So the wooden frame stayed under each arch. From the bank, it looked like it held the bridge up. | River: directors on the bank, one with a telescope; the timber under each arch | therefore | Q3 seems closed (he obeyed); Q1 still open |
| 41.4–45.2 | But Brunel had quietly lowered it. A thin gap ran between wood and brick. | Arch: Brunel pleased; camera along the thin gap (THIN GAP) | but | Closes Q3; Q1 sharpened: what holds it then? |
| 45.3–48.2 | So when bad weather tore the timber away, both arches stood. | Storm: rain, high brown river, the frame torn away into the flood; STILL STANDING | therefore | Q2 closes (it stands); Q1 open |
| 48.3–60.7 | Here's why. A flat arch isn't held up from below. Each brick is squeezed by its neighbours. That squeeze pushes sideways into the ends. The flatter the arch, the harder it pushes. The river pier and the banks push back, so the bricks lock tight. | Reveal: the cut-open toy arch; joints glow (SQUEEZE), red arrows out to the ends (PUSH), arrows grow as the arch flattens, cyan arrows back from pier and bank (PUSH BACK) (77%) | because | Closes Q1 |
| 60.8–62.7 | The timber had been holding up nothing. | Cut back to the arch (seam shot, below): the frame up against the bricks, the navvy's maul raised, camera arriving at the opening pose | (seam) | Echo into the hook |

## 3. Seam

- **Seam line:** "The timber had been holding up nothing." → "He quietly lowered the timber his bosses said held up his bridge." Read across the join: "...The timber had been holding up nothing. He quietly lowered the timber his bosses said held up his bridge."
- **Loop type:** echo. Same object (the timber), meaning flipped: on the rewatch the viewer knows it held nothing.
- **Shot note (frame seam):** the final line cuts back to the opening place, under the arch (flight 1), before the lowering. The closing shot runs the opening move's own line from earlier on it, at the same speed, and reaches the opening pose (position, target, fov) on the last frame, so frame 1 continues it. The world is in its frame-1 state: timber frame up, wedges in, no gap; Brunel and the navvy in their frame-1 poses, the navvy's maul raised before the first blow (the first blow lands at 0.2 s, `STRIKES` in `places/arch.js`); river level and light as at frame 1. No changed detail. Pills off before the last 0.5 s.
- **Sound note:** first word at 0.0 s; last word ends 0.1 s before the cut. No maul hit inside the last 0.2 s (the first hit at 0.2 s after the loop must be the next one heard). Music bed with no fade, cut on a bar line leading into its opening bar, at the opening level. River ambience at the end at its level at 0.0 s (the storm's rain must not carry into the seam shot).
- **Clashes with channel rules (keep the rule until the user decides):**
  1. CLAUDE.md "video length = narration + 0.5 s" (`narrate.py`). Loop needs + 0.1 s. Smallest change: set `frames` by hand, or a `--tail 0.1` option.
  2. CLAUDE.md music "fading only in the final second". Smallest change: no fade for looped videos; end the bed on a bar line.
  3. The old picture ends on a train crossing (flight 9). The loop replaces it with the seam shot; the train can move into the storm flight's end or be dropped.
  4. The 1838 sag is a new beat and needs its own picture (the frame easing, the lowest courses sagging); `script.md` listed it under "left out on purpose" because it was outside the old story, not because sources disagree.

## 4. Hook alternates (A/B, same body)

1. **Paradox:** "Timber was ordered left under this bridge. Yet it touched nothing." (11 words)
2. **If you, then this:** "If you flatten a brick arch, it squeezes itself tighter." (10 words)

## 5. Audit

```
Script: 036 loop    Words: 226    Est. length: 62.8 s    Verdict: PASS
```

| Check | Result | Line | Fix |
|---|---|---|---|
| H1 | pass | First word at 0.0 s | |
| H2 | pass | "He" (the act first; Brunel named at 10 s, once the viewer cares) | |
| H3 | pass | lowering the supports of a bridge: filmable, wrong-seeming | |
| H4 | pass | Q: why lower the timber? Answered: the arch holds itself by sideways squeeze; the timber held nothing | |
| H5 | pass | 12 words; captions burned in | |
| C1 | pass | joins: because, therefore/but, but, therefore, but, therefore, but, therefore, because, seam | |
| C2 | pass | longest sentence 3.8 s | |
| C3 | pass | Q1 open from 0 s to the reveal; Q2 and Q3 stacked over it | |
| C4 | pass | the sag and the critics at 32–46%, the directors doubling down at 51–55% | |
| C5 | pass | Brunel against critics ("Too flat. It'll fall.") and directors ("Leave the timber in."), both spoken in scene | |
| L1 | pass | each sentence names an object, place or act | |
| L2 | pass | longest 15 words; most ≤9 | |
| L3 | pass | "quietly lowered" repeats the hook on purpose at the reveal of the secret (41 s), the callback the hook set up | |
| L4 | pass | 1830s, Thames, Maidenhead, 128 ft, 24 ft, 1838, mortar, river pier | |
| P1 | pass | reveal starts at 48.3 s of 62.8 (77%) | |
| P2 | pass | "Each brick is squeezed by its neighbours. That squeeze pushes sideways into the ends... The river pier and the banks push back, so the bricks lock tight." | |
| P3 | pass | answers the hook exactly | |
| P4 | pass | ends on the seam line | |
| P5 | pass | echo reads naturally; last line complete on its own | |
| P6 | pass | shot note, sound note, four clashes | |
| N1 | pass | 62.8 s | |
| N2 | pass | 226 words | |

Biggest single fix (from the old script): the doubters now have a real reason and a committed line (the 1838 sag, "Too flat. It'll fall."), and the reveal says plainly what holds the arch up instead of "the masonry at the ends pushes back".

## New facts and sources

Checked 2026-11-29; the rest as in `script.md` / `facts.md`.

| New claim | Source |
|---|---|
| In 1838 the timber was eased before the mortar had hardened; on the eastern arch the three lowest rings of brickwork settled and separated from the arch | [Wikipedia, Maidenhead Railway Bridge](https://en.wikipedia.org/wiki/Maidenhead_Railway_Bridge); [Grace's Guide](https://www.gracesguide.co.uk/Maidenhead_Railway_Bridge) and [Mike Higginbottom](https://mikehigginbottominterestingtimes.co.uk/2025/02/06/the-sounding-arch) (listed in `facts.md`) |
| Critics cited the sag as proof the design was flawed | Wikipedia (same page); Historic England listing quoted in `facts.md` ("the doubts appeared justified") |
| The contractor (William Chadwick) acknowledged responsibility in July 1838; remedial work before the timber was eased again in October 1838 | Wikipedia (same page) |
| A flatter arch of the same span has a larger horizontal thrust, carried by the pier and abutments | standard arch statics; Grace's Guide and the 1870 *Life of Brunel* (thrust about 10 tons per sq ft), in `facts.md` |

Left out: how far the arch sagged (half an inch or 5 inches), the contractor's name on screen, the dates of the order and the storm, storm or flood (the script says "bad weather").

## Wording to watch

- The lowered-frame story is reported widely but traced only to a 1927 company history (Grace's Guide calls it "claimed"); add no gap size, dates or named director.
- "Too flat, they said. It'll fall." and "Leave the timber in, they ordered." are dramatised lines for reported doubts and orders.
- "The bottom bricks of one arch sagged and pulled away": the east arch's lowest rings; no measurement on screen; it was repaired before the directors' order (order and storm undated).
- "eased the timber down" (1838) is the builder's early easing; "quietly lowered it" is Brunel's later lowering. Show them as two different moments (the first with the sag, the second with the thin gap).
- "both arches stood": no "no movement" label (the arches settled slowly over decades).
- "each one hundred and twenty-eight feet across" is the clear span; "rose twenty-four feet" is springing to crown.
- "The river pier and the banks" are the central pier and the abutments.

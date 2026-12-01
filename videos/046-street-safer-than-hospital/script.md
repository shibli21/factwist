# Why the Street Was Safer Than the Hospital

Factwist video 046, the channel's first riddle video, **rewritten on 2026-11-29/30 to pass the skill `writing-shorts-scripts`
and to loop** (approved by the user; words locked). The first version (62.63 s, not looping) is kept in `audio/v1/`
(its script, narration and timing). Format: mocked maker (the doubted doctor), told as a riddle. Hook formula: the
baffling act (pregnant women choose the street over a hospital ward), then the paradox (the street was safer).
221 words. Title is 42 characters.

## Voice

The user chose the ElevenLabs Bright voice (as on 041). The original Bright (`el_bright`) lives only in the paid ElevenLabs
account; the account signed in on 2026-11-30 is a free one (10,000 characters a month), so the user chose to recreate it
there: the same Voice Design description (`eleven_ttv_v3`, guidance 5), two rounds of three previews on this script's
opening, and the preview closest to 041's Bright take kept (timbre distance 2.89, median pitch 176 Hz against 203 Hz) and
saved as "Factwist Storyteller Bright 2" (`dYgy33S1ge7Kv5doLfYU`, preset `el_bright2`). One take with `eleven_v4`
(1,268 characters), 209 wpm, wordcheck 99.5%; a medium.en check confirmed "scrub", "Doctors" and "One professor scoffed".
The CLI must run with `env -u ELEVENLABS_API_KEY`: an invalid key in the shell overrides the login.
W and CUT were rebuilt from the take's word times (each cut in the gap before the first word of its line);
`retime.py` was not used because the transcriber split the sentences differently from the Fenrir take.
Kept for reference: the Fenrir take of these words (`audio/fenrir/`, it said "stopped" for "scoffed") and the first
version (`audio/v1/`). The free plan has no commercial licence (see `youtube.md`).

## Promise and payoff

- **Promise:** why mothers in 1840s Vienna were safer giving birth in the street than in one hospital ward.
- **Payoff:** the first ward's students cut open the dead every morning, then examined mothers with the dead still on their hands.

## Voiceover

Pregnant women gave birth in the street, rather than enter one hospital ward. And in 1840s Vienna, the street was safer. You see, Vienna's great hospital had two maternity wards, side by side. In the first, about one mother in ten died of fever. In the second, fewer than one in twenty-five. Same hospital, same methods. A young doctor, Ignaz Semmelweis, couldn't let it go. But his strangest clue was the street. Mothers who gave birth on the way in almost never caught the fever. But then his friend Jakob was nicked by a student's scalpel during an autopsy. He died of the very same fever. So Semmelweis made every doctor scrub their hands in chlorine. In April 1847, eighteen mothers in a hundred had died. By July, about one. The doctors were insulted. One professor scoffed. "A doctor's hands can't kill." So here's the riddle. What did the first ward have, that the street didn't? Doctors. Every morning, its medical students cut open the dead. Then they walked straight over to examine mothers, with the dead still on their hands. The second ward trained midwives, who never touched the dead. They mocked him, and Vienna let him go. Today, every doctor starts with the thing they laughed at. Washing their hands. Before that, a mother was safer in the street.

221 words. Bright 2 take: 63.60 s of speech at 209 wpm; video 63.70 s (narration + 0.1 s, loop).

## Beats (times from the Bright 2 take, `sentence_times.json`)

| # | Flight | From to (s) | Join in | Line | On screen | Open loop |
|---|---|---|---|---|---|---|
| 1 | Street, dusk (HOOK) | 0.00 to 6.01 | (start) | Pregnant women gave birth in the street, rather than enter one hospital ward. And in 1840s Vienna, the street was safer. | Frame 0: a mother with her newborn on a handcart under a gas lamp; behind her a pregnant woman begs the porter at the hospital gate; a slow push (`VIENNA, 1840s`, `SAFER`). | opens: why was the street safer? |
| 2 | Hospital corridor | 6.01 to 16.42 | cut | You see, ... two maternity wards, side by side. ... one mother in ten died of fever. ... fewer than one in twenty-five. Same hospital, same methods. | The corridor push: WARD 1 (`1 IN 10 DIED`), WARD 2 (`UNDER 1 IN 25`). | what is different about ward 1? |
| 3 | Ward 1, 1846 | 16.42 to 19.14 | cut | A young doctor, Ignaz Semmelweis, couldn't let it go. | Semmelweis at the register (`1846`), half the beds empty. | someone with a goal |
| 4 | Street, day (CLUE) | 19.14 to 24.13 | whip | But his strangest clue was the street. Mothers who gave birth on the way in almost never caught the fever. | He walks up to a street birth (`NO FEVER`). | sharpens the question |
| 5 | Post-mortem room | 24.13 to 29.60 | cut | But then his friend Jakob was nicked by a student's scalpel during an autopsy. He died of the very same fever. | The scalpel slips, Jakob clutches his hand (`SAME FEVER`). | re-hook (38 to 46%) |
| 6 | Ward 1, 1847 | 29.60 to 42.20 | cut | So Semmelweis made every doctor scrub their hands in chlorine. In April 1847, eighteen mothers in a hundred had died. By July, about one. The doctors were insulted. One professor scoffed. "A doctor's hands can't kill." | The chlorine basin (`CHLORINE`); the push down the aisle past mothers with babies (`APRIL: 18 IN 100 DIED`, `JULY: ABOUT 1`) to two professors; one holds up his hands and says it. | it works, but why? the doubter commits |
| 7 | Riddle stage | 42.20 to 45.50 | push | So here's the riddle. What did the first ward have, that the street didn't? | Two dioramas and a turning gold question mark (`WARD 1`, `STREET`). | asked out loud |
| 8 | Post-mortem room to WARD 1 | 45.50 to 52.74 | cut | Doctors. Every morning, its medical students cut open the dead. Then they walked straight over to examine mothers, with the dead still on their hands. | `DOCTORS`; the green glow on the students' hands; they walk straight across to WARD 1 and show their hands (`ON THEIR HANDS`). | closes the riddle (reveal at 71.5%) |
| 9 | Ward 2 | 52.74 to 55.68 | cut | The second ward trained midwives, who never touched the dead. | `MIDWIVES`, `NEVER TOUCHED THE DEAD`. | proves it |
| 10 | Street, grey, 1849 | 55.68 to 57.42 | cut | They mocked him, and Vienna let him go. | He walks out of the gate; two professors laugh (`1849`). | the cost |
| 11 | Today | 57.42 to 61.28 | flash (the one in the video) | Today, every doctor starts with the thing they laughed at. Washing their hands. | A surgeon at a scrub sink (`TODAY`, `WASHING HANDS`). | the payoff lands |
| 12 | Street, dusk (LOOP) | 61.28 to 63.70 | cut | Before that, a mother was safer in the street. | Back to the hook's street; the camera flies into frame 0's pose (`loopBack`); the place plays just before frame 0. | the seam into line 1 |

## Seam

- **Seam line (echo):** "Before that, a mother was safer in the street." then "Pregnant women gave birth in the street, rather than enter one hospital ward."
- **Frame seam:** frame 0 and the last frame are the same shot of the mother on the cart under the lamp with the gate behind; the last
  flight is `loopBack(open, CUT.back, END)` in `places/street.js`, and the street plays at t - END there. `loopcheck.mjs`: picture PASS
  (mean difference 1.45), voice PASS (starts at 0.02 s, ends 0.12 s before the end).
- **Sound seam:** the music holds -24 dB at both ends; the street ambience runs from frame 0 and into the last frame (`sounds.py`).

## Hook alternates (for A/B tests)

- Paradox: "A hospital should be the safest place to give birth. Yet in Vienna, the street was safer."
- Baffling act: "Mothers in Vienna begged to give birth anywhere but one hospital ward."

## Swipe audit (writing-shorts-scripts)

Script: 046 (looping rewrite)    Words: 221    Length: 63.70 s    Verdict: PASS

| Check | Result | Note |
|---|---|---|
| H1 | pass | first word at 0.00 s |
| H2 | pass | "Pregnant women" are the first words; the date comes in line 2 |
| H3 | pass | women choosing the street over a hospital, on screen in frame 0 |
| H4 | pass | why was the street safer? The reveal answers it |
| H5 | pass | 13 words, word captions on screen |
| C1 | pass | You see (because), But, But then, So, So here's the riddle, then the answer; "And in 1840s Vienna" is inside the hook |
| C2 | pass | a new fact or image every 1.5 to 4 s |
| C3 | pass | the question stays open until 45.2 s; then the doubters' reply carries to the end |
| C4 | pass | Jakob's death at 24 to 30 s (38 to 46%), the doubter's line at 40 s (62%) |
| C5 | pass | Semmelweis (goal) against the faculty; the professor speaks his line in the scene |
| L1 to L4 | pass | the two 20-word lines of the first version are gone; Jakob's line is 14 words |
| P1 | pass | "Doctors." at 45.54 s = 71.5% |
| P2 | pass | "they cut open the dead, then walked straight over to examine mothers, with the dead still on their hands" |
| P3 | pass | answers the hook's question exactly |
| P4 | pass | ends on the seam line |
| P5 | pass | echo loop, complete for a first-time viewer |
| P6 | pass | shot note above; loopcheck PASS |
| N1 / N2 | pass | 63.7 s at 209 wpm (under 222) |

## Wording added in the rewrite

- **"rather than enter one hospital ward"**: sources say women gave birth in the street on purpose and feared the first clinic; part of
  the motive was that a street birth still counted for the hospital's free child care (see "Left out on purpose").
- **"A doctor's hands can't kill."**: an invented line (dialogue is dramatised). It is not Charles Meigs's "a gentleman's hands are clean",
  which was said in Philadelphia.
- **"Every morning"**: autopsies were done in the morning before the ward rounds.
- **"In April 1847, eighteen mothers in a hundred"**: 18.3% (57 of 312).
- **"Before that, a mother was safer in the street."**: Semmelweis's observation that fever was rare after street births, before hand
  washing; no source gives a street-birth death rate. Dropped from the first version: "a whole month passed with no deaths" (March 1848).

## Fact map

| Claim | Status | Source |
|---|---|---|
| Vienna General Hospital had two maternity clinics; from 1841 the first taught medical students, the second midwives | Confirmed | Wikipedia "Historical mortality rates of puerperal fever" ("In 1841 ... medical students attended the first clinic only, and midwife students attended the second clinic only"); Wikipedia "Ignaz Semmelweis" |
| First clinic about 10% died of puerperal fever, second under 4% | Confirmed | Wikipedia "Ignaz Semmelweis": "average maternal mortality rate of about 10% ... less than 4%". Semmelweis's own yearly figures 1841 to 1846: 1,989 of 20,042 (9.9%) against 691 of 17,791 (3.9%) |
| Women begged not to be admitted to the first clinic | Confirmed | Wikipedia "Ignaz Semmelweis" (women begged to be admitted to the second clinic); MJA 2018 review |
| Some gave birth in the street on purpose, and rarely caught the fever | Confirmed | Wikipedia: "Women began purposefully giving birth in the streets, pretending to have given birth en route to the hospital"; "puerperal fever was rare among women giving street births"; MJA 2018: risk "significantly lower" |
| Same hospital, same methods | Confirmed | Wikipedia: the two clinics used almost the same techniques |
| Jakob Kolletschka was nicked by a student's scalpel during a post-mortem and died of a disease like the mothers' | Confirmed | Wikipedia: "accidentally poked with a student's scalpel while performing a post mortem examination"; his autopsy "showed a pathology similar to that of the women" |
| Students went from autopsies to examining mothers; the smell stayed on their hands | Confirmed | Wikipedia "Ignaz Semmelweis" (cadaverous particles; he chose chlorinated lime because it removed the smell) |
| Hand washing in chlorinated lime from mid-May 1847 | Confirmed | Wikipedia: "The new procedures started in mid-May" |
| April 1847 18.3%; July 1847 1.2% | Confirmed | Wikipedia; Semmelweis's monthly table (57 of 312; 3 of 250) |
| A whole month with no deaths the next spring | Confirmed | March 1848: 0 of 276 (Semmelweis's monthly table, in Wikipedia "Historical mortality rates of puerperal fever") |
| Doctors were offended and mocked him; his Vienna post was not renewed (ended 20 March 1849) | Confirmed | Wikipedia: "some doctors were offended ... and mocked him"; "His employment was terminated March 20, 1849" |

## Left out on purpose

- **His death** (13 August 1865, aged 47, in an asylum near Vienna, two weeks after being committed, possibly after a beating by guards). True and well known, but the cause is disputed between sources and it is too dark next to childbirth; the last line ends on hand washing instead.
- **"Begged on their knees"**: a common retelling, not checked. The script says "begged".
- **Why women gave birth in the street** (a street birth still counted for the hospital's free care for the child). Sources word it differently; the script says only that they did it.
- **The 90% figure** and "saved thousands": the monthly numbers are clearer and are his own.
- **The priest and his bell**, the ward's position and other theories he ruled out: true but too many steps for a minute.
- **Germ theory, Pasteur and Lister**: came later; the script does not say Semmelweis knew about germs (he did not).

## Wording to watch

- **"In 1840s Vienna"**: the two wards were split by profession in 1841; Semmelweis arrived in 1846.
- **"about one mother in ten" / "fewer than one in twenty-five"**: the 1841 to 1846 averages (9.9% and 3.9%). Single years vary (the first ward 6.9% to 15.8%).
- **"they were safer"**: Semmelweis's observation that fever was rare after street births; no source gives a street-birth death rate. The picture never shows a number for the street.
- **"Doctors."**: the first ward's staff were doctors and medical students; the students did most of the examining.
- **"walked straight over"**: autopsies were done in the morning before the ward rounds; "straight" is our word.
- **"scrub in chlorine"**: chlorinated lime solution.
- **"By July, about one"**: 1.2% in July 1847.
- **"Vienna let him go"**: his contract was not renewed in 1849; "fired" would overstate it.
- **"every doctor in the world starts with"**: a dramatic line; hand hygiene before touching a patient is the WHO standard, not literally every doctor's first act of the day.
- **No sign of a dead body or a dying mother on screen.** Deaths are shown as empty beds with folded sheets; the autopsy table is under a sheet.

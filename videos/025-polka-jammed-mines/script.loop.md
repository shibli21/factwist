# 025 loop script: The Polka That Protected a Finnish City

Rewrite of `voiceover.txt` for a looping Short, written with the `writing-shorts-scripts` skill (write mode, steps 1 to 7). Nothing here is approved or narrated; `voiceover.txt`, `timing.json` and the build are unchanged.

- **Promise:** why the Finnish army played one polka on the radio, nonstop, for weeks.
- **Payoff (retellable):** the Soviet mines fired when their radio heard a three-note signal on one frequency, so the Finns played a busy accordion polka on that same frequency, and the mines' tuning forks couldn't pick the signal out of the music.

## 1. Voiceover

The Finnish army played one accordion polka on the radio, nonstop. You see, in 1941, Finnish troops retook Viipuri from the Soviets. Two days later, a mine went off at the castle bridge. The next day, blasts tore through a mill and the telegraph office. The Soviets who laid the mines were already gone. But Finnish engineers had found one that didn't go off. Inside a rubber bag was a radio. The order to explode came by radio, from stations behind Soviet lines. So signals men brought a radio van. An officer saw the record they had picked. An accordion? Against bombs? The operator dropped the needle anyway. It was the Säkkijärvi Polka. When it ended, he played it again. And again. Then the Soviets started sending the firing signal nonstop. The officer came back. You're still playing that? The polka kept going, for weeks. Radio listeners at home were baffled. The official story: the station was keeping the wavelength free for Helsinki. Here is why. Each mine's radio listened on one frequency for a signal of three notes. Three tuning forks inside had to pick out those notes. The polka played on that same frequency. Its flood of accordion notes buried the signal, and the forks missed it. Sappers found dozens of mines. Most never went off. So the operator dropped the needle back to the start.

**228 words** (Python `split()`). **Estimated length: 61.7 s** = 228 / (222 / 60) = 61.6 s of speech (pauses cut to 0.06 s) + 0.1 s tail. The old take ran at 237 wpm; `narrate.py` now slows anything over 222, so the estimate holds unless the take is slower (about 64.5 s at 212 wpm).

## 2. Beat table

Times are estimates at 222 wpm. Open loops: **Q1** why play one polka nonstop? **Q2** what is setting the blasts off? **Q3** will the polka do anything against bombs? **Q4** why does it work?

| Time (s) | Line | On screen | Loops |
|---|---|---|---|
| 0.0 to 3.0 | The Finnish army played one accordion polka on the radio, nonstop. | Van. Frame 1: over the operator's shoulder, the tone arm held above the turning record, the burgundy label; the needle goes down on "polka"; pill NONSTOP | opens Q1 |
| 3.0 to 5.9 | You see, in 1941, Finnish troops retook Viipuri from the Soviets. | City west road: the column marches in past the VIIPURI sign; pill VIIPURI, 1941 | (because) |
| 5.9 to 12.2 | Two days later, a mine went off at the castle bridge. The next day, blasts tore through a mill and the telegraph office. | City: smoke at the castle bridge's ends on "mine"; down the street, dust bursts from a mill and an office front marked TELEGRAPH | opens Q2 (but) |
| 12.2 to 14.6 | The Soviets who laid the mines were already gone. | The empty street, a patrol finds nobody; a sentry looks round | Q2 sharpened |
| 14.6 to 22.4 | But Finnish engineers had found one that didn't go off. Inside a rubber bag was a radio. The order to explode came by radio, from stations behind Soviet lines. | River: sappers peel the rubber bag on "rubber bag", lift the lid on "radio"; up over the bridge to a far mast sending red rings; pill RADIO INSIDE | closes Q2, opens "how do you stop a radio order?" |
| 22.4 to 27.6 | So signals men brought a radio van. An officer saw the record they had picked. An accordion? Against bombs? | Van: the officer walks up, takes the sleeve, stares, says his lines to camera | opens Q3 (therefore, then but) |
| 27.6 to 33.0 | The operator dropped the needle anyway. It was the Säkkijärvi Polka. When it ended, he played it again. And again. | Needle down; label close; the operator lifts the arm back on each "again"; pill SÄKKIJÄRVI POLKA | Q1 deepens |
| 33.0 to 35.4 | Then the Soviets started sending the firing signal nonstop. | The far mast pulses red rings without a break; red waves cross the roofs toward the city | **re-hook (53%)**: raised stake (but) |
| 35.4 to 39.2 | The officer came back. You're still playing that? The polka kept going, for weeks. | Van at dusk: the officer points; the operator nods; the tally board races up; pill FOR WEEKS | doubter doubles down; Q3 held |
| 39.2 to 44.1 | Radio listeners at home were baffled. The official story: the station was keeping the wavelength free for Helsinki. | Cafe: two listeners frown at a table radio; a newspaper on the table, headline WAVELENGTH KEPT FOR HELSINKI | a cover story keeps Q4 open (but) |
| 44.1 to 51.1 | Here is why. Each mine's radio listened on one frequency for a signal of three notes. Three tuning forks inside had to pick out those notes. | Reveal: the x-ray receiver; a three-note red wave runs from the mast to the aerial; the three forks glow and ring together; pill RADIO COMMAND | starts closing Q4 (because) |
| 51.1 to 56.5 | The polka played on that same frequency. Its flood of accordion notes buried the signal, and the forks missed it. | The accordion's gold waves pour into the aerial on the same line; the red wave fades into them; the forks only shiver; pill DROWNED OUT | closes Q1, Q3, Q4 |
| 56.5 to 58.9 | Sappers found dozens of mines. Most never went off. | City: sappers carry receiver cases off the bridge past the unbroken street; pill DOZENS FOUND | result |
| 58.9 to 61.6 | So the operator dropped the needle back to the start. | Cut back to the van: the operator lifts the arm and holds it over the start of the record, landing on frame 1's pose as the last word ends | seam |

## 3. Seam

- **Seam line:** "So the operator dropped the needle back to the start." Read on into the opening: "...back to the start. The Finnish army played one accordion polka on the radio, nonstop."
- **Loop type:** cycle. The record restarting is literally the video restarting, and "nonstop" becomes true on the replay. The line is a complete, true ending after the payoff (the polka was played without pauses).
- **Shot note (frame seam):** the last line cuts back to the van, the opening place. One image for frame 1 and the last frame: over the operator's shoulder, the steel tone arm in his fingers just above the lead-in groove, the burgundy SÄKKIJÄRVEN POLKKA label turning, the second operator at the transmitter behind, golden light. The needle must not touch the record before the cut: on "back to the start" the operator swings the arm back and holds it; in frame 1 it is still held, and it drops on "polka". The final flight eases into flight 1's starting pose (position, look point, fov) on the last frame, at the speed flight 1 starts moving. The platter turns at a fixed rate from t, so its angle jumps at the seam unless the video length is a whole number of turns: set the rate so it is (at 78 rpm a turn is 0.77 s; nudge the speed so frames x rate is a whole number), or keep the strobe dots too fine to read. The meters' needles, valve glow and pumping speaker cone must read the same at the last frame as at frame 0. Generator smoke behind the van: make it periodic or keep it out of the frame-1 shot. No changed detail; the cycle needs the frames to match.
- **Sound note:** first word at 0.0 s; the last word ends 0.1 s before the cut. If the polka is heard in the world (the van's speaker), cut it out under the last line so the needle drop at "polka" is the first time it starts, both on the first watch and on the replay. The music bed stays at about -24 dB at the end, the same as at the start, with no fade, no sting, no tail; stretch the bed so the video is a whole number of bars and cut on the bar line; a 0.1 to 0.2 s constant-power crossfade over the join. The square's room tone ends at its starting level.
- **Clashes with channel rules:** video length = narration + 0.5 s (`CLAUDE.md`, `narrate.py`) must become narration + 0.1 s; the music's final-second fade is dropped. Both follow the user's loop decision. The house formula wants the last line to be "the last fact or punchline"; the seam line is a fact (the record was restarted) and follows the payoff, so it fits.

## 4. Hook alternates (for A/B)

- Paradox: "The city was full of hidden bombs. The army's answer: a polka." (12 words)
- If you, then this: "Play this polka on the right frequency, and a bomb goes deaf." (12 words; an imperative "if" shape)

## 5. Audit

```
Script: 025 loop    Words: 228    Est. length: 61.7 s    Verdict: PASS
```

| Check | Result | Line | Fix |
|---|---|---|---|
| H1 | pass | First word at 0.0 s over the record | |
| H2 | pass | "The Finnish army" are the first three words; the old opener led with a purpose clause ("To stop more blasts,") | |
| H3 | pass | One record, played nonstop by an army: filmable and odd | |
| H4 | pass | Opens "why one polka, nonstop?"; answered at 51 to 56 s | |
| H5 | pass | 11 words; captions on | |
| C1 | pass | because ("You see"), but (blasts), but (one didn't go off), therefore ("So signals men"), but (officer), but (Soviets nonstop), but (cover story), because (reveal) | |
| C2 | pass | Longest single beat 3.5 s ("Each mine's radio..." and "Its flood..."); no "and then" joins | |
| C3 | pass | Q2 opens at 5.9 s; Q3 opens at 26 s before Q2's follow-up closes; the cover story at 40.8 s keeps Q4 open into the reveal | |
| C4 | pass | "Then the Soviets started sending the firing signal nonstop." at 33.0 s (53%), followed by the doubter coming back | |
| C5 | pass | Signals men vs hidden mines and a doubting officer; his lines are spoken in scene ("An accordion? Against bombs?", "You're still playing that?") | |
| L1 | pass | Replaced: "The danger could reach them from somewhere they couldn't even see", "What had sounded like music ... more damage", "the signal couldn't get through clearly" | each now names a mast, a cafe radio, forks |
| L2 | pass | 28 of 30 sentences 12 words or fewer; the other two are 13 | |
| L3 | pass | "The men had the streets. They had the bridges." (flourish) cut; "Here is why" kept as the reveal marker | |
| L4 | pass | 1941, Viipuri, two days, castle bridge, a mill, the telegraph office, rubber bag, Säkkijärvi Polka, Helsinki, three notes, three tuning forks, dozens | |
| P1 | pass | Explanation from 44.1 s of 61.7 (71%, the last 29%) | |
| P2 | pass | "Each mine's radio listened on one frequency for a signal of three notes." + "Its flood of accordion notes buried the signal, and the forks missed it." | |
| P3 | pass | The hook asks why one polka nonstop; the reveal says it was played on the mines' frequency to bury their signal | |
| P4 | pass | Ends on the seam line | |
| P5 | pass | Cycle reads as one breath; the ending is complete alone | |
| P6 | pass | Shot note, needle timing, platter period, sound seam and clashes written | |
| N1 | pass | 61.7 s | |
| N2 | pass | 228 words; 228 / 3.7 + 0.1 = 61.7 s | |

Biggest single fix: the reveal now names the mechanism (one frequency, a three-note signal, three tuning forks, the polka on the same frequency burying it) instead of "the signal couldn't get through clearly".

## New facts and sources

Checked on the web 2026-11-29.

- **First Viipuri blast two days after the recapture, at the castle bridge; the next day a mill and the telegraph office.** Virtual Viipuri (https://virtuaaliviipuri.fi/fi/story/9): on 31 August "räjähti ensimmäinen radiomiina aikaisemmin tuhoutuneen linnansillan molemmissa päissä" (the first radio mine went off at both ends of the already destroyed castle bridge); on 1 September the SOK mill on Havinkatu was badly damaged and the state telegraph office destroyed. Viipuri was retaken on 29 August 1941 (en.wikipedia, Finnish invasion of the Karelian Isthmus; PBS/WFYI *Fire and Ice*, both already in `script.md`).
- **Rubber bag.** en.wikipedia, Säkkijärven polkka (https://en.wikipedia.org/wiki/S%C3%A4kkij%C3%A4rven_polkka): on 28 August 1941 engineers found triggers "packed in rubber bags" with a 600 kg charge under a bridge at Antrea.
- **Signals from stations behind the front.** Virtual Viipuri: "radiosignaalista, jota rintamalinjan takana venäläiset radioasemat lähettivät".
- **The Soviets sent the firing signal continuously.** en.wikipedia, Säkkijärven polkka: from 4 September "Soviet troops were continuously transmitting the triggering triads on the same transmission frequency" (the article cites Pohjanpalo, *Viestimies* 2/1952). Yle does not mention it. One source only; see Wording to watch.
- **Three tuning forks.** en.wikipedia ("each mine had three tuning forks"); Standing Well Back (https://standingwellback.com/?p=247): "a triple tuning fork mechanism".
- **Puzzled listeners and the cover story.** Yle Elävä arkisto (https://yle.fi/a/20-117679): the endless polka "herätti kuitenkin kummastusta radiokuuntelijoissa" (puzzled radio listeners); "Asiaa selitettiin mm. halulla pitää tietty aallonpituus varattuna Helsingin asemalle" (it was explained, among other reasons, as keeping a wavelength reserved for the Helsinki station).
- **Dozens found, most did not go off.** Virtual Viipuri: "Miinoja löytyi kaupungin keskustan raivauksien yhteydessä useita kymmeniä, joista suurin osa jäi räjähtämättä Säkkijärven polkan ansiosta."
- **Sources disagree, so left out:** whether the signal was a chord (three notes at once: Wikipedia, Yle "kolmisointu") or three tones in a row (Standing Well Back). The script says "a signal of three notes". Also still out: how long it ran (weeks, months, half a year, a year), frequencies, "1,000 mines / 12 exploded", why this polka.

## Wording to watch

- **The officer** and both his lines are invented; the operator dropping the needle "anyway" is staged. The puzzled listeners and the cover story are real (Yle).
- **"Then the Soviets started sending the firing signal nonstop"** rests on Wikipedia (citing Pohjanpalo 1952) alone. If one source is not enough for this line, cut the sentence (9 words, leaving 219) and let the doubter coming back carry the re-hook (it then falls at about 56%).
- **"a mine went off at the castle bridge"**: the bridge had already been destroyed; the mine went off at both its ends. Do not show the bridge falling.
- **"a mill and the telegraph office"**: the mill was badly damaged, the telegraph office destroyed; show bursts of dust and smoke at a distance, nobody hurt.
- **"Finnish engineers had found one"**: the find (28 August, Antrea, about 40 km away) came before the Viipuri blasts; "had found" keeps the order right. The riverbank stays unnamed.
- **"signals men"**: signals officers and Yleisradio engineers did the work; the van stays generic.
- **"The polka played on that same frequency"**: the mines used three frequencies, and the Finns broadcast on them; "that same frequency" is true per mine.
- **"the forks missed it"**: Yle says the real signal still got through faintly but the dense sound "paralysed" the device; do not show the red wave stopping before the aerial.
- **"Säkkijärvi"** with umlauts; the transcriber writes "Sakyarvi". `wordcheck.py` will need the mapping, as before.
- New on-screen needs: smoke at the castle bridge's ends and the mill/telegraph bursts (city), the continuous red rings (far mast), the newspaper headline at the cafe, three forks instead of reeds in the x-ray receiver, the arm held over the lead-in groove at the end.

# 032 loop script: The Hood That Went Into the Gas Tunnel

Rewrite of `voiceover.txt` for a looping Short, written with the `writing-shorts-scripts` skill (write mode, steps 1 to 7). Nothing here is approved or narrated; `voiceover.txt`, `timing.json` and the build are unchanged. (032 has no narration yet, so adopting this costs no extra request.)

- **Promise:** why a man went into a gas-filled tunnel wearing a hood with a tail.
- **Payoff (retellable):** Morgan built the hood for fires, where hot smoke rises and the cleanest air stays near the floor, so the tail was a tube that hung down to breathe that low air.

## 1. Voiceover

He rode into a gas-filled tunnel wearing a hood with a tail. You see, in July 1916, Cleveland was digging a water tunnel under Lake Erie. But gas in the tunnel caught fire and exploded. Rescue teams went down after the miners. Man after man collapsed in the gas. Then a police officer remembered a local inventor, Garrett Morgan. He had seen Morgan demonstrate a smoke hood for firefighters. So they sent for him. Morgan arrived with his brother Frank, carrying canvas hoods. A worker at the shaft laughed. You're going down there in a sack? Morgan asked for volunteers. Only Frank and two other men stepped up. The four pulled on the hoods and went down. Deep inside, they found Gus Van Duzen face down in the mud, barely alive. He had led one of the rescue teams. A volunteer rode the lift up with him. The worker at the shaft watched it rise, and stopped laughing. Here is why the tail. Morgan built the hood for burning buildings. In a fire, hot smoke rises to the ceiling. The cleanest air stays near the floor the longest. The tail was a tube that hung down into that air. So the wearer breathed from below the smoke. Then Morgan pulled the hood back on, and went down again.

**218 words** (Python `split()`). **Estimated length: 59.0 s** = 218 / (222 / 60) = 58.9 s of speech (pauses cut to 0.06 s) + 0.1 s tail. At a slower 212 wpm take: about 61.8 s.

## 2. Beat table

Times are estimates at 222 wpm. Open loops: **Q1** why a hood with a tail? **Q2** can anyone get the men out? **Q3** will the "sack" work? **Q4** what is the tail for?

| Time (s) | Line | On screen | Loops |
|---|---|---|---|
| 0.0 to 3.2 | He rode into a gas-filled tunnel wearing a hood with a tail. | Deck. Frame 1: Morgan and Frank, hooded, in the cage under the headframe, Morgan's lantern up, the tail hanging behind him; the cage starts down and the camera rides with it | opens Q1 |
| 3.2 to 7.0 | You see, in July 1916, Cleveland was digging a water tunnel under Lake Erie. | Lake: down over the water to Crib No. 5; the tunnel line glows under the lake; pills CLEVELAND, JULY 1916 | (because) |
| 7.0 to 13.2 | But gas in the tunnel caught fire and exploded. Rescue teams went down after the miners. Man after man collapsed in the gas. | Tunnel: fire rolls out of the face, the flash on "exploded"; the cage brings rescuers down; one kneels, one sits, a third drops on "man after man" | opens Q2 (but, therefore) |
| 13.2 to 20.0 | Then a police officer remembered a local inventor, Garrett Morgan. He had seen Morgan demonstrate a smoke hood for firefighters. So they sent for him. | Demo yard: the officer's face; Morgan in the hood at the smoking tent, firefighters watching; pills GARRETT MORGAN, SAFETY HOOD; the officer sends the runner | Q1 gets a name (because, therefore) |
| 20.0 to 25.9 | Morgan arrived with his brother Frank, carrying canvas hoods. A worker at the shaft laughed. You're going down there in a sack? | Deck: Morgan and Frank walk in with the hoods; the worker points at them and laughs, says the line | opens Q3 (but) |
| 25.9 to 31.6 | Morgan asked for volunteers. Only Frank and two other men stepped up. The four pulled on the hoods and went down. | Deck: Morgan turns to the crowd; men look away; Frank and two volunteers step forward on "stepped up"; four hoods on; the cage drops | **re-hook (44 to 53%)**: nobody else will go; stake raised (but, therefore) |
| 31.6 to 37.6 | Deep inside, they found Gus Van Duzen face down in the mud, barely alive. He had led one of the rescue teams. | Tunnel: four lanterns through yellow haze; Van Duzen face down; Morgan turns him; he lifts a hand on "alive"; pill RESCUE LEADER | closes Q2 with a twist |
| 37.6 to 42.7 | A volunteer rode the lift up with him. The worker at the shaft watched it rise, and stopped laughing. | Deck: low at the shaft mouth, the cage rises with a hooded volunteer and Van Duzen; the worker's grin drops | closes Q3; Q1 still open |
| 42.7 to 45.9 | Here is why the tail. Morgan built the hood for burning buildings. | Reveal: the cut-open room on its plinth, the armchair alight; pill MORGAN'S PATENT, 1914 | starts closing Q1/Q4 (because) |
| 45.9 to 50.8 | In a fire, hot smoke rises to the ceiling. The cleanest air stays near the floor the longest. | The smoke layer comes down from the ceiling; cyan air motes stay along the floor; pills HOT SMOKE RISES, CLEAN AIR LOW | Q4 |
| 50.8 to 55.9 | The tail was a tube that hung down into that air. So the wearer breathed from below the smoke. | The tail turns x-ray, beads of air run up it from the floor to the hood; pill AIR TUBE | closes Q1 and Q4 |
| 55.9 to 58.9 | Then Morgan pulled the hood back on, and went down again. | Cut back to the deck: Morgan pulls the hood on, steps into the cage beside hooded Frank, lifts the lantern; the cage starts down and lands on frame 1 as the last word ends | seam |

## 3. Seam

- **Seam line:** "Then Morgan pulled the hood back on, and went down again." Read on into the opening: "...and went down again. He rode into a gas-filled tunnel wearing a hood with a tail."
- **Loop type:** cycle. Morgan went back into the tunnel more than once, so the end really does lead to the descent the video opens on. The line is complete alone and comes after the payoff.
- **Shot note (frame seam):** the last line cuts back to the deck, the opening place (flight 9 already plays there). One image for frame 1 and the last frame: Morgan and Frank hooded in the red cage under the headframe, Morgan's lantern raised, his tail hanging, the cage just starting down, the camera at the cage's side and riding down with it, golden light. On "pulled the hood back on" Morgan pulls it on; on "went down again" the cage starts down; the camera reaches flight 1's starting pose (position relative to the cage, look point, fov) on the last frame, moving down at the speed flight 1 starts with, and the cage's height (`cageY`) and the sheave wheel's angle equal their frame-0 values at that moment. Frank must be in the cage in both frames. Optional changed detail that still matches: put Van Duzen in a grey blanket by the rail in both the last frame and frame 1; on a first watch he is a man in a blanket, on the replay he is the man they saved. Winch-house smoke and the flywheel must be periodic or out of frame at the seam.
- **Sound note:** first word at 0.0 s; the last word ends 0.1 s before the cut. The hoist's rumble starts under "went down again" and runs on into frame 1 at the same level (start the opening's hoist sound at the level the end leaves it, not from silence). Music at about -24 dB at both ends, no fade or sting; stretch the bed to a whole number of bars and cut on the bar line, with a 0.1 to 0.2 s constant-power crossfade. The lake wind bed ends at its starting level.
- **Clashes with channel rules:** video length = narration + 0.5 s (`CLAUDE.md`, `narrate.py`) must become narration + 0.1 s; no final-second music fade. Both follow the user's loop decision. The house formula's "last line: the last fact" is met: the seam line is a fact.

## 4. Hook alternates (for A/B)

- Paradox: "Rescuers kept collapsing down there. He went in wearing a canvas hood." (12 words)
- If you, then this: "If you're trapped in smoke, the air you need is at your feet." (12 words)

## 5. Audit

```
Script: 032 loop    Words: 218    Est. length: 59.0 s    Verdict: PASS
```

| Check | Result | Line | Fix |
|---|---|---|---|
| H1 | pass | First word at 0.0 s over the cage | |
| H2 | pass | "He" in word one, over the hooded man on screen | |
| H3 | pass | A hood with a tail, a cage, a gas-filled tunnel: filmable and odd | |
| H4 | pass | Opens "why the tail?"; answered at 50.8 to 55.9 s | |
| H5 | pass | 12 words; captions on | |
| C1 | pass | because ("You see"), but (gas), therefore (rescuers), because/therefore (officer, "So they sent"), but (worker laughs), but (only two step up), therefore (they go down), but (the rescuer is the one found), because (reveal) | |
| C2 | pass | Longest single beat 3.8 s (the setup and the Van Duzen line) | |
| C3 | pass | Q2 opens at 7 s; Q3 opens at 22 s before Q2 closes at 31.6 s; Q1 stays open to 55.9 s | |
| C4 | pass | "Only Frank and two other men stepped up." at 27.0 s (46%) with the worker's mockery just before | |
| C5 | pass | Morgan vs the gas and a mocking worker; his line is spoken in scene ("You're going down there in a sack?") and he is paid off ("stopped laughing") | |
| L1 | pass | Cut or replaced: "There had been someone left to bring out.", "That was the point of making it hang so low.", "The rescue crew had taken the hoods into real danger.", "A man who'd gone down to help was alive because somebody came back for him." | each now names a person, an act or an object |
| L2 | pass | 23 of 25 sentences 12 words or fewer; the other two are 14 | |
| L3 | pass | No repeats ("Deep inside" used once; one "Then" in the body, one in the seam) | |
| L4 | pass | July 1916, Cleveland, Lake Erie, Garrett Morgan, Frank, two volunteers, Gus Van Duzen, canvas hoods | |
| P1 | pass | Explanation from 42.7 s of 59.0 (72%, the last 28%) | |
| P2 | pass | "In a fire, hot smoke rises to the ceiling. The cleanest air stays near the floor the longest." + "The tail was a tube that hung down into that air." | |
| P3 | pass | The hook asks why the tail; the reveal says what the tail was for. It says what the hood was built to do, not that the tube saved him in the tunnel (see Wording to watch) | |
| P4 | pass | Ends on the seam line | |
| P5 | pass | Cycle reads as one breath; complete alone | |
| P6 | pass | Shot note with cage height, sheave and camera match, sound seam, clashes | |
| N1 | pass | 59.0 s | |
| N2 | pass | 218 words; 218 / 3.7 + 0.1 = 59.0 s | |

Biggest single fix: the last 20 seconds now end on acts (the cage rising, the doubter going quiet, Morgan going back down) instead of four commentary sentences, and the reveal states the mechanism once, plainly.

## New facts and sources

Checked on the web 2026-11-29.

- **Rescue teams collapsed one man after another.** Carnegie Hero Fund (https://www.carnegiehero.org/behind-the-scenes-shedding-light-on-the-complicated-case-of-black-inventor-garrett-morgan/): in Johnston's party "five of the men had collapsed"; in Van Duzen's party members "began collapsing" until he "was overcome and collapsed".
- **Van Duzen led a rescue team and was found face down, barely alive.** Carnegie: he recruited workers and led them in; Morgan's party found him "facedown in the mud, barely alive".
- **A volunteer rode the lift up with him.** Carnegie: Clancy took Van Duzen to the elevator "and rode it to the crib", while Morgan and the others kept searching.
- **Only Frank and two other men volunteered.** Carnegie: "Only Frank, Clancy, and another man, Thomas Castleberry, volunteered."
- **Morgan went back in.** Lemelson-MIT (https://lemelson.mit.edu/resources/garrett-morgan): the crew went in "again and again"; Wikipedia, Garrett Morgan (https://en.wikipedia.org/wiki/Garrett_Morgan): "Morgan personally made four trips into the tunnel". Carnegie describes one entry and does not say either way. The script says "went down again" and gives no number.
- **Canvas hood.** Lemelson-MIT: "a canvas hood placed over the head".
- **Clean air low, below the smoke.** US Patent 1,090,936 (inlet at "the lowest stratum of air"; "Usually the air near the floor is pure enough to be easily breathed") and US Patent 1,113,675 ("the lower portion of the room will be comparatively free from smoke for some time"), both in `script.md`; Wikipedia: tubes "hung near the ground to draw clean air beneath the rising smoke".
- **Left out because sources disagree:** that police and firemen refused to go in (Lemelson says so; Carnegie's account of whether firefighters went down first is inconsistent), the number of trips (four, or "again and again"), the mouth-to-mouth (Lemelson only), the death toll, how many he saved, the date (24 or 25 July), the air bag vs the tube in the tunnel, the wet sponge in the tube (Lemelson, Wikipedia; not needed).

## Wording to watch

- **The worker at the shaft**, his laugh, his line and "stopped laughing" are invented. No doubter is recorded by name.
- **"a sack"** is the doubter's word for the canvas hood; the narrator never calls it that.
- **"Man after man collapsed in the gas"**: true of two rescue parties (Carnegie). Show men kneeling and sitting, no bodies.
- **"Deep inside, they found Gus Van Duzen"**: no pill with his name over a face is needed beyond RESCUE LEADER; if a name pill is used, the script names him, so it is allowed.
- **"Then Morgan pulled the hood back on, and went down again"**: the order is compressed. Carnegie has Morgan still below when the lift went up; he came up and went back later. Show him on the deck putting the hood back on, not riding up with Van Duzen.
- **The reveal** plays in a burning room, as `facts.md` asks: it says what the hood was built to do. Do not draw the tube drawing clean air in the tunnel, and do not suggest the hood made the gas safe (the Carnegie Hero Fund describes an air bag for that night).
- **"local inventor"**: Morgan lived and worked in Cleveland; the officer stays generic.
- **Hook verb**: "rode into" covers the cage ride down the shaft into the tunnel; the old hook said "descended".
- New on-screen needs: a third rescuer collapsing in flight 3, men looking away on "volunteers", the worker's grin dropping, the end-of-video descent matched to flight 1.

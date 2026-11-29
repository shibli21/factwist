# 020 loop script: The Brick That Tested America's Wine Ban

Rewrite of `voiceover.txt` for a looping Short, written with the `writing-shorts-scripts` skill (write mode, steps 1 to 7). Nothing here is approved or narrated; `voiceover.txt`, `timing.json` and the build are unchanged.

- **Promise:** why a company selling grape bricks warned buyers never to add sugar.
- **Payoff (retellable):** the brick had no alcohol, so wine only appeared at home if the buyer did the four things the warning forbade; those four "don'ts" were the recipe, and because they were written as "don'ts" they also helped the company argue that it never meant anyone to break the law.

## 1. Voiceover

A company sold grape bricks with a warning: do not add sugar. You see, in 1931, America was under Prohibition. Selling wine was a crime. So a California company sold Vino Sano. It was a solid block of grape concentrate. About the size of a pound of butter. It came in sherry, port and claret. The instructions came as warnings. Do not dissolve it in a gallon of water. Do not add sugar. Do not shake it every day. Do not pour it off after three weeks. A dry campaigner read the sheet and slapped it down. That's not a warning. That's a recipe. The Anti-Saloon League complained. That August, federal agents raided the company's New York sales office. They arrested the manager and two salesmen. They seized thousands of bricks. The campaigner watched the crates go. Got them. But then the national manager, Karl Offer, wired from California. He alone was responsible, he said, and he wanted to be charged too. The campaigner frowned. He wants to be charged? Here is the trick. The brick itself had no alcohol. The law let families make fruit juice at home. If a buyer did all four forbidden things, it became thirteen percent wine. To prosecute, agents had to prove the company meant that. And the sheet said, in writing: do not. The warning was the recipe and the alibi.

**228 words** (Python `split()`). **Estimated length: 61.7 s** = 228 / (222 / 60) = 61.6 s of speech (pauses already cut to 0.06 s; `narrate.py` measures wpm over that) + 0.1 s tail. A take that comes back slower than 222 wpm is not sped up past it, so the real length may run to about 64 s (at 212 wpm); still inside 55 to 70 s.

## 2. Beat table

Times are estimates at 222 wpm from 0.0 s. Open loops: **Q1** why warn against sugar? **Q2** will the campaigner get them? **Q3** why would the boss ask to be charged? **Q4** how could the company sell it at all?

| Time (s) | Line | On screen | Loops |
|---|---|---|---|
| 0.0 to 3.2 | A company sold grape bricks with a warning: do not add sugar. | Office counter. Frame 1: close on the wrapped brick with its warning sheet on the walnut counter, the clerk's hand on it; pulling back as he slides it across; pill DO NOT ADD SUGAR | opens Q1 |
| 3.2 to 6.8 | You see, in 1931, America was under Prohibition. Selling wine was a crime. | Street: the padlocked saloon, a policeman snaps the lock on "crime"; pill 1931 | (because) |
| 6.8 to 13.0 | So a California company sold Vino Sano. It was a solid block of grape concentrate. About the size of a pound of butter. | Packing shed: the press comes down on "solid", the purple block drops out; the brick beside a pound of butter on "butter" | (therefore) |
| 13.0 to 16.2 | It came in sherry, port and claret. The instructions came as warnings. | The wrapper drops a SHERRY, a PORT and a CLARET brick in their bins; a hand lays the warning sheet on each | Q1 sharpened |
| 16.2 to 23.5 | Do not dissolve it in a gallon of water. Do not add sugar. Do not shake it every day. Do not pour it off after three weeks. | Macro over the warning sheet: each DO NOT row underlined in red on its words; a jug, a sugar bowl, a shaken jug, a calendar at 3 WEEKS appear one by one beside it | Q1 points to an answer |
| 23.5 to 29.2 | A dry campaigner read the sheet and slapped it down. That's not a warning. That's a recipe. The Anti-Saloon League complained. | League office: she reads, slaps the sheet on the desk on "slapped", says her lines to camera, stamps COMPLAINT on "complained" | opens Q2 (but) |
| 29.2 to 35.4 | That August, federal agents raided the company's New York sales office. They arrested the manager and two salesmen. They seized thousands of bricks. | Street to office: agents at the door on "raided"; the manager and two salesmen hands up; agents carry crates; pills AUGUST 1931, 3 ARRESTED, THOUSANDS SEIZED | **re-hook (47%)**: raised stake; Q2 nearly closed (therefore) |
| 35.4 to 37.6 | The campaigner watched the crates go. Got them. | Sidewalk: crates go out; she folds her arms and says "Got them." | Q2 seems closed |
| 37.6 to 43.8 | But then the national manager, Karl Offer, wired from California. He alone was responsible, he said, and he wanted to be charged too. | Telegraph office: Offer at the stand, the key clicking; the form reads I ALONE AM RESPONSIBLE; pill KARL OFFER, NATIONAL MANAGER | opens Q3 (but) |
| 43.8 to 45.9 | The campaigner frowned. He wants to be charged? | League office: she lowers the newspaper with the telegram story, frowning, and says the line | Q3 held open |
| 45.9 to 48.6 | Here is the trick. The brick itself had no alcohol. | Reveal showroom: the giant brick turns, its wrapper goes see-through; pill NO ALCOHOL | starts closing Q4 (because) |
| 48.6 to 51.1 | The law let families make fruit juice at home. | The Prohibition Act open at SECTION 29; the page glows on "home" | Q4 |
| 51.1 to 54.6 | If a buyer did all four forbidden things, it became thirteen percent wine. | The jug: the four DO NOT rows tick off one by one, the juice darkens and fizzes; pill 13% WINE | closes Q1 |
| 54.6 to 59.5 | To prosecute, agents had to prove the company meant that. And the sheet said, in writing: do not. | The brass balance: INTENT? on one pan; the warning sheet drops on the other on "do not" and the beam tips | closes Q3 and Q4 |
| 59.5 to 61.6 | The warning was the recipe and the alibi. | Cut back to the office counter: macro on the sheet's DO NOT ADD SUGAR line, pulling back to frame 1's pose as the last word ends | seam |

## 3. Seam

- **Seam line:** "The warning was the recipe and the alibi." Read on into the opening: "...the recipe and the alibi. A company sold grape bricks with a warning: do not add sugar."
- **Loop type:** echo. On the replay "do not add sugar" is heard as a recipe step. The last line also works alone as the punchline.
- **Shot note (frame seam):** the last line cuts back to the office counter, the opening place (flight 10 already sits there). One image for frame 1 and the last frame: close on the wrapped brick with the warning sheet on it, on the walnut counter, the clerk's right hand flat on the brick about to slide it, the customer's hand reaching in from the right, low sun through the street window. The final flight starts closer (a macro on the sheet's DO NOT ADD SUGAR line) and pulls back so it reaches flight 1's starting pose (position, look point, fov) on the last frame, moving outward at the speed flight 1 starts with; flight 1 keeps pulling back from there, so the motion runs on through the cut. The clerk and the customer end in their frame-1 poses. No changed detail: the change of meaning is carried by the words, so the frames can match exactly. Anything driven by time in that place (the pendant lamps' sway, dust motes, the clock hands) must read the same at the last frame as at frame 0, or be still.
- **Sound note:** first word at 0.0 s; the last word ends 0.1 s before the cut. Music under the reveal and the last line stays at about -24 dB, the same level it starts at, with no fade, no sting and no reverb tail. Cut the bed on a bar line: stretch its tempo a few percent so the video length is a whole number of bars, then the end of the bed flows into its own start. Smooth any click with a 0.1 to 0.2 s constant-power crossfade across the join. The office room tone ends at the level it starts at.
- **Clashes with channel rules:** `CLAUDE.md` says video length = narration + 0.5 s, and `narrate.py` sets `frames` that way; for this loop `frames` must be narration + 0.1 s (set by hand after narration, or a flag in `narrate.py`). The music rule "fading only in the final second" is replaced by the loop decision (no fade). Both are the user's 2026 loop decision; no other clash.

## 4. Hook alternates (for A/B)

- Paradox: "Wine was banned. Yet this brick came with a recipe for it." (12 words)
- If you, then this: "If you ignored this brick's four warnings, you got thirteen percent wine." (12 words)

## 5. Audit

```
Script: 020 loop    Words: 228    Est. length: 61.7 s    Verdict: PASS
```

| Check | Result | Line | Fix |
|---|---|---|---|
| H1 | pass | First word at 0.0 s over frame 1, no title card | |
| H2 | pass | "A company ... grape bricks" in the first four words; date moved to line 2 | |
| H3 | pass | A brick, a printed warning, "do not add sugar": filmable and odd | |
| H4 | pass | Opens "why warn about sugar?"; answered at 51 to 61 s | |
| H5 | pass | 12 words; word captions on | |
| C1 | pass | because ("You see"), therefore ("So"), but (campaigner), therefore (raid), but (telegram), because (reveal) | |
| C2 | pass | Longest single beat 3.5 s (the "thirteen percent" line); the 16-word sentence was split in two | |
| C3 | pass | Q1 open to 54.6 s; Q2 opens at 23.5 s before Q1 closes; Q3 opens at 37.6 s before Q2 is answered | |
| C4 | pass | The raid at 29.2 to 35.4 s (47 to 57%) raises the stake; the campaigner doubles down with "Got them." | |
| C5 | pass | Company vs campaigner and agents; every doubter line spoken in scene ("That's not a warning. That's a recipe.", "Got them.", "He wants to be charged?") | old "Nobody writes warnings that specific by accident" and the watching line replaced |
| L1 | pass | Every sentence names an object, act or person; "The warning could be read as evidence of intent..." (commentary) replaced by the balance and "in writing: do not" | |
| L2 | pass | 30 of 32 sentences 12 words or fewer; the other two are 13 | |
| L3 | pass | No transitions or repeats; "Here is the trick" kept as the 0.8 s reveal marker the house formula uses | |
| L4 | pass | 1931, Vino Sano, pound of butter, sherry/port/claret, gallon, three weeks, two salesmen, Karl Offer, thirteen percent | |
| P1 | pass | Explanation from 45.9 s of 61.7 (74%, the last 26%) | |
| P2 | pass | "The brick itself had no alcohol." + "If a buyer did all four forbidden things, it became thirteen percent wine." | |
| P3 | pass | The hook asks why a sugar warning; the reveal says the warnings were the steps to wine and the legal cover | |
| P4 | pass | Ends on the seam line, nothing after | |
| P5 | pass | Echo reads as one breath; the last line is complete alone | |
| P6 | pass | Shot note, motion match and sound seam written; two pipeline defaults listed | |
| N1 | pass | 61.7 s, inside 55 to 70 | |
| N2 | pass | 228 words, inside 210 to 230; 228 / 3.7 + 0.1 = 61.7 s | |

Biggest single fix: the reveal now states the mechanism in two plain sentences (no alcohol in the brick; the four forbidden steps make thirteen percent wine), and the doubter speaks committed lines.

## New facts and sources

All from TIME, "PROHIBITION: Wine Bricks", 17 August 1931 (https://time.com/archive/6747657/prohibition-wine-bricks/), re-read on the web 2026-11-29. They were known before but left out of the old script; no source disagrees with them.

- The four warnings: "Instructions came in the form of warnings against dissolving the brick in a gallon of water, adding sugar, shaking daily and decanting after three weeks." (Script: "The instructions came as warnings" and the four "Do not" lines; "pour it off" = decant.)
- Thirteen percent: "Unless the buyer eschewed these processes, 13% wine would be produced."
- Intent: "Prohibition Director Woodcock explained again & again that he could prosecute only if an intent to violate the law was shown and intent was very hard to prove." and "Vino Sano's 'Don'ts' were designed to prove that the intent of each sale was not to violate the law."
- Port as a flavour: "flavored sherry, champagne, port, claret, muscatel" (TIME, already in `script.md`).
- Seizures: TIME says 3,000; a trade paper reportedly 5,000. The script keeps "thousands".

## Wording to watch

- **The campaigner** and her three lines are invented (the League's complaint is real). Nothing on screen makes her a League officer. "The campaigner frowned" while reading the telegram story in a newspaper is staged: TIME reported the telegram, but no source says how she heard.
- **"He alone was responsible, he said, and he wanted to be charged too."** TIME: he wired Attorney General Mitchell "that he alone was responsible ... and wanted to be included in any forthcoming indictments". "Charged" stands for "indicted"; the telegram prop goes to ATTY GEN MITCHELL, WASHINGTON DC.
- **"Selling wine was a crime"** is more exact than the old "Wine was banned": the Volstead Act banned making and selling intoxicating liquor, and Section 29 tolerated home "fruit juice".
- **"The brick itself had no alcohol"** does not claim the brick was legal. Its legality was disputed (the raid; in October 1931 a federal ruling limited Section 29 to fresh grapes, after this story). Do not add "so it was legal".
- **"thirteen percent"** must be spoken in words; `wordcheck.py` must map "13%" in the transcript to "thirteen percent".
- **"The warning was the recipe and the alibi"** is the narrator's reading. "Alibi" is used loosely for "excuse in writing" (TIME: the Don'ts were "designed to prove" lawful intent). The case's outcome is unknown and is still left out.
- **"That August"**: the raid was in early August 1931 (TIME's issue of 17 August says "last week").
- New on-screen props this needs: the macro sheet with four DO NOT rows (the old sheet showed three), a newspaper for the campaigner, the four-step jug in the reveal.

# Top 20 Shorts, watched with the agy CLI

Each of the 20 most-viewed Shorts in the latest 120 was downloaded at 480p and watched (frames and audio) by `agy` with `gemini-3.8-flash-high`. One note per video is in `agy/<video id>.md`; the prompt is `agy/prompt.txt`. Two runs timed out and were rerun; all 20 finished. The counts below come from those notes and from the captions, and were not re-checked by a second viewer.

## What the 20 share

- **Look:** 19 of 20 put flat 2D round-head characters with stick limbs in shaded 3D or layered 2.5D sets. The other one is an older comic voice-over.
- **Camera:** it moves in nearly every shot: push-ins, orbits, crane moves, and cutaways into the machine at the reveal.
- **Picture change:** every 1.5 to 4 seconds.
- **Captions:** bold white sans-serif with a heavy black outline, 1 to 3 words at a time, in step with the voice.
- **Voice:** one fast, young American male narrator, 200 to 245 words a minute. In about half, he also acts the characters' lines.
- **Sound:** a low driving music bed plus an effect for almost every action (clinks, creaks, crashes).
- **Length:** 39 to 67 seconds for the 19 story Shorts; 14 of them run 55 seconds or more.
- **Ending:** 18 of 19 story Shorts stop on a punchline or the last fact. One ends on a question to the viewer. None asks for a like or a follow.
- **Shape:** hook in the first 3 to 6 seconds, mockery or a false alarm by 0:15, the mechanism reveal in the last quarter.

## The 20

| # | Short | Views | Length | Hook (first words) |
|---|---|---|---|---|
| 1 | [The Ancient Jar That Warned an Empire](https://www.youtube.com/shorts/VS1Z_Q-Klt8) | 35M | 65 s | He put a bronze ball in a dragon's mouth |
| 2 | [Why Perfect Railroads Don't Work](https://www.youtube.com/shorts/7xS87iActkU) | 31M | 65 s | He sawed gaps into a railroad every 39 feet |
| 3 | [The Job Nobody Wants in Japan](https://www.youtube.com/shorts/0m6G8pDtzNs) | 19M | 61 s | It's impossible to get fired in Japan, but |
| 4 | [Why Sailors Carried Storm Oil](https://www.youtube.com/shorts/Mz72MuPgnGY) | 16M | 65 s | He poured cooking oil into the sea |
| 5 | [The Window That Breaks Japan's Gambling Law](https://www.youtube.com/shorts/eQR3pgMiUF0) | 16M | 45 s | Gambling is illegal in Japan. Yet |
| 6 | [Your Brain's Secret Idea Zone](https://www.youtube.com/shorts/PL-Yro2meY4) | 16M | 39 s | If you fall asleep holding two steel balls |
| 7 | [What the Grave Bell Really Meant](https://www.youtube.com/shorts/GM9UKnZ6JFw) | 14M | 60 s | They buried a man alive with a bell tied to his finger |
| 8 | [This Shape Saved Roller Coasters](https://www.youtube.com/shorts/QlDPMzGmYac) | 13M | 63 s | He bent the roller coaster's loop out of shape |
| 9 | [The Instinct That Makes You Crash](https://www.youtube.com/shorts/aD73kaL_PtY) | 11M | 60 s | If you plant a tree beside an empty road |
| 10 | [The Pink Prison Cell Experiment](https://www.youtube.com/shorts/HxqtHI62otM) | 11M | 65 s | They painted the cell pink |
| 11 | [Why Cashiers Keep Winning The Lottery](https://www.youtube.com/shorts/VKsamN3Fk4U) | 10M | 58 s | He scanned a customer's lottery ticket |
| 12 | [The Burglar Who Only Moved Furniture](https://www.youtube.com/shorts/nzbkkEZFM8g) | 10M | 58 s | A man snuck into a family's house every night |
| 13 | [Levels of Pirate Cannonballs](https://www.youtube.com/shorts/lnYLIWP2l-I) | 10M | 64 s | If your ship got hit by a cannonball |
| 14 | [Why the Second Draw Always Wins](https://www.youtube.com/shorts/LC8hYwUZ-kU) | 9.9M | 56 s | The fastest gun in the West had one rule |
| 15 | [How One Cart Stopped an Entire Army](https://www.youtube.com/shorts/i4hYq1oSXTg) | 9.7M | 67 s | He drilled 82 holes into the wood |
| 16 | [An Unstoppable Spear vs an Unbreakable Shield](https://www.youtube.com/shorts/PLe2Gu3FDuA) | 9.6M | 45 s | A blacksmith sold a spear that could pierce anything |
| 17 | [Why Humans Can't Pick Random Numbers](https://www.youtube.com/shorts/TgyHSIttwdM) | 9.6M | 47 s | If you ever fake a number |
| 18 | [What If Humans Invented Teleportation?](https://www.youtube.com/shorts/WbRdDyaPuAU) | 7.3M | 54 s | When humans invent teleportation, billions will die |
| 19 | [How Mine Salting Worked](https://www.youtube.com/shorts/TRUkQ1wbV2E) | 7.2M | 61 s | He loaded the shotgun with gold |
| 20 | [Everyone Ignores The Sign](https://www.youtube.com/shorts/_pmioleoeAE) | 7.0M | 10 s | (comic voice-over, older format) |

## Transitions and camera flow (measured 2026-11-24)

`analyze_transitions.py` measured four top videos frame by frame (`transitions/transitions.json`, strips in `transitions/`):

- **Few real cuts:** 7 to 16 per video. The "picture change every 1.5 to 4 seconds" comes from the camera moving to a new subject, not from cutting.
- **Long continuous flights:** the longest unbroken shot runs 10 to 33 seconds. The camera flies through the set, passing close to characters, who often fill half the frame.
- **The camera never stops:** under 2% to 5.5% of frames are still.
- **No fades:** at most one dip per video. Cuts land on a camera that is already moving, often a crash zoom into a subject (into a mouth, which becomes a windshield view) or a fast whip with a motion smear.

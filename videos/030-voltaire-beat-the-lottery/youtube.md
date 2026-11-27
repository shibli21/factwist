# YouTube upload: 030-voltaire-beat-the-lottery

Files: `out/final.mp4` (1080x1920, 30 fps, 53.3 s, burned-in captions; the full render is queued centrally), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (38 characters)

The Writer Who Beat the King's Lottery

## Description

In 1729 Paris ran a lottery to pay back holders of nearly worthless city bonds, and the state added money to the pot. Voltaire and a mathematician friend noticed what the rules gave away. 🎟️

A ticket cost a thousandth of the bond it came with, so a small bond bought a cheap ticket, yet every ticket was one slip in the same draw. Charles-Marie de La Condamine, Voltaire and a group of friends bought cheap bonds and whole books of tickets. Their names came up draw after draw; La Condamine alone was recorded with thirteen winning tickets. The finance chief, Le Peletier des Forts, said they had broken the rules. The royal council found that they had not.

Based on real events. Dialogue is dramatised. Most details come from one historian's account (Roger Pearson), and sources differ on the start date and on how much the group won, so neither is given here.

Sources: Roger Pearson, "Voltaire's Luck", Lapham's Quarterly (from *Voltaire Almighty*, 2005); Smithsonian Magazine, "Voltaire, Enlightenment Philosopher and Lottery Scammer" (2017); BBC Mundo (2017); Frankenburg, "Voltaire and gambling", International Gambling Studies 22 (2022).

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #truestory #history

## Tags

the writer who beat the kings lottery, voltaire, voltaire lottery, la condamine, lottery loophole, paris 1729, french history, enlightenment, louis xv, lottery math, expected value, how lotteries work, history facts, true story, animated history, Factwist

## Thumbnail

- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel and are still rolling out, so the option may be missing.
- If it is missing, pick the frame at about 0:36.4 in the frame selector (Desforts points at La Condamine in front of the drum). It is the thumbnail's own moment (frame 1092).
- Text: HE BEAT THE / KING'S *LOTTERY*. Made with `node tools/thumbnail.mjs 030-voltaire-beat-the-lottery --frame 1092 --text "HE BEAT THE|KING'S *LOTTERY*"` (in `engine/`). Frames 80 (the hook's cheer beside the drum) and 66 were tried and were weaker: Voltaire cut by the edge, the drawer's back of head.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Visibility: not uploaded yet.
- Pinned comment: source link https://www.laphamsquarterly.org/luck/voltaires-luck (Pearson, "Voltaire's Luck").

## Known faults (checked on stills at every beat on the real times, and one 3 s motion test in phase 1; nobody has watched it in motion at full length or listened to it)

- The narration runs at about 235 wpm, above the 215 to 220 house pace, so the video is 53.3 s (target 55 to 70).
- The drawer at the drum shows the back of his head for a moment while he reaches into the hatch.
- Desforts walks in side-on; his face shows only as he arrives on "object".
- La Condamine writes with his head down for the first second of the salon flight; the councillors look down at the decree for most of their short flight.
- In the reveal close-ups the drum is cut by the frame edge; the hall's swing from the drum to the winners board takes 0.8 s and is fast.
- Interior frames measure mean luma about 0.47 to 0.52, above the 0.33 to 0.42 target.
- The thumbnail frame carries the in-world DESFORTS pill.
- The mix is checked as `out/.build/mix.wav` only (-19.9 LUFS before the final normalisation to -14); sound sync is by word times, not by ear.

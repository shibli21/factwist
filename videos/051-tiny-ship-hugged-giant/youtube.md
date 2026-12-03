# YouTube upload: 051-tiny-ship-hugged-giant

Files: `out/final.mp4` (1080x1920, 30 fps, 63.40 s, burned-in captions; **loops**: the last frame leads straight back into the first), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (33 characters)

The Tiny Ship That Hugged a Giant

(Alternate: "Why 32 Guns Couldn't Hit a Tiny Ship", 36 characters.)

## Description

He steered his tiny ship straight into the side of a giant warship, and that is why he won. ⚓

In May 1801, off Barcelona, Lord Cochrane commanded HMS Speedy, a 14-gun brig with 54 men. She was so small that he could walk the deck with her whole broadside, seven four-pound balls, in his pockets. The Spanish xebec-frigate El Gamo came out against him: 32 guns and over 300 men. Cochrane hoisted American colours, and the Spanish held their fire. Then he ran Speedy right alongside, so close that her yards locked in the Gamo's rigging. The Gamo's guns were mounted too high and could not be depressed far enough: her broadsides went through Speedy's sails and rigging, over the deck. Speedy's own guns, their fronts raised on blocks, fired up through the Gamo's sides. When the Spanish gathered to board, Cochrane pulled away, fired into them and closed again. Then he sent almost every man across, some with blackened faces to look like pirates, leaving only the ship's doctor at the wheel. A sailor hauled down the Spanish flag, and the Spanish crew, thinking their officers had surrendered, stopped fighting.

Based on real events. The crew's words are dramatised. The cutaway in the last scene is not to scale.

Sources: Wikipedia, "Action of 6 May 1801"; Wikipedia, "HMS Speedy (1782)"; Royal Museums Greenwich, a print of the action (collections object 147935); War History Online, on HMS Speedy and El Gamo.

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #history #navalhistory

## Tags

the tiny ship that hugged a giant, hms speedy, lord cochrane, thomas cochrane, el gamo, action of 6 may 1801, speedy vs gamo, napoleonic wars, age of sail, naval history, royal navy history, sailing warship, broadside, cannon, xebec, frigate, history facts, true story, animated history, history shorts, Factwist

## Thumbnail

- `node tools/thumbnail.mjs 051-tiny-ship-hugged-giant --frame 1010 --text "TOO *CLOSE*|TO HIT"` (in `engine/`): from above, Speedy pressed against the Gamo's side with the red caps at the rail and Speedy's sails shot through (33.7 s). Also tried: Cochrane at the wheel in the hook (frames 30 and 80: the text covers his face), the broadside from Speedy's deck (frame 905, smoke) and the slam (frame 760), the reveal's CLOSE: MISS (frame 1650); the two hulls touching read the title fastest.
- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel and are still rolling out, so the option may be missing; if so, pick the same moment in the frame selector.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Voice: ElevenLabs "Factwist Storyteller Bright" (preset `el_bright`), the paid account (commercial licence).
- Visibility: not uploaded. Nothing has been published.
- Pinned comment (post once public): source link https://en.wikipedia.org/wiki/Action_of_6_May_1801 (the battle, the American colours, the guns too high to depress, the boarding, the doctor at the helm, the flag), with https://en.wikipedia.org/wiki/HMS_Speedy_(1782) for the broadside in his pockets and the guns raised on blocks.

## Known faults (checked on stills at every beat, one 3 s motion test, contact sheets of two final renders and two agy QA reviews; nobody has watched it in motion at full length or listened to it)

- QA: round 1 FIX (4 medium, 2 low, all fixed), round 2 PASS (`qa/report.md`).
- The narration runs the s of "guns" into "sat" at 49.4 s ("her gun sat high"), so transcribers hear "gun". Judged acceptable, no retake; listen before uploading.
- `spatialcheck.mjs` ends with 10 findings, all in the boarding flight (36.6 to 42.6 s): FEET and LIMB lines on the steep boarding ladder, where the check's centre ray falls between the treads (feet are planted on the treads), and one soot-pot dip that stops 23 cm short.
- The pace is calmer than Ricks Clips: `measure_pace.py` gives 209 wpm, a median motion of 0.052 widths/s and 34% nearly still frames (target about 0.07 and 30%).
- The ladder, the soot pot and the reveal's cutaway are staging; the cutaway is not to scale. The far crews in the open-sea shots are simple stand-in figures.
- Generated sounds (broadside, Speedy's guns, the slam, the sail tear, the sea bed) were checked by loudness shape only.

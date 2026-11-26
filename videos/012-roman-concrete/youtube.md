# YouTube upload: 012-roman-concrete

Files (after the central render): `out/final.mp4` (1080x1920, 30 fps, 56.9 s, burned-in captions), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (38 characters)

Why Rome's Lumpy Concrete Heals Itself

## Description

Roman concrete is full of little white lumps. For decades experts blamed sloppy mixing. They turned out to be why it lasts. 🏛️

The Pantheon has the largest unreinforced concrete dome in the world and has stood for nearly nineteen hundred years. In January 2023 a team led by Admir Masic at MIT published a study of mortar from an ancient city wall at Privernum, near Rome. The white lime lumps had formed at high temperature, which points to mixing with quicklime ("hot mixing"). When the team cracked their own lumpy concrete and ran water through it, the crack sealed within a month and the water stopped; a sample without lumps kept leaking. Water dissolves lime from a broken lump, and it hardens again in the crack.

Based on real research. The Roman worker, the scoffing foreman and the crumbling car park are dramatised. The study does not show that the Romans made the lumps on purpose.

Sources: Seymour and others, "Hot mixing: Mechanistic insights into the durability of ancient Roman concrete", Science Advances, 6 January 2023; MIT News, "Riddle solved: Why was Roman concrete so durable?", 6 January 2023.

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #history #science

## Tags

why rome's lumpy concrete heals itself, roman concrete, self healing concrete, lime clasts, hot mixing, quicklime, pantheon dome, admir masic, mit roman concrete, privernum, ancient engineering, materials science, history facts, true story, animated history, science shorts, Factwist

## Thumbnail

- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel and are still rolling out, so the option may be missing.
- If it is missing, pick the frame at about 0:01.5 in the frame selector (the expert with his magnifier at the lumpy wall). It is the thumbnail's own moment (frame 45).
- Text: ROME'S *LUMPY* / CONCRETE. Made with `node tools/thumbnail.mjs 012-roman-concrete --frame 45 --text "ROME'S *LUMPY*|CONCRETE"` (in `engine/`). A second try at frame 640 (the foreman scoffing at the steaming pit) read less clearly and was dropped.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Visibility: not uploaded yet.
- Pinned comment: source link https://news.mit.edu/2023/roman-concrete-durability-lime-casts-0106 (MIT says the crack healed "within two weeks"; the paper ran the test for 30 days, so the video says "within a month").

## Known faults (checked on still frames and one 3-second motion test; nobody has watched the full video in motion or listened to the mix)

- The first central render had black textures from about 24 s on. Textures are now warmed up on each tab's first frame (see `script.md`, quality pass); confirm on the new render.
- The worker's shovel still does not read as a clean scoop-and-tip; the lime now falls from the blade.
- The opening is a close-up: the expert's head fills much of the frame.
- The car park and its BUILT 1975 plaque are an invented stand-in for "a few decades", not a real structure.
- The narration runs at 228 wpm, a little above the channel's 215 to 220 target.

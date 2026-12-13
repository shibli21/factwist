# YouTube upload: 101-dug-under-leaning-tower (v2, 2026-12-06)

Files: `out/final.mp4` (1080x1920, 30 fps, 59.13 s, burned-in captions, no loop), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

v2 is the first video on the travelling camera (`research/RicksClips3000/camera-v2.md`): the script rewritten with `writing-shorts-scripts` (198 words, from 223) and approved by the user on 2026-12-06; one new ElevenLabs take in the locked voice (Bright with 0.3 s breaths, sped to 212 wpm); 13 long takes instead of v1's 22 short shots, each landing on its words and travelling between them (swoops, cranes, orbits), two fly-throughs across the square with heavy motion blur, short dissolves on a moving camera into and out of the office, cafe and cut-away. Three agy QA rounds (`qa/report.md`). v1 (65.9 s) is kept in `v1/`.

## Title (39 characters)

The Man Who Dug Under the Leaning Tower

(Alternate for an A/B test: "Why They Dug Under the Leaning Tower", 36 characters.)

## Description

He saved the Leaning Tower of Pisa by digging under it. Here's why that worked. 🏛️

By 1990 the tower leaned so far that Italy closed it to visitors. Six hundred tonnes of lead were stacked on its high north side, and it barely moved. In 1995 the ground was frozen with liquid nitrogen to fit steel anchors, and one night in September the tower leaned further: the engineers called it Black September. Then the London engineer John Burland pushed the idea of underexcavation: from 1999, thin drills took small amounts of soil from under the high north side, a bucket or so at a time, and slowly the tower began to stand up. Like trimming the long leg of a wobbly café table: the south side had sunk into soft ground, so lowering the north side brought it back. By 2001 the top had come back about half a metre and the doors reopened. They stopped on purpose, with the lean still there.

Based on real events. The worker and his line are dramatised; the café-table comparison is ours. Underexcavation was first proposed decades earlier (by Fernando Terracina, 1962); Burland championed it.

Sources: John Burland, "The stabilisation of the Leaning Tower of Pisa", Ingenia (Royal Academy of Engineering); NOVA, "Fall of the Leaning Tower" (PBS); Gulf News, "A structural revival".

Music: "Sneaky Adventure" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/
Voice: ElevenLabs (elevenlabs.io)

#shorts #pisa #engineering #history #leaningtower

## Tags

leaning tower of pisa, pisa tower, how they saved the leaning tower of pisa, leaning tower fixed, underexcavation, john burland, tower of pisa engineering, black september pisa, pisa tower lead weights, engineering history, civil engineering, soil mechanics, italy history, engineering explained, true stories, history shorts, Factwist

## Thumbnail

- `node tools/thumbnail.mjs 101-dug-under-leaning-tower --frame 38 --text "HE DUG|*UNDER IT*"` (in `engine/`): the whole leaning tower from ground level in the hook, the LEAN gauge in the corner. Also tried (2026-12-06): the worker's shocked line, "DIG UNDER|*THIS?*" (frame 880; no tower in frame, so "this" does not read), and the driller at his bucket (frame 1052; the tower is out of frame).
- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload (if custom Shorts thumbnails are not available, pick the hook frame in the frame selector).

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Voice: ElevenLabs "Factwist Storyteller Bright" with 0.3 s breaths (preset `el_bright_breath`), the paid account (commercial licence).
- Visibility: **scheduled** for Sun 6 Dec 2026, 11:00 PM Bangladesh (12 PM US Eastern), uploaded 2026-12-06: https://youtube.com/shorts/gsAiILLDhXo . Playlist: True Stories With a Twist. Captions and thumbnail uploaded.
- Pinned comment (**posted and pinned 2026-12-07**): https://ingenia.org.uk/articles/the-stabilisation-of-the-leaning-tower-of-pisa/ (Burland's own account) and https://www.pbs.org/wgbh/nova/pisa/interventions2.html (the timeline, Black September).

## What was checked, and what nobody has done

- Checked: preflight clean (flightcheck with the travelling-camera rules, and spatialcheck: 0 findings); stills at every take, a frame a second over the whole video, and at every QA issue; frames from the final file at every round-2 and round-3 issue; the 12-frame sheet of the final file; ffprobe (1080x1920, 30 fps, 59.13 s, AAC audio); the narration against the script word by word (only transcriber spellings differ: "tons", "meter", "Berland"; "takes soil" and "leans still" are an s running into the next word: listen at 25.8 s and 55.1 s); three agy reviews, which also heard the narration, music and effects and found them clean.
- Nobody has watched it in motion at full length or listened to it with human ears.

## Known weak spots

- The camera is almost never still (0.5% of frames, against Ricks Clips' 10 to 29%): it drifts even while a character delivers a line. Holds on the worker's line and the punchline would be closer to the reference.
- The frost is a few pale patches and a mist on the lawn; there is no ice on the pipes themselves.
- The driller points at the core coming out rather than digging (the kit has no digging action).
- The half metre is the one pill label (BACK 50 CM): no prop near the top of a 56 m tower can carry it.
- The lean gauge exaggerates the change; it is an instrument for the eye, not a measurement. The real drills worked from beside the foundation at an angle; the rig is simplified.
- The sawn stub of the café table's leg does not fall away; the table drops level as the leg shortens.
- Generated sounds were checked by loudness only (unchanged from v1).

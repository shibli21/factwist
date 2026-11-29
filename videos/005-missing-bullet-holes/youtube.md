# YouTube upload: 005-missing-bullet-holes

Files: `out/final.mp4` (1080x1920, 30 fps, 60.15 s, burned-in captions), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (35 characters)

The Bullet Holes That Weren't There

## Description

In 1943 the military wanted to armour the parts of its planes with the most bullet holes. A mathematician worked out why the missing holes mattered more. ✈️

Abraham Wald had fled Nazi Austria in 1938 and joined the Statistical Research Group at Columbia University in New York. The planes anyone could count were the ones that came back. Wald assumed bullets strike a plane about evenly, so a part with too few holes on the survivors is a part that brings planes down. In the worked example in his memos, one hit on the fuselage downs a plane about 5% of the time, and one hit on an engine 39%. Today it is the textbook case of survivorship bias.

Based on real events. Dialogue is dramatised. The odds are from Wald's own illustrative example, not combat records, and nothing shows he argued with officers in person.

Sources: Abraham Wald, "A Method of Estimating Plane Vulnerability Based on Damage of Survivors" (1943; Center for Naval Analyses reprint CRC 432, 1980); W. Allen Wallis, "The Statistical Research Group, 1942-1945", JASA 75 (1980); Bill Casselman, "The Legend of Abraham Wald", AMS Feature Column (2016).

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #truestory #history

## Tags

the bullet holes that weren't there, abraham wald, survivorship bias, survivor bias, missing bullet holes, ww2 bombers, bomber armour, statistical research group, world war 2 history, statistics explained, maths history, how it works, history facts, true story, animated history, science shorts, Factwist

## Thumbnail

- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel and are still rolling out, so the option may be missing.
- If it is missing, pick the frame at about 0:02.7 in the frame selector (Wald on the wing pointing at the clean engine).
- Text: THE *MISSING* / BULLET HOLES. Made with `node tools/thumbnail.mjs 005-missing-bullet-holes --frame 80 --text "THE *MISSING*|BULLET HOLES"` (in `engine/`).

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Visibility: **scheduled** to go public 2026-12-01 3:00 AM Bangladesh time (30 Nov, 4:00 PM US Eastern), https://youtube.com/shorts/f9WL9SRsu94 (uploaded 2026-11-29; copyright and guideline checks: no issues). AI use question: No. Paid promotion: No. Category Education. In the channel playlist.
- As uploaded, the description starts "Survivorship bias", shortens the sources and adds `#ww2`; tags are the channel defaults plus abraham wald, survivorship bias, survivor bias, missing bullet holes, ww2 bombers, bomber armour, statistical research group, world war 2 history, statistics explained, maths history.
- Re-rendered 2026-11-29 with the contact solver, after staging fixes (the wing plate clear of a mechanic's feet, the chart crew beside the board and tapping their own sides, the runway crew on the tarmac, chart dots and office props); thumbnail made again. `spatialcheck.mjs` leaves 4 findings, kept on purpose: the sky shot frames through an engine (2 BLOCK), and the runway crew's cheer hops (2 FEET). `flightcheck.mjs` flags the reveal flight as a pan (camera not changed).
- The pinned comment below is **still to post**, once the video is public.
- Pinned comment: source link https://www.ams.org/samplings/feature-column/fc-2016-06 (Casselman, "The Legend of Abraham Wald": what is documented and what is legend).

## Known faults (checked on stills, one 3 s motion test and a contact sheet of the final file; nobody has watched it in motion at full length or listened to it)

- The ground crew who cheer the landing are out of frame (the camera looks down the runway axis).
- The tail-sag beat: the two mechanics sink with the bomber by script; their feet are only checked at a few moments.
- The sky formation is small in frame in the 1943 flight.
- The narration is the Fenrir take slowed (tempo only) from 233 to 222 wpm; its pronunciation of "Wald" as "Walt" was not checked by ear.
- The mix is normalised to -14 LUFS by `mix.py`; nobody has listened to it.

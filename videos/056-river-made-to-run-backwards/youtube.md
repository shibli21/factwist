# YouTube upload: 056-river-made-to-run-backwards

Files: `out/final.mp4` (1080x1920, 30 fps, 64.33 s, burned-in captions, loops), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (42 characters)

The City That Made Its River Run Backwards

(Other option: "Why Chicago's River Flows Out of a Lake", 39 characters.)

## Description

Chicago drank from Lake Michigan, and its river carried the city's sewage into that same lake. So it made the river run backwards. 🌊

In 1871 engineers deepened the old Illinois and Michigan Canal; the river reversed for one season, then slid back. After a huge storm in August 1885 washed the city's filth out toward its water intakes, about two miles offshore, Chicago began a far bigger canal in 1892, cut through a ridge of glacial clay and rock, the last 15 miles blasted out of solid rock with dynamite. Missouri said the sewage would reach St. Louis's water and went to court, so Chicago let the water in early, in January 1900 (2 January; full flow on 17 January), before any injunction. The river turned around. Missouri's suit was dismissed by the Supreme Court in 1906 (Missouri v. Illinois, 200 U.S. 496). The trick: the new canal keeps the river's surface lower than the lake, so the lake pours downhill into the river and pushes it west. Drop the lake about six inches below the river and gravity would send it back.

Based on real events. Dialogue is dramatised: the farmer and his line are invented. The cutaway's heights are exaggerated.

Sources: Wikipedia, "Chicago Sanitary and Ship Canal" and "Chicago River"; Linda Hall Library, "A Reversal of the Chicago River"; Missouri v. Illinois, 200 U.S. 496 (1906), Cornell LII; WBEZ, "Drought could lead Chicago River to reverse course (again)".

Voice: ElevenLabs (elevenlabs.io)
Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #history #engineering #chicago #truestory

## Tags

the city that made its river run backwards, chicago river reversal, chicago river runs backwards, chicago sanitary and ship canal, reversing the chicago river, lake michigan, missouri v illinois, st louis, 1900, engineering history, how it works, rivers don't run uphill, canal engineering, chicago history, true story, animated history, Factwist

## Thumbnail

- Upload `out/thumbnail.jpg` (Content, open the Short, Thumbnail, Upload). If the option is missing, pick the frame at about 0:01.0 (the river mouth with the arrows running inland).
- Text: RIVER IN / *REVERSE*. Made with `node tools/thumbnail.mjs 056-river-made-to-run-backwards --frame 955 --text "RIVER IN|*REVERSE*"` (in `engine/`): the farmer laughing at his fence on the rim of the cut. Frames 30 (the river mouth with the arrows running inland) and 1330 (the mouth as the river turns) were tried and are weaker (no person, small detail).

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Visibility: **public**, published 2026-12-09 on the user's request: https://youtube.com/shorts/Q-cn27fjJ3M (video id Q-cn27fjJ3M). Thumbnail and captions uploaded; in the playlist "True Stories With a Twist | Animated History Shorts". Uploaded with 9 of the tags above plus the channel's default tags.
- Pinned comment: source link https://www.lindahall.org/experience/digital-exhibitions/centuries-of-civil-engineering/02-water-supply/a-reversal-of-the-chicago-river/ (the 1871 attempt, the 1885 storm, the canal cut through rock, the gates opened in January 1900). Posted and pinned 2026-12-09.

## Known faults (checked on stills, two sheets of the final file at one frame every 2 s, a 3 s motion strip of the gate men and of the farmer pulled from the final, and the loop check; nobody has watched it in motion at full length or listened to it)

- The reveal is seen along the section from the lake end; the old river's slight tilt toward the lake is hard to read at that angle (the ALMOST LEVEL pill carries it). The heights are exaggerated (a NOT TO SCALE pill says so).
- The St. Louis flight shows the courthouse and the lawyer, not the Mississippi (the steamboat and the river are behind the camera).
- The 1885 storm is grey and the brown water covers most of the lake; the mouth itself is small in frame.
- On "from Lake Michigan" (about 5 s) the camera rises over the woman and her face leaves the frame at the top left.
- `flightcheck.mjs` flags SLIDE/PAN on the crane and tilt reveals (kept on purpose; see `qa/fixes-1.md`). `spatialcheck.mjs` keeps three one-sample FEET findings at the bottom of a pick or shovel blow (the kit's `swing` lean) and one BLOCK where a far shovel passes the aim.
- The narration take may say "intake" for "intakes" (transcript; see script.md, Wording to watch).
- The mix is normalised to -14 LUFS by `mix.py` (measured -14.1); nobody has listened to it, so sound sync is placed by word times only.
- agy QA review is pending (quota); see `qa/report.md`.

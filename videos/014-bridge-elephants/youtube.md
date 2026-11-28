# YouTube upload: 014-bridge-elephants

Files: `out/final.mp4` (1080x1920, 30 fps, 58.1 s, burned-in captions; rendered 2026-11-28 in the Glossy Toy look and put through three QA reviews, see `qa/report.md`), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (44 characters)

Why 21 Elephants Crossed the Brooklyn Bridge

## Description

In 1884 a showman sent twenty-one elephants across the Brooklyn Bridge to show New York it would not fall. 🐘

The bridge opened in May 1883 as the longest suspension bridge in the world, and many New Yorkers did not trust it. Six days later a holiday crowd packed a stairway at the bridge; a woman fell, someone screamed that the bridge was falling, and twelve people died in the crush. The bridge itself was fine. P. T. Barnum had offered to walk his star elephant Jumbo across and was turned down; a year later the answer was yes. On the night of 17 May 1884, twenty-one elephants and seventeen camels crossed from Manhattan while thousands watched, with Jumbo at the back. It was advertising for the circus, but the bridge really was that strong: four main cables of more than five thousand steel wires each, designed by John Roebling to be about six times as strong as needed, and about 150 wires added to every cable after a supplier was caught passing bad wire in 1878.

Based on real events. The office scene, the official and the people's lines are dramatised. Sources differ on where Jumbo walked; the video follows the accounts that put him at the rear.

Sources: History.com, "When P. T. Barnum Marched 21 Elephants Across the Brooklyn Bridge"; American Society of Civil Engineers, "Brooklyn Bridge"; New York City Department of Transportation; Linda Hall Library, "Washington A. Roebling".

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #history #engineering

## Tags

why 21 elephants crossed the brooklyn bridge, brooklyn bridge elephants, p t barnum, jumbo the elephant, brooklyn bridge 1883, brooklyn bridge stampede, john roebling, washington roebling, suspension bridge cables, new york history, engineering history, history facts, true story, animated history, Factwist

## Thumbnail

- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel and are still rolling out, so the option may be missing.
- If it is missing, pick the frame at about 0:34 in the frame selector (Jumbo on the promenade, the crowd at the railing). It is the thumbnail's own moment (frame 1020, retaken from the 2026-11-28 render).
- Text: 21 *ELEPHANTS* / ON A BRIDGE. Made with `node tools/thumbnail.mjs 014-bridge-elephants --frame 1020 --text "21 *ELEPHANTS*|ON A BRIDGE"` (in `engine/`).

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Visibility: not uploaded yet.
- Pinned comment: source link https://www.history.com/articles/brooklyn-bridge-elephant-procession-p-t-barnum-jumbo-1884 (the bad wire was caught in 1878, before the bridge opened)

## Known faults (checked on stills, final-video frames, three agy QA reviews; nobody has watched it in motion at full length or listened to it)

- The narration's transcript shows "Here's why" for "Here is why" and a few other small differences (see `script.md`); nobody has listened to the take.
- No scream or gasp at "Someone screamed" (the library has none and the ElevenLabs free tier is out of credits); there is a thud on "fell" and a louder crowd surge instead (QA r2-7, r3-2 left open).
- A few camera moves are still faster than the Ricks Clips median (listed in `script.md`, "Camera and joins").
- The night flights sit at the low end of the house light target and the dark reveal below it.
- The camels are simple shapes; the far crowds are small instanced figures with drawn faces.

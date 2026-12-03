# YouTube upload: 049-bridge-saved-by-three-holes

Files: `out/final.mp4` (1080x1920, 30 fps, 63.87 s, burned-in captions; **loops**: the last frame leads straight back into the first), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (29 characters)

The Bridge Saved by Six Holes

(Alternate: "Why a Bridge Full of Stone Fell Down", 36 characters.)

## Description

His stone bridge fell down three times. So William Edwards took stone out of the fourth one, and it is still standing. 🌉

In 1746 William Edwards, a 27-year-old preacher, was paid £500 to bridge the River Taff at Pontypridd in Wales, on condition that it stood for seven years. His first bridge, of three arches, was swept away by a flood about two years later. His second, one huge arch with no piers in the river, fell before it was finished. His third stood for about six weeks; its weight was not balanced either side of the keystone, so the heavy sides pushed the crown stones out and the arch fell into the river. Deep in debt, he built a fourth with three round holes through each side, the biggest nine feet (2.7 m) across. With less weight in the sides, the arch balanced. Its 140-foot span was the longest single span in Britain for about 40 years, and the Old Bridge still stands, for people on foot.

Based on real events. The official and his line are dramatised: the record has the debt, not the mockery. The model in the last scene is not to scale.

Sources: Wikipedia, "Old Bridge, Pontypridd"; Dictionary of Welsh Biography, "William Edwards (1719-1789)"; Cadw listed building record 13497; Rhondda Cynon Taf heritage trail, "The Old Bridge".

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #history #engineering

## Tags

the bridge saved by six holes, pontypridd old bridge, william edwards, old bridge pontypridd, stone arch bridge, how arches work, arch bridge, bridge engineering, engineering history, wales history, welsh history, river taff, 18th century engineering, why bridges fall, history facts, true story, animated history, history shorts, Factwist

## Thumbnail

- `node tools/thumbnail.mjs 049-bridge-saved-by-three-holes --frame 1205 --text "HOLES *SAVED*|THIS BRIDGE"` (in `engine/`): close on the near side's biggest hole and its stone ring, with the "3 HOLES EACH SIDE" pill (40.2 s). Also tried: the hook frame under the bridge (frame 40, Edwards too small), bridge 3 falling (frame 868), Edwards in the flood (frame 515) and the official laughing at the door with "HE TOOK|STONE *OUT*" (frame 1046); the hole reads the title fastest.
- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel and are still rolling out, so the option may be missing; if so, pick the same moment in the frame selector.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Voice: ElevenLabs "Factwist Storyteller Bright" (preset `el_bright`), the paid account (commercial licence).
- Visibility: not uploaded. Nothing has been published.
- Pinned comment (post once public): source link https://en.wikipedia.org/wiki/Old_Bridge,_Pontypridd (the four bridges, the holes, the span), with https://biography.wales/article/s-EDWA-WIL-1719 for Edwards himself.

## Known faults (checked on stills, one 3 s motion test and a contact sheet of the final file; nobody has watched it in motion at full length or listened to it)

- The agy QA review could not run (quota); `qa/report.md` says so. Run it before uploading.
- The camera is calmer than Ricks Clips: `measure_pace.py` gives a median motion of 0.025 widths/s and 53% nearly still frames (target about 0.07 and 30%).
- On the river bank Edwards mostly shows a profile while he looks at the bridges; his face turns to the camera only on his reactions.
- The bridge pieces in the three falls are baked boxes: the colliders are the pieces' bounding boxes, so a piece can rest on a corner that is not quite where its stone is.
- In the cottage the camera steps sideways past Edwards to the doorway and back (flightcheck flags it); the table flight tilts up from the coins to the river (flagged PAN).
- The second bridge is shown falling off its centring (one of two accounts); the reveal model is not to scale.
- Two generated sounds (the collapses) were checked by loudness shape only.

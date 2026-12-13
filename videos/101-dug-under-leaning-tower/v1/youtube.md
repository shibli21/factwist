# YouTube upload: 101-dug-under-leaning-tower

Files: `out/final.mp4` (1080x1920, 30 fps, 65.87 s, burned-in captions, no loop), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

The first video made on the generic Ricks Clips pipeline (2026-12-05): 20 flights joined mostly by short dissolves, saturated colour worlds (Tuscan day, frost, violet night, the amber office and cafe, a studio cut-away), facts on props in the world, the narration with 0.3 s breaths, a pizzicato bed about 17 dB under the voice.

## Title (39 characters)

The Man Who Dug Under the Leaning Tower

(Alternate: "Why They Dug Under the Leaning Tower", 36 characters.)

## Description

To save the Leaning Tower of Pisa, engineers dug the ground out from under it. Here's why that worked. 🏛️

By 1990 the tower leaned so far that Italy closed it to visitors. Six hundred tonnes of lead were stacked on its north side in 1993 and barely moved it. In September 1995 the ground was frozen with liquid nitrogen to fit steel anchors, and one night the tower moved further south: the engineers called it Black September and piled on more lead. Then the London engineer John Burland pushed the idea of underexcavation: from 1999, thin drills took small amounts of soil from under the high north side, a bucket or so at a time. The tower settled back about half a metre at the top, and it reopened in 2001. The south side had sunk into softer ground; lowering the north side brought it back toward upright. They stopped on purpose, with the lean still there.

Based on real events. The worker and his line are dramatised; the cafe-table comparison is ours. Underexcavation was first proposed decades earlier (by Fernando Terracina, 1962); Burland championed it.

Sources: John Burland, "The stabilisation of the Leaning Tower of Pisa", Ingenia (Royal Academy of Engineering); NOVA, "Fall of the Leaning Tower" (PBS); Gulf News, "A structural revival".

Music: "Sneaky Adventure" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #pisa #engineering #history #leaningtower

## Tags

leaning tower of pisa, pisa tower, how they saved the leaning tower of pisa, leaning tower fixed, underexcavation, john burland, tower of pisa engineering, black september pisa, pisa tower lead weights, engineering history, civil engineering, soil mechanics, italy history, engineering explained, true stories

## Thumbnail

- `node tools/thumbnail.mjs 101-dug-under-leaning-tower --frame 36 --text "HE DUG|*UNDER IT*"` (in `engine/`): the whole leaning tower from the hook, instantly recognisable. Also tried: the shocked worker, "DIG UNDER|*THIS?*" (frame 1036; the text covered his eyes).
- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload (custom Shorts thumbnails may not be available on the channel yet; if not, pick the hook frame in the frame selector).

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Voice: ElevenLabs "Factwist Storyteller Bright" with 0.3 s breaths (preset `el_bright_breath`), the paid account (commercial licence).
- Visibility: not uploaded. Playlist: True Stories With a Twist.
- Pinned comment (post once public): https://ingenia.org.uk/articles/the-stabilisation-of-the-leaning-tower-of-pisa/ (Burland's own account) and https://www.pbs.org/wgbh/nova/pisa/interventions2.html (the timeline, Black September).

## Known faults (checked on stills at every beat, a frame a second over the whole video, and a 12-frame sheet of the final file; nobody has watched it in motion at full length or listened to it)

- Flightcheck still flags gentle crane moves (the gate, the lead, the cafe, the cut-away) and a small turn in the office; all are intended.
- Spatialcheck leaves 13 findings: the cheering crowd, the running engineer and the cheering driller have their feet 3 to 5 cm up mid-jump (intended); Burland's hand stops 11 cm short of the drawing at the start of his shove; the waiter's seat sinks 5 cm and his hand stops 6 cm short of the saw; something (the site table or the rig's track) partly hides the bucket for half a second at 38 s.
- The frost beat shows the nitrogen tank and cold light only; frost on the ground did not read on the pale gravel and was taken out.
- The lean gauge exaggerates the change (a real 0.5 degree reads as a big swing); it is an instrument for the eye, not a measurement.
- The real drills worked from beside the foundation at an angle; the rig and its mast are simplified.
- Generated sounds were checked by loudness only and normalised to -1 dB peak before mixing.

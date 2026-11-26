# YouTube upload: 013-pump-handle

Files: `out/final.mp4` (1080x1920, 30 fps, 51.9 s, burned-in captions; the full render of this Glossy Toy remake is queued centrally, so the file on disk is still the old version until then), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (34 characters)

The Doctor Who Blamed a Water Pump

## Description

London, 1854. Cholera kills more than five hundred people round one Soho street corner in ten days, and the doctors blame bad air. One doctor asks the parish to take the handle off a water pump. 🚰

Dr John Snow went door to door with a list of the dead and found that nearly all had lived near the Broad Street pump. He told the parish Board of Guardians on 7 September; they did not believe him, but the handle came off the next day. The outbreak was already fading, as Snow said himself. The proof came afterwards: the brewery by the pump, whose seventy men drank beer and did not die; the workhouse with its own well, where five of 535 died; and in 1855 a leaking cesspool found less than three feet from the well. The General Board of Health still wrote that it saw "no reason to adopt this belief".

Based on real events. The board's words and gestures are dramatised; the model of Soho is simplified. Counts of the dead differ between sources; the video uses only Snow's own figure of more than five hundred in ten days.

Sources: John Snow, "On the Mode of Communication of Cholera", 2nd edition (1855); UCLA Department of Epidemiology, John Snow site; Rev Henry Whitehead's inquiry (1855); General Board of Health, Committee for Scientific Inquiries report (1855).

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #truestory #history

## Tags

the doctor who blamed a water pump, john snow, broad street pump, cholera 1854, soho cholera outbreak, pump handle, miasma theory, bad air, history of medicine, epidemiology, london history, history facts, true story, animated history, science shorts, Factwist

## Thumbnail

- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel and are still rolling out, so the option may be missing.
- If it is missing, pick the frame at about 0:01.5 in the frame selector (Snow pointing at the pump, the vestryman behind him). It is the thumbnail's own moment (frame 45).
- Text: HE BLAMED / THE *PUMP*. Made with `node tools/thumbnail.mjs 013-pump-handle --frame 45 --text "HE BLAMED|THE *PUMP*"` (in `engine/`). Frames 30, 40, 100 and 718 were tried; 45 is the only one with Snow's face, the pump and the doubter together.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Visibility: not uploaded yet.
- Pinned comment: source link https://epi-snow.ph.ucla.edu/Stream2_BSPoutbreak_a.html (Snow's own account; the outbreak was already fading when the handle came off, and his famous map came three months later).

## Known faults (checked on stills and one 3 s motion test; nobody has watched it in motion at full length or listened to it)

- 51.9 s, under the 55 to 70 s target: the Fenrir take ran at 237 wpm.
- The transcriber heard "collar" for "cholera" twice; nobody has listened to the take to confirm the word.
- Hook flight is short (3.9 s); Snow's walk to the door turns his back to the camera for about half a second.
- In the brewery the trestle is crowded: four brewers fill the frame and some heads overlap at the pan's start.
- At the start of the reveal the brewery and workhouse pills are up for under a second before the swoop to the cutaway.
- The Board of Health chairman is seen from above while he writes (top of the head) for about half a second as the camera pushes onto the page.
- The mix has only been checked with `--wav-only` (80 sounds placed; -18.8 LUFS before the final normalisation to -14); nobody has listened to it.

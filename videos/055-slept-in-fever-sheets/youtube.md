# YouTube upload: 055-slept-in-fever-sheets

Files: `out/final.mp4` (1080x1920, 30 fps, 66.77 s, burned-in captions; **loops**: the last frame leads straight back into the first), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (39 characters)

The Sheets That Couldn't Spread a Fever

(Alternate: "Why the Dirtiest Bed in Havana Was Safe", 39 characters.)

## Description

Three men slept for twenty nights in the bedding of yellow fever patients, on purpose. None of them caught it. 🦟

In 1881 the Cuban doctor Carlos Finlay said yellow fever was spread by mosquitoes, and was mocked for it. In 1900 a US Army board under Walter Reed came to Havana to test the idea; one of its members, Jesse Lazear, caught the fever and died, and the test camp was named Camp Lazear after him. In the first hut, from 30 November 1900, three volunteers slept for twenty nights among sheets, clothes and towels from fever patients; the smell drove one outside to be sick, and none of them caught the fever. In the second hut, split in two by a wire screen, mosquitoes that had fed on fever patients were let into one half on 21 December. John Moran lay there and was bitten; he fell ill on Christmas Day and recovered. The men on the other side of the screen, breathing the same air, stayed well. The fever lives in the mosquito: it needs about 12 days inside it before its bite can pass it on. Mosquito control almost ended the disease in Havana, and Reed credited Finlay with the discovery.

Based on real events. The people's lines, the newspaper reader and the scenes in the street and the hall are dramatised; the words "silly and nonsensical" are a newspaper's of 1900. The reveal is not to scale.

Sources: PBS American Experience, "Camp Lazear" and "Yellow Fever and the Scientific Method"; Wikipedia, "Carlos Finlay".

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #history #science

## Tags

the sheets that couldn't spread a fever, yellow fever, camp lazear, walter reed, carlos finlay, jesse lazear, john moran, yellow fever experiment, mosquito, how mosquitoes spread disease, havana 1900, medical history, history of medicine, science history, history facts, true story, animated history, history shorts, Factwist

## Thumbnail

- `node tools/thumbnail.mjs 055-slept-in-fever-sheets --frame 60 --text "SLEEP IN|*THIS*?"` (in `engine/`): the volunteer sitting up wide-eyed in the stained bedding (2.0 s). Also tried: the giant mosquito biting the sick man's hand with "IT RIDES|*INSIDE*" (frame 1700); the hook frame asks the title's question faster.
- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. If custom Shorts thumbnails are not offered, pick the same moment in the frame selector.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Voice: ElevenLabs "Factwist Storyteller Bright" (preset `el_bright`), the paid account (commercial licence).
- Visibility: Scheduled for Fri 11 Dec 2026, 11:00 PM Bangladesh time, https://youtube.com/shorts/YcqXVjpPWZU. Playlist: True Stories With a Twist.
- Pinned comment (post once public): source link https://www.pbs.org/wgbh/americanexperience/features/fever-camp-lazear/ (the two huts, the volunteers, Moran, the 12 days), with https://en.wikipedia.org/wiki/Carlos_Finlay for Finlay in 1881.

## Known faults (checked on stills, one 3 s motion test, the final contact sheet and a sheet of the final file every 2 s; nobody has watched it in motion at full length or listened to it)

- The agy QA review could not run (quota until about 2026-12-08); `qa/report.md` says so. Run it before uploading.
- The camera is calmer than Ricks Clips: `measure_pace.py` gives a median motion of 0.038 widths/s and 38% nearly still frames (target about 0.07 and 30%); 202 wpm.
- `flightcheck.mjs` flags three intended moves: the crane over Reed to the huts, the push over Moran's bed to the screen, and the reveal's tilt up from the tiny bed to the bite.
- The man who runs out of hut one shows his back for about 1.3 s (the run is the action); Reed's face is half under his cap brim while he looks down at the empty chair.
- The reveal's "tiny" bed is only small against the mosquito and the men behind it; the mosquito and the dial are not to scale.
- The caption "Finlay was" appears about 0.3 s before the cut back into the hut, over the last of the Havana flight.
- The two generated sounds (night crickets, mosquito whine) were checked by loudness shape only.

# YouTube upload: 054-railway-kept-cold-on-purpose

Files: `out/final.mp4` (1080x1920, 30 fps, 66.73 s, burned-in captions; **loops**: the last frame leads straight back into the first), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (34 characters)

The Railway Kept Frozen on Purpose

(Alternate: "Why the Highest Railway Needs Frozen Mud", 40 characters.)

## Description

Rows of bare steel pipes stand beside the world's highest railway. Nothing plugs them in, yet they keep the ground under the track frozen. 🚆❄️

Work on the Qinghai–Tibet railway's line to Lhasa began on 29 June 2001. It climbs to 5,072 m at the Tanggula Pass, the highest point on any railway. In his 1988 book "Riding the Iron Rooster", Paul Theroux wrote: "The Kunlun Range is a guarantee that the railway will never get to Lhasa." The harder problem was underfoot: about 550 km of the track lies on permafrost, and about half of that is "warm" permafrost, only a degree or two below freezing. A railway bank soaks up summer heat; if the ice under it thaws, the ground settles and the track sinks and twists, as it did on Alaska's Copper River and Northwestern Railway. And the plateau was warming. Regular trial service reached Lhasa on 1 July 2006.

Part of the answer was the thermosiphon: a sealed steel pipe with a little ammonia inside. When the air is colder than the ground, the ammonia at the bottom boils, the gas rises, gives its heat to the air through the fins at the top, condenses and runs back down. When the air is warmer, it simply stops, so heat leaves the ground in winter and cannot come back in through the pipe in summer. (The line also uses crushed-rock banks, ducts, shading and long bridges.)

Based on real events. The crew boss and his line are dramatised. The cut-open pipe in the last scene is drawn larger than life.

Sources: Wikipedia, "Qinghai–Tibet railway"; Scientific American (Lustgarten, 21 July 2009); NASA Earthdata, "Riding the Permafrost Express"; YaleGlobal Online (Theroux's quote); US patent 5,327,734 (how a passive thermosyphon works).

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #engineering #history

## Tags

the railway kept frozen on purpose, qinghai tibet railway, highest railway in the world, tanggula pass, thermosiphon, thermosyphon, permafrost, permafrost railway, frozen ground engineering, heat pipe, ammonia heat pipe, paul theroux, riding the iron rooster, lhasa railway, tibet railway, railway engineering, engineering history, how it works, true story, animated history, history shorts, Factwist

## Thumbnail

- `node tools/thumbnail.mjs 054-railway-kept-cold-on-purpose --frame 1290 --text "PIPES THAT|*FREEZE* GROUND"` (in `engine/`): the July 2006 train running along the bank above the row of finned pipes (43.0 s). Also tried: the cut-open pipe with the gas bubbling up (frame 1650; the hook text hid the bubbles) and the hook's dusk row (frame 30; darker, no train). The train frame shows both the railway and the pipes at a glance.
- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel and are still rolling out, so the option may be missing; if so, pick the same moment in the frame selector.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Voice: ElevenLabs "Factwist Storyteller Bright" (preset `el_bright`), the paid account (commercial licence).
- Visibility: not uploaded. Nothing has been published.
- Pinned comment (post once public): source link https://www.scientificamerican.com/article/global-warming-china-tibet-railway/ (the 550 km of frozen ground and the ammonia pipes), with https://en.wikipedia.org/wiki/Qinghai%E2%80%93Tibet_railway for the dates and the height.

## Known faults (checked on stills, one 3 s motion test (the camp, 35 to 38 s) and sheets of the final file; nobody has watched it in motion at full length or listened to it)

- The agy QA review could not run (quota until about 2026-12-08); `qa/report.md` has Claude's own round instead. Run `factwist-qa` before uploading.
- At about 8 to 9 s the 2001 flight rises over the labourer and his white helmet shows, blurred, in the bottom left corner for about a second.
- The winter reveal (48.7 to 52.5 s) is dim and blue; the ammonia pool at the foot of the pipe is small in frame.
- `flightcheck.mjs` flags the section flight (s4) and the winter reveal (s8) as SLIDE/PAN: both are vertical crane moves through the cutaways (down into the ground, up with the gas), kept on purpose.
- The camera is calmer than Ricks Clips: `measure_pace.py` gives a median motion of 0.031 widths/s and 49% nearly still frames (target about 0.07 and 30%); 204 wpm.
- The reveal pipe is drawn larger than life (0.3 m radius; real ones are about 9 cm across) so its inside reads. The pipes in the track scenes stand at the foot of the bank; where they stand on the real line was not checked.
- The generated wind and train sounds were checked by loudness shape only.

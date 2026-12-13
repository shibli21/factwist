# YouTube upload: 053-fake-head-found-sniper

Files: `out/final.mp4` (1080x1920, 30 fps, 60.03 s, burned-in captions; **loops**: the last frame leads straight back into the first), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (35 characters)

The Fake Head That Found the Sniper

(Alternate: "The Doll Head That Beat German Snipers", 38 characters.)

## Description

In WW1, a British officer lifted a fake head above the trench, hoping a German sniper would shoot it. Here's why that trick found 67 snipers out of 71. 🎯

In 1915 German snipers ruled the Western Front: one British battalion lost 18 men to them in a single day, and the Germans had some 20,000 telescopic sights while the British army had only a few. The big-game hunter Hesketh Hesketh-Prichard went out to hunt the hunters. His men raised dummy heads, the first ones bought from a London theatrical wig maker, on a stick running in a groove above the parapet; a soldier below could even smoke a cigarette in the dummy's mouth through a rubber tube. When a sniper shot the head, it was dropped like a casualty. The bullet left two holes, in the front and the back, and two holes make a line. The head went back in its groove exactly one periscope-length lower, a periscope's lower glass at the front hole and its upper glass above the parapet where the hole had been; an eye at the rear hole then looked straight back along the bullet's path to the sniper, or the post that hid him. In trials at the First Army sniping school, the heads located 67 snipers out of 71.

Based on real events. The officer and his lines are dramatised: no doubter is recorded. Who first thought of the trick is not settled, so the video does not say he invented it.

Sources: H. Hesketh-Prichard, "Sniping in France" (1920), archive.org; Western Front Association, "Hesketh Vernon Hesketh-Prichard and the British School of Sniping on the Western Front"; Wikipedia, "Hesketh Hesketh-Prichard".

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #history #ww1 #sniper #militaryhistory

## Tags

fake head sniper, dummy head sniper trick, ww1 sniper trick, hesketh hesketh-prichard, sniping in france, ww1 snipers, first world war sniper, trench warfare, western front 1915, sniper decoy, trench periscope, counter sniper, how to find a sniper, ww1 history, military history

## Thumbnail

- `node tools/thumbnail.mjs 053-fake-head-found-sniper --frame 84 --text "SHOOT *THIS*|HEAD"` (in `engine/`): the painted dummy head rising over the parapet in the hook, close and centred, staring at us. Also tried: Hesketh-Prichard smiling over the shot head with its "BULLET HOLE" pill, "HE WANTED IT|*SHOT*" (frame 1292; the text covered the hole), and the telephoto view from the sniper's ruin with the head smoking (frame 985; the head is small). The hook frame reads fastest.
- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel and are still rolling out, so the option may be missing; if so, pick the same moment in the frame selector.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Voice: ElevenLabs "Factwist Storyteller Bright" (preset `el_bright`), the paid account (commercial licence).
- Visibility: **scheduled** for Sat 5 Dec 2026, 3:00 AM Bangladesh (4 PM Fri US Eastern), uploaded 2026-12-05: https://youtube.com/shorts/dDjDAx7gh-I . Playlist: True Stories With a Twist. Captions uploaded. The channel's default tags are added on top of the list below.
- Pinned comment (**posted and pinned 2026-12-06**): source link https://archive.org/stream/cu31924027946619/cu31924027946619_djvu.txt (Hesketh-Prichard's own account, "Sniping in France", 1920: the 18 men, the 20,000 sights, the heads, the two holes and the 67 of 71), with https://www.westernfrontassociation.com/world-war-i-articles/2008/october/hesketh-vernon-hesketh-prichard-and-the-british-school-of-sniping-on-the-western-front/ for the groove, the tube and the wig maker.

## Known faults (checked on stills, one 3 s motion test, a frame every 2 s and a contact sheet of the final file; nobody has watched it in motion at full length or listened to it)

- The agy QA review could not run (quota until about 2026-12-08); `qa/report.md` says so. Run it before uploading.
- The camera is calmer than Ricks Clips: `measure_pace.py` gives a median motion of 0.036 widths/s and 43% nearly still frames (target about 0.07 and 30%).
- Flightcheck flags three intended moves: the turn from the cap row to the rifle rack (9.4 s), the tilt down with the falling head (34.7 s) and the swing onto the bullet's line before the fly to the loophole (51.6 s).
- In the telephoto shot from the ruin (31 to 34.5 s) the out-of-focus German wire makes a dark band along the bottom edge, under the captions.
- When Hesketh-Prichard reaches for the dropped head (41 s) his arm crosses his face for a moment; the soldier walks out of the way in profile (36 to 37 s).
- The German rifle's telescopic sight is small in the rack shot; the pills carry the "20,000" and "a handful".
- The dummy heads are stickman-sized (as big as the people's heads), so they read as "looks alive"; real heads were life-size papier-mache.
- The officer and his lines are dramatised; the sniping-school field of 71 posts is a picture of the trial result, not a record of how the trial was laid out.
- Two generated sounds (the rifle shot, the front ambience) were checked by loudness shape only.

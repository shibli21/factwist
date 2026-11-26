# YouTube upload: 016-license-plate-null

Files: `out/final.mp4` (1080x1920, 30 fps, 52.0 s, burned-in captions; the full render is queued centrally), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (36 characters)

The Licence Plate That Said NO PLATE

## Description

In 1979 a Los Angeles man asked California for a personalised plate. For his third choice he wrote NO PLATE, and that is the plate he got. 🚗

Robert Barbour wanted SAILING or BOATING on his Datsun. The form had a line for a third choice; he had none, so he wrote NO PLATE, and the DMV issued it. Police at the time wrote "no plate" on parking tickets for cars without plates. When those fines went unpaid, the computer matched the words to the only car registered with them: his. By his own count about 2,500 overdue notices reached him in six or seven months. He kept the plates, and the DMV told police to write NONE instead.

Based on real events, as Barbour told them to the Los Angeles Times in 1986. Dialogue is dramatised, and the computer on screen is a picture of the idea, not of the DMV's real system.

Sources: Idelle Davidson, "NO PLATES--But a Fistful of Citations", Los Angeles Times, 23 June 1986; California Sun, 6 June 2018.

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #truestory #history

## Tags

the licence plate that said no plate, no plate, license plate, vanity plate, personalized plate, dmv, california dmv, parking tickets, robert barbour, 1979, computer error, database bug, funny true story, history facts, true story, animated history, Factwist

## Thumbnail

- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel and are still rolling out, so the option may be missing.
- If it is missing, pick the frame at about 0:21.3 in the frame selector (the mail carrier tipping out hundreds of notices, Barbour aghast beside his mailbox). It is the thumbnail's own moment (frame 640, on the retimed narration).
- Text: 2,500 NOTICES / FOR *NO PLATE*. Made with `node tools/thumbnail.mjs 016-license-plate-null --frame 640 --text "2,500 NOTICES|FOR *NO PLATE*"` (in `engine/`).

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Visibility: not uploaded yet.
- Pinned comment: source link https://www.latimes.com/archives/la-xpm-1986-06-23-vw-20054-story.html (the 1986 interview with Barbour).

## Known faults (checked on stills and one 3 s motion test; nobody has watched it in motion at full length or listened to it)

- The picture was first timed to estimated word times (218 wpm) and retimed to the real narration; it was re-checked on stills, one a second, after the retime.
- The narration runs at about 254 wpm (52 s), faster and shorter than the house target; the transcript has "his new plate said" where the script says "plates" (not checked by ear).
- Camera passes close behind or past a head for a fraction of a second in a few joins inside flights (DMV over the counter at about 8.5 s, the officer at about 39.3 s).
- The DMV clerk's face is cut at the top while the camera is on the letter at the start of flight 4; the court official's while it is on the bulletin.
- The mountain of white notices is brighter than the house luma target (about 0.55).
- The mix (`out/.build/mix.wav`, checked with `--wav-only` and since deleted) measured -19.5 LUFS (peak 0.93 before the limiter) before the final -14 LUFS normalisation; nobody has listened to it.

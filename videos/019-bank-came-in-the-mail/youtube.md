# YouTube upload: 019-bank-came-in-the-mail (v2, 2026-12-08)

Files: `out/final.mp4` (1080x1920, 30 fps, about 54.8 s, burned-in captions, no loop), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

v2 is a full rebuild in the Ricks Clips style with the travelling camera: the script rewritten with `writing-shorts-scripts-v2` (186 words, from 209) and approved by the user on 2026-12-08; one new ElevenLabs take in the locked voice (Bright with 0.3 s breaths, sped to 205 wpm). v1 (Fenrir voice, 57.3 s) was never uploaded; its files are kept as `*.v1.*` and in git history.

## Title (30 characters)

The Bank That Came in the Mail

(Alternate for an A/B test: "The Post Office That Paid to Deliver a Bank", 43 characters.)

## Description

He had 37 tons of bricks sent to his bank by mail. The Post Office paid for most of the trip. 📦🧱

In 1916 Vernal, Utah, was far from any railroad. William Coltharp, a director of the Bank of Vernal, wanted fine pressed bricks from Salt Lake City for its new front, and private freight cost more than twice as much as parcel post. So he mailed them: each brick wrapped in paper, ten to a crate, every crate at the 50-pound limit. More than 37 tons went through the post. Parcel post was priced by distance as the crow flies, about 125 miles. But the parcels went the long way round, nearly 400 miles through Colorado, by two railways and a truck. Postage was 54 cents a crate; the Post Office paid 75 cents for the last truck ride alone.

Based on real events. Dialogue is dramatised: the clerk and his lines are invented, and the order of the truck crash and the last shipments is staged. Only the front of the bank was made of mailed bricks.

Sources: USPS Historian, "The Bank of Vernal: The 'Parcel Post Bank'" (2014), https://about.usps.com/who/profile/history/pdf/bank-of-vernal.pdf ; Utah Humanities, https://stories.utahhumanities.org/item/1303 ; KSL, https://www.ksl.com/article/32424611/vernal-bank-built-by-bricks-sent-through-the-mail-mdash-partly-true

Music: "Investigations" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/
Voice: ElevenLabs (elevenlabs.io)

#shorts #truestory #history #usps

## Tags

the bank that came in the mail, parcel post bank, bank of vernal, vernal utah, william coltharp, parcel post, us post office history, usps history, mailed bricks, 1916, utah history, postal history, weird history, history facts, true story, animated history, Factwist

## Thumbnail

`out/thumbnail.jpg`: frame 600 (20.0 s), the postal clerk at his counter eyeing Coltharp's crate of bricks with one eyebrow up, under the hook "A BANK / BY *MAIL*" ("MAIL" in gold). Made with `node tools/thumbnail.mjs 019-bank-came-in-the-mail --frame 600 --text "A BANK|BY *MAIL*"` (in `engine/`). Frames 45, 1140 and 1610 were tried: in 45 and 1610 the text covered the face, and 1140 put the clerk small at the edge.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Voice: ElevenLabs "Factwist Storyteller Bright" with 0.3 s breaths (preset `el_bright_breath`), the paid account (commercial licence).
- Visibility: Scheduled for Fri 11 Dec 2026, 3:00 AM Bangladesh time, https://youtube.com/shorts/y_69GYSAqKw. Playlist: True Stories With a Twist.
- Pinned comment (post once public): source link https://about.usps.com/who/profile/history/pdf/bank-of-vernal.pdf (the USPS Historian's account, with the route, the rates and the truck crash).

## What was checked, and what nobody has done

- Preflight clean (flightcheck, spatialcheck). Stills at every beat (picture builder), a sheet of one still per second, stills at every QA-fixed moment, the final contact sheet, ffprobe (1080x1920, 30 fps, 54.77 s, AAC, 113 sounds, pre-limit peak 0.98).
- QA (agy): round 1 FIX (6 medium, 1 low, all fixed, see qa/fixes-1.md); round 2 PASS, no issues, every take scored 5/5 (qa/report.md).
- Nobody has watched it in motion at full length or listened to the mix by ear.

## Known weak spots

- Sounds were placed by word times and loudness only; the generated brake squeal may read as a groan, and 34.7-38.0 s is the busiest stretch of effects.
- Coltharp shows out of focus at the top edge in the coin shot (11.4-12.4 s); at the counter (about 16.8 s) the back of his head faces the lens while he watches the dial; the counter close-ups are medium shots.
- The driver's head passes large and blurred at the right edge at 28.45-28.7 s; the toy train at END OF TRACK is partly behind its board; the loose bricks on "lost" are small.
- The thumbnail frame (600) was taken before the QA fixes; nothing in that shot changed.

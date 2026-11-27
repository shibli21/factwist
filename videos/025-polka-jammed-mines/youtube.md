# YouTube upload: 025-polka-jammed-mines

Files: `out/final.mp4` (1080x1920, 30 fps, 52.9 s, burned-in captions; the full render is queued centrally), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (39 characters)

The Polka That Protected a Finnish City

## Description

In 1941, after Finnish troops took back Viipuri, buildings kept blowing up. The Finns had found a mine that hadn't gone off, and inside it was a radio receiver waiting for a signal. So the radio men put an accordion polka on the air, over and over, for weeks. 🪗

The mines were set off by a three-note radio signal picked up by tuned reeds inside the receiver. Broadcast on the same frequencies, the endless Säkkijärven polkka (Viljo Vesterinen's accordion recording) swamped that signal inside the mine, and most of the mines found in the city never went off. Radio listeners across the country were left wondering why the same tune never stopped.

Based on real events. Dialogue is dramatised: the doubting officer is invented. How long the broadcasts lasted differs between sources (several weeks to several months), so no figure is given.

Sources: Yle Elävä arkisto, "Säkkijärven polkka pelasti Viipurin" (https://yle.fi/a/20-117679); Virtuaali-Viipuri, story 9 (https://virtuaaliviipuri.fi/fi/story/9); Jouko Pohjanpalo, "Säkkijärven polkkaa Viipurissa", Viestimies 2/1952 (via Wikipedia).

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #truestory #history

## Tags

the polka that protected a finnish city, säkkijärven polkka, sakkijarven polkka, säkkijärvi polka, viipuri 1941, vyborg, radio mines, radio controlled mines, jamming, continuation war, finland history, ww2 history, accordion, viljo vesterinen, history facts, true story, animated history, how it works, Factwist

## Thumbnail

- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel and are still rolling out, so the option may be missing.
- If it is missing, pick the frame at about 0:02 in the frame selector (the operator, smug, as the needle goes down on the polka). It is the thumbnail's own moment (frame 60).
- Text: AN *ACCORDION* / VS. A MINE. Made with `node tools/thumbnail.mjs 025-polka-jammed-mines --frame 60 --text "AN *ACCORDION*|VS. A MINE"` (in `engine/`). Frame 692 (the officer's "An accordion?") was tried and is weaker: the hook text covers the crew.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Visibility: not uploaded yet.
- Pinned comment: source link https://yle.fi/a/20-117679 (Yle's archive story on the polka and the Viipuri radio mines, with an interview).

## Known faults (checked on stills and one 3 s motion test; nobody has watched it in motion at full length or listened to it)

- The narration runs at 237 wpm, above the 215 to 220 house pace, so the video is 52.9 s (target 55 to 70).
- No accordion sound in the library, so the polka itself is never heard; the music bed stands in.
- The far blasts in the city (the first one by the castle, the bridge blast) are small and hazy at that distance.
- The far mast in the river flight is hidden behind the forest; only its red rings show.
- The mix has not been measured after normalisation (it is normalised to -14 LUFS when the central render attaches it; the pre-normalisation wav measured -21.4 LUFS).

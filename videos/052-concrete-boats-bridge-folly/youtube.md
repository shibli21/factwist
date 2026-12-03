# YouTube upload: 052-concrete-boats-bridge-folly

Files: `out/final.mp4` (1080x1920, 30 fps, 63.40 s, burned-in captions, loops), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (34 characters)

Why a Concrete Bridge Doesn't Sink

(Other option: "The Concrete Boats That Beat a Lake", 35 characters.)

## Description

Engineer Homer Hadley wanted to float a road across Lake Washington on concrete boats. Critics called it Hadley's Folly. 🌉

The lake was over 200 feet deep with soft mud below, so no pillar could stand in it. Hadley, who had designed concrete barges in World War I, proposed concrete pontoons in 1921. The bridge opened on 2 July 1940 and carried traffic until it closed for renovation on 23 June 1989. On 25 November 1990, during that work, a storm hit: the workers had taken out the pontoons' watertight doors, one pontoon filled and sank, and because it was fixed to the others it pulled them down. 2,790 feet of bridge sank. Nobody was hurt. A hollow concrete box floats because it weighs less than the water it pushes aside, and each standard pontoon had 96 watertight cells.

Based on real events. Dialogue is dramatised: the rich man's words come from Hadley's own memory of being looked on "as a screwball", and the man on the shore is invented.

Sources: HistoryLink.org essay 21298 (the Lake Washington Floating Bridge); Wikipedia, "Lacey V. Murrow Memorial Bridge"; History.com, "Lacey V. Murrow Memorial Bridge sinks to the bottom of Lake Washington" (This Day in History, 25 November).

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #truestory #engineering

## Tags

why a concrete bridge doesn't sink, floating bridge, lake washington floating bridge, homer hadley, hadleys folly, lacey v murrow bridge, concrete pontoons, bridge sinking 1990, seattle history, i-90 bridge, why concrete floats, archimedes principle, buoyancy explained, watertight compartments, engineering history, how it works, true story, animated history, Factwist

## Thumbnail

- Upload `out/thumbnail.jpg` (Content, open the Short, Thumbnail, Upload). If the option is missing, pick the frame at about 0:01.0 (Hadley kneeling with his hand on the concrete model boat on the lake).
- Text: CONCRETE / *FLOATS*?. Made with `node tools/thumbnail.mjs 052-concrete-boats-bridge-folly --frame 30 --text "CONCRETE|*FLOATS*?"` (in `engine/`); frames 445 (Hadley pointing in the barge yard) and 1640 (the flooded cell) were tried and are weaker.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Visibility: not uploaded. Posting slots: 11:00 PM or 3:00 AM Bangladesh time.
- Pinned comment: source link https://www.historylink.org/file/21298 (the bridge's history, Hadley's idea, the 96 cells and the 1990 sinking).

## Known faults (checked on stills, one 3 s motion test, a sheet of the final file every 2 s and its contact sheet; nobody has watched it in motion at full length or listened to it)

- The 1990 sinking is shown from far off: spray as the pontoons go under along the line, then the gap. The pontoons tilting as they drag each other down are small in frame.
- The 1940 crowd is small in frame, behind the pontoons.
- The lake in the hook is grey-blue rather than bright.
- `flightcheck.mjs` flags two flights as moves I kept on purpose (the drop through the water in the section; the tilt down to the newspaper in the club).
- The mix is normalised to -14 LUFS by `mix.py`; nobody has listened to it, so sound sync is placed by word times only.
- agy QA review is pending (quota); see `qa/report.md`.

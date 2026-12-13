# YouTube upload: 051-tiny-ship-hugged-giant

Files: `out/final.mp4` (1080x1920, 30 fps, 57.7 s, burned-in captions, no loop; script v2, the Ricks rebuild of 2026-12-05), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

Built on the generic Ricks Clips pipeline: 15 flights joined mostly by short dissolves (four hard cuts, one whip), saturated colour worlds (a hot cobalt noon at sea, a golden morning off the coast, the amber haze of gun smoke for the boarding, a cool blue stage for the cutaway), facts on props in the world (a chalk slate, a sea chest and log, the name on the transom, TALL / LOW / STOP / BLOCK on the cutaway), the narration with 0.3 s breaths, a pizzicato bed about 17 dB under the voice.

## Title (33 characters)

The Tiny Ship That Hugged a Giant

Kept: it names the trick (getting so close the giant cannot hit you) without giving away how, and the new hook ("He had 14 guns. They had 32. So he steered straight at them.") opens the same question. Alternate for an A/B test: "Why 32 Guns Couldn't Hit a Tiny Ship" (36 characters, the "Why [perfect thing] doesn't work" pattern; it promises the reveal more directly but drops the doctor's ending from the frame of the title).

## Description

He had 14 guns. They had 32. So he steered straight at them. ⚓

On 6 May 1801, off Barcelona, Lord Cochrane commanded HMS Speedy, a 14-gun brig with 54 men, so small that he could walk her deck with her whole broadside, seven four-pound balls, in his pockets. The Spanish xebec-frigate El Gamo had 32 guns and over 300 men. Cochrane hoisted American colours, and the Spanish held their fire while Speedy closed in, right alongside. Then the Gamo fired, point blank, and missed: her guns were mounted too high and could not be depressed far enough to hit Speedy's low deck, so the shot went through the sails. Speedy's own guns, their fronts raised on blocks, fired up through the Gamo's sides. When the Spanish gathered to board, Cochrane sent every man he had across, some with blackened faces to look like pirates, leaving only the ship's doctor aboard to steer. A sailor tore down the Spanish flag, and the Spanish crew, thinking their own officers had surrendered, stopped fighting.

Based on real events. The crew's words are dramatised; the boarding plank and the cutaway are our pictures (the cutaway is not to scale).

Sources: Wikipedia, "Action of 6 May 1801"; Wikipedia, "HMS Speedy (1782)"; Royal Museums Greenwich, a print of the action (collections object 147935); War History Online, on HMS Speedy and El Gamo.

Music: "Marty Gots a Plan" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/
Voice: ElevenLabs (elevenlabs.io)

#shorts #history #navalhistory #lordcochrane #truestory

## Tags

the tiny ship that hugged a giant, hms speedy, lord cochrane, thomas cochrane, el gamo, action of 6 may 1801, speedy vs gamo, napoleonic wars, age of sail, naval history, royal navy history, sailing warship, broadside, cannon, xebec, frigate, history facts, true story, animated history, history shorts, Factwist

## Thumbnail

- `node tools/thumbnail.mjs 051-tiny-ship-hugged-giant --frame 90 --text "HE ATTACKED|*32 GUNS*"` (in `engine/`): the hook, Cochrane grinning as he heaves the wheel, the Gamo's crowded broadside filling the frame behind him (3.0 s). It shows the odds and the act at once and leaves the question the title answers. The v1 thumbnail ("TOO *CLOSE*|TO HIT" on the two hulls touching) gives the trick away; considered and not used: the boatswain's shout (frame 175, no giant in frame) and the reveal (frame 1035, people too small).
- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload (custom Shorts thumbnails may not be available on the channel yet; if not, pick the same moment in the frame selector).

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Voice: ElevenLabs "Factwist Storyteller Bright" with 0.3 s breaths (preset `el_bright_breath`), the paid account (commercial licence).
- Visibility: **scheduled** for Mon 7 Dec 2026, 3:00 AM Bangladesh (4 PM US Eastern on 6 Dec), uploaded 2026-12-06 (v2 final): https://youtube.com/shorts/dqZn8JLWvEU . Playlist: True Stories With a Twist. Captions and thumbnail uploaded.
- Pinned comment (posted and pinned 2026-12-09): https://en.wikipedia.org/wiki/Action_of_6_May_1801 (the American colours, the guns too high to depress, the boarding, the surgeon left alone aboard, the flag torn down) and https://en.wikipedia.org/wiki/HMS_Speedy_(1782) (the broadside in his pockets, the guns raised on blocks).

## Known faults (checked on stills at every beat and between beats, a 3 s motion test of the pockets beat; nobody has watched it in motion at full length or listened to it)

- The boarding is staged with a cleated gangplank; nobody is shown on it (on a 37-degree plank the spatial check cannot judge feet), so the men rush to its foot in one shot and are already on the Gamo's deck in the next.
- The narration runs the s of "guns" into "sat" (29.3 to 30.6 s) and the transcriber hears "doctors steered" (56.6 to 57.2 s). Listen before upload.
- The reveal opens on the Gamo, dollies back to show Speedy 13 m off (the gun's line needs that distance to hit her side), then pushes in: one short pull-back inside the longest flight.
- The far crews are simple stand-in figures; the only pill labels are 300+ MEN and 54 MEN in the wide odds shot.
- The five generated effects are reused from v1 (checked then by loudness shape only).

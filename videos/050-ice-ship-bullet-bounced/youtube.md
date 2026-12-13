# YouTube upload: 050-ice-ship-bullet-bounced

Files: `out/final.mp4` (1080x1920, 30 fps, 65.93 s, burned-in captions; **loops**: the last frame leads straight back into the first), `out/thumbnail.jpg` (1080x1920), `out/captions.en.srt`.

## Title (37 characters)

The WW2 Ice Ship a Bullet Bounced Off

(Alternate: "Why Sawdust Made Ice Bulletproof", 32 characters.)

## Description

Could you build a warship out of ice? In World War Two, Britain's Project Habakkuk planned an aircraft carrier made of pykrete, ice mixed with wood pulp, and in a test a bullet bounced right off it. 🧊

U-boats were sinking ships in the middle of the Atlantic, beyond the reach of land-based planes, and steel was short. The British inventor Geoffrey Pyke proposed ships made of ice. Plain ice is brittle, so his project's scientists froze water with 14% wood pulp: pykrete. In August 1943 it was shown to the Allied chiefs at the Quebec conference. An axe bounced off it; a pistol shot shattered a block of plain ice, but the bullet bounced off the pykrete, and one of the chiefs wrote that it "buzzed round our legs like an angry bee". The ship, Habakkuk, was never built: pykrete slowly sags unless it is kept at about −16 °C, so it needed refrigeration plant, and the estimated cost rose from £700,000 to £2.5 million. It was dropped in December 1943.

Why it works: in plain ice a crack runs straight through the crystals. In pykrete the wood fibres between the crystals are much tougher, so a crack has to go round them, and it runs out of force.

Based on real events. The officers in the lab and their line are dramatised. Who fired the shot, and where the ricochet happened, are told differently by different accounts, so no one is named. The models are not to scale.

Sources: Wikipedia, "Project Habakkuk" and "Pykrete"; Defense Media Network, "Project Habakkuk Breaks the Ice at the Quebec Conference"; M. F. Perutz, "A Description of the Iceberg Aircraft Carrier…", Journal of Glaciology 1 (3), 1948; US Army ERDC special report SR-60 (on the crack going round the fibres, citing Perutz).

Music: "Decisions" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

#shorts #history #ww2

## Tags

the ww2 ice ship, the ice ship a bullet bounced off, pykrete, what is pykrete, project habakkuk, habakkuk, geoffrey pyke, ice aircraft carrier, ice ship, ww2 history, world war 2, quebec conference 1943, max perutz, bulletproof ice, sawdust ice, wood pulp ice, crack deflection, engineering history, history facts, true story, animated history, history shorts, Factwist

## Thumbnail

- `node tools/thumbnail.mjs 050-ice-ship-bullet-bounced --frame 1058 --text "BULLETPROOF|*ICE*?"` (in `engine/`): the moment the second shot hits the pykrete block (35.3 s), sparks flying, the chiefs behind it. Also tried the ice bursting (frame 982) and the chiefs jumping as the ricochet passes (frame 1125); the sparks read fastest.
- Upload `out/thumbnail.jpg` in YouTube Studio on a computer: Content, open the Short, Thumbnail, Upload. Custom Shorts thumbnails need a verified channel and are still rolling out, so the option may be missing; if so, pick the same moment in the frame selector.

## Settings

- Audience: not made for kids. Altered content: no (stylised animation of real events).
- Category: Education. Language: English. Captions: upload `out/captions.en.srt` (the picture also has burned-in captions).
- Voice: ElevenLabs "Factwist Storyteller Bright" (preset `el_bright`), the paid account (commercial licence).
- Visibility: **Scheduled** for Thu 4 Dec 2026, 3:00 AM Bangladesh (4:00 PM US Eastern on 3 Dec), uploaded 2026-12-04: https://youtube.com/shorts/C0rHXIeV5v0 (video id C0rHXIeV5v0). Custom thumbnail, English SRT captions and the playlist were set at upload; paid promotion no, altered/AI content no, not made for kids, category Education. Now public; source comment pinned 2026-12-06.
- Pinned comment (**posted and pinned 2026-12-06**): source link https://en.wikipedia.org/wiki/Project_Habakkuk (the plan, the cost, the Quebec demonstration), with https://en.wikipedia.org/wiki/Pykrete for the material.

## Known faults (checked on stills, one 3 s motion test and contact sheets of the final file; nobody has watched it in motion at full length or listened to it)

- The agy QA review could not run (quota); `qa/report.md` says so. Run it before uploading.
- The take says "buzzed around their legs" where the script has "round" (most likely a quick "'round"; same meaning).
- The video is 65.9 s, longer than the script's 59.8 s estimate: the take came back at 202 wpm.
- Three camera moves are flagged SLIDE by `flightcheck.mjs` (the Atlantic crane up to the plane, the lab rise from the bench to the trays, the reveal's pass beside the split block); kept as intended moves.
- The ricochet is a small glowing streak, slowed down so the eye can follow it round the chiefs' ankles; the chiefs jump and laugh rather than hop.
- In the lab's last seconds the two scientists' heads are large in the foreground under the officers in the doorway.
- Who fired, and whether the ricochet happened in Quebec or earlier in London, is disputed; the officer is unnamed and the scene follows Brooke's diary and most accounts (see `script.md`, Left out).
- The six generated sounds (shots, ricochet, torpedo, plane, ice, axe) were checked by loudness shape only.

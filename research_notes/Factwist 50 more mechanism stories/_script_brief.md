# Brief: write Factwist scripts (one per assigned video)

You write the scripts for the videos assigned to you. The video folders already exist (copied from the engine template); you write only `script.md` and `voiceover.txt` in each. Do NOT touch any code (`video.js`, `scene.js`, `places/`, `timing.json`, `sounds.py`), any other video, `ideas.md`, `CLAUDE.md`, or git. No narration, no paid API calls.

## Read first (once)
1. `J:\VIDEO_FACTORY\Quipwick\CLAUDE.md`: the sections "The channel", "Rules that hold for every video" and "The story formula". Its rules win where they set something.
2. The skill: `C:\Users\syeds\.claude\skills\writing-shorts-scripts\SKILL.md`, then `hooks.md`, `loops.md` and `audit.md` in the same folder. Follow its seven steps for every script.
3. The pattern to copy (structure, depth, tone): `J:\VIDEO_FACTORY\Quipwick\videos\045-tunnel-copied-from-worm\script.md` and its `voiceover.txt`.
4. Your stories: their sections in `J:\VIDEO_FACTORY\Quipwick\reports\Factwist 50 more mechanism stories.md` (find `### <rank>.`), and the research notes file each one names in `J:\VIDEO_FACTORY\Quipwick\research_notes\Factwist 50 more mechanism stories\`.

## For each story
1. **Fact check on the web.** Open the sources (not just search summaries) for every date, name and number you put in the words or on screen. Where sources disagree, leave it out and say so. Facts are real; the doubter and his lines may be dramatised (say so in "Wording to watch"). The report lists checks still needed for some stories: do them. If a story turns out to be a myth or unusable, write `script.md` saying so, with the evidence and the closest true version you would script instead, and still write that version.
2. **Write the script** with the skill: promise and payoff, seam first, three hooks (pick one), beat chain (but / therefore / because), committed doubter spoken in scene, re-hook at 40-60%, reveal of the physical mechanism in the last 20-30% in one or two retellable sentences, end on the seam line. Every video loops (`"loop": true`).
3. **Numbers:** 205 to 225 words; estimated length = words ÷ 3.7 + 0.1 s (222 wpm, 0.06 s pauses, 0.1 s loop tail); aim for 55 to 62 s. Mostly 12 words or fewer per sentence. Write numbers as 045 does (digits for years and counts are fine). Simple words a 12-year-old knows.
4. **Picture thinking:** the world is a glossy 3D toy world with flat two-tone stickmen; the camera makes one continuous flight per place and changes place only on a join. Plan 6 to 10 places (8 to 12 joins), a new beat in view every 1.5 to 4 s, the reveal as a cutaway inside the world (cut open the object, the animal part beside the machine part, glowing arrows for forces), pill labels for dates and numbers. Nobody is shown hurt or dying; keep violence off screen and the tone sober where people died. No real logos or brand art on screen (a brand can be named in the words if the story needs it).

## Write `videos/<NNN-slug>/script.md`, in this order (as in 045)
- Title line `# <Title>` and a status paragraph: `Factwist NNN. DRAFT, written <date> with the writing-shorts-scripts skill from the research round "Factwist 50 more mechanism stories" (rank R). Awaiting the user's approval; nothing is narrated or built.` Then format, hook formula, **Promise**, **Payoff**.
- `## 1. Voiceover` (the exact words, then word count and estimated length with the sum shown)
- `## 2. Beat table` (time, line, on screen (place), join B/T/X, open loop)
- `## 3. Seam` (seam line, loop type, read-across, shot note for frame 1 = final frame, sound note, channel rules it clashes with)
- `## 4. Hook alternates` (the two not chosen)
- `## 5. Audit` (the audit.md scorecard, every check; rewrite until PASS)
- `## 6. Plan of places` (one short card per place: purpose, hero prop with its small parts, cast and what each does on which words, the flight in one line, labels, light/mood). This is what the builder codes from.
- `## Facts and sources` (each fact in the words or on screen, with a URL you opened and the date read)
- `## Left out on purpose` and `## Wording to watch`
- `## Title and thumbnail ideas` (two titles under 50 characters in the CLAUDE.md patterns; one 2-4 word thumbnail hook)

## Write `videos/<NNN-slug>/voiceover.txt`
The exact words only, one paragraph, ending with a newline. Identical to section 1.

## Report back (short)
Per video: folder, final title, word count, estimated length, audit verdict, and any fact that changed the story or anything you could not confirm.

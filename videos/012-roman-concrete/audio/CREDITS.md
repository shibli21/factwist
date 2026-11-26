# Sound credits for 012-roman-concrete ("Why Rome's Lumpy Concrete Heals Itself")

Paste the music line into the video description; the licence requires it.

- Music: "Decisions" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License. http://creativecommons.org/licenses/by/4.0/ (a continuous subtle bed under the whole video; raised through the crumbling car park and the month-long water test, lowered for the reveal, faded only in the final second)
- Narration: Gemini `gemini-3.8-flash-tts`, voice Fenrir, in the channel's locked Fenrir style (preset `fenrir` in `engine/tools/voices.json`), one request, generated 2026-11-26.
- No generated sound effects. Every effect is from the library bundled with the stickman skill (`.claude/skills/directing-stickman-videos/assets/b-audio-library/`, licences in its `catalog.json`). None of the library sounds used needs a credit.

## Library packs used

| Pack | Author | Licence | Used for |
|---|---|---|---|
| Impact Sounds (`kenney-impact`) | Kenney | CC0 1.0 | the chunk hitting the car-park floor, the mallet cracking the cylinder, the crack in the reveal, the gap plugged, pats on the wall |
| Interface Sounds (`kenney-interface`) | Kenney | CC0 1.0 | label pops, glints, chalk rings, the monitor switching, crystals growing |
| RPG Audio (`kenney-rpg`) | Kenney | CC0 1.0 | the Roman chunk set on the microscope, the valve |
| 100 CC0 SFX #2 (`rubberduck-general-100-2`) | rubberduck | CC0 1.0 | breaking concrete and rubble, the shovel in the lime, the hiss and steam, traffic under the car park |
| 40 CC0 water / splash / slime SFX (`rubberduck-water-40`) | rubberduck | CC0 1.0 | lime landing in the mix, bubbling, the fountain, water on the rig, drips, water in the crack |
| AMB Outside 1 (`kresiek-amb-outside`) | Kresiek The Furry | CC0 1.0 | open-air bed: ruin, piazza, building site |
| Birds (`isaiah-birds`) | isaiah658 | CC0 1.0 | birds on the building site |
| The Shop (`the-shop`) | LEGIT Audio | CC0 1.0 | lab room tone |
| Do you remember laughter? (`supergeek-laughter`) | Supergeek | CC0 1.0 | the clerk's laugh, the foreman's scoff |
| Swishes (`artisticdude-swishes`) | artisticdude | CC0 1.0 | whip pans |
| Music: "Decisions" (`music/bgm-decisions.mp3`) | Kevin MacLeod | CC BY 4.0 | music bed (credit line above is required) |

Every placed sound, with its time and level, is listed in `audio/mix-log.txt` once the cue sheet has run. To change the mix, edit `sounds.py` and run `python engine/tools/mix.py 012-roman-concrete --wav-only` (from the root).

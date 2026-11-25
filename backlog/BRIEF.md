# Brief: writing a backlog script (shared by every script in `backlog/`)

You are writing finished, fact-checked Factwist scripts, ready for the user to approve and narrate. Quality bar: as close to 10/10 against the Ricks Clips formula as the facts allow. Read first, in this order:

1. `CLAUDE.md` (workspace root): the channel, the rules, "The story formula", "Numbers to hit".
2. `videos/008-rat-tails/breakdown.md` and `videos/008-rat-tails/voiceover.v2.txt`: the finished pattern. Match its file format and its standard exactly.
3. `research/RicksClips3000/report.md`: what works.
4. Your idea cards in `research_notes/Factwist 50 video ideas ranked/<file>.md`. These are a starting point only: re-check every fact on the web yourself. Their **UNVERIFIED** and caution notes matter.
5. The exclusion list at the top of `research_notes/Factwist 50 video ideas ranked/virality_evidence_and_taken_stories.md` (stories Ricks Clips has already told). If your story is on it, stop and report it instead of writing it.

## Research (deep, every fact)
- Search the web for every date, name, number and event in the script. Prefer primary or scholarly sources, then good secondary sources (museum, university, major newspaper, Britannica); Wikipedia is fine as one source, not the only one. Fetch pages; do not rely on search snippets for numbers.
- Find the true, vivid, physical details that make a scene (what people saw, heard, held), and the real doubter or opposition if there was one.
- If sources disagree on a fact, leave it out of the words, or use wording all sources support, and record it under "Left out on purpose".
- Popular legends attached to the story (an invented quote, a myth retelling) must not appear as fact. Check them explicitly.
- Never copy any other channel's or writer's script, structure or lines. Tell the story from the primary facts.

## The script (`voiceover.txt`: the exact words only, one paragraph)
- 205 to 230 words. Narration is the Fenrir style at about 218 wpm with no pauses, so that is about 57 to 64 seconds.
- Simple words, one idea per sentence, short sentences. British spelling (armour, storeys, metres) unless a proper name says otherwise. Numbers as words when spoken ("twenty-one", "nineteen forty-three" as "1943" is fine).
- Shape (from CLAUDE.md), with word positions at 218 wpm:
  - Hook, words 1 to 15: one concrete odd act ("He [did a strange physical thing]..."), or "If you X, Y", or a true paradox. Never a question. No intro.
  - Sentence 2 starts "You see," and gives place, year and stakes.
  - A doubter (real if one exists; otherwise an invented person or chorus) mocks or opposes, by about word 90, with a spoken line. The doubter comes back at least once more (doubles down, or is seen proven wrong).
  - Escalation, then a physical payoff or twist the viewer can see, at about words 120 to 160.
  - "Here is why." / "Here is the trick." then the mechanism in the last quarter: one picture a toy-world cutaway can show, at most two numbers.
  - Last line under 10 words: a punchline that flips or echoes the hook. No outro, no call to action.
- Dramatised people and lines are allowed (CLAUDE.md: "invent the doubter and the lines, never the fact"). Do not write "Picture the scene" or "imagine" hedges unless a hypothetical is unavoidable (then second person "imagine you're..." is the best form).
- No gore, no on-screen death of a named real person; keep deaths stated, not shown.

## The breakdown (`breakdown.md`), same sections as 008's
1) TITLE-TOPIC (title under 50 characters, in a proven pattern) · 2) VISUAL STYLE (Glossy Toy: set, palette, camera flight, labels) · 3) AUDIO (Narrator: the channel's Fenrir style, preset `fenrir`; music bed `music/bgm-decisions.mp3`; SFX list) · 4) HOOK (first 5 s spoken, formula) · 5) BEATS (each beat with its time at 218 wpm, computed from cumulative word counts, and its exact words) · 6) ENDING · 7) LENGTH & PACING (word count, seconds at 218 wpm) · 8) WHY IT HOLDS ATTENTION · 9) FACT NOTES, which here must be a full **fact map table** (claim | status | sources with URLs), then **Left out on purpose**, then **Wording to watch** (every dramatised person and line, every simplification) · 10) FULL SCRIPT.
Then add: 11) SCORES: the 100-point rubric from `virality_evidence_and_taken_stories.md` (each trait's points with one line of reason), and an honest 0 to 10 script score against Ricks Clips with the one thing that keeps it from 10.

## Files
Write only inside your assigned folders: `backlog/NN-slug/voiceover.txt` and `backlog/NN-slug/breakdown.md`. Do not touch `videos/`, `engine/` or any other file. Do not run any TTS, ElevenLabs, image or other paid or generating tool. Count words with a tool (e.g. `python -c`), not by eye.

## Report back (short)
One line per script: folder, title, word count, rubric score, 0-10 score, and any fact you could not confirm or any reason the story should be dropped.

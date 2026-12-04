# Engineering explainers (the Roadwoven family)

Videos about how a thing was built or how it works: a plain problem, then a fix shown step by step, with no person in
trouble. They follow what Roadwoven does (see `research/HazesClips-Roadwoven-study.md`) and are built with the same
Factwist engine, look and pipeline (`CLAUDE.md`); only the story shape differs. The video folders themselves stay in
`videos/` (the engine registers them from there); this folder holds the ideas, the format notes and the list of what has
been made.

## The shape (Roadwoven's script pattern, measured from their transcripts: `research/Roadwoven/script-pattern.md`)
The user's rule (2026-12-04): follow Roadwoven's script and storytelling, not the Factwist story formula.
1. **Opening:** "If you [do the obvious build], you have [the basic thing], but [the first problem]." Second person, present tense, no hook question.
2. **The chain:** alternating "So you [fix]" and "But [the problem that fix created]", one idea per sentence, 8 to 12 links.
3. **Naming:** a short flat sentence names a real fix ("This is a staircase of locks.").
4. **One number per problem or fix**, shown as a pill the moment it is said.
5. **The anchor:** the real place, near the end ("This is the Falkirk Wheel, in Scotland.").
6. **The closer:** "Congratulations. You've built [the thing]."
7. About 170 to 230 words, 55 to 80 s. No people, no dates unless the real example needs one, no loop seam.
8. **The scene grows as the script goes:** each "So you..." builds a new thing into the same picture.

## Devices taken from Roadwoven (build them, never copy their pictures)
- an escalating on-screen counter (eleven numbers climbing a staircase of locks);
- big keyword pills on the key number ("24 M", "1,800 TONNES", "8 KETTLES");
- a glowing measuring line;
- one continuous flight per place, a cut only when the place or the time changes.

## What differs from the stickman videos
- No characters, no loop. The machine is the hero, so it needs the detail budget a person would have had: 8+ kinds of small part, three depth layers, 12+ dressing props.
- The doubter is the next problem in the chain; an in-world model (a ghost of the wrong answer tipping over, then vanishing) answers it.
- Physics is Rapier (`@kit/physics`) wherever something falls: in 097, water drops spilling over a weir into a tray.

## Rules that do not change
Facts are real and sourced; narration is the locked ElevenLabs voice; script approval is the spending approval; everything is a pure function of time; check with `flightcheck.mjs`, `spatialcheck.mjs` and `stills.mjs`.

See `ideas.md` for the backlog.

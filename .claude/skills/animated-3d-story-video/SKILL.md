---
name: "animated-3d-story-video"
description: "Make a Factwist video: a vertical one-minute true story in a glossy 3D toy world with stickman actors in the Ricks Clips style, from idea to finished MP4 with narration, sound and music."
---

# Animated 3D story video

## Write and listen before staging

For new Rick’s stories use [ricks-script](../ricks-script/SKILL.md) before drafting and [ricks-sound](../ricks-sound/SKILL.md) while building the beat table. Ask what changes the viewer’s guess and which sound tells them it changed. Plan the opening action and its final consequence together. Use the [19-film study](../../../research/RicksClips3000/story-sound.md).

On a sound revision, use the approved voice, existing timing and rendered video stream. Measure the old mix, audition the effects alone and in context, then check the new encode with [factwist-qa](../factwist-qa/SKILL.md). Keep suggested script revisions separate until approved.

## Continuous camera brief

For a Rick’s rebuild measure the existing master with [rhythm.py](../../../research/RicksClips3000/rhythm.py) before editing. Keep the approved script, recorded voice and timing. For each sentence write the visible action, what leads the eye to it and where the camera continues during the response. Group consecutive actions that can share a real set. Use the flow paths in the Rick’s starter and the [current measurements](../../../research/RicksClips3000/style-study.md#continuous-travel-inside-a-take). Revisit every route, even when the old take count looks right.

Deliver a rendered film. Check the actual encoded motion against the original, correct unintended stalls, then refresh the cover, story notes and local QA report. Check timing against the saved voice before changing a sound cue. Reuse a valid recording.

**New projects from 2026-12-13 use the Rick’s Clips style.** Follow `docs/ricks-pipeline.md` for the V4 cast, travel camera, R moods and ElevenLabs settings. Keep the original settings for existing scenes.

This workspace's pipeline replaced this skill's original recipe on 2026-11-23. Do not work from memory of the old version.

1. Read `CLAUDE.md` at the workspace root and follow "Making a video" step by step. It says when to stop for the user (once, to approve the script), what may be spent, and how to report.
2. For new stories read `docs/ricks-pipeline.md` and use only the 19 stickman stories in `research/RicksClips3000/top20.txt`. Skip the panel comic at #20. Use original subjects, assets and scripts.
3. Load `ricks-stickman` and `ricks-camera` before storyboarding. Mark long connected routes, brief reactions and genuine edits on the beat table. A new word can cue an action inside a take. Identify what the viewer follows, where the lens settles and what changes there.
4. Use `engine/template-ricks/` for the V4 starter. Keep its distinction between engine shots and continuous takes. Follow `docs/house-style.md` for legacy projects and shared physics only.
5. After every edit to a place, run `bun tools/preflight.mjs NNN-slug` in `engine/` and fix every finding before any still. Read the planned take summary from flightcheck and review the completed motion with `factwist-qa`.

If the user gave a topic or a length with the command, use it in place of the next idea in `ideas.md` or the default 55 to 65 seconds. Everything else in `CLAUDE.md` still applies.

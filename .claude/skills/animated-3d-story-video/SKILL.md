---
name: "animated-3d-story-video"
description: "Make a Factwist video: a vertical one-minute true story in a glossy 3D toy world with stickman actors in the Ricks Clips style, from idea to finished MP4 with narration, sound and music."
---

# Animated 3D story video

**New projects from 2026-12-13 use the Rick’s Clips style.** Follow `docs/ricks-pipeline.md` for the V4 cast, travel camera, R moods and ElevenLabs settings. Keep the original settings for existing scenes.

This workspace's pipeline replaced this skill's original recipe on 2026-11-23. Do not work from memory of the old version.

1. Read `CLAUDE.md` at the workspace root and follow "Making a video" step by step. It says when to stop for the user (once, to approve the script), what may be spent, and how to report.
2. Read `docs/house-style.md` for the fixed look before planning any shot.
3. Read `videos/005-missing-bullet-holes/` (`script.md`, `timing.json`, `scene.js`, `places/airfield.js`, `sounds.py`) as the worked example of the kit, and `engine/src/gym/proto/` (the stickman prototype `gym-stickman-proto`) as the worked example of the Ricks style every new video uses.
4. Load the skills `ricks-stickman` (cast, acting, gags, vehicles, staging) and `ricks-camera` (flights) before writing a place.
5. After every edit to a place, run `bun tools/preflight.mjs NNN-slug` in `engine/` and fix every finding before any still; never render to find a staging bug.

If the user gave a topic or a length with the command, use it in place of the next idea in `ideas.md` or the default 55 to 65 seconds. Everything else in `CLAUDE.md` still applies.

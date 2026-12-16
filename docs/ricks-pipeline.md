# Rick’s Clips style for new Quipwick stories

Run these commands from `engine/`. Substitute an unused number and slug.

```powershell
node tools/new-video.mjs 123-example
# Write and approve the narration. Map sound and action together in script.md.
python tools/narrate.py 123-example
# Author the shots and sound cues against the take before rendering.
python tools/soundcheck.py 123-example --preview --out ../videos/123-example/qa/sound.json
bun tools/preflight.mjs 123-example
bun tools/render.mjs 123-example
```

The generator copies the shared template and overlays [template-ricks](../engine/template-ricks). Pass `--legacy` to new-video for the old starter. Existing projects keep their scenes. Copying style.json alone selects captions and narration but does not replace actors or camera paths.

## Story and sound

Use [ricks-script](../.claude/skills/ricks-script/SKILL.md) at the idea and writing stages. Use [ricks-sound](../.claude/skills/ricks-sound/SKILL.md) on the same beats, starting before recording. Study the relevant [opening, payoff and sound pattern](../research/RicksClips3000/story-sound.md). The default template demonstrates a walk and a reaction. Replace those examples with the episode's actual prop, body and environment sounds.

## From script to finished cut

For a camera that must keep travelling, also run `bun tools/continuity.mjs NNN-slug --require-translation` in engine with the same NODE_PATH as flightcheck. It checks consecutive positions for each camera actually drawn, including both sides of every dissolve. Record its JSON in the video’s qa directory. Use the reported first clear frames to check compression after each blend. Omit the translation requirement when an intentional fixed-position pan or zoom is part of the brief.

**Continuous travel for new Rick’s scenes.** Use the [camera skill](../.claude/skills/ricks-camera/SKILL.md) and the [measured rhythm](../research/RicksClips3000/style-study.md#continuous-travel-inside-a-take). Start with `pace: 'flow'` for each moving path. Give every timed beat an incoming view, an action and a different exit view. Change height, parallax or distance through the action. Continue both cameras into a short dissolve. A request to revise an existing film preserves its approved narration and timing unless a change is requested. Measure its original MP4 before rebuilding its shots.

Check the geometry report for STALL, then inspect the encoded film including every flagged interval and the final spoken line. For a local check run `python ../research/RicksClips3000/rhythm.py --render ../videos/NNN-slug/out/final.mp4 --out ../videos/NNN-slug/qa/rhythm.csv` after creating the qa directory. A long quiet run warrants reviewing the underlying action. Retain genuine still acting when a brief calls for it. For an always-moving brief, track the action with a slow dolly or orbit instead.

1. Start with an action the viewer can see. Let one prop explain the problem, build a consequence and finish on a legible reaction or physical reveal. Avoid explaining the payoff again.
2. Record the approved script. New projects select ElevenLabs Alex (`alex_story`), matching audition B for Short 104. The preset uses multilingual v2 at speed 1.12 and stability 0.32. The finishing step raises the rate by 10% and applies a 0.845 tempo factor. Use the channel’s ElevenLabs account. Recording can consume credits. Cached raw takes are reused. For an alternate take use `--version alt --preset el_bright2` with a matching voiceover.alt.txt and the appropriate account. Check the timing against the selected take.
3. Replace the ten-second example. Map W in timing.json to story words and CUT to engine shot starts in seconds. A fly continues the same take. Keep several arrivals together with T keys. Set the frame count for the full take including its tail. Update every matching key in places and sounds.py. Register additional places in scene.js.
4. In places/main.js use `makeRicksActor` with role `blue`, `senior`, `teal`, `copper`, `black` or `specs`. Give each recurring person a consistent shirt colour and silhouette. Use the wider resting hands and lowered or raised gestures as beats. Check contact with props from the final camera angle. Keep reactions readable through the next camera move.
5. Dress foreground, middle and distance. Replace the shop sign and street with story-specific props. Choose R_DAY, R_ROOM, R_COLD or R_NIGHT by location. Move from a clear geography shot to the relevant hand, face or mechanism. Time the arrival to the spoken word. Use a diagram when the cause is hidden. See [stickman camera study](../research/RicksClips3000/style-study.md).
6. Keep important objects clear of the short white outlined captions around 70% down the frame. Build sounds.py around what moves, where it lands and what the listener learns. Follow the perspective through a long take. Check dry effects and the full mix before export.
7. Inspect the rendered out/final.mp4 at phone size with sound. Check expression changes, hands, eyelines, camera arrivals, subtitles, spoken timing and the last frame. Preflight checks camera and scene geometry. It cannot judge the performance.

[998 test scene](../videos/998-ricks-pipeline-check/) uses ten seconds of saved story 019 narration to exercise the shared rig, camera, captions and mix. It is a technical example.

## Reviewing a travelling take

Use only the 19 stickman films in the saved top 20. Judge V4 actors with round light heads, ink limbs, clear silhouettes and expressive faces in layered 3D sets. Keep captions and hands clear of the evidence. Check these points at playback speed.

- Read the flight labels as engine segments. A fly continues the same take. Follow the physical link across the whole passage. Flag a needless reset to another angle, repeated identical pushes, a lost subject, visible teleporting, or a cut that separates cause from effect. Give the time, what the viewer loses and the route that would fix it.
- Check the approach, the word and the reaction. An arc, crane or low tracking move can carry multiple beats. A held composition works while an actor or mechanism changes. Keep a stable moment for the proof. Avoid scheduling an edit simply because a few seconds elapsed.
- Look for a mix of brief reactions, ordinary 2–4 s takes and connected 6–11 s passages. The five hand-timed references spent about 29% of measured take time in takes lasting at least 6 s. Treat these as comparisons, never quotas. During a real edit favour a short moving dissolve matched by shape or direction. Check for ghosted faces, lost contact or obscured words. Hard cuts are rare.
- Keep a coherent route across fixes to adjacent flights. Preserve the established world, cause, action, consequence and word timing. After the repair, watch the transition into and out of the full take.

## Local reference review

Use entries 1–19 in [the saved ranking](../research/RicksClips3000/top20.txt). Entry 20 is a panel comic and is excluded. The table gives staging cues for original stories. See the [measurement notes](../research/RicksClips3000/style-study.md) for timing and limits.

| Video ID | Visual cue to reuse when appropriate |
|---|---|
| 0m6G8pDtzNs | Distinguish the grey boss and office staff by hair and colour. Save the gold light for the reveal. |
| 7xS87iActkU | Crane above the railway to show scale before returning to people. |
| aD73kaL_PtY | Switch from roadside staging to the driver's viewpoint. |
| eQR3pgMiUF0 | Follow rows of neon machines toward the prize desk. |
| GM9UKnZ6JFw | Contrast warm lanterns with snow, then isolate the letter in hand. |
| HxqtHI62otM | Use the clock to establish pressure and a pink backdrop for the reaction. |
| i4hYq1oSXTg | Move from the crowd and banners to the rope detail. |
| LC8hYwUZ-kU | Carry hat silhouettes across warm and cool saloon lighting. |
| lnYLIWP2l-I | Cut from ship deck to diagram to explain hidden action. |
| Mz72MuPgnGY | Trace the trajectory against a dark storm scene. |
| nzbkkEZFM8g | Use reflections and layered interiors to frame guards and keys. |
| PL-Yro2meY4 | Isolate the head with a spotlight for a brain cutaway. |
| PLe2Gu3FDuA | Put the geography and count on a table and board. |
| QlDPMzGmYac | Track the coaster across changes in daylight. |
| TgyHSIttwdM | Frame the lift with bars and push toward its numbered buttons. |
| TRUkQ1wbV2E | Light dust with a mining lamp and isolate the glint. |
| VKsamN3Fk4U | Lead from the cashier's hands to the pedestal reveal. |
| VS1Z_Q-Klt8 | Alternate the palace orbit with a close mechanical cutaway. |
| WbRdDyaPuAU | Narrow the view from skyline to capsule, IDs and phone. |

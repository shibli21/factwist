# Rick’s Clips style for new Quipwick stories

Run these commands from `engine/`. Substitute an unused number and slug.

```powershell
node tools/new-video.mjs 123-example
# Write videos/123-example/voiceover.txt under the repo root before recording.
python tools/narrate.py 123-example
# Author the shots and sound cues against the take before rendering.
bun tools/preflight.mjs 123-example
bun tools/render.mjs 123-example
```

The generator copies the shared template and overlays [template-ricks](../engine/template-ricks). Pass `--legacy` to new-video for the old starter. Existing projects keep their scenes. Copying style.json alone selects captions and narration but does not replace actors or camera paths.

## From script to finished cut

1. Start with an action the viewer can see. Let one prop explain the problem, build a consequence and finish on a legible reaction or physical reveal. Avoid explaining the payoff again.
2. Record the approved script. New projects select ElevenLabs Alex (`alex_story`), matching audition B for Short 104. The preset uses multilingual v2 at speed 1.12 and stability 0.32. The finishing step raises the rate by 10% and applies a 0.845 tempo factor. Use the channel’s ElevenLabs account. Recording can consume credits. Cached raw takes are reused. For an alternate take use `--version alt --preset el_bright2` with a matching voiceover.alt.txt and the appropriate account. Check the timing against the selected take.
3. Replace the ten-second example. Map W in timing.json to story words and CUT to shot boundaries in seconds. Set the frame count for the full take including its tail. Update every matching key in places and sounds.py. Register additional places in scene.js.
4. In places/main.js use `makeRicksActor` with role `blue`, `senior`, `teal`, `copper`, `black` or `specs`. Give each recurring person a consistent shirt colour and silhouette. Use the wider resting hands and lowered or raised gestures as beats. Check contact with props from the final camera angle. Keep reactions readable through the next camera move.
5. Dress foreground, middle and distance. Replace the shop sign and street with story-specific props. Choose R_DAY, R_ROOM, R_COLD or R_NIGHT by location. Move from a clear geography shot to the relevant hand, face or mechanism. Time the arrival to the spoken word. Use a diagram when the cause is hidden. See [camera study](../research/RicksClips3000/camera-v2.md).
6. Keep important objects clear of the short white outlined captions around 70% down the frame. Change the outdoor ambience for interiors. In sounds.py place the swish on motion, a spot effect on the action and a music dip at the reveal. See the [earlier reference notes](../research/RicksClips3000/video-review.md).
7. Inspect the rendered out/final.mp4 at phone size with sound. Check expression changes, hands, eyelines, camera arrivals, subtitles, spoken timing and the last frame. Preflight checks camera and scene geometry. It cannot judge the performance.

[998 test scene](../videos/998-ricks-pipeline-check/) uses ten seconds of saved story 019 narration to exercise the shared rig, camera, captions and mix. It is a technical example.

## Local reference review

Eight evenly spaced frames per file, 160 frames across 20 local MP4s. These are visual samples. The 19 animated stories informed the starter. The speech-panel comic is an outlier. The office clip is the principal cast reference.

| Video ID | Visual cue to reuse when appropriate |
|---|---|
| _pmioleoeAE | Speech-panel comic. Keep this format separate. |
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

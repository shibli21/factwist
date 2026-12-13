# Glossary

The words used for the parts of a Factwist video, in the code and in the docs. One meaning each.

**Video**: one Short, one folder in `videos/` (`NNN-slug`). Its composition id is the slug without the number.

**Look**: the visual style a video is drawn in. There is one: **Glossy Toy** (`look: 'toy'`, 1080x1920), used by every video (the earlier Painted Cel look was removed on 2026-11-26). A look decides the light, the materials, the finishing pass and the camera's habits; it never decides the story.

**Place**: one location in a video, built in its own file (`places/<place>.js`) in its own coordinates: its set, its acting, its flights and its labels. Connected places can remain visible together.

**World** groups the places and their camera paths with `makeWorld`. Default spacing separates sets. Use nearby origins and `continuous: true` for connected geography.

**Shot** or **flight** means one timed entry in the engine’s `shots` array. Its `T` keys can mark several beat arrivals.

**Take** means an uninterrupted view from one visible edit to the next. A shot entering by `fly` extends the previous take.

**Join** describes how two shots connect. A `dissolve` blends views, a `cut` switches instantly and a `fly` travels through the same world. Other transition effects include `whip`, `flash`, `push` and `dip`.

**Cast**: the people acting in a place. Each is directed with **cues**, one line per action timed to a word (`r.at(W.x).walkTo(...).then.point(...)`).

**Stage**: what every video is rendered on: the camera, the frame loop and the finishing pass. The look supplies the rest.

**Timing**: a video's `timing.json`: `fps`, `frames`, `W` (the word times on-screen events hit) and `CUT` (the times the place or shot changes). Read by the picture and by the sound alike. Locked once the narration is.

**Beat**: one step of the story (hook, setup, mockery, escalation, disaster, reveal, last line), about 1.5 to 4 seconds of screen time.

**Label**: a pill that pops up beside a thing on its word (a number, a verdict).

**Cue sheet**: a video's `sounds.py`: one line per sound with its time and level, run by `engine/tools/mix.py`.

# Glossary

The words used for the parts of a Factwist video, in the code and in the docs. One meaning each.

**Video**: one Short, one folder in `videos/` (`NNN-slug`). Its composition id is the slug without the number.

**Look**: the visual style a video is drawn in. There is one: **Glossy Toy** (`look: 'toy'`, 1080x1920), used by every video (the earlier Painted Cel look was removed on 2026-11-26). A look decides the light, the materials, the finishing pass and the camera's habits; it never decides the story.

**Place**: one location in a video, built in its own file (`places/<place>.js`) in its own coordinates: its set, its acting, its flights and its labels. A place is on screen only while one of its own shots is.

**World**: all of a video's places put far apart in one scene, with their flights joined into one camera. Built by `makeWorld`.

**Shot** (or **flight**): one continuous camera move through a place, from a start time until the next shot starts. The house rule is one long flight per place visit: no cut inside a shot.

**Join**: how one shot hands over to the next: `cut`, `whip` (a fast pan that carries across), `flash` (white), and in the older videos `push` (a crash zoom) and `dip` (a dip to the background colour). A join only happens where the place or the time changes.

**Cast**: the people acting in a place. Each is directed with **cues**, one line per action timed to a word (`r.at(W.x).walkTo(...).then.point(...)`).

**Stage**: what every video is rendered on: the camera, the frame loop and the finishing pass. The look supplies the rest.

**Timing**: a video's `timing.json`: `fps`, `frames`, `W` (the word times on-screen events hit) and `CUT` (the times the place or shot changes). Read by the picture and by the sound alike. Locked once the narration is.

**Beat**: one step of the story (hook, setup, mockery, escalation, disaster, reveal, last line), about 1.5 to 4 seconds of screen time.

**Label**: a pill that pops up beside a thing on its word (a number, a verdict).

**Cue sheet**: a video's `sounds.py`: one line per sound with its time and level, run by `engine/tools/mix.py`.

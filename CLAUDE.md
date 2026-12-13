# CLAUDE.md

How to make Factwist videos in this workspace. This file is the single source of truth for the pipeline; `docs/` and `research/` hold reference material it points to.

## The channel

**Factwist** (`@Factwist`, tagline "True stories with a twist.") posts vertical 9:16 YouTube Shorts: one-minute true stories with a mechanism reveal, in a **glossy 3D toon world** with stickman actors, filmed by a camera that pushes and lands on every beat.

**Look, camera and voice are the Segment Zero Glossy Toy style again** (the user, 2026-12-09: "go back to old style and old voice which made most of the videos ... similar to SegmentZero"): the older moods (`MOOD.GOLDEN`, `ROOM`, `DAY`, `DUSK`, `OVERCAST`, `NIGHT`) with flat two-tone stickmen and no ink on the world, one long gliding flight per place, pill labels where a prop cannot carry a number, and the **Fenrir** narration (Gemini). That is the look of 001 to 050, 052 to 057 and 097 to 099; `docs/house-style.md` describes it. On 2026-12-09 045 rendered on the current engine matched its published frames, so the kit still draws it unchanged.

**Storytelling and sound still follow the Ricks Clips study** (2026-12-05: "this needs to be generic"; the top 5 taken apart in `research/RicksClips3000/top5.md`, the top 20 in `report.md` and `video-review.md`). The script side is **generic**: a toolkit and numbers to hit, **no fixed template**, no video copying another's beat table or phrases, and every video ending on a complete line (below).

- The 2026-11-26 to 2026-12-04 **script** rules (one beat table and "You see," for every script, loop endings on every video) stay retired. Their look, camera and voice are back.
- **The Ricks style** (2026-12-05 to 2026-12-08: glossy characters under `MOOD.R_*`, saturated colour worlds, cartoon gags, the travelling camera `camera: 'travel'`, the Bright ElevenLabs voice) made 019, 021, 051, 101 and 102; they keep it. Its description is `docs/house-style-ricks.md`, its starter `engine/template-ricks/`, its example the gym scene `gym-stickman-proto`, and the skills `ricks-stickman` and `ricks-camera` (their staging rules and preflight loop still apply to every video; their look and travelling camera do not). Use it for a new video only when the user asks.
- New videos start from `engine/template/` (the Glossy Toy starter: a `GOLDEN` sun, one flight, a pill label; it passes preflight). `videos/005-missing-bullet-holes` (the kit, every part of it) and `videos/045-tunnel-copied-from-worm` are the worked examples of the style.
- The earlier Painted Cel look (before 2026-11-26) was deleted and must not come back (no `look: 'painted'`, no copying from the old place files in git history).

- The folder is still named `Quipwick`, the channel's first name. Only the folder keeps that name.
- The handle `@Factwist` had no channel on it on 2026-11-23. It may not be claimed yet.
- Nothing is pushed anywhere. This is a local git repo with no remote; commit locally only when asked, and never push or create a remote unless the user asks.

## Layout

```
CLAUDE.md
GLOSSARY.md              the words for the parts of a video (place, shot, join, world, look...), one meaning each
ideas.md                 backlog of video ideas, in the order to make them
brand/                   avatar, banner, watermark, mascot, colours; BRAND.md, CHANNEL.md; build.py renders them all from the 3D Twist
docs/house-style.md      the look (Glossy Toy, Segment Zero): world, people, animation, camera, words on screen, common faults
docs/house-style-ricks.md the Ricks Clips render of 2026-12-05 to 12-08 (019, 021, 051, 101, 102 keep it)
docs/builder-brief.md    what one builder (agent or person) does to build one video in the house style, and must not touch;
                         read its "Briefing a builder" before starting one
docs/kit-reference.md    every kit export, actor action, gag, mood and stickman option with its arguments (generated:
                         bun tools/kitref.mjs; bun test fails while it is out of date): search it before opening kit files
docs/stickman-skill.md   maintaining the stickman skill the pipeline borrows from
research/<handle>/       competitor studies: report.md, video-review.md, style-study.md, agy/ notes, sheets/
engine/                  ONE Remotion + three.js project for every video
  src/kit/stage/         world.js (makeWorld: places -> one scene and one camera), flight.js (the camera: shots and
                         joins), stage.jsx (frame loop), toy.js (the Glossy Toy light and post)
  src/kit/toy/           the Glossy Toy look: mat.js (paint, metal, ink; CHAR.uGloss, the Ricks character finish), env.js
                         (moods, sky; R_DAY / R_NIGHT / R_ROOM / R_COLD are the Ricks moods), post.js, parts.js (props,
                         scatter), fx.js (smoke, dust, sparks), labels.js (pills, x-ray), furniture.js, town.js (the Ricks
                         toy town), car.js (a car people get into and drive: makeDriveCar, makeDrive, spring), vehicles.js
  src/kit/actor/         the animation framework, one import: `import { makeCast, makeStickman } from '@kit/actor'`
                         (index.js; inside: core.js, timeline.js, actions.js, gags.js, face.js, outfit.js, wardrobe.js, skins/)
  src/gym/               test scenes: the Ricks stickman prototype (stickman-proto + proto/), stickman sheets, the action reel, the brand pictures
  src/index.jsx          registers every videos/*/video.js and every gym scene automatically
  test/                  `bun test` (actor, camera, world, car, tools) and `python -m unittest discover -s test` (mix, captions, narrate)
  public/fonts/          Poppins ExtraBold (OFL) for captions, labels, thumbnails and the wordmark
  tools/                 preflight.mjs (every check that needs no render: flightcheck.mjs + spatialcheck.mjs, via headless.mjs),
                         new-video.mjs, narrate.py, stills.mjs, render.mjs, render-queue.mjs, captions.py, mix.py + mixlib.py, gym.mjs,
                         thumbnail.mjs, regress.mjs + imgdiff.py (picture regression check), loopcheck.mjs (the loop seam), qa.mjs + qa/ (the agy QA review), common.mjs (the video manifest)
  template/              the files a new video starts from (a Ricks-style starter that passes preflight)
videos/<NNN-slug>/       one folder per video; its composition id is the slug without the number
  script.md  voiceover.txt  sentence_times.json
  timing.json            fps, frames, W (word times), CUT (place changes): read by the picture and the sound
  video.js  scene.js     video.js = { look, fps, frames, buildWorld }; scene.js = makeWorld({ look, places, joins? })
  places/<place>.js      one file per place: its set, its acting, its flights and its labels
  sounds.py              the cue sheet, run by engine/tools/mix.py
  audio/ (voiceover.raw.wav, voiceover.wav, sfx/, CREDITS.md, mix-log.txt)
  out/final.mp4  out/captions.en.srt  out/thumbnail.jpg      (out/.build/ holds the intermediate renders)
```

`videos/005-missing-bullet-holes/` is the complete worked example. Read its `scene.js`, `timing.json`, `places/airfield.js` (every part of the kit and the timeline) and `sounds.py` before building a new video.

## Rules that hold for every video

- **One stop.** The user approves the script; that is the only question. Take the next idea from `ideas.md` yourself, and after approval run to a finished `out/final.mp4` without asking again.
- **Script approval is also the spending approval** for that video: the one Fenrir narration take (a free Gemini key first; if every free key is out, the OpenRouter fallback, the user's choice of 2026-11-28; the paid Gemini key 1 still needs its own yes) and any ElevenLabs sound-effect and music requests it needs, with no fixed cap (user's decisions, 2026-11-23 for effects, 2026-12-05 for music). It does not cover a different voice, image generation or anything for another video; ask for those.
- **Narration voice (ALWAYS LOCKED): Fenrir** (the user, 2026-12-09: back to "the old voice which made most of the videos"). Preset `fenrir`, the `default` in `engine/tools/voices.json` again: Gemini `gemini-3.8-flash-tts`, voice Fenrir, with a spoken direction that is cut off the take, x1.06 pitch (formant kept), every pause cut to 0.06 s, slowed to 222 wpm if faster. It made 001 to 042 (reference take `videos/008-rat-tails/audio/voiceover.v2.raw.wav`). `narrate.py` sends it through `.claude/skills/directing-stickman-videos/scripts/gemini-tts.mjs` (key rotation on 429; about 20 takes a day across the free keys, resetting 08:00 UTC) and falls back to OpenRouter (`OPENROUTER_KEY` in `.env`, paid per take). Note: on 2026-11-29 and 2026-12-02 the user disliked individual Fenrir takes (that is why ElevenLabs came in); check every take's transcript, opening and pace, and keep to one request per video. Never change the voice, the model, the direction or the pause length unless the user explicitly asks. Its backup `achird` stays as a preset.
- **ElevenLabs voices (only on request since 2026-12-09):** the channel voice from 2026-12-03 to 12-08. **Bright with breaths**, preset `el_bright_breath` (019, 021, 051, 101, 102; that narrator keeps 0.2 to 0.5 s breaths at sentence ends): the designed voice "Factwist Storyteller Bright" `Ex4Kn9ci7BFQoMq1Chgk` on `eleven_v4`, made from a written description (never a clone), pauses kept up to 0.3 s and a take faster than 222 wpm slowed to it. `el_bright` (every pause cut to 0.06 s) rebuilds the takes of 2026-12-03 to 12-04. The user picked Bright for 041 and 034. It lives only in the paid ElevenLabs account: run `narrate.py` with the workspace `.env`'s `ELEVENLABS_KEY` exported as `ELEVENLABS_API_KEY` (never print it; on 2026-12-02 that key could do Text to Speech but not list voices or read the subscription). `el_bright2` is the same design in the free account (10,000 characters a month, no commercial licence; used for 044 to 046); use it only when the user asks. These and ElevenLabs Alex (`alex`) stay as presets for rebuilding those takes and for when the user asks (`--preset el_bright_breath`).
- **Spend with care anyway.** One narration request per video; never retry a call that succeeded; run them one at a time. Keep `audio/voiceover.raw.wav`: neither ElevenLabs nor Gemini gives the same take twice, and the finished narration is rebuilt from it.
- **Facts are real, dialogue is dramatised.** Invent the doubter and the lines, never the fact. Search the web for every date, name and number. Leave out anything that sources disagree on, and write what was left out in `script.md`.
- **Match a craft, never take the work.** The look and camera are matched to Segment Zero's train Short (2026-11-26), the storytelling to the Ricks Clips study (2026-12-05), both rebuilt from scratch in our own code. Never use a competitor's footage, audio, models, scripts, stories, logo or name; tell stories they have not told. Reference videos are for analysis only.
- **Locked after approval:** the script's words, then the narration audio, then the timing. A changed word means new audio and new timing.
- **The look is Glossy Toy, after Segment Zero** (`docs/house-style.md`; back on 2026-12-09): a glossy, physically lit toy world with no outlines, flat two-tone stickmen with a near-black ink line, warm low sun or lamp light. Every new place uses an older mood (`MOOD.GOLDEN`, `ROOM`, `DAY`, `DUSK`, `OVERCAST`, `NIGHT`, often through `sunAt(MOOD.GOLDEN, az, el)`); never a Ricks mood (`MOOD.R_*`), which switches on the glossy Ricks character finish. Worked examples: 005 and 045.
- **Acting.** Strong held poses while the camera pushes, expressions that swap in one frame on the beat, a face turned to the lens on its line. Cartoon gags (`gag('hatPop')`, `gag('sweat')`...) are allowed but not required; at most one a video, on the word that earns it. Cast and staging by the skill `ricks-stickman` (its staging rules and preflight loop hold for every video; its look rules are for Ricks-style videos only).
- **The camera is the long flight** (the user, 2026-11-26: "shots and scenes were longer and there was less cuts between shots"; back on 2026-12-09). Each place is one continuous flight that pushes and lands on its nouns on their words (`pace: 'push'`, `T` on the words), staged in depth so it pushes rather than pans. A join happens only when the place or time changes: mostly a `cut` landing on a moving camera, a `whip` for a real jump in space, a `push` into a matching thing for the reveal, at most one `flash`. About 8 to 12 joins a minute. Do **not** set `camera: 'travel'` in `video.js` (that is the Ricks travelling camera; its STATIC and LAND findings do not apply). Nothing may pop into or out of view inside a flight.
- **End on a complete line.** The last sentence is a punchline or the last fact, and the video ends 0.1 to 0.4 s after it. **Never end on a question or a broken sentence** (on 2026-12-05 every Short that ended that way stalled at 1.3k to 1.8k views, and the two that ended on a punchline reached 20k; 18 of Ricks Clips' top 19 end on a full punchline). A loop is optional: only as an echo or a cycle that is itself a full sentence, set with `"loop": true` in `timing.json` (`loopBack()` in `flight.js`).
- **Everything is a pure function of time.** Frames render out of order in several tabs: no per-frame accumulation, no `Math.random` or clocks at update time. (Lag, bounce and sway that need history are stepped from a fixed start time each frame: `spring(input, t)` in `kit/toy/car.js`.)
- **Never render to find a staging bug** (the user, 2026-12-05: "I do not want to render and then find out, which takes time"). After every edit to a place, run `bun tools/preflight.mjs NNN-slug` in `engine/` (about 10 to 35 s for a one-minute video, no browser) and fix every finding before any still. Run it, and `stills.mjs`, in the foreground with a 10-minute Bash timeout: one call that returns the result. `stills.mjs` and `render.mjs` run it themselves and stop on a finding; a clean result is remembered, so they skip the check while nothing it reads has changed (`--force` checks anyway); `--no-preflight` only to look at a broken frame on purpose. Stage by the "Staging rules" below so findings are rare. A still is for judging the look, not for finding people in the ground.
- **Edits keep a file's line endings.** Most source files here are CRLF and stored byte for byte (`.gitattributes`). Edit with the Edit tool; a script that rewrites a file opens it with `newline=''` (Python) and writes back what it read, or every line shows as changed.
- **Say what was checked.** End every video with what you looked at (still frames, frames from the final video) and what nobody has done (watched it in motion, listened to it), plus a plain list of weak spots.
- Use `bun` for packages (`bun install`, `bunx`) and `node` or `python` to run scripts. Never `npm` or `npx`.

## Storytelling: a toolkit, not a formula (what the research found)

Ricks Clips went from a 372K median to 9.6M when it switched to mechanism stories, on 2026-10-07 (`research/RicksClips3000/report.md`). Its top 5, taken apart on 2026-12-05 (`top5.md`), do **not** share one beat table: each picks the shape its story needs. So does every Factwist script (skill `writing-shorts-scripts`, which holds the craft).

**What every script has:**
- **A promise and a payoff.** The viewer stays to learn one thing; the answer is a retellable cause that most people would have guessed wrong. "How it works" with no person in trouble fails.
- **A hook at 0.0 s** that names the subject and a concrete odd act or a paradox that a camera can film, with the subject already in frame. Act and threat may share the first sentence.
- **Opposition**: someone or something against the hero. It can be committed doubters who mock harder each time (two is stronger than one), a rival who wins first, a false alarm, a ticking threat, or isolation. A doubter speaks a real line in the scene.
- **A beat every 1.5 to 4 s**, each joined to the next by *but*, *therefore* or *because*, with a re-hook around the middle.
- **A reveal shown in the world, never lectured**, in 8 to 13 s: an x-ray inside the hero object, a household analogy dissolved back to real scale, labelled joke props, in-world instruments (calendar, thermometer, scale). Name the effect only if a viewer would; the railroad Short never says "thermal expansion". The trick must fit in one picture.
- **A complete last line** (see the rules above).

**Tools to pick from per video** (use some, never all):
- "You see," to open the setup *or* to open the reveal. It is not required, and the same phrase must not open every script on the channel.
- Second person: "Imagine your boss...", "So, you win a bucket yourself...". It can end with "you" in the victim's pose.
- A planted detail early ("on the side the wind is coming from") that only the reveal explains, or the reveal object already in frame 1.
- A proof shot for a false alarm (the ball falls, the wine stays still).
- The reveal before the disaster (the crash plays as irony) or after it.
- Payoff as revenge: the same event saves the hero and sinks the doubter in one frame.

**Hook formulas** that opened the top 20: the baffling act ("He sawed gaps into a railroad every 39 feet", 11 of 20); if you, then this (5 of 20); the paradox ("Gambling is illegal in Japan. Yet...", 3 of 20). A question is the weakest opener.

**Formats that worked:** the mocked maker (old engineering, ships, railways, sieges); the hidden system (odd laws, loopholes, scams); your brain does this (reflexes, sleep, randomness). What-if dilemmas were weakest. Factwist's own data (2026-12-05): the stories that took off had a person risking something visible (a tunnel under a river, a forbidden country, a game show fortune) and a trick that fits one picture (a worm's shell, rosary beads, memorised lights). The flops needed physics, biology or arithmetic explained.

**Numbers to hit:** 45 to 65 seconds, about 160 to 240 words, about 200 to 230 words a minute overall (Fenrir cuts every pause to 0.06 s and is slowed to 222 wpm) (Ricks Clips: 201 to 229 overall, 237 to 265 between pauses). Vary the length with the story; use the shortest that pays off the promise.

**Title patterns** (under 50 characters): "The [Old Object] That [Beat A Powerful Group]", "Why [Perfect Thing] Doesn't Work", "The [Thing] That Breaks [Country]'s [Law]", "Why Humans Can't [Simple Task]".

## Making a video

Run commands from the workspace root unless a step says `engine/`.

### 1. Pick and check the story
- Take the first idea in `ideas.md` that is not yet made. If the backlog is empty, write five new ones with the storytelling toolkit above and continue with the best.
- Confirm every fact on the web. Record source, and what sources disagree on.

### 2. Write the script, then stop for approval
- `node engine/tools/new-video.mjs NNN-slug` (run in `engine/`; next free number).
- Write `videos/NNN-slug/script.md`: the story shape chosen and why, beat table (flight, line, what is on screen, which open loop it opens or closes), check against the numbers above, fact map with sources, "left out on purpose", "wording to watch".
- Write and score the script with the skill `writing-shorts-scripts` (promise and payoff, three hooks, but/therefore beats, opposition, a reveal shown in the world, a complete last line, swipe audit); the rules in this file win where they set something.
- Simple words, one idea per sentence, concrete numbers and names, and something filmable in every sentence. Group neighbouring sentences into flights: a flight lands on 1 to 4 nouns.
- Write `voiceover.txt`: the exact words only, one paragraph.
- **Ask the user to approve the script** (AskUserQuestion, script in the preview). Make edits if asked and ask again. This is the one stop.

### 3. Narration and timing
- `python engine/tools/narrate.py NNN-slug` makes one request in the locked voice (preset `fenrir`, the default in `engine/tools/voices.json` since 2026-12-09; Gemini keys rotate on 429, OpenRouter if all fail). An ElevenLabs preset (`--preset el_bright_breath`, only on request) needs `ELEVENLABS_API_KEY` set from the `.env` key, has no spoken direction and so cuts nothing from its start. A Gemini request (`fenrir`, `achird`) sends the preset's direction, a blank line and the script (saved as `audio/voiceover.request.txt`), saves `audio/voiceover.raw.wav` and the preset used (`audio/voiceover.preset.json`), and builds `audio/voiceover.wav`: cut where the script's first words begin (Gemini also speaks the direction), pitch raised (ffmpeg `rubberband`, formant kept), every pause cut to 0.06 s (`tools/tighten.py`), peak at -1 dBFS. **Check the opening of `voiceover.wav`**: none of the direction may be left. It also writes `sentence_times.json`, sets `fps` and `frames` in `timing.json` (narration + 0.5 s), and prints sentence times and suggested cuts. A take faster than the preset's `max_wpm` (222) is slowed to it, tempo only (`--max-wpm N` overrides; recorded in `voiceover.preset.json`). Run it again with the raw take present and it makes no request and rebuilds the same narration. `--version v2` works on `voiceover.v2.txt` and writes `.v2` files without touching `timing.json`.
- Check the take against the script before going on: transcribe `voiceover.wav` and compare word by word. Gemini sometimes changes a word, ad-libs or skips one; then make one new request (delete `voiceover.raw.wav` first), not more.
- The key client `.claude/skills/directing-stickman-videos/scripts/gemini-tts.mjs` rotates the keys it finds (`GEMINI_API_KEY`, `GEMINI_API_KEY_1..3`) on HTTP 429 (`node <it> --status` shows which are blocked). It refuses a `--direction` flag, so the direction travels inside the text; that is why the cut is needed.
- If the user supplies their own recording, save it as `audio/voiceover.raw.wav` first; the tool then makes no request.
- The transcriber sometimes joins two sentences; use the word times in `sentence_times.json` to split them.
- Video length = narration length + 0.3 s (the Ricks Clips Shorts end 0.1 to 0.4 s after the last word), or + 0.1 s for a looping video (`narrate.py` reads `"loop"` from `timing.json`). Joins fall in the breath gaps between sentences.

### 4. Timing and the plan of places
- Fill `timing.json`: `W` (the word times that on-screen events must hit) and `CUT` (the times the place changes). `frames` is already set by `narrate.py`. Places read it with `import timing from '../timing.json'; const { W, CUT } = timing;` and the cue sheet gets `W`, `CUT` and `LENGTH` from it.
- In `script.md`, write one card per place: its purpose, hero prop, its colour world and light (warm or cold, which practical lamps), what each stickman does on which word, the flights (what each push lands on, on which word, and the join into it), foreground / midground / background dressing, the props that carry the facts as words in the world.

### 5. Build each place
- One file per place in `places/`. `buildX()` returns `{ g, update(t), shots, labels? }` in the place's own coordinates: the set, the acting, its flights and any labels. `scene.js` is only `makeWorld({ look: 'toy', places: [buildA(), buildB(), { ...buildSky(), origin: [0, 900, 3000] }] })`: it spaces the places 1500 m apart (unless one gives an `origin`), shows and updates only the one whose shot is on screen, joins the flights into one camera and places the labels.
- **Start from the Glossy Toy starter** (`engine/template/places/main.js`, copied by `new-video.mjs`) and the places of `videos/005-missing-bullet-holes` and `videos/045-tunnel-copied-from-worm`. Use the skill `ricks-stickman` for the cast, acting and staging (not its Ricks look).
- **Set:** build with `engine/src/kit/toy/` (`mat.js`, `parts.js`, `fx.js`, `furniture.js`, `env.js`, `town.js`, `car.js`). The detail minimum is in `docs/house-style.md` (hero prop with 8+ kinds of small part, three depth layers, 12+ dressing props, ground scatter). If a prop or effect would serve a second video, add it to the kit, not to the video.
- **Physics and space:** follow "Physics and space" in `docs/house-style.md`: props placed with `placeOn`/`stackOn` (`@kit/toy/anchors.js`), the cast given its `ground` (`@kit/actor/ground.js`), anything that falls or collides baked with `@kit/physics` (`bakePhysics`, `prepare: initPhysics`; example `engine/src/gym/physics-demo.video.js`), lag and bounce (a car's springs, a driver's lean, swinging dice) from `spring()` in `@kit/toy/car.js`. Run `bun tools/preflight.mjs NNN-slug` (in `engine/`) until it is clean; its `spatialcheck.mjs` part also finds people inside each other (ACTOR), a foot on a head in the picture (TANGENT), a head filling the frame (TIGHT) and a person hidden behind the set (HIDDEN); it also reports ZFIGHT (flat surfaces an animation brings into one plane, which flicker; `makeWorld` already separates those built that way). Hands and legs meet the set by themselves (the contact solver, `@kit/actor/contact.js`, 2026-11-29); what it cannot fix it reports as REACH (a prop out of the hand's reach), LIMB and INSIDE (a walk through a truck): fix those by staging.
- **Acting:** `import { makeCast, makeStickman } from '@kit/actor'`, `makeCast(g)` (actors are put on the place's group), `cast.add(name, makeStickman({...}), { at, yaw })`, then one line per action timed to a word: `r.at(W.x).walkTo(...).then.pickUp(prop)`, `.point()`, `.tap(target, [times])`, `.face('smug')`, `.says(dur)`, `.gag('hatPop')`. Positions are in the place's own space. A missing action is added once to `kit/actor/actions.js`. `cast.events()` gives footfalls and strikes for dust, sparks and sound. People in a car: `makeDriveCar`, the driver's cast on `rig.cabin`, `getIn` / `drive` / `honk` / `getOut` (example `engine/src/gym/proto/street.js`). A place with more than one cast returns them all (`casts: [...]`) so the checks see everyone.
- **Preflight after every edit:** `bun tools/preflight.mjs NNN-slug` (in `engine/`) until it says clean. Read every finding as a staging fix (the table is in the skill `ricks-stickman`).
- **Flights:** one long flight per place (see the camera rule above), one entry in the place's `shots`: `pos` and `look` points (`orbit()` and `crane()` in `@kit/stage/flight.js` help), `T` (the time each beat is reached, on its word), `fov`, `focus` (or `focusOn`), `K`, `band`, `mood`, `pace: 'push'`, `drift` (0.04 for crisp landings), and `in`. `in` says how the picture arrives in a new place or time: `'cut'` (the usual join, landing on a moving camera), `'whip'` for a real jump in space, `'push'` into a matching thing for the reveal, `'dissolve'` for a jump in time or an analogy, at most one `'flash'`. A place may split into a second flight only where the time changes. The reveal is the longest flight. A looping video's opening place also gets the closing shot: `shots: [open, loopBack(open, CUT.back, LENGTH)]` (`import { loopBack } from '@kit/stage/flight.js'`), and its `update(t)` must have every actor and prop back in its t = 0 pose by then. Stage and fly it with the skill `ricks-camera`, and run `bun tools/flightcheck.mjs NNN-slug` (in `engine/`) until no shot is flagged. Keep the caption zone (69% down, centre) clear of faces and key detail.
- **Words in the world first:** put each fact on a prop (a labelled can, a sign, a padlock, a calendar, a chalk mark, a clipboard) with `signTex`. Pill labels (`labels: [[text, { at, from, to, icon, size }], ...]`) only for a number no prop can carry.
- Tie events to words: the world changes on its word (a lamp turns on, a prop lifts, a head turns to the lens), a hammer lands on its sound.

### Staging rules (stage it right, so preflight is clean the first time)
Every one of these cost a render on 2026-12-05 before the checks could see it; the checks now see all of them.
- **Measure before you place.** The stickman is 1.64 m tall; legs and arms 0.6 m; head 0.58 m across; body 0.47 m wide. A seat they reach the floor from: 0.43 to 0.46 m. Anything a hand takes: within 0.5 m of the shoulder, on that hand's side. A door sweeps a circle of its length round its hinge.
- **People are solid to each other** (ACTOR). 0.7 m between standing people unless they touch on purpose (`touch: ['name']`). A fall needs 1.7 m clear where it goes: `fall()` lays the head and body on the floor, so leave room for the whole length.
- **Watch the picture, not only the plan** (TANGENT). A man lying in front of another must not have the other's feet on his head in the frame: shift one sideways or move the camera.
- **Know what is under every foot** (FEET). Kerbs, steps, sills and rugs are surfaces: give the cast its `ground` or keep people off them. Leave 0.4 m between a person and a vehicle's body, outside the door's swing.
- **Hands meet moving things only while they can** (REACH). Let go of a handle before the door is flung; pull a door shut only once it is within reach (about 40 degrees for a car door).
- **Frame for 9:16** (TIGHT, HIDDEN). A head at 25 to 40% of the frame's width (about 4.5 m away at fov 30). The person the shot is about stays in the middle 60%, with nothing solid in front.
- **Push on a fixed aim** (TURN, SLIDE, PAN). Let people and cars cross the frame or come to the lens; a camera riding in a car is `ride: true` with an `adjust` that carries it with the car.
- **Build past the last frame.** Check what lies behind each shot's end: a street that runs out shows bare sky.

### 6. Check still frames before any render
- First `bun tools/preflight.mjs NNN-slug` must be clean (`stills.mjs` runs it and stops otherwise). Stills judge the look: colour, light, framing, expressions, the read of each gag. They are not where a staging bug should be found.
- In `engine/`: `node tools/stills.mjs NNN-slug <frames>` (add `--scale 0.5` for quick sheets, `--every 30` for a frame a second). It bundles only that video, once, and reuses one browser. For every flight, check stills at each beat and also between beats (the camera passes things on the way). Open `out/sheet.jpg`, and open single stills from `out/stills/` at full size where something looks off.
- Fix what `docs/house-style.md` lists under "What goes wrong", then render the stills again. Repeat until clean.
- `preflight.mjs` is `flightcheck.mjs` (camera) and `spatialcheck.mjs` (physics and space, every 0.1 s) together; each also runs alone, and both take a gym id (`gym-...`).
- A looping video: `node tools/loopcheck.mjs NNN-slug` (in `engine/`) renders frame 0 and the last frame and compares them, and checks the voice runs from the first instant to the end. Repeat until both PASS.
- After a change to the animation framework or the kit: `bun test` and `node tools/gym.mjs` in `engine/`.
- Flicker: `python tools/flicker.py ../videos/NNN-slug/out/stills` on consecutive stills (lossless), or on `final.mp4`, finds one-frame pops (z-fighting surfaces, jerking actions).
- After a change to the engine (kit, stage, tools): `node tools/regress.mjs check` in `engine/` renders fixed frames of every video and gym scene (plus the frames round every cut) and compares them with `out-regress/ref/`. Any change it reports must be one you meant; then `node tools/regress.mjs save <id>` takes the new picture as the reference. `python -m unittest discover -s test` covers the Python tools.
- Render a 3-second test of any flight where a stickman acts, and check six frames from it: `bunx remotion render src/index.jsx <id> ../videos/NNN-slug/out/test.mp4 --frames=A-B --gl=angle --scale=0.5` (in `engine/`).

### 7. Sound
- Write `sounds.py` from the template: a cue sheet, one line per sound with its time and level. `python engine/tools/mix.py NNN-slug` runs it with `m`, `LENGTH`, `W`, `CUT`, `LIB` and the library short names (`IMPACT`, `SWISH`, `UI`, `GEN`, `RPG`, `BIRDS`, ...) already in scope; it needs no imports. `engine/tools/mixlib.py` does the mixing.
- **Library first.** The stickman skill bundles 887 licensed sounds (`.claude/skills/directing-stickman-videos/assets/b-audio-library/`, searchable `catalog.json`): footsteps, water, impacts, ambience, music. Check each pick's licence there.
- **Generate with ElevenLabs when the library has no good fit** (the user, 2026-12-05: no library-only rule; ElevenLabs may make any effect or music, but the library comes first). Effects: `elevenlabs text-to-sound-effects convert --text "..." --model-id eleven_text_to_sound_v3 --duration-seconds N --prompt-influence 0.6 --output videos/NNN-slug/audio/sfx/name.mp3`. Music: `elevenlabs music compose --prompt "..." --force-instrumental true --music-length-ms N --output videos/NNN-slug/audio/sfx/music.mp3` (length = the video's length plus a second). Run both with the workspace `.env`'s `ELEVENLABS_KEY` exported as `ELEVENLABS_API_KEY` (the paid account; the keyring login is a free account). One request per sound, never retry one that succeeded, and check each result's loudness shape before placing it. Note every generated file in `audio/CREDITS.md`.
- **Joins:** dissolves and cuts are silent; a library swish (`artisticdude-swishes`, CC0) on each whip pan; flashes are silent.
- **Sound effects:** about 3 to 4 every 10 s, on in-world events and key nouns (a clink, a clang, a switch, a page flip, groaning metal, the crash), plus a continuous ambience bed where the place has one (sea, storm, crowd).
- **Music (Ricks Clips, measured 2026-12-05):** a light whimsical-suspense bed of plucked or mallet arpeggios (pizzicato strings, marimba, celesta) over low pulses, **always there from the first second to the last, about 17 dB under the voice**, rising about 4 dB at the escalation or disaster, often dipping under the reveal, and stopping at the end without a long fade. Pick from the library by that sound first; if nothing there fits the story, generate it with `elevenlabs music compose` (above). Heavy drums, epic trailers and light comedy tunes are the wrong mood. A looping video (`LOOP` in the cue sheet) holds one level at both ends and `mixlib` smooths the join (see `engine/template/sounds.py`).
- Narration is 0 dB; music about -17, up to -13 at the disaster, never silent; one-shot hits -2 to -9; footsteps and wading -13 to -22; beds -22 to -27. The mix is normalised to -14 LUFS.
- Write `audio/CREDITS.md`. Library music by Kevin MacLeod is CC BY 4.0: its credit line must go in the video description.

### 8. Render and finish
- In `engine/`: `node tools/render-queue.mjs NNN-slug [more...]` renders one video after another (the graphics card is shared), then checks each `final.mp4` (size, length, audio, blank frames) and writes `out/final-sheet.jpg`, twelve frames to look at. Underneath, `node tools/render.mjs NNN-slug` writes the caption plan (`tools/captions.py`), renders `out/.build/captioned.mp4` with the captions drawn in on the graphics card (about 2 minutes for a 1-minute video), then runs `tools/mix.py`, which writes `out/final.mp4` (the picture copied, not re-encoded). 027 took 134.5 s in all on 2026-11-28.
- **Motion blur** is on in every render (up to 8 moments a frame, chosen by how fast the camera moves; `FACTWIST_MB=N` sets the most, 1 turns it off). It stops thin lines and text strobing as flicker on moves, and costs time: 027's picture (1,783 frames) takes about 2 minutes with it on WebGPU (123 s on 2026-11-28). Stills are sharp unless `FACTWIST_MB` is set.
- **How renders run (WebGPU, 2026-11-28):** the engine draws with three.js `WebGPURenderer` (three 0.186.1) only: there is no WebGL path and no fallback, and every custom material is a TSL node material (`three/tsl`, node materials from `three/webgpu`) that keeps a `mat.uniforms.uX.value` handle for video code. Never add `ShaderMaterial`, `onBeforeCompile` or a WebGL renderer. `render.mjs` runs `tools/gpurender.mjs`: each page (headless Chrome with WebGPU) compiles the pipelines of the places its frames show (`frame.js` `precompile`), draws its frames in order and encodes them on the graphics card (WebCodecs H.264; each frame is copied to a 2D canvas first because the encoder reads a WebGPU canvas as all zeros), then the parts are joined without re-encoding. The word captions are drawn into each frame there too, just before it is encoded, so the video is encoded once, on the card (20 Mbit/s asked; 027 averaged 7.3), and the processor encodes no video at all. 027 (1,783 frames, motion blur 8): 117 s with 2 pages. Settings: `FACTWIST_PAGES` (2; 3 filled the card's 6 GB), `FACTWIST_MB` (8). Remotion is still used for stills, thumbnails, regress and the gym, on the same WebGPU stage (`stage.jsx`).
- To change only the sound later: `python engine/tools/mix.py NNN-slug`. The picture is not rendered again (it uses `out/.build/captioned.mp4`, or the picture of an existing `final.mp4`).
- `render.mjs` renders at 1080x1920 (about 2 minutes 15 s in all for a minute of video on this PC), with word captions drawn into the picture on the card (`tools/captions.py` writes `out/.build/captions.json`: Poppins ExtraBold, sentence case, 1 to 2 words, white with a black outline and a drop shadow, 69% down, the size and place the earlier libass burn had) and `out/captions.en.srt` for upload.
- Check `final.mp4` with `ffprobe` (1080x1920, 30 fps, expected length, an audio stream) and a contact sheet taken from it with several frames along every flight. Look at the sheet.
- **Thumbnail:** `node tools/thumbnail.mjs NNN-slug --frame N --text "LINE ONE|LINE *TWO*"` (in `engine/`) writes `out/thumbnail.jpg` (1080x1920) from the one channel template (Poppins ExtraBold for a `look: 'toy'` video). Pick the frame like Ricks Clips: a character in trouble, mid-action, centre, beside the story's strange object; a hook of 2 to 4 words that raises the question the title answers, one key word in gold. Try two or three frames and keep the strongest.
- **Publish file:** write `youtube.md` (title, description with the Kevin MacLeod credit, tags, thumbnail, settings, pinned source) like `videos/005-missing-bullet-holes/youtube.md`.
- Delete `out/.build/`, test renders and still frames once `final.mp4` is checked; the user wants only the final video kept.
- Mark the idea as made in `ideas.md`, then run step 9.

### 9. QA loop
- Run the skill `factwist-qa` on the finished video: agy (Gemini Hydrogen) watches and hears `final.mp4` with frame sheets and returns every problem and an enhanced scene prompt per flight; you fix all of it at once, render, and repeat, at most 3 reviews (`engine/tools/qa.mjs`). It keeps `qa/report.md`. Report as the rules above require.

## Studying a competitor (how the formula was learned)

Repeat this for any channel worth learning from. It costs nothing but `agy` usage.

1. `/reverse-engineer-channel @handle` and follow its workflow with `scripts/yt.py` (lists with outlier flags, exact dates, transcripts, thumbnail contact sheets, title search). Work in `research/<handle>/`. If the channel has no long videos, run everything on the Shorts.
2. Find the turning point: compare the median views of each block of 12 videos, and see what changed in titles and thumbnails when the median jumped.
3. Download the 20 most-viewed videos at 480p into `research/<handle>/videos/` (ignored by git) and have the `agy` CLI watch each one, frames and audio: `sh agy/run.sh <video id>` with the prompt in `agy/prompt.txt` (model `gemini-3.8-flash-high`, about 5 minutes each, five at a time). Rerun any that time out.
4. Read the first 9 seconds of captions of the top 20 and of five weak videos. Name each opening's beats; a hook formula is a beat order that strong openings share and weak ones lack.
5. Group the videos into formats, score each by how many beat their neighbours, and find what the weakest share.
6. Write `report.md` in the skill's format and `video-review.md` (what the 20 share: look, camera, pace, captions, voice, sound, length, ending).
7. Turn the findings into ideas: each one names its format, hook formula, reveal and the facts to check.

Limits to state every time: audience and revenue figures are not public; a before-and-after on one channel cannot separate the look from the stories; title search is a spot check.

## Tools and accounts on this PC

- **agy CLI** (`agy -p "..." --model gemini-3.8-flash-high --dangerously-skip-permissions --print-timeout 560s`): watches local video files. It leaves scratch files (frames, audio, scripts) in the folder it runs in; `.gitignore` keeps them out of git.
- **Gemini narration (the channel voice 2026-11-26 to 12-03 and again since 2026-12-09, preset `fenrir`):** `engine/tools/narrate.py` with the presets in `engine/tools/voices.json`, through `.claude/skills/directing-stickman-videos/scripts/gemini-tts.mjs`. Keys are Windows user environment variables (`GEMINI_API_KEY`, optionally `GEMINI_API_KEY_1..3`); never print them. On 2026-11-26 only `GEMINI_API_KEY` was set, and the free tier allows **10 TTS requests a day** per key for `gemini-3.8-flash-tts` (it resets at 08:00 UTC, 14:00 here). Plan narration in batches of 10.
- **OpenRouter narration fallback (2026-11-28, the user's choice):** when the Gemini client fails (all keys rate-limited, key 2's 401, quota), `narrate.py` sends the same request through OpenRouter (`engine/tools/openrouter-tts.mjs`, model `google/gemini-3.8-flash-tts`, provider google-ai-studio, paid per request). The key is `OPENROUTER_KEY` in the workspace `.env`; never print it. On 2026-11-28 Gemini key 1 failed after one request and 15 takes came through OpenRouter.
- **Shared graphics card:** `stills.mjs`, `render.mjs` and `thumbnail.mjs` take a lock (`gpuLock` in `tools/common.mjs`, a folder in Temp) and wait for it; wrap anything else that draws in `node tools/gpu-run.mjs <command>`. Several builders can then work at once.
- **Retiming and word checks:** `python engine/tools/retime.py NNN-slug --old <earlier sentence_times>` moves `W` and `CUT` onto a rebuilt narration (`--map t...` for literals); `python engine/tools/wordcheck.py NNN-slug` compares the take with the script. `docs/finish-brief.md` is the brief for bringing an older video up to the current pipeline.
- **ElevenLabs CLI (`elevenlabs`) — sound effects:** signed in through the Windows credential store. `eleven_text_to_sound_v3` for custom sound effects. It made the narration from 2026-12-03 to 12-08 (presets `el_bright`, `el_bright_breath`; only on request since the channel went back to Fenrir on 2026-12-09): the designed voice is only in the paid account, which the `.env` key `ELEVENLABS_KEY` reaches when exported as `ELEVENLABS_API_KEY`; the keyring login was a free account that is out of characters until 2026-12-30. Narration with Alex (`yl2ZDV1MzN4HbQJbMihG`) only on request, as `--preset alex`.
- **Transcription:** Python `faster_whisper` (model `base.en`, on the CPU), used by `narrate.py`.
- **Remotion** (stills, thumbnails, regress, gym) and `gpurender.mjs` draw with WebGPU on the GTX 1660 (D3D12); Chrome is started with `--enable-unsafe-webgpu`. Node 24, bun, ffmpeg and yt-dlp are installed. On this PC `ffprobe -of csv` ends lines with a trailing comma and CR.
- **Brand assets:** `python brand/build.py` (from the workspace root) renders Twist from `engine/src/gym/brand.video.js` and writes the avatar, watermark, mascot, banner, palette and tokens in the Glossy Toy look. Redrawn on 2026-11-26; the earlier art is in git history. Rendered again and uploaded to the channel on 2026-11-29 (`brand/CHANNEL.md` has the live text, keywords and upload defaults).

## Installed skills

- `reverse-engineer-channel`: the competitor study above. Rewritten on 2026-11-23 to run on free public reads (`yt-dlp`); do not add the paid TubeLab service or `.mcp.json` back.
- `animated-3d-story-video`: a pointer to this file and `docs/house-style.md`.
- `factwist-qa`: the QA loop of step 9 (agy reviews, Claude fixes, at most 3 reviews); the reviewer's prompt and answer shape are in `engine/tools/qa/`.
- `ricks-camera`: how to stage and fly the camera like Ricks Clips (measured 2026-11-27; its travelling camera is for Ricks-style videos only since 2026-12-09, its push-and-land craft and checks still apply), with the checks (`flightcheck.mjs`, `measure_pace.py`, `camera_study.py`, `flicker.py`).
- `ricks-stickman`: the Ricks cast, acting, gags and people in vehicles, the staging rules, and the preflight loop with what each finding means and how to fix it (2026-12-05).
- `directing-stickman-videos` (upstream https://github.com/kaomei/stickman-video-director, MIT, commit in `UPSTREAM_COMMIT`): no longer how videos are made. It stays installed because the pipeline uses its fonts, its licensed sound library and the local narration script. Its local additions, the safe way to update it from upstream, its commands and its known test failures are in `docs/stickman-skill.md`.
- `.gitattributes` sets `* -text` and the repo has `core.autocrlf=false`, so files are stored byte for byte and the skill's hash checks survive a checkout.

## Known weak spots to improve

- Nobody has confirmed sound sync by ear; placement is by word times and loudness measurements.
- Generated sounds do not always match the request (the "four creaks" swing came out as one swell). Check each one's loudness shape before placing it.
- None of 001 to 030 has been watched in motion at full length or listened to; each was checked on stills, one 3 s motion test and a contact sheet of the final file.
- The Glossy Toy look is less saturated than its target on wide exteriors, its forest is chunkier, and it has no bounce light.
- Crowds (`makeCrowd`), baked physics (`@kit/physics`), ground contact and flush placement arrived on 2026-11-27 from another session; only 027 has been checked with `spatialcheck.mjs`. 001 to 026 and 028 to 045 have not been checked for floating props or feet.
- Preflight (2026-12-05) has been run clean only on `gym-stickman-proto` and the template. On 101 it found 26 problems (floating props, a waiter sunk 20 cm into his seat, a short reach, a tight shot, tourists' hats inside each other's heads), not fixed. Older videos have never been preflighted; run it before re-rendering any of them. It tests people as simple shapes (head ball, body capsule, hat box, limb lines) at sample times, the actors' own hands are not tested against each other, and it cannot judge the look (colour, a gag's read, a face): stills still do that.
- `ride: true` shots (a camera fixed to a moving vehicle) are skipped by `flightcheck.mjs`; their motion is judged on stills only.
- Subagents hit the account's weekly usage limit on 2026-11-26 while building sets; large builds may have to be done in the main session.
- ElevenLabs credits: on 2026-11-25 the account was on the free tier and ran out while narrating 010 (006 to 010 use library sounds only for this reason). On 2026-11-29 `elevenlabs user subscription get` showed an annual plan with a 33,010,000-character limit (187,689 used). Check it before a big batch.
- The contact solver (2026-11-29) changed every seated and touching pose in every video (hands in laps, feet forward, hands on surfaces), but only 017 and 023 were checked and re-rendered with it. The other videos' `final.mp4` files are from before it; re-render one and run `spatialcheck.mjs` on it before uploading.
- The Fenrir style has been checked by measurement and transcript only, on one script (008 v2). Nobody has listened to it in a finished video, and the pitch shift could add an edge on some takes. The direction is spoken by the model and cut off by finding the script's first words; a script whose opening words the transcriber mishears will stop with an error.
- 001 to 030 were built on 2026-11-26/27 by parallel builders following `docs/builder-brief.md`, each with one or more rounds of still checks. Watch each before uploading.
- Fenrir takes came back at 212 to 254 wpm (most about 230), faster than Ricks Clips (median 222), so several videos run 51 to 55 s. Since 2026-11-27 `narrate.py` slows a take to `max_wpm`; only 027 has been rebuilt that way. 001 to 026 and 028 to 045 still have the old pace and the gliding camera.
- The transcriber dates a take's first word late; cutting there clipped the first syllable (007's "Japanese"). `narrate.py` now snaps the cut back to the end of the silence before the speech (`speech_onset`); `--start S` overrides it.
- Transcripts write "85%" as a sign: a word-by-word check must map "%" to "percent" before calling a word missing (007's first take was wrongly rejected for this).
- Every video folder is bundled into every Remotion run unless `FACTWIST_ONLY` names one; the tools set it per video.
- Remotion leaves a ~50 MB bundle in Temp per CLI run; with many builders the C: drive filled up twice. `stills.mjs` keeps one per video in `Temp/factwist-bundle` (reused while nothing changes) and deletes older ones; delete old `remotion-webpack-bundle-*` folders in Temp now and then.
- Gemini sometimes speaks all of the direction, only its tail ("only the story"), none of it, or the first sentence, then the direction, then the whole script (002's take). `narrate.py` picks the start whose following words best match the whole script; still check the opening of every `voiceover.wav`.

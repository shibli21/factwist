# Builder brief: one Factwist video in the house style

The brief given to each builder (an agent or a person) that builds one video's picture and cue sheet. The
pipeline itself is `CLAUDE.md`; this file only says what a builder does, in what order, and what it must not touch.

## Briefing a builder (for the session that starts one)

- **Two builders per video, one after the other.** A *picture builder* does steps 1 to 7 and ends by writing a
  `## Handover` section at the end of `script.md`: the places and their shots, kit additions, the frames checked, open
  problems. Then a fresh *sound builder* does steps 8 to 10 from `script.md` (cards and handover). Each starts with a
  small context instead of one builder carrying 700,000 tokens by the end.
- **A short prompt** (about 4,000 characters at most): the video folder, what is done and locked, the story's intent and
  anything this video needs that its files do not say (a transcriber's misheard name, a reused model). Point to this
  brief for the rest.
- Give facts, not reading lists: never a session transcript or log, never "read all of" another video's folder.

## The rule this brief exists for

Every new video follows the **Ricks Clips study** (user's decision, 2026-12-05; `research/RicksClips3000/top5.md`),
using only the stickman entries in the saved top 20. Follow `docs/ricks-pipeline.md` and `ricks-camera`. The pipeline is generic: there is no template video to
copy. Each video chooses, from its own story:

- its **colour worlds** (a palette and light per place, saturated, with coloured practical lamps) and whether the world
  carries a thin ink line;
- its **takes** with connected movement across beats. Mix brief reactions with longer journeys that hold for the proof. Use short moving dissolves for real edits and reserve a hard cut for emphasis.
- its **words in the world**: facts on labelled props and signs, pill labels only for a number no prop can carry;
- the **Ricks style** of every new video: a Ricks mood (`MOOD.R_*`, which makes the people glossy), a saturated colour world (`kit/toy/town.js` and the kit), Ricks-built characters with a modelled hat, at most one gag beat on its word (`kit/actor/gags.js`), worked example `engine/src/gym/proto/`, skill `ricks-stickman`;
- **no render to find a staging bug**: `bun tools/preflight.mjs NNN-slug` after every edit to a place, clean before any still (`stills.mjs` and `render.mjs` refuse otherwise);
- the **3D stickman actor framework** (`import { makeCast, makeRicksActor } from '@kit/actor'`), directed one line per
  action on narration words, with emotion gags (steam, sweat, a hat popping off) on the shocks.

`videos/005-missing-bullet-holes` shows how the kit is written (a place, a cast, a flight, a cue sheet), not how a video
should look. Never copy another video's content, beat table, place count or palette.

**No legacy.** The earlier Painted Cel look and its kit were deleted on 2026-11-26. Never recreate them, never read or
copy the Painted Cel place files of 001 to 015 from git history, never set `look: 'painted'`.

## Already done before you start

- The script is locked: `voiceover.txt`. Never change a word.
- The narration is made in the locked channel voice (ElevenLabs Alex via `alex_story` since 2026-12-14): `audio/voiceover.raw.wav` (never delete it), `audio/voiceover.wav`,
  `sentence_times.json` (every word's time), and `fps` and `frames` in `timing.json`.
- **Never run anything that makes a narration request.** `narrate.py` makes none while the raw take exists, but there
  is no reason to run it at all.

## Two-phase build (when the narration is not made yet)

The narration is limited to 10 Gemini requests a day, so a builder may start before its take exists.

- **Phase 1, before narration.** Estimate word times at 222 words a minute from `voiceover.txt` (count words with a
  script, first word at 0.0 s), and set `frames` to round((words / 222 * 60 + 0.5) * 30). Fill `W` and `CUT` from these
  estimates, and keep the names of the `W` keys tied to words, so they can be retimed later. Do everything except the
  sound: facts, `script.md`, the places, the acting, the flights, stills against the quality bar, a motion test,
  `youtube.md`. Write in `script.md` that the times are estimates. Report, and say "phase 1 done".
- **Phase 2, once `audio/voiceover.wav` and `sentence_times.json` exist** (the orchestrator tells you): put the real
  word times into `W` and `CUT` (`narrate.py` has already set `frames`; keep it), adjust any hard-coded time literals,
  re-check stills at every beat, write `sounds.py` and check it, make the thumbnail, clean up, report.

## Read first (small: every step you take re-reads all of your context)

1. `CLAUDE.md` is already in your context. Load the skills `ricks-stickman` and `ricks-camera` with the Skill tool.
2. `docs/kit-reference.md`: every kit export, actor action, gag, mood and `makeStickman` option, with its arguments and
   comment. Search it (`grep -n "lamp\|door" docs/kit-reference.md`); open a kit file only where a line there is not enough.
3. One worked Ricks place: `engine/src/gym/proto/plaza.js` (cast, gags, flights), plus `proto/street.js` if your video has
   a vehicle. `engine/template-ricks/` overlays the base starter. From any other video, read only the lines you need (`sed -n`).
4. `GLOSSARY.md`; `docs/ricks-pipeline.md` “Reviewing a travelling take” before judging motion (the rest when a question comes up).
5. Your video: `script.md`, `breakdown.md` if it has one, `voiceover.txt`, `sentence_times.json`.

## Work in few steps

A build took 430 to 560 steps on 2026-12-05; most were lookups and one-fix-at-a-time rounds.
- One preflight round, one pass: fix every finding it lists (one `Edit` per file, all of that file's fixes), then run
  preflight once. The `Edit` tool keeps a file's CRLF line endings; a script only for a change across many files.
- Look up in `docs/kit-reference.md`, several names in one `grep`, before opening source files.
- Stills: every frame of a round in one `stills.mjs` call; read `out/sheet.jpg` first, open single stills only where
  the sheet shows a problem.
- Long commands (preflight, stills, the motion test) in the foreground with `timeout: 600000`: one call, one result.

## Steps

1. **Facts.** If `breakdown.md` has no fact map, check every date, name and number in the words on the web
   (WebSearch, then WebFetch the pages; never trust a snippet for a number). If a locked word is wrong, do not change
   it: write it under "Wording to watch" in `script.md` and say so in your report.
2. **`script.md`**: title, format, hook formula, words, narration (voice, length), status; the beat table with the real
   times from `sentence_times.json`; the rulebook check; the fact map (claim | status | sources with URLs); left out on
   purpose; wording to watch; then one **card per place**: purpose, hero prop, what each person does on which word,
   the flight, foreground / midground / background dressing, light, labels.
3. **Timing.** In `timing.json` fill `W` with named word times from `sentence_times.json` and `CUT` with engine shot starts. Keep `fps`, `frames` and `end = frames / fps`. In the card, group shots into takes. Write the physical route, landing words, action during each hold and reason for each edit. A place may hold multiple shots. Use `T` for internal arrivals and `in: 'fly'` for a continuous crossing. Give a dissolve space in a breath gap.
4. **Build**: rename `video.pending.js` to `video.js` (or copy `engine/template-ricks/video.js`); it must be
   `{ look: 'toy', camera: 'travel', fps, frames, buildWorld }`. `scene.js` = `makeWorld({ look: 'toy', places: [...] })`. One file per place
   in `places/`; video-local props in their own module beside them (like 005's `bomber.js`).
   - World: hero prop with 8+ kinds of small part and trim, the glossiest and most saturated thing in frame; three
     depth layers; 15+ dressing props, some of them jokes; textured ground with scatter; a colour world per place (a
     `MOOD` from `env.js` with `sunAt`, coloured practical lamps, mean saturation 0.45 to 0.65); depth of field in
     close-ups only (`focus`/`focusOn`, `K`, `band`); effects from `fx.js`; facts written on props and `signTex` signs.
   - People: use `makeRicksActor({ role: 'blue' })` and the roles in `docs/ricks-pipeline.md`. Legacy scenes use `makeStickman` with `costume` (plain, suit, uniform, overalls, worker, waistcoat, flight, labcoat, robe,
     dress, with colours), `hat` (cap, flat, peaked, fedora, topper, bowler, turban, helmet, flight, shako, welder,
     fireman, straw), `hair` (side, short, bun, tuft, curly, long, balding, bald), `hairColor`, `sideburns`, `glasses`,
     `moustache` (true, a colour, or `{ style: handlebar | walrus | chevron | pencil, color }`), `beard` (full, long,
     goatee), `wrinkles`, `scarf`. Sleeves and shoes come with every figure (`boots: colour`, `shoes: colour`, or
     `sleeves: false` / `shoes: false` to leave them off). The options are listed at the top of `skins/stick.js`. One line per
     action, timed to `W`. 35 to 50% of frame height when they act. The face visible at its line, `.says(dur)` on a
     spoken line. Walk people in and out; nothing pops inside a flight.
   - Everything is a pure function of `t`: no `Math.random`, clocks or per-frame accumulation.
5. **Shared kit.** You may add a reusable prop, effect or action. Other builders work at the same time, so: never change
   the behaviour or signature of anything that exists (005 and the other videos depend on it); only add new exports;
   edit shared kit files with small `Edit` calls, never by rewriting the whole file; run `bun test` in `engine/` after an
   actor change. When unsure, keep it in your own video folder.
6. **Preflight, then stills** (in `engine/`): `bun tools/preflight.mjs NNN-slug` after every edit, until clean (10 to 35 s;
   what each finding means and its fix: skill `ricks-stickman`). Run preflight and stills in the foreground with a
   10-minute Bash timeout (`timeout: 600000`): one call each, which returns the result. `stills.mjs` reuses a clean
   preflight while nothing has changed, so preflight-then-stills checks only once. Then `node tools/stills.mjs NNN-slug --scale 0.5 <frame> <frame> ...` bundles only your
   video and writes `out/stills/` and `out/sheet.jpg`. Put many frames in one call (the graphics card is shared).
   Check every flight at each beat and between beats; open the sheet and single stills (the Read tool shows
   images). Fix everything in the "What goes wrong" table of `docs/house-style.md`, and re-check, until it is clean.
7. **Motion test.** Check a connected take from its entry through the reaction, including any fly. For a shorter acting test, render 3 s as in this example.
   `FACTWIST_ONLY=NNN-slug bunx remotion render src/index.jsx <id> ../videos/NNN-slug/out/test.mp4 --frames=A-B --gl=angle --scale=0.5`
   then pull six frames out with ffmpeg and look at them.
8. **Sound**: `sounds.py` in the pattern of 005's. Library sounds first (`.claude/skills/directing-stickman-videos/assets/b-audio-library/`,
   `catalog.json`); generate an effect or the music with ElevenLabs only where the library has no good fit
   (`CLAUDE.md` step 7 has the commands and the key; one request per sound, no retries of a success). A video restyled from an older version may reuse what is already in its
   `audio/sfx/` (`m.sfx / "name.mp3"`). A plucked or mallet suspense bed from the first second to the
   last, about -17 dB, up to about -13 at the disaster, often dipping under the reveal (`CLAUDE.md` step 7). 3 to 4
   effects every 10 s on in-world events and key nouns. Dissolves are silent; a swish on every whip. Check it with
   `python engine/tools/mix.py NNN-slug --wav-only` (from the root). **Never run `mix.py` without `--wav-only`** and never
   run `render.mjs`: the full render is queued centrally.
9. **Publish files**: `audio/CREDITS.md`; `youtube.md` like 005's (title under 50 characters, description with the
   Kevin MacLeod credit line, tags, settings, pinned source). Make the thumbnail:
   `node tools/thumbnail.mjs NNN-slug --frame N --text "LINE ONE|LINE *TWO*"` (in `engine/`), and put the exact
   command you used in `youtube.md`.
10. **Clean up**: delete `out/stills/`, `out/sheet.jpg`, `out/test.mp4` and `out/.build/` leftovers. Keep `out/thumbnail.jpg`.

## The quality bar (faults found in the first finished renders)

Before reporting, look at a sheet of one frame per second over the whole video and hold every frame to the house style:
- **Faces, not backs of heads.** Anyone on screen shows the face (front or three-quarter), above all while they act or
  speak. A back of a head reads as a black blob. Turn the actor or put the camera on the face side.
- **Physics and space.** Props placed with `placeOn`/`stackOn`, the cast given its `ground`, anything that falls or
  collides baked with `@kit/physics`; `bun tools/preflight.mjs NNN-slug` must say clean (house style,
  "Physics and space").
- **No murky frames.** People and hero prop lit by the sun (`sunAt` turned for the camera); no back-lit silhouettes,
  no near-black frames. Mean luma about 0.35 to 0.55 by day, 0.25 to 0.42 at night; mean saturation 0.45 to 0.65.
- **Rich rooms.** Every interior has three depth layers and 15+ dressing props; no bare walls.
- **The reveal is shown in the world**: an x-ray or cut-open hero prop with moving parts, a household analogy at
  kitchen scale cut back to real scale, or labelled props and instruments, in a connected move that settles long enough to see the evidence. Never a flat disc or a diagram drawn on a plane.
- **Framing.** People 35 to 50% of frame height when they act, never cut by the frame edge at their beat; the camera
  always aims at the beat, never at dressing.

## Shared machine

Several builders share one PC whose C: drive is nearly full. Delete stills, sheets and test renders as soon as you
have looked at them. `stills.mjs` keeps one bundle per video in Temp (`factwist-bundle/`, reused while nothing changes,
older ones deleted by itself); a CLI still or render leaves one in Temp. If a bundle
fails with a webpack cache error ("reading 'call'"), another builder collided with you: retry. Preflight runs on the
processor and takes no lock, so builders checking at the same time slow each other down. Run `mix.py` with
`< /dev/null` when you background it.

## Report (short)

Places and shots (with their joins), the kit additions, what you checked (which frames, the motion test), what nobody has
done (watched it in motion at full length, listened to it), weak spots, and any fact you could not confirm.

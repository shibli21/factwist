# Finish brief: bring one video up to the current pipeline and finish it

For a builder (agent or person) handed one video, `NNN-slug`, that was made before the pipeline changes of
2026-11-27/28: the Ricks Clips pace (222 wpm), the push camera, physics and space, the detailed characters, WebGPU,
and the QA loop. You own that one folder, `videos/NNN-slug/`, until the video passes QA or has had 3 reviews.
`videos/027-irelands-worst-driver` is the example of the current standard.

## Already done before you start

- The narration is at the house pace: `audio/voiceover.wav`, `sentence_times.json` and `timing.json` (`frames`, and
  every `W` and `CUT` moved onto the new word times by `engine/tools/retime.py`). The times before are in
  `audio/sentence_times.before-repace.json` (001 to 030) or `words.estimated.json` (031 to 045).
- `python engine/tools/wordcheck.py NNN-slug` compares the take with the script.
- The graphics card is shared by several builders: `stills.mjs`, `render.mjs`, `render-queue.mjs` and `thumbnail.mjs`
  wait for it on their own. A wait can last 20 minutes or more while another builder renders: keep waiting (run the
  command in the background with a long timeout and wait for it); never skip a step because the card is busy. Wrap anything else that draws: `node tools/gpu-run.mjs bunx remotion render ...`.

## Read first

`CLAUDE.md`, `docs/house-style.md`, the skills `ricks-camera` and `factwist-qa` (`.claude/skills/*/SKILL.md`), then
027's `scene.js`, `timing.json`, `places/street.js` and `sounds.py`, then your video: `script.md`, `scene.js`,
`places/*.js`, `sounds.py`, `timing.json`.

## Steps (run from `engine/` unless a step says root)

1. **Time literals.** Find every hard-coded time in `places/*.js` and `props.js` (numbers used as seconds, not
   `W.x` or `CUT.x`; `script.md` often lists them) and move each with
   `python engine/tools/retime.py NNN-slug --old <the file above> --map <t> <t> ...` (root). Done when every time in
   the places is a `W`/`CUT` expression or a moved literal.
2. **Camera.** Restage every flight the `ricks-camera` way: pushes not pans, subjects in depth along the lens, each
   leg landing on its word with `pace: 'push'`, faces whole, joins as Ricks Clips does them (mostly hard cuts, a whip
   only for a jump in space, at most one white flash in the video). Move props and people to make the push work.
   Done when `bun tools/flightcheck.mjs NNN-slug` flags no shot, or each flag left is a deliberate move named in the
   place card.
   **One continuous flight per place visit** (the user's rule): never add a `CUT` key or a hard cut inside a place;
   a join happens only where the place or the time changes. A subject the push cannot reach without a swing is
   re-staged (moved into the line of the lens), never cut to.
3. **Physics and space.** `bun tools/spatialcheck.mjs NNN-slug`: fix every real finding (`placeOn`/`stackOn`, cast
   `ground`, `bakePhysics` for anything that falls). Done when it says "no findings", or each finding left is
   meant to be in the air (a hanging lamp, a held or thrown prop) and listed in `script.md`.
4. **Sound.** Every whip has a swish; white flashes are silent; the music bed plays from the first second to the
   last (about -24 dB, up to about -17 at the disaster, back to -24 under the reveal); hits land on their word
   (`W`), footsteps on `cast.events()`. Library first; ElevenLabs only for a sound the story needs and the library
   lacks. Check with `python engine/tools/mix.py NNN-slug --wav-only` (root).
5. **Stills.** `node tools/stills.mjs NNN-slug --scale 0.5 <frames...>`: every flight at each beat and between beats,
   in one call. Fix the "What goes wrong" table of `docs/house-style.md` until the sheet is clean. Then a 3 s motion
   test of one flight where someone acts (`node tools/gpu-run.mjs bunx remotion render src/index.jsx <id>
   ../videos/NNN-slug/out/test.mp4 --frames=A-B --gl=angle --scale=0.5`) and six frames from it.
6. **Publish files** (only those missing or out of date): `script.md` beat table on the real times and a card per
   place; `audio/CREDITS.md`; `youtube.md` like 005's; the thumbnail (`node tools/thumbnail.mjs`, after step 7, from a
   frame of the new render).
7. **Render and QA.** `node tools/render-queue.mjs NNN-slug`, then run the skill `factwist-qa` on your video to the
   end (at most 3 reviews), fixing every issue each round as it says. Its round-1 scene prompts are your brief for
   making each flight richer.
8. **Clean up.** Delete `out/.build/`, `out/stills/`, test renders and logs you made; keep `out/final.mp4`,
   `out/thumbnail.jpg`, `out/captions.en.srt`, `out/final-sheet.jpg` and `qa/`.

## Limits

- Only your folder. In the shared kit (`engine/src/kit/`) add new exports with small `Edit` calls; never change what
  exists (other videos depend on it), and run `bun test` after an actor change.
- The script's words and the narration are locked. Never make a narration request: a wrong, skipped or extra word
  goes in your report and the orchestrator decides.
- No commits.

## Report (under 150 words)

Each review's verdict and counts, what is still open, the narration problems the review or `wordcheck.py` found,
any kit change, anything the orchestrator must decide.

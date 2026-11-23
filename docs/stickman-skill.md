# The stickman skill: local changes, updating, commands

Reference for `.claude/skills/directing-stickman-videos/`. Factwist videos are no longer made with this skill (see `CLAUDE.md`), but the pipeline uses three things inside it: the fonts in `assets/fonts/`, the licensed sound library in `assets/b-audio-library/`, and the narration script `scripts/gemini-tts.mjs`. This file keeps what a session needs to maintain or update it. It was moved here from `CLAUDE.md` on 2026-11-23.

The approval rule below ("before every call") is the skill's own default. For Factwist videos, `CLAUDE.md` replaces it: approving a video's script approves that video's narration and sound requests.

## Local changes (2026-11-23)

Unlike upstream's "adapters stay project-local" rule, the user asked for these two providers to be built into this copy of the skill. `references/local-providers.md` is the full contract; `SKILL.md`, `references/autopilot-runtime.md` and `references/getting-started.md` each gained a short pointer to it.

- `scripts/codex-image.mjs`: images through Codex CLI built-in image generation. **Transparent background by default** (real alpha channel). It refuses a prompt that asks for a white, paper or checkerboard background, and rejects an output without alpha or with under 10% clear pixels (receipt `not-transparent`, exit code 3). `--opaque` only for full-frame art such as scene backgrounds. Never colour-key white or green into alpha.
- `scripts/transparency.mjs`: the shared check, the prompt guard and `TRANSPARENT_RULES`, the background sentence to reuse in prompts.
- `scripts/sprite-cut.mjs`: cuts a transparent pose or prop sheet into trimmed sprites.
- `scripts/gemini-tts.mjs`: narration through the Gemini API. Use it instead of the bundled `gemini-media.mjs speech`, which accepts only raw PCM and throws away the `audio/wav` that `gemini-3.8-flash-tts` returns. It rotates `GEMINI_API_KEY_1..N` (Windows user environment variables), moving on only after an HTTP 429.
- `tests/local-providers.test.mjs`: offline tests for all of the above.
- `LICENSE.upstream`, `UPSTREAM_COMMIT`: provenance.

**Both adapters spend the user's quota (ChatGPT/Codex plan, Gemini free tier of about 10 TTS requests per key per day). Get the user's approval before every call, including tests and auditions.** `--allow-network` marks an approved call; it is not the approval. Each makes one request, never retries, never overwrites, and writes `<output>.request.json`. Run TTS calls one at a time. Neither adapter has made a live call from this workspace yet; the same code is proven in `inspector-inkwell`.

Upstream's doc tests assert exact wording in `SKILL.md` and `references/autopilot*.md`, so make doc changes additive and re-run the tests.

## Updating from upstream

Global git has `core.autocrlf=true`, which rewrites text files to CRLF and breaks the skill's hash checks (style locks, approved baselines, audio-licence evidence). Clone with conversion off, then copy the folder over and re-apply the local files above:

```sh
git -c core.autocrlf=false clone --depth 1 --filter=blob:none --sparse https://github.com/kaomei/stickman-video-director.git repo
git -C repo config core.autocrlf false
git -C repo sparse-checkout set skills/directing-stickman-videos
```

Do not clone the whole repo into `.claude/skills/`; it carries 1 GB of README showcase videos. Verify afterwards with `node scripts/audio-library.mjs verify` (expect `"status": "pass"`) and `doctor`.

## Commands (run from `.claude/skills/directing-stickman-videos/`)

Run the skill's scripts with `node` (the runtime targets Node 20+); use `bun` only as the package manager.

- Install dependencies: `bun install` (`@napi-rs/canvas`, `sharp`). The skill's docs say `npm ci`.
- Check local tooling: `node scripts/autopilot.mjs doctor` (add `--style B4` or `--style B6` for those styles). `gemini_key_present` only means a key is set, not that quota exists.
- Show a style's workflow: `node scripts/autopilot.mjs workflow --style Bn --ratio 9:16`
- Create a project: `node scripts/autopilot.mjs init <abs path>/projects/<name> --style Bn --ratio 9:16`
- Generate an image: `node scripts/codex-image.mjs --prompt P.txt --output OUT.png [--reference REF.png ...] [--opaque] --allow-network`
- Generate narration: `node scripts/gemini-tts.mjs --text T.txt --output OUT.wav --model gemini-3.8-flash-tts --voice VOICE --allow-network`
- Free checks that make no call: `--dry-run` on either adapter, `node scripts/codex-image.mjs --check FILE.png`, `node scripts/gemini-tts.mjs --status`, `codex login status`.
- Cut a sheet: `node scripts/sprite-cut.mjs --sheet SHEET.png --prefix hero- --out DIR [--grid 3x2] [--pad 6]`
- (From the workspace root) read a channel for research: `python .claude/skills/reverse-engineer-channel/scripts/yt.py list @handle [--shorts] --out research/<handle>/long.json`; other subcommands are `video`, `transcript`, `sheet` and `search`.
- All tests: `node --test tests/*.test.mjs` (about 2.5 minutes). One file: `node --test tests/<file>.test.mjs`.

Two upstream tests fail on this Windows machine even with an untouched checkout: "doctor reports missing native dependencies before npm install" and "standard candidate reaches the non-media encoder stub…". A third, "changed motor-room fails even when the PNG remains readable", failed in one of two runs. Treat only other failures as regressions (expected: 582 of 584 pass).

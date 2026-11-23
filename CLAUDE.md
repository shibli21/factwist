# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this folder is

A workspace for making stickman YouTube Shorts with the `directing-stickman-videos` skill (upstream: https://github.com/kaomei/stickman-video-director, MIT). It is a local git repo (since 2026-11-23, no remote); `.gitattributes` sets `* -text` and the repo has `core.autocrlf=false`, so files are stored byte-for-byte and the skill's hash checks survive a checkout. The channel is **Factwist** (`@Factwist`, chosen by the user 2026-11-23, replacing the earlier name Quipwick, which survives only as this folder's name; the handle had no channel on it that day but may not be claimed yet). The brand is **Storybook Diorama** (chosen by the user 2026-11-23): shaded 3D toy worlds with flat round-head characters, built with the `animated-3d-story-video` skill; the kit (avatar, banner, watermark, mascot Twist, colours, type) is in `projects/brand/assets/`, drawn by `build.mjs` and described in `BRAND.md`, with channel text in `CHANNEL.md`. The niche is one-minute true stories with a mechanism reveal, modelled on `research/RicksClips3000/report.md`. The earlier prototype pages are in `projects/brand/prototypes/`. Do not assume the brand of a sibling workspace such as `J:\VIDEO_FACTORY\inspector-inkwell`.

- `.claude/skills/directing-stickman-videos/` is the installed skill: upstream `skills/directing-stickman-videos` at the commit in `UPSTREAM_COMMIT` (7e6dd42), about 500 MB, **plus local changes** listed below.
- `.claude/skills/reverse-engineer-channel/` takes a YouTube channel apart into reusable formats and title, thumbnail and hook formulas. It is based on https://github.com/TubeLabHQ/youtube-research-skills (MIT, commit a8a6746) but **rewritten on 2026-11-23 to run without the paid TubeLab MCP**, at the user's request: `scripts/yt.py` wraps `yt-dlp` for free public reads (channel lists with outlier flags, video details, transcripts, thumbnail contact sheets, title search). Do not re-add TubeLab or `.mcp.json`. Audience, AdSense and RPM figures are not public, so the skill reports them as such and never estimates. Keep its working files in `research/<handle>/`.
- `.claude/skills/animated-3d-story-video/` is a single-file skill (installed 2026-11-23 from `animated-story-video.skill.zip`) for 40-60 s vertical 3D-world story videos built in code with Remotion and three.js. `docs/Claude 3D Animation Master Prompts.pdf` is the prompt guide (by @Huzaifa, 2026-11-06) that the workflow comes from.
- Put every video project in `projects/<name>/`, created with the skill's `init`. Never create one inside the skill directory.

Start every video task from the skill's `SKILL.md`. It routes to the per-style references (A1–A8 Model Engine, B1–B7 Code Engine) that must be read before planning. Default format here is a vertical 9:16 Short unless the user says otherwise.

## Local changes to the skill (2026-11-23)

Unlike upstream's "adapters stay project-local" rule, the user asked for these two providers to be built into this copy of the skill. `references/local-providers.md` is the full contract; `SKILL.md`, `references/autopilot-runtime.md` and `references/getting-started.md` each gained a short pointer to it.

- `scripts/codex-image.mjs`: images through Codex CLI built-in image generation. **Transparent background by default** (real alpha channel). It refuses a prompt that asks for a white, paper or checkerboard background, and rejects an output without alpha or with under 10% clear pixels (receipt `not-transparent`, exit code 3). `--opaque` only for full-frame art such as scene backgrounds. Never colour-key white or green into alpha.
- `scripts/transparency.mjs`: the shared check, the prompt guard and `TRANSPARENT_RULES`, the background sentence to reuse in prompts.
- `scripts/sprite-cut.mjs`: cuts a transparent pose or prop sheet into trimmed sprites.
- `scripts/gemini-tts.mjs`: narration through the Gemini API. Use it instead of the bundled `gemini-media.mjs speech`, which accepts only raw PCM and throws away the `audio/wav` that `gemini-3.8-flash-tts` returns. It rotates `GEMINI_API_KEY_1..N` (Windows user environment variables), moving on only after an HTTP 429.
- `tests/local-providers.test.mjs`: offline tests for all of the above.
- `LICENSE.upstream`, `UPSTREAM_COMMIT`: provenance.

**Both adapters spend the user's quota (ChatGPT/Codex plan, Gemini free tier of about 10 TTS requests per key per day). Get the user's approval before every call, including tests and auditions.** `--allow-network` marks an approved call; it is not the approval. Each makes one request, never retries, never overwrites, and writes `<output>.request.json`. Run TTS calls one at a time. Neither adapter has made a live call from this workspace yet; the same code is proven in `inspector-inkwell`.

Upstream's doc tests assert exact wording in `SKILL.md` and `references/autopilot*.md`, so make doc changes additive and re-run the tests.

### Updating the skill from upstream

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

## Architecture notes

- **A · Model Engine** turns a script into a storyboard plus standalone text-to-video prompts; clips are generated on an external video platform (Google Flow in a browser by default). The TTS adapter is used only where a style has separate narration; images are only reference stills (`--opaque`).
- **B · Code Engine** generates the narration first, times pictures to the actual speech, then composites still images with code-driven micro-animation, captions and SFX into a local MP4. B1–B4 share a manifest renderer (`scripts/autopilot*.mjs`), B5 uses `scripts/character-explainer.mjs`, B6 uses a painted-world/puppet runtime (`b6_*.py`, `b6-*.mjs`) and B7 draws pixels in code with no image generation.
- The renderer reads only local media, and `image` layers are drawn with their PNG alpha as-is. That is why sprites are generated transparent and layered over an opaque background rather than keyed.
- The pipeline is staged and gated: brief → configuration check → script and voice plan → about a 20-second sample → user approval → full render. `approve` and `accept-visual` record real reviews; never run them just because a render succeeded. Projects keep `output/checkpoint.json` and a per-shot cache, so after an interruption run the same command again instead of deleting the cache or regenerating audio.

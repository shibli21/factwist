# CLAUDE.md

How to make Factwist videos in this workspace. This file is the single source of truth for the pipeline; `docs/` and `research/` hold reference material it points to.

## The channel

**Factwist** (`@Factwist`, tagline "True stories with a twist.") posts vertical 9:16 YouTube Shorts: one-minute true stories with a mechanism reveal, in the **Painted Cel 2.5D Diorama** look (Blender 3D Eevee NPR painted anime/Ghibli worlds, 3D-lit pill-bean stick people, creamy foreground bokeh, a camera that never stops). The model is the channel Ricks Clips, taken apart in `research/RicksClips3000/report.md`.

- The folder is still named `Quipwick`, the channel's first name. Only the folder keeps that name.
- The handle `@Factwist` had no channel on it on 2026-11-23. It may not be claimed yet.
- Nothing is pushed anywhere. This is a local git repo with no remote; commit locally only when asked, and never push or create a remote unless the user asks.

## Layout

```
CLAUDE.md
ideas.md                 backlog of video ideas, in the order to make them
brand/                   avatar, banner, watermark, mascot, colours; BRAND.md, CHANNEL.md; build.mjs draws them all
docs/house-style.md      the fixed look + verified Master Style Prompt: art, characters, worlds, camera, common faults
docs/aesthetic-prompt-bible.md   reverse-engineered quantitative audit, lighting presets, scene & negative prompts
docs/style-reference-beach.png   verified 1:1 prompt-recreated 9:16 visual benchmark frame
docs/3d-animation-prompt-guide.md   the prompt guide the method came from (reference)
docs/stickman-skill.md   maintaining the stickman skill the pipeline borrows from
research/<handle>/       competitor studies: report.md, video-review.md, agy/ notes, sheets/
engine/                  ONE Remotion + three.js project for every video
  src/kit/               kit.js (models, textures, ink), char.js (people), camera.js, post.js, stage.jsx
  src/index.jsx          registers every videos/*/video.js automatically
  tools/                 new-video.mjs, narrate.py, stills.mjs, render.mjs, mixlib.py
  template/              the files a new video starts from
videos/<NNN-slug>/       one folder per video
  script.md  voiceover.txt  sentence_times.json  camera_plan.md
  video.js  camera.js  scene.js  sounds.py
  audio/ (voiceover.raw.wav, voiceover.wav, sfx/, CREDITS.md, mix-log.txt)
  out/final.mp4
```

`videos/001-break-step/` is the complete worked example. Read its `scene.js`, `camera.js` and `sounds.py` before building a new video.

## Rules that hold for every video

- **One stop.** The user approves the script; that is the only question. Take the next idea from `ideas.md` yourself, and after approval run to a finished `out/final.mp4` without asking again.
- **Script approval is also the spending approval** for that video: the ElevenLabs narration request and any ElevenLabs sound-effect requests it needs, with no fixed cap (user's decision, 2026-11-23). It does not cover a different voice, generated music, image generation or anything for another video; ask for those.
- **Narration voice (ALWAYS LOCKED):** Always use ElevenLabs voice **Alex - Upbeat, Energetic and Clear** `yl2ZDV1MzN4HbQJbMihG` (`https://elevenlabs.io/voices/yl2ZDV1MzN4HbQJbMihG`, user's choice 2026-11-24, replacing Adam `wBXNqKUATyqu0RtYt25i`) for every Factwist video. It is in the account's My Voices. Never switch to another voice unless the user explicitly asks.
- **Spend with care anyway.** One narration request per video; never retry a paid call that succeeded; run them one at a time.
- **Facts are real, dialogue is dramatised.** Invent the doubter and the lines, never the fact. Search the web for every date, name and number. Leave out anything that sources disagree on, and write what was left out in `script.md`.
- **Never copy the competitor.** Reference videos are for analysis only. No frames, audio, characters, scripts or sets from them; tell stories they have not told.
- **Locked after approval:** the script's words, then the narration audio, then the timing. A changed word means new audio and new timing.
- **Ink colour `#2b232c` in the `00_clean_base` stroke** (reference `brand/avatar-800.png` (the `00_clean_base` avatar)): a crisp, thin, even ink line all round, never jittery or noisy (user's choice 2026-11-24, after comparing it with the `01_exact_beach_taper` sweep on 004). The engine default is `STYLE.stroke = 'clean'` in `engine/src/kit/kit.js`; `setStroke('taper')` brings the sweep back. The rest is in `docs/house-style.md`.
- **Say what was checked.** End every video with what you looked at (still frames, frames from the final video) and what nobody has done (watched it in motion, listened to it), plus a plain list of weak spots.
- Use `bun` for packages (`bun install`, `bunx`) and `node` or `python` to run scripts. Never `npm` or `npx`.

## The story formula (what the research found)

Ricks Clips went from a 372K median to 9.6M when it switched to this, on 2026-10-07. Full evidence: `research/RicksClips3000/report.md` and `video-review.md`.

**The shape:** someone does a baffling thing, is laughed at, disaster comes, and a cutaway near the end shows why they were right.

| Beat | When (of 60 s) | What happens |
|---|---|---|
| Hook | 0:00 to 0:05 | A concrete odd act in the first sentence. No intro, first word at 0.0 s |
| Setup and stakes | to 0:15 | "You see," then where we are and what is at risk |
| Mockery or false alarm | to 0:25 | A doubter laughs, or it seems not to work |
| Escalation | to 0:45 | It gets worse; the doubter doubles down |
| Disaster or twist | about 0:45 | The physical payoff |
| Mechanism reveal | last quarter | A cutaway or diagram inside the world shows why |
| Last line | final 3 s | The last fact or punchline. No outro, no call to action |

**Hook formulas**, in order of how often they opened the top 20:
1. The baffling act (11 of 20): "He [did a concrete, strange physical thing]" at the worst moment, then "You see,". Example: "He sawed gaps into a railroad every 39 feet."
2. If you, then this (5 of 20): "If you [ordinary act], [outcome that sounds wrong]."
3. The paradox (3 of 20): a rule everyone believes, then "but" or "yet" and the fact that breaks it.

**Formats that worked:** the mocked maker (old engineering, ships, railways, sieges); the hidden system (odd laws, loopholes, scams); your brain does this (reflexes, sleep, randomness). What-if dilemmas were weakest.

**What failed:** plain "how it works" with no person in trouble; invented worlds with no real fact underneath; anything under 40 seconds that opens on a question.

**Numbers to hit:** 55 to 70 seconds, about 210 to 220 words, about **185 words a minute** (user's choice, 2026-11-24; measured first word to last), a picture change every 1.5 to 4 seconds, 9 to 12 shots.

**Title patterns** (under 50 characters): "The [Old Object] That [Beat A Powerful Group]", "Why [Perfect Thing] Doesn't Work", "The [Thing] That Breaks [Country]'s [Law]", "Why Humans Can't [Simple Task]".

## Making a video

Run commands from the workspace root unless a step says `engine/`.

### 1. Pick and check the story
- Take the first idea in `ideas.md` that is not yet made. If the backlog is empty, write five new ones with the formula above and continue with the best.
- Confirm every fact on the web. Record source, and what sources disagree on.

### 2. Write the script, then stop for approval
- `node engine/tools/new-video.mjs NNN-slug` (run in `engine/`; next free number).
- Write `videos/NNN-slug/script.md`: shot table (shot, line, on screen), rulebook check against the numbers above, fact map with sources, "left out on purpose", "wording to watch". Use `videos/001-break-step/script.md` as the pattern.
- Simple words, one idea per sentence, concrete numbers and names, one location per shot.
- Write `voiceover.txt`: the exact words only, one paragraph.
- **Ask the user to approve the script** (AskUserQuestion, script in the preview). Make edits if asked and ask again. This is the one stop.

### 3. Narration and timing
- `python engine/tools/narrate.py NNN-slug` makes one ElevenLabs TTS request using the locked channel voice Alex `yl2ZDV1MzN4HbQJbMihG` (`https://elevenlabs.io/voices/yl2ZDV1MzN4HbQJbMihG`, model `eleven_multilingual_v2`), asking ElevenLabs itself for the house pace with `--voice-settings.speed` (`--speed`, default 1.09, range 0.7 to 1.2), saves `audio/voiceover.raw.wav`, and writes `audio/voiceover.wav`. **Do not speed the voice up** unless the take is more than 5% slower than 185 wpm; only then does the tool fall back to a pitch-kept speed-up (`--wpm 185`). Alex came back at 177 wpm at speed 1.04 on 004 (kept, inside the 5% band), so the default is 1.09, which should land near 185. It also writes `sentence_times.json`, and prints sentence times and suggested cuts.
- If the user supplies their own recording, save it as `audio/voiceover.raw.wav` first; the tool then makes no request.
- The transcriber sometimes joins two sentences; use the word times in `sentence_times.json` to split them.
- Video length = narration length + 0.5 s. Cuts fall in the gaps between sentences.

### 4. Camera plan
- Write `camera_plan.md`: per shot, the time, location, camera path (start to end), what is in the foreground, midground and background, and the in-world labels.
- Fill `camera.js`: `FRAMES`, `CUTS`, `W` (the word times that on-screen events must hit), `PATHS` (one continuous flight per place) and `TRANSITIONS` (`push` or `whip` at each change of place; no fades, `DIPS = []`). Camera rules are in `docs/house-style.md`; `videos/004-chat-moss/camera.js` is the worked example.

### 5. Build the world
- Write `scene.js` with the kit in `engine/src/kit/`. `buildWorld()` returns `{ g, update(t, cameraPos) }`; everything is driven by `t` in seconds, never the clock.
- If a helper would serve a second video (a prop, a texture, a motion cycle), add it to the kit, not to the video.
- Tie events to words: a sign appears on its number, the bolt shears on "snapped".

### 6. Check still frames before any render
- In `engine/`: `node tools/stills.mjs NNN-slug <frames>` with each shot's start, middle and end. Open `out/sheet.jpg` and look at it.
- Fix what `docs/house-style.md` lists under "What goes wrong", then render the stills again. Repeat until clean.
- Render a 5-second test of the hardest shot and check six frames from it: `bunx remotion render src/index.jsx <id> ../videos/NNN-slug/out/test.mp4 --frames=A-B --gl=angle` (in `engine/`).

### 7. Sound
- Write `sounds.py` from the template: one line per sound, with its time and level. `engine/tools/mixlib.py` does the mixing.
- **Library first.** The stickman skill bundles 887 licensed sounds (`.claude/skills/directing-stickman-videos/assets/b-audio-library/`, searchable `catalog.json`): footsteps, water, impacts, ambience, music. Check each pick's licence there.
- **Generate only what the story needs** and the library lacks: `elevenlabs text-to-sound-effects convert --text "..." --model-id eleven_text_to_sound_v3 --duration-seconds N --prompt-influence 0.6 --output videos/NNN-slug/audio/sfx/name.mp3`. The CLI is signed in.
- **Music:** a suspense bed from the library (`music/bgm-decisions.mp3` is the default) that is **always there, subtly, from the first second to the last** (like Ricks Clips): about -24 dB under the voice, rising to about -17 at the disaster, back to -24 under the reveal, and fading only in the final second. Light comedy tunes are the wrong mood.
- Narration is 0 dB; music about -24 rising to -17, never silent; one-shot hits -2 to -9; footsteps and wading -13 to -22; beds -27 to -29. The mix is normalised to -14 LUFS.
- Write `audio/CREDITS.md`. Library music by Kevin MacLeod is CC BY 4.0: its credit line must go in the video description.

### 8. Render and finish
- In `engine/`: `node tools/render.mjs NNN-slug` renders `out/silent.mp4` (about 15 to 30 minutes), then runs `sounds.py`, which writes `out/final.mp4`.
- To change only the sound later: `python videos/NNN-slug/sounds.py`. The picture is not rendered again.
- `render.mjs` burns Ricks Clips-style word captions into the picture (`tools/captions.py`: 1 to 3 words, Archivo Black, white with an ink outline, 67% down) and writes `out/captions.en.srt` for upload.
- Check `final.mp4` with `ffprobe` (720x1280, 30 fps, expected length, an audio stream) and a contact sheet of two frames per shot taken from it. Look at the sheet.
- **Thumbnail:** `node tools/thumbnail.mjs NNN-slug --frame N --text "LINE ONE|LINE *TWO*"` (in `engine/`) writes `out/thumbnail.jpg` (1080x1920) from the one channel template. Pick the frame like Ricks Clips: a character in trouble, mid-action, centre, beside the story's strange object; a hook of 2 to 4 words that raises the question the title answers, one key word in gold. Try two or three frames and keep the strongest.
- **Publish file:** write `youtube.md` (title, description with the Kevin MacLeod credit, tags, thumbnail, settings, pinned source) like `videos/004-chat-moss/youtube.md`.
- Delete `out/silent.mp4`, test renders and still frames once `final.mp4` is checked; the user wants only the final video kept.
- Mark the idea as made in `ideas.md`. Report as the rules above require.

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
- **ElevenLabs CLI (`elevenlabs`) — primary narration & SFX:** signed in through the Windows credential store. **Always use voice ID `yl2ZDV1MzN4HbQJbMihG` (Alex, `https://elevenlabs.io/voices/yl2ZDV1MzN4HbQJbMihG`) for narration** (called automatically by `engine/tools/narrate.py`), and `eleven_text_to_sound_v3` for custom sound effects.
- **Gemini narration (legacy fallback only):** `.claude/skills/directing-stickman-videos/scripts/gemini-tts.mjs`. Keys are Windows user environment variables `GEMINI_API_KEY_1..3`; never print them. Only use if explicitly requested with `--provider gemini`.
- **Transcription:** Python `faster_whisper` (model `base.en`, on the CPU), used by `narrate.py`.
- **Remotion** renders with `--gl=angle` on this PC's graphics card. Node 24, bun, ffmpeg and yt-dlp are installed.
- **Brand assets:** `brand/avatar-800.png` is the `00_clean_base` Twist avatar and `brand/watermark-150.png` is that avatar in an even ink ring; both are locked and `node brand/build.mjs` never overwrites them. It redraws the mascot, banner, short frame, palette and tokens from code in the clean stroke.

## Installed skills

- `reverse-engineer-channel`: the competitor study above. Rewritten on 2026-11-23 to run on free public reads (`yt-dlp`); do not add the paid TubeLab service or `.mcp.json` back.
- `animated-3d-story-video`: now a pointer to this file and `docs/house-style.md`.
- `directing-stickman-videos` (upstream https://github.com/kaomei/stickman-video-director, MIT, commit in `UPSTREAM_COMMIT`): no longer how videos are made. It stays installed because the pipeline uses its fonts, its licensed sound library and the local narration script. Its local additions, the safe way to update it from upstream, its commands and its known test failures are in `docs/stickman-skill.md`.
- `.gitattributes` sets `* -text` and the repo has `core.autocrlf=false`, so files are stored byte for byte and the skill's hash checks survive a checkout.

## Known weak spots to improve

- Nobody has confirmed sound sync by ear; placement is by word times and loudness measurements.
- Generated sounds do not always match the request (the "four creaks" swing came out as one swell). Check each one's loudness shape before placing it.
- In 001, crowds get small after crane moves, and the final sign is smaller than an earlier one. `docs/house-style.md` has the fixes.
- Clothes have no secondary motion yet; background buildings are one model and look later than 1831.
- Alex's pace varies from take to take: 177 wpm at speed 1.04 (004); 202 wpm at 1.09 (005); and at 1.06, 192, 193, 176, 200 and 189 wpm (006 to 010). About 1.06 lands nearest 185 wpm, so pass `--speed 1.06`; the tool default is still 1.09.
- The ElevenLabs account is on the free tier (10,000 credits a month, about 1,150 per narration). It ran out on 2026-11-25 while narrating 010; the quota resets about 2026-12-24. Check `elevenlabs user subscription get` before starting a video. 006 to 010 use library sounds only for this reason.
- 011 to 015 are narrated with Gemini voice Puck (`narrate.py NNN --provider gemini --voice Puck`), the user's one-off choice on 2026-11-25 while ElevenLabs had no credits; Alex stays the locked voice. Puck came back at 166 to 194 wpm. Their worlds were built by subagents and checked on stills only, and their mixes measure about -16 LUFS.
- 006 to 010 were built in one batch from first-draft worlds with one round of still checks each and no 5-second test render; their `youtube.md` files list no known faults, so watch each before uploading.

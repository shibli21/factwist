# This installation's image and voice providers

The owner of this installation chose two generation routes and added their adapters to the Skill on 2026-11-23. They are the **explicit user choice** at the top of the [settings order](autopilot.md), so they apply to every style unless the user names something else for a given video:

| Need | Provider | Command |
| --- | --- | --- |
| Images | Codex CLI built-in image generation, real transparent PNG | `node scripts/codex-image.mjs` |
| Narration and dialogue | Gemini API text-to-speech, rotating keys | `node scripts/gemini-tts.mjs` |

Run both from the installed Skill directory with `node`. Do not substitute Bodi-only settings, ElevenLabs, OS TTS, the Gemini image model or another image tool without asking. For any other service the user picks later, [selected-provider execution](autopilot.md#selected-provider-execution) still applies and its adapter stays project-local.

Both commands spend the user's quota (ChatGPT/Codex plan, Gemini API free tier). **Get the user's approval before every call, including test calls and auditions.** `--allow-network` is the switch for an approved call, not the approval. Each command makes one request, never retries on its own, never overwrites a file and writes `<output>.request.json`. After a failure, read that receipt before asking to run again.

## Images: transparent by default

```bash
node scripts/codex-image.mjs --prompt PROJECT/prompts/hero-poses.txt \
  --output PROJECT/raw/hero-poses.png \
  [--reference PROJECT/characters/hero-sheet.png ...] [--model MODEL] --allow-network
```

- **What gets a transparent background:** characters, pose sheets, props, cast, stamps, overlays, speech bubbles and any other layer that sits on top of something in the renderer. That is every generated image except full-frame art.
- **What gets `--opaque`:** art that fills the whole frame, such as scene backgrounds, a channel avatar or banner art, and reference stills for Model Engine (A).
- **Prompt wording:** describe the background as transparent, using the sentence in `TRANSPARENT_RULES` (`scripts/transparency.mjs`). The adapter appends that sentence to the request itself. It refuses, before any call, a prompt that asks for a white, off-white, paper or checkerboard background. Ask for enclosed parts of a subject (faces, caps, props) to stay opaque white so the scene does not show through them.
- **Output check:** the PNG must have an alpha channel and at least 10% fully transparent pixels. Otherwise the receipt says `not-transparent` and the exit code is 3. The file is kept because it was paid for. Do not use it as a layer; fix the prompt and ask before another call.
- **No keying.** Never generate on white or green and remove the colour afterwards, and never accept a drawn checkerboard as transparency. Regenerate instead.
- **Cut sheets into sprites:** `node scripts/sprite-cut.mjs --sheet SHEET.png --prefix hero- --out PROJECT/assets/sprites [--grid 3x2] [--pad 6]`. It numbers cells in reading order, trims each one and refuses an opaque sheet.
- **Check any PNG without a call:** `node scripts/codex-image.mjs --check FILE.png`. **Preview a request without a call:** replace `--allow-network` with `--dry-run`.

The adapter runs `codex exec --json --enable image_generation -s read-only` with the prompt on stdin and each reference as `-i`. It reads the session's thread id from the JSON events and copies the PNG from `~/.codex/generated_images/<thread id>/`, so several runs can overlap safely. One image takes about 20–60 seconds. Codex must be signed in (`codex login status`).

Each style's own drawing rules, character locks and review gates still decide whether an image is acceptable. A transparent PNG that passes the check is a usable file, not an approved drawing.

## Narration: Gemini API TTS

```bash
node scripts/gemini-tts.mjs --text PROJECT/narration.txt --output PROJECT/narration.wav \
  --model gemini-3.8-flash-tts --voice VOICE --allow-network
```

- **Use this, not `gemini-media.mjs speech`.** The bundled command accepts only raw PCM. `gemini-3.8-flash-tts` returns `audio/wav`, so the bundled command drops the audio after the request has been made. This adapter wraps PCM into WAV and converts any other format to 24 kHz mono WAV with FFmpeg, keeping the native file beside it.
- **Keys:** `GEMINI_API_KEY_1`, `_2`, `_3` and so on, then `GEMINI_API_KEY`, read from the process environment or the Windows user environment. Never print a key or write one into a file, receipt or log; refer to the variable name. The receipt records only the slot name and a fingerprint.
- **Rotation:** keys are tried in order. Only an HTTP 429 moves to the next key, and that key is skipped until its retry time (state in `~/.gemini-tts-key-state.json`, fingerprints only). Any other error stops the run. Rotation is not a reason to make extra calls.
- **Quota:** each key is on the free tier, about 10 `gemini-3.8-flash-tts` requests a day. Plan the narration as few, longer requests, and run them one at a time; parallel calls trigger 429.
- **Voice rules are unchanged:** the text file holds only the exact approved words, and the request carries the named voice with no style or direction (`--direction` is rejected). B4 keeps its Brian contract. Never revoice accepted audio.
- **See key state without a call:** `node scripts/gemini-tts.mjs --status`. **Preview a request without a call:** replace `--allow-network` with `--dry-run`.

Time captions and pictures to the returned audio, as every B style requires.

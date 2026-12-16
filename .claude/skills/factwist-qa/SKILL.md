---
name: factwist-qa
description: "QA loop for a finished Factwist video: agy (Gemini Hydrogen) watches out/final.mp4, hears the audio and reads frame sheets, returns every problem plus an enhanced scene prompt per flight; Claude fixes everything at once, re-renders, and repeats up to 3 reviews. Use after a video's final render (CLAUDE.md step 9) or when asked to QA, review or polish a video."
---

# Factwist QA loop

## Rick’s script and sound review

Review the spoken opening, the first wrong assumption, the reversal and the final physical consequence against [ricks-script](../ricks-script/SKILL.md). Record any recommended writing change separately for an approved take.

Follow [ricks-sound](../ricks-sound/SKILL.md) for cue design and the soundcheck command. Listen to the actual object contacts with the voice and music, including the opening and ending. For an existing mix compare the same moments before and after. Record which effects are audible, whether the words remain clear, and the final codec, sync, loudness and peak. A file count or a master loudness reading alone cannot establish this.

On an audio-only remux compare `ffmpeg -v error -i PATH -map 0:v -c copy -f hash -hash sha256 -` on both exports, plus frame count and timestamps. If these match, retain the prior picture review and repeat the listening and synchronization checks. If they differ, review the changed picture too.

## Local motion review for Rick’s films

For `style: "ricks"`, run this local check on the delivered encode, including after any re-render. Only run the external workflow below when sharing the private film and frame sheets with that reviewer is authorized. Otherwise complete the review locally, document the limits and keep the local report.

1. Compare the shot map to the world. Run preflight and flightcheck, examine every STALL timestamp and check the still-pair count for an always-moving brief. Test the real runtime paths including slow departures and the last two seconds.
2. Run [rhythm.py](../../../research/RicksClips3000/rhythm.py) with the pipeline commands. Compare the same measures before and after. Spot-check every reported quiet window, the fastest moves, and the exits of long takes. Review evidence on both sides of every blend at phone size. Missing tracks can hide rapid travel. Compare moving foreground against stable background before identifying a stall.
3. Review the encoded narration, impacts and musical dips, the full caption text and timing, the video and audio lengths, loudness, black frames, freezes, and suspicious flicker clusters. Correct failures in the authored scene, rerender and recheck. Record the measurements, corrections, unresolved findings and scope of human or external review in `qa/report.md`.

The reviewer is `agy` on `gemini-4-hydrogen-medium`; `engine/tools/qa.mjs` runs it. You are the **fixer**: you work **blind**, from the printed issue list only. The video, the frame sheets and the round JSONs are the reviewer's inputs; the printed list carries everything you need, which keeps the loop cheap and fast.

A **round** is one review, then one batch of fixes, then one render. At most **3 reviews** per video.

## Reviewing Rick’s style

For projects with `style: "ricks"` use the [travelling take review](../../../docs/ricks-pipeline.md#reviewing-a-travelling-take). The sole references are the 19 stickman stories in the saved top 20. Judge an entire connected passage even when the reviewer reports separate flight IDs. When a fix spans multiple flights, record the affected IDs and keep the prop, eyeline, direction and movement continuous. Repair a slow beat with a meaningful action or a motivated change of framing first. Preserve readable holds. Timing statistics guide review and never create an issue by themselves.

## Steps

Run everything from `engine/`. Several videos go through each step together.

1. **Review.** `node tools/qa.mjs review <NNN-slug> [more...]` (about 4 minutes; up to 3 videos at once). It runs the cheap checks, makes the sheets, has agy judge, verifies its proof and writes `videos/<name>/qa/round-N.json`. Done when it prints a block per video and a final status line: `pass`, `fix` or `failed`.
   - `pass` (no high or medium issue): go to step 5.
   - `failed` (agy failed twice, or could not prove it heard the narration): go to step 5 and report the failure.
   - `fix` with 3 reviews already made: go to step 5.
2. **Fix everything at once.** Plan the whole batch from the printed block, then make every change before rendering. The batch is:
   - every issue in the list, high, medium and low, each at the time and on the thing it names;
   - in round 1 only, every flight that scored 4 or less: rebuild it to its `scene` prompt and add its `+` enhancements (the kit in `engine/src/kit/`, the current project’s style guide and `ricks-camera`). Later rounds fix issues only, so the video settles instead of churning.

   An issue the review marks `still` has beaten a blind fix once: render one still at its time (`node tools/stills.mjs <name> <frame>`), look at it, and fix the cause you see (021's "blank" sign was a ledge in front of it; its "back of the head" worker stood between the lens and the press).

   Where each kind of fix goes: picture, camera, acting, labels and joins in `places/*.js`; timing of events in `timing.json` `W`; sound effects, music and the mix in `sounds.py` (library first, ElevenLabs when the library lacks it); captions in `tools/captions.py` input or the narration.

   **Narration** (mispronounced, garbled, skipped or changed words, leftover direction): at most **one new take per video**, across all rounds, with the approved words unchanged. Check `audio/voiceover.preset.json` and the earlier `qa/fixes-*.md` for a retake already made. To retake: delete `audio/voiceover.raw.wav`, run `python engine/tools/narrate.py <name>` from the workspace root, check the take word by word against `voiceover.txt`, then refit every `W` and `CUT` in `timing.json` and every word-timed cue to the new sentence times. A wording problem goes in the report for the user, unbuilt.

   Then `bun tools/preflight.mjs <name>` (flightcheck and spatialcheck together, seconds): your changes add no finding to what it reported before (render-queue's render.mjs runs it and stops on findings: fix them, or pass `--no-preflight` only for findings that predate your changes and say so in `fixes-N.md`) (the review already passed the existing findings to agy, which judges whether they show). Done when every issue id has a change or a reason it was skipped.
3. **Write `videos/<name>/qa/fixes-N.md`**, N being the round just reviewed: one line per issue id and per rebuilt flight, `r1-4: pulled the s4 end point back 0.4 m` or `r1-9: skipped, labels are world-anchored by design`. The next review reads it.
4. **Render.** Picture changed: `node tools/render-queue.mjs <names...>`. Only `sounds.py` changed: `python engine/tools/mix.py <name>` from the workspace root. Then go back to step 1.
5. **Report.** `node tools/qa.mjs report <names...>` writes `qa/report.md` (every round, the fixes, what is still open, the ideas not built) and deletes the working folders. Then tell the user, per video: the verdict of each round, the narration retake if one was used, what is still open, and what nobody has done (a person watching and listening to the final video).

## Settings

- `FACTWIST_QA_MODEL` overrides the reviewer model (default `gemini-4-hydrogen-medium`).
- The reviewer's instructions are `engine/tools/qa/prompt.md` and its answer shape is `engine/tools/qa/schema.json`; change what agy looks for there.

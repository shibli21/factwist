# Finishing the older videos (started 2026-11-28)

The user's goal: review every other video and bring it up to the current pipeline (222 wpm pace, push camera, physics
and space, sound, QA loop). Brief: `docs/finish-brief.md`. Builders are subagents, one per video; the graphics card is
shared through the lock in `engine/tools/common.mjs`.

## Done for all
- 001 to 030 (not 021, 027): narration rebuilt from the kept takes at most 222 wpm, `W`/`CUT` moved by `retime.py`
  (old times in `audio/sentence_times.before-repace.json`). 20 of 28 were slowed.
- 031 to 045: narrated (031 by Gemini key 1, the rest through OpenRouter), retimed from `words.estimated.json`.
  043 needed `--start 13.6` (the transcriber heard "daycare centers... finding").
- Narration retakes (one each, OpenRouter): 001 (ad-lib "With them"), 003 ("Elijah" for Elisha; round 4 still hears
  "Elijah": a second retake would need the user's yes or a pronunciation hint).

## Per video
| Video | State | Last QA | Notes |
|---|---|---|---|
| 001 | finished | round 5 fix (H2 M4 L1) | road shot from behind, abutment hides the collapse: needs re-staging |
| 002 | finished | round 4 fix (H0 M5 L4) | cuts inside places removed; last fixes unreviewed |
| 003 | finished | round 4 fix (H1 M4 L3) | "Elijah" still heard after the retake |
| 004 | finished | round 3 fix (H0 M2 L3) | Giles's arm will not tap/point at the easel (s4): actor bug, not found |
| 005 | finished | round 3 fix (H0 M2 L1) | ground crew moved back into frame, unconfirmed |
| 006 | finished | round 3 fix (H0 M3 L2) | last fixes unreviewed |
| 007 | finished | round 3 fix (H0 M4 L3) | kit: conditional smoke()/puffs() update breaks WebGPU instancing |
| 008 | finished | round 2 PASS | added places q2/q3 (street, sewer main) |
| 009 | finished | round 3 fix (H0 M3 L2) | |
| 010 | finished | round 3 fix (H0 M3 L4) | stray quote in caption `chance?"` |
| 011 | finished | round 3 fix (H0 M3 L1) | build flight (s3) weak |
| 012 | finished | round 3 PASS | |
| 013 | finished | round 3 fix (H0 M3) | last fixes unreviewed; listen for "baby's" |
| 014 | finished (first render) | round 3 fix (H0 M1 L1) | no scream sound (ElevenLabs out of credits) |
| 015 | finished | round 3 fix (H0 M6 L3) | reviewer repeats mediums the stills do not show |
| 016 | finished | round 3 fix (H0 M3 L2) | "Barbour" heard as "Barber" |
| 017 | in progress | - | camera and sound done; stills, render, QA, publish files still to do |
| 018 | finished | round 3 fix (H0 M7 L2) | "Reis" spoken as "Rice" five times; listen |
| 019 | finished | round 3 fix (H0 M1 L1) | listen for "He built a front" |
| 020, 022 to 026, 028 to 030 | to do | | narration re-paced and retimed |
| 031 to 045 | to do | | narrated and retimed; phase 2 of the builder brief plus this brief |
| 021, 027 | not in this job | | 021 had its own QA loop; 027 is the example |

## Paused 2026-11-28 at the user's request, after the batch 015 to 019

Resume with the next videos in order (020, 022...), four or five builders at a time, each on docs/finish-brief.md.

## Lessons
- A builder uses about 250 to 350 thousand tokens; eight at once hit the 5-hour usage limit (reset 07:20).
- The Remotion motion test times out on the WebGPU stage under card contention; builders use stills or the render.
- QA often stays at "fix" after 3 rounds on videos built for the old gliding camera: the open issues need re-staging.
- ElevenLabs is out of credits (resets about 2026-12-24): library sounds only.
- Builders sometimes stop with background work running; they resume on their own when it finishes.

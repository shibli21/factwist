# Episode 105 · Continuous camera review

The source for this revision was the first delivered 57.53-second film. The approved 198 words, ElevenLabs Alex take, word anchors and duration are unchanged. Audio checks used the saved recording. No retake or external upload was made.

## What changed

All eleven paths use time-continuous camera movement with moving dissolve handles. The maker’s walk now drives the wheel and his hand tracks the rim. Two physical samples share the inspection set. The new angle moves from the defect to a sound wheel while keeping the action in the same world. This eliminates the former edit at 47.21 s. The closing crane continues across the warehouse board until the last frame.

The first revised render removed the sustained quiet ending. Its tracked median speed was 0.291 picture widths/s, with 51.0% of tracked time in the glide band. The second pass reduced sideways travel during the wallet, invoice and milk reads, gave the calendar more time, and refined contrast in the interior scenes.

## Direct camera verification

- Production preflight passed with the stage sampled every 0.1 s. No STATIC, LAND, TURN, STALL or spatial findings.
- The initial bounds check covered 1,768 pairs including two endpoints with zero weight. The [runtime check](continuity.json) then selected only the cameras drawn by the renderer. All 1,766 visible within-shot pairs changed position. The smallest step was 0.00270 world units. Both cameras were sampled during 51 blended output frames.
- Eleven authored takes, ten dissolves and no hard cuts. Five takes lasting at least six seconds span 36.11 seconds, 63% of the film. Longest take 8.19 s. The timing favors longer connected movement as requested.
- The engine suite passed 65 tests. A deliberately frozen fixture triggered STALL at 2.37 s and a clean starter passed preflight.

## Encoded movement

[Original](before.csv) · [Final](after.csv) · [Shot detail](shots.csv) · [All-frame tracking](motion.csv) · [Reference data](../../../research/RicksClips3000/stickman-rhythm.csv)

The comparison uses the same 15 Hz optical tracker on all 19 saved stickman films and both versions of 105. It excludes the caption band, failed tracks and approximately 0.2 seconds on each side of candidate edits. It measures visible image travel. The separate camera check above measures the 3D path. Medians are taken independently across the films.

| Measure | Original 105 | Final 105 | Median reference |
|---|---:|---:|---:|
| Glide between 0.02 and 0.30 widths/s | 42.95% | 59.95% | 59.89% |
| Brisk movement at 0.30 widths/s or more | 52.52% | 39.92% | 33.13% |
| Median screen speed, widths/s | 0.324 | 0.244 | 0.154 |
| 90th percentile, widths/s | 0.985 | 0.682 | 0.829 |
| Longest uninterrupted interval below 0.02 widths/s | 2.20 s | 0.067 s | 0.67 s |
| Usable intervals | 92.11% | 92.69% | 84.91% |

The final film has fewer near-still intervals and a faster median than the reference set. This was a deliberate choice for continuous travel. The all-frame scan found ten likely joins, all within 0.04 seconds of authored transitions. The closing shot has no tracked quiet interval. The before-and-after shot table uses the revised eleven time windows on both videos and removes the old inspection edit from the earlier motion sample.

## Delivery review

- Inspected the full timeline at one-second intervals, the camera moves at story beats and the ten dissolves. Listened through the mix and confirmed that the final AAC stream matches the original byte for byte. Each caption track matches all 198 words. There are 126 on-screen groups, five frames minimum, and 32 English subtitle cues.
- The second pass showed a compression trail on the floor after the inspection blend. The final encode resets prediction after each dissolve. Verified all ten first clear frames as keyframes and inspected the floor from 44.47 to 44.83 s. The trail was gone.
- All 1,726 frames decoded. No exact duplicate adjacent frames in the downsampled image outside captions, black runs of 0.066 s, freezes of 0.27 s or silent runs of 0.75 s were detected. The compressed flicker scan exceeded 400 pixels on 1,588 frames. Adjacent images at the biggest peaks showed calendar flips, the wallet pullback and the move between inspection samples. No unexplained flash was visible in the inspected sequences.
- H.264 portrait 1080 × 1920 at 30 fps for 57.533 s, mono AAC at 48 kHz. Integrated loudness −14.1 LUFS, true peak −1.6 dBTP. Master size 52,605,317 bytes. The cover uses frame 97.
- Master SHA-256 `a330442118bd1326ad1b70566eadfac540ec63b373015d4ff6da18268a3aef60`.

**Local review passed.** Automatic approval review previously blocked sending the private film and frame sheets to Gemini through agy without specific authorization. All review here was local. No external verdict, human viewing or publication is recorded.


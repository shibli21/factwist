# 106 · Local review of the final export

**Result** Ready for owner review. Two picture exports and a subsequent audio-only remix. One approved narration recording, no retake. The film remains unpublished. No external reviewer received the files and no human playback review is recorded.

## Changes after the first export

The first review found the challenger looking too far down, a brief framing error on the first slide, a hard shadow across the operator's face, and busy detail behind the magnet. See [the revision list](fixes-1.md). In the second export the operator stays visible throughout the slide, the two illuminated indicators change places as the pawn moves, and the cover shows both eyes open. The game is an illustrative Fool's Mate.

## Checks on the delivered MP4

| Check | Result |
| --- | --- |
| File | 52,204,657 bytes. H.264, 1080 × 1920, 30 fps, 1,672 frames and 55.73333 s of picture. |
| Audio | AAC mono, 48 kHz, 55.733 s. Integrated −14.2 LUFS, range 1.7 LU and true peak −1.4 dBTP. |
| Speech | Listened to the whole decoded soundtrack in two overlapping sections. The moving seat sounds and the board strikes track the action. Music recedes for the mate. |
| Captions | 100% alignment with the corrected word timings. Both the 120 on-screen groups and 33 SRT cues preserve the 196 approved words in order, in bounds and without overlap. Minimum display 5 and 13 frames respectively. |
| Camera | No flight or spatial findings at 0.1 s sampling. 11 takes, 10 short moving dissolves and zero hard cuts. Median 5.38 s, longest 8.17 s. Five takes of at least six seconds occupy 61% of the film. |
| Movement | Both active paths checked across all 50 blended frames. No stationary pairs in 1,711 comparisons. Longest measured quiet interval fell from 0.133 s to 0.067 s. Median apparent travel changed from 0.223 to 0.222 screen widths per second. No sustained stops. |
| Decoding | All 1,672 frames read. FFmpeg reported no black interval, freeze or extended silence. No repeated adjacent picture at reduced resolution. |

## Visual review and limits

Checked the full timeline at one-second intervals, each of the ten transitions before, during and after the blend, fast sweeps, close-ups, the slide, the g-pawn, checkmate and the final wave. The encoded flicker test still flags detailed moving edges. It counted 1,562 frames above its 400-pixel threshold. Its largest count fell from 42,442 pixels to 33,469. Consecutive frames 978–989 show the gear pattern travelling behind a clearly visible player. Frames 358–363 show the door sweeping across the view. Neither sampled run shows a single-frame flash. The largest isolated change in mean picture brightness was 1.67 on a 255-point scale. These checks cannot rule out every small shimmer in motion.

The cutaways enlarge the compartment and simplify the linkage. The characters and game are dramatized. The historical references and exact narration are in [script.md](../script.md).

## Sound revision

The first mix had many low-level ticks and several contacts lost under speech. In the new mix a latch starts the mechanism, two door sounds alternate, and a muted wheel noise returns in full from under the board. The arm, pawn and queen each have a distinct contact. The score is now “Sneaky Snitch”. The ending leaves space for the human reveal. No new narration or paid generation was used.

Compared [the previous levels](sound-before.json) and [the new levels](sound.json). Across the film, effects rose by 6.24 dB relative to narration and the music settled at −17.01 dB relative to narration. Window measurements around selected W cues show which sounds came forward.

| Cue | Before, dB vs whole narration | After, dB vs whole narration |
| --- | ---: | ---: |
| First open door | −25.22 | −11.60 |
| Gears | −27.06 | −12.31 |
| Arm lifts | −25.20 | −9.30 |
| Queen lands | −14.56 | −4.55 |

Auditioned the isolated effects, revised the ratchet and board attacks, then listened to the entire final mono AAC mix in overlapping excerpts. The clicks and rolls are audible under speech. This was local audio review without a physical phone test. Video and audio both start at zero and end within 1 ms of one another. The elementary video SHA-256 was identical before and after the remix, so the earlier picture review still applies.

The proposed [alternate narration](../script-alternate.md) has no audio attached and does not replace the approved take.

SHA-256 of the final MP4 is `181D7629E718563F3C0B2A34889829023CF6CA3C8F2808C3401DB24F44027DFB`.

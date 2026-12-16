# 110 · Golf rebuild · 16 December 2026

The rebuilt [Short](../out/final.mp4) and [synchronized comparison](../out/comparison.mp4) run 1,394 frames each. The first cut is archived in [original](original/final.mp4). No new narration, publication or external review. The approved voiceover text still matches the draft byte for byte.

## Review against the references

Compared local samples from Segment Zero t62JpTmUGNs and Rick's Clips 7xS87iActkU to the first cut. The old version repeated a flat background, cropped the searcher to a glove, barely showed the ball after the drop and separated the score from the reaction. The new version uses original scenes and animation throughout.

- At the opening and the discovery the camera rises through flowers and grass to Brown behind the red-capped searcher. The near leaves part, focus moves back, Brown changes expression, and a sweat drop runs down his cheek.
- At 7.14–14.19 the lens travels down to walking height, passes the foreground plants, swings around the empty search and climbs back above the pond. The revised path keeps Brown in frame through the reversal.
- At 17.72–20.54 the camera travels with the spinning ball down to the flag. Its shadow closes the gap on the bounce. The club, skip and cup have separate sounds. The stripe remains visible inside the rim.
- At 20.54–26.30 the board flips each component into place before revealing Brown's jump. At 28.61–32.93 the imagined lift follows his right hand into the celebration. The next two shots reset to the actual cup and red ball. Losing the provisional removes two rows.
- The return chip, newspaper and qualifying board replace the old closing poses. The reader clears the shot and Brown lowers his cap with the one-stroke margin still visible.

## Checks on the export

H.264 1080 × 1920 at 30 fps, 46.466667 s. AAC 48 kHz, 46.466 s. Measured −14.2 LUFS and −1.0 dB true peak. Heard the encoded soundtrack in full and spot-checked the new dry effects. The music drops on discovery and the final word clears the cap movement. All 170 words matched across 88 on-screen groups and 30 subtitle cues. The inherited take has a short unstressed syllable before “shot” that automatic transcription heard as “his”. The approved captions use “a”.

Preflight clean, 18 shots. [Camera check](continuity.json) measured movement across 1,447 frame pairs including both sides of the blends. Decoded all frames and checked differences. No consecutive pair fell below 0.3 mean grayscale difference. Inspected [story frames](review.jpg), [each first clear frame](joins.jpg), [consecutive frames through the two fastest stretches](pacing.jpg), thumbnail and comparison. No uninterrupted human playback review.

| Motion sample | Median widths/s | 90th percentile | Longest quiet run |
|---|---:|---:|---:|
| Segment Zero, selected train story | 0.093 | 0.867 | 1.07 s |
| Rick's Clips, selected railway story | 0.265 | 1.059 | 0.53 s |
| First golf cut | 0.143 | 0.510 | 0.67 s |
| Rebuild | 0.280 | 0.855 | 0.20 s |

The [motion measurement](rhythm.csv) tracks visible features, including actor motion. It cannot establish audience preference. The new cut runs brisker than either sample at the median. The gallery is simplified, motion blur softens the club briefly, and a few captions cross the ball's edge during camera moves. The crowd, cap, newspaper prop, timing of the gestures, ball markings and golf course are illustrative. The margin comes from the newspaper account, as attributed in the narration.

The successful render used FACTWIST_PAGES=1 after the two-worker hardware encoder stopped. Full motion blur and resolution retained.

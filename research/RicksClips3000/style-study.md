# Camera and acting in the saved stickman Shorts

Updated 14 December 2026. The reference set is [top20.txt](top20.txt), ranks 1–19 in their saved order. Rank 20 (`_pmioleoeAE`) is a panel comic. It contributes no frames or measurements. [Video review](video-review.md) maps IDs to titles and links.

**Let a single view carry several changes of attention.** A person acts, the camera follows the result through the set, then a reaction or a physical change plays while the view settles. The long passages get much of their effect from the short reactions around them.

## How long the takes last

I combined the existing hand-timed take tables for the first five films. The numbers below describe those five only. Each row counts a continuous view once, even if it includes a fast crossing or multiple arrivals. Durations use the annotated end minus start, rounded to hundredths. Some strips leave a few frames between takes.

| Saved rank and film | Takes | Median s | Longest s | At least 6 s | Multiple landings | Dissolves / joins |
|---|---:|---:|---:|---:|---:|---:|
| 1 [Jar](https://www.youtube.com/shorts/VS1Z_Q-Klt8) | 23 | 2.50 | 6.90 | 1 | 13 | 20 / 22 |
| 2 [Railroad](https://www.youtube.com/shorts/7xS87iActkU) | 17 | 2.65 | 9.65 | 4 | 11 | 13 / 16 |
| 3 [Office](https://www.youtube.com/shorts/0m6G8pDtzNs) | 20 | 2.56 | 10.65 | 1 | 12 | 18 / 19 |
| 4 [Storm oil](https://www.youtube.com/shorts/Mz72MuPgnGY) | 15 | 3.89 | 8.47 | 4 | 9 | 14 / 14 |
| 5 [Prize window](https://www.youtube.com/shorts/eQR3pgMiUF0) | 14 | 2.75 | 10.12 | 1 | 5 | 12 / 13 |

Across 89 takes the median was **2.78 s** and the middle half fell between **2.12 and 4.00 s**. Nineteen lasted under 2 s. Eleven lasted at least 6 s and occupied **87.66 of 298.64 measured seconds (29%)**. Each film had at least one. Fifty takes contained multiple landings. The earlier review classified 77 of 84 joins as dissolves, usually 0.1–0.4 s, counting a whip into a dissolve separately. The opening frame is never a cut.

## What to look for when directing

| Passage | What keeps the shot legible | Apply to an original story |
|---|---|---|
| [Storm oil, 0–6 s](https://www.youtube.com/watch?v=Mz72MuPgnGY&t=0s) | A downward follow becomes a low arc and a crossing before settling on faces. | Start with the action. Let its result lead the lens to the next person. |
| [Jar, 7.5–13.45 s](https://www.youtube.com/watch?v=VS1Z_Q-Klt8&t=7s) | A steady orbit establishes the arrangement before a push and tilt isolate two details. | Show how the parts relate before filling the frame with one part. |
| [Railroad, 13.5–21.2 s](https://www.youtube.com/watch?v=7xS87iActkU&t=13s) | A low detail, a rise and an arc finish in a two-shot. The face changes mid-arc. | Keep the silhouette stable through the turn. Bring the second person into frame without resetting the angle. |
| [Railroad, 36–44 s](https://www.youtube.com/watch?v=7xS87iActkU&t=36s) | After a fast approach the detail stays readable as the evidence changes. | Let the mechanism do the moving on a held frame. |
| [Office, 49.65–60.3 s](https://www.youtube.com/watch?v=0m6G8pDtzNs&t=49s) | A sustained payoff allows the viewer to read the reaction. | Save a longer arc for the consequence when the explanation is already clear. |

The character review of ranks 2–5 supports a round softly shaded head, drawn brows and mouth, simple ink limbs, selective highlights on clothes, a strong held pose and an immediate face change. Keep the acting readable in silhouette. Use original V4 roles and prop designs.

## Motion across all 19

### Continuous travel inside a take

In the December 14 follow-up I re-tracked all 19 saved stickman films and removed three intervals on each side of candidate edits (0.2 s on either side at 15 Hz). This limits the influence of dissolves on the speed profile. [Per-film results](stickman-rhythm.csv) and [measurement code](rhythm.py) include missing-track coverage, speed quantiles and the longest uninterrupted runs. The previous all-frame figures below include joins.

| Within-take measurement | 25th percentile | Median film | 75th percentile |
|---|---:|---:|---:|
| Usable intervals | 81.7% | 84.9% | 87.5% |
| Median speed in picture widths/s | 0.098 | 0.154 | 0.196 |
| 90th percentile speed | 0.752 | 0.829 | 1.015 |
| Below 0.02 widths/s | 4.5% | 8.3% | 10.5% |
| Gliding at 0.02 to under 0.30 | 52.7% | 59.9% | 62.9% |
| Brisk at 0.30 and above | 25.1% | 33.1% | 38.4% |
| Longest uninterrupted quiet run | 0.50 s | 0.67 s | 1.13 s |
| Longest uninterrupted glide | 2.37 s | 2.60 s | 3.27 s |

The median of each column is independent. A missing track interrupts a run. The tracker estimates shared screen displacement plus half the change in scale. Blur, moving actors and missed edits can affect the result. A camera orbit can register low motion if the tracked foreground stays centred. A moving cow can register a pan. Check scene geometry and the picture together.

For an always-moving brief, preserve a visible near/far offset during reactions. Concentrate rapid travel in the crossing, follow a moving edge into the next object, and let the arc continue across the word. On the last line change what is visible behind the proof without losing the proof. Film #4 combines a moderate median (0.164) with a high 90th percentile (1.027) and a longest quiet interval of just 0.27 s. It is a useful pacing comparison for this brief. No source asset enters the render.

From the repo root run `python research/RicksClips3000/rhythm.py --out research/RicksClips3000/stickman-rhythm.csv` to rescan the saved set. For a local master use `python research/RicksClips3000/rhythm.py --render videos/NNN-slug/out/final.mp4 --out videos/NNN-slug/qa/rhythm.csv`. Compare like with like.

### All-frame comparison

The [per-video CSV](stickman-camera.csv) covers 16,451 samples from 1,096.27 seconds. The median film ran 59.5 s. For the median film, **31.4% of tracked intervals** showed brisk image motion. The middle half of films ranged from 24.1% to 36.9%. The office film reached 47% and the prize window film reached 15%. Both have a take over ten seconds. Use the movement the scene needs.

[measure_camera.py](measure_camera.py) decodes each local file and samples at 15 Hz. It masks the caption band, fits a similarity transform to tracked points with RANSAC and discards unreliable fits. Median tracking coverage was 93.3% of intervals. Speed is centre displacement in frame widths plus half the absolute scale change, per second. Divide `brisk` (at least 0.30) or `quiet` (below 0.02) by `tracked`. Moving characters, parallax, blur and transitions affect this estimate. A slow camera can still give a readable hold.

The change detector tests abrupt steps and short blends. Its candidate times matched 68 of the 84 annotated joins within 0.33 s, with five extra detections, on the same five films used to tune it. A flash or fast crossing may look like an edit and a matched dissolve may disappear. Use candidate times for inspection only. Exact take counts for the other 14 films remain unverified. The local source notes are in `rea/cam/<id>.md`, `camera-v2.md` and `rea/chars.md`.

Run from the project root with Python, NumPy and OpenCV. The first command reads only the saved stickmen. The second compares a finished original render. Use separate CSV paths.

```powershell
python research/RicksClips3000/measure_camera.py --out .tmp/reference-motion.csv
python research/RicksClips3000/measure_camera.py --render videos/NNN-slug/out/final.mp4 --out .tmp/render-motion.csv
```

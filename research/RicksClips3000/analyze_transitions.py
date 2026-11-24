"""How Ricks Clips moves between shots: cut times, fades, and frame strips around cuts and through long moves.

    python research/RicksClips3000/analyze_transitions.py            (from the workspace root)

Writes research/RicksClips3000/transitions/<id>_cuts.jpg, <id>_long.jpg and transitions.json.
"""
import json
import subprocess
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
OUT = HERE / "transitions"
OUT.mkdir(exist_ok=True)
IDS = ["eQR3pgMiUF0", "GM9UKnZ6JFw", "i4hYq1oSXTg", "aD73kaL_PtY"]
W, H, FPS = 96, 170, 15


def frames(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vf", f"fps={FPS},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)


def strip(path, times, name, cols):
    files = []
    for i, t in enumerate(times):
        f = OUT / f"_tmp{i}.jpg"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(t, 0):.3f}", "-i", str(path), "-frames:v", "1", "-vf", "scale=160:284", str(f)], check=True)
        files.append(f)
    lay = "|".join(f"{(i % cols) * 160}_{(i // cols) * 284}" for i in range(len(files)))
    flt = ";".join(f"[{i}:v]null[s{i}]" for i in range(len(files))) + ";" + "".join(f"[s{i}]" for i in range(len(files))) + f"xstack=inputs={len(files)}:layout={lay}:fill=black"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *sum([["-i", str(f)] for f in files], []), "-filter_complex", flt, "-q:v", "3", str(OUT / name)], check=True)
    for f in files:
        f.unlink()


report = {}
for vid in IDS:
    path = HERE / "videos" / f"{vid}.mp4"
    if not path.exists():
        continue
    fr = frames(path)
    diff = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
    luma = fr.mean(axis=(1, 2))
    thr = max(18.0, np.percentile(diff, 97))
    cuts = [round((i + 1) / FPS, 2) for i in range(len(diff)) if diff[i] > thr and (i == 0 or diff[i] >= diff[i - 1]) and (i + 1 >= len(diff) or diff[i] >= diff[i + 1])]
    merged = []
    for c in cuts:
        if not merged or c - merged[-1] > 0.25:
            merged.append(c)
    # a fade/dip = luma drops >35% below its 1 s neighbourhood and recovers
    dips = []
    for i in range(FPS, len(luma) - FPS):
        nb = np.median(np.r_[luma[i - FPS:i - 3], luma[i + 3:i + FPS]])
        if luma[i] < 0.65 * nb and luma[i] == luma[i - 3:i + 4].min():
            dips.append(round(i / FPS, 2))
    dur = len(fr) / FPS
    shots = np.diff([0.0] + merged + [dur])
    # mean motion inside shots (camera never stops?)
    motion = float(np.median(diff[diff < thr]))
    still = float((diff < 1.0).mean())
    report[vid] = {"duration": round(dur, 1), "cuts": len(merged), "cut_times": merged, "dips_or_fades": dips,
                   "median_shot_s": round(float(np.median(shots)), 2), "longest_shot_s": round(float(shots.max()), 2),
                   "median_frame_motion": round(motion, 2), "share_of_still_frames": round(still, 3)}
    # strips: 5 cuts x 5 frames around each cut; and the longest shot sampled 10 times
    picks = merged[1:: max(1, len(merged) // 5)][:5]
    times = [c + d for c in picks for d in (-0.2, -0.07, 0.0, 0.07, 0.2)]
    if times:
        strip(path, times, f"{vid}_cuts.jpg", 5)
    k = int(np.argmax(shots))
    s0 = ([0.0] + merged)[k]
    strip(path, list(np.linspace(s0 + 0.1, s0 + shots[k] - 0.1, 10)), f"{vid}_long.jpg", 10)
    print(vid, {k2: v for k2, v in report[vid].items() if k2 != "cut_times"})

(OUT / "transitions.json").write_text(json.dumps(report, indent=1), encoding="utf-8")

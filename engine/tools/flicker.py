"""Find flicker: a frame that differs from BOTH neighbours while the neighbours agree (A-B-A), at 540x960.

    python tools/flicker.py ../videos/NNN-slug/out/final.mp4            a finished video
    python tools/flicker.py ../videos/NNN-slug/out/stills                a folder of consecutive stills (f0001.png ...)

Moving things (a car, a walker) change every frame and are not A-B-A, so they rarely count; a shadow edge, a label or a
thin line that pops for one frame and back does. Trust it on lossless stills of a quiet stretch (render 10 to 20
consecutive frames with stills.mjs). On a compressed final.mp4 it also counts encoder noise and small fast things that
cross a pixel in one frame (a hand, a flying card): use that only to find places to look at. The caption band (60 to 80% down) is ignored. Prints the frames with the
most flickering pixels, with where they are (x, y in a 1080x1920 frame). Exit code 1 when any frame has more than
--limit flickering pixels (default 400).
"""
import argparse
import subprocess
import sys
from pathlib import Path

import numpy as np

W, H = 540, 960


def frames_of(src):
    p = Path(src)
    if p.is_dir():
        import cv2
        for f in sorted(p.glob("f*.png")):
            g = cv2.imread(str(f), cv2.IMREAD_GRAYSCALE)
            yield int(f.stem[1:]), cv2.resize(g, (W, H), interpolation=cv2.INTER_AREA).astype(np.int16)
        return
    proc = subprocess.Popen(["ffmpeg", "-v", "error", "-i", str(p), "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt",
                             "gray", "-"], stdout=subprocess.PIPE)
    i = 0
    while True:
        b = proc.stdout.read(W * H)
        if len(b) < W * H:
            break
        yield i, np.frombuffer(b, np.uint8).astype(np.int16).reshape(H, W)
        i += 1
    proc.wait()


def scan(src, thresh=14):
    keep = np.ones((H, W), bool)
    keep[int(H * 0.6):int(H * 0.8)] = False
    win, rows = [], []
    for n, f in frames_of(src):
        win = (win + [(n, f)])[-3:]
        if len(win) < 3 or win[2][0] - win[0][0] != 2:
            continue
        (_, a), (m, b), (_, c) = win
        dac = np.abs(c - a)
        s = np.minimum(np.abs(b - a), np.abs(c - b)) - dac
        mask = (s > thresh) & keep & (dac < 8)  # the neighbours agree here: a pop, not motion
        k = int(mask.sum())
        if k:
            ys, xs = np.nonzero(mask)
            rows.append((m, k, int(np.median(xs)) * 2, int(np.median(ys)) * 2))
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("--limit", type=int, default=400)
    ap.add_argument("--top", type=int, default=25)
    a = ap.parse_args()
    rows = scan(a.src)
    bad = [r for r in rows if r[1] > a.limit]
    print(f"{len(rows)} frames with any flickering pixels; {len(bad)} over {a.limit}")
    for m, k, x, y in sorted(rows, key=lambda r: -r[1])[:a.top]:
        print(f"  frame {m:5d}  {k:6d} px  around x={x} y={y}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()

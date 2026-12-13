"""Compare image motion in local references or renders. See style-study.md for limits."""
import argparse
import csv
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np

HZ, WIDTH, HEIGHT = 15, 144, 256
MASK = np.full((HEIGHT, WIDTH), 255, np.uint8)
MASK[151:211] = 0


def track(a, b):
    """Estimate screen motion from distributed, agreeing point tracks."""
    p = cv2.goodFeaturesToTrack(a, 110, 0.015, 7, mask=MASK)
    if p is None or len(p) < 10:
        return np.nan
    q, ok, err = cv2.calcOpticalFlowPyrLK(a, b, p, None, winSize=(15, 15), maxLevel=2)
    good = (ok[:, 0] == 1) & (err[:, 0] < 22)
    if good.sum() < 10:
        return np.nan
    m, inliers = cv2.estimateAffinePartial2D(p[good], q[good], ransacReprojThreshold=1.6)
    if m is None or inliers.sum() < max(10, len(p) * 0.24):
        return np.nan
    points = p[good][inliers.ravel() == 1, 0]
    if np.ptp(points[:, 0]) < WIDTH * 0.35 or np.ptp(points[:, 1]) < HEIGHT * 0.22:
        return np.nan
    center = np.array([WIDTH / 2, HEIGHT / 2])
    pan = np.linalg.norm(m[:, :2] @ center + m[:, 2] - center) / WIDTH
    zoom = abs(np.linalg.norm(m[:, 0]) - 1)
    return (pan + 0.5 * zoom) * HZ


def scan(path):
    stream = cv2.VideoCapture(str(path), cv2.CAP_FFMPEG, [cv2.CAP_PROP_N_THREADS, 2])
    fps = stream.get(cv2.CAP_PROP_FPS)
    if fps < HZ:
        raise ValueError(f'Check input frame rate for {path}')
    tiny, speed = [], []
    n = 0
    while stream.grab():
        if n == round(len(tiny) * fps / HZ):
            success, frame = stream.retrieve()
            if not success:
                raise ValueError(path)
            small = cv2.resize(frame, (WIDTH, HEIGHT), interpolation=cv2.INTER_AREA)
            gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
            if tiny:
                speed.append(track(prev, gray))
            prev = gray
            tiny.append(cv2.resize(small, (18, 32), interpolation=cv2.INTER_AREA))
        n += 1
    expected = stream.get(cv2.CAP_PROP_FRAME_COUNT)
    stream.release()
    if n < HZ or abs(n - expected) > 2:
        raise ValueError(f'Incomplete decode of {path}: {n}/{expected}')
    return dict(tiny=np.asarray(tiny), speed=np.asarray(speed), duration=n / fps)


def changes(tiny):
    # Test a sharp step and a brief blend separately. Suppress adjacent peaks.
    x = np.delete(tiny, np.s_[18:27], axis=1).astype(float).reshape(len(tiny), -1)
    def mad(a):
        return np.mean(np.abs(a), axis=1)
    delta = np.r_[0, mad(np.diff(x, axis=0))]
    punch = delta - 0.6 * (np.roll(delta, 1) + np.roll(delta, -1))
    score = punch / 29
    for radius in (1, 2, 3):
        a, b, c = x[:-2 * radius], x[radius:-radius], x[2 * radius:]
        distance = mad(c - a)
        residual = mad(b - 0.5 * (a + c))
        blend = (distance - 2.6 * residual) / 20
        score[radius:-radius] = np.maximum(score[radius:-radius], blend)
    peaks = []
    for i in np.argsort(-score):
        if score[i] < 0.7:
            break
        if 3 < i < len(x) - 4 and all(abs(i - k) >= 7 for k in peaks):
            peaks.append(int(i))
    return sorted(peaks)


def summarize(path, tiny, speed, duration):
    peaks = changes(tiny)
    move = speed[np.isfinite(speed)]
    return dict(id=path.stem, seconds=round(float(duration), 3), samples=len(tiny),
                tracked=len(move), quiet=int((move < 0.02).sum()),
                brisk=int((move >= 0.3).sum()), candidates=len(peaks),
                candidate_times=' '.join(str(round(i / HZ, 2)) for i in peaks))


def analyze(path):
    cv2.setNumThreads(1)
    return summarize(path, **scan(path))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--render', type=Path, help='Compare one original render instead of the saved stickmen')
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    ids = (root / 'top20.txt').read_text(encoding='utf-8-sig').split()
    if len(set(ids)) != 20 or len(ids) != 20 or '_pmioleoeAE' not in ids:
        parser.error('Recheck the saved top 20 and identify any non-stickman formats first')
    paths = [root / 'videos' / (k + '.mp4') for k in ids if k != '_pmioleoeAE']
    if args.render:
        paths = [args.render]
    if args.out.resolve() in {p.resolve() for p in paths} or args.out.suffix.lower() != '.csv':
        parser.error('Choose a separate .csv output')
    with args.out.open('w', encoding='utf8', newline='') as out, ProcessPoolExecutor(4) as pool:
        for i, result in enumerate(pool.map(analyze, paths)):
            if not i:
                writer = csv.DictWriter(out, result, lineterminator='\n')
                writer.writeheader()
            writer.writerow(result)
            out.flush()


if __name__ == '__main__':
    main()

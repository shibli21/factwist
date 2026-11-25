"""Compare two folders of PNG stills with the same names. Prints one line per frame; FAIL marks a changed frame.
    python tools/imgdiff.py <ref dir> <new dir>
Thresholds match tools/regress.mjs: mean difference under 0.25, and no more than 0.05% of pixels off by more than 24."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image


def diff(a, b):
    x = np.asarray(Image.open(a).convert("RGB"), dtype=np.int16)
    y = np.asarray(Image.open(b).convert("RGB"), dtype=np.int16)
    if x.shape != y.shape:
        return None, None
    d = np.abs(x - y).max(axis=2)
    return float(d.mean()), float((d > 24).mean())


if __name__ == "__main__":
    ref, new = Path(sys.argv[1]), Path(sys.argv[2])
    for r in sorted(ref.glob("*.png")):
        n = new / r.name
        if not n.exists():
            print(f"FAIL {r.name}: missing"); continue
        mean, big = diff(r, n)
        if mean is None:
            print(f"FAIL {r.name}: size changed"); continue
        bad = mean >= 0.25 or big > 0.0005
        print(f"{'FAIL' if bad else 'ok  '} {r.name}: mean {mean:.3f}, {big * 100:.3f}% pixels off")

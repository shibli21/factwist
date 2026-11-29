"""Where the speech in a narration file starts and stops, measured on the sound itself (10 ms windows within 40 dB of
the loudest). Transcriber word times are dated late at the start and early at the end, so seam checks use this.
    python engine/tools/speechedges.py videos/041-stole-a-warship/audio/voiceover.wav     -> prints: <first> <last>"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mixlib import SR, decode  # noqa: E402


def speech_edges(x, sr=SR, window=0.01, floor_db=40):
    w = max(1, int(window * sr))
    n = len(x) // w
    rms = np.sqrt(np.mean(np.asarray(x[: n * w], dtype=np.float64).reshape(n, w) ** 2, axis=1))
    db = 20 * np.log10(rms + 1e-12)
    loud = np.where(db > db.max() - floor_db)[0]
    return float(loud[0] * window), float((loud[-1] + 1) * window)


if __name__ == "__main__":
    first, last = speech_edges(decode(sys.argv[1]))
    print(f"{first:.3f} {last:.3f}")

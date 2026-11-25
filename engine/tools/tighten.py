"""Cut the pauses out of a narration take.

Every silence longer than --keep (default 0.06 s) is shortened to --keep, so the voice runs on
without gaps; silence at the very start and end is removed. Words are never cut: a stretch only
counts as silence when its loudness stays below --db (relative to the take's loudest 10 ms) for the
whole stretch, and --edge seconds of it are kept next to each word.

    python engine/tools/tighten.py in.wav out.wav [--keep 0.06] [--db -42] [--edge 0.02]

Prints the gaps found before and after, and the length change.
"""
import argparse
import numpy as np
import soundfile as sf


def frames_db(x, sr, hop):
    n = len(x) // hop
    f = x[: n * hop].reshape(n, hop)
    rms = np.sqrt((f.astype(np.float64) ** 2).mean(axis=1)) + 1e-12
    return 20 * np.log10(rms)


def tighten(x, sr, keep=0.06, db=-42.0, edge=0.02, hop_s=0.01):
    mono = x if x.ndim == 1 else x.mean(axis=1)
    hop = int(sr * hop_s)
    d = frames_db(mono, sr, hop)
    quiet = d < (d.max() + db)
    # runs of quiet frames
    runs, i, n = [], 0, len(quiet)
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            runs.append((i * hop, min(j * hop, len(mono))))
            i = j
        else:
            i += 1
    keep_n, edge_n = int(keep * sr), int(edge * sr)
    out, pos, gaps_before, gaps_after = [], 0, [], []
    for a, b in runs:
        length = b - a
        lead, tail = a == 0, b >= len(mono)
        if lead:  # drop silence before the first word
            pos = max(0, b - edge_n)
            continue
        if tail:  # drop silence after the last word
            out.append(x[pos:min(len(x), a + edge_n)]); pos = len(x)
            continue
        gaps_before.append(length / sr)
        if length <= keep_n:
            gaps_after.append(length / sr)
            continue
        # keep `edge` after the word before, and the rest of `keep` before the next word
        first = a + min(edge_n, keep_n // 2)
        second = b - (keep_n - min(edge_n, keep_n // 2))
        out.append(x[pos:first]); pos = second
        gaps_after.append(keep_n / sr)
    out.append(x[pos:])
    return np.concatenate(out), gaps_before, gaps_after


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("inp"); ap.add_argument("out")
    ap.add_argument("--keep", type=float, default=0.06, help="longest silence left between words, seconds")
    ap.add_argument("--db", type=float, default=-42.0, help="silence threshold, dB below the loudest frame")
    ap.add_argument("--edge", type=float, default=0.02, help="silence kept after each word, seconds")
    a = ap.parse_args()
    x, sr = sf.read(a.inp)
    y, gb, ga = tighten(x, sr, a.keep, a.db, a.edge)
    peak = np.abs(y).max()
    if peak > 0:
        y = y * (10 ** (-1 / 20) / peak)  # peak at -1 dBFS
    sf.write(a.out, y, sr, subtype="PCM_16")
    big = lambda g: sum(1 for v in g if v > 0.15)
    print(f"{a.inp}: {len(x)/sr:.2f}s -> {len(y)/sr:.2f}s; gaps over 0.15 s: {big(gb)} -> {big(ga)}; "
          f"longest gap {max(gb, default=0):.2f}s -> {max(ga, default=0):.2f}s")


if __name__ == "__main__":
    main()

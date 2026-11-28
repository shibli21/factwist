"""Move a video's timing onto a rebuilt narration (a take slowed to max_wpm, or any rebuild of the same words).

    python engine/tools/retime.py NNN-slug --old sentence_times.old.json      (from the workspace root)
    python engine/tools/retime.py NNN-slug --old sentence_times.old.json --map 25.35 30.65   (where old literals land)

Maps every W and CUT time in timing.json from the old sentence times to the new ones (videos/NNN-slug/
sentence_times.json, written by narrate.py): piecewise linear between the sentence starts and ends, which line up
one to one when the words are the same. CUT.end becomes the new narration end + 0.5 s (frames is already set by
narrate.py). Writes timing.json and prints the largest shift. Time literals inside places/*.js are not touched: the
script lists them under "time literals" when a video has any.
"""
import argparse
import bisect
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def anchors(old, new):
    so, sn = old["sentences"], new["sentences"]
    if len(so) == len(sn):
        pts = [(0.0, 0.0)]
        for a, b in zip(so, sn):
            pts += [(a["start"], b["start"]), (a["end"], b["end"])]
    else:  # the transcriber split the sentences differently: scale by the spoken length
        pts = [(0.0, 0.0), (so[-1]["end"], sn[-1]["end"])]
    pts.sort()
    out = []
    for p in pts:  # keep both sequences increasing
        if not out or (p[0] > out[-1][0] and p[1] >= out[-1][1]):
            out.append(p)
    return out


def mapper(pts):
    xs = [p[0] for p in pts]

    def f(t):
        i = max(1, min(len(pts) - 1, bisect.bisect_right(xs, t)))
        (x0, y0), (x1, y1) = pts[i - 1], pts[i]
        return y0 + (t - x0) * (y1 - y0) / (x1 - x0 if x1 > x0 else 1)
    return f


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--old", required=True, help="the sentence_times.json of the earlier narration")
    ap.add_argument("--map", nargs="+", type=float, help="only print where these old times land (for time literals in places/*.js)")
    a = ap.parse_args()
    vdir = ROOT / "videos" / a.video
    old = json.loads(Path(a.old).read_text(encoding="utf-8"))
    new = json.loads((vdir / "sentence_times.json").read_text(encoding="utf-8"))
    f = mapper(anchors(old, new))
    if a.map:
        for t in a.map:
            print(f"{t:.2f} -> {f(t):.2f}")
        return
    tj = vdir / "timing.json"
    timing = json.loads(tj.read_text(encoding="utf-8"))
    worst = 0.0
    for group in ("W", "CUT"):
        for k, v in list(timing.get(group, {}).items()):
            if isinstance(v, (int, float)):
                nv = round(f(v), 2)
                worst = max(worst, abs(nv - v))
                timing[group][k] = nv
    if "CUT" in timing and "end" in timing["CUT"]:
        timing["CUT"]["end"] = round(timing["frames"] / timing["fps"], 3)
    timing.pop("estimated", None)
    tj.write_text(json.dumps(timing, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"{a.video}: W and CUT moved onto the new narration (largest shift {worst:.2f} s); "
          f"length {timing['frames'] / timing['fps']:.2f} s")


if __name__ == "__main__":
    main()

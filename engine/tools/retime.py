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


def _norm(w):
    return "".join(c for c in w.lower() if c.isalnum())


def word_anchors(old, new):
    """Start and end of every word the two takes share, matched in order (difflib), so a different
    sentence split by the transcriber (2026-12-02: 034's ElevenLabs take moved "On purpose" into the next
    sentence) cannot shift the timing by a sentence. Plural slips ('germ'/'germs') still match."""
    import difflib
    wo, wn = old.get("words") or [], new.get("words") or []
    a = [_norm(w["w"]).rstrip("s") for w in wo]
    b = [_norm(w["w"]).rstrip("s") for w in wn]
    pts = []
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            x, y = wo[blk.a + k], wn[blk.b + k]
            pts += [(x["s"], y["s"]), (x["e"], y["e"])]
    return pts if len(pts) >= 0.8 * 2 * max(1, min(len(wo), len(wn))) else None


def anchors(old, new):
    so, sn = old["sentences"], new["sentences"]
    words = word_anchors(old, new)
    if words:
        pts = [(0.0, 0.0)] + words
    elif len(so) == len(sn):
        pts = [(0.0, 0.0)]
        for a, b in zip(so, sn):
            pts += [(a["start"], b["start"]), (a["end"], b["end"])]
    else:  # the transcriber split the sentences differently: scale by the spoken length
        pts = [(0.0, 0.0), (so[-1]["end"], sn[-1]["end"])]
    pts.sort()
    out = []
    for p in pts:  # keep both sequences increasing
        if out and p[0] == out[-1][0] and p[1] > out[-1][1] and (len(out) < 2 or out[-2][0] < p[0]):
            out[-1] = p  # one word ends where the next starts (no gap in the old take): the later time is the
            # next word's start, which is what a W on that word means
        elif not out or (p[0] > out[-1][0] and p[1] >= out[-1][1]):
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

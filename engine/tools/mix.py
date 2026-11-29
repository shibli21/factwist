"""Build one video's sound and attach it to the picture.

    python engine/tools/mix.py 005-missing-bullet-holes            (from the workspace root; render.mjs runs it too)
    python engine/tools/mix.py 005-missing-bullet-holes --wav-only (just out/.build/mix.wav and audio/mix-log.txt)

Runs the video's sounds.py as a cue sheet. These names are already in scope there, so it needs no imports:
    m         the Mix (m.place, m.music, m.onset, m.loudest, m.sfx = the video's audio/sfx/ folder)
    LENGTH    video length in seconds, from timing.json (frames / fps)
    W, CUT    the word times and place changes from timing.json
    LOOP      True when timing.json has "loop": true (the Short replays into its start: keep the music level at both ends)
    LIB       the licensed sound library, and the short names in mixlib.CATALOG (IMPACT, WATER, STEPS_WOOD, GEN, RPG,
              UI, SWISH, BIRDS, OUTSIDE, MUSIC)
    random    Python's random module (seed it in the cue sheet if you use it)
The picture is never rendered again: the mix goes under the newest picture in out/ (see mixlib.picture_of).
"""
import argparse
import json
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mixlib import CATALOG, ROOT, Mix  # noqa: E402


def cue_scope(vdir):
    """Everything a cue sheet can use, for the video in vdir."""
    timing = json.loads((vdir / "timing.json").read_text(encoding="utf-8"))
    length, loop = timing["frames"] / timing["fps"], bool(timing.get("loop"))
    return {"m": Mix(vdir, length, loop), "LENGTH": length, "LOOP": loop, "W": timing["W"], "CUT": timing["CUT"],
            "random": random, **CATALOG}


def run(vdir, wav_only=False):
    sheet = vdir / "sounds.py"
    scope = cue_scope(vdir)
    exec(compile(sheet.read_text(encoding="utf-8"), str(sheet), "exec"), {"__name__": "cues", "__file__": str(sheet), **scope})
    return scope["m"].finish(wav_only=wav_only)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--wav-only", action="store_true")
    a = ap.parse_args()
    vdir = ROOT / "videos" / a.video
    if not (vdir / "sounds.py").exists():
        sys.exit(f"No sounds.py in {vdir}")
    run(vdir, a.wav_only)


if __name__ == "__main__":
    main()

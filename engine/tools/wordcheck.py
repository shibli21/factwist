"""Compare the narration as transcribed (sentence_times.json, written by narrate.py) with the script, word by word.

    python engine/tools/wordcheck.py NNN-slug [more...]      (from the workspace root)

Numbers and symbols are normalised first ("85%" = "85 percent", "1,000" = "1000", "fifty" = "50"), because the
transcriber writes them its own way. Prints, per video, the share of script words heard in order and every
difference (missing, extra or changed words). The transcriber (base.en) mishears names; a difference is a reason to
listen, not proof. Exit code 1 when any video is under 95%.
"""
import difflib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
NUM = {w: str(i) for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen "
       "fourteen fifteen sixteen seventeen eighteen nineteen twenty".split())}
NUM.update({"thirty": "30", "forty": "40", "fifty": "50", "sixty": "60", "seventy": "70", "eighty": "80", "ninety": "90"})


def norm(text):
    text = text.lower().replace("%", " percent").replace("’", "'")
    text = re.sub(r"(\d),(\d{3})", r"\1\2", text)
    words = re.findall(r"[a-z0-9']+", text)
    return [NUM.get(w, w).strip("'") for w in words if w.strip("'")]


def check(name):
    vdir = ROOT / "videos" / name
    script = norm((vdir / "voiceover.txt").read_text(encoding="utf-8"))
    heard = norm(" ".join(w["w"] for w in json.loads((vdir / "sentence_times.json").read_text(encoding="utf-8"))["words"]))
    sm = difflib.SequenceMatcher(a=script, b=heard, autojunk=False)
    same = sum(b.size for b in sm.get_matching_blocks())
    share = same / max(1, len(script))
    diffs = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op != "equal":
            diffs.append(f"{op}: script '{' '.join(script[i1:i2])}' / heard '{' '.join(heard[j1:j2])}' (near word {i1})")
    print(f"{name}: {share:.1%} of {len(script)} script words heard in order")
    for d in diffs:
        print("   ", d)
    return share


if __name__ == "__main__":
    shares = [check(n) for n in sys.argv[1:]]
    sys.exit(1 if any(s < 0.95 for s in shares) else 0)

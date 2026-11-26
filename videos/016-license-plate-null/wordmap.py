"""Fill timing.json's W and CUT for 016 from word positions in voiceover.txt.
Phase 1 (no narration yet): every word at index * 60 / 218 s (218 wpm, first word at 0.0).
Phase 2: python videos/016-license-plate-null/wordmap.py --real   reads sentence_times.json's word times instead.
W keys are tied to word numbers (0-based, in voiceover.txt); CUT keys to the first word of the sentence they open
(the cut falls just before it, in the gap after the previous sentence)."""
import json, sys, pathlib

HERE = pathlib.Path(__file__).parent
WORDS = open(HERE / "voiceover.txt", encoding="utf8").read().split()

W = {  # name: word number
    "plateHook": 9, "got": 12, "youSee": 14, "spring": 18, "y1979": 20, "robert": 21, "losAngeles": 24, "special": 28,
    "datsun": 32, "sailing": 36, "boating": 38, "third": 40, "so": 42, "wrote1": 44, "noPlate1": 45, "exactly": 50, "plates1": 54,
    "four": 56, "court": 60, "sanFrancisco": 62, "unpaid": 68, "ticket": 70, "never": 73, "dozens": 77, "hundreds": 81,
    "state": 86, "dmv": 91, "answer": 93, "change": 95, "refused": 99, "liked": 101, "stranger": 104, "crosswalk": 107,
    "pounded": 109, "car1": 112, "either": 113, "notPlates": 118, "six": 121, "twoThousand": 126, "notices": 130,
    "landed": 131, "mailbox": 134, "cars": 136, "seen": 140, "answered": 142, "formLetter": 147, "here": 149,
    "police": 153, "ticketed": 154, "noPlate2": 158, "wrote2": 161, "plateBox": 166, "noPlate3": 168, "fine": 172,
    "unpaid2": 174, "computer": 176, "searched": 177, "noPlate4": 179, "found": 182, "oneCar": 184, "his": 186,
    "years": 189, "dmv2": 192, "police2": 194, "none1": 197, "official": 201, "sighed": 202, "hope": 204, "none2": 208,
    "kept": 210, "changed": 215,
}
# Measured on the waveform of audio/voiceover.wav (2026-11-26 take, rebuilt with the earlier cut): the transcriber
# gives "His." zero length at 44.42 s, joined to "about". "His" is 44.38 to 44.56 s and "about" starts 44.62 s.
# Applied with --real only; delete these if the narration is ever remade.
REAL_FIX = {"W": {"his": 44.38}, "CUT": {"s9": 44.59}}
CUT = {"s2": 14, "s3": 56, "s4": 87, "s5": 98, "s6": 120, "s7": 149, "s8": 170, "s9": 187, "s10": 209}


def align(words):
    """Script word i -> (start, end) in the take. The transcriber writes numbers as digits ("2 ,500") and can split
    or join words ("ticketed" -> "take it at"); difflib matches the rest, and an unmatched run of script words is
    spread evenly over the time of the transcript words it stands against."""
    import difflib, re
    norm = lambda x: re.sub(r"[^a-z0-9]", "", x.lower())
    a = [norm(w) for w in WORDS]
    tw = [(w.get("w") or w.get("word") or w.get("text") or "", w.get("s", w.get("start")), w.get("e", w.get("end"))) for w in words]
    b = [norm(w[0]) for w in tw]
    start, end = [None] * len(a), [None] * len(a)
    for op, i0, i1, j0, j1 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "equal" or (op == "replace" and i1 - i0 == j1 - j0):
            for k in range(i1 - i0):
                start[i0 + k], end[i0 + k] = tw[j0 + k][1], tw[j0 + k][2]
        elif op in ("replace", "delete"):
            t0 = tw[j0][1] if j0 < len(tw) and j1 > j0 else (tw[j0 - 1][2] if j0 > 0 else 0.0)
            t1 = tw[j1 - 1][2] if j1 > j0 else t0
            n = i1 - i0
            for k in range(n):
                start[i0 + k] = t0 + (t1 - t0) * k / n
                end[i0 + k] = t0 + (t1 - t0) * (k + 1) / n
            print("spread", WORDS[i0:i1], "over", [w[0] for w in tw[j0:j1]])
        elif op == "insert":
            print("extra in the take:", [w[0] for w in tw[j0:j1]])
    return start, end


def main():
    real = "--real" in sys.argv
    tj = json.load(open(HERE / "timing.json", encoding="utf8"))
    if real:
        st = json.load(open(HERE / "sentence_times.json", encoding="utf8"))
        start, end = align(st["words"])
    else:
        d = 60 / 218
        start = [i * d for i in range(len(WORDS))]
        end = [(i + 0.1) * d for i in range(len(WORDS))]  # so a cut falls about 0.12 s before the next sentence
        tj["frames"] = round((len(WORDS) / 218 * 60 + 0.5) * 30)
    tj["W"] = {k: round(start[i], 2) for k, i in W.items()}
    cut = {"s1": 0}
    for k, i in CUT.items():
        cut[k] = round((end[i - 1] + start[i]) / 2, 2)  # the middle of the gap before the sentence
    if real:
        tj["W"].update(REAL_FIX["W"])
        cut.update(REAL_FIX["CUT"])
    cut["end"] = round(tj["frames"] / tj["fps"], 3)
    tj["CUT"] = cut
    json.dump(tj, open(HERE / "timing.json", "w", encoding="utf8"), indent=2)
    for k, i in W.items():
        print(f"{k:14s} {i:4d} {WORDS[i]:12s} {tj['W'][k]:6.2f}")
    print(cut)


if __name__ == "__main__":
    main()

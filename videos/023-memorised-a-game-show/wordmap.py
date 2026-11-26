"""Fill timing.json's W and CUT for 023 from word positions in voiceover.txt.
Phase 1 (no narration yet): every word at index * 60 / 218 s (218 wpm, first word at 0.0).
Phase 2: python videos/023-memorised-a-game-show/wordmap.py --real   reads sentence_times.json's word times instead.
W keys are tied to word numbers (0-based, in voiceover.txt); CUT keys to the first word of the sentence they open
(the cut falls just before it, in the gap after the previous sentence)."""
import json, sys, pathlib

HERE = pathlib.Path(__file__).parent
WORDS = open(HERE / "voiceover.txt", encoding="utf8").read().split()

W = {  # name: word number (0-based, in voiceover.txt)
    "pressed": 3, "twentyNine": 8, "row": 12, "money": 16, "every": 17,
    "y1983": 22, "cbs": 23, "pressYourLuck": 25, "lights": 28, "jumped": 29, "board": 33, "press": 34, "button": 36,
    "stops": 39, "win": 42, "cash": 43, "cartoon": 46, "whammy": 47, "steals": 48, "everything": 49,
    "creator": 52, "asked": 53, "patterns": 57, "gave": 59, "five": 61, "warned": 63, "memorise": 67, "network": 70,
    "scoffed": 72, "weShould": 73, "lucky": 77, "viewers": 80, "care": 82, "much": 84,
    "ohio": 86, "michael": 87, "drove": 89, "truck": 92, "winter": 95, "outOfWork": 98, "work": 100,
    "bought": 103, "vcr": 105, "taped": 107, "show": 109, "played": 111, "back": 113, "pause1": 114, "play": 115, "pause2": 116,
    "may": 118, "y1984": 119, "flew": 121, "hollywood": 123, "firstSpin": 126, "hitWhammy": 129, "whammy2": 131,
    "round": 134, "square4": 138, "four": 139, "square8": 141, "eight": 142, "twentyNine2": 143, "row2": 147,
    "halfHour": 149, "taping": 150, "onAndOn": 152,
    "control": 157, "creator2": 160, "doneIt": 162, "boss": 167, "wrong": 172, "won": 174, "hundred": 176, "dollars": 180,
    "trick": 184, "lights2": 186, "never": 188, "random": 189, "fiveFixed": 193, "paths": 195, "twoSquares": 197,
    "always": 199, "paid": 200, "cash2": 201, "anotherSpin": 203, "knew": 207, "press2": 210,
    "lawyers": 212, "hunted": 213, "rule": 217, "wasnt": 219, "one": 220,
    "never2": 222, "pressedLuck": 223, "luck": 225, "memorised": 227, "it": 228,
}
# The cut before each sentence that opens a new place visit: key -> first word of that sentence.
CUT = {"s2": 19, "s3": 50, "s4": 85, "s5": 101, "s6": 117, "s7": 155, "s8": 181, "s9": 211, "s10": 221}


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
    cut["end"] = round(tj["frames"] / tj["fps"], 3)
    tj["CUT"] = cut
    json.dump(tj, open(HERE / "timing.json", "w", encoding="utf8"), indent=2)
    for k, i in W.items():
        print(f"{k:14s} {i:4d} {WORDS[i]:12s} {tj['W'][k]:6.2f}")
    print(cut)


if __name__ == "__main__":
    main()

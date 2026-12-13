"""Captions for one video: the word captions drawn into the picture, plus the .srt to upload.

    python engine/tools/captions.py 005-missing-bullet-holes            (from the workspace root; render.mjs runs it)
    python engine/tools/captions.py 005-missing-bullet-holes --srt-only

Reads   voiceover.txt (the approved words, exact spelling) and sentence_times.json (word times from narrate.py).
Writes  out/captions.en.srt          one cue per sentence, for YouTube's caption upload
        out/.build/captions.json     the caption groups (text, start, end) and their style, in pixels of the frame
Nothing is burned here: the WebGPU renderer (src/gpu/page.js) draws each frame's caption on the card as it encodes the
frame (2026-11-28), so the video is encoded once, on the graphics card; there is no processor re-encode.

The style is the Glossy Toy house style: Poppins ExtraBold, sentence case with punctuation kept, 1 to 2 words,
white with a black outline, centred 69% down, no pop (research/SegmentZero/style-study.md, F). The numbers are the
ones the earlier libass burn drew, measured on 027 (a 63.5 px Poppins em, 6 px outline, 4 px shadow at 53% black).
"""
import argparse
import difflib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
NL = chr(10)  # files are written with plain newlines
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())

STYLES = {
    "ricks": {"font": "Poppins ExtraBold", "fonts_dir": ROOT / "engine/public/fonts", "max_words": 2, "max_chars": 12},
    "toy": {"font": "Poppins ExtraBold", "fonts_dir": ROOT / "engine/public/fonts", "max_words": 2, "max_chars": 13},
}


def align(script, heard):
    """Give every approved word a (start, end) time. script: the words of voiceover.txt; heard: [{w, s, e}] from the
    transcriber. Words the transcriber wrote differently ("270,000" for "two hundred and seventy thousand") share the
    gap between their neighbours by length. Returns [(word, start, end)]."""
    sm = difflib.SequenceMatcher(None, [norm(w) for w in script], [norm(w["w"]) for w in heard], autojunk=False)
    times = [None] * len(script)
    for b in sm.get_matching_blocks():
        for k in range(b.size):
            times[b.a + k] = (heard[b.b + k]["s"], heard[b.b + k]["e"])
    i = 0
    while i < len(script):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(script) and times[j] is None:
            j += 1
        t0 = times[i - 1][1] if i > 0 else 0.0
        t1 = times[j][0] if j < len(script) else heard[-1]["e"]
        span, total = max(0.05, t1 - t0), sum(len(w) for w in script[i:j])
        acc = t0
        for k in range(i, j):
            d = span * len(script[k]) / total
            times[k] = (acc, acc + d)
            acc += d
        i = j
    return [(w, s, e) for w, (s, e) in zip(script, times)]


def aligned_words(vdir):
    script = (vdir / "voiceover.txt").read_text(encoding="utf-8").split()
    heard = json.loads((vdir / "sentence_times.json").read_text(encoding="utf-8"))["words"]
    return align(script, heard)


def groups(words, max_words=3, max_chars=15, gap=0.35, min_dur=0.3):
    """Split timed words into caption groups: a few words at a time, broken at punctuation and pauses."""
    out, cur = [], []
    for w, s, e in words:
        # keep names together ("Chat Moss", "Francis Giles", "George Stephenson")
        name_pair = cur and w[:1].isupper() and cur[-1][0][:1].isupper() and not re.search(r"[.,!?;:]$", cur[-1][0])
        full = len(cur) >= max_words or sum(len(x[0]) + 1 for x in cur) + len(w) > max_chars
        if cur and ((full and not (name_pair and len(cur) < max_words + 1)) or s - cur[-1][2] > gap):
            out.append(cur)
            cur = []
        cur.append((w, s, e))
        if re.search(r"[.,!?;:]$", w):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    # a group that would flash for less than min_dur joins the next one (or the previous one at a sentence end)
    merged, i = [], 0
    while i < len(out):
        g = out[i]
        nxt = out[i + 1][0][1] if i + 1 < len(out) else g[-1][2] + 0.6
        if nxt - g[0][1] < min_dur and i + 1 < len(out) and len(g) + len(out[i + 1]) <= max_words + 1:
            out[i + 1] = g + out[i + 1]
        elif nxt - g[0][1] < min_dur and merged and len(merged[-1]) + len(g) <= max_words + 1:
            merged[-1] = merged[-1] + g
        else:
            merged.append(g)
        i += 1
    return merged


def ts_ass(t):
    t = max(0.0, t)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def ts_srt(t):
    ms = int(round(max(0.0, t) * 1000))
    return f"{ms // 3600000:02d}:{ms % 3600000 // 60000:02d}:{ms % 60000 // 1000:02d},{ms % 1000:03d}"


def cap_style(look, w, h):
    """The caption style for a look and a frame size, in pixels: what the renderer draws with."""
    if look not in STYLES:
        raise ValueError(f"unknown look {look!r}")
    # measured against the earlier libass burn of 027 (2026-11-28): a 63.5 px em with its baseline 69.5% down puts the
    # words at the same size and place (the glyph band centred about 69% down)
    em = h * (0.038 if look == "ricks" else 0.0331)
    baseline = h * (0.705 if look == "ricks" else 0.695)
    return {"font": f"800 {em:.2f}px Poppins", "x": w / 2, "baseline": baseline, "maxWidth": w - 80,
            "outline": h * (8 if look == "ricks" else 6) / 1920, "shadow": h * 4 / 1920, "shadowColor": "rgba(0,0,0,0.53)", "fill": "#ffffff", "stroke": "#000000"}


def cap_json(gs, look, w, h, fps):
    """The caption groups with their times (start, end in seconds, rounded to 1/100 s as the old burn was) and style."""
    caps = []
    for i, g in enumerate(gs):
        start = g[0][1]
        nxt = gs[i + 1][0][1] if i + 1 < len(gs) else g[-1][2] + 0.6
        end = min(nxt, g[-1][2] + 0.6)
        caps.append({"text": " ".join(x for x, _, _ in g), "s": round(max(0.0, start), 2), "e": round(max(0.0, end), 2)})
    return {"w": w, "h": h, "fps": fps, "style": cap_style(look, w, h), "caps": caps}


def srt_text(words):
    cues, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.!?]$", w[0]):
            cues.append(cur)
            cur = []
    if cur:
        cues.append(cur)
    return "\n".join(f"{i}\n{ts_srt(c[0][1])} --> {ts_srt(c[-1][2] + 0.25)}\n{' '.join(x[0] for x in c)}\n" for i, c in enumerate(cues, 1))


def look_of(w):
    return "toy"  # the one look


def timed_lines(path, words, fps, frames):
    """An optional line per SRT cue, with | separating the in-picture groups."""
    groups_out, cues, i = [], [], 0
    for line in path.read_text(encoding="utf8").splitlines():
        if not line.strip():
            continue
        first = i
        for phrase in line.split("|"):
            tokens = phrase.split()
            g = words[i:i + len(tokens)]
            if not tokens or [w[0] for w in g] != tokens:
                raise ValueError(f"{path}: mismatch at word {i + 1} ({phrase})")
            groups_out.append(g)
            i += len(g)
        end = min(words[i-1][2] + .16, words[i][1] if i < len(words) else frames / fps)
        text = " ".join(w[0] for w in words[first:i])
        cues.append(f"{len(cues)+1}\n{ts_srt(words[first][1])} --> {ts_srt(end)}\n{text}\n")
    if i != len(words):
        raise ValueError(f"{path}: expected {len(words)} words, got {i}")
    return groups_out, "\n".join(cues)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--srt-only", action="store_true")
    a = ap.parse_args()
    vdir = ROOT / "videos" / a.video
    out, build = vdir / "out", vdir / "out/.build"
    build.mkdir(parents=True, exist_ok=True)
    words = aligned_words(vdir)
    manual = vdir / "caption-lines.txt"
    if manual.exists():
        timing = json.loads((vdir / "timing.json").read_text(encoding="utf8"))
        gs, srt = timed_lines(manual, words, timing["fps"], timing["frames"])
    else:
        srt = srt_text(words)
    (out / "captions.en.srt").write_text(srt, encoding="utf-8", newline=NL)
    print(f"{len(words)} words; wrote out/captions.en.srt")
    if a.srt_only:
        return
    timing = json.loads((vdir / "timing.json").read_text(encoding="utf-8"))
    w, h = 1080, 1920  # (the one frame size: engine/src/kit/stage/toy.js)
    config = vdir / "style.json"
    ricks = config.exists() and json.loads(config.read_text(encoding="utf8")).get("style") == "ricks"
    look = "ricks" if ricks else look_of(w)
    st = STYLES[look]
    if not manual.exists():
        gs = groups(words, max_words=st["max_words"], max_chars=st["max_chars"], min_dur=0.18 if ricks else 0.3)
    data = cap_json(gs, look, w, h, timing["fps"])
    if manual.exists():
        fps = timing["fps"]
        for i, cap in enumerate(data["caps"]):
            cap["s"] = round(gs[i][0][1] * fps) / fps
            cap["e"] = round(gs[i+1][0][1] * fps) / fps if i+1 < len(gs) else timing["frames"] / fps
    (build / "captions.json").write_text(json.dumps(data, indent=1), encoding="utf-8", newline=NL)
    print(f"{len(gs)} caption groups ({look} style); wrote out/.build/captions.json (the renderer draws them)")


if __name__ == "__main__":
    main()

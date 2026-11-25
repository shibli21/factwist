"""Captions for one video: burned-in word captions plus the .srt to upload.

    python engine/tools/captions.py 005-missing-bullet-holes            (from the workspace root; render.mjs runs it)
    python engine/tools/captions.py 005-missing-bullet-holes --srt-only

Reads   voiceover.txt (the approved words, exact spelling) and sentence_times.json (word times from narrate.py).
Writes  out/captions.en.srt          one cue per sentence, for YouTube's caption upload
        out/.build/captions.ass      the burned-in captions
        out/.build/captioned.mp4     out/.build/silent.mp4 (the bare render) with the captions burned in
Never touches out/silent or out/final in place, so running it twice cannot burn the captions twice.

The style follows the picture's size (the look sets it):
  Glossy Toy (1080 wide and up)  Poppins ExtraBold, sentence case with punctuation kept, 1 to 2 words, white with a
                                 black outline, centred 69% down, no pop (research/SegmentZero/style-study.md, F)
  Painted Cel (720x1280)         Archivo Black, 1 to 3 words, white with a #2b232c outline, 67% down, a small pop
"""
import argparse
import difflib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())

STYLES = {
    "toy": {"font": "Poppins ExtraBold", "fonts_dir": ROOT / "engine/public/fonts", "max_words": 2, "max_chars": 13},
    "painted": {"font": "Archivo Black", "fonts_dir": ROOT / ".claude/skills/directing-stickman-videos/assets/fonts", "max_words": 3, "max_chars": 15},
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


def ass_style(look, w, h):
    """The [V4+ Styles] line and how each caption's text is written, for a look and a picture size."""
    if look == "toy":
        size = round(h * 0.0584)  # libass sizes by line height (1.4 em for Poppins): ascender comes out about 3.1% of the frame height
        margin = round(h * 0.31 - size * 0.45)  # the middle of the glyph band sits 69% down
        line = f"Style: Cap,Poppins ExtraBold,{size},&H00FFFFFF,&H00FFFFFF,&H00000000,&H78000000,0,0,0,0,100,100,0,0,1,{h * 6 / 1920:.1f},{h * 4 / 1920:.1f},2,40,40,{margin},1"
        return line, lambda g: " ".join(x for x, _, _ in g)
    ink = "&H002C232B"  # #2b232c as ASS BGR
    line = f"Style: Cap,Archivo Black,64,&H00FFFFFF,&H00FFFFFF,{ink},&H8C2C232B,0,0,0,0,100,100,0,0,1,5.5,3,2,40,40,{round(h * 0.33)},1"
    return line, lambda g: "{\\fscx78\\fscy78\\t(0,90,\\fscx100\\fscy100)}" + " ".join(x for x, _, _ in g).rstrip(".,;:")


def ass_text(gs, look, w, h):
    style, text = ass_style(look, w, h)
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {w}
PlayResY: {h}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
{style}

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = []
    for i, g in enumerate(gs):
        start = g[0][1]
        nxt = gs[i + 1][0][1] if i + 1 < len(gs) else g[-1][2] + 0.6
        end = min(nxt, g[-1][2] + 0.6)
        lines.append(f"Dialogue: 0,{ts_ass(start)},{ts_ass(end)},Cap,,0,0,0,,{text(g)}")
    return head + "\n".join(lines) + "\n"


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


def size_of(video):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(video)],
                         capture_output=True, text=True, check=True).stdout
    return tuple(int(x) for x in out.strip().strip(",").split(",")[:2])


def look_of(w):
    return "toy" if w >= 1080 else "painted"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--srt-only", action="store_true")
    a = ap.parse_args()
    vdir = ROOT / "videos" / a.video
    out, build = vdir / "out", vdir / "out/.build"
    build.mkdir(parents=True, exist_ok=True)
    src = build / "silent.mp4"
    if not a.srt_only and not src.exists():
        sys.exit("No out/.build/silent.mp4 to burn into: render first (engine/tools/render.mjs). "
                 "An existing out/final.mp4 already has its captions; --srt-only rewrites just the .srt.")
    words = aligned_words(vdir)
    (out / "captions.en.srt").write_text(srt_text(words), encoding="utf-8")
    print(f"{len(words)} words; wrote out/captions.en.srt")
    if a.srt_only:
        return
    w, h = size_of(src)
    look = look_of(w)
    st = STYLES[look]
    gs = groups(words, max_words=st["max_words"], max_chars=st["max_chars"])
    (build / "captions.ass").write_text(ass_text(gs, look, w, h), encoding="utf-8")
    fonts = os.path.relpath(st["fonts_dir"], build).replace("\\", "/")
    tmp = build / "captioned.tmp.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src.name, "-vf", f"subtitles=captions.ass:fontsdir={fonts}",
                    "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "copy", tmp.name], cwd=build, check=True)
    tmp.replace(build / "captioned.mp4")
    print(f"{len(gs)} caption groups ({look} style); burned into out/.build/captioned.mp4")


if __name__ == "__main__":
    main()

"""Captions for one video: burned-in Ricks Clips-style word captions plus the .srt to upload.

    python engine/tools/captions.py 004-chat-moss            (from the workspace root)
    python engine/tools/captions.py 004-chat-moss --srt-only

Reads   voiceover.txt (the approved words, exact spelling) and sentence_times.json (word times from narrate.py).
Writes  out/captions.ass   1 to 3 words at a time, Archivo Black, white with a #2b232c outline, lower-centre (67% down)
        out/captions.en.srt   one cue per sentence, for YouTube's caption upload
Style   a video whose video.js says `look: 'toy'` gets the Glossy Toy captions instead: Poppins ExtraBold, sentence
        case with the sentence's punctuation kept, 1 to 2 words, white with a black outline, centred 69% down, no pop.
Burns   the .ass into out/silent.mp4 if it exists (render.mjs runs this before sounds.py), otherwise into out/final.mp4,
        keeping its audio. Re-running on a final.mp4 that already has captions would burn them twice, so render first.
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
FONTS = ROOT / ".claude/skills/directing-stickman-videos/assets/fonts"
FONTS_TOY = ROOT / "engine/public/fonts"
W, H = 720, 1280
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())


def aligned_words(vdir):
    script = (vdir / "voiceover.txt").read_text(encoding="utf-8").split()
    heard = json.loads((vdir / "sentence_times.json").read_text(encoding="utf-8"))["words"]
    sm = difflib.SequenceMatcher(None, [norm(w) for w in script], [norm(w["w"]) for w in heard], autojunk=False)
    times = [None] * len(script)
    for b in sm.get_matching_blocks():
        for k in range(b.size):
            times[b.a + k] = (heard[b.b + k]["s"], heard[b.b + k]["e"])
    # words the transcriber wrote differently ("270,000" for "two hundred and seventy thousand") share the gap by length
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


def groups(words, max_words=3, max_chars=15, gap=0.35, min_dur=0.3):
    out, cur = [], []
    for k, (w, s, e) in enumerate(words):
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


def write_ass_toy(path, gs, w, h):
    """Glossy Toy captions (measured on the target, research/SegmentZero/style-study.md section F)."""
    size = round(h * 0.0584)  # libass sizes by line height (1.4 em for Poppins): ascender comes out about 3.1% of the frame height
    margin = round(h * 0.31 - size * 0.45)  # the middle of the glyph band sits 69% down
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {w}
PlayResY: {h}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Poppins ExtraBold,{size},&H00FFFFFF,&H00FFFFFF,&H00000000,&H78000000,0,0,0,0,100,100,0,0,1,{h * 6 / 1920:.1f},{h * 4 / 1920:.1f},2,40,40,{margin},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = []
    for i, g in enumerate(gs):
        start = g[0][1]
        nxt = gs[i + 1][0][1] if i + 1 < len(gs) else g[-1][2] + 0.6
        end = min(nxt, g[-1][2] + 0.6)
        lines.append(f"Dialogue: 0,{ts_ass(start)},{ts_ass(end)},Cap,,0,0,0,,{' '.join(x for x, _, _ in g)}")
    path.write_text(head + "\n".join(lines) + "\n", encoding="utf-8")


def write_ass(path, gs, size=64):
    ink = "&H002C232B"  # #2b232c as ASS BGR
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Archivo Black,{size},&H00FFFFFF,&H00FFFFFF,{ink},&H8C2C232B,0,0,0,0,100,100,0,0,1,5.5,3,2,40,40,{round(H * 0.33)},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = []
    for i, g in enumerate(gs):
        start = g[0][1]
        nxt = gs[i + 1][0][1] if i + 1 < len(gs) else g[-1][2] + 0.6
        end = min(nxt, g[-1][2] + 0.6)
        text = " ".join(w for w, _, _ in g).rstrip(".,;:")
        lines.append(f"Dialogue: 0,{ts_ass(start)},{ts_ass(end)},Cap,,0,0,0,,{{\\fscx78\\fscy78\\t(0,90,\\fscx100\\fscy100)}}{text}")
    path.write_text(head + "\n".join(lines) + "\n", encoding="utf-8")


def write_srt(path, words):
    cues, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.!?]$", w[0]):
            cues.append(cur)
            cur = []
    if cur:
        cues.append(cur)
    out = [f"{i}\n{ts_srt(c[0][1])} --> {ts_srt(c[-1][2] + 0.25)}\n{' '.join(x[0] for x in c)}\n" for i, c in enumerate(cues, 1)]
    path.write_text("\n".join(out), encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--srt-only", action="store_true")
    a = ap.parse_args()
    vdir = ROOT / "videos" / a.video
    out = vdir / "out"
    out.mkdir(exist_ok=True)
    words = aligned_words(vdir)
    toy = bool(re.search(r"look:\s*['\"]toy['\"]", (vdir / "video.js").read_text(encoding="utf-8")))
    src = out / "silent.mp4" if (out / "silent.mp4").exists() else out / "final.mp4"
    if toy:
        w, h = 1080, 1920
        if src.exists():
            w, h = (int(x) for x in subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(src)], capture_output=True, text=True, check=True).stdout.strip().split(",")[:2])
        gs = groups(words, max_words=2, max_chars=13)
        write_ass_toy(out / "captions.ass", gs, w, h)
    else:
        gs = groups(words)
        write_ass(out / "captions.ass", gs)
    write_srt(out / "captions.en.srt", words)
    print(f"{len(words)} words in {len(gs)} caption groups; wrote out/captions.ass and out/captions.en.srt")
    if a.srt_only:
        return
    if not src.exists():
        sys.exit("Nothing to burn into: render first")
    tmp = out / "captioned.tmp.mp4"
    fonts = os.path.relpath(FONTS_TOY if toy else FONTS, out).replace("\\", "/")
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", src.name, "-vf", f"subtitles=captions.ass:fontsdir={fonts}",
           "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "copy", tmp.name]
    subprocess.run(cmd, cwd=out, check=True)
    tmp.replace(src)
    print(f"burned captions into out/{src.name}")


if __name__ == "__main__":
    main()

"""Narration for one video: generate it once, bring it to the house pace, and time every sentence.

    python engine/tools/narrate.py 002-wrong-armour            (from the workspace root)
    python engine/tools/narrate.py 002-wrong-armour --voice Puck --wps 3.4

Reads   videos/<name>/voiceover.txt   (the approved script, exact words only)
Writes  audio/voiceover.raw.wav       the voice as generated (one Gemini request; skipped if the file exists)
        audio/voiceover.wav           the same voice sped up to about --wps words a second, pitch kept
        sentence_times.json           start and end of every sentence and word in audio/voiceover.wav
Then prints the sentence times and suggested shot cuts. Run it again after the user supplies their own
audio/voiceover.raw.wav and it will only re-pace and re-time; it never overwrites the raw take.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TTS = ROOT / ".claude/skills/directing-stickman-videos/scripts/gemini-tts.mjs"


def transcribe(wav):
    from faster_whisper import WhisperModel
    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    segments, _ = model.transcribe(str(wav), word_timestamps=True)
    words = [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segments for w in s.words]
    sentences, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.!?]$", w["w"]):
            sentences.append({"text": " ".join(x["w"] for x in cur), "start": cur[0]["s"], "end": cur[-1]["e"]})
            cur = []
    if cur:
        sentences.append({"text": " ".join(x["w"] for x in cur), "start": cur[0]["s"], "end": cur[-1]["e"]})
    return {"sentences": sentences, "words": words}


def duration(wav):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--voice", default="Puck")
    ap.add_argument("--wps", type=float, default=3.4, help="target words a second; 0 keeps the natural pace")
    a = ap.parse_args()
    vdir = ROOT / "videos" / a.video
    text = vdir / "voiceover.txt"
    if not text.exists():
        sys.exit(f"Missing {text}")
    audio = vdir / "audio"
    audio.mkdir(exist_ok=True)
    raw, final = audio / "voiceover.raw.wav", audio / "voiceover.wav"

    if raw.exists():
        print(f"Using existing {raw.name}; no narration request made")
    else:
        subprocess.run(["node", str(TTS), "--text", str(text), "--output", str(raw), "--model", "gemini-3.8-flash-tts",
                        "--voice", a.voice, "--allow-network"], check=True)

    n_words = len(text.read_text(encoding="utf-8").split())
    t = transcribe(raw)
    spoken = t["words"][-1]["e"] - t["words"][0]["s"]
    natural = n_words / spoken
    factor = 1.0 if not a.wps else max(1.0, min(1.3, a.wps / natural))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"atempo={factor:.4f}", "-ar", "48000", "-ac", "1", str(final)], check=True)
    t = transcribe(final)
    (vdir / "sentence_times.json").write_text(json.dumps(t, indent=1), encoding="utf-8")

    s = t["sentences"]
    end = duration(final)
    cuts = [0.0] + [round((s[i]["end"] + s[i + 1]["start"]) / 2, 2) for i in range(len(s) - 1)] + [round(end + 0.5, 2)]
    print(f"\n{n_words} words. Natural pace {natural:.2f} words a second; sped up x{factor:.2f} to {n_words / (spoken / factor):.2f}.")
    print(f"Narration length {end:.2f} s. Video length = narration + 0.5 s = {end + 0.5:.2f} s = {round((end + 0.5) * 30)} frames at 30 fps.\n")
    for x in s:
        print(f"{x['start']:6.2f} - {x['end']:6.2f}  {x['text']}")
    print("\nSuggested cut times, one per sentence gap (merge sentences that share a shot):")
    print(cuts)


if __name__ == "__main__":
    main()

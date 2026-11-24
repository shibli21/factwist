"""Narration for one video: generate it once at the house pace, and time every sentence.

    python engine/tools/narrate.py 005-next-video                 (from the workspace root)
    python engine/tools/narrate.py 005-next-video --speed 1.09 --wpm 185

The house pace is about 185 words a minute, measured as words / time from first to last word.
ElevenLabs is asked to speak at that pace itself (voice_settings.speed, 0.7-1.2); the audio is NOT
sped up afterwards unless the take comes back clearly slower than the target (fallback only).

Reads   videos/<name>/voiceover.txt   (the approved script, exact words only)
Writes  audio/voiceover.raw.wav       the voice as generated (one ElevenLabs request; skipped if the file exists)
        audio/voiceover.wav           the raw take, or a pitch-kept speed-up to --wpm if the take was too slow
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
GEMINI_TTS = ROOT / ".claude/skills/directing-stickman-videos/scripts/gemini-tts.mjs"
DEFAULT_VOICE = "yl2ZDV1MzN4HbQJbMihG"  # Alex - Upbeat, Energetic and Clear: https://elevenlabs.io/voices/yl2ZDV1MzN4HbQJbMihG
DEFAULT_MODEL = "eleven_multilingual_v2"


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
    ap.add_argument("--provider", choices=["elevenlabs", "gemini"], default="elevenlabs")
    ap.add_argument("--voice", default=DEFAULT_VOICE)
    ap.add_argument("--model", default=DEFAULT_MODEL)
    ap.add_argument("--speed", type=float, default=1.09, help="ElevenLabs voice_settings.speed (0.7-1.2)")
    ap.add_argument("--wpm", type=float, default=185, help="house pace in words a minute; 0 never speeds up")
    ap.add_argument("--slack", type=float, default=0.05, help="speed up only if the take is this much slower than --wpm")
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
    elif a.provider == "elevenlabs":
        raw_mp3 = audio / "voiceover.raw.mp3"
        script_text = text.read_text(encoding="utf-8").strip()
        subprocess.run([
            "elevenlabs", "text-to-speech", "convert",
            "--voice-id", a.voice,
            "--text", script_text,
            "--model-id", a.model,
            "--voice-settings.speed", str(a.speed),
            "--output-format", "mp3_44100_128",
            "--output", str(raw_mp3),
        ], check=True)
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-i", str(raw_mp3),
            "-ar", "48000", "-ac", "1", str(raw),
        ], check=True)
        raw_mp3.unlink(missing_ok=True)
    else:
        subprocess.run(["node", str(GEMINI_TTS), "--text", str(text), "--output", str(raw), "--model", "gemini-3.8-flash-tts",
                        "--voice", a.voice, "--allow-network"], check=True)

    n_words = len(text.read_text(encoding="utf-8").split())
    t = transcribe(raw)
    spoken = t["words"][-1]["e"] - t["words"][0]["s"]
    natural = n_words / spoken
    target = a.wpm / 60
    factor = 1.0
    if a.wpm and natural < target * (1 - a.slack):
        factor = min(1.3, target / natural)  # fallback: the take was too slow
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"atempo={factor:.4f}", "-ar", "48000", "-ac", "1", str(final)], check=True)
    t = transcribe(final)
    (vdir / "sentence_times.json").write_text(json.dumps(t, indent=1), encoding="utf-8")

    s = t["sentences"]
    end = duration(final)
    cuts = [0.0] + [round((s[i]["end"] + s[i + 1]["start"]) / 2, 2) for i in range(len(s) - 1)] + [round(end + 0.5, 2)]
    print(f"\n{n_words} words. Take pace {natural * 60:.0f} wpm; " + ("kept as generated." if factor == 1.0 else f"too slow, sped up x{factor:.3f} to {natural * factor * 60:.0f} wpm."))
    print(f"Narration length {end:.2f} s. Video length = narration + 0.5 s = {end + 0.5:.2f} s = {round((end + 0.5) * 30)} frames at 30 fps.\n")
    for x in s:
        print(f"{x['start']:6.2f} - {x['end']:6.2f}  {x['text']}")
    print("\nSuggested cut times, one per sentence gap (merge sentences that share a shot):")
    print(cuts)


if __name__ == "__main__":
    main()

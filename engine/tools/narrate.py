"""Narration for one video: generate it once in the channel voice, and time every sentence.

    python engine/tools/narrate.py 016-next-video                    (from the workspace root; default preset)
    python engine/tools/narrate.py 016-next-video --preset achird    (the backup style)
    python engine/tools/narrate.py 008-rat-tails --version v2        (voiceover.v2.txt -> audio/voiceover.v2.wav)

New projects select ElevenLabs Alex with the channel's audition B settings.
An explicit --preset wins. Existing raw takes keep their saved settings.
Projects without style.json use the fallback preset in voices.json.

Reads   videos/<name>/voiceover.txt   (the approved script, exact words only)
Writes  audio/voiceover.raw.wav       the voice as generated (one request; skipped if the file exists)
        audio/voiceover.wav           the finished narration, rebuilt from the raw take every run
        audio/voiceover.request.txt   the exact text sent (gemini presets)
        audio/voiceover.preset.json   the preset used, so the same audio can be rebuilt later
        sentence_times.json           start and end of every sentence and word in audio/voiceover.wav
        timing.json                   its fps and frames set to the narration length + 0.5 s (W and CUT are kept)
With --version vN every file name gets .vN (voiceover.vN.txt, sentence_times.vN.json) and timing.json is
left alone. Gemini takes are not byte-for-byte repeatable, so keep the raw take: running this again with
it present makes no request and rebuilds the same voiceover.wav.
"""
import argparse
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
GEMINI_TTS = ROOT / ".claude/skills/directing-stickman-videos/scripts/gemini-tts.mjs"
VOICES = Path(__file__).resolve().parent / "voices.json"


def load_preset(name=None):
    cfg = json.loads(VOICES.read_text(encoding="utf-8"))
    name = name or cfg["default"]
    if name not in cfg["presets"]:
        sys.exit(f"Unknown preset {name}; known: {', '.join(cfg['presets'])}")
    return name, cfg["presets"][name]


def transcribe(wav):
    from faster_whisper import WhisperModel
    import numpy as np
    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    # decode with ffmpeg ourselves (16 kHz mono float), so the transcriber does not depend on PyAV's version
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(wav), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    segments, _ = model.transcribe(np.frombuffer(pcm, dtype=np.float32), word_timestamps=True)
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


def norm(text):
    return re.findall(r"[a-z0-9']+", text.lower())


def story_start(words, script, direction="", n=5):
    """Time (s) where the script's first words begin in a transcript that may open with the spoken direction.

    words: [{"w", "s", "e"}]. Every window of n transcript words that matches the script's first n words well
    (ratio 0.6 or more) is a candidate start. Gemini speaks all of the direction, only its last words ("only the
    story"), none of it, or even the first sentence, then the direction, then the whole script; so the candidate
    whose following words best match the WHOLE script wins (the earliest on a tie). `direction` is kept for callers."""
    heard = [(norm(w["w"]) or [""])[0] for w in words]
    full = norm(script)
    want = full[:n]
    first, cands = 0.0, []
    for i in range(0, max(0, len(heard) - n) + 1):
        r = difflib.SequenceMatcher(None, want, heard[i:i + n]).ratio()
        first = max(first, r)
        if r >= 0.6:
            cands.append(i)
    if not cands:
        raise ValueError(f"could not find the script's opening words (best match {first:.2f})")
    score = lambda i: difflib.SequenceMatcher(None, full, heard[i:i + len(full) + 10], autojunk=False).ratio()
    at = max(cands, key=lambda i: (round(score(i), 3), -i))
    return max(0.0, words[at]["s"] - 0.05)


def pace_factor(n_words, spoken, wpm=185, slack=0.05, max_wpm=0):
    """How much to change the take's tempo: 1.0 unless it is more than `slack` slower than `wpm` (then sped up, at most
    x1.3), or faster than `max_wpm` (then slowed to it, at most to x0.8). max_wpm 0 never slows down."""
    natural = n_words / spoken
    target = wpm / 60
    if wpm and natural < target * (1 - slack):
        return min(1.3, target / natural)
    if max_wpm and natural > max_wpm / 60:
        return max(0.8, max_wpm / 60 / natural)
    return 1.0


LEAD_OUT, LOOP_LEAD_OUT = 0.5, 0.1  # seconds after the last word; a looping video ends right after it


def lead_out(t):
    """Seconds after the last word: timing.json's "tail" (new videos: 0.3, the Ricks Clips study), else 0.1 for a
    loop, else 0.5 (videos made before 2026-12-05 have no "tail" and keep their length)."""
    if "tail" in t:
        return float(t["tail"])
    return LOOP_LEAD_OUT if t.get("loop") else LEAD_OUT



def frames_for(narration_s, fps=30, lead_out=LEAD_OUT):
    """Video length in frames: the narration plus the lead-out (half a second, or 0.1 s for a looping video)."""
    return round((narration_s + lead_out) * fps)


def set_length(vdir, narration_s):
    """Write fps and frames into timing.json, keeping its W, CUT and loop flag (or starting W and CUT empty).
    "loop": true makes the video end 0.1 s after the last word, so the replay starts straight on the first."""
    f = vdir / "timing.json"
    t = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
    fps, loop = t.get("fps", 30), bool(t.get("loop"))
    out = {"fps": fps, "frames": frames_for(narration_s, fps, lead_out(t)),
           "W": t.get("W", {}), "CUT": t.get("CUT", {})}
    if loop:
        out["loop"] = True
    if "tail" in t:
        out["tail"] = t["tail"]
    f.write_text(json.dumps(out, indent=2) + "\n", encoding="utf-8", newline="\n")
    return out["frames"]


def duration(wav):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip().strip(","))


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def speech_onset(raw, at, back=1.6, db=-40):
    """Where the speech that the transcriber dates at `at` really begins: the end of the last silence (0.15 s or
    longer, under `db`) within `back` seconds before it, less 0.03 s. The transcriber often dates a first word late
    (007's "Japanese" by 0.6 s), and cutting there clips it. Returns `at` if no such silence is found."""
    a = max(0.0, at - back)
    out = subprocess.run(["ffmpeg", "-v", "info", "-ss", f"{a:.3f}", "-to", f"{at + 0.05:.3f}", "-i", str(raw), "-af",
                          f"silencedetect=noise={db}dB:d=0.15", "-f", "null", "-"], capture_output=True, text=True,
                         stdin=subprocess.DEVNULL).stderr
    ends = [a + float(m) for m in re.findall(r"silence_end: ([\d.]+)", out)]
    return max(0.0, ends[-1] - 0.03) if ends and ends[-1] < at + 0.05 else at


def finish_gemini(raw, final, script_text, p, work, start=None):
    """raw take -> cut at the story's first words -> pitch up (formant kept) -> pauses cut -> final."""
    import soundfile as sf
    from tighten import tighten
    if start is None:
        start = speech_onset(raw, story_start(transcribe(raw)["words"], script_text, p.get("direction", "")))
    cut, shifted = work / "_cut.wav", work / "_pitch.wav"
    ffmpeg("-ss", f"{start:.3f}", "-i", raw, "-ac", "1", "-ar", "48000", cut)
    pitch = p.get("pitch", 1.0)
    if pitch != 1.0:
        ffmpeg("-i", cut, "-af", f"rubberband=pitch={pitch}:formant=preserved", shifted)
    else:
        shifted = cut
    x, sr = sf.read(shifted)
    tg = p.get("tighten", {})
    y, before, after = tighten(x, sr, tg.get("keep", 0.06), tg.get("db", -42.0), tg.get("edge", 0.02))
    y = y * (10 ** (-1 / 20) / max(1e-9, abs(y).max()))  # peak at -1 dBFS
    sf.write(final, y, sr, subtype="PCM_16")
    for f in (cut, work / "_pitch.wav"):
        f.unlink(missing_ok=True)
    print(f"Cut {start:.2f} s of spoken direction; pitch x{pitch}; pauses over 0.15 s: "
          f"{sum(g > 0.15 for g in before)} -> {sum(g > 0.15 for g in after)}")


def project_preset(vdir, override=None):
    config = vdir / "style.json"
    style = json.loads(config.read_text(encoding="utf-8")) if config.exists() else {}
    return load_preset(override or style.get("narration"))


def check_elevenlabs(preset, text):
    """Read-only checks for a new take. Cached takes bypass the CLI entirely."""
    def read(*args):
        result = subprocess.run(["elevenlabs", *args, "--format", "json"],
                                capture_output=True, encoding="utf-8")
        if result.returncode:
            sys.exit("ElevenLabs account check failed. Check the CLI sign-in and connection.")
        return json.loads(result.stdout)

    account = read("user", "subscription", "get")
    remaining = account["character_limit"] - account["character_count"]
    if remaining < len(text) and account.get("tier") == "free" and not account.get("can_extend_character_limit"):
        sys.exit(f"ElevenLabs has {remaining} credits left for {len(text)} characters. No audio requested.")
    page = read("voices", "search", "--page-size", "100")
    voices = page["voices"]
    if page.get("has_more"):
        return  # The selected voice could be on a later page.
    if not any(v["voice_id"] == preset["voice"] for v in voices):
        if preset["voice"] == load_preset("el_bright_breath")[1]["voice"] and any(v["voice_id"] == load_preset("el_bright2")[1]["voice"] for v in voices):
            sys.exit("Bright is missing on this account. Select the Bright account or specify --preset el_bright2.")
        sys.exit("The project voice is unavailable on this account. Check the ElevenLabs sign-in.")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--preset", help="voice preset in tools/voices.json (default: project style, then voices.json)")
    ap.add_argument("--version", help="work on voiceover.<version>.txt and write .<version> files; timing.json untouched")
    ap.add_argument("--speed", type=float, help="ElevenLabs voice_settings.speed (0.7-1.2); overrides the preset")
    ap.add_argument("--wpm", type=float, default=185, help="speed up only a take slower than this; 0 never speeds up")
    ap.add_argument("--slack", type=float, default=0.05, help="speed up only if the take is this much slower than --wpm")
    ap.add_argument("--max-wpm", type=float, help="slow a take faster than this down to it (tempo only, pitch kept); "
                    "default: the preset's max_wpm, else never")
    ap.add_argument("--start", type=float, help="cut the raw take here (seconds) instead of finding the script's first words")
    a = ap.parse_args()
    vdir = ROOT / "videos" / a.video
    name, p = project_preset(vdir, a.preset)
    sfx = f".{a.version}" if a.version else ""
    text = vdir / f"voiceover{sfx}.txt"
    if not text.exists():
        sys.exit(f"Missing {text}")
    script_text = text.read_text(encoding="utf-8").strip()
    audio = vdir / "audio"
    audio.mkdir(exist_ok=True)
    raw, final = audio / f"voiceover{sfx}.raw.wav", audio / f"voiceover{sfx}.wav"
    preset_file = audio / f"voiceover{sfx}.preset.json"

    if raw.exists():
        print(f"Using existing {raw.name}; no narration request made")
        if preset_file.exists():  # rebuild with the settings the raw take was made with
            saved = json.loads(preset_file.read_text(encoding="utf-8"))
            if not a.preset:
                name, p = saved["name"], saved["preset"]
        elif not a.preset:
            # a take from before presets (001 to 015) or the user's own recording: use it as it is
            name, p = "as recorded", {"provider": "as-recorded"}
    elif p["provider"] == "elevenlabs":
        if name == "alex_story" or (name == "el_bright_breath" and (vdir / "style.json").exists()):
            check_elevenlabs(p, script_text)
        raw_mp3 = audio / f"voiceover{sfx}.raw.mp3"
        speed = a.speed or p.get("speed")  # (eleven_v3 takes no speed: leave it out unless the preset or --speed sets one)
        subprocess.run(["elevenlabs", "text-to-speech", "convert", "--voice-id", p["voice"], "--text", script_text,
                        "--model-id", p["model"], *(["--voice-settings.speed", str(speed)] if speed else []),
                        *(["--voice-settings.stability", str(p["stability"])] if "stability" in p else []),
                        "--output-format", "mp3_44100_128", "--output", str(raw_mp3)], check=True)
        ffmpeg("-i", raw_mp3, "-ar", "48000", "-ac", "1", raw)
        raw_mp3.unlink(missing_ok=True)
    else:
        request = audio / f"voiceover{sfx}.request.txt"
        request.write_text((p["direction"] + "\n\n" if p.get("direction") else "") + script_text + "\n", encoding="utf-8", newline="\n")
        r = subprocess.run(["node", str(GEMINI_TTS), "--text", str(request), "--output", str(raw), "--model", p["model"],
                            "--voice", p["voice"], "--allow-network"])
        if r.returncode != 0 or not raw.exists():
            # the Gemini keys could not be used (rate-limited, invalid, out of quota): the same request through
            # OpenRouter (paid; the user's choice, 2026-11-28)
            print("Gemini keys failed; sending the same request through OpenRouter")
            subprocess.run(["node", str(ROOT / "engine/tools/openrouter-tts.mjs"), "--text", str(request), "--output", str(raw),
                            "--model", p["model"], "--voice", p["voice"]], check=True, cwd=ROOT / "engine")
    if not preset_file.exists() and p["provider"] != "as-recorded":
        preset_file.write_text(json.dumps({"name": name, "preset": p}, indent=2) + "\n", encoding="utf-8", newline="\n")

    if p["provider"] == "gemini":
        finish_gemini(raw, final, script_text, p, audio, a.start)
    elif p.get("rate_multiplier"):
        import soundfile as sf
        rate = round(sf.info(raw).samplerate * p["rate_multiplier"])
        ffmpeg("-i", raw, "-af", f"asetrate={rate},aresample=48000,atempo={p['tempo']}", "-ac", "1", final)
        x, sr = sf.read(final)
        x *= min(p["rms"] / max(1e-9, x.std()), .95 / max(1e-9, abs(x).max()))
        sf.write(final, x, sr, subtype="PCM_16")
    elif p.get("tighten"):  # an ElevenLabs take in the channel's pacing: every pause cut, as finish_gemini does
        import soundfile as sf
        from tighten import tighten
        ffmpeg("-i", raw, "-ar", "48000", "-ac", "1", final)
        x, sr = sf.read(final)
        tg = p["tighten"]
        y, before, after = tighten(x, sr, tg.get("keep", 0.06), tg.get("db", -42.0), tg.get("edge", 0.02))
        y = y * (10 ** (-1 / 20) / max(1e-9, abs(y).max()))
        sf.write(final, y, sr, subtype="PCM_16")
        print(f"Pauses over 0.15 s: {sum(g > 0.15 for g in before)} -> {sum(g > 0.15 for g in after)}")
    else:
        ffmpeg("-i", raw, "-ar", "48000", "-ac", "1", final)

    n_words = len(script_text.split())
    t = transcribe(final)
    spoken = t["words"][-1]["e"] - t["words"][0]["s"]
    natural = n_words / spoken
    max_wpm = a.max_wpm if a.max_wpm is not None else p.get("max_wpm", 0)
    factor = pace_factor(n_words, spoken, a.wpm, a.slack, max_wpm)
    if factor != 1.0:
        # the take is too slow (sped up) or faster than max_wpm (slowed down): change the tempo, keep the pitch, time it again
        src = audio / "_tempo.wav"
        final.replace(src)
        filt = f"atempo={factor:.4f}" if factor > 1 else f"rubberband=tempo={factor:.4f}:formant=preserved"
        ffmpeg("-i", src, "-af", filt, "-ar", "48000", "-ac", "1", final)
        src.unlink()
        t = transcribe(final)
    if max_wpm and preset_file.exists():  # remember it, so a rebuild from the raw take gives the same narration
        saved = json.loads(preset_file.read_text(encoding="utf-8"))
        if saved["preset"].get("max_wpm") != max_wpm:
            saved["preset"]["max_wpm"] = max_wpm
            preset_file.write_text(json.dumps(saved, indent=2) + "\n", encoding="utf-8", newline="\n")
    (vdir / f"sentence_times{sfx}.json").write_text(json.dumps(t, indent=1), encoding="utf-8", newline="\n")

    s = t["sentences"]
    end = duration(final)
    timing_file = vdir / "timing.json"
    tj = json.loads(timing_file.read_text(encoding="utf-8")) if timing_file.exists() else {}
    loop, lead = bool(tj.get("loop")), lead_out(tj)
    cuts = [0.0] + [round(float(s[i]["end"] + s[i + 1]["start"]) / 2, 2) for i in range(len(s) - 1)] + [round(end + lead, 2)]
    print(f"\nPreset {name}. {n_words} words. Take pace {natural * 60:.0f} wpm; " +
          ("kept as generated." if factor == 1.0 else
           f"{'too slow, sped up' if factor > 1 else 'over max_wpm, slowed'} x{factor:.3f} to {natural * factor * 60:.0f} wpm."))
    if a.version:
        print(f"Narration length {end:.2f} s (timing.json not changed for a --version run).\n")
    else:
        frames = set_length(vdir, end)
        print(f"Narration length {end:.2f} s. Video length = narration + {lead} s{' (loop)' if loop else ''} = "
              f"{end + lead:.2f} s = {frames} frames (written to timing.json).\n")
    for x in s:
        print(f"{x['start']:6.2f} - {x['end']:6.2f}  {x['text']}")
    print("\nSuggested cut times, one per sentence gap (merge sentences that share a shot):")
    print(cuts)


if __name__ == "__main__":
    main()

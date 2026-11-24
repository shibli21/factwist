"""Sound mixer shared by every video. A video's sounds.py lists its sounds; this places them and attaches the result.

    from mixlib import Mix, LIB
    m = Mix(__file__, length=34.5)
    m.music(LIB / "music/bgm-decisions.mp3", [(0, -60), (0.4, -23), (16.3, -15), (31, -60)])
    m.place(m.sfx / "bolt-snap.mp3", at=16.38, gain_db=-2, align="onset")
    m.finish()

Times are seconds on the video timeline; levels are dB relative to the narration (0 dB).
The picture is never re-rendered: finish() copies it from out/silent.mp4, or from out/final.mp4 if that is all there is.
"""
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parents[2]
# 887 licensed sounds bundled with the stickman skill; catalog.json and CREDITS.md sit beside this folder.
LIB = ROOT / ".claude/skills/directing-stickman-videos/assets/b-audio-library/audio"
STEPS_WOOD = [LIB / f"rubberduck-general-100-2/sfx100v2_footstep_wood_0{i}.ogg" for i in (1, 2, 3, 4)]
WATER = LIB / "rubberduck-water-40"
IMPACT = LIB / "kenney-impact"


def db(x):
    return 10 ** (np.asarray(x, dtype=np.float64) / 20)


class Mix:
    def __init__(self, sounds_file, length):
        self.dir = Path(sounds_file).resolve().parent
        self.sfx = self.dir / "audio/sfx"
        self.length = length
        self.buf = np.zeros(int(length * SR), dtype=np.float32)
        self.log = []
        self._cache = {}

    def load(self, path):
        path = str(path)
        if path not in self._cache:
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                                 capture_output=True, check=True).stdout
            self._cache[path] = np.frombuffer(raw, dtype=np.float32).copy()
        return self._cache[path]

    def onset(self, path, threshold=0.3):
        """Seconds from the start of a sound to its first loud moment."""
        clip = self.load(path)
        return float(np.argmax(np.abs(clip) > np.abs(clip).max() * threshold)) / SR

    def loudest(self, path, window=0.25):
        """Seconds from the start of a sound to the start of its loudest quarter second."""
        clip = self.load(path)
        n = int(window * SR)
        return float(np.argmax(np.convolve(clip ** 2, np.ones(n), "valid"))) / SR

    def place(self, path, at, gain_db, fade_in=0.0, fade_out=0.05, length=None, loop=False, align=None, note=""):
        """Put one sound on the timeline. align="onset" or "loudest" makes `at` the moment of the hit, not the file start."""
        if align == "onset":
            at -= self.onset(path)
        elif align == "loudest":
            at -= self.loudest(path)
        clip = self.load(path)
        if loop:
            clip = np.tile(clip, int(np.ceil((length or self.length) * SR / len(clip))))
        if length:
            clip = clip[: int(length * SR)]
        clip = clip * float(db(gain_db))
        if fade_in:
            n = min(len(clip), int(fade_in * SR)); clip[:n] *= np.linspace(0, 1, n)
        if fade_out:
            n = min(len(clip), int(fade_out * SR)); clip[-n:] *= np.linspace(1, 0, n)
        start = int(max(at, 0) * SR)
        end = min(start + len(clip), len(self.buf))
        if end > start:
            self.buf[start:end] += clip[: end - start]
        self.log.append((round(at, 2), Path(path).name, gain_db, note))

    def music(self, path, levels, note="music bed"):
        """Music whose level follows `levels`, a list of (seconds, dB) points joined by straight lines."""
        clip = self.load(path)
        if len(clip) < len(self.buf):  # loop a short track so the bed never runs out
            clip = np.tile(clip, int(np.ceil(len(self.buf) / len(clip))))
        clip = clip[: len(self.buf)]
        times = np.arange(len(clip)) / SR
        gain = db(np.interp(times, [p[0] for p in levels], [p[1] for p in levels]))
        self.buf[: len(clip)] += (clip * gain).astype(np.float32)
        self.log.append((0.0, Path(path).name, max(p[1] for p in levels), note + "; level follows the listed points"))

    def finish(self, voice="audio/voiceover.wav", target_lufs=-14):
        """Add the narration on top, write audio/mix-log.txt, and attach the mix to the picture as out/final.mp4."""
        v = self.load(self.dir / voice)
        self.buf[: len(v)] += v[: len(self.buf)]
        peak = float(np.abs(self.buf).max())
        if peak > 0.98:
            self.buf *= 0.98 / peak
        out = self.dir / "out"
        out.mkdir(exist_ok=True)
        wav = out / "mix.wav"
        with wave.open(str(wav), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((self.buf * 32767).astype("<i2").tobytes())
        final, silent, tmp = out / "final.mp4", out / "silent.mp4", out / "final.remix.mp4"
        picture = silent if silent.exists() else final
        if not picture.exists():
            sys.exit(f"No picture to attach the sound to: render first (engine/tools/render.mjs). Mix left at {wav}")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(picture), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                        "-af", f"loudnorm=I={target_lufs}:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(tmp)], check=True)
        tmp.replace(final)
        wav.unlink()
        with open(self.dir / "audio/mix-log.txt", "w", encoding="utf-8") as f:
            for at, name, gain, note in sorted(self.log):
                f.write(f"{at:6.2f} s  {gain:6.1f} dB  {name}  {note}\n")
        print(f"wrote {final} ({len(self.log)} sounds placed, pre-limit peak {peak:.2f})")

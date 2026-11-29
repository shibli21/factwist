"""The sound mixer. A video's sounds.py is a cue sheet; tools/mix.py runs it with everything below already in scope.

    m.music(LIB / "music/bgm-decisions.mp3", [(0, -60), (0.4, -23), (16.3, -15), (LENGTH, -60)])
    m.place(m.sfx / "bolt-snap.mp3", at=16.38, gain_db=-2, align="onset")

Times are seconds on the video timeline; levels are dB relative to the narration (0 dB).

Two parts:
  Timeline   the mix itself: pure numpy, no files. It is given a `load(path) -> mono float32 array` function, so tests
             hand it synthetic clips.
  ffmpeg     decode() reads any sound file; attach() puts the mix under the picture, loudness-normalised.
Mix ties them to one video folder and its staged picture (see finish()).
"""
import subprocess
import wave
from pathlib import Path

import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parents[2]
# 887 licensed sounds bundled with the stickman skill; catalog.json and CREDITS.md sit beside this folder.
LIB = ROOT / ".claude/skills/directing-stickman-videos/assets/b-audio-library/audio"

# Short names for the library folders and files the videos use most. tools/mix.py puts all of these in scope.
CATALOG = {
    "LIB": LIB,
    "IMPACT": LIB / "kenney-impact",
    "WATER": LIB / "rubberduck-water-40",
    "STEPS_WOOD": [LIB / f"rubberduck-general-100-2/sfx100v2_footstep_wood_0{i}.ogg" for i in (1, 2, 3, 4)],
    "GEN": LIB / "rubberduck-general-100-2",
    "RPG": LIB / "kenney-rpg",
    "UI": LIB / "kenney-interface",
    "SWISH": LIB / "artisticdude-swishes",
    "BIRDS": LIB / "isaiah-birds/birds-isaiah658_0.ogg",
    "OUTSIDE": LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg",
    "MUSIC": LIB / "music/bgm-decisions.mp3",
}
IMPACT, WATER, STEPS_WOOD = CATALOG["IMPACT"], CATALOG["WATER"], CATALOG["STEPS_WOOD"]


def db(x):
    return 10 ** (np.asarray(x, dtype=np.float64) / 20)


class Timeline:
    """Sounds placed on a timeline of `length` seconds. Every method is a pure function of its inputs and the clips."""

    def __init__(self, length, load, sr=SR):
        self.length, self.sr, self._load = length, sr, load
        self.buf = np.zeros(int(length * sr), dtype=np.float32)
        self.log = []
        self._cache = {}

    def load(self, path):
        key = str(path)
        if key not in self._cache:
            self._cache[key] = np.asarray(self._load(path), dtype=np.float32)
        return self._cache[key]

    def onset(self, path, threshold=0.3):
        """Seconds from the start of a sound to its first loud moment."""
        clip = self.load(path)
        return float(np.argmax(np.abs(clip) > np.abs(clip).max() * threshold)) / self.sr

    def loudest(self, path, window=0.25):
        """Seconds from the start of a sound to the start of its loudest quarter second."""
        clip = self.load(path)
        n = min(len(clip), int(window * self.sr))
        return float(np.argmax(np.convolve(clip ** 2, np.ones(n), "valid"))) / self.sr

    def place(self, path, at, gain_db, fade_in=0.0, fade_out=0.05, length=None, loop=False, align=None, note=""):
        """Put one sound on the timeline. align="onset" or "loudest" makes `at` the moment of the hit, not the file start.
        A sound that would start before 0 s is cut at 0 s, so what is heard stays in time."""
        if align == "onset":
            at -= self.onset(path)
        elif align == "loudest":
            at -= self.loudest(path)
        clip = self.load(path)
        if loop:
            clip = np.tile(clip, int(np.ceil((length or self.length) * self.sr / len(clip))))
        if length:
            clip = clip[: int(length * self.sr)]
        clip = clip * float(db(gain_db))
        if fade_in:
            n = min(len(clip), int(fade_in * self.sr)); clip[:n] *= np.linspace(0, 1, n)
        if fade_out:
            n = min(len(clip), int(fade_out * self.sr)); clip[-n:] *= np.linspace(1, 0, n)
        if at < 0:
            clip = clip[int(round(-at * self.sr)):]
        start = int(max(at, 0) * self.sr)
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
        times = np.arange(len(clip)) / self.sr
        gain = db(np.interp(times, [p[0] for p in levels], [p[1] for p in levels]))
        self.buf[: len(clip)] += (clip * gain).astype(np.float32)
        self.log.append((0.0, Path(path).name, max(p[1] for p in levels), note + "; level follows the listed points"))

    def mixdown(self, voice):
        """The finished mix: the narration on top at 0 dB, then limited to a 0.98 peak. Returns (mix, pre-limit peak)."""
        out = self.buf.copy()
        out[: len(voice)] += voice[: len(out)]
        peak = float(np.abs(out).max())
        if peak > 0.98:
            out *= 0.98 / peak
        return out, peak

    def log_text(self):
        return "".join(f"{at:6.2f} s  {gain:6.1f} dB  {name}  {note}\n" for at, name, gain, note in sorted(self.log))


# ---- ffmpeg: the only part that touches files ----------------------------------------------------------------
def loop_seam(mix, sr=SR, out_s=0.015, in_s=0.005):
    """A looping video's join: the last 15 ms fade out and the first 5 ms fade in, so the jump from the end back to the
    start makes no click. The cue sheet keeps the music at the same level at both ends (see engine/template/sounds.py)."""
    out = mix.copy()
    n = min(len(out), int(out_s * sr)); out[len(out) - n:] *= np.linspace(1, 0, n, dtype=out.dtype)
    n = min(len(out), int(in_s * sr)); out[:n] *= np.linspace(0, 1, n, dtype=out.dtype)
    return out


def decode(path, sr=SR):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"],
                         capture_output=True, check=True, stdin=subprocess.DEVNULL).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def write_wav(path, mix, sr=SR):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype("<i2").tobytes())


def _loudness(wav, af=None):
    """Integrated loudness (LUFS) of `wav`, after the filter `af` if given."""
    import re
    chain = (af + ",") if af else ""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(wav), "-af", chain + "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True, stdin=subprocess.DEVNULL)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1])


def loudnorm_filter(wav, target_lufs=-14, tp=-2.0):
    """A filter that brings `wav` to target_lufs: one measured gain, then a peak limiter at `tp` dBFS, the gain corrected
    once for what the limiter took. The limiter catches sample peaks; at -2 the true peak stays under -1. (ffmpeg's loudnorm, one pass or two, landed 1 to 2 LU low on our mixes: its linear
    mode refuses when the gain would cross the peak limit and falls back to its dynamic mode. 027: -15.7, then -15.1.)"""
    lim = f"alimiter=limit={10 ** (tp / 20):.4f}:attack=2:release=60:level=false"
    gain = target_lufs - _loudness(wav)
    for _ in range(2):
        got = _loudness(wav, f"volume={gain:.2f}dB,{lim}")
        if abs(got - target_lufs) < 0.15:
            break
        gain += target_lufs - got
    return f"volume={gain:.2f}dB,{lim}"


def attach(picture, wav, out, target_lufs=-14):
    """Copy the picture's video stream and put the mix under it, normalised to target_lufs."""
    tmp = out.with_suffix(".tmp.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(picture), "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", loudnorm_filter(wav, target_lufs), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(tmp)], check=True, stdin=subprocess.DEVNULL)
    tmp.replace(out)


def picture_of(vdir):
    """The picture the sound goes under: the captioned render, else the bare render, else the video stream of an
    existing final.mp4 (an older video whose render was deleted). None if there is nothing."""
    for p in (vdir / "out/.build/captioned.mp4", vdir / "out/.build/silent.mp4", vdir / "out/final.mp4"):
        if p.exists():
            return p
    return None


class Mix(Timeline):
    """A Timeline for one video folder: sounds load through ffmpeg, m.sfx is its audio/sfx/ folder."""

    def __init__(self, vdir, length, loop=False):
        super().__init__(length, decode)
        self.dir = Path(vdir).resolve()
        self.sfx = self.dir / "audio/sfx"
        self.loop = loop  # timing.json "loop": true: the end joins the start when the Short replays

    def finish(self, voice="audio/voiceover.wav", target_lufs=-14, wav_only=False):
        """Add the narration, write audio/mix-log.txt and out/.build/mix.wav, and attach the mix as out/final.mp4."""
        mix, peak = self.mixdown(self.load(self.dir / voice))
        if self.loop:
            mix = loop_seam(mix, self.sr)
        build = self.dir / "out/.build"
        build.mkdir(parents=True, exist_ok=True)
        wav = build / "mix.wav"
        write_wav(wav, mix)
        (self.dir / "audio/mix-log.txt").write_text(self.log_text(), encoding="utf-8", newline="\n")
        if wav_only:
            print(f"wrote {wav} ({len(self.log)} sounds placed, pre-limit peak {peak:.2f})")
            return wav
        picture = picture_of(self.dir)
        if picture is None:
            raise SystemExit(f"No picture to attach the sound to: render first (engine/tools/render.mjs). Mix left at {wav}")
        final = self.dir / "out/final.mp4"
        attach(picture, wav, final, target_lufs)
        wav.unlink()
        print(f"wrote {final} from {picture.relative_to(self.dir)} ({len(self.log)} sounds placed, pre-limit peak {peak:.2f})")
        return final

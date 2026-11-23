"""Mix voice + sound effects + music for the clip and attach it to the rendered video.

Run from the project folder:  python audio/mix.py
Edit EVENTS to move, add or remove a sound. Times are seconds on the video timeline.
The picture is not re-rendered; only out/final.mp4's audio is rebuilt.
"""
import random
import subprocess
import wave
from pathlib import Path

import numpy as np

SR = 48000
LENGTH = 34.5  # video length in seconds
PROJECT = Path(__file__).resolve().parent.parent
LIB = PROJECT.parent.parent / ".claude/skills/directing-stickman-videos/assets/b-audio-library/audio"
SFX = PROJECT / "audio/sfx"
RD = LIB / "rubberduck-general-100-2"
WATER = LIB / "rubberduck-water-40"
IMPACT = LIB / "kenney-impact"

_cache = {}


def load(path):
    path = str(path)
    if path not in _cache:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                             capture_output=True, check=True).stdout
        _cache[path] = np.frombuffer(raw, dtype=np.float32).copy()
    return _cache[path]


def db(x):
    return 10 ** (x / 20)


def onset(clip, threshold=0.3):
    """Seconds from the start of a clip to its first loud moment."""
    peak = np.abs(clip).max()
    return float(np.argmax(np.abs(clip) > peak * threshold)) / SR


def loudest(clip, window=0.25):
    """Seconds from the start of a clip to the start of its loudest quarter second."""
    n = int(window * SR)
    energy = np.convolve(clip ** 2, np.ones(n), "valid")
    return float(np.argmax(energy)) / SR


mix = np.zeros(int(LENGTH * SR), dtype=np.float32)
log = []


def place(path, at, gain_db, fade_in=0.0, fade_out=0.05, length=None, loop=False, note=""):
    clip = load(path)
    if loop:
        clip = np.tile(clip, int(np.ceil((length or LENGTH) * SR / len(clip))))
    if length:
        clip = clip[: int(length * SR)]
    clip = clip.copy() * db(gain_db)
    if fade_in:
        n = min(len(clip), int(fade_in * SR)); clip[:n] *= np.linspace(0, 1, n)
    if fade_out:
        n = min(len(clip), int(fade_out * SR)); clip[-n:] *= np.linspace(1, 0, n)
    start = int(max(at, 0) * SR)
    end = min(start + len(clip), len(mix))
    if end > start:
        mix[start:end] += clip[: end - start]
    log.append((round(at, 2), Path(path).name, gain_db, note))


random.seed(1831)
steps = [RD / f"sfx100v2_footstep_wood_0{i}.ogg" for i in (1, 2, 3, 4)]

# --- beds (whole clip)
# Music: suspense bed that builds to the bolt snap, sits low under the explanation, and is gone before the last line.
MUSIC_LEVELS = [(0.0, -60), (0.4, -23), (8.7, -21), (16.3, -15), (18.9, -15), (20.0, -24), (27.9, -24), (31.0, -60), (LENGTH, -60)]  # (seconds, dB)
music = load(LIB / "music/bgm-decisions.mp3")[: len(mix)]
times = np.arange(len(music)) / SR
mix[: len(music)] += music * db(np.interp(times, [p[0] for p in MUSIC_LEVELS], [p[1] for p in MUSIC_LEVELS]))
log.append((0.0, "bgm-decisions.mp3", -15, "music bed, CC BY 4.0 Kevin MacLeod; level follows MUSIC_LEVELS"))
place(LIB / "isaiah-birds/birds-isaiah658_0.ogg", 0, -27, fade_in=0.5, fade_out=1.0, length=LENGTH, loop=True, note="outdoor birds")
place(WATER / "loop_water_02.ogg", 0, -29, fade_in=0.5, fade_out=1.0, length=LENGTH, loop=True, note="river")

# --- shots 1-5: boots in step, two footfalls a second (matches V = 1 m/s, 0.5 m a step in src/camera.js)
t = 0.0
while t < 16.2:
    level = -22 + min(t, 5.4) / 5.4 * 8  # they come closer through shot 1
    for layer in range(3):  # three boots a hair apart read as a column
        place(steps[(int(t * 2) + layer) % 4], t + layer * 0.018, level - layer * 2, note="march, in step")
    t += 0.5

# --- shot 3-5: the bridge complains, louder and louder
groan = SFX / "bridge-groan.mp3"
place(groan, 8.9, -13, fade_in=2.5, fade_out=0.3, length=7.0, note="generated: bridge groan")

# --- shot 4: the whistler ("whistled" at 13.6 s)
place(SFX / "whistle.mp3", 13.3, -9, fade_out=0.3, length=2.6, note="generated: whistle")

# --- shot 5: bolt shears on "snapped" (16.38 s), deck hits the water on "river" (18.7 s)
snap = SFX / "bolt-snap.mp3"
place(snap, 16.38 - onset(load(snap)), -2, note="generated: bolt snap")
splash = SFX / "deck-splash.mp3"
place(splash, 18.7 - loudest(load(splash)), -3, fade_out=0.4, note="generated: deck collapse and splash")

# --- shot 6: the swing (pushes at 19.9, 21.15, 22.4, 23.65)
place(SFX / "swing-creak.mp3", 19.5, -12, fade_in=0.2, fade_out=0.5, length=4.8, note="generated: rope swing")

# --- shot 7: soldiers wade out
for at, name in ((24.6, "splash_04"), (25.4, "splash_02"), (26.1, "splash_08"), (26.9, "splash_03"), (27.4, "splash_06")):
    place(WATER / f"{name}.ogg", at, -15, note="wading")

# --- shot 8: hammer lands at the end of each 0.5 s swing, until 30.83 s
for i, at in enumerate((28.4, 28.9, 29.4, 29.9, 30.4)):
    place(IMPACT / f"impactWood_heavy_00{i % 4}.ogg", at, -8, note="hammer on the notice")

# --- shot 9: boots out of step, deliberately uneven
t = 31.3
while t < 34.2:
    place(random.choice(steps), t, -17 + random.uniform(-2, 2), note="march, out of step")
    t += random.uniform(0.17, 0.42)

# --- voice on top
voice = load(PROJECT / "audio/voiceover.wav")
mix[: len(voice)] += voice[: len(mix)] * db(0)

peak = float(np.abs(mix).max())
if peak > 0.98:
    mix *= 0.98 / peak
out_wav = PROJECT / "audio/mix.wav"
with wave.open(str(out_wav), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())

final = PROJECT / "out/final.mp4"
tmp = PROJECT / "out/final.remix.mp4"  # the picture is copied from final.mp4 itself, so no other video file is needed
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(final), "-i", str(out_wav),
                "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(tmp)], check=True)
tmp.replace(final)
out_wav.unlink()

with open(PROJECT / "audio/mix-log.txt", "w", encoding="utf-8") as f:
    for at, name, gain, note in sorted(log):
        f.write(f"{at:6.2f} s  {gain:6.1f} dB  {name}  {note}\n")
print(f"wrote {final} ({len(log)} sounds placed, pre-limit peak {peak:.2f})")

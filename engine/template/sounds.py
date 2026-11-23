"""Sound for this video. Run: python videos/<name>/sounds.py   (engine/tools/render.mjs runs it after the render)
Edit the lines below to move, add or remove a sound, then run again; the picture is not re-rendered.
A complete worked example is videos/001-break-step/sounds.py."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, STEPS_WOOD, WATER, Mix  # noqa: E402,F401

LENGTH = 5.0  # video length in seconds: FRAMES / FPS from camera.js
m = Mix(__file__, length=LENGTH)

# Music: low under the voice, rising to the disaster, gone before the last line. (seconds, dB)
m.music(LIB / "music/bgm-decisions.mp3", [(0.0, -60), (0.4, -23), (LENGTH - 1.5, -23), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# A bed for the place
m.place(LIB / "isaiah-birds/birds-isaiah658_0.ogg", 0, -27, fade_in=0.5, fade_out=1.0, length=LENGTH, loop=True, note="outdoor birds")

# One-shots on their word or frame times. Generated sounds live in audio/sfx/ (m.sfx).
# m.place(m.sfx / "the-hit.mp3", 3.2, -3, align="onset", note="generated: the hit")
# m.place(IMPACT / "impactWood_heavy_000.ogg", 2.0, -8, note="hammer")

m.finish()

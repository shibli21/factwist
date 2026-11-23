"""Sound for "Why Armies Break Step on Bridges". Run: python videos/001-break-step/sounds.py
Edit the lines below to move, add or remove a sound, then run again; the picture is not re-rendered."""
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, STEPS_WOOD, WATER, Mix  # noqa: E402

LENGTH = 34.5
m = Mix(__file__, length=LENGTH)
random.seed(1831)

# Music: suspense bed that builds to the bolt snap, sits low under the explanation, and is gone before the last line.
m.music(LIB / "music/bgm-decisions.mp3",
        [(0.0, -60), (0.4, -23), (8.7, -21), (16.3, -15), (18.9, -15), (20.0, -24), (27.9, -24), (31.0, -60), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Beds for the whole clip
m.place(LIB / "isaiah-birds/birds-isaiah658_0.ogg", 0, -27, fade_in=0.5, fade_out=1.0, length=LENGTH, loop=True, note="outdoor birds")
m.place(WATER / "loop_water_02.ogg", 0, -29, fade_in=0.5, fade_out=1.0, length=LENGTH, loop=True, note="river")

# Shots 1-5: boots in step, two footfalls a second (V = 1 m/s, 0.5 m a step in camera.js)
t = 0.0
while t < 16.2:
    level = -22 + min(t, 5.4) / 5.4 * 8  # they come closer through shot 1
    for layer in range(3):  # three boots a hair apart read as a column
        m.place(STEPS_WOOD[(int(t * 2) + layer) % 4], t + layer * 0.018, level - layer * 2, note="march, in step")
    t += 0.5

# Shots 3-5: the bridge complains, louder and louder
m.place(m.sfx / "bridge-groan.mp3", 8.9, -13, fade_in=2.5, fade_out=0.3, length=7.0, note="generated: bridge groan")
# Shot 4: the whistler ("whistled" at 13.6 s)
m.place(m.sfx / "whistle.mp3", 13.3, -9, fade_out=0.3, length=2.6, note="generated: whistle")
# Shot 5: bolt shears on "snapped" (16.38 s), deck hits the water on "river" (18.7 s)
m.place(m.sfx / "bolt-snap.mp3", 16.38, -2, align="onset", note="generated: bolt snap")
m.place(m.sfx / "deck-splash.mp3", 18.7, -3, fade_out=0.4, align="loudest", note="generated: deck collapse and splash")
# Shot 6: the swing (pushes at 19.9, 21.15, 22.4, 23.65)
m.place(m.sfx / "swing-creak.mp3", 19.5, -12, fade_in=0.2, fade_out=0.5, length=4.8, note="generated: rope swing")
# Shot 7: soldiers wade out
for at, name in ((24.6, "splash_04"), (25.4, "splash_02"), (26.1, "splash_08"), (26.9, "splash_03"), (27.4, "splash_06")):
    m.place(WATER / f"{name}.ogg", at, -15, note="wading")
# Shot 8: hammer lands at the end of each 0.5 s swing, until 30.83 s
for i, at in enumerate((28.4, 28.9, 29.4, 29.9, 30.4)):
    m.place(IMPACT / f"impactWood_heavy_00{i % 4}.ogg", at, -8, note="hammer on the notice")
# Shot 9: boots out of step, deliberately uneven
t = 31.3
while t < 34.2:
    m.place(random.choice(STEPS_WOOD), t, -17 + random.uniform(-2, 2), note="march, out of step")
    t += random.uniform(0.17, 0.42)

m.finish()

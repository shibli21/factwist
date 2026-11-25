"""Sound for "Why Closing a Road Makes Traffic Faster" (006-closed-street).
Run: python videos/006-closed-street/sounds.py
Library sounds only (no generated effects: the ElevenLabs account had no credits left)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, Mix  # noqa: E402

LENGTH = 1892 / 30
m = Mix(__file__, length=LENGTH)
GEN = LIB / "rubberduck-general-100-2"
UI = LIB / "kenney-interface"
CAR = LIB / "yaroslav-car-pass/car1.wav"
HORN = LIB / "antum-bicycle-horn/bicycle-horn-1.wav"
OUT = LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg"

# Music: always there; rises to the jam, drops for the fix, fades only in the last second
m.music(LIB / "music/bgm-decisions.mp3",
        [(0.00, -40), (0.30, -24), (21.5, -23), (36.0, -21), (43.4, -17), (51.2, -19), (53.9, -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Beds: city air on the street (0-21.55) and in Seoul (53.9-60.2); a passing car under the street shots
m.place(OUT, 0.00, -28, fade_in=0.3, fade_out=0.4, length=21.55, loop=True, note="city air")
m.place(OUT, 53.90, -28, fade_in=0.3, fade_out=0.4, length=6.3, loop=True, note="Seoul air")
m.place(CAR, 9.45, -20, fade_in=0.5, fade_out=0.8, length=7.0, note="cars squeezing into the side street")
m.place(CAR, 16.60, -21, fade_in=0.4, fade_out=0.8, length=4.9, note="the side street flows")

# Shot 1: the barrier goes across, cabs stop short
m.place(IMPACT / "impactPlank_medium_000.ogg", 0.40, -9, note="barrier set down")
m.place(IMPACT / "impactPlank_medium_002.ogg", 1.05, -11, note="barrier leg")
m.place(HORN, 1.70, -14, note="cab horn")
m.place(HORN, 2.45, -17, note="cab horn")
# Shot 3: horns as the side street fills
m.place(HORN, 10.60, -15, note="driver expects the worst")
m.place(HORN, 13.40, -16, note="squeeze")
m.place(HORN, 15.96, -15, note="gridlock?")
# Shot 5: chalk on the board
m.place(GEN / "sfx100v2_wood_hit_01.ogg", 24.40, -14, note="chalk tap on Braess")
m.place(UI / "tick_002.ogg", 26.20, -13, note="1968")
# Shots 6-9: the model
m.place(UI / "drop_002.ogg", 28.44, -14, note="two routes")
m.place(UI / "tick_001.ogg", 30.84, -13, note="narrow road")
m.place(UI / "tick_004.ogg", 32.62, -13, note="wide road")
m.place(IMPACT / "impactPlank_medium_001.ogg", 36.70, -8, note="the shortcut drops in")
m.place(UI / "select_001.ogg", 39.42, -14, note="every driver takes it")
for i, at in enumerate((43.36, 44.1, 44.9, 45.6, 46.14)):
    m.place(HORN, at, -15 - i % 2, note="cars pile onto the narrow roads")
m.place(UI / "error_004.ogg", 47.66, -11, note="SLOWER")
m.place(IMPACT / "impactPlank_medium_003.ogg", 51.90, -9, note="the shortcut is lifted away")
m.place(UI / "confirmation_001.ogg", 53.06, -15, note="cars spread out again")
# Shot 10: Seoul, the deck is lifted off
m.place(GEN / "sfx100v2_metal_hit_01.ogg", 54.90, -9, note="highway deck lifted")
m.place(IMPACT / "impactMetal_heavy_001.ogg", 55.6, -12, note="crane chain")
# Shot 11
m.place(IMPACT / "impactPlank_medium_004.ogg", 60.92, -12, note="the shortcut piece at rest")

m.finish()

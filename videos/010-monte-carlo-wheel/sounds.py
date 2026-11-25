"""Sound for "The Wheel That Broke Monte Carlo" (010-monte-carlo-wheel).
Run: python videos/010-monte-carlo-wheel/sounds.py
Library sounds only (no generated effects: the ElevenLabs account had no credits left)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, STEPS_WOOD, Mix  # noqa: E402

LENGTH = 1788 / 30
m = Mix(__file__, length=LENGTH)
UI = LIB / "kenney-interface"
MONEY = LIB / "owlish-home-202/Money"
SPIN = LIB / "owlish-home-202/Misc/Fidget_Spinner1.wav"

# Music: always there; rises as the casino fights back, low under the reveal, fades in the last second
m.music(LIB / "music/bgm-decisions.mp3",
        [(0.00, -40), (0.30, -24), (22.3, -23), (29.3, -20), (33.0, -17), (41.8, -18), (42.6, -24), (LENGTH - 1.0, -24), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Shot 1: coins to the clerks
for i, at in enumerate((0.12, 0.7, 1.3, 1.9)):
    m.place(MONEY / f"Money_0{2 + i}.wav", at, -11, note="coin to a clerk")
# Shot 2: the mill, a wobbling spindle
m.place(SPIN, 4.10, -20, fade_in=0.3, fade_out=0.5, length=7.8, note="spinning frame")
m.place(UI / "tick_002.ogg", 10.32, -10, note="pencil tap on the wobbling spindle")
# Shot 3: six tables, pencils noting
m.place(SPIN, 11.95, -21, fade_in=0.3, fade_out=0.5, length=5.6, note="roulette wheels turning")
for i in range(8):
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_004.ogg"), 13.2 + i * 0.5, -16, note="clerk notes a result")
# Shot 5: the lists at night
m.place(LIB / "kenney-rpg/bookFlip2.ogg", 22.90, -12, note="lists")
m.place(UI / "confirmation_001.ogg", 24.48, -15, note="five wheels fair")
m.place(UI / "error_004.ogg", 26.38, -12, note="table 6: a few numbers too often")
# Shot 6: he wins and keeps winning
for i, at in enumerate((29.84, 30.38, 30.9, 31.5, 32.1)):
    m.place(MONEY / f"Money_{10 + i}.wav", at, -10, note="chips slide to Jagger")
# Shot 7: the wheels are moved overnight
m.place(STEPS_WOOD[0], 35.0, -15, note="porters")
m.place(IMPACT / "impactPlank_medium_001.ogg", 35.40, -9, note="a wheel set down on another table")
m.place(STEPS_WOOD[1], 35.9, -15, note="porters")
m.place(IMPACT / "impactPlank_medium_002.ogg", 36.38, -10, note="a wheel set down")
m.place(UI / "error_006.ogg", 37.86, -12, note="Jagger starts losing")
# Shot 8: the scratch
m.place(UI / "tick_002.ogg", 39.66, -8, note="the scratch")
for i, at in enumerate((41.8, 42.15)):
    m.place(MONEY / f"Money_{20 + i}.wav", at, -10, note="winning again")
# Shots 9-10: the cutaway wheel
m.place(SPIN, 42.6, -19, fade_in=0.3, fade_out=0.6, length=11.6, note="wheel turning in the cutaway")
m.place(UI / "drop_002.ogg", 46.10, -12, note="TILTED SPINDLE")
m.place(UI / "drop_003.ogg", 47.54, -12, note="WORN POCKET")
m.place(UI / "tick_001.ogg", 51.48, -11, note="one spin")
for i in range(6):
    m.place(UI / "tick_004.ogg", 53.38 + i * 0.12, -13, note="thousands of spins: the bars grow")
# Shot 11: the dividers are rearranged
m.place(IMPACT / "impactPlank_medium_003.ogg", 55.48, -11, note="dividers lifted out")
m.place(IMPACT / "impactPlank_medium_004.ogg", 57.34, -10, note="slotted back in a new order")

m.finish()

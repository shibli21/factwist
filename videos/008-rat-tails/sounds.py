"""Sound for "The City That Paid for Dead Rats" (008-rat-tails).
Run: python videos/008-rat-tails/sounds.py
Library sounds only (no generated effects: the ElevenLabs account had no credits left)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, STEPS_WOOD, WATER, Mix  # noqa: E402

LENGTH = 1929 / 30
m = Mix(__file__, length=LENGTH)
UI = LIB / "kenney-interface"
MONEY = LIB / "owlish-home-202/Money"
SQ = LIB / "bart-squeak-toys/squeak toy"
OUT = LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg"
BIRDS = LIB / "isaiah-birds/birds-isaiah658_0.ogg"
squeak = lambda at, g, n=1, note="rat squeak": m.place(SQ / f"squeak toy - squeak{n}.wav", at, g, length=0.45, fade_out=0.15, note=note)

# Music: always there; rises to the tailless rats, low under the reveal, fades in the last second
m.music(LIB / "music/bgm-decisions.mp3",
        [(0.00, -40), (0.30, -24), (31.3, -23), (40.5, -20), (44.4, -17), (47.5, -19), (48.5, -24), (LENGTH - 1.0, -24), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Beds: street air and birds outdoors (3.9-31.3, 43.5-60.0); a drip in the sewer cutaway
m.place(OUT, 3.90, -28, fade_in=0.3, fade_out=0.4, length=27.4, loop=True, note="Hanoi street air")
m.place(BIRDS, 3.90, -29, fade_in=0.3, fade_out=0.4, length=8.0, loop=True, note="street birds")
m.place(WATER / "loop_water_02.ogg", 11.90, -24, fade_in=0.3, fade_out=0.5, length=8.7, loop=True, note="sewer water")
m.place(OUT, 43.50, -28, fade_in=0.3, fade_out=0.4, length=16.5, loop=True, note="street and outskirts air")

# Shot 1: a coin for a tail
m.place(MONEY / "Money_02.wav", 0.62, -8, note="coin paid")
m.place(IMPACT / "impactGlass_light_000.ogg", 1.55, -13, note="tail into the jar")
squeak(2.96, -12, 2, "more rats")
# Shot 3: rats in the pipes and the bathroom
for i, at in enumerate((12.54, 14.10, 15.20, 16.22, 17.4)):
    squeak(at, -13 - i % 2, 1 + i % 3)
m.place(UI / "error_004.ogg", 19.52, -12, note="PLAGUE")
# Shot 4: catchers down the manhole, the tally
m.place(IMPACT / "impactMetal_heavy_001.ogg", 22.3, -11, note="manhole cover")
m.place(STEPS_WOOD[0], 23.4, -16, note="down the ladder")
m.place(STEPS_WOOD[1], 23.8, -16, note="down the ladder")
m.place(IMPACT / "impactPlank_medium_001.ogg", 28.38, -9, note="20,114 on the board")
squeak(29.9, -13, 2, "still not enough")
# Shot 5: the notice
m.place(LIB / "kenney-rpg/bookFlip1.ogg", 33.38, -11, note="notice unrolled")
m.place(MONEY / "Money_05.wav", 35.38, -10, note="one cent")
m.place(UI / "tick_002.ogg", 40.10, -11, note="TAIL ONLY pencilled in")
# Shot 6: tails pour in
for i, at in enumerate((40.9, 41.3, 41.72, 42.2, 42.7)):
    m.place(MONEY / f"Money_0{2 + i % 4}.wav", at, -13, note="coins for tails")
# Shot 7: tailless rats trot past
for i, at in enumerate((44.88, 45.6, 46.3, 46.74)):
    squeak(at, -11, 1 + i % 3, "tailless rat")
# Shot 8: snip, release, breed
m.place(UI / "switch_002.ogg", 50.12, -9, note="snip")
squeak(51.18, -11, 3, "let go")
squeak(52.6, -14, 1, "nest")
squeak(53.38, -14, 2, "more tails")
# Shot 9: cart of cages, the rat farm
m.place(LIB / "kenney-rpg/creak1.ogg", 54.46, -12, note="smugglers' cart")
for i, at in enumerate((58.0, 58.5, 59.0)):
    squeak(at, -13, 1 + i % 3, "rat farm")
# Shots 10-11: the sign comes down
m.place(IMPACT / "impactPlank_medium_002.ogg", 60.6, -9, note="reward sign taken down")
squeak(62.84, -12, 2, "tailless rat by the jar")

m.finish()

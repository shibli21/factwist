"""Sound for "Why 21 Elephants Crossed the Brooklyn Bridge" (014-bridge-elephants).
Run: python videos/014-bridge-elephants/sounds.py
Library sounds only (no generated effects: the ElevenLabs account had no credits left)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, STEPS_WOOD, Mix  # noqa: E402

LENGTH = 2084 / 30
m = Mix(__file__, length=LENGTH)
UI = LIB / "kenney-interface"
RPG = LIB / "kenney-rpg"
GEN = LIB / "rubberduck-general-100-2"
SWISH = LIB / "artisticdude-swishes"
CROWD = LIB / "starninjas-crowd/crowd_shouting_0.ogg"
APPLAUSE = LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav"
PLOD = [IMPACT / f"impactSoft_heavy_00{i}.ogg" for i in (0, 1, 2, 3)]
PLANK = [IMPACT / f"impactPlank_medium_00{i}.ogg" for i in (0, 1, 2, 3)]

# Music: always there; rises through the crossing, low under the reveal, fades in the last second
m.music(LIB / "music/bgm-decisions.mp3",
        [(0.00, -40), (0.30, -24), (30.1, -23), (33.0, -20), (37.9, -17), (42.0, -17), (44.8, -20), (46.8, -24),
         (LENGTH - 1.0, -24), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Cuts: a short swish on each push or whip
for at in (4.34, 9.51, 11.32, 22.59, 30.13, 36.85, 46.80, 64.91):
    m.place(SWISH / "swish-9.wav", at - 0.08, -15, note="cut")

# Shot 1: the elephants come down the deck at night
for i, at in enumerate((0.30, 0.95, 1.60, 2.25, 2.90, 3.55)):
    m.place(PLOD[i % 4], at, -13, note="elephant step on the deck")
m.place(RPG / "creak1.ogg", 2.20, -18, note="deck planks creak")
# Shot 2: the banner, the tape measure
m.place(RPG / "cloth1.ogg", 5.25, -11, note="OPENED MAY 1883 banner unrolls")
m.place(GEN / "sfx100v2_loop_water_01.ogg", 6.2, -27, fade_in=0.5, fade_out=0.5, length=3.2, note="river, from the bank")
m.place(PLANK[0], 7.66, -11, note="1,595 FEET")
# Shot 3: the doubter steps back
m.place(STEPS_WOOD[0], 10.20, -15, note="step back")
m.place(STEPS_WOOD[2], 10.50, -16, note="step back")
# Shots 4-6: the stairs
m.place(CROWD, 11.40, -26, fade_in=0.4, fade_out=0.3, length=6.9, note="holiday crowd on the stairs")
for i, at in enumerate((11.9, 12.3, 12.75, 13.2, 13.6, 14.05)):
    m.place(STEPS_WOOD[i % 4], at, -19, note="feet on the wooden steps")
m.place(IMPACT / "impactWood_medium_000.ogg", 15.14, -8, note="she sits down hard on a step")
m.place(CROWD, 16.34, -19, fade_in=0.15, fade_out=0.3, length=1.9, note="the shout goes up the stairs")
m.place(CROWD, 18.25, -16, fade_in=0.3, fade_out=1.0, length=3.2, note="the crowd presses for the foot of the stairs")
for i, at in enumerate((19.35, 19.65, 19.95, 20.25, 20.55, 20.85)):
    m.place(IMPACT / f"impactGeneric_light_00{i % 4}.ogg", at, -14, note="a hat rolls down the steps")
# Shots 7-8: the bridge office
m.place(RPG / "bookPlace2.ogg", 23.88, -13, note="Barnum taps the poster")
m.place(PLANK[1], 26.60, -9, note="the NO card")
m.place(RPG / "bookFlip1.ogg", 27.80, -8, note="1883 flips to 1884")
m.place(RPG / "bookFlip2.ogg", 29.14, -9, note="the card turns over")
m.place(UI / "confirmation_001.ogg", 29.32, -13, note="YES")
# Shot 9: the crossing; the counters tick up to 21 and 17
m.place(CROWD, 30.3, -28, fade_in=0.5, fade_out=0.6, length=9.4, note="spectators on the promenade")
for i in range(12):
    m.place(PLOD[i % 4], 30.35 + i * 0.55, -15, note="elephants and camels on the deck")
for i in range(1, 21):
    m.place(UI / "tick_001.ogg", 30.4 + i * (32.88 - 30.4) / 21, -21, note="elephant counter")
m.place(PLANK[2], 32.88, -10, note="21")
for i in range(1, 17):
    m.place(UI / "tick_002.ogg", 33.13 + i * (34.02 - 33.13) / 17, -21, note="camel counter")
m.place(PLANK[3], 34.02, -10, note="17")
m.place(IMPACT / "impactWood_light_000.ogg", 35.60, -11, note="MANHATTAN arm")
m.place(IMPACT / "impactWood_light_001.ogg", 36.28, -11, note="BROOKLYN arm")
# Shot 10: Jumbo, the crowd, the poster, the cable
for i, at in enumerate((37.05, 37.95, 38.85, 39.75, 40.65, 41.55)):
    m.place(IMPACT / f"impactPunch_heavy_00{i % 4}.ogg", at, -11, note="Jumbo's step")
m.place(PLANK[0], 37.88, -9, note="JUMBO board")
m.place(APPLAUSE, 39.90, -17, fade_in=0.3, fade_out=1.0, length=3.2, note="thousands watched")
m.place(RPG / "cloth2.ogg", 42.75, -13, note="Barnum points at his poster")
m.place(RPG / "creak2.ogg", 45.20, -15, note="up the ropes to the main cable")
# Shot 11: the blueprint
m.place(UI / "pluck_001.ogg", 48.74, -12, note="cables 1 and 2 light up")
m.place(UI / "pluck_002.ogg", 48.86, -12, note="cables 3 and 4")
m.place(PLANK[1], 51.52, -11, note="5,000+ STEEL WIRES")
m.place(IMPACT / "impactMetal_heavy_000.ogg", 54.08, -6, note="the LOAD drops onto the hook")
m.place(UI / "scroll_001.ogg", 55.10, -13, note="the needle swings")
m.place(PLANK[2], 55.54, -10, note="6x")
for i in range(8):
    m.place(UI / "tick_004.ogg", 58.71 + i * 0.09, -17, note="a wire turns dull red")
m.place(UI / "glass_002.ogg", 58.72, -13, note="the inspector's lens")
m.place(IMPACT / "impactTin_medium_000.ogg", 59.48, -9, note="BAD WIRE")
for i in range(10):
    m.place(UI / "click_002.ogg", 62.48 + i * 0.075, -18, note="new wires click in round the edge")
m.place(PLANK[3], 62.86, -10, note="+150")
m.place(IMPACT / "impactMetal_medium_000.ogg", 63.28, -10, note="the ring closes")
# Shot 12: today
m.place(GEN / "sfx100v2_loop_highway.ogg", 64.95, -22, fade_in=0.3, fade_out=0.9, length=LENGTH - 64.95, note="traffic")
m.place(LIB / "yaroslav-car-pass/car1.wav", 65.3, -17, fade_in=0.2, fade_out=0.8, length=3.0, note="a car passes under the camera")
m.place(PLANK[0], 67.08, -9, note="100,000 A DAY")

m.finish()

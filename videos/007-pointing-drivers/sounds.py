"""Sound for "Why Japanese Train Drivers Point at Nothing" (007-pointing-drivers).
Run: python videos/007-pointing-drivers/sounds.py
Library sounds only (no generated effects: the ElevenLabs account had no credits left)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, Mix  # noqa: E402

LENGTH = 1944 / 30
m = Mix(__file__, length=LENGTH)
UI = LIB / "kenney-interface"
SW = LIB / "artisticdude-swishes"
CAR = LIB / "yaroslav-car-pass/car1.wav"
OUT = LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg"
BIRDS = LIB / "isaiah-birds/birds-isaiah658_0.ogg"

# Music: always there; rises through the skipped check, low under the reveal, fades in the last second
m.music(LIB / "music/bgm-decisions.mp3",
        [(0.00, -40), (0.30, -24), (25.5, -23), (31.0, -19), (35.3, -17), (36.2, -24), (LENGTH - 1.0, -24), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Beds: a rolling rumble in the cab shots (a passing-car recording, low), open air on the platform
m.place(CAR, 0.00, -24, fade_in=0.4, fade_out=0.6, length=14.4, loop=True, note="train rolling (cab)")
m.place(OUT, 14.40, -28, fade_in=0.3, fade_out=0.4, length=11.1, loop=True, note="platform air")
m.place(BIRDS, 14.40, -29, fade_in=0.3, fade_out=0.4, length=11.1, loop=True, note="platform birds")
m.place(CAR, 25.50, -23, fade_in=0.4, fade_out=0.5, length=10.25, loop=True, note="train rolling (dusk cab)")

# Each point is a swish; each call a soft confirm
for at, note in ((1.04, "points at empty air"), (9.74, "points at the signal"), (12.48, "points at the speedometer"), (16.50, "conductor points along the train")):
    m.place(SW / "swish-7.wav", at, -12, note=note)
m.place(UI / "confirmation_002.ogg", 11.30, -14, note="calls the colour")
m.place(UI / "confirmation_002.ogg", 13.52, -15, note="calls the speed")
m.place(UI / "confirmation_001.ogg", 18.48, -13, note="calls it clear")
# Shot 4: the tourist's camera, the trainee's half-hearted point
m.place(LIB / "owlish-home-202/Camera/Camera_01.wav", 20.00, -13, note="tourist camera")
m.place(SW / "swish-3.wav", 21.80, -16, note="trainee points, feeling silly")
# Shots 5-6: no point, no call; the red signal slides by
m.place(UI / "error_004.ogg", 30.52, -12, note="red signal, unseen")
m.place(UI / "error_006.ogg", 35.34, -10, note="'Green.'")
# Shots 7-8: lamps
m.place(UI / "switch_002.ogg", 39.06, -12, note="EYES lamp")
m.place(UI / "glitch_001.ogg", 41.00, -16, note="autopilot flicker")
m.place(UI / "switch_003.ogg", 42.64, -11, note="ARM lamp")
m.place(UI / "switch_004.ogg", 43.94, -11, note="MOUTH lamp")
m.place(UI / "switch_005.ogg", 45.08, -11, note="EARS lamp")
m.place(UI / "confirmation_003.ogg", 46.04, -12, note="4 CHECKS")
# Shot 9: the rulebook
m.place(LIB / "kenney-rpg/bookOpen.ogg", 49.66, -11, note="rulebook opens")
m.place(IMPACT / "impactPlank_medium_001.ogg", 51.80, -11, note="1913 stamp")
# Shots 10-11: the test board
for i, at in enumerate((57.80, 58.32, 58.80)):
    m.place(UI / "error_004.ogg", at, -14, note="a lamp turns red")
m.place(UI / "confirmation_004.ogg", 62.04, -12, note="mistakes cut")
m.place(IMPACT / "impactPlank_medium_003.ogg", 63.02, -9, note="-85% lands")

m.finish()

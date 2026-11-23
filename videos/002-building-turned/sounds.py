"""Sound for "The Building That Turned Around". Run: python videos/002-building-turned/sounds.py
Edit the lines below to move, add or remove a sound, then run again; the picture is not re-rendered.
Generated sounds are quiet files (peaks 0.07 to 0.43), so several carry a positive level."""
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine/tools"))
from mixlib import IMPACT, LIB, STEPS_WOOD, Mix  # noqa: E402

LENGTH = 63.3
m = Mix(__file__, length=LENGTH)
random.seed(1930)
UI, RPG = LIB / "kenney-interface", LIB / "kenney-rpg"
AMB = LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg"

# Music: suspense bed that builds to the push, drops out for "And nothing happened", sits low under the
# explanation and is gone before the last sentence (61.26 s).
m.music(LIB / "music/bgm-decisions.mp3",
        [(0.0, -60), (0.4, -23), (27.4, -22), (33.4, -19), (37.9, -15), (38.4, -15), (38.8, -60), (43.9, -60),
         (44.6, -24), (58.4, -24), (60.6, -60), (LENGTH, -60)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Street air on the site shots
for a, b in ((0.0, 11.1), (33.35, 38.3), (44.15, LENGTH)):
    m.place(AMB, a, -27, fade_in=0.3, fade_out=0.4, length=b - a, loop=True, note="street air")

# Shot 1 hook (0 to 5.16): rollers rumble, levers pumped 1.5 times a second
m.place(m.sfx / "roller-rumble.mp3", 0.0, -2, fade_in=0.2, fade_out=0.5, length=5.0, note="generated: rollers")
t = 0.3
while t < 4.9:
    m.place(IMPACT / f"impactMetal_light_00{int(t * 3) % 5}.ogg", t, -15, note="push lever")
    t += 0.667
# Shot 3 plan: the model block lands 0.48 s after "Knock" (12.24)
m.place(IMPACT / "impactWood_medium_001.ogg", 12.72, -6, note="block knocked over")
# Shot 4 problem (12.98 to 18.16): the exchange rings, then stops dead on "quiet" (17.46)
m.place(m.sfx / "exchange.mp3", 12.9, 8, fade_in=0.1, fade_out=0.3, length=2.3, note="generated: exchange bells")
m.place(m.sfx / "exchange.mp3", 15.2, 8, fade_in=0.1, fade_out=0.08, length=2.22, note="generated: exchange bells, cut on 'quiet'")
t = 13.1
while t < 17.3:
    m.place(UI / f"click_00{random.randint(1, 5)}.ogg", t, -17, note="switchboard plug")
    t += random.uniform(0.25, 0.5)
# Shot 5 idea: the block is stood up ("Don't" 21.88) and turned ("Turn" 22.84)
m.place(IMPACT / "impactWood_light_002.ogg", 22.4, -10, note="block stood up")
m.place(RPG / "creak2.ogg", 22.8, -12, fade_out=0.2, length=0.9, note="block turned")
# Shot 6 laugh (24.08 to 27.45): laughter from "laughed" (24.7), the plate from just before "dinner plate" (27.08)
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", 24.5, -11, fade_out=0.4, length=2.9, note="managers laugh")
m.place(m.sfx / "plate-spin.mp3", 26.2, -12, fade_out=0.2, length=1.35, note="generated: plate spins")
# Shot 7 cup (27.45 to 33.35): a quiet room, the wall clock
for i in range(6):
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_002.ogg"), 27.9 + i, -16, note="clock")
# Shot 8a lift (33.35 to 36.1): cranks, then the building groans up on "lifted" (35.04)
t = 33.6
while t < 36.0:
    m.place(RPG / "metalClick.ogg", t, -13, note="jack crank")
    t += 0.49
m.place(m.sfx / "lift-groan.mp3", 34.75, 0, fade_out=0.3, length=2.4, note="generated: building lifted")
# Shot 8b push (36.1 to 38.29): rollers under load, levers
m.place(m.sfx / "roller-rumble.mp3", 36.1, 0, fade_in=0.15, fade_out=0.25, length=2.3, note="generated: rollers")
for at in (36.5, 37.17, 37.84):
    m.place(IMPACT / "impactMetal_light_002.ogg", at, -14, note="push lever")
# Shot 9 nothing (38.29 to 44.15): silence and the clock; plugs again once "the staff kept working" (42.1)
for i in range(6):
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_002.ogg"), 38.6 + i, -15, note="clock")
m.place(RPG / "cloth2.ogg", 39.3, -14, note="shrug")
t = 42.0
while t < 43.9:
    m.place(UI / f"click_00{random.randint(1, 5)}.ogg", t, -17, note="switchboard plug")
    t += random.uniform(0.25, 0.45)
# Shot 10 why (44.15 to 49.28): the board pops up on "fifteen" (46.38)
m.place(m.sfx / "roller-rumble.mp3", 44.3, -9, fade_in=0.5, fade_out=0.6, length=4.9, note="generated: rollers, far")
m.place(UI / "drop_002.ogg", 46.33, -9, note="measuring board")
# Shot 11 hoses (49.28 to 53.16)
m.place(m.sfx / "roller-rumble.mp3", 49.3, -6, fade_in=0.3, fade_out=0.4, length=3.8, note="generated: rollers")
for at, name in ((50.3, "creak1"), (51.6, "creak3"), (52.4, "creak2")):
    m.place(RPG / f"{name}.ogg", at, -13, fade_out=0.2, length=0.9, note="hoses pull out")
# Shot 12 door (53.16 to 58.5): feet on the plank ramp, the door
t = 53.4
while t < 58.3:
    m.place(random.choice(STEPS_WOOD), t, -17 + random.uniform(-2, 2), note="people on the ramp")
    t += random.uniform(0.3, 0.5)
m.place(RPG / "doorOpen_1.ogg", 55.3, -14, note="front door")
m.place(RPG / "doorClose_2.ogg", 57.2, -15, note="front door")
# Shot 13 last (58.5 to 63.3): the turn finishes (60.6), the banner drops on "ninety" (59.12), one phone rings after "stopped" (62.1)
m.place(m.sfx / "roller-rumble.mp3", 58.5, 0, fade_in=0.15, fade_out=0.3, length=2.2, note="generated: rollers")
m.place(RPG / "cloth1.ogg", 59.12, -8, note="banner unfurls")
m.place(IMPACT / "impactWood_heavy_002.ogg", 60.6, -7, note="building comes to rest")
m.place(m.sfx / "phone-ring.mp3", 62.35, 8, fade_out=0.15, length=0.93, note="generated: one phone rings")

m.finish()

"""Sound for "A Road That Vanishes Twice a Day" (098-road-vanishes-twice-a-day), the Roadwoven-style cut.
Run: python engine/tools/mix.py 098-road-vanishes-twice-a-day
Library sounds only (CC0 except the music). Times follow the flights in timing.json (CUT) and the word times (W); the few
literal times are the ones the place files keep as constants (named beside each line)."""

# Music: a subtle bed from the first second to the end (this video does not loop, so it fades in and out at the ends);
# it rises a little at the crash and settles for the closing lines.
m.music(
    MUSIC,
    [(0.0, -60), (0.4, -24), (CUT["peloton"], -21), (CUT["hero"], -23), (LENGTH - 1.5, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: the sea under the whole video, gulls over the flats and the island
m.place(WATER / "loop_water_01.ogg", 0, -29, fade_in=0.5, fade_out=1.0, length=LENGTH, loop=True, note="sea bed")
m.place(BIRDS, 0, -29, fade_in=0.5, fade_out=0.8, length=CUT["tide"], loop=True, note="gulls over the flats")
m.place(BIRDS, CUT["hero"], -30, fade_in=0.5, fade_out=1.0, length=W["passage"] - CUT["hero"], loop=True, note="gulls at the island")

# Shore (causeway.js): the 4 KM tape, then the road is laid chunk by chunk (T_BUILD = W.build + 0.02, one chunk every 0.115 s)
m.place(UI / "maximize_004.ogg", W["island"] - 0.25, -18, note="the 4 KM tape grows across the flats")
m.place(UI / "drop_002.ogg", W["island"] - 0.1, -14, note="4 KM label")
for i in range(30):
    t = W["build"] + 0.02 + i * 0.115
    m.place(IMPACT / f"impactMining_00{i % 5}.ogg", t + 0.12, -22 + (i % 3) * 1.5, note=f"road chunk {i + 1} is laid")
for i in range(0, 30, 3):
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_002.ogg"), W["build"] + 0.15 + i * 0.115, -20, note="link of road")

# Tide (causeway.js): the sea rises from 9.6 to 12.6, the 4 M pole, the dial and the barrier
m.place(WATER / "loop_water_02.ogg", CUT["tide"] + 0.05, -17, fade_in=1.2, fade_out=1.0, length=3.8, note="the tide comes back")
m.place(WATER / "splash_03.ogg", W["tideBack"] + 0.3, -16, note="first wave over the road")
m.place(UI / "drop_002.ogg", W["four2"] - 0.1, -14, note="4 M label")
m.place(UI / "maximize_006.ogg", W["four2"] - 0.25, -19, note="the 4 M mark lights")
m.place(WATER / "bubble_02.ogg", W["covers"], -20, note="water closes over the road")
for i, t in enumerate((12.7, 13.2, 13.7, 14.2)):
    m.place(UI / "tick_004.ogg", t, -25, note="the dial's hand ticks")
m.place(WATER / "loop_water_03.ogg", 13.9, -20, fade_in=0.3, fade_out=0.6, length=1.4, note="the water drains off the road")
m.place(UI / "drop_001.ogg", W["ninety"] - 0.1, -14, note="90 MIN label")
m.place(IMPACT / "impactMetal_medium_001.ogg", W["ninety"] - 0.05, -13, note="the barrier lifts (T_BARRIER_UP)")
m.place(UI / "confirmation_002.ogg", W["ninety"] + 0.35, -15, note="the lamp turns green: the window is open")

# Caught (causeway.js): cars stall halfway, the water rises
m.place(WATER / "loop_water_02.ogg", CUT["caught"] + 0.2, -17, fade_in=1.0, fade_out=1.0, length=5.0, note="the water rises round the cars")
m.place(IMPACT / "impactSoft_medium_001.ogg", 19.7, -13, note="the cars stall (T_STALL)")
m.place(UI / "error_004.ogg", W["halfway"] - 0.1, -15, note="STRANDED label")
for i, t in enumerate((19.95, 20.3, 20.65, 21.0, 21.35, 21.7)):
    m.place(UI / "tick_004.ogg", t, -22, note="hazard lamps tick")
m.place(WATER / "splash_05.ogg", W["rising"], -17, note="water laps at the doors")

# Tower (tower.js): the towers rise one after another (defs in tower.js: 23.0, 23.6, 24.1, 24.6, 25.1, 25.6)
m.place(WATER / "loop_water_01.ogg", CUT["tower"], -21, fade_in=0.3, fade_out=0.5, length=CUT["mud"] - CUT["tower"], loop=True, note="sea round the towers")
for t in (23.0, 23.6, 24.1, 24.6, 25.1, 25.6):
    m.place(IMPACT / "impactMetal_medium_003.ogg", t + 0.35, -13, note="a refuge tower is raised")
m.place(IMPACT / "impactMining_001.ogg", 23.05, -12, note="the first tower lands")
m.place(UI / "drop_003.ogg", W["thisIs"] - 0.05, -14, note="REFUGE TOWER label")

# Mud (mud.js): the film spreads from W.mud - 0.4, puddles, weed; 1999; the peloton crash (bakePhysics, strikes at 35.5 to 37.5)
m.place(WATER / "slime_04.ogg", W["mud"] - 0.3, -18, note="mud spreads over the road")
m.place(WATER / "slime_09.ogg", W["mud"] + 0.9, -19, note="more mud")
m.place(UI / "error_004.ogg", W["slippery"] - 0.1, -16, note="SLIPPERY label")
m.place(UI / "drop_002.ogg", W["y1999"] - 0.05, -14, note="1999 label")
m.place(UI / "drop_004.ogg", W["riders"] - 0.1, -14, note="25 RIDERS label")
HITS = [(35.45, "light_000"), (35.55, "light_001"), (35.68, "light_002"), (35.8, "medium_000"), (35.9, "light_003"), (36.0, "light_004"),
        (36.1, "medium_001"), (36.2, "light_000"), (36.3, "light_002"), (36.4, "medium_002"), (36.5, "light_001"), (36.6, "light_003"),
        (36.7, "light_004"), (36.8, "medium_003"), (36.95, "light_000"), (37.1, "light_002"), (37.25, "light_001"), (37.4, "light_003")]
for i, (t, n) in enumerate(HITS):
    m.place(IMPACT / f"impactMetal_{n}.ogg", t, -15 - (i % 4) * 1.5, note="bikes clatter down")
m.place(IMPACT / "impactSoft_medium_002.ogg", 35.5, -12, note="the front rows slip")

# Hero (causeway.js): the sea washes over the road, the name, the place, the last line
m.place(WATER / "loop_water_02.ogg", 40.4, -16, fade_in=1.2, fade_out=1.0, length=3.4, note="the sea washes the road clean")
m.place(WATER / "splash_04.ogg", W["washes"], -15, note="a wave over the road")
m.place(UI / "drop_002.ogg", W["passage"] - 0.1, -14, note="PASSAGE DU GOIS label")
m.place(UI / "drop_004.ogg", W["france"] - 0.05, -15, note="FRANCE label")
m.place(UI / "confirmation_004.ogg", W["congrats"], -13, note="congratulations")
m.place(WATER / "loop_water_03.ogg", 45.0, -19, fade_in=0.2, fade_out=0.5, length=1.0, note="the sea drains away")
m.place(UI / "drop_001.ogg", W["twice"] - 0.1, -14, note="TWICE A DAY label")
m.place(WATER / "loop_water_02.ogg", W["vanishes"] - 0.1, -16, fade_in=0.4, fade_out=0.6, length=1.9, note="the sea comes back: the road vanishes")
m.place(WATER / "splash_06.ogg", 47.9, -15, note="the road is under water")

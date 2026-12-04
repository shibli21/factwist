"""Sound for "How a Boat Climbs a 24-Metre Hill" (097-wheel-lifts-boats), the Roadwoven-style cut.
Run: python engine/tools/mix.py 097-wheel-lifts-boats
Library sounds only (CC0 except the music). Times follow the flights in timing.json (CUT) and the word times (W);
the few literal times are the ones the place files keep as constants (named beside each line)."""

# Music: a subtle bed from the first second to the end (this video does not loop, so it fades in and out at the ends);
# it rises a little under the turning wheel and settles for the closing lines.
m.music(
    MUSIC,
    [(0.0, -60), (0.4, -24), (CUT["reveal"], -23), (W["turns"], -19), (CUT["hero"], -22), (LENGTH - 1.5, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: canal water under the whole video, birds on the banks, a machine hum while the wheel turns
m.place(WATER / "loop_water_01.ogg", 0, -29, fade_in=0.5, fade_out=1.0, length=LENGTH, loop=True, note="canal water bed")
m.place(BIRDS, 0, -30, fade_in=0.5, fade_out=1.0, length=CUT["reveal"], loop=True, note="birds on the banks")
m.place(LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav", 47.2, -27, fade_in=0.5, fade_out=0.8, length=6.0, note="machine hum while the wheel turns (a drinks-fridge drone, low)")

# The one whip: from the hillside to the wheel (the other joins are hard cuts)
m.place(SWISH / "swish-9.wav", CUT["wheel"] - 0.09, -15, note="whip pan to the wheel")

# Hillside (locks.js): the 24 M ruler, the boat stops at the slope, the first lock is dug and fills, ten more are dug
m.place(UI / "drop_002.ogg", W["hill24"], -14, note="24 M label")
m.place(UI / "maximize_004.ogg", W["hill24"] - 0.1, -18, note="the ruler grows up to the upper canal")
m.place(IMPACT / "impactSoft_heavy_001.ogg", W["uphill"], -13, note="the boat stops at the grass: can't sail uphill")
m.place(IMPACT / "impactMining_001.ogg", 7.15, -9, note="the first lock is dug (locks.js DIG[0] = 7.0)")
m.place(WATER / "splash_03.ogg", 7.85, -13, note="water floods the first chamber")
m.place(WATER / "loop_water_02.ogg", 8.4, -17, fade_in=0.2, fade_out=0.3, length=1.8, note="the lock fills and lifts the boat")
m.place(WATER / "splash_05.ogg", 10.25, -12, note="the water settles at the top of the lock")
m.place(UI / "tick_001.ogg", 8.0, -16, note="lock number 1")
for k in range(1, 11):  # locks.js: lock k is dug at 11.2 + 0.3 * (k - 1)
    t = 11.2 + 0.3 * (k - 1)
    m.place(IMPACT / f"impactMining_00{k % 5}.ogg", t + 0.1, -12 - (k % 3), note=f"lock {k + 1} is dug")
    m.place(UI / ("tick_001.ogg" if k % 2 else "tick_002.ogg"), t + 0.5, -16, note=f"lock number {k + 1}")
for a, b in ((15.8, 16.8), (17.4, 18.4)):
    m.place(WATER / "loop_water_03.ogg", a, -17, fade_in=0.2, fade_out=0.3, length=b - a, note="the lock fills")
for i in range(35):
    m.place(UI / "tick_004.ogg", 14.9 + i * 0.1, -24 + (i % 2) * 2, note="the clock racing through a day")
m.place(UI / "drop_001.ogg", W["day"] - 0.3, -14, note="NEARLY A DAY label")

# Wheel (wheel.js): it rises out of the ground, two arms, the boat floats in, the gate slams shut
m.place(IMPACT / "impactMetal_heavy_001.ogg", 19.3, -9, note="the wheel rises out of the pit")
m.place(IMPACT / "impactMetal_medium_003.ogg", 20.3, -12, note="the wheel settles")
m.place(UI / "drop_002.ogg", W["tons"] - 0.1, -14, note="1,800 TONNES label")
m.place(UI / "drop_001.ogg", W["arms"], -14, note="2 ARMS label")
m.place(WATER / "splash_05.ogg", 26.5, -16, note="the boat floats into the gondola")
m.place(WATER / "loop_water_01.ogg", 25.7, -19, fade_in=0.3, fade_out=0.5, length=3.0, note="water moves as the boat enters")
m.place(IMPACT / "impactMetal_heavy_002.ogg", W["gates"] + 0.65, -8, note="the gate slams shut (wheel.js T_GATE_CLOSE)")
m.place(IMPACT / "impactMetal_medium_003.ogg", W["gates"] + 0.85, -11, note="gate settles")

# Reveal (reveal.js): the crane lowers the boat, the ghost beam tips, it does not, the water drops spill
m.place(WATER / "splash_02.ogg", 30.9, -9, note="the boat touches the water")
m.place(UI / "drop_003.ogg", W["weighs"], -14, note="A BOAT WEIGHS TONS label")
m.place(SWISH / "swish-4.wav", W["stone"] - 1.15, -17, note="the ghost beam starts to drop")
m.place(UI / "error_004.ogg", W["stone"] - 0.55, -17, note="SHOULD DROP label")
m.place(IMPACT / "impactMetal_heavy_000.ogg", W["stone"] + 0.5, -12, note="the ghost beam slams down")
m.place(UI / "confirmation_003.ogg", W["doesnt"] + 0.1, -12, note="It doesn't: LEVEL")
m.place(UI / "maximize_006.ogg", W["pushes"] + 0.1, -18, note="the displaced water lifts out")
m.place(WATER / "bubble_02.ogg", W["pushes"] + 0.4, -17, note="bubbles as the water lifts")
m.place(UI / "drop_004.ogg", W["displaces"], -15, note="WATER OUT label")
for i in range(26):
    m.place(WATER / f"splash_{(i % 6) + 6:02d}.ogg", W["displaces"] + 0.45 + i * 0.075 + (i % 3) * 0.02, -24 - (i % 4), note="water drops spill into the tray")
m.place(UI / "confirmation_002.ogg", W["same"], -11, note="SAME WEIGHT: the equals sign lights")

# Kettles: "must take enormous power. It doesn't."; eight kettles come to the boil one by one
m.place(UI / "error_004.ogg", W["power"] - 0.9, -16, note="ENORMOUS POWER? label")
m.place(WATER / "loop_bubbles_1.ogg", W["half"] + 0.14, -22, fade_in=0.4, fade_out=0.5, length=CUT["turn"] - W["half"], loop=True, note="kettles boiling")
for i in range(8):
    m.place(UI / "tick_004.ogg", W["half"] + 0.14 + i * 0.34, -16, note=f"kettle {i + 1} boils")
m.place(UI / "drop_002.ogg", W["eight"] - 0.2, -14, note="8 KETTLES label")

# Turn and top: the wheel turns, the boat rises 24 m, the gates open, the boat sails out
m.place(IMPACT / "impactMetal_heavy_001.ogg", 47.5, -13, note="the wheel starts to turn")
m.place(UI / "drop_001.ogg", W["m24"], -14, note="24 M label")
m.place(IMPACT / "impactMetal_medium_001.ogg", W["open"] + 0.05, -10, note="the gates open at the top")
m.place(WATER / "splash_04.ogg", W["sails"] + 0.3, -15, note="the boat sails out")
m.place(UI / "drop_003.ogg", W["sails"] + 0.9, -15, note="CANAL IN THE AIR label")

# The close: the name, the place, and the last line
m.place(UI / "drop_002.ogg", W["falkirk"], -14, note="FALKIRK WHEEL label")
m.place(UI / "drop_004.ogg", W["scotland"] + 0.4, -15, note="SCOTLAND label")
m.place(UI / "confirmation_004.ogg", W["built"], -13, note="congratulations: you have built it")

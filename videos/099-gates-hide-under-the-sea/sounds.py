"""Sound for "The Gates That Hide Under the Sea" (099-gates-hide-under-the-sea), the Roadwoven-style cut.
Run: python engine/tools/mix.py 099-gates-hide-under-the-sea
Library sounds only (CC0 except the music). Times follow the flights in timing.json (CUT) and the word times (W);
the few literal times are the ones the place files keep as constants (named beside each line)."""

# Music: a subtle bed from the first second to the end (this video does not loop, so it fades in and out at the ends);
# it rises a little as the gates stand up together and settles for the closing lines.
m.music(
    MUSIC,
    [(0.0, -60), (0.4, -24), (CUT["reveal"], -23), (W["together"], -19), (CUT["aerial"], -21), (LENGTH - 1.5, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: lagoon water under the whole video, birds over the city and the harbour, a deep hum while the air is pumped
m.place(WATER / "loop_water_01.ogg", 0, -29, fade_in=0.5, fade_out=1.0, length=LENGTH, loop=True, note="lagoon water bed")
m.place(BIRDS, 0, -30, fade_in=0.5, fade_out=1.0, length=CUT["reveal"], loop=True, note="gulls over the city and the harbour")
m.place(LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav", W["pump"], -27, fade_in=0.5, fade_out=0.8, length=4.5, note="the compressor hum (a fridge drone, low)")

# Joins: the picture cuts, a swish on the two biggest place changes
m.place(SWISH / "swish-9.wav", CUT["reveal"] - 0.09, -17, note="cut to the glass tank")
m.place(SWISH / "swish-4.wav", CUT["barrier"] - 0.09, -17, note="cut to the barrier")

# Venice (venice.js): the sea walks in, the squares and pavements are raised, 1966, 194 cm
m.place(WATER / "splash_03.ogg", 4.5, -14, note="the sea comes over the quay (venice.js LV)")
m.place(WATER / "loop_water_02.ogg", 4.5, -18, fade_in=0.3, fade_out=0.5, length=2.0, note="water spreads over the piazza")
for i, t in enumerate((6.7, 7.1, 7.65)):
    m.place(IMPACT / f"impactSoft_heavy_00{i}.ogg", t, -11, note=f"paving slab {i + 1} rises (venice.js T_SLAB)")
m.place(IMPACT / "impactMining_001.ogg", W["pavements"] + 0.1, -12, note="the pavements rise")
m.place(UI / "drop_001.ogg", W["y1966"], -14, note="1966 label")
m.place(WATER / "loop_water_03.ogg", W["rose"], -17, fade_in=0.4, fade_out=0.6, length=3.2, note="the water rises to 194 cm")
m.place(UI / "drop_002.ogg", W["two"], -14, note="194 CM label")
m.place(UI / "maximize_004.ogg", W["two"] - 0.1, -18, note="the glowing line sweeps out")

# Inlet (inlet.js): ships pass, the ferry brakes, the wall that cannot be built, the gates are laid
m.place(UI / "drop_003.ogg", W["ships"], -15, note="SHIPS EVERY DAY label")
m.place(WATER / "splash_05.ogg", 17.8, -19, note="bow wave of the ferry")
m.place(IMPACT / "impactSoft_heavy_001.ogg", W["wall"] - 0.55, -15, note="the ghost wall rises (inlet.js T_WALL)")
m.place(UI / "error_004.ogg", W["wall"], -15, note="NO WALL label")
m.place(IMPACT / "impactSoft_heavy_000.ogg", W["gates"] - 0.35, -17, note="the ghost wall goes")
for i in range(18):  # inlet.js: gate i drops onto the seabed at W.gates + 0.1 + 0.085 * i
    m.place(IMPACT / f"impactMetal_light_00{i % 5}.ogg", W["gates"] + 0.1 + 0.085 * i + 0.28, -20 - (i % 3), note=f"gate {i + 1} lands on the seabed")
m.place(UI / "drop_001.ogg", W["flat"], -14, note="ON THE SEABED label")

# Reveal (reveal.js): the glass tank, the hinge, the water floods in, too heavy, air, drain, the gate swings up
m.place(UI / "drop_002.ogg", W["steel"], -14, note="STEEL BOX label")
m.place(IMPACT / "impactMetal_medium_003.ogg", W["hinged"], -13, note="the hinge pins light up")
m.place(UI / "drop_001.ogg", W["hinged"] + 0.1, -15, note="HINGED label")
m.place(WATER / "loop_water_02.ogg", W["water"] - 0.4, -17, fade_in=0.2, fade_out=0.4, length=1.8, note="the box floods (reveal.js T_FLOOD)")
m.place(UI / "drop_003.ogg", W["water"], -15, note="FULL OF WATER label")
m.place(UI / "error_004.ogg", W["heavy"], -15, note="TOO HEAVY label")
m.place(IMPACT / "impactMetal_heavy_000.ogg", W["heavy"] + 0.5, -16, note="the pull fails: a dull clank")
m.place(UI / "maximize_006.ogg", W["pump"] + 0.05, -17, note="AIR IN: the compressor starts")
m.place(WATER / "loop_bubbles_1.ogg", W["air"], -19, fade_in=0.3, fade_out=0.6, length=CUT["barrier"] - W["air"] - 0.3, loop=True, note="air bubbles through the box")
m.place(UI / "drop_004.ogg", W["runs"], -15, note="WATER OUT label")
for i in range(26):
    m.place(WATER / f"splash_{(i % 6) + 6:02d}.ogg", W["runs"] + 0.1 + i * 0.062 + (i % 3) * 0.02, -25 - (i % 4), note="water drops spill out of the drain")
m.place(WATER / "splash_04.ogg", W["floats"] + 0.2, -15, note="the gate lifts off the housing")
m.place(IMPACT / "impactMetal_heavy_001.ogg", W["door"] + 0.35, -11, note="the gate locks upright like a door")
m.place(UI / "confirmation_003.ogg", W["upright"] + 0.35, -13, note="LIKE A DOOR label")

# Barrier (barrier.js): 78 gates are counted in, they rise together, the forecast marker, the rise again
m.place(UI / "drop_002.ogg", W["n78"] - 0.1, -14, note="the counter starts")
for k in range(21):  # barrier.js: step k of the count at T0 + 0.168 * k, T0 = W.n78 - 0.2
    m.place(UI / ("tick_001.ogg" if k % 2 else "tick_002.ogg"), W["n78"] - 0.2 + 0.168 * k + 0.06, -17 + (k // 7), note=f"count step {k + 1}")
m.place(UI / "confirmation_002.ogg", W["n78"] - 0.2 + 0.168 * 20 + 0.1, -12, note="78 GATES")
m.place(UI / "drop_003.ogg", W["three"], -15, note="3 OPENINGS label")
m.place(IMPACT / "impactMetal_heavy_002.ogg", W["together"] + 0.2, -9, note="the gates rise together")
m.place(WATER / "loop_water_03.ogg", W["together"], -16, fade_in=0.2, fade_out=0.8, length=2.2, note="the water churns as the gates stand up")
m.place(IMPACT / "impactMetal_medium_001.ogg", 42.1, -14, note="the gates lie down again (barrier.js UP)")
m.place(UI / "maximize_004.ogg", W["forecast"], -18, note="the forecast marker climbs")
m.place(UI / "drop_001.ogg", W["n110"], -14, note="110 CM label")
m.place(IMPACT / "impactMetal_heavy_000.ogg", 45.5, -10, note="the gates rise on the forecast")

# The close: 2020, the sea stays outside, the name, the place, the last line
m.place(UI / "drop_002.ogg", W["y2020"], -14, note="2020 label")
m.place(IMPACT / "impactMetal_heavy_001.ogg", W["rose2"] + 0.4, -10, note="the gates stand up for the first time")
m.place(WATER / "loop_water_03.ogg", W["rose2"] + 0.2, -17, fade_in=0.3, fade_out=0.8, length=2.6, note="the sea heaps up outside")
m.place(UI / "confirmation_003.ogg", W["outside"], -13, note="SEA STAYS OUT label")
m.place(UI / "drop_002.ogg", W["mose"], -14, note="MOSE label")
m.place(UI / "drop_004.ogg", W["venice"], -15, note="VENICE label")
m.place(IMPACT / "impactMetal_medium_003.ogg", 54.6, -14, note="the gates lie down as the tide goes")
m.place(IMPACT / "impactMetal_heavy_001.ogg", 56.2, -12, note="the gates stand up as the sea comes")
m.place(UI / "confirmation_004.ogg", W["built"], -13, note="congratulations: you have built it")

"""Sound for "Why Rome's Lumpy Concrete Heals Itself" (012-roman-concrete).
Run: python engine/tools/mix.py 012-roman-concrete --wav-only   (the full mix runs after the central render)
Times follow the places in timing.json (CUT) and the word times (W). Library sounds only (no generated effects).
Edit the lines below to adjust timing or levels and rerun; the picture is not rendered again."""

# Music: a subtle suspense bed under the whole video, rising through the crumbling and the month-long test,
# low again under the reveal, fading only in the last second
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s3"], -23), (W["crumble"], -19), (CUT["s4"], -22), (CUT["s5"] - 0.2, -23), (W["made"] - 0.2, -21),
     (CUT["s7"], -17), (CUT["s8"] - 0.3, -17), (CUT["s8"] + 0.45, -24), (CUT["s9"], -24), (W["repair"], -23), (W["kit"] + 0.36, -24),
     (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: open air at the ruin, the piazza and the building site; traffic under the car park; room tone in the lab
SHOP = LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav"
m.place(OUTSIDE, 0.00, -27, fade_in=0.3, fade_out=0.25, length=CUT["s2"], loop=True, note="ruin: open-air bed")
m.place(OUTSIDE, CUT["s2"], -28, fade_in=0.2, fade_out=0.25, length=CUT["s3"] - CUT["s2"], loop=True, note="piazza: open-air bed")
m.place(WATER / "loop_water_01.ogg", CUT["s2"], -30, fade_in=0.2, fade_out=0.4, length=3.0, loop=True, note="piazza: the fountain")
m.place(GEN / "sfx100v2_loop_highway.ogg", CUT["s3"], -27, fade_in=0.2, fade_out=0.25, length=CUT["s4"] - CUT["s3"], loop=True, note="car park: traffic")
m.place(OUTSIDE, CUT["s4"], -27, fade_in=0.2, fade_out=0.25, length=CUT["s5"] - CUT["s4"], loop=True, note="building site: open air")
m.place(BIRDS, CUT["s4"], -30, fade_in=0.4, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="building site: birds")
m.place(OUTSIDE, CUT["s5"], -27, fade_in=0.2, fade_out=0.25, length=CUT["s6"] - CUT["s5"], loop=True, note="ruin B: open-air bed")
m.place(SHOP, CUT["s6"], -30, fade_in=0.3, fade_out=0.3, length=CUT["s8"] - CUT["s6"], loop=True, note="lab: room tone")
m.place(OUTSIDE, CUT["s9"], -27, fade_in=0.2, fade_out=0.6, length=LENGTH - CUT["s9"], loop=True, note="site, later: open air")
m.place(BIRDS, CUT["s9"], -30, fade_in=0.3, fade_out=0.6, length=LENGTH - CUT["s9"], loop=True, note="site, later: birds")

# Whip pans where the place changes in space (s2 to Rome, s4 to the building site); the other joins are hard cuts and the
# one white flash (s7, a month later) is left silent
for i, at in enumerate((CUT["s2"], CUT["s4"])):
    m.place(SWISH / f"swish-{(9, 4)[i]}.wav", at - 0.09, -15, note="whip pan")

# Flight 1 (0.00-6.06): the magnifier glints, SLOPPY MIXING?, the clerk laughs
m.place(UI / "glass_002.ogg", 1.31, -17, note="glint on the magnifier")
m.place(UI / "error_004.ogg", W["sloppy"], -14, note="SLOPPY MIXING? label")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["sloppy"] + 0.12, -20, fade_out=0.3, length=1.1, note="the clerk laughs")

# Flight 2 (6.06-12.52): the Pantheon
m.place(UI / "glass_001.ogg", 8.44, -18, note="glint on the dome")
m.place(UI / "error_002.ogg", W["steel"], -13, note="NO STEEL label")
m.place(UI / "drop_003.ogg", W["y1900"], -12, note="1,900 YEARS label")

# Flight 3 (12.52-15.54): the chunk breaks off on "crumble" and smashes at the worker's feet (it lands 0.955 s later)
THUD = W["crumble"] + 0.955
m.place(GEN / "sfx100v2_stones_01.ogg", W["crumble"], -12, note="concrete breaks away")
m.place(IMPACT / "impactPunch_heavy_002.ogg", THUD, -6, note="chunk hits the ground")
m.place(GEN / "sfx100v2_stones_02.ogg", THUD + 0.03, -11, note="rubble scatters")
m.place(UI / "error_003.ogg", W["decades"] + 0.1, -15, note="A FEW DECADES label")

# Flight 4 (15.54-24.67): the scoop, the lime into the mix, the hiss and steam, the scoff, SOAK IT FIRST, LUMPS
LAND = 18.67 + 0.353  # TIP in site.js (POUR 17.92 + 0.75), plus the fall
m.place(GEN / "sfx100v2_stones_03.ogg", 17.52, -14, note="shovel into the quicklime")
m.place(UI / "drop_001.ogg", W["quicklime"], -15, note="QUICKLIME label")
m.place(WATER / "slime_04.ogg", LAND, -10, note="lime lands in the wet mix")
m.place(GEN / "sfx100v2_air_01.ogg", W["hisses"] - 0.05, -9, fade_out=0.4, note="the lime hisses")
m.place(GEN / "sfx100v2_air_02.ogg", W["steams"], -13, fade_out=0.6, note="steam")
m.place(WATER / "loop_bubbles_1.ogg", LAND + 0.1, -21, fade_in=0.5, fade_out=0.6, length=CUT["s5"] - LAND - 0.1, loop=True, note="the mix bubbles")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["scoffs"] - 0.05, -14, fade_out=0.25, length=0.7, note="the foreman scoffs")
m.place(UI / "drop_002.ogg", W["soak"], -14, note="SOAK IT FIRST! label")
m.place(UI / "error_001.ogg", W["lumps2"], -13, note="LUMPS label")

# Flight 5 (24.67-28.64): chalk rings on the lumps, LAZY MIXING
for i, at in enumerate((25.69, 26.22, 26.64, 26.83, 27.08, 27.42)):
    m.place(UI / f"scratch_00{i % 5 + 1}.ogg", at, -14, note="chalk ring round a lump")
m.place(UI / "drop_004.ogg", W["everywhere"], -16, note="LUMPS EVERYWHERE label")
m.place(UI / "error_005.ogg", W["sided"], -13, note="LAZY MIXING label")

# Flight 6 (28.64-43.64): the lab
m.place(UI / "drop_001.ogg", W["masic"], -16, note="ADMIR MASIC label")
m.place(RPG / "bookPlace1.ogg", W["tested"] + 0.05, -11, note="the Roman chunk set on the microscope stage")
m.place(UI / "switch_002.ogg", 36.46, -17, note="monitor shows the lump")
m.place(UI / "switch_005.ogg", 39.7, -14, note="monitor switches to the heat map")
m.place(UI / "drop_003.ogg", W["heat"], -14, note="GREAT HEAT label")
m.place(UI / "glass_004.ogg", W["quicklime2"], -15, note="glint on the quicklime jar")
m.place(IMPACT / "impactMining_002.ogg", 43.45, -7, note="mallet cracks the lumpy cylinder")
m.place(RPG / "metalClick.ogg", W["water"] + 0.05, -10, note="valve opens")
m.place(WATER / "loop_water_02.ogg", W["water"] + 0.4, -20, fade_in=0.2, fade_out=0.2, length=CUT["s7"] - W["water"] - 0.4, loop=True, note="water runs onto the cylinders")

# Flight 7 (43.64-48.64): a month later. Drips under both, then only under the one with no lumps
m.place(WATER / "loop_water_02.ogg", CUT["s7"], -24, fade_out=0.3, length=CUT["s8"] - CUT["s7"], loop=True, note="water trickling")
for k in range(16):
    at = CUT["s7"] + 0.15 + k * 0.3
    if at < W["stopped"]:
        m.place(WATER / f"bubble_0{k % 3 + 1}.ogg", at, -21, note="drip (with lumps)")
    if k % 2 == 0:
        m.place(WATER / f"bubble_0{(k + 1) % 3 + 1}.ogg", at + 0.12, -20, note="drip (no lumps)")
for i in range(4):
    m.place(UI / "glass_00{}.ogg".format(i % 3 + 1), 45.81 + i * 0.13, -17, note="crystals fill the crack")
m.place(UI / "confirmation_002.ogg", W["sealed"], -13, note="SEALED label")
m.place(UI / "error_006.ogg", W["noLumps"], -14, note="STILL LEAKING label")

# Flight 8 (48.64-54.44): the reveal
m.place(IMPACT / "impactMining_000.ogg", W["crack"], -8, note="the crack runs down")
m.place(GEN / "sfx100v2_stones_01.ogg", W["crack"] + 0.1, -14, note="crack grinding")
m.place(UI / "drop_002.ogg", W["lump"], -15, note="LIME label")
m.place(WATER / "loop_water_03.ogg", W["water2"] - 0.1, -19, fade_in=0.2, fade_out=0.4, length=W["plugs"] - W["water2"] + 0.4, loop=True, note="water in the crack")
m.place(WATER / "loop_bubbles_02.ogg", W["dissolves"], -21, fade_in=0.2, fade_out=0.3, length=1.2, loop=True, note="lime dissolves")
for i in range(6):
    m.place(UI / "glass_00{}.ogg".format(i % 3 + 4), W["hardens"] + i * 0.18, -17, note="crystals grow")
m.place(IMPACT / "impactPlate_light_001.ogg", W["plugs"], -11, note="gap plugged")
m.place(UI / "confirmation_001.ogg", W["plugs"] + 0.05, -13, note="SEALED label")

# Flight 9 (54.44-57.23): the worker pats the lumps in the wall
for at in (W["never"] - 0.05, W["mistake"] - 0.05, W["repair"]):
    m.place(IMPACT / "impactSoft_medium_001.ogg", at, -13, note="pat on the wall")
m.place(UI / "drop_001.ogg", W["never"], -16, note="NOT A MISTAKE label")
m.place(UI / "confirmation_003.ogg", W["repair"], -12, note="REPAIR KIT label")

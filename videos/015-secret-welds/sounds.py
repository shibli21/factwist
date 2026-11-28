"""Sound for "Why Welders Fixed a Skyscraper at Night" (015-secret-welds).
Run: python engine/tools/mix.py 015-secret-welds --wav-only     (the full render is queued centrally)
Times follow the flights in timing.json (CUT) and the word times (W); the few derived times repeat the constants the
place files keep (named beside each line). Library sounds only (no generated effects). Edit and rerun; the picture is
not rendered again."""

HOME = LIB / "owlish-home-202"
FIRE = LIB / "antum-fire/fire-1.wav"
RAIN = LIB / "ylmir-rain/1.ogg"
HUM = LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav"

# Music: a subtle suspense bed under the whole video, rising through the hurricane, low again under the reveal,
# fading only in the last second
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s3"], -23), (W["numbers"], -21), (CUT["s5"], -23), (CUT["s7"], -21), (W["unfinished"], -18),
     (W["streets"], -17), (W["sea"], -19), (CUT["s8"], -24), (CUT["s9"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: room tone in the boardroom and the office, the street, the night floor's welding machine, rain in the storm room
for a, b in ((CUT["s1"], CUT["s2"]), (CUT["s4"], CUT["s5"]), (CUT["s3"], CUT["s4"])):
    m.place(HUM, a, -31, fade_in=0.1, fade_out=0.2, length=b - a, loop=True, note="room tone")
for a, b in ((CUT["s2"], CUT["s3"]), (CUT["s9"], LENGTH)):
    m.place(OUTSIDE, a, -26, fade_in=0.2, fade_out=0.4, length=b - a, loop=True, note="city air")
    m.place(GEN / "sfx100v2_loop_highway.ogg", a, -30, fade_in=0.3, fade_out=0.4, length=b - a, loop=True, note="traffic on Lexington")
m.place(GEN / "sfx100v2_loop_machine_01.ogg", CUT["s5"], -27, fade_in=0.15, fade_out=0.1, length=CUT["s6"] - CUT["s5"], loop=True, note="welding machine hum")
m.place(FIRE, CUT["s5"], -15, fade_in=0.1, fade_out=0.1, length=CUT["s6"] - CUT["s5"], loop=True, note="arc crackle (stand-in)")
m.place(HUM, CUT["s6"], -30, fade_in=0.05, fade_out=0.2, length=CUT["s7"] - CUT["s6"], loop=True, note="room tone, morning")
m.place(RAIN, CUT["s7"], -27, fade_in=0.3, fade_out=0.4, length=CUT["s8"] - CUT["s7"], loop=True, note="rain on the storm room windows")

# Whip pans where the place changes (flashes and cuts are left silent)
for i, cut in enumerate(("s3", "s7")):
    m.place(SWISH / f"swish-{(9, 11)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1: the model rocks on "blow over" (boardroom.js), the bankers start
m.place(IMPACT / "impactPlank_medium_001.ogg", W["blowOver"] + 0.05, -12, note="model rocks on its board")
m.place(RPG / "cloth1.ogg", W["storm"] - 0.3, -16, note="bankers start in their chairs")

# Flight 2: labels
m.place(UI / "drop_001.ogg", W["y1978"], -15, note="NEW YORK 1978")
m.place(UI / "drop_002.ogg", W["nine"], -15, note="9 STOREYS")
m.place(UI / "error_004.ogg", W["notCorners"], -16, note="NOT THE CORNERS")

# Flight 3: the office (office.js T_HANG = again - 1.45, T_FAN = numbers + 0.25, T_POP, T_TIP = bring + 0.05)
for i, at in enumerate((W["sure"], W["sure"] + 0.35)):
    m.place(IMPACT / f"impactGeneric_light_00{i}.ogg", at, -16, note="pats the model")
m.place(HOME / "Phone/Phone2.wav", W["again"] - 1.45 + 0.3, -12, length=0.8, fade_out=0.2, note="phone put down")
for i in range(5):
    m.place(UI / f"scratch_00{i + 1}.ogg", W["again"] - 1.0 + i * 0.22, -20, note="pencil on the pad")
for at in (W["sums"] + 0.05, W["sums"] + 0.3, W["again"] + 0.1):
    m.place(UI / "click_002.ogg", at, -16, note="calculator key")
m.place(UI / "error_004.ogg", W["bolted"], -15, note="BOLTED")
m.place(UI / "confirmation_001.ogg", W["welded"], -16, note="DRAWN: WELDED")
m.place(GEN / "sfx100v2_switch_01.ogg", W["numbers"] + 0.25, -12, note="fan switched on")
m.place(GEN / "sfx100v2_loop_machine_02.ogg", W["numbers"] + 0.3, -24, fade_in=0.5, fade_out=0.2, length=CUT["s4"] - W["numbers"] - 0.3, loop=True, note="fan whirr")
m.place(GEN / "sfx100v2_air_01.ogg", W["strongStorm"], -14, fade_out=0.4, note="gust on the model")
for at in (W["tear"] + 0.1, W["apart"] + 0.05):
    m.place(IMPACT / "impactMetal_light_002.ogg", at, -9, note="joint pops at the model's foot")
m.place(IMPACT / "impactPlank_medium_002.ogg", W["bring"] + 0.55, -9, note="model tips into his hand")

# Flight 4: footsteps to the head of the table, the folder put down (boardroom.js T_GO = instead + 0.02)
for i in range(4):
    m.place(IMPACT / f"footstep_wood_00{i}.ogg", W["instead"] - 0.1 + i * 0.25, -20, note="footstep")
m.place(RPG / "bookPlace1.ogg", W["himself"] - 0.02, -9, note="folder down on the table")

# Flight 5: the night floor: nails into plywood (floor.js NAIL_T), the second welder's tool box
for at in (CUT["s5"] + 0.35, CUT["s5"] + 0.75, CUT["s5"] + 1.15, W["emptied"] + 0.1, W["emptied"] + 0.5):
    m.place(IMPACT / "impactPlank_medium_000.ogg", at, -14, note="carpenter nails up plywood")
m.place(UI / "drop_003.ogg", W["everyNight"], -16, note="8 PM TO 4 AM")
m.place(IMPACT / "impactMetal_light_000.ogg", W["climbed"] + 0.1, -18, note="tool box set down")

# Flight 6: the morning: a typewriter, the label
for i in range(8):
    m.place(UI / f"click_00{(i % 4) + 1}.ogg", CUT["s6"] + 0.15 + i * 0.17, -21, note="typewriter keys")
m.place(UI / "drop_004.ogg", W["only"], -15, note='TOLD: "STRENGTHENING"')
m.place(HOME / "Paper & Stationery/Stationery_05.wav", W["strengthened"] - 0.4, -18, length=0.6, note="shrug, paper rustle")

# Flight 7: the storm room
m.place(GEN / "sfx100v2_thunder_01.ogg", W["hurricane"] - 0.1, -10, fade_out=1.0, note="thunder on HURRICANE ELLA")
m.place(UI / "error_002.ogg", W["unfinished"], -15, note="REPAIRS UNFINISHED")
m.place(UI / "drop_002.ogg", W["plan"], -15, note="EVACUATION PLAN")
m.place(UI / "maximize_004.ogg", W["streets"] - 0.1, -16, note="the ring widens round the streets")
m.place(UI / "confirmation_002.ogg", W["sea"] - 0.05, -13, note="OUT TO SEA")

# Flight 8: the reveal (reveal.js T_HIT = corner2 + 0.05, T_SPLIT = twoWalls - 0.05, T_PLATE = plates - 0.1, T_WELD = welded2)
m.place(GEN / "sfx100v2_air_02.ogg", W["wind"] - 0.2, -10, fade_out=0.3, note="wind arrows fly in")
m.place(IMPACT / "impactMetal_heavy_002.ogg", W["corner2"] + 0.05, -9, note="wind hits the corner")
m.place(SWISH / "swish-7.wav", W["twoWalls"] - 0.1, -13, note="wind splits onto two walls")
m.place(UI / "error_004.ogg", W["twoWalls"], -16, note="TWO WALLS AT ONCE")
m.place(UI / "drop_001.ogg", W["sums2"], -16, note="BY HIS SUMS")
m.place(GEN / "sfx100v2_metal_03.ogg", W["pulled"], -12, note="joint strains")
m.place(IMPACT / "impactMetal_medium_003.ogg", W["n160"], -9, note="+160% ON THE BOLTS")
m.place(IMPACT / "impactMetal_heavy_004.ogg", W["plates"] + 0.2, -7, note="plate lands on the joint")
m.place(FIRE, W["welded2"], -13, fade_in=0.05, fade_out=0.3, length=CUT["s9"] - W["welded2"], loop=True, note="welding crackle (stand-in)")
for i in range(8):
    m.place(UI / "tick_002.ogg", W["n200"] - 0.3 + i * 0.11, -18, note="joints light up")
m.place(UI / "confirmation_003.ogg", W["n200"], -13, note="200+ JOINTS")

# Flight 9: the strike, the years
m.place(UI / "error_004.ogg", W["strike"], -14, note="ON STRIKE")
m.place(UI / "drop_004.ogg", W["seventeen"], -14, note="HIDDEN UNTIL 1995")

"""Sound for "The Doctor Who Blamed a Water Pump" (013-pump-handle).
Run: python engine/tools/mix.py 013-pump-handle --wav-only   (the full render and mix are queued centrally)
Times follow the flights in timing.json (CUT) and the word times (W); the few literal offsets are the ones the place
files use (named beside each line). Library sounds only (CC0 unless noted); no generated sounds."""
import math

# Music: a subtle suspense bed under the whole video, rising to the cesspool beside the well,
# low again under the board's verdict, fading only in the last second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (CUT["s4"], -23), (CUT["s5"], -22), (CUT["s8"], -21), (W["leaking"], -17), (W["nappies"], -18),
     (CUT["s9"], -24), (CUT["s10"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: the street outside (flights 1, 3, 5, 10), the yard (7), a room tone with a fire (4, 9), brewery machinery (6)
for a, b, gain in (("s1", "s2", -28), ("s3", "s4", -28), ("s5", "s6", -28), ("s10", "end", -29)):
    m.place(OUTSIDE, CUT[a], gain, fade_in=0.3, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="street air")
m.place(OUTSIDE, CUT["s7"], -28, fade_in=0.3, fade_out=0.3, length=CUT["s8"] - CUT["s7"], loop=True, note="workhouse yard air")
m.place(LIB / "antum-fire/fire-1.wav", CUT["s4"], -29, fade_in=0.3, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="vestry fire")
m.place(GEN / "sfx100v2_loop_machine_02.ogg", CUT["s6"], -29, fade_in=0.3, fade_out=0.3, length=CUT["s7"] - CUT["s6"], loop=True, note="brewery copper hum")
m.place(GEN / "sfx100v2_loop_ambient_02.ogg", CUT["s2"], -29, fade_in=0.3, fade_out=0.3, length=CUT["s3"] - CUT["s2"], loop=True, note="map room tone")
m.place(GEN / "sfx100v2_loop_ambient_02.ogg", CUT["s8"], -29, fade_in=0.3, fade_out=0.3, length=CUT["s9"] - CUT["s8"], loop=True, note="map room tone")

# Whip pans where the place changes (the white flashes are left silent)
# (joins: whips into the street (s3), the brewery (s6) and the cutaway map room (s8); the one white flash, into 1855 (s10), is silent)
for i, cut in enumerate(("s3", "s6", "s8")):
    m.place(SWISH / f"swish-{(9, 4, 6)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1: she pumps (street.js handleA: the stream starts at (1.5 + 2 pi k) / 5.2 s); creak on each stroke, water into the trough
for k in range(5):
    at = (1.5 + 2 * math.pi * k) / 5.2
    if at < CUT["s2"] - 0.2:
        m.place(RPG / f"creak{k % 3 + 1}.ogg", at - 0.35, -16, note="pump handle creak")
        m.place(WATER / f"splash_0{k % 4 + 1}.ogg", at + 0.05, -17, note="water into the trough")
m.place(WATER / "loop_water_01.ogg", 0.2, -24, fade_in=0.2, fade_out=0.3, length=CUT["s2"] - 0.2, loop=True, note="running water")

# Flight 2: the bars rise round the corner (maproom.js BARS0 .. BARS1), the fog rolls in
for i in range(14):
    at = W["corner"] + (W["tenDays"] + 0.35 - W["corner"]) * i / 14
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_002.ogg"), at, -17 - (i % 3), note="death bars rising on the model")
m.place(UI / "drop_002.ogg", W["fiveHundred"] + 0.1, -13, note="500+ DEAD IN 10 DAYS label")
m.place(GEN / "sfx100v2_air_02.ogg", W["doctors"] - 0.5, -16, fade_out=0.6, note="green fog rolls over the model")
m.place(UI / "drop_001.ogg", W["badAir"], -14, note="BAD AIR? label")

# Flight 3: the glass, the walk, the knock, the door, the tick on the list
m.place(IMPACT / "impactWood_light_002.ogg", W["dead"] + 0.05, -10, note="knock")
m.place(IMPACT / "impactWood_light_003.ogg", W["dead"] + 0.25, -10, note="knock")
m.place(RPG / "doorOpen_1.ogg", W["dead"] + 0.35, -13, note="door of No. 39 opens")
m.place(RPG / "bookFlip1.ogg", W["dead"] + 0.8, -15, note="tick on the list")
m.place(UI / "drop_003.ogg", W["broad"], -13, note="BROAD STREET PUMP label")

# Footsteps (street.js, brewery.js: Snow's walk to the door of No. 40, the resident at the door, Snow walking off, a brewer rolling along)
STEPS = [RPG / f"footstep0{i}.ogg" for i in range(10)]
for i in range(2):
    m.place(STEPS[i % 10], W["water"] + 0.25 + i * 0.36, -21, note="Snow steps along to the door")
m.place(STEPS[4], W["dead"] + 0.55, -22, note="the resident steps out")
for i in range(3):
    m.place(STEPS[(i + 5) % 10], W["kept"] - 0.05 + i * 0.33, -21, note="Snow walks on")
for i in range(3):
    m.place(STEPS[(i + 2) % 10], CUT["s6"] + 0.1 + i * 0.4, -24, note="a brewer rolls along behind")

# Flight 4: the vestry: murmur, laughter, the chairman's "it's the air"
m.place(RPG / "bookFlip3.ogg", CUT["s4"] + 0.3, -16, note="papers on the table")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["believe"] - 0.15, -16, fade_out=0.4, length=1.4, note="a guardian laughs")
m.place(UI / "drop_004.ogg", W["everyone"] + 0.25, -14, note="IT'S THE AIR label")

# Flight 5: the workman unbolts the handle (street.js TURNS: CUT.s5 + 0.15, 0.35, 0.55, 0.75) and lifts it off on "off"
for i, d in enumerate((0.15, 0.35, 0.55, 0.75)):
    m.place(IMPACT / f"impactMetal_light_00{i}.ogg", CUT["s5"] + d, -11, note="spanner on the bolt")
m.place(GEN / "sfx100v2_metal_hit_01.ogg", W["off"] - 0.04, -7, note="the handle comes off")
m.place(UI / "drop_002.ogg", W["nextDay"], -14, note="8 SEPTEMBER 1854 label")
m.place(UI / "drop_001.ogg", W["fading"] - 0.2, -14, note="ALREADY FADING label")

# Flight 6: the brewery: tankards lifted on "beer", the cheer on "not one died"
for i in range(4):
    m.place(LIB / f"owlish-home-202/Drink/Drink_0{i + 1}.wav", W["beer"] - 0.1 + i * 0.12, -16, note="a brewer drinks")
m.place(LIB / "starninjas-crowd/crowd_shouting_0.ogg", W["notOne"] - 0.05, -17, fade_out=0.5, length=1.4, note="the brewers cheer")
m.place(UI / "confirmation_001.ogg", W["notOne"] + 0.2, -14, note="0 DIED label")

# Flight 7: the workhouse pump, the bell, the tick
for k in range(math.ceil((CUT["s7"] * 5 - 0.9) / (2 * math.pi)), math.ceil((CUT["s8"] * 5 - 0.9) / (2 * math.pi)) + 1):
    at = (0.9 + 2 * math.pi * k) / 5.0
    if CUT["s7"] < at < CUT["s8"] - 0.2:
        m.place(WATER / f"splash_0{k % 4 + 5}.ogg", at, -18, note="workhouse pump water")
m.place(IMPACT / "impactBell_heavy_001.ogg", W["n535"] + 0.1, -18, fade_out=0.8, note="the yard bell, faint")
m.place(UI / "confirmation_002.ogg", W["onlyFive"] + 0.1, -14, note="ONLY 5 DIED label")

# Flight 8: the reveal. The earth front drops on "dug" (maproom.js DIG = W.well2 - 0.35), the caliper on "three",
# the leak drips from "leaking", the mother pours on "poured" and it runs down into the cesspool
m.place(IMPACT / "impactMining_002.ogg", W["well2"] - 0.3, -8, note="the earth front drops away")
m.place(GEN / "sfx100v2_stones_02.ogg", W["well2"] - 0.1, -13, note="earth settles")
m.place(IMPACT / "impactMetal_light_003.ogg", W["three"] - 0.1, -12, note="caliper clicks across the gap")
for i in range(6):
    m.place(WATER / f"bubble_0{i % 3 + 1}.ogg", W["leaking"] - 0.2 + i * 0.55, -17, note="the leak drips into the well")
m.place(WATER / "splash_10.ogg", W["poured"] + 0.1, -11, note="the pail poured into the drain")
m.place(WATER / "slime_04.ogg", W["poured"] + 1.0, -13, note="it runs into the cesspool")

# Flight 9: papers, the pen, the verdict
m.place(RPG / "bookFlip1.ogg", W["studied"] - 0.05, -14, note="pages turned")
m.place(RPG / "bookFlip2.ogg", W["studied"] + 0.3, -15, note="pages turned")
m.place(LIB / "owlish-home-202/Paper & Stationery/Stationery_02.wav", W["wrote"], -15, note="pen on paper")
m.place(IMPACT / "impactPunch_heavy_000.ogg", W["adopt"], -8, note="REJECTED")

# Flight 10: dusk, the empty bracket
m.place(IMPACT / "impactBell_heavy_003.ogg", CUT["s10"] + 0.2, -22, fade_out=1.5, note="a distant church bell")

"""Sound for 056: a cue sheet. Run: python engine/tools/mix.py 056-river-made-to-run-backwards   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music bed holds one level at both ends, and the lakeside bed under the
closing shot is the same as under the opening. Library sounds first; two generated (audio/sfx, see CREDITS.md)."""

AUD = LIB

# Music: under the voice from the first instant to the last, rising to the storm, the farmer and the court fight,
# back down under the reveal; one level at both ends of the loop.
m.music(MUSIC, [(0.0, -24), (CUT["s4"], -21), (W["storm"], -18), (CUT["s5"], -21), (W["laughed"], -19), (W["rushed"], -17),
                (W["opened"], -17), (W["y1906"], -19), (CUT["s10"] + 0.3, -24), (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# The river mouth, today (the opening and the loop): the lake lapping, gulls, the open air
LAP = WATER / "loop_water_01.ogg"
for a, b in [(0.0, CUT["s2"]), (CUT["back"], LENGTH)]:
    ends = dict(fade_in=0 if a == 0.0 else 0.12, fade_out=0 if b == LENGTH else 0.1, length=b - a, loop=True)
    m.place(OUTSIDE, a, -27, note="lakeside air", **ends)
    m.place(BIRDS, a, -29, note="birds over the lake", **ends)
    m.place(LAP, a, -28, note="the lake lapping at the piers", **ends)

# Before 1871: the woman drinks; the lake and the city
m.place(OUTSIDE, CUT["s2"], -26, fade_in=0.08, fade_out=0.1, length=CUT["s3"] - CUT["s2"], loop=True, note="lakefront air")
m.place(LAP, CUT["s2"], -27, fade_in=0.08, fade_out=0.1, length=CUT["s3"] - CUT["s2"], loop=True, note="the lake")
m.place(WATER / "bubble_02.ogg", W["drank"] + 0.25, -18, note="a sip from the tin cup")
m.place(WATER / "slime_04.ogg", W["sewage"] - 0.1, -16, note="the sewage pours out")
m.place(UI / "click_002.ogg", W["lake"] - 0.1, -16, note="pill: LAKE MICHIGAN")
m.place(UI / "click_003.ogg", W["two"] - 0.05, -15, note="pill: INTAKE 2 MILES OUT")

# 1871, the old canal: picks on the floor, the shovel, the dam seeping, the canal water
for k, t in enumerate([11.2, 12.1, 13.0, 13.9, 14.8, 15.7, 16.6, 17.5]):
    m.place(IMPACT / f"impactMining_00{k % 5}.ogg", t, -15, note="pick strikes")
for k, t in enumerate([11.6, 12.55, 13.45, 14.35, 15.25, 16.15, 17.05]):
    m.place(IMPACT / f"impactMining_00{(k + 2) % 5}.ogg", t, -17, note="second pick")
m.place(WATER / "loop_water_02.ogg", CUT["s3"], -27, fade_in=0.08, fade_out=0.1, length=CUT["s4"] - CUT["s3"], loop=True, note="water at the dam")
m.place(BIRDS, CUT["s3"], -30, fade_in=0.08, fade_out=0.1, length=CUT["s4"] - CUT["s3"], loop=True, note="birds")
m.place(UI / "confirmation_001.ogg", W["one"], -15, note="pill: ONE SEASON")
m.place(UI / "error_004.ogg", W["slid"], -15, note="pill: SLID BACK")

# 1885, the storm
RAIN = LIB / "ylmir-rain/1.ogg"
m.place(RAIN, CUT["s4"], -18, fade_in=0.05, fade_out=0.12, length=CUT["s5"] - CUT["s4"], loop=True, note="the 1885 storm")
m.place(WATER / "loop_water_03.ogg", CUT["s4"], -21, fade_in=0.05, fade_out=0.1, length=CUT["s5"] - CUT["s4"], loop=True, note="storm waves")
m.place(GEN / "sfx100v2_thunder_01.ogg", W["storm"] - 0.15, -8, note="thunder on 'storm'")
m.place(UI / "error_004.ogg", W["fouled"], -14, note="pill: WATER FOULED")

# 1892, the great cut: the construction site, the steam shovels, the blast, the farmer's laugh
m.place(GEN / "sfx100v2_loop_construction_site.ogg", CUT["s5"], -24, fade_in=0.08, fade_out=0.1, length=CUT["s6"] - CUT["s5"], loop=True, note="the cut")
m.place(GEN / "sfx100v2_loop_machine_03.ogg", CUT["s5"], -25, fade_in=0.08, fade_out=0.6, length=W["farmer"] - CUT["s5"] + 0.6, loop=True, note="a steam shovel close by")
for k, t in enumerate([21.9, 22.3, 22.9, 23.4, 23.9, 24.5, 24.9, 25.6, 25.9]):
    m.place(IMPACT / f"impactMining_00{k % 5}.ogg", t, -20, note="shovels in the rock")
m.place(m.sfx / "dynamite-blast.mp3", W["dynamite"] + 0.3, -7, align="onset", note="generated: the dynamite blast")
m.place(GEN / "sfx100v2_stones_02.ogg", W["dynamite"] + 1.1, -16, note="rock raining down")
m.place(OUTSIDE, W["farmer"] - 0.4, -27, fade_in=0.4, fade_out=0.1, length=CUT["s6"] - W["farmer"] + 0.4, loop=True, note="open air on the rim")
m.place(BIRDS, W["farmer"] - 0.4, -29, fade_in=0.4, fade_out=0.1, length=CUT["s6"] - W["farmer"] + 0.4, loop=True, note="birds on the farm")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["laughed"] - 0.05, -15, fade_out=0.2, length=1.1, note="the farmer laughs")

# St. Louis, 1900: the riverfront, a steamboat, the lawyer runs
m.place(SWISH / "swish-9.wav", CUT["s6"] - 0.09, -15, note="whip to St. Louis")
m.place(WATER / "loop_water_02.ogg", CUT["s6"], -26, fade_in=0.08, fade_out=0.1, length=CUT["s7"] - CUT["s6"], loop=True, note="the Mississippi")
m.place(OUTSIDE, CUT["s6"], -27, fade_in=0.08, fade_out=0.1, length=CUT["s7"] - CUT["s6"], loop=True, note="the levee")
m.place(GEN / "sfx100v2_loop_machine_01.ogg", CUT["s6"], -31, fade_in=0.2, fade_out=0.1, length=CUT["s7"] - CUT["s6"], loop=True, note="the steamboat's paddles")
m.place(UI / "click_002.ogg", W["missouri"] - 0.05, -15, note="pill: MISSOURI")
m.place(UI / "click_003.ogg", W["stlouis"], -16, note="pill: ST. LOUIS WATER")
for i in range(6):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", W["rushed"] + 0.12 + i * 0.27, -18, note="the lawyer runs up the levee")

# January 1900, the gates: cold wind, the wheels' ratchets, the gate rises, the water bursts through
m.place(LIB / "ylmir-rain/3.ogg", CUT["s7"], -32, fade_in=0.08, fade_out=0.1, length=CUT["s8"] - CUT["s7"], loop=True, note="a cold hiss of wind and snow")
for k in range(4):
    m.place(RPG / "metalClick.ogg", W["y1900"] + 0.2 + k * 1.0, -18, note="ratchet on each turn of the wheels")
m.place(RPG / "creak2.ogg", W["opened"] - 0.15, -11, note="the gate lifts")
m.place(m.sfx / "gate-rush.mp3", W["opened"] + 0.15, -10, align="onset", fade_out=0.25, length=CUT["s8"] - W["opened"], note="generated: the water bursts under the gate")
m.place(UI / "confirmation_003.ogg", W["early"], -15, note="pill: OPENED EARLY")

# January 1900, the mouth: the river turns
m.place(LAP, CUT["s8"], -26, fade_in=0.08, fade_out=0.1, length=CUT["s9"] - CUT["s8"], loop=True, note="the lake")
m.place(SWISH / "swish-3.wav", W["turned"] + 0.02, -18, note="the arrows swing round")
m.place(UI / "confirmation_001.ogg", W["turned"] + 0.15, -14, note="pill: RIVER REVERSED")

# 1906, St. Louis: the door, the shake of the head
m.place(RPG / "doorClose_2.ogg", CUT["s9"] + 0.02, -18, note="the courthouse door")
m.place(IMPACT / "impactWood_heavy_001.ogg", W["lost"] - 0.05, -11, note="a gavel's knock on 'lost'")
m.place(UI / "error_004.ogg", W["lost"] + 0.05, -15, note="pill: MISSOURI LOSES")

# The reveal: a whip in, water running, the dig, the arrows, the lake drops
m.place(SWISH / "swish-9.wav", CUT["s10"] - 0.09, -15, note="whip into the section")
m.place(WATER / "loop_water_01.ogg", CUT["s10"], -27, fade_in=0.2, fade_out=0.2, length=CUT["back"] - CUT["s10"], loop=True, note="water in the diorama")
m.place(UI / "click_002.ogg", W["almost"], -15, note="pill: ALMOST LEVEL")
m.place(GEN / "sfx100v2_stones_01.ogg", W["canal4"], -15, note="the cut is dug")
m.place(GEN / "sfx100v2_stones_03.ogg", W["dug"] + 0.3, -16, note="the cut is dug")
m.place(WATER / "splash_05.ogg", W["deep"] + 0.45, -14, note="the cut fills")
m.place(UI / "click_003.ogg", W["lower"], -15, note="pill: LOWER THAN THE LAKE")
m.place(SWISH / "swish-3.wav", W["so3"] + 0.3, -18, note="the arrows swing west")
m.place(GEN / "sfx100v2_loop_water_02.ogg", W["pours"], -20, fade_in=0.3, fade_out=0.3, length=W["drop"] - W["pours"], loop=True, note="the lake pours west")
m.place(UI / "confirmation_001.ogg", W["downhill"], -15, note="pill: DOWNHILL = WEST")
m.place(WATER / "bubble_03.ogg", W["six"], -15, note="the lake drops")
m.place(UI / "error_004.ogg", W["six"] + 0.05, -15, note="pill: -6 INCHES")

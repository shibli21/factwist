"""Sound for "The Polka That Protected a Finnish City" (025-polka-jammed-mines).
Run: python engine/tools/mix.py 025-polka-jammed-mines
Times follow the flights in timing.json (CUT) and the word times (W); the offsets beside a word are the ones the
place files use (named in each note). Library sounds only (CC0, except the CC BY 4.0 music bed). Edit and rerun;
the picture is not rendered again."""

# Music: a subtle suspense bed under the whole video, rising through the blasts and the unseen danger,
# back down under the van scenes and the reveal, fading only in the last second
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s3"], -22), (W["goOff"], -17), (CUT["s4"], -18), (W["see"], -17),
     (CUT["s5"], -23), (CUT["s7"], -22), (CUT["s8"], -24), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: town air in the van and city flights, the generator ticking over by the van, the river at the bridge
for a, b in (("s1", "s2"), ("s5", "s6"), ("s9", "end")):
    m.place(OUTSIDE, CUT[a], -28, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="town air at the van")
    m.place(GEN / "sfx100v2_loop_machine_01.ogg", CUT[a], -33, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="generator ticking over")
m.place(OUTSIDE, CUT["s6"], -30, fade_in=0.3, fade_out=0.3, length=CUT["s7"] - CUT["s6"], loop=True, note="town air at dusk")
m.place(OUTSIDE, CUT["s2"], -28, fade_in=0.2, fade_out=0.3, length=CUT["s4"] - CUT["s2"], loop=True, note="town air, Viipuri")
m.place(OUTSIDE, CUT["s7"], -28, fade_in=0.2, fade_out=0.3, length=CUT["s8"] - CUT["s7"], loop=True, note="town air, the cafe")
m.place(BIRDS, CUT["s4"], -29, fade_in=0.3, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="birds by the river")
m.place(GEN / "sfx100v2_loop_water_01.ogg", CUT["s4"], -29, fade_in=0.3, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="river water")
m.place(GEN / "sfx100v2_loop_ambient_02.ogg", CUT["s8"], -30, fade_in=0.4, fade_out=0.4, length=CUT["s9"] - CUT["s8"], loop=True, note="reveal room tone")

# Whip pans where the place changes (the cut at s3 and the white flashes at s6 and s8 are left silent)
for i, cut in enumerate(("s2", "s4", "s5", "s7", "s9")):
    m.place(SWISH / f"swish-{(9, 4, 7, 9, 4)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1: a far blast beyond the roofs on "blasts" (van.js dust burst at W.blasts - 0.15); the needle goes down
# (van.js DROP1 = W.polka - 0.05); the operator's colleague turns two knobs (0.7 and 1.5 s)
m.place(GEN / "sfx100v2_thunder_01.ogg", W["blasts"] - 0.15, -12, fade_out=1.0, length=3.0, align="onset", note="distant blast beyond the roofs")
for at in (0.7, 1.5):
    m.place(GEN / "sfx100v2_switch_01.ogg", at, -18, note="transmitter knob")
m.place(RPG / "metalClick.ogg", W["polka"] - 0.05, -12, note="needle down on the record")

# Flight 2: the column marches in (city.js: walkTo at 1.45 m/s from CUT.s2 - 0.6), boots on cobbles
for i in range(int((CUT["s3"] - CUT["s2"]) / 0.33)):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", CUT["s2"] + 0.05 + i * 0.33, -18 - (i % 2) * 2, note="marching boots")
m.place(UI / "drop_002.ogg", W["y1941"] - 0.05, -14, note="VIIPURI, 1941 label")

# Flight 3: smoke rises on the far shore on "explosions" (city.js BLAST1 at W.explosions - 0.1); the patrol's boots;
# the blast at the bridge's far end on "go off" (BLAST2 at W.goOff)
m.place(GEN / "sfx100v2_thunder_01.ogg", W["explosions"] - 0.1, -13, fade_out=1.2, length=3.4, align="onset", note="far blast across the water")
for i in range(8):
    m.place(IMPACT / f"footstep_concrete_00{(i + 2) % 5}.ogg", W["coming"] + 0.3 + i * 0.42, -20, note="patrol boots")
m.place(GEN / "sfx100v2_thunder_01.ogg", W["goOff"], -5, fade_out=1.4, length=3.5, align="onset", note="blast at the bridge end")
m.place(IMPACT / "impactPunch_heavy_000.ogg", W["goOff"] + 0.03, -10, note="the blast's thump")
m.place(GEN / "sfx100v2_stones_01.ogg", W["goOff"] + 0.5, -17, note="grit settling")

# Flight 4: the lid comes up (river.js LID_T = W.found - 0.05), the case is looked into, the far mast's rings
m.place(RPG / "metalLatch.ogg", W["found"] - 0.25, -12, note="latch on the case")
m.place(RPG / "creak1.ogg", W["found"] - 0.05, -11, note="lid swings up")
m.place(UI / "drop_003.ogg", W["radioInside"] - 0.05, -14, note="RADIO INSIDE label")
m.place(LIB / "kenney-digital/lowThreeTone.ogg", W["danger"] - 0.1, -22, note="the far mast sending (quiet)")
m.place(LIB / "kenney-digital/lowThreeTone.ogg", W["somewhere"] + 0.1, -21, note="the far mast sending (quiet)")

# Flight 5: the officer walks up; the sleeve is picked up; the needle drops (van.js DROP5 = W.record + 0.15);
# two knobs turn (W.record + 0.2, W.anyway + 0.35); the arm is lifted back on each "again" (RESETS = W.again - 0.1)
for i in range(6):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", CUT["s5"] + 0.1 + i * 0.36, -19, note="officer's boots")
m.place(RPG / "bookFlip1.ogg", W["officer"] - 0.05, -18, note="sleeve picked up")
m.place(RPG / "bookPlace1.ogg", W["crew"] - 0.15, -17, note="sleeve put down")
m.place(RPG / "metalClick.ogg", W["record"] + 0.15, -11, note="needle down on the record")
for at in (W["record"] + 0.2, W["anyway"] + 0.35):
    m.place(GEN / "sfx100v2_switch_02.ogg", at, -17, note="transmitter knob")
m.place(UI / "drop_002.ogg", W["saekki"] - 0.05, -14, note="SAKKIJARVI POLKA label")
for at in (W["again1"] - 0.1, W["again2"] - 0.1):
    m.place(RPG / "metalClick.ogg", at, -13, note="arm lifted back to the start")
    m.place(UI / "tick_002.ogg", at + 0.3, -15, note="needle set down again")
m.place(RPG / "cloth2.ogg", W["again2"] - 0.15, -17, note="officer's facepalm")

# Flight 6: weeks later, the officer's boots again; the tally races up (van.js tallyAt, W.broadcasts - 0.1 to
# W.weeks + 0.5, 25 marks); FOR WEEKS label
for i in range(4):
    m.place(IMPACT / f"footstep_concrete_00{(i + 1) % 5}.ogg", CUT["s6"] + 0.05 + i * 0.36, -19, note="officer's boots")
for i in range(12):
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_002.ogg"), W["broadcasts"] + i * 0.13, -19, note="chalk tally marks")
m.place(UI / "drop_004.ogg", W["weeks"] - 0.05, -14, note="FOR WEEKS label")

# Flight 7: a cup set down at the cafe; the sappers' boots on the bridge
m.place(GEN / "sfx100v2_glass_01.ogg", CUT["s7"] + 0.4, -22, note="cup on the cafe table")
for i in range(6):
    m.place(IMPACT / f"footstep_concrete_00{(i + 3) % 5}.ogg", W["keeping"] + i * 0.45, -22, note="sappers' boots on the bridge")

# Flight 8: the reveal (reveal.js CMD_T = W.mines, POLKA_T = W.broadcast - 0.1, FLOOD_T = W.drowned + 0.25)
m.place(LIB / "kenney-digital/threeTone1.ogg", W["mines"], -12, note="the three-note command leaves the mast")
m.place(LIB / "kenney-digital/threeTone2.ogg", W["mines"] + 1.1, -14, note="the reeds ring together")
m.place(UI / "drop_001.ogg", W["command"] - 0.05, -14, note="RADIO COMMAND label")
m.place(GEN / "sfx100v2_air_01.ogg", W["broadcast"] - 0.1, -12, fade_out=0.5, length=1.6, note="the polka pours out of the accordion")
m.place(UI / "drop_002.ogg", W["broadcast"] + 0.05, -15, note="SAKKIJARVI POLKA label")
m.place(GEN / "sfx100v2_air_02.ogg", W["drowned"] + 0.25, -14, fade_out=0.6, length=1.6, note="the flood down the aerial into the case")
m.place(LIB / "kenney-digital/lowDown.ogg", W["through"] - 0.05, -12, note="DROWNED OUT: the command dies away")
m.place(UI / "drop_003.ogg", W["through"] - 0.05, -14, note="DROWNED OUT label")

# Flight 9: the needle hiss is the music; one soft click as we leave the record
m.place(RPG / "metalClick.ogg", CUT["s9"] + 0.2, -20, note="record turning (a soft click)")

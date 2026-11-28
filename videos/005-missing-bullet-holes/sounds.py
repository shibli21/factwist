"""Sound for "The Bullet Holes That Weren't There" (005-missing-bullet-holes).
Run: python engine/tools/mix.py 005-missing-bullet-holes
Times follow the flights in timing.json (CUT) and the word times (W); the few literal times are the ones the place
files keep as constants (named beside each line). Edit the lines below and rerun; the picture is not rendered again."""

# Music: a subtle suspense bed under the whole video, rising to the planes that never came back,
# low again under the reveal, fading only in the last second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (CUT["s4"], -23), (CUT["s5"], -21), (W["hitThere"], -17), (W["neverBack"], -18),
     (CUT["s6"], -24), (CUT["s7"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: airfield birds (flights 1, 3, 7); the bomber drone in the two sky flights
m.place(BIRDS, CUT["s1"], -27, fade_in=0.3, fade_out=0.3, length=CUT["s2"] - CUT["s1"], loop=True, note="airfield birds")
m.place(BIRDS, CUT["s3"], -27, fade_in=0.3, fade_out=0.4, length=CUT["s4"] - CUT["s3"], loop=True, note="airfield birds")
m.place(BIRDS, CUT["s7"], -28, fade_in=0.3, fade_out=0.6, length=LENGTH - CUT["s7"], loop=True, note="airfield birds")
m.place(m.sfx / "bomber-drone.mp3", CUT["s2"], -17, fade_in=0.25, fade_out=0.35, length=CUT["s3"] - CUT["s2"], note="generated: bomber formation drone, sky 1")
m.place(m.sfx / "bomber-drone.mp3", CUT["s5"], -19, fade_in=0.25, fade_out=0.4, length=CUT["s6"] - CUT["s5"], loop=True, note="generated: bomber formation drone, sky 2")

# Whip pans into the sky (the white flash at s7 is left silent)
for i, cut in enumerate(("s2",)):  # the two jumps into the sky; the other joins are hard cuts, s7 the one white flash
    m.place(SWISH / f"swish-{(9, 4)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1: pencil ticks as Wald counts holes (airfield.js, his taps)
for at in (0.47, 1.0, 1.52):
    m.place(UI / "tick_002.ogg", at, -13, note="pencil tick")

# Flight 2: flak (sky.js FLAK_T). The generated clip is ONE burst (measured), so it is placed once per puff on screen
for at, gain in ((5.21, -9), (5.73, -11), (6.26, -11), (6.77, -6), (7.41, -12), (7.94, -12)):
    m.place(m.sfx / "flak-bursts.mp3", at, gain, length=1.2, fade_out=0.4, align="onset", note="generated: flak burst")
m.place(m.sfx / "plane-going-down.mp3", W["losing"] + 0.02, 2, fade_out=0.5, length=1.4, note="generated: hit plane dives away (quiet source, peak 0.35)")

# Flight 3: steel plates hammered on (airfield.js PLATE_T), the needle swings, the tail drops
for i, at in enumerate((8.64, 8.9, 9.15, 9.39, 9.54, 9.66, 9.77)):
    m.place(IMPACT / f"impactMetal_heavy_00{i % 5}.ogg", at, -11, note="armour plate hammered on")
m.place(GEN / "sfx100v2_metal_hit_01.ogg", W["tooHeavy"] - 0.08, -8, note="scale groans: too heavy")
m.place(UI / "drop_002.ogg", W["tooHeavy"], -13, note="TOO HEAVY label")
m.place(IMPACT / "impactPunch_heavy_000.ogg", W["tooHeavy"] + 0.3, -8, note="tail sags onto the weighbridge")
# holes counted onto the chart, a dot every 0.25 s from "studied"
for i in range(12):
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_002.ogg"), W["studied"] + i * 0.25, -16, note="dot marked on the chart")
# steel cut-outs slapped over the clusters (airfield.js SLAP_T)
for at in (W["cover"] + 0.05, W["places"] + 0.12, W["bulletsLand"] + 0.1):
    m.place(IMPACT / "impactMetal_heavy_001.ogg", at, -8, note="steel slapped on the chart")
m.place(UI / "drop_003.ogg", W["cover"] + 0.2, -13, note="ARMOUR HERE label")

# Flight 4: the office (office.js STAMP_T, SNATCH, TAPS)
m.place(RPG / "bookFlip3.ogg", CUT["s4"] + 0.6, -17, note="paper on the desk")
m.place(IMPACT / "impactPunch_heavy_001.ogg", W["banned"], -5, note="RESTRICTED stamp slams down")
m.place(RPG / "bookPlace2.ogg", W["banned"] + 0.02, -10, note="stamp on paper")
m.place(RPG / "bookFlip2.ogg", W["page"] - 0.1, -10, note="page snatched")
m.place(RPG / "bookFlip1.ogg", W["snatched"], -9, note="page snatched on 'snatched'")
m.place(GEN / "sfx100v2_wood_hit_01.ogg", W["everyPlane"] + 0.2, -12, note="tap on the clean engines")
m.place(GEN / "sfx100v2_wood_hit_02.ogg", W["everyPlane"] + 0.72, -13, note="tap on the clean engines")

# Flight 5: bullets land evenly; two planes burn and fall (sky.js T_FIRE, T_FALL_A, T_FALL_B)
m.place(m.sfx / "bullet-hits.mp3", W["bullets"], -10, fade_out=0.2, length=2.2, note="generated: bullets striking metal")
m.place(m.sfx / "bullet-hits.mp3", W["bullets"] + 1.39, -11, fade_in=0.1, fade_out=0.3, length=1.3, note="generated: bullets striking metal (tail)")
m.place(LIB / "antum-fire/fire-1.wav", W["hitThere"], -12, fade_in=0.15, fade_out=0.5, length=2.0, note="engines burning")
m.place(m.sfx / "plane-going-down.mp3", W["hitThere"] + 0.2, 3, fade_out=0.4, length=1.8, note="generated: first engine-hit plane falls")
m.place(m.sfx / "plane-going-down.mp3", W["hitThere"] + 0.5, 1, fade_out=0.3, length=1.5, note="generated: second engine-hit plane falls")

# Flight 6: the reveal
m.place(UI / "drop_001.ogg", W["example"], -15, note="WALD'S EXAMPLE label")
m.place(IMPACT / "impactPlank_medium_000.ogg", W["oneHit"], -9, note="one hit lands on the x-ray body")
m.place(GEN / "sfx100v2_hit_03.ogg", W["down"], -9, note="one toy plane in twenty goes down")
m.place(UI / "drop_002.ogg", W["oneIn20"], -13, note="1 IN 20")
for i in range(4):
    m.place(GEN / "sfx100v2_hit_03.ogg", W["fourIn10"] + i * 0.1, -9, note="four toy planes in ten go down")
m.place(UI / "drop_004.ogg", W["fourIn10"] + 0.4, -13, note="NEARLY 4 IN 10")

# Flight 7: the bomber lands on W["land"] (touchdown is about 0.9 s into the generated clip)
m.place(m.sfx / "bomber-landing.mp3", W["land"] - 0.9, -9, fade_in=0.3, fade_out=0.9, length=LENGTH - W["land"] + 0.9, note="generated: bomber lands, engines wind down")

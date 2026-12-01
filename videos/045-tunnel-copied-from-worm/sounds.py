"""Sound for 045: a cue sheet. Run: python engine/tools/mix.py 045-tunnel-copied-from-worm   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the sound at the end matches the start (the music bed at one level, the
golden quay bed under the closing shot as under the opening). Library sounds only (the free ElevenLabs account that
made the narration had too few credits left for generated effects)."""

# Music: under the voice from the first instant to the last, rising to the 1828 flood, back down by the restart.
m.music(MUSIC, [(0.0, -24), (W["then"], -22), (W["broke"], -17), (W["hurt"], -17), (CUT["s5"] + 0.5, -23),
                (CUT["s6"], -24), (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# The quay at Rotherhithe: day ambience, gulls and the river lapping under every riverside flight (the same bed at
# both ends of the loop); the grey flight with the shut works has no birds.
LAP = WATER / "loop_water_01.ogg"
for a, b in [(0.0, CUT["s2"]), (CUT["s3"], CUT["s4"]), (CUT["back"], LENGTH)]:
    ends = dict(fade_in=0 if a in (0.0, CUT["back"]) else 0.08, fade_out=0 if b == LENGTH else 0.08, length=b - a, loop=True)
    m.place(OUTSIDE, a, -25, note="quay ambience", **ends)
    m.place(BIRDS, a, -29, note="gulls and birds", **ends)
    m.place(LAP, a, -31, note="the river lapping at the quay", **ends)
m.place(OUTSIDE, CUT["s5"], -27, fade_in=0.05, fade_out=0.08, length=CUT["s6"] - CUT["s5"], loop=True, note="grey day by the shaft")

# Whip pans (the flash into the shut works and the cuts are silent)
for k in ["s4", "s6"]:  # (s2 and s8 come in on cuts: QA r1-9, r2-1)
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# The hook: the shipworm noses out of its hole and rasps on "worm"
m.place(GEN / "sfx100v2_wood_01.ogg", W["worm"] - 0.2, -22, note="the worm rasps in the timber")

# 1807: pick strikes at the face, then the river bursts in twice and the heading fills
for t in [7.05, 7.45, 7.85, 8.25, 8.65]:
    m.place(IMPACT / "impactMining_001.ogg", t, -15, note="pick at the face")
m.place(WATER / "splash_03.ogg", W["flooded"] - 0.05, -7, note="the first flood bursts in")
m.place(WATER / "splash_07.ogg", W["twice"], -8, note="the second flood")
m.place(WATER / "loop_water_02.ogg", W["flooded"], -15, fade_in=0.2, fade_out=0.4, length=CUT["s3"] - W["flooded"], loop=True,
        note="water pouring into the driftway")

# Years before: he taps the holes; the dock worker strolls up over the paving
for t in [W["holes"], W["holes"] + 0.32, W["holes"] + 0.64]:
    m.place(IMPACT / "impactWood_light_002.ogg", t, -17, note="tap on the bored timber")
for i in range(5):
    m.place(IMPACT / f"footstep_concrete_00{i}.ogg", W["dock"] - 2.4 + i * 0.45, -22, note="dock worker's steps")

# 1825: the shield crew at work, then the Thames breaks in
for k in range(7):
    m.place(IMPACT / "impactMining_002.ogg", CUT["s4"] + 0.1 + k * 0.45, -19, note="miners at the poling boards")
for t in [CUT["s4"] + 0.5, CUT["s4"] + 1.3, CUT["s4"] + 2.1]:
    m.place(IMPACT / "impactWood_light_000.ogg", t, -19, note="bricklayer sets a piece of the ring")
m.place(GEN / "sfx100v2_thunder_01.ogg", W["broke"] - 0.1, -11, note="the river breaks in (rumble)")
m.place(WATER / "splash_10.ogg", W["broke"] - 0.05, -6, note="the burst")
m.place(WATER / "loop_water_03.ogg", W["broke"], -12, fade_in=0.15, fade_out=0.3, length=CUT["s5"] - W["broke"], loop=True,
        note="the flood racing up the passage")
for i, t in enumerate([27.6, 27.85, 28.1, 28.35, 28.6, 28.85]):
    m.place(GEN / f"sfx100v2_footstep_wet_0{i % 3 + 1}.ogg", t, -18, note="running through the water")

# The works stopped: the idle headframe creaks
m.place(RPG / "creak1.ogg", CUT["s5"] + 0.4, -20, note="the idle headframe creaks")

# 1834: work again
for k in range(8):
    m.place(IMPACT / "impactMining_000.ogg", CUT["s6"] - 0.2 + k * 0.5, -20, note="digging again")
for t in [CUT["s6"] + 0.6, CUT["s6"] + 1.5, CUT["s6"] + 2.4]:
    m.place(IMPACT / "impactWood_light_001.ogg", t, -20, note="a ring of bricks laid")

# 1843: visitors stroll under the Thames
for i in range(6):
    m.place(IMPACT / f"footstep_concrete_00{(i + 2) % 5}.ogg", CUT["s7"] + 0.2 + i * 0.5, -25, note="visitors' steps")

# Today: a train rushes up the tunnel at us
m.place(GEN / "sfx100v2_loop_machine_01.ogg", CUT["s8"], -14, fade_in=0.8, fade_out=0.05, length=CUT["s9"] - CUT["s8"], loop=True,
        note="the train's rumble growing")
m.place(SWISH / "swish-3.wav", CUT["s9"] - 0.35, -10, note="the train rushes past")

# The reveal: the worm rasps the wood; a pill pops on each sign; the ground presses on the shield; bricks laid
m.place(GEN / "sfx100v2_wood_02.ogg", W["cuts"], -19, note="the worm's shells rasping")
for k, f in [("shell", "click_002.ogg"), ("iron", "click_003.ogg"), ("cells", "click_002.ogg"), ("held", "confirmation_001.ogg"), ("lined", "confirmation_003.ogg")]:
    m.place(UI / f, W[k], -14, note=f"pill: {k}")
m.place(IMPACT / "impactSoft_medium_001.ogg", W["held"] + 0.1, -12, note="the ground presses on the shield and stops")
for t in [W["lined"], W["lined"] + 0.45, W["space"], W["space"] + 0.45]:
    m.place(IMPACT / "impactWood_light_003.ogg", t, -20, note="bricks tapped into the new ring")

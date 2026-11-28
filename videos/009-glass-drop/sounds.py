"""Sound for "The Glass a Hammer Can't Break" (009-glass-drop).
Run: python engine/tools/mix.py 009-glass-drop --wav-only   (from the workspace root; the full mix is run centrally)
Times follow the places in timing.json (CUT), the word times (W) and the event times in the place files
(court.js STRIKE, T_LAY, T_SNAP; workshop.js T_DRIP, T_HIT; reveal.js T_SNAP, T_BURST). Library sounds only."""

STRIKE = (1.54, 20.12, 22.59, 27.22)  # court.js: the hammer lands
T_SNAP = 32.54                        # court.js: the tail snaps and the drop bursts
T_HIT = 37.17                         # workshop.js: the drip hits the water
R_SNAP, R_BURST = W["snap"] + 0.08, 54.91  # reveal.js

# Music: a subtle suspense bed under the whole video, rising to the burst, low again under the reveal,
# up a little as the crack races, fading only in the final second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (15.4, -24), (25.3, -21), (28.8, -18), (32.5, -17), (34.8, -20), (36.0, -24), (52.8, -22), (54.9, -19), (56.3, -24), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Whip pans where the place changes (the white flashes are left silent)
for i, at in enumerate((CUT["s3"], CUT["s5"])):
    m.place(SWISH / f"swish-{(3, 5)[i]}.wav", at - 0.09, -15, note="whip pan")

# Beds: the glasshouse furnace
m.place(LIB / "antum-fire/fire-1.wav", CUT["s5"], -21, fade_in=0.3, fade_out=0.4, length=CUT["s6"] - CUT["s5"], loop=True, note="furnace roar")

# Shot 1: the hook. A swing, a clang off the glass, a tiny glass tick
m.place(SWISH / "swish-1.wav", STRIKE[0] - 0.2, -17, note="hammer swing")
m.place(IMPACT / "impactMetal_heavy_002.ogg", STRIKE[0], -5, note="hammer on the drop")
m.place(IMPACT / "impactBell_heavy_001.ogg", STRIKE[0] + 0.01, -11, note="ring of the anvil")
m.place(UI / "glass_001.ogg", STRIKE[0] + 0.03, -12, note="the glass shrugs it off")

# Shot 2: the king's drops
m.place(UI / "drop_002.ogg", W["y1660"], -14, note="1660 label")
# Rupert's footsteps up the carpet (court.js: he leaves at CUT.s2 - 0.25, 1.5 m/s, then slows at the dais steps)
for i, at in enumerate((2.55, 3.05, 3.55, 4.05, 4.6, 5.15)):
    m.place(RPG / f"footstep0{(3, 5)[i % 2]}.ogg", at, -20, note="Rupert walks up the carpet")
m.place(RPG / "cloth2.ogg", 5.51, -16, note="cushion lifted")
m.place(UI / "glass_002.ogg", 7.36, -13, note="the king takes a drop")
m.place(UI / "glass_004.ogg", W["clear"] - 0.05, -18, note="glint")
m.place(UI / "drop_001.ogg", W["head"], -16, note="HEAD label")
m.place(UI / "drop_003.ogg", W["tail"], -16, note="TAIL label")

# Shot 3: the Royal Society
m.place(RPG / "creak2.ogg", W["sent"] - 0.1, -14, note="casket lid swings up")
m.place(UI / "glass_003.ogg", W["sent"] + 0.45, -18, note="glint in the casket")

# Shot 4: the strong man
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["laughs"] - 0.05, -14, length=1.4, fade_out=0.4, note="the strong man laughs")
m.place(UI / "glass_002.ogg", 18.63, -13, note="drop laid on the anvil")
for i, (at, gain) in enumerate(zip(STRIKE[1:], (-6, -5, -2))):
    m.place(SWISH / f"swish-{(2, 6, 11)[i]}.wav", at - 0.2, -16 + i * 2, note="hammer swing")
    m.place(IMPACT / f"impactMetal_heavy_00{(0, 3, 4)[i]}.ogg", at, gain, note="hammer on the drop")
    m.place(IMPACT / f"impactBell_heavy_00{(0, 2, 3)[i]}.ogg", at + 0.01, gain - 6, note="the anvil rings")
m.place(IMPACT / "impactPlate_heavy_002.ogg", STRIKE[3] + 0.02, -8, note="the biggest blow")
m.place(UI / "drop_002.ogg", W["chip"] - 0.1, -14, note="NOT A CHIP label")
m.place(UI / "glass_005.ogg", W["chip"], -17, note="the head glints, unmarked")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["laughing"] - 0.3, -10, length=2.6, fade_out=0.6, note="the court laughs at him")
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["laughing"] + 0.2, -15, length=2.0, fade_out=0.6, note="the court laughs (second voice)")
m.place(RPG / "footstep03.ogg", 28.92, -19, note="Rupert steps in")
m.place(RPG / "footstep05.ogg", 29.38, -20, note="Rupert steps in")
m.place(UI / "glass_006.ogg", 30.15, -15, note="fingers on the tail")
# the burst: a snap, a crystalline crash, then shards tinkling down on the anvil
m.place(IMPACT / "impactGlass_light_002.ogg", T_SNAP - 0.02, -10, note="the tail snaps")
m.place(IMPACT / "impactGlass_heavy_000.ogg", T_SNAP, -3, note="the drop bursts")
m.place(GEN / "sfx100v2_glass_03.ogg", T_SNAP + 0.02, -6, note="the drop bursts (body)")
for i, at in enumerate((T_SNAP + 0.3, T_SNAP + 0.55, T_SNAP + 0.85, T_SNAP + 1.2)):
    m.place(IMPACT / f"impactGlass_light_00{(0, 3, 1, 4)[i]}.ogg", at, -15 - 2 * i, note="powder and shards settle")

# Shot 5: the glasshouse
m.place(GEN / "sfx100v2_glass_05.ogg", 36.94, -18, note="the drip lets go")
m.place(WATER / "splash_03.ogg", T_HIT, -8, note="drip hits the water")
m.place(GEN / "sfx100v2_air_01.ogg", T_HIT + 0.04, -13, fade_out=0.6, note="hiss of steam")
m.place(WATER / "loop_bubbles_1.ogg", T_HIT + 0.1, -21, fade_in=0.1, fade_out=0.5, length=2.6, note="bubbles")
m.place(UI / "drop_001.ogg", W["cold"], -15, note="COLD WATER label")
m.place(UI / "glass_004.ogg", W["freezes"], -11, note="the skin sets")
m.place(UI / "drop_003.ogg", W["freezes"] + 0.05, -16, note="SKIN SETS label")

# Shot 6: the cutaway
m.place(UI / "drop_002.ogg", W["hot"], -15, note="HOT CORE label")
m.place(GEN / "sfx100v2_metal_04.ogg", W["shrinks"], -18, note="the core shrinks")
m.place(UI / "drop_003.ogg", W["pulling"], -16, note="squeeze arrows")
m.place(UI / "drop_001.ogg", W["shell"], -15, note="HARD SHELL label")
m.place(GEN / "sfx100v2_metal_hit_02.ogg", W["squeezed"], -14, note="stress colours light up")
m.place(IMPACT / "impactPlate_heavy_000.ogg", W["tons"], -10, note="50 TONS label")
m.place(IMPACT / "impactGlass_light_001.ogg", W["crack"] + 0.05, -11, note="a crack tries to open")
m.place(UI / "drop_004.ogg", W["crack"] + 0.5, -15, note="CAN'T OPEN label")
m.place(UI / "drop_002.ogg", W["weak"], -15, note="WEAK POINT label")
m.place(IMPACT / "impactGlass_medium_001.ogg", R_SNAP, -6, note="the tail snaps")
m.place(GEN / "sfx100v2_glass_04.ogg", W["cracks"] + 0.05, -9, note="cracks race")
m.place(GEN / "sfx100v2_glass_06.ogg", 54.13, -9, note="cracks race")
m.place(UI / "drop_004.ogg", W["n4000"], -13, note="4,000 MPH label")
m.place(IMPACT / "impactGlass_heavy_002.ogg", R_BURST, -2, note="the giant drop bursts")
m.place(IMPACT / "impactGlass_heavy_004.ogg", R_BURST + 0.05, -6, note="the giant drop bursts (tail)")
m.place(GEN / "sfx100v2_glass_01.ogg", R_BURST + 0.03, -6, note="the giant drop bursts (body)")
for i, at in enumerate((R_BURST + 0.45, R_BURST + 0.8, R_BURST + 1.1)):
    m.place(IMPACT / f"impactGlass_light_00{(2, 0, 3)[i]}.ogg", at, -14 - 2 * i, note="shards land")

# Shot 7: the last line
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", CUT["s7"] + 0.1, -18, length=1.8, fade_out=0.6, note="the court laughs")
m.place(IMPACT / "impactMetal_light_002.ogg", W["hammer3"], -16, note="the hammer on the anvil")
m.place(UI / "glass_001.ogg", W["pinch"] - 0.05, -12, note="glint on the fresh drop")

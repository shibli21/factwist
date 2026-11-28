"""Sound for "Why Closing a Road Makes Traffic Faster" (006-closed-street).
Run: python engine/tools/mix.py 006-closed-street --wav-only
Times follow the places in timing.json (CUT) and the word times (W). Library sounds only (all CC0 except the music).
Edit the lines below to adjust timing or levels and rerun; the picture is not rendered again."""

# Music: a subtle suspense bed under the whole video, up a little at "He wasn't", up to about -17 when the puzzle's
# narrow roads jam (this story's disaster), back to -24 for the rest of the reveal, fading only in the last second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -27), (0.30, -24), (18.55, -23), (21.65, -20), (25.59, -23), (30.95, -24), (42.58, -20), (44.4, -17), (46.5, -18),
     (48.9, -24), (57.5, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

HIGHWAY = GEN / "sfx100v2_loop_highway.ogg"
CARPASS = LIB / "yaroslav-car-pass/car1.wav"

# Beds: the city street (shots 1, 3, 4, 8), a soft room in the office and the study, toy traffic on the puzzle board,
# the building site and the stream in Seoul
for a, b in ((CUT["s1"], CUT["s2"]), (CUT["s3"], CUT["s5"]), (CUT["s8"], LENGTH)):
    m.place(OUTSIDE, a, -27, fade_in=0.2, fade_out=0.3, length=b - a, loop=True, note="city air")
    m.place(HIGHWAY, a, -25, fade_in=0.2, fade_out=0.3, length=b - a, loop=True, note="traffic flowing")
m.place(GEN / "sfx100v2_loop_ambient_01.ogg", CUT["s2"], -30, fade_in=0.2, fade_out=0.3, length=CUT["s3"] - CUT["s2"], loop=True, note="office room tone")
m.place(GEN / "sfx100v2_loop_ambient_01.ogg", CUT["s5"], -30, fade_in=0.2, fade_out=0.3, length=CUT["s6"] - CUT["s5"], loop=True, note="study room tone")
m.place(HIGHWAY, CUT["s6"], -31, fade_in=0.3, fade_out=0.3, length=CUT["s7"] - CUT["s6"], loop=True, note="toy traffic on the board")
m.place(GEN / "sfx100v2_loop_construction_site.ogg", CUT["s7"], -22, fade_in=0.15, fade_out=0.6, length=CUT["s8"] - CUT["s7"], loop=True, note="Seoul: the crane at work")
m.place(WATER / "loop_water_01.ogg", 53.51, -24, fade_in=0.6, fade_out=0.3, length=CUT["s8"] - 53.51, loop=True, note="Seoul: the stream")
m.place(BIRDS, 53.71, -30, fade_in=0.6, fade_out=0.3, length=CUT["s8"] - 53.71, loop=True, note="Seoul: birds by the stream")
m.place(BIRDS, CUT["s8"], -31, fade_in=0.3, fade_out=0.7, length=LENGTH - CUT["s8"], loop=True, note="lunch in the closed street")

STEPS = [RPG / f"footstep0{i}.ogg" for i in range(10)]
# Whip pans where the place changes (the white flashes are left silent)
for i, at in enumerate((CUT["s3"], CUT["s5"], CUT["s7"])):
    m.place(SWISH / f"swish-{(7, 4, 11)[i]}.wav", at - 0.09, -15, note="whip pan")

# Shot 1: cabs pass on the avenue, the BETTER pill, the closed-street pill
m.place(CARPASS, 1.9, -16, fade_in=0.4, fade_out=0.6, length=2.6, note="cabs passing the barriers")
m.place(UI / "drop_002.ogg", W["better"], -14, note="BETTER label")
m.place(IMPACT / "impactMetal_light_002.ogg", W["shut"], -12, note="42ND ST CLOSED label")
m.place(UI / "drop_001.ogg", W["shut"] + 0.03, -15, note="42ND ST CLOSED label")

# Shot 2: the commissioner. TROUBLE?, the toy barrier set down, the side streets clog
m.place(UI / "drop_003.ogg", W["trouble"], -14, note="TROUBLE? label")
m.place(IMPACT / "impactWood_light_002.ogg", 12.27, -10, note="toy barrier set on the model")
m.place(UI / "drop_002.ogg", 12.28, -15, note="CLOSED label")
for i in range(6):
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_002.ogg"), 12.93 + i * 0.22, -19, note="little cars bunching up")
m.place(UI / "drop_004.ogg", W["squeezes"] + 0.2, -14, note="GRIDLOCK? label")

# Shot 3: the cab rank. The paper rustles, GRIDLOCK BY LUNCH?
m.place(RPG / "bookFlip2.ogg", 15.3, -14, note="newspaper")
m.place(RPG / "bookFlip3.ogg", W["idea"] - 0.1, -15, note="newspaper")
m.place(UI / "drop_003.ogg", W["lunch"], -14, note="GRIDLOCK BY LUNCH? label")

# Shot 4: that morning. The cab idles and crawls, stops at the corner, "He wasn't", the flow, FLOWING
m.place(LIB / "looneybits-engine-start/generic_car_startengine.wav", CUT["s4"] + 0.05, -16, fade_out=0.3, note="cab engine")
m.place(CARPASS, 19.64, -20, fade_in=0.3, fade_out=0.5, length=2.0, note="traffic passing the crawling cab")
m.place(IMPACT / "impactSoft_medium_001.ogg", 21.36, -12, note="the cab stops at the corner")
m.place(IMPACT / "impactPunch_medium_002.ogg", W["wasnt"] - 0.02, -8, note="He wasn't")
m.place(CARPASS, 22.35, -14, fade_in=0.2, fade_out=0.6, length=3.0, note="the avenue flowing")
m.place(UI / "confirmation_001.ogg", W["flowed"], -14, note="FLOWING label")

# Shot 5: Braess at the blackboard. Chalk taps, labels
for i, at in enumerate((25.67, 25.9, 26.15, 26.47, 26.75)):
    m.place(IMPACT / f"impactWood_light_00{i % 5}.ogg", at, -22, note="chalk on the board")
m.place(UI / "drop_001.ogg", W["german"], -16, note="GERMANY label")
m.place(UI / "drop_002.ogg", W["braess"], -15, note="DIETRICH BRAESS label")
m.place(UI / "drop_004.ogg", W["y1968"], -13, note="1968 label")

# Shot 6: the puzzle board (the reveal)
m.place(UI / "drop_001.ogg", W["narrow"], -15, note="NARROW label")
m.place(UI / "drop_002.ogg", W["wide"], -15, note="WIDE label")
m.place(UI / "drop_003.ogg", W["split"], -15, note="HALF label")
m.place(UI / "drop_003.ogg", W["split"] + 0.15, -16, note="HALF label")
m.place(IMPACT / "impactMetal_light_001.ogg", W["add"] + 0.25, -11, note="lever pulled")
m.place(SWISH / "swish-2.wav", W["shortcut"], -17, note="the shortcut slides out")
m.place(UI / "drop_004.ogg", W["shortcut"] + 0.1, -14, note="SHORTCUT label")
m.place(UI / "confirmation_002.ogg", W["quicker"] - 0.3, -15, note="QUICKER label")
for at, g in ((43.38, -19), (44.18, -17), (44.78, -18), (45.48, -19), (46.3, -20)):
    m.place(LIB / "antum-bicycle-horn/bicycle-horn-1.wav", at, g, note="toy horns in the jam")
m.place(UI / "error_004.ogg", W["jam"], -13, note="JAM label")
m.place(IMPACT / "impactPlate_light_002.ogg", W["slower"] + 0.25, -14, note="the dial swings into the red")
m.place(UI / "error_002.ogg", W["slower"], -14, note="SLOWER label")
m.place(UI / "error_001.ogg", 47.5, -16, note="STILL STUCK label")
m.place(IMPACT / "impactMetal_light_003.ogg", W["take"], -10, note="ROAD CLOSED barrier set down at A")
m.place(SWISH / "swish-5.wav", 50.4, -18, note="the shortcut slides back in")
m.place(UI / "confirmation_003.ogg", W["spread"], -14, note="SPREAD OUT label")

# Shot 7: Seoul. The section lifts out with a crack and a cloud of dust, SEOUL and NO CHAOS
m.place(IMPACT / "impactMining_002.ogg", 51.58, -8, note="concrete breaks free")
m.place(IMPACT / "impactPlank_medium_001.ogg", 51.66, -12, note="concrete breaks free")
m.place(UI / "drop_001.ogg", W["seoul"], -15, note="SEOUL label")
m.place(UI / "confirmation_001.ogg", W["never2"], -14, note="NO CHAOS label")

# Braess walks to A with the barrier (acting: walkTo at 48.05, speed 1.4)
for i in range(4):
    m.place(STEPS[(i * 3) % 10], 48.15 + i * 0.36, -22, note="Braess steps across the board")

"""Sound for "The Man Who Cut His Own Elevator Rope" (003-elevator-rope).
Run: python engine/tools/mix.py 003-elevator-rope --wav-only   (the full mix is made by the central render)
Times follow the places in timing.json (CUT) and the word times (W).
Edit the lines below to adjust timing or levels and rerun; the picture is not rendered again."""

CROWD = LIB / "starninjas-crowd/crowd_shouting_0.ogg"
LAUGH = LIB / "supergeek-laughter/ogalaughter_2.ogg"
APPLAUSE = LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav"
MACHINE = GEN / "sfx100v2_loop_machine_01.ogg"
ROOMTONE = GEN / "sfx100v2_loop_ambient_02.ogg"

# Music: a subtle suspense bed from the first second to the last, up to the cut and the drop, low under the reveal
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s5"], -24), (W["then"], -22), (W["cut2"], -17), (W["dead"] + 0.3, -17), (CUT["s6"], -24), (LENGTH - 0.9, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Whip pans where the place changes (the white flashes are left silent)
# the only whip is Yonkers to the Crystal Palace (s5); the white flash into 1857 (s7) is silent; the rest are hard cuts
m.place(SWISH / "swish-4.wav", CUT["s5"] - 0.09, -15, note="whip pan")

# Shot 1 (0.0-4.2): the hall, a look ahead. Crowd murmur and the engine ticking over; the axe goes up
m.place(CROWD, 0.0, -27, fade_in=0.2, fade_out=0.3, length=CUT["s2"], note="exhibition crowd")
m.place(MACHINE, 0.0, -29, fade_in=0.2, fade_out=0.3, length=CUT["s2"], loop=True, note="steam engine idling")
m.place(RPG / "drawKnife2.ogg", 3.0, -14, note="axe raised")

# Shot 2 (4.2-8.2): the street
m.place(OUTSIDE, CUT["s2"], -27, fade_in=0.2, fade_out=0.3, length=CUT["s3"] - CUT["s2"], loop=True, note="street air")
m.place(UI / "drop_002.ogg", W["y1854"], -14, note="1854 label")
m.place(UI / "drop_003.ogg", W["five"], -15, note="5 OR 6 STOREYS label")

# Shot 3 (8.2-13.5): the warehouse. The porter's steps, a creaking hoist, the snap and the crash through the hatch
m.place(ROOMTONE, CUT["s3"], -29, fade_in=0.2, fade_out=0.3, length=CUT["s4"] - CUT["s3"], loop=True, note="warehouse room tone")
for i, at in enumerate((8.3, 8.68, 9.06)):
    m.place(STEPS_WOOD[i % 4], at, -17, note="porter on the stairs")
m.place(RPG / "creak1.ogg", 10.6, -12, note="hoist rope creaks")
m.place(RPG / "creak3.ogg", 11.05, -11, note="hoist rope creaks")
m.place(m.sfx / "rope-cut.mp3", W["snapped"], -3, align="onset", note="old generated: rope snap (reused)")
m.place(GEN / "sfx100v2_air_02.ogg", 11.7, -14, note="the platform drops")
m.place(IMPACT / "impactPlank_medium_002.ogg", 12.43, -3, note="crashes through the hatch")
m.place(IMPACT / "impactPlank_medium_000.ogg", 12.74, -2, note="hits the ground floor")
m.place(IMPACT / "impactPlate_heavy_000.ogg", 12.76, -6, note="hits the ground floor")
m.place(GEN / "sfx100v2_wood_hit_03.ogg", 12.9, -9, note="crates break")

# Shot 4 (13.5-22.2): the workshop. Hammer taps on the model, the ledger, the owner comes in and laughs
m.place(ROOMTONE, CUT["s4"], -30, fade_in=0.2, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="workshop room tone")
for at in (14.0, 14.4, 15.38, 15.97):
    m.place(IMPACT / "impactMetal_light_001.ogg", at, -11, note="hammer on the model's spring")
m.place(RPG / "bookFlip2.ogg", 17.5, -12, note="ledger page")
m.place(UI / "drop_001.ogg", W["bought"], -14, note="FEW BUYERS label")
m.place(RPG / "doorOpen_1.ogg", 17.6, -15, note="door")
for i, at in enumerate((17.75, 18.12, 18.5, 18.88)):
    m.place(STEPS_WOOD[i % 4], at, -18, note="owner's steps")
m.place(LAUGH, W["laughed"] - 0.05, -14, fade_out=0.3, length=1.3, note="owner laughs")

# Shot 5 (22.2-39.3): the hall. Crowd, the engine hauls, the axe, the scream, the clack of the catches, applause
m.place(CROWD, CUT["s5"], -26, fade_in=0.3, fade_out=0.5, length=CUT["s6"] - CUT["s5"], note="exhibition crowd")
m.place(MACHINE, CUT["s5"], -29, fade_in=0.2, length=W["steam"] - CUT["s5"], loop=True, note="steam engine idling")
for i, at in enumerate((25.45, 25.8, 26.15, 26.5)):
    m.place(IMPACT / f"footstep_carpet_00{(0, 1, 3, 0)[i]}.ogg", at, -18, note="Otis steps onto the platform")
m.place(RPG / "metalLatch.ogg", W["steam"], -9, note="stoker pulls the lever")
m.place(GEN / "sfx100v2_air_01.ogg", W["steam"] + 0.05, -13, length=2.0, fade_out=0.4, note="steam hiss")
m.place(MACHINE, W["steam"], -17, fade_in=0.1, fade_out=0.4, length=29.6 - W["steam"], loop=True, note="steam engine hauling")
m.place(MACHINE, 29.6, -29, fade_in=0.3, fade_out=0.5, length=CUT["s6"] - 29.6, loop=True, note="steam engine idling")
m.place(RPG / "creak2.ogg", 28.3, -12, note="rope creaks as it hauls")
m.place(RPG / "creak1.ogg", 29.0, -13, note="rope creaks as it hauls")
m.place(LAUGH, 29.9, -18, fade_out=0.3, length=0.9, note="the owner laughs up at him")
m.place(RPG / "chop.ogg", W["cut2"], -2, note="axe bites the rope")
m.place(m.sfx / "crowd-gasp.mp3", W["screamed"], 0, align="onset", note="old generated: crowd gasp (reused)")
m.place(RPG / "chop.ogg", W["dropped"] - 0.01, -2, note="second blow")
m.place(m.sfx / "rope-cut.mp3", W["dropped"] - 0.01, -4, align="onset", note="old generated: the rope parts (reused)")
m.place(m.sfx / "spring-lock.mp3", W["dropped"] + 0.14, -2, align="onset", note="old generated: the catches lock (reused)")
m.place(IMPACT / "impactMetal_heavy_002.ogg", W["dropped"] + 0.14, -5, note="the platform stops dead")
m.place(UI / "drop_002.ogg", W["inches"], -14, note="A FEW INCHES label")
m.place(APPLAUSE, 36.6, -14, fade_in=0.4, fade_out=0.5, length=CUT["s6"] - 36.6, note="applause")

# Shot 6 (39.3-51.0): the reveal
for at in (W["spring"], W["tight"], W["slack"], W["catches"], W["rails"], W["switched"]):
    m.place(UI / "drop_003.ogg", at, -15, note="reveal label")
m.place(GEN / "sfx100v2_air_02.ogg", W["slack"], -16, note="the rope goes slack")
m.place(m.sfx / "spring-lock.mp3", W["snappedFlat"], -7, align="onset", note="old generated: spring snaps flat (reused)")
m.place(IMPACT / "impactMetal_light_003.ogg", W["shoved"], -9, note="catches shoved out")
m.place(IMPACT / "impactMetal_heavy_004.ogg", W["teeth"], -3, note="catches bite the teeth")

# Shot 7 (51.0-53.9): Broadway 1857
m.place(OUTSIDE, CUT["s7"], -28, fade_in=0.2, fade_out=0.3, length=CUT["s8"] - CUT["s7"], loop=True, note="street air")
m.place(UI / "drop_002.ogg", W["three"], -14, note="1857 label")
m.place(MACHINE, CUT["s7"] + 0.2, -24, fade_in=0.3, fade_out=0.3, length=2.6, loop=True, note="lift machinery")
m.place(IMPACT / "impactBell_heavy_001.ogg", W["first"], -16, note="lift bell")

# Shot 8 (53.9-57.9): a lift today
m.place(ROOMTONE, CUT["s8"], -29, fade_in=0.2, fade_out=0.6, length=LENGTH - CUT["s8"], loop=True, note="atrium room tone")
m.place(UI / "drop_001.ogg", W["today"], -15, note="TODAY label")
m.place(GEN / "sfx100v2_air_02.ogg", W["fall"], -12, note="the car slips")
m.place(IMPACT / "impactMetal_heavy_003.ogg", W["grab"], -3, note="safety gear grabs the rails")
m.place(m.sfx / "spring-lock.mp3", W["grab"], -7, align="onset", note="old generated: wedges lock (reused)")
m.place(UI / "confirmation_002.ogg", W["grab"] + 0.1, -16, note="GRABS THE RAILS label")

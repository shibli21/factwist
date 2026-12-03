"""Sound for 050: a cue sheet. Run: python engine/tools/mix.py 050-ice-ship-bullet-bounced   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music bed holds one level at both ends, and the office bed under the
closing shot is the same as under the opening one. Six generated effects live in audio/sfx/ (see audio/CREDITS.md)."""

ROOM = GEN / "sfx100v2_loop_ambient_01.ogg"
HUM = GEN / "sfx100v2_loop_machine_01.ogg"
SEA = WATER / "loop_water_03.ogg"
LAUGH = LIB / "supergeek-laughter/ogalaughter_2.ogg"

# the times the picture uses (places/*.js)
HIT = W["sinking"] - 0.05                         # atlantic.js: the torpedo hit
TAP = W["shatters"] - 0.08                        # lab.js: the hammer tap, the ice bursts
STRIKE = W["axe"] + 0.12                          # quebec.js: the axe lands
SHOT1, SHOT2 = W["shot"] + 0.12, W["shot2"] + 0.12  # quebec.js: the two shots
RIC1 = W["bee"] - 0.25                            # quebec.js: the ricochet ends in the skirting
FLIP = W["m25"] - 0.25                            # planning.js: the cost board turns over
SPLIT = W["shatters2"] - 0.08                     # reveal.js: the plain block splits

# Music: under the voice from the first instant to the last; up through the test and the bullet, down for the reveal.
m.music(MUSIC, [(0.0, -24), (CUT["atlantic"], -23), (HIT, -20), (CUT["lab"] + 0.5, -23), (CUT["quebec"], -22),
                (SHOT1, -19), (W["buzzed"], -17), (CUT["planning"] + 0.4, -21), (W["dropped"], -20),
                (CUT["reveal"] + 0.4, -24), (W["stops"], -22), (CUT["back"] + 0.4, -24), (LENGTH, -24)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

# Beds, one per place; the office bed is the same at both ends of the loop
def bed(clip, a, b, lvl, note):
    m.place(clip, a, lvl, fade_in=0 if a == 0.0 else 0.08, fade_out=0 if b == LENGTH else 0.08, length=b - a, loop=True, note=note)
bed(ROOM, 0.0, CUT["atlantic"], -30, "office room tone")
bed(ROOM, CUT["back"], LENGTH, -30, "office room tone (the loop)")
bed(SEA, CUT["atlantic"], CUT["lab"], -21, "the Atlantic swell")
bed(GEN / "sfx100v2_air_01.ogg", CUT["atlantic"], CUT["lab"], -27, "wind over the sea")
bed(HUM, CUT["lab"], CUT["quebec"], -29, "the cold store's compressor")
bed(ROOM, CUT["quebec"], CUT["planning"], -30, "conference room tone")
bed(ROOM, CUT["planning"], CUT["reveal"], -30, "planning office room tone")

# Joins: a swish on the one whip; the flash and the cuts are silent
m.place(SWISH / "swish-9.wav", CUT["lab"] - 0.09, -15, note="whip into the lab")

# The Atlantic: the torpedo hit, the patrol plane out and back
m.place(m.sfx / "torpedo-hit.mp3", HIT, -7, align="onset", note="generated: the torpedo hits a ship")
m.place(WATER / "splash_06.ogg", HIT + 0.3, -14, note="spray falls back")
m.place(m.sfx / "plane-flyby.mp3", 5.7, -13, fade_out=0.3, note="generated: the patrol plane drones out and banks away")

# The lab: the hammer tap and the ice bursting, the stirring, the block lifted, the officers' steps and laugh
m.place(IMPACT / "impactGlass_light_001.ogg", TAP - 0.02, -12, note="hammer on the ice")
m.place(m.sfx / "ice-shatter.mp3", TAP + 0.02, -5, align="onset", note="generated: the plain ice shatters")
for k, t in enumerate([W["froze"] + 0.2, W["water"] + 0.6, W["p14"] + 0.4, W["pulp"]]):
    m.place(WATER / f"slime_0{k + 2}.ogg", t, -22, note="pulp stirred in")
m.place(WATER / "splash_02.ogg", W["called"] - 0.1, -18, note="the cloudy block lifted out of the tray")
for i in range(4):
    m.place(IMPACT / f"footstep_concrete_00{i}.ogg", W["officers"] - 1.5 + i * 0.4, -21, note="the officers step in")
m.place(LAUGH, W["laughed"] - 0.05, -21, fade_out=0.3, length=1.6, note="an officer laughs")

# Quebec: the trolleys, the axe, the two shots, the ricochet, the laugh
for i in range(6):
    m.place(IMPACT / f"footstep_wood_00{i % 5}.ogg", W["chiefs"] - 1.0 + i * 0.5, -22, note="the aides wheel the trolleys in")
m.place(GEN / "sfx100v2_loop_machine_03.ogg", W["chiefs"] - 1.2, -28, fade_in=0.3, fade_out=0.3, length=W["wheeled"] + 0.9 - W["chiefs"] + 1.2, loop=True, note="trolley wheels on the parquet")
m.place(m.sfx / "axe-bounce.mp3", STRIKE, -6, align="onset", note="generated: the axe bounces off the pykrete")
m.place(m.sfx / "pistol-shot.mp3", SHOT1 - 0.02, -3, align="onset", note="generated: the shot at the ice")
m.place(m.sfx / "ice-shatter.mp3", SHOT1 + 0.05, -5, align="onset", note="generated: the ice bursts")
m.place(m.sfx / "pistol-shot.mp3", SHOT2 - 0.02, -3, align="onset", note="generated: the shot at the pykrete")
m.place(IMPACT / "impactMetal_light_002.ogg", SHOT2 + 0.05, -9, note="the bullet strikes the pykrete")
m.place(m.sfx / "ricochet.mp3", SHOT2 + 0.08, -6, align="onset", note="generated: the ricochet whines out")
m.place(m.sfx / "ricochet.mp3", W["buzzed"] - 0.1, -11, align="onset", note="generated: it buzzes round their legs")
m.place(IMPACT / "impactWood_light_002.ogg", RIC1, -12, note="the bullet thuds into the skirting")
m.place(LAUGH, W["bee"] - 0.05, -19, fade_out=0.25, length=W["evenso"] - W["bee"] + 0.1, note="the chiefs laugh")

# The planning office: the sag creaks, the freezers set down, the board turns over, the stamp
m.place(GEN / "sfx100v2_wood_02.ogg", W["sags"] - 0.2, -16, note="the model creaks as it sags")
for i in range(3):
    m.place(IMPACT / "impactMetal_heavy_001.ogg", W["giant"] - 0.7 + i * 0.28 + 0.75, -13, note="a freezer unit set down on the deck")
m.place(RPG / "bookFlip1.ogg", FLIP, -12, note="the cost board turns over")
m.place(RPG / "metalClick.ogg", FLIP + 0.42, -15, note="the board clicks home")
m.place(IMPACT / "impactWood_medium_001.ogg", W["dropped"], -7, note="the stamp: DROPPED")

# The reveal: the crack runs, the block splits; in pykrete the crack ticks into each fibre and dies; pills click
m.place(GEN / "sfx100v2_glass_02.ogg", W["crack"] - 0.05, -14, note="the crack runs through the plain ice")
m.place(m.sfx / "ice-shatter.mp3", SPLIT, -6, align="onset", note="generated: the plain block splits")
m.place(GEN / "sfx100v2_glass_04.ogg", W["crack2"] - 0.05, -17, note="a crack starts at the dent")
for t in [W["hits"] + 0.1, W["force"] - 0.3]:
    m.place(IMPACT / "impactGlass_light_003.ogg", t, -13, note="the crack meets a fibre")
for k, f in [("brittle", "click_002.ogg"), ("wood", "click_003.ogg"), ("tougher", "click_002.ogg")]:
    m.place(UI / f, W[k], -16, note=f"pill: {k}")
m.place(UI / "confirmation_001.ogg", W["force"], -15, note="pill: crack stopped")

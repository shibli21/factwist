"""Sound for 044: a cue sheet. Run: python engine/tools/mix.py 044-flame-into-explosive-gas   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the sound at the end matches the start (the music bed at one level, the
gas hissing in the gallery under the closing shot as under the opening, his footsteps on the same beat). Library
sounds only (the free ElevenLabs account that made the narration had no credits left for generated effects)."""

FIRE = LIB / "antum-fire" / "fire-1.wav"
HISS = GEN / "sfx100v2_air_01.ogg"

# Music: under the voice from the first instant to the last, rising to the trial (the flame in the gas), back down
# for "no explosion" and the reveal; one level at both ends of the loop.
m.music(MUSIC, [(0.0, -24), (CUT["s4"], -23), (W["explodes"], -20), (W["walked"], -19), (W["grew"], -17), (W["out2"], -17),
                (W["never"] + 0.4, -23), (CUT["s6"], -24), (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# The foul gallery: firedamp hissing out of the crack under every gallery flight (the same bed at both ends of the loop)
for a, b in [(0.0, CUT["s2"]), (CUT["s5"], CUT["s6"]), (CUT["back"], LENGTH)]:
    m.place(HISS, a, -22 if a == CUT["s5"] else -26, fade_in=0 if a in (0.0, CUT["back"]) else 0.06, fade_out=0 if b == LENGTH else 0.08,
            length=b - a, loop=True, note="firedamp hissing from the blower")
# the doorway in October: the hiss of the gallery right beside the camera
m.place(HISS, CUT["s4"], -23, fade_in=0.06, fade_out=0.08, length=CUT["s5"] - CUT["s4"], loop=True, note="gas hissing inside the doorway")
# 1815: the gas creeps out of the crack on "coal gave off firedamp"
m.place(HISS, W["coal"] - 0.2, -29, fade_in=0.6, fade_out=0.1, length=CUT["s3"] - W["coal"] + 0.2, loop=True, note="firedamp creeping out")

# The hook and the loop: his slow steps up the gallery, on one beat across the seam (steps in place time, the loop
# shot plays the gallery at t - LENGTH)
for k in range(-4, 3):
    t = 0.3 + k * 0.6
    m.place(IMPACT / f"footstep_concrete_00{k % 5}.ogg", t + (LENGTH if t < 0 else 0), -22, note="his steps up the gallery")

# Whip into 1815; the other joins are cuts and a flash (silent)
m.place(SWISH / "swish-9.wav", CUT["s2"] - 0.09, -15, note="whip into 1815")

# 1815: the miners walk up from the pit bottom; the hewer's pick at the face; they flinch at "set off"
for i in range(7):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", CUT["s2"] + 0.4 + i * 0.5, -24, note="miners' steps")
for k in range(8):
    m.place(IMPACT / f"impactMining_00{k % 5}.ogg", CUT["s2"] + 0.4 + k * 0.62, -16, note="pick at the coal face")
m.place(IMPACT / "impactSoft_heavy_000.ogg", W["setoff"] - 0.1, -12, note="the flinch at 'set off'")

# The engine room: the winding engine turning; the oil can set down; the lamp picked up
m.place(GEN / "sfx100v2_loop_machine_02.ogg", CUT["s3"], -24, fade_in=0.05, fade_out=0.08, length=CUT["s4"] - CUT["s3"], loop=True,
        note="the winding engine")
m.place(IMPACT / "impactMetal_light_000.ogg", W["engines"] + 0.2, -15, note="the oil can set down on the pillar")
m.place(IMPACT / "impactMetal_light_002.ogg", W["lamp2"] + 0.25, -16, note="he picks up his lamp")

# October: three men walk up the roadway to the doorway; "this whole gallery explodes" gets a low rumble
for i in range(7):
    m.place(IMPACT / f"footstep_concrete_00{(i + 2) % 5}.ogg", CUT["s4"] + 0.3 + i * 0.55, -23, note="three men walking up")
m.place(GEN / "sfx100v2_thunder_01.ogg", W["explodes"] - 0.05, -17, note="'explodes': a low rumble")

# The trial: the two men's steps going away; his steps on alone; the flame swells, flickers, goes out; then silence
for i in range(4):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", W["backed"] - 0.2 + i * 0.4, -24 - 2 * i, note="the men go out through the doorway")
for i in range(3):
    m.place(IMPACT / f"footstep_concrete_00{(i + 3) % 5}.ogg", W["walked"] - 0.15 + i * 0.5, -21, note="he walks on alone")
m.place(IMPACT / "impactMetal_light_001.ogg", W["held2"] + 0.2, -19, note="the lamp lifted into the gas")
m.place(FIRE, W["grew"] - 0.3, -13, fade_in=0.3, fade_out=0.3, length=W["flickered"] - W["grew"] + 0.6, note="the flame swells in the gas")
m.place(GEN / "sfx100v2_air_03.ogg", W["flickered"], -12, note="the flame flickers")
m.place(GEN / "sfx100v2_air_03.ogg", W["flickered"] + 0.3, -14, note="the flame flickers again")
m.place(GEN / "sfx100v2_air_02.ogg", W["wentout"] - 0.05, -9, note="the flame goes out: a poof")

# November at the pithead: evening ambience and birds; the miners' steps on the cinders; lamps picked up off the table
m.place(OUTSIDE, CUT["s6"], -26, fade_in=0.05, fade_out=0.08, length=CUT["s7"] - CUT["s6"], loop=True, note="pithead ambience")
m.place(BIRDS, CUT["s6"], -30, fade_in=0.05, fade_out=0.08, length=CUT["s7"] - CUT["s6"], loop=True, note="evening birds")
for i in range(6):
    m.place(IMPACT / f"footstep_grass_00{i % 5}.ogg", W["november"] + 0.3 + i * 0.45, -24, note="miners walk to the table")
m.place(IMPACT / "impactMetal_light_003.ogg", W["chose"] + 0.1, -16, note="a lamp picked up")
m.place(IMPACT / "impactMetal_light_004.ogg", W["chose"] + 0.4, -17, note="a second lamp picked up")

# The reveal: air in through the tubes (a soft hiss), gas too, the flare, the flame starving; then the fire front in
# the tube, the walls taking its heat, and the flame dying before the gas. A pill pops on each sign.
m.place(GEN / "sfx100v2_air_01.ogg", W["air2"] - 0.2, -27, fade_in=0.3, fade_out=0.4, length=W["used"] - W["air2"] + 0.6, loop=True,
        note="air drawn in through the tubes")
m.place(FIRE, W["burned2"] - 0.15, -14, fade_in=0.1, fade_out=0.5, length=W["used"] - W["burned2"] + 0.9, note="the gas burns inside the lamp")
m.place(GEN / "sfx100v2_air_02.ogg", W["used"] + 0.3, -20, note="the flame starves")
m.place(FIRE, CUT["s8"], -15, fade_in=0.15, fade_out=0.8, length=W["reaches"] - CUT["s8"], note="the fire front in the tube")
m.place(IMPACT / "impactSoft_medium_001.ogg", W["dies"] + 0.2, -16, note="the flame dies")
for k, f in [("narrow", "click_002.ogg"), ("gas5", "click_003.ogg"), ("burned2", "click_002.ogg"), ("used", "click_003.ogg"),
             ("squeeze", "click_002.ogg"), ("walls", "click_003.ogg"), ("dies", "confirmation_001.ogg")]:
    m.place(UI / f, W[k], -15, note=f"pill: {k}")

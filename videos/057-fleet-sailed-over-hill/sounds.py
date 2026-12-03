"""Sound for 057: a cue sheet. Run: python engine/tools/mix.py 057-fleet-sailed-over-hill   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music holds one level at both ends, and the hilltop bed (wind and
birds) plays at the same level under the opening and the closing shot. Library sounds first; four generated effects
(audio/sfx/, ElevenLabs eleven_text_to_sound_v3, 2026-12-03): the galleys rowing, their bows hitting the chain, the
chain shaken by the guard, the hull sliding down the greased logs."""

# Music: under the voice from the first instant to the last; up as the galleys fail at the chain, highest at the
# reversal (galleys inside the harbour), back down under the reveal.
m.music(MUSIC, [(0.0, -24), (W["fleet"], -23), (W["held"], -20), (CUT["s4"] + 0.4, -23), (CUT["s6"], -21),
                (W["ottoman"], -17), (W["broken"], -17), (CUT["s9"], -23), (CUT["s9"] + 0.8, -24), (LENGTH, -24)],
        note="music bed, CC BY 4.0 Kevin MacLeod")

LAP = WATER / "loop_water_01.ogg"
# The hilltop: wind and birds, the same at both ends of the loop and under the reveal
for a, b in [(0.0, CUT["s2"]), (CUT["s9"], CUT["back"]), (CUT["back"], LENGTH)]:
    ends = dict(fade_in=0 if a in (0.0, CUT["back"]) else 0.08, fade_out=0 if b == LENGTH else 0.08, length=b - a, loop=True)
    m.place(OUTSIDE, a, -25, note="hilltop air", **ends)
    m.place(BIRDS, a, -29, note="birds on the hill", **ends)
m.place(RPG / "creak1.ogg", 0.35, -24, note="the cradle ropes creak (hook)")
m.place(RPG / "creak2.ogg", CUT["back"] + 1.4, -26, note="the cradle ropes creak (loop)")

# The camp: outdoor bed, Mehmed's steps out of the tent on the rug and the grass
m.place(OUTSIDE, CUT["s2"], -26, fade_in=0.05, fade_out=0.08, length=CUT["s3"] - CUT["s2"], loop=True, note="camp air")
for i, t in enumerate([3.85, 4.25, 4.65, 5.05, 5.45]):
    m.place(IMPACT / f"footstep_grass_00{i}.ogg", t, -21, note="Mehmed steps out")

# The harbour places: water lapping and gulls under every harbour flight
for a, b, lvl in [(CUT["s3"], CUT["s4"], -27), (CUT["s4"], CUT["s5"], -30), (CUT["s5"], CUT["s6"], -28), (CUT["s6"], CUT["s7"], -30),
                  (CUT["s7"], CUT["s8"], -27), (CUT["s8"], CUT["s9"], -31)]:
    m.place(LAP, a, lvl, fade_in=0.05, fade_out=0.08, length=b - a, loop=True, note="water lapping")
    m.place(BIRDS, a, lvl - 3, fade_in=0.05, fade_out=0.08, length=b - a, loop=True, note="gulls")

# Joins: whips get a swish, the push into the reveal a swish; the flash and the cuts are silent
for k in ["s3", "s5", "s9"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# The chain: a pill tick on "iron chain"; the galleys row in, hit it, and bounce off ("It held")
m.place(UI / "click_002.ogg", W["iron"], -16, note="pill: IRON CHAIN")
m.place(m.sfx / "galleys-row.mp3", W["fleet"] - 0.6, -15, fade_in=0.3, fade_out=0.3, note="generated: galleys rowing at the chain")
m.place(m.sfx / "ships-bump.mp3", W["chain2"] - 0.05, -6, align="onset", note="generated: the bows hit the boom")
m.place(IMPACT / "impactMetal_heavy_001.ogg", W["held"] - 0.05, -10, note="the chain holds")
# the end of the boom swings open, four ships come in under sail
m.place(RPG / "creak3.ogg", 19.55, -14, note="the boom swings open")
m.place(GEN / "sfx100v2_metal_01.ogg", 19.7, -18, note="chain running")
m.place(UI / "click_003.ogg", W["four"], -16, note="pill: 20 APRIL")

# The wall: the guard laughs; later, dawn, the pill
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["laughed"] - 0.1, -17, fade_out=0.3, length=1.4, note="the guard laughs")
m.place(UI / "click_002.ogg", W["april"], -16, note="pill: 22 APRIL")

# Dusk on the Galata shore: he turns on the gravel; a pill on the town
for i, t in enumerate([W["stopped"] - 0.02, W["stopped"] + 0.4, W["stopped"] + 0.8]):
    m.place(IMPACT / f"footstep_grass_00{i + 1}.ogg", t, -24, note="Mehmed turns")
m.place(UI / "click_003.ogg", W["galata"], -17, note="pill: GALATA")

# The chain tower: the guard runs over the quay and grabs the chain
for i in range(11):
    m.place(IMPACT / f"footstep_concrete_00{i % 5}.ogg", CUT["s7"] - 0.1 + i * 0.3, -18, note="the guard runs")
m.place(m.sfx / "chain-rattle.mp3", W["check"] + 0.2, -9, align="onset", note="generated: he grabs the chain")
m.place(UI / "confirmation_001.ogg", W["link"], -14, note="pill: CHAIN: UNBROKEN")

# The new front: defenders hurry along the wall walk
for i in range(12):
    m.place(IMPACT / f"footstep_concrete_00{(i + 2) % 5}.ogg", CUT["s8"] - 0.2 + i * 0.17, -21, note="defenders run")
m.place(UI / "click_002.ogg", W["stretch"] - 0.1, -16, note="pill: NEW FRONT")

# The reveal: pills on their words, the crews' steps up the slope, the hull slides down and hits the water
for k, f in [("water2", "error_004.ogg"), ("land", "confirmation_002.ogg"), ("greased", "click_002.ogg"), ("cradle", "click_003.ogg")]:
    m.place(UI / f, W[k], -14, note=f"pill: {k}")
m.place(GEN / "sfx100v2_wood_01.ogg", W["greased"] - 0.1, -20, note="grease smeared on a log")
for i in range(14):
    m.place(IMPACT / f"footstep_grass_00{i % 5}.ogg", 48.05 + i * 0.32, -22, note="the crews haul")
m.place(RPG / "creak1.ogg", W["hauled"], -17, note="the cradle creaks under the pull")
m.place(m.sfx / "hull-slide.mp3", 52.55, -7, fade_out=0.25, length=55.45 - 52.55, note="generated: it slides down the greased logs")
m.place(WATER / "splash_07.ogg", 55.25, -4, note="into the harbour")
m.place(WATER / "splash_03.ogg", 55.5, -9, note="the wash")

"""Sound for 053: a cue sheet. Run: python engine/tools/mix.py 053-fake-head-found-sniper   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music holds one level at both ends and the front ambience runs under the
opening and the closing flight at the same level. Two generated effects (audio/sfx/): the rifle shot and the front
ambience; the rest is the library."""

TS = W["fired"] + 0.04  # the bullet strikes (places/front.js)

# Music: under the voice from the first instant to the last; up at the shot and the officer's gloat, back down for the reveal.
m.music(MUSIC, [(0.0, -24), (W["sniper"] - 0.3, -22), (TS, -17), (W["there"], -18), (CUT["s10"], -23), (W["place"], -21),
                (CUT["s11"] + 0.5, -24), (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# The front: cold wind, far guns, a crow (generated bed) under every front flight; the same level at both ends of the loop.
FRONT = m.sfx / "front-ambience.mp3"
for a, b in [(0.0, CUT["s3"]), (CUT["s4"], CUT["s5"]), (CUT["s7"], CUT["s10"]), (CUT["back"], LENGTH)]:
    m.place(FRONT, a, -22, fade_in=0 if a in (0.0, CUT["back"]) else 0.08, fade_out=0 if b == LENGTH else 0.08, length=b - a, loop=True,
            note="front ambience: wind, far guns")
m.place(FRONT, CUT["s10"], -31, fade_in=0.1, fade_out=0.1, length=CUT["s11"] - CUT["s10"], loop=True, note="front ambience, low under the reveal")
# The dugout: the stove crackles; the shop: a quiet room; the school: birds over the field
for a, b in [(CUT["s3"], CUT["s4"]), (CUT["s6"], CUT["s7"])]:
    m.place(LIB / "antum-fire/fire-1.wav", a, -30, fade_in=0.06, fade_out=0.06, length=b - a, loop=True, note="the dugout stove")
m.place(GEN / "sfx100v2_loop_ambient_01.ogg", CUT["s5"], -32, fade_in=0.06, fade_out=0.06, length=CUT["s6"] - CUT["s5"], loop=True, note="the shop's room tone")
m.place(BIRDS, CUT["s11"], -26, fade_in=0.05, fade_out=0.08, length=CUT["back"] - CUT["s11"], loop=True, note="birds at the sniping school")
m.place(OUTSIDE, CUT["s11"], -29, fade_in=0.05, fade_out=0.08, length=CUT["back"] - CUT["s11"], loop=True, note="open field")

# Whip pans to London and back (the cuts and the flash are silent)
for k in ["s5", "s6"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# The hook (and the loop's last flight): the stick slides up its groove, the same creak either side of the seam
m.place(RPG / "creak2.ogg", 0.15, -24, note="the stick slides up the groove")
m.place(RPG / "creak2.ogg", CUT["back"] + 0.4, -24, note="the stick slides up the groove (the loop)")

# 1915: the sniper's ruin
m.place(m.sfx / "rifle-shot.mp3", W["ruled"] - 0.05, -17, note="a far sniper's shot")

# Nobody could see: two bullets kick dust off the parapet, each after a far crack
for t in [W["see"] - 0.05, W["shots"]]:
    m.place(m.sfx / "rifle-shot.mp3", t - 0.18, -15, note="a far rifle crack")
    m.place(IMPACT / "impactSoft_heavy_001.ogg", t, -8, note="bullet into a sandbag")
m.place(GEN / "sfx100v2_footstep_wood_02.ogg", W["shots"] + 0.1, -18, note="the watcher ducks on the duckboards")

# The wig shop: the counter bell, the head lifted off its stand
m.place(IMPACT / "impactBell_heavy_004.ogg", W["london"], -20, note="the counter bell")
m.place(IMPACT / "impactWood_light_001.ogg", W["bought"] + 0.1, -18, note="the head lifted off its stand")

# The dugout: the officer lifts the head off the table and sets it back down
m.place(IMPACT / "impactWood_light_002.ogg", W["scoffed"] + 0.25, -18, note="the head lifted off the table")
m.place(IMPACT / "impactWood_medium_001.ogg", W["dolls"] + 0.55, -14, note="the head set down on the table")

# The trap: the stick slides up and knocks on its stop peg; he draws on the tube
m.place(RPG / "creak1.ogg", W["raised"] - 0.05, -18, note="the stick slides up the groove")
m.place(IMPACT / "impactWood_light_000.ogg", W["groove"] + 0.05, -14, note="the stick knocks on its stop peg")
for t in [W["smoked"], W["cigarette"] + 0.35, W["mouth"] + 0.3]:
    m.place(GEN / "sfx100v2_air_01.ogg", t, -26, note="a draw on the rubber tube")

# The shot: the sniper fires from just under the camera; the bullet goes through the head
m.place(m.sfx / "rifle-shot.mp3", TS - 0.05, -3, align="onset", note="generated: the sniper's shot")
m.place(IMPACT / "impactPlank_medium_002.ogg", TS + 0.02, -12, note="the bullet through the papier-mache head")
# The head drops down the groove and the stick hits the floor; footsteps on the duckboards
m.place(RPG / "creak3.ogg", TS + 0.85, -16, note="the head drops down the groove")
m.place(IMPACT / "impactWood_heavy_001.ogg", TS + 1.27, -9, note="the stick's foot hits the floor")
for i in range(4):
    m.place(STEPS_WOOD[i % 4], W["dropped"] + 0.5 + i * 0.36, -21, note="tommy steps back")
for i in range(4):
    m.place(STEPS_WOOD[(i + 1) % 4], W["there"] - 0.7 + i * 0.36, -21, note="Hesketh-Prichard walks to the board")

# The reveal: a click as each hole lights, the line drawn, the periscope, the line racing to the loophole, found
for k, f in [("front", "click_002.ogg"), ("back2", "click_003.ogg"), ("bullets", "confirmation_001.ogg"), ("periscope", "click_002.ogg")]:
    m.place(UI / f, W[k], -14, note=f"pill or light: {k}")
m.place(SWISH / "swish-3.wav", W["line2"] + 0.1, -12, note="along the line to the loophole")
m.place(IMPACT / "impactMetal_medium_001.ogg", W["place"] - 0.1, -12, note="the line hits the steel plate")
m.place(UI / "confirmation_003.ogg", W["place"] - 0.05, -14, note="pill: sniper found")

# The school: flags pop up in a wave, then the four missed
for i in range(9):
    m.place(UI / "click_001.ogg", W["found"] + 0.1 + i * 0.19, -24 + (i % 3), note="a flag pops up")
m.place(UI / "confirmation_002.ogg", W["n67"], -15, note="pill: 67 of 71")
m.place(UI / "error_004.ogg", W["n71"], -17, note="the four missed")

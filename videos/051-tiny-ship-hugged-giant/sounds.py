"""Sound for 051: a cue sheet. Run: python engine/tools/mix.py 051-tiny-ship-hugged-giant   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music holds one level at both ends and the sea bed under the closing
shot is the same as under the opening one; no cannon near the loop point.
Library first; five effects the library lacks (cannon, the sea against a hull, the slam, the sails torn) were generated
(audio/CREDITS.md)."""

SEA = m.sfx / "sea-hull.mp3"          # 10 s loop: water lapping a wooden hull, creaking timbers (about -46 dBFS)

# Music: under the voice from the first instant to the last; up through the slam and the broadside, down for the reveal.
m.music(MUSIC, [(0.0, -24), (CUT["s5"], -22), (W["fired"], -17), (W["deck"], -17), (CUT["s6"] + 1.0, -20),
                (CUT["s8"], -21), (CUT["s9"], -24), (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# The sea against the hulls under every shot at sea (the same bed at both ends of the loop); quieter under the cutaway.
for a, b, lvl in [(0.0, CUT["s9"], -3), (CUT["s9"], CUT["back"], -9), (CUT["back"], LENGTH, -3)]:
    m.place(SEA, a, lvl, fade_in=0 if a in (0.0,) else 0.1, fade_out=0 if b == LENGTH else 0.1, length=b - a, loop=True, note="sea against the hull")
# open water: the wind and the gulls on the outside shots
for a, b in [(CUT["s2"], CUT["s3"]), (CUT["s3"], CUT["s4"]), (CUT["s6"], CUT["s7"])]:
    m.place(OUTSIDE, a, -27, fade_in=0.08, fade_out=0.08, length=b - a, loop=True, note="sea wind")
m.place(BIRDS, CUT["s2"], -30, fade_in=0.1, fade_out=0.2, length=CUT["s3"] - CUT["s2"], loop=True, note="gulls, morning")

# Joins: a swish on each whip pan (the flash into the fight and the cuts are silent)
for k in ["s2", "s5", "s7"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# The pockets: two pats on the coat, the balls clack in his palms
for t in [W["small"] - 0.05, W["small"] + 0.4]:
    m.place(RPG / "cloth2.ogg", t, -16, note="pats his coat pockets")
m.place(IMPACT / "impactMetal_light_001.ogg", W["carry"] + 0.1, -18, note="a ball out of the pocket")
m.place(IMPACT / "impactMetal_light_002.ogg", W["broadside"], -18, note="the second ball")

# The flag goes up: the halyard runs through its block; the boatswain's grab; the wheel spins
for i in range(4):
    m.place(RPG / "creak1.ogg", W["raised"] - 0.05 + i * 0.28, -24, note="halyard block")
m.place(RPG / "cloth1.ogg", W["sir"] - 0.2, -17, note="he grabs the sleeve")
m.place(RPG / "cloth3.ogg", W["flag"] - 0.1, -18, note="the flag flutters out at the truck")
for i in range(5):
    m.place(IMPACT / "impactWood_light_003.ogg", W["closer"] + i * 0.18, -22, note="the wheel spins")

# Alongside: the slam, the broadside, the sails torn overhead
m.place(m.sfx / "hull-slam.mp3", W["alongside"] + 0.1, -6, align="onset", note="generated: the hulls slam together")
m.place(m.sfx / "broadside.mp3", W["fired"] + 0.04, -3, align="onset", note="generated: the Gamo's broadside")
m.place(m.sfx / "sail-rip.mp3", W["fired"] + 0.25, -7, align="onset", note="generated: shot through the sails")
m.place(RPG / "creak3.ogg", W["tangled"] - 0.1, -16, note="rigging tangled")

# The fight from above: the Spanish shout as they mass; Speedy's guns fire into them
m.place(m.sfx / "small-guns.mp3", W["fired2"], -5, align="onset", note="generated: Speedy fires into them")
m.place(RPG / "creak2.ogg", W["closed"], -18, note="she swings back alongside")

# Every man across: climbing the battens; the soot; the doctor alone
for i, t in enumerate([W["sent"], W["sent"] + 0.35, W["across"], W["across"] + 0.3, W["across"] + 0.7]):
    m.place(IMPACT / f"impactWood_light_00{i % 4}.ogg", t, -20, note="feet on the battens")
m.place(RPG / "cloth3.ogg", W["blackened"] + 0.15, -20, note="soot rubbed on")
for i in range(6):
    m.place(IMPACT / f"impactWood_light_00{(i + 1) % 4}.ogg", W["pirates"] + 0.3 + i * 0.32, -22, note="more climbing")

# The flag comes down, hand over hand; the belaying pins lowered
for i in range(5):
    m.place(RPG / "creak1.ogg", W["tore2"] + i * 0.22, -22, note="halyard running")
m.place(RPG / "cloth4.ogg", W["flag2"], -16, note="the flag drops")
for i in range(3):
    m.place(IMPACT / f"impactWood_light_00{i}.ogg", W["stopped"] + 0.1 + i * 0.12, -20, note="belaying pins lowered")

# The reveal: the gun tilts to its stop, the lines, the pills
m.place(IMPACT / "impactWood_medium_000.ogg", W["far"] - 0.15, -14, note="the gun hits its stop")
m.place(IMPACT / "impactWood_heavy_001.ogg", W["far"], -12, note="far: the shot hits her side")
m.place(SWISH / "swish-3.wav", W["up"], -18, note="Speedy slides in close")
for k, f in [("tall", "click_002.ogg"), ("guns", "click_003.ogg"), ("down2", "click_002.ogg"), ("over", "confirmation_001.ogg"), ("propped", "click_003.ogg"), ("closer2", "confirmation_003.ogg")]:
    m.place(UI / f, W[k], -14, note=f"pill: {k}")
m.place(IMPACT / "impactWood_heavy_003.ogg", W["fired3"] + 0.25, -12, note="propped up: the shot goes up into her side")

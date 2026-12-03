"""Sound for 049: a cue sheet. Run: python engine/tools/mix.py 049-bridge-saved-by-three-holes   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music bed holds one level at both ends, and the river bed under the
closing shot is the same as under the opening one. Two generated effects (the collapses) live in audio/sfx/."""

RAIN = LIB / "ylmir-rain/1.ogg"
FIRE = LIB / "antum-fire/fire-1.wav"
RIVER = WATER / "loop_water_01.ogg"

# Music: under the voice from the first instant to the last; up through the falls, down for the cottage and the reveal.
m.music(MUSIC, [(0.0, -24), (CUT["flood"], -23), (W["swept"], -19), (CUT["arch2"] + 0.5, -21), (W["fell"], -18),
                (CUT["arch3"] + 0.5, -21), (W["archfell"], -17), (CUT["cottage"] + 0.6, -22), (W["laughed"], -21),
                (CUT["built"], -22), (CUT["reveal"] + 0.5, -24), (W["squeezed2"], -21), (W["holes3"], -24),
                (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# The river on fine days (the same bed at both ends of the loop), birds over it
for a, b in [(0.0, CUT["flood"]), (CUT["arch3"], CUT["cottage"]), (CUT["built"], CUT["reveal"]), (CUT["back"], LENGTH)]:
    ends = dict(fade_in=0 if a in (0.0, CUT["back"]) else 0.08, fade_out=0 if b == LENGTH else 0.08, length=b - a, loop=True)
    m.place(RIVER, a, -27, note="the Taff running", **ends)
    m.place(BIRDS, a, -30, note="birds over the river", **ends)
# The storm years: rain and a heavier river; the flood comes up loud
m.place(RAIN, CUT["flood"], -24, fade_in=0.08, fade_out=0.1, length=CUT["arch3"] - CUT["flood"], loop=True, note="rain on the river")
m.place(WATER / "loop_water_03.ogg", CUT["flood"], -24, fade_in=0.1, fade_out=0.1, length=CUT["arch3"] - CUT["flood"], loop=True, note="the river high")
m.place(WATER / "loop_water_02.ogg", W["about"], -15, fade_in=0.8, fade_out=0.1, length=CUT["arch2"] - W["about"], loop=True, note="the flood rising")
m.place(GEN / "sfx100v2_thunder_01.ogg", W["about"] - 0.2, -13, note="thunder: the flood comes")

# Joins: a swish on each whip; the flash into the cottage and the cuts are silent
for k in ["flood", "built"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# 1746: the coins counted out, the contract slid across
for t in [W["p500"], W["p500"] + 0.3, W["pounds"] + 0.2]:
    m.place(RPG / "handleCoins.ogg", t - 0.05, -14, note="coins on the table")
m.place(RPG / "bookPlace1.ogg", W["but"] - 0.15, -18, note="the contract slid across")

# Bridge 1 swept away: stones grinding, pieces splashing into the flood
m.place(GEN / "sfx100v2_stones_01.ogg", W["swept"] - 0.1, -9, note="the bridge breaks up")
m.place(IMPACT / "impactMining_003.ogg", W["swept"], -11, note="stone cracks")
for t, f in [(W["swept"] + 0.5, "splash_04.ogg"), (W["swept"] + 0.8, "splash_09.ogg"), (W["away"], "splash_12.ogg")]:
    m.place(WATER / f, t, -9, note="pieces into the flood")

# Bridge 2: the centring gives way and the arch falls in (generated)
m.place(m.sfx / "centring-snap.mp3", W["fell"] - 0.35, -4, note="generated: the centring snaps, stones fall")
m.place(WATER / "splash_06.ogg", W["fell"] + 1.1, -9, note="the arch hits the water")

# Bridge 3: the crown stones squeezed out, then the arch falls into the river (generated)
m.place(GEN / "sfx100v2_stones_02.ogg", W["squeezed"] - 0.2, -10, note="the crown stones grind and pop")
m.place(IMPACT / "impactMining_001.ogg", W["squeezed"] - 0.1, -12, note="a crack in the crown")
m.place(m.sfx / "arch-collapse.mp3", W["archfell"] - 0.75, -3, note="generated: the arch collapses into the river")

# The cottage: the fire, his pen, the official's steps, the laugh in the narration, two taps on the board
m.place(FIRE, CUT["cottage"], -26, fade_in=0.05, fade_out=0.1, length=CUT["built"] - CUT["cottage"], loop=True, note="the fire in the grate")
m.place(RPG / "bookFlip2.ogg", W["drew"] - 0.1, -22, note="paper on the board")
for i in range(3):
    m.place(RPG / f"footstep0{i + 2}.ogg", W["official"] - 0.75 + i * 0.4, -19, note="the official steps in")
for t in [W["anyway"], W["anyway"] + 0.28]:
    m.place(IMPACT / "impactPlank_medium_001.ogg", t, -17, note="his finger on the board")

# The reveal: a pill pops on each sign; the crown grinds up; the plugs slide out; the arch holds
for k, f in [("balanced", "click_002.ogg"), ("heavy", "click_003.ogg"), ("light", "click_002.ogg"), ("squeezed2", "click_003.ogg"),
             ("took", "click_002.ogg"), ("balanced2", "confirmation_001.ogg"), ("held", "confirmation_003.ogg")]:
    m.place(UI / f, W[k], -15, note=f"pill or beat: {k}")
m.place(GEN / "sfx100v2_stones_03.ogg", W["squeezed2"], -14, note="the crown stones squeezed up")
m.place(IMPACT / "impactMining_000.ogg", W["pressed"], -16, note="the heavy sides press down")
m.place(GEN / "sfx100v2_stones_01.ogg", W["took"], -19, note="the plugs slide out of the holes")

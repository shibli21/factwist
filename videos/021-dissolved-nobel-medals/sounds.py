"""Sound for "The Nobel Medals Hidden in Acid" (021-dissolved-nobel-medals).
Run: python engine/tools/mix.py 021-dissolved-nobel-medals --wav-only   (the full mix runs after the central render)
Times follow the flights in timing.json (CUT) and the word times (W); the few offsets match the constants in the place
files (named beside each line). Library sounds only, all CC0 except the music (CC BY 4.0, credit in the description)."""

# Music: a subtle suspense bed under the whole video, rising while the medals vanish and the flask hides through the
# war, low again under the reveal, fading only in the last second
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s4"], -23), (W["inside"], -21), (W["onlyLiquid"], -17), (W["solution"], -18),
     (CUT["s8"], -24), (CUT["s10"], -22), (LENGTH - 1.0, -23), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: the street outside (through the lab windows, and in the street flights); bubbles in the flask while it works
m.place(OUTSIDE, CUT["s1"], -30, fade_in=0.2, fade_out=0.3, length=CUT["s2"] - CUT["s1"], loop=True, note="street outside the lab window")
m.place(OUTSIDE, CUT["s2"], -26, fade_in=0.1, fade_out=0.3, length=CUT["s3"] - CUT["s2"], loop=True, note="street: morning")
m.place(OUTSIDE, CUT["s5"], -25, fade_in=0.1, fade_out=0.2, length=CUT["s6"] - CUT["s5"], loop=True, note="street: the column passes")
m.place(LIB / "rubberduck-water-40/loop_bubbles_1.ogg", CUT["s4"], -29, fade_in=0.4, fade_out=0.3, length=CUT["s5"] - CUT["s4"], loop=True, note="flask bubbling")
m.place(LIB / "rubberduck-water-40/loop_bubbles_1.ogg", CUT["s6"], -24, fade_in=0.2, fade_out=0.6, length=W["allThere"] - CUT["s6"], loop=True, note="flask bubbling as the medals dissolve")

# Marching boots: two files a little out of step; far and muffled through the lab window, close outside
def march(t0, t1, gain, note):
    t, i = t0, 0
    while t < t1:
        for k, off in enumerate((0.0, 0.045)):
            m.place(IMPACT / f"footstep_concrete_00{(i + k) % 5}.ogg", t + off, gain - 2 * k, note=note)
        t += 0.36
        i += 1
march(0.1, CUT["s2"] - 0.1, -24, "boots far off, through the window (flight 1)")
march(CUT["s5"], CUT["s6"], -14, "boots on the cobbles (flight 5)")
march(CUT["s6"], CUT["s6"] + 2.5, -26, "boots far off, through the window (flight 6)")

# Joins: a swish on every whip pan (the white flashes are silent)
for i, cut in enumerate(("s2", "s4", "s5", "s6")):
    m.place(SWISH / f"swish-{(9, 4, 7, 2)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1: the two medals go into the acid (lab.js DROP = W.two - 0.05, W.medals + 0.05; they reach the surface
# about 0.26 s later and the bottom about 0.42 s later)
for d in (W["two"] - 0.05, W["medals"] + 0.05):
    m.place(LIB / "rubberduck-water-40/splash_02.ogg", d + 0.26, -10, align="onset", note="medal enters the acid")
    m.place(UI / "glass_002.ogg", d + 0.42, -16, note="medal settles on the glass")

# Flight 2: the labels
m.place(UI / "drop_001.ogg", W["april"], -15, note="APRIL 1940 label")
m.place(UI / "tick_002.ogg", W["laue"], -15, note="MAX VON LAUE label")
m.place(UI / "tick_001.ogg", W["franck"], -15, note="JAMES FRANCK label")
m.place(UI / "drop_002.ogg", W["institute"] - 0.1, -15, note="BOHR'S INSTITUTE label")

# Flight 3: the office (office.js LIFT = W.gold1 - 0.1, TURN = W.lauesName - 0.1)
m.place(RPG / "handleCoins.ogg", W["gold1"] - 0.1, -16, note="Bohr lifts Laue's medal from its case")
m.place(UI / "error_004.ogg", W["offence"], -14, note="SERIOUS OFFENCE label")
m.place(UI / "glass_005.ogg", W["engraved"] - 0.1, -17, note="glint on the engraved name")
m.place(UI / "drop_003.ogg", W["george"], -15, note="GEORGE DE HEVESY label")
m.place(UI / "error_004.ogg", W["dugUp"] - 0.05, -14, note="COULD BE DUG UP label")

# Flight 4: the nitric acid (lab.js POUR: grab W.so + 0.25, tip W.turned + 0.45, back W.acid2 + 0.55, down W.acid2 + 1.0)
m.place(UI / "glass_001.ogg", W["so"] + 0.35, -15, note="bottle lifted")
m.place(GEN / "sfx100v2_loop_water_01.ogg", W["turned"] + 0.4, -16, fade_in=0.1, fade_out=0.2, length=W["acid2"] - W["turned"] + 0.2, note="acid poured into the flask")
m.place(UI / "glass_003.ogg", W["acid2"] + 1.0, -14, note="bottle set down")
m.place(UI / "drop_002.ogg", W["acid2"], -15, note="AQUA REGIA label")
m.place(UI / "error_002.ogg", W["looksRight"] - 0.1, -15, note="STILL SOLID label")

# Flight 6: dissolved; the flask goes on the shelf (lab.js CARRY.set = W.see + 0.2)
m.place(UI / "confirmation_002.ogg", W["onlyLiquid"], -15, note="ONLY LIQUID label")
m.place(UI / "glass_004.ogg", W["see"] + 0.2, -12, note="flask set on the shelf")

# Flight 7: the search (lab.js: drawer at CUT.s7 - 0.6, papers at CUT.s7 + 0.9, again at W.solution + 0.2)
m.place(UI / "drop_003.ogg", CUT["s7"] + 0.15, -15, note="DECEMBER 1943 label")
m.place(RPG / "doorOpen_1.ogg", CUT["s7"] + 0.05, -18, note="drawer pulled open")
m.place(RPG / "bookFlip1.ogg", CUT["s7"] + 1.0, -14, note="papers searched")
m.place(RPG / "bookFlip3.ogg", CUT["s7"] + 1.7, -15, note="papers searched")
m.place(RPG / "bookPlace2.ogg", W["solution"] + 0.5, -15, note="a notebook dropped back")
m.place(UI / "confirmation_001.ogg", W["solution"] - 0.05, -15, note="IN SOLUTION label")

# Flight 8: the reveal. A soft tick as atoms leave (reveal.js LEAVE: W.pull - 0.1 to W.gone - 0.15), labels on their words
for i in range(14):
    m.place(UI / ("tick_001.ogg" if i % 2 else "tick_002.ogg"), W["pull"] - 0.1 + i * (W["gone"] - W["pull"] - 0.05) / 13, -21, note="a gold atom pulled into the acid")
m.place(UI / "drop_001.ogg", W["aqua"], -15, note="AQUA REGIA label")
m.place(UI / "drop_002.ogg", W["atoms"], -15, note="GOLD ATOMS label")
m.place(UI / "drop_003.ogg", W["liquid"], -15, note="IN THE LIQUID label")
m.place(UI / "error_004.ogg", W["gone"], -14, note="SHAPE: GONE label")
m.place(UI / "confirmation_003.ogg", W["stillThere"], -13, note="GOLD: STILL THERE label, the atoms glow")

# Flight 9: the workshop (mint.js STRIKE = W.struck + 0.05)
m.place(UI / "confirmation_001.ogg", W["recovered"], -15, note="GOLD RECOVERED label")
m.place(UI / "drop_004.ogg", W["foundation"], -15, note="NOBEL FOUNDATION label")
m.place(RPG / "creak2.ogg", W["struck"] - 0.5, -16, note="the press bar swings")
m.place(IMPACT / "impactMetal_heavy_002.ogg", W["struck"] + 0.05, -5, align="onset", note="the press strikes the medal")
m.place(UI / "glass_006.ogg", W["struck"] + 0.2, -15, note="glint on the new medal")

# Flight 10: the ceremony
m.place(LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav", CUT["s10"], -24, fade_in=0.4, fade_out=0.8, length=LENGTH - CUT["s10"], note="applause in the hall")
m.place(UI / "drop_001.ogg", W["y1952"], -15, note="1952 label")
m.place(UI / "confirmation_003.ogg", W["sameGold"], -13, note="SAME GOLD label and glint")
m.place(UI / "glass_006.ogg", W["sameGold"] + 0.05, -12, note="glint chime on the medal")

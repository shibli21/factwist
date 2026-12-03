"""Sound for 052: a cue sheet. Run: python engine/tools/mix.py 052-concrete-boats-bridge-folly   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music bed holds one level at both ends, and the lakeshore bed under the
closing shot is the same as under the opening. Library sounds only (all CC0 except the CC BY music); nothing generated."""

AUD = LIB  # (the library's audio folder)

# Music: under the voice from the first instant to the last, rising to the 1990 sinking, back down under the reveal.
m.music(MUSIC, [(0.0, -24), (W["then"], -22), (W["filled"], -18), (W["sank"], -17), (W["lake2"], -17), (CUT["s7"] + 0.6, -21),
                (CUT["s8"], -24), (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# The lakeshore, 1921: a calm lake lapping, birds, the open air (the same bed at both ends of the loop)
LAP = WATER / "loop_water_01.ogg"
for a, b in [(0.0, CUT["s2"]), (CUT["back"], LENGTH)]:
    ends = dict(fade_in=0 if a == 0.0 else 0.12, fade_out=0 if b == LENGTH else 0.08, length=b - a, loop=True)
    m.place(OUTSIDE, a, -27, note="lakeshore air", **ends)
    m.place(BIRDS, a, -29, note="birds over the lake", **ends)
    m.place(LAP, a, -28, note="the lake lapping at the landing", **ends)

# Whip into the lake section
m.place(SWISH / "swish-9.wav", CUT["s2"] - 0.09, -15, note="whip into the section")
# The section: under the water, bubbles; the pillar sinks into the mud with a heavy squelch
m.place(WATER / "loop_bubbles_1.ogg", W["but"], -27, fade_in=0.3, fade_out=0.1, length=CUT["s3"] - W["but"], loop=True, note="under the lake")
m.place(UI / "click_002.ogg", W["feet200"], -15, note="pill: 200+ FT DEEP")
m.place(WATER / "slime_04.ogg", W["soft"] + 0.05, -14, note="soft mud")
m.place(IMPACT / "impactSoft_heavy_001.ogg", W["pillar"] - 0.05, -9, note="the pillar settles into the mud")
m.place(WATER / "slime_09.ogg", W["pillar"] + 0.25, -11, note="the pillar sinks in, squelch")
m.place(GEN / "sfx100v2_stones_02.ogg", W["stand"], -15, note="the pillar leans over")

# The barge yard: building-site noise, the mixer, the concrete pouring, Hadley's steps on the dirt
m.place(GEN / "sfx100v2_loop_construction_site.ogg", CUT["s3"], -25, fade_in=0.08, fade_out=0.08, length=CUT["s4"] - CUT["s3"], loop=True, note="the yard")
m.place(GEN / "sfx100v2_loop_machine_02.ogg", CUT["s3"], -29, fade_in=0.08, fade_out=0.08, length=CUT["s4"] - CUT["s3"], loop=True, note="the mixer turning")
m.place(WATER / "slime_03.ogg", W["concrete"] + 0.05, -15, note="wet concrete pours into the forms")
m.place(WATER / "slime_07.ogg", W["concrete"] + 0.75, -17, note="more concrete")
for i in range(9):
    m.place(IMPACT / f"footstep_grass_00{i % 5}.ogg", CUT["s3"] + 0.05 + i * 0.47, -21, note="Hadley's steps on the dirt")

# The club room: a quiet room; the rich man laughs; the pebble plinks into his glass; the newspaper
m.place(LIB / "supergeek-laughter/ogalaughter_2.ogg", W["screwball"] - 0.05, -16, fade_out=0.2, length=1.1, note="the rich man laughs")
m.place(IMPACT / "impactGlass_light_002.ogg", W["stone2"] + 0.32, -8, note="the pebble hits the water in the glass")
m.place(WATER / "bubble_02.ogg", W["stone2"] + 0.38, -16, note="the pebble sinks")
m.place(RPG / "bookFlip2.ogg", W["folly"] - 0.25, -17, note="the newspaper")

# The bridge, 1940: a cheering crowd, applause, cars going by, the lake lapping at the pontoons
m.place(LIB / "starninjas-crowd/crowd_shouting_0.ogg", CUT["s5"], -22, fade_in=0.1, fade_out=0.2, length=CUT["s6"] - CUT["s5"], note="the opening-day crowd")
m.place(LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav", W["opened"] - 0.1, -21, fade_in=0.3, fade_out=0.3, length=CUT["s6"] - W["opened"], note="applause on 'opened'")
m.place(WATER / "loop_water_02.ogg", CUT["s5"], -28, fade_in=0.1, fade_out=0.1, length=CUT["s6"] - CUT["s5"], loop=True, note="water at the pontoons")
m.place(LIB / "yaroslav-car-pass/car1.wav", W["cars"] - 0.6, -17, fade_out=0.3, length=CUT["s6"] - W["cars"] + 0.6, note="cars cross the bridge")
m.place(GEN / "sfx100v2_loop_highway.ogg", W["almost"], -27, fade_in=0.4, fade_out=0.1, length=CUT["s6"] - W["almost"], loop=True, note="traffic")

# The bridge, 1990: the storm (rain and wind-blown water from the flash to the reveal), thunder, the pontoon fills and
# sinks; the cables pull and snap; the rest go under one after another
RAIN = LIB / "ylmir-rain/1.ogg"
m.place(RAIN, CUT["s6"], -19, fade_in=0.05, fade_out=0.12, length=CUT["s8"] - CUT["s6"], loop=True, note="the 1990 storm")
m.place(WATER / "loop_water_03.ogg", CUT["s6"], -21, fade_in=0.05, fade_out=0.1, length=CUT["s7"] - CUT["s6"], loop=True, note="storm waves on the pontoons")
m.place(GEN / "sfx100v2_thunder_01.ogg", W["storm"] - 0.1, -8, note="thunder on 'storm'")
m.place(WATER / "splash_05.ogg", W["giant"], -13, note="waves break over the pontoon's deck")
m.place(RPG / "creak2.ogg", W["filled"], -11, note="the pontoon groans as it fills")
m.place(WATER / "splash_10.ogg", W["sank"] - 0.1, -6, note="it goes under")
m.place(WATER / "loop_bubbles_02.ogg", W["sank"], -18, fade_in=0.1, fade_out=0.6, length=W["lake2"] - W["sank"] + 0.6, loop=True, note="air bubbling up")
m.place(IMPACT / "impactMetal_heavy_002.ogg", W["cabled"] + 0.1, -9, note="the cables pull taut")
m.place(RPG / "creak3.ogg", W["next"], -12, note="the next pontoon tips")
for k, dt in enumerate([0.0, 0.62, 1.24, 1.86, 2.48, 3.1]):
    m.place(WATER / f"splash_0{(k % 4) + 6}.ogg", W["dragged"] + 0.3 + dt, -10 - k, note="another pontoon goes under")
m.place(GEN / "sfx100v2_thunder_01.ogg", W["half"] - 0.2, -14, note="a far rumble")

# The shore, 1990: rain on a coat (the rain bed carries on); the man shrugs
m.place(RPG / "cloth3.ogg", W["shrugged"] - 0.1, -15, note="the shrug")

# The reveal: the lid swings open; a pill pops on each sign; the hole spurts; the doors slide away; the storm's water
# floods cell to cell and the pontoon settles
m.place(RPG / "doorOpen_2.ogg", W["hollow"] - 0.1, -12, note="the deck swings open")
for k, f in [("water2", "click_002.ogg"), ("n96", "confirmation_001.ogg"), ("hole", "click_003.ogg"), ("rest", "confirmation_003.ogg"), ("watertight", "error_004.ogg")]:
    m.place(UI / f, W[k], -14, note=f"pill: {k}")
m.place(WATER / "splash_03.ogg", W["hole"], -12, note="the hole opens")
m.place(GEN / "sfx100v2_loop_water_01.ogg", W["hole"] + 0.05, -16, fade_in=0.05, fade_out=0.3, length=W["rest"] - W["hole"], loop=True, note="the jet into one cell")
for k in range(5):
    m.place(GEN / f"sfx100v2_metal_0{k + 1}.ogg", W["took"] + k * 0.16, -17, note="a watertight door slides away")
m.place(LIB / "ylmir-rain/2.ogg", W["so2"] - 0.4, -21, fade_in=0.6, fade_out=0.25, length=CUT["back"] - W["so2"] + 0.4, note="the storm's rain")
m.place(WATER / "loop_water_03.ogg", W["storms"], -15, fade_in=0.3, fade_out=0.25, length=CUT["back"] - W["storms"], loop=True, note="water runs from cell to cell")
m.place(RPG / "creak1.ogg", W["cell2"], -13, note="the pontoon settles")

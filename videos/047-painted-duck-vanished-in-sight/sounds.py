"""Sound for 047: a cue sheet. Run: python engine/tools/mix.py 047-painted-duck-vanished-in-sight   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music bed holds one level at both ends and the mud bed under the
closing shot is the same as under the opening, so the replay joins. Library sounds only (no generated effects)."""

# Music: under the voice from the first instant to the last; up through Thayer's overreach to Roosevelt's scorn, back
# down for Cott and the reveal.
m.music(MUSIC, [(0.0, -24), (CUT["s5"], -23), (W["flamingos"], -21), (W["scoffed"], -18), (W["absurdities"], -17),
                (CUT["s7"], -21), (CUT["s8"], -24), (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# The mud by the museum: a damp outdoor bed and far birds, the same at both ends of the loop
for a, b in [(0.0, CUT["s2"]), (CUT["s4"], CUT["s5"]), (CUT["back"], LENGTH)]:
    ends = dict(fade_in=0 if a in (0.0, CUT["back"]) else 0.08, fade_out=0 if b == LENGTH else 0.08, length=b - a, loop=True)
    m.place(OUTSIDE, a, -26, note="outdoor bed by the museum", **ends)
    m.place(BIRDS, a, -31, note="far birds", **ends)
# The woods: birdsong closer
m.place(BIRDS, CUT["s3"], -24, fade_in=0.08, fade_out=0.08, length=CUT["s4"] - CUT["s3"], loop=True, note="birdsong in the woods")
m.place(OUTSIDE, CUT["s3"], -29, fade_in=0.08, fade_out=0.08, length=CUT["s4"] - CUT["s3"], loop=True, note="breeze in the woods")

# Whip pans (the flash into 1911 and the cuts are silent)
for k in ["s2", "s4", "s7"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# The hook: brush strokes on the duck, the last one on "vanished"
STATION = LIB / "owlish-home-202/Paper & Stationery"
for i, t in enumerate([0.2, 0.7, W["vanished"] - 0.15]):
    m.place(STATION / f"Stationery_0{i + 1}.wav", t, -24, note="brush stroke on the duck")
m.place(UI / "glass_002.ogg", W["vanished"], -20, note="a soft shimmer as the duck goes flat")

# The studio: brush strokes on the angel and, later, on the red sky
for t in [CUT["s2"] + 0.4, CUT["s2"] + 1.3, W["angels"] - 0.1]:
    m.place(STATION / "Stationery_04.wav", t, -25, note="brush on canvas")
for t in [W["painted3"], W["melting"], W["red"]]:
    m.place(STATION / "Stationery_05.wav", t, -24, note="brush on the flamingo canvas")

# The woods: the bird flutters on "pale underneath"; Thayer taps his sketch
m.place(SWISH / "swish-1.wav", W["pale"] - 0.2, -22, note="the bird's wings flutter")
for t in [W["belly"], W["hid"], W["hid"] + 0.32]:
    m.place(STATION / "Stationery_06.wav", t, -22, note="tap on the sketchbook")

# 1896: the decoy pushed into the mud; footsteps away and back in the wet; the expert's jump
m.place(GEN / "sfx100v2_footstep_wet_01.ogg", W["set"], -16, note="the stake goes into the mud")
for i, t in enumerate([W["four"] + 0.6 + k * 0.42 for k in range(4)]):
    m.place(GEN / f"sfx100v2_footstep_wet_0{i % 3 + 1}.ogg", t, -23, note="Thayer squelches off")
for i, t in enumerate([W["then"] + 0.2 + k * 0.4 for k in range(5)]):
    m.place(GEN / f"sfx100v2_footstep_wet_0{(i + 1) % 3 + 1}.ogg", t, -25, note="the two walk in, far off")
for i, t in enumerate([W["up"] + 0.1 + k * 0.32 for k in range(3)]):
    m.place(GEN / f"sfx100v2_footstep_wet_0{i % 3 + 1}.ogg", t, -19, note="the expert walks up close")
m.place(UI / "confirmation_001.ogg", W["all"], -15, note="pill: all four")

# The studio again: a pill on every animal
m.place(UI / "click_002.ogg", W["every"], -16, note="pill: every animal hides")

# 1911: the slap on the plate, the pages piling up
for t in [W["flamingos3"], W["flamingos3"] + 0.3]:
    m.place(IMPACT / "impactWood_light_002.ogg", t, -12, note="hand slaps the plate")
for k in range(5):
    m.place(STATION / f"Stationery_{10 + k}.wav", W["printed"] - 0.1 + k * 0.22, -19, note="pages piling up")
m.place(RPG / "bookPlace1.ogg", W["pages"] + 0.25, -14, note="the stack lands")

# 1940: the plate dropped in the bin, the duck set on the book
m.place(IMPACT / "impactWood_light_000.ogg", W["threw"] + 0.25 + 0.38, -12, note="the plate lands in the bin")
m.place(RPG / "bookPlace2.ogg", W["kept"] + 0.1, -15, note="the duck set on the book")
m.place(UI / "confirmation_003.ogg", W["called"], -15, note="pill: Thayer's law")

# The reveal: a soft shimmer as the light arrows start; a pill on each step; the two brushes; the melt
m.place(UI / "glass_001.ogg", W["sunlight"], -18, note="sunlight arrows begin")
for k, f in [("bright", "click_002.ogg"), ("shadowed", "click_003.ogg"), ("solid", "confirmation_001.ogg"), ("dark2", "click_002.ogg"), ("white2", "click_003.ogg"), ("cancelled", "click_002.ogg")]:
    m.place(UI / f, W[k], -15, note=f"pill: {k}")
m.place(SWISH / "swish-4.wav", W["dark2"] - 0.15, -18, note="the dark brush sweeps the back")
m.place(SWISH / "swish-5.wav", W["white2"] - 0.15, -18, note="the white brush sweeps the belly")
m.place(UI / "glass_003.ogg", W["flat"], -16, note="the duck melts into the mud")

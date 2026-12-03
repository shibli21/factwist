"""Sound for 058: a cue sheet. Run: python engine/tools/mix.py 058-forger-painted-to-escape   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music bed holds one level at both ends, and the studio bed under the
closing shot is the same as under the opening, so the replay joins. Library sounds only (no generated effects)."""

STATION = LIB / "owlish-home-202/Paper & Stationery"
CAMERA = LIB / "owlish-home-202/Camera"
DRINK = LIB / "owlish-home-202/Drink"
FIRE = LIB / "antum-fire/fire-1.wav"
ROOM = GEN / "sfx100v2_loop_ambient_01.ogg"

# Music: under the voice from the first instant to the last; up through the test going against him and the officer's
# gloat, down for the court, back down under the reveal.
m.music(MUSIC, [(0.0, -24), (CUT["s3"], -23), (W["test"], -21), (W["didnt"], -17), (W["likeisaid"], -17),
                (CUT["s5"] + 0.4, -21), (CUT["s6"], -22), (CUT["s7"], -24), (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# Room tone in every interior; the studio bed is the same at both ends of the loop
for a, b in [(0.0, CUT["s2"]), (CUT["s5"], CUT["s6"]), (CUT["back"], LENGTH)]:
    ends = dict(fade_in=0 if a in (0.0, CUT["back"]) else 0.06, fade_out=0 if b == LENGTH else 0.06, length=b - a, loop=True)
    m.place(ROOM, a, -30, note="studio room tone", **ends)
for a, b, lvl, note in [(CUT["s2"], CUT["s3"], -29, "warehouse room tone"), (CUT["s3"], CUT["s4"], -31, "police room tone"),
                        (CUT["s4"], CUT["s5"], -31, "lab room tone"), (CUT["s6"], CUT["s7"], -31, "courtroom tone"),
                        (CUT["s7"], W["plastic2"] - 0.13, -31, "night studio tone")]:
    m.place(ROOM, a, lvl, fade_in=0.06, fade_out=0.06, length=b - a, loop=True, note=note)

# Joins: a swish on each whip; the push into the cutaway gets a shorter one; the flash and the cuts are silent
for k in ["s2", "s5"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")
m.place(SWISH / "swish-4.wav", W["plastic2"] - 0.25, -19, note="push into the cutaway")

# The hook (and the loop's end): brush on canvas, the guard's arms folding
for t in [0.15, 0.95, 1.9, 2.7]:
    m.place(STATION / "Stationery_04.wav", t, -25, note="brush on canvas")
m.place(LIB / "kenney-rpg/cloth2.ogg", W["police"] - 0.15, -22, note="the guard folds his arms")
for t in [CUT["back"] + 0.25, CUT["back"] + 1.05]:
    m.place(STATION / "Stationery_04.wav", t, -25, note="brush on canvas (loop)")

# The depot: the picture lifted out of the straw, the clerk pins the photo
m.place(LIB / "kenney-rpg/cloth3.ogg", W["vermeer1"] - 0.4, -20, note="the picture lifted out of the straw")
m.place(GEN / "sfx100v2_wood_02.ogg", W["vermeer1"] + 0.3, -22, note="the frame knocks the crate")
m.place(UI / "click_002.ogg", W["goring"], -17, note="pill: Goring's collection")
for i, t in enumerate([W["investigators"] + 0.2, W["sale"], W["painter"]]):
    m.place(STATION / f"Stationery_1{i}.wav", t, -22, note="the string pulled round a pin")
m.place(IMPACT / "impactPlank_medium_000.ogg", W["han"], -19, note="the photo pinned to the board")

# The police room: the file slammed shut, the laugh, the tap on the photo
m.place(LIB / "kenney-rpg/bookClose.ogg", W["treason"], -9, note="the file slammed shut")
m.place(IMPACT / "impactWood_heavy_001.ogg", W["treason"] + 0.01, -13, note="the fist on the table")
m.place(UI / "error_004.ogg", W["death"], -18, note="pill: death penalty")
m.place(GEN / "sfx100v2_wood_01.ogg", W["confessed"] - 0.1, -21, note="the chair scrapes as he stands")
m.place(IMPACT / "impactGeneric_light_001.ogg", W["vermeer2"], -17, note="the officer taps the photo")

# The lab: the swab, the flame, the needle sinks with a hiss, the needle stops with a tick, the taps on the frame
m.place(STATION / "Stationery_20.wav", W["alcohol"], -22, note="the swab dabbed on the corner")
m.place(FIRE, W["pushed"] - 0.2, -24, fade_in=0.15, fade_out=0.25, length=1.3, note="the needle in the flame")
m.place(FIRE, W["sinks"] - 0.25, -21, fade_in=0.05, fade_out=0.2, length=0.6, note="the hot needle hisses into fresh paint")
m.place(IMPACT / "impactGlass_light_002.ogg", W["didnt"] - 0.05, -12, note="the needle stops dead on the hard paint")
m.place(UI / "error_002.ogg", W["didnt"] + 0.05, -18, note="pill: this one stops")
for t in [W["tapped"] + 0.05, W["frame"] + 0.05]:
    m.place(IMPACT / "impactWood_light_001.ogg", t, -14, note="the officer taps the frame")

# July 1945: the brush, the reporters' flashes, pencils
for t in [CUT["s5"] + 0.4, CUT["s5"] + 1.4, W["painted2"]]:
    m.place(STATION / "Stationery_04.wav", t, -24, note="brush on canvas")
for i, t in enumerate([W["reporters"] - 0.05, W["reporters"] + 0.5, W["reporters"] + 1.65, W["reporters"] + 2.2]):
    m.place(CAMERA / f"Camera_0{i % 3 + 1}.wav", t - 0.03, -15, note="press camera flash")
for t in [W["witnesses"], W["witnesses"] + 0.5]:
    m.place(STATION / "Stationery_02.wav", t, -23, note="witnesses' pencils")

# The court: the scalpel, the slide, the gavel twice
m.place(LIB / "kenney-rpg/knifeSlice.ogg", W["cut"], -20, note="the scalpel takes a speck")
m.place(GEN / "sfx100v2_glass_02.ogg", W["samples"] + 0.45, -20, note="the speck on the glass slide")
m.place(UI / "confirmation_002.ogg", W["dropped"] - 0.1, -16, note="pill: treason dropped")
for t in [W["oneyear"] + 0.02, W["forgery"] + 0.02]:
    m.place(IMPACT / "impactWood_heavy_000.ogg", t, -9, note="the gavel")

# The reveal: the jar, the pour, the tray into the oven, the door, the heat, the thermometer
m.place(GEN / "sfx100v2_glass_01.ogg", W["mixed"] - 0.2, -20, note="the jar lifted")
m.place(DRINK / "Drink_03.wav", W["mixed"] + 0.35, -18, note="the resin poured into the paint")
m.place(GEN / "sfx100v2_glass_03.ogg", W["plastic"] + 0.2, -21, note="the jar set down")
m.place(GEN / "sfx100v2_metal_02.ogg", W["baked"], -18, note="the tray rolls into the oven")
m.place(IMPACT / "impactMetal_heavy_002.ogg", W["oven"] - 0.05, -12, note="the oven door shuts")
m.place(FIRE, W["oven"], -20, fade_in=0.4, fade_out=0.15, length=W["plastic2"] - 0.13 - W["oven"], loop=True, note="the oven's heat")
m.place(UI / "click_003.ogg", W["hundred"], -17, note="pill: 100 to 120 C")
# The cutaway: the paint sets and crazes, the grains light up, no plastic in 1660s paint, the needle bounces off
m.place(UI / "glass_002.ogg", W["set"], -18, note="the paint sets")
m.place(LIB / "kenney-rpg/creak2.ogg", W["rock2"], -20, note="the paint crazes")
m.place(UI / "confirmation_001.ogg", W["hard2"], -16, note="pill: rock hard")
m.place(UI / "glass_004.ogg", W["found"] - 0.25, -17, note="the Bakelite grains light up")
m.place(UI / "error_004.ogg", W["never"], -17, note="pill: Vermeer, no plastic")
m.place(SWISH / "swish-1.wav", W["needle2"] - 0.45, -18, note="the giant needle comes down")
m.place(IMPACT / "impactMetal_light_001.ogg", W["needle2"] + 0.05, -9, note="the needle bounces off the hard paint")
m.place(IMPACT / "impactMetal_light_003.ogg", W["needle2"] + 0.4, -18, note="a small second bounce")

"""Sound for "The Railway That Floats on a Swamp" (004-chat-moss).
Run: python engine/tools/mix.py 004-chat-moss --wav-only   (the full mix is run by the central render)
Times follow the places in timing.json (CUT) and the word times (W).
Edit the lines below to adjust timing or levels and rerun; the picture is not rendered again."""

LAUGH = LIB / "supergeek-laughter/ogalaughter_2.ogg"
CROWD = LIB / "starninjas-crowd/crowd_shouting_0.ogg"
CLAP = LIB / "expl0it3r-applause/applause-clapping-church-crowd-immersive.wav"
FIRE = LIB / "antum-fire/fire-1.wav"

# Music: a subtle suspense bed under the whole video, rising through the sinking works and the board meeting to
# Rocket's crossing, low again under the reveal, fading only in the last second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0, -40), (0.31, -24), (22.5, -23), (26.98, -21), (31.04, -19), (35.11, -17), (41.73, -18), (43.89, -24), (55.4, -23), (58.97, -24), (59.94, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: open moss (wind and birds) wherever we are out on the bog; a fire in the committee room
for a, b in ((CUT["s1"], CUT["s2"]), (CUT["s3"], CUT["s4"]), (CUT["s5"], CUT["s7"]), (CUT["s7"], CUT["s8"]), (CUT["s9"], LENGTH)):
    m.place(OUTSIDE, a, -28, fade_in=0.2, fade_out=0.3, length=b - a, loop=True, note="moss ambience")
    m.place(BIRDS, a, -30, fade_in=0.2, fade_out=0.3, length=b - a, loop=True, note="moss birds")
for a, b in ((CUT["s2"], CUT["s3"]), (CUT["s4"], CUT["s5"])):
    m.place(FIRE, a, -31, fade_in=0.2, fade_out=0.3, length=b - a, note="committee room fire")

# Whip pans on the three jumps in space (the other joins are hard cuts; the one white flash, into Rocket, is silent)
for i, at in enumerate((CUT["s2"], CUT["s5"], CUT["s9"])):
    m.place(SWISH / f"swish-{(9, 11, 2)[i]}.wav", at - 0.09, -15, note="whip pan")

# Shot 1 (0.00-3.31): the navvy steps off the line onto the moss and sinks to the knees
m.place(GEN / "sfx100v2_footstep_wet_01.ogg", 1.17, -14, note="step onto the moss")
m.place(GEN / "sfx100v2_footstep_wet_02.ogg", 1.53, -13, note="step onto the moss")
m.place(WATER / "slime_03.ogg", 1.81, -7, note="squelch: he sinks")
m.place(WATER / "slime_07.ogg", 2.19, -11, note="suck of the bog")
m.place(UI / "error_004.ogg", W["soft"] + 0.05, -16, note="TOO SOFT label")

# Shot 2 (3.31-7.55): the plan on the table, the red line drawn
m.place(RPG / "bookFlip2.ogg", 3.51, -16, note="map on the table")
m.place(UI / "drop_001.ogg", W["y1825"], -14, note="1825 label")
for i in range(6):
    m.place(UI / f"scratch_00{1 + i % 5}.ogg", 5.06 + i * 0.32, -19, note="pen on paper")
m.place(UI / "drop_002.ogg", W["liverpool"], -15, note="LIVERPOOL label")
m.place(UI / "drop_003.ogg", W["manchester"], -15, note="MANCHESTER label")

# Shot 3 (7.55-14.74): the probe goes down; Dixon slips off the plank and sinks
m.place(WATER / "slime_05.ogg", 10.06, -10, note="rod pushed into the peat")
m.place(WATER / "slime_09.ogg", 10.76, -12, note="rod sliding down")
m.place(WATER / "bubble_02.ogg", 11.36, -14, note="bubble as the rod goes")
m.place(UI / "drop_004.ogg", W["n30"], -14, note="30 FT DEEP label")
for i, at in enumerate((11.41, 11.81, 12.23)):
    m.place(STEPS_WOOD[i % 4], at, -16, note="Dixon on the plank")
m.place(GEN / "sfx100v2_footstep_wet_03.ogg", 12.7, -12, note="foot off the plank")
m.place(WATER / "splash_04.ogg", 13.01, -8, note="he goes in")
m.place(WATER / "slime_11.ogg", 13.19, -8, note="sinking")
m.place(WATER / "slime_14.ogg", 14.02, -7, note="nearly vanished")
m.place(WATER / "bubble_01.ogg", 14.31, -12, note="bubbles")

# Shot 4 (14.74-22.55): Giles mocks the plan; the committee laughs
m.place(UI / "drop_001.ogg", W["giles"], -15, note="FRANCIS GILES label")
m.place(LAUGH, W["mocked"] + 0.05, -14, fade_out=0.4, length=1.6, note="committee laughs")
m.place(UI / "error_002.ogg", W["senses"], -13, note="IMPOSSIBLE label")
for at in (W["dig"], 21.94, W["bottom"]):
    m.place(GEN / "sfx100v2_wood_hit_01.ogg", at, -14, note="Giles taps the drawing")
m.place(UI / "drop_002.ogg", W["dig"] + 0.02, -16, note="DIG TO THE BOTTOM label")

# Shot 5 (22.55-31.09): wagons pushed and tipped; the spoil sinks; not an inch; the locals laugh
for i, (start, tip) in enumerate(((21.79, 24.98), (23.49, 26.59), (24.02, 27.13))):
    m.place(RPG / f"creak{1 + i}.ogg", max(CUT["s5"], tip - 1.6), -18, note="wagon rolling")
    m.place(IMPACT / f"impactWood_heavy_00{i}.ogg", tip, -9, note="wagon tips")
    m.place(WATER / f"slime_0{2 + i * 2}.ogg", tip + 0.52, -8, note="spoil hits the bog")
    m.place(WATER / f"bubble_0{1 + i}.ogg", tip + 1.1, -13, note="it sinks, glug")
    m.place(WATER / f"bubble_0{3 - i}.ogg", tip + 1.6, -15, note="it sinks, glug")
m.place(UI / "error_005.ogg", W["rise"], -13, note="NOT AN INCH label")
m.place(LAUGH, W["gilesRight"], -15, fade_out=0.3, length=1.2, note="locals laugh")

# Shot 6 (31.09-35.24): the directors on the bog; Stephenson bangs the table
m.place(CROWD, CUT["s6"], -30, fade_in=0.2, fade_out=0.3, length=2.6, note="worried murmur")
m.place(UI / "error_003.ogg", W["ready"], -13, note="READY TO QUIT label")
for at in (33.77, 34.11):
    m.place(IMPACT / "impactWood_heavy_003.ogg", at, -6, note="fist on the table")
m.place(UI / "confirmation_001.ogg", W["keep"], -14, note="KEEP GOING label")

# Shot 7 (35.24-43.85): Rocket crosses (generated steam clip: loud and steady from about 1.0 s in)
m.place(m.sfx / "rocket-steam.mp3", CUT["s7"] - 0.9, -6, fade_in=0.4, fade_out=0.5, length=6.4, note="generated: Rocket steam, 2026-11-23")
m.place(m.sfx / "rocket-steam.mp3", CUT["s7"] + 4.6, -9, fade_in=0.6, fade_out=0.8, length=4.0, note="generated: Rocket steam, running on")
m.place(UI / "drop_001.ogg", W["january"], -15, note="JANUARY 1830 label")
m.place(CROWD, 36.87, -17, fade_in=0.3, fade_out=0.6, length=3.4, note="crowd cheers")
m.place(CLAP, 37.77, -20, fade_in=0.3, fade_out=0.8, length=3.4, note="applause")
m.place(UI / "drop_003.ogg", W["rocket"], -16, note="ROCKET label")
m.place(UI / "error_002.ogg", W["n270"], -12, note="GILES: 270,000 label")
m.place(UI / "confirmation_002.ogg", W["n28"], -11, note="ACTUAL: 28,000 label")

# Shot 8 (43.85-55.44): the reveal
for i in range(8):
    m.place(UI / "tick_002.ogg", 44.82 + i * 0.11, -20, note="dashes run down to the bottom")
m.place(UI / "drop_004.ogg", W["never"], -15, note="30 FT OF PEAT label")
m.place(UI / "error_006.ogg", W["bottom2"], -13, note="THE BOTTOM label")
m.place(RPG / "cloth1.ogg", W["heather"] - 0.1, -12, note="heather laid down")
for i in range(5):
    m.place(IMPACT / f"impactWood_light_00{i}.ogg", W["branches"] + i * 0.2, -17, note="branches dropped on")
for i, at in enumerate((46.83, 47.13)):
    m.place(IMPACT / f"impactPlank_medium_00{i}.ogg", at, -15, note="mat edge hammered down")
for i, at in enumerate((W["hurdles"] + 0.05, W["hurdles"] + 0.45)):
    m.place(IMPACT / f"impactPlank_medium_00{i + 2}.ogg", at, -17, note="hurdles laid on the mat")
m.place(GEN / "sfx100v2_stones_02.ogg", W["gravel"], -10, note="gravel spread")
for i in range(4):
    m.place(IMPACT / f"impactMetal_light_00{i}.ogg", W["rails"] + i * 0.11, -14, note="rails laid")
for at, f in ((W["heather"], "drop_001"), (W["branches"], "drop_002"), (W["hurdles"], "drop_003"), (W["gravel"], "drop_004"), (W["rails"], "drop_001")):
    m.place(UI / f"{f}.ogg", at, -18, note="layer label")
m.place(UI / "confirmation_003.ogg", W["snowshoe"], -14, note="LIKE A SNOWSHOE label")
m.place(m.sfx / "rocket-steam.mp3", 50.84, -12, fade_in=0.5, fade_out=0.6, length=3.0, note="generated: Rocket rolls on")
m.place(UI / "maximize_003.ogg", W["spread"], -12, note="weight arrows spread")
m.place(WATER / "bubble_03.ogg", W["floats"], -15, note="the mat bobs")
m.place(UI / "confirmation_004.ogg", W["floats"] + 0.02, -12, note="IT FLOATS label")

# Shot 9 (55.44-60.00): a modern train runs over the same moss (generated clip: quiet, peaks about 2 s in)
m.place(m.sfx / "modern-train.mp3", 56.63, 8, fade_in=0.4, fade_out=0.6, length=3.4, note="generated: modern electric train passes, 2026-11-23")
m.place(UI / "drop_002.ogg", W["n200"], -16, note="NEARLY 200 YEARS LATER label")
m.place(UI / "confirmation_001.ogg", W["carries"], -13, note="STILL FLOATING label")

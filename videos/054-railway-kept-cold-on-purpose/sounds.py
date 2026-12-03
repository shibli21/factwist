"""Sound for 054: a cue sheet. Run: python engine/tools/mix.py 054-railway-kept-cold-on-purpose   (render.mjs runs it after the render)
m, LENGTH, LOOP, W, CUT, LIB and the library short names are already in scope: see engine/tools/mix.py.
This video loops (timing.json "loop": true): the music bed is at one level at both ends, and the plateau wind runs at one
level under the first and the last flight, so the replay joins. No train sound near the seam, no whoosh at the loop point.
Library first; two generated sounds (audio/sfx/, see audio/CREDITS.md): the plateau wind and the passing train."""

WIND = m.sfx / "plateau-wind.mp3"   # generated, 10 s loop, quiet (about -45 dB rms as made)
TRAIN = m.sfx / "train-pass.mp3"    # generated, 6 s; loudest 2.5 to 3.2 s in

# Music: under the voice from the first instant to the last; up to the thaw and the sinking track, back down for the reveal.
m.music(MUSIC, [(0.0, -24), (W["bank"], -22), (W["melts"], -18), (W["buckles"], -17), (CUT["s5"] + 1.0, -19),
                (W["warmer"], -18), (CUT["s7"] + 0.5, -21), (CUT["s8"], -24), (LENGTH, -24)], note="music bed, CC BY 4.0 Kevin MacLeod")

# The plateau wind: the same bed at both ends of the loop, and under every plateau flight
for a, b in [(0.0, CUT["s2"]), (CUT["s2"], CUT["s4"]), (CUT["s6"], CUT["s8"]), (CUT["back"], LENGTH)]:
    ends = dict(fade_in=0 if a in (0.0, CUT["back"]) else 0.08, fade_out=0 if b == LENGTH else 0.08, length=b - a, loop=True)
    m.place(WIND, a, +12, note="plateau wind", **ends)
m.place(WIND, CUT["s4"], +6, fade_in=0.08, fade_out=0.08, length=CUT["s5"] - CUT["s4"], loop=True, note="wind over the section")
m.place(OUTSIDE, CUT["s5"], -27, fade_in=0.08, fade_out=0.08, length=CUT["s6"] - CUT["s5"], loop=True, note="Alaska: outdoor bed")
m.place(BIRDS, CUT["s5"], -30, fade_in=0.08, fade_out=0.08, length=CUT["s6"] - CUT["s5"], loop=True, note="Alaska: birds in the spruce")

# Whip pans into Alaska, the camp and the noon track (the other joins are cuts; the white flash is silent)
for k in ["s5", "s6", "s7"]:
    m.place(SWISH / "swish-9.wav", CUT[k] - 0.09, -15, note=f"whip into {k}")

# 2001: the labourer's mallet on the stake
for t in [W["china"] + 0.1, W["china"] + 0.9, W["tibetan"] - 0.2, W["tibetan"] + 0.6]:
    m.place(IMPACT / "impactWood_heavy_001.ogg", t, -17, note="mallet on a survey stake")
# 1988: pen on paper while Theroux writes
m.place(RPG / "bookFlip1.ogg", CUT["s3"] + 0.3, -20, note="notebook page")
m.place(RPG / "bookFlip2.ogg", W["written"], -21, note="notebook page")

# The section: the heat comes in, the ice melts (wet), the track sinks with a groan and a creak
m.place(GEN / "sfx100v2_thunder_01.ogg", W["sinks"] - 0.1, -16, note="the bank slumps (low rumble)")
m.place(RPG / "creak2.ogg", W["buckles"] - 0.1, -12, note="the rails bend")
m.place(WATER / "slime_04.ogg", W["melts"], -14, note="ice turning to mud")
m.place(WATER / "loop_water_01.ogg", W["melts"], -28, fade_in=0.4, fade_out=0.3, length=CUT["s5"] - W["melts"], loop=True, note="melt water")

# The camp: the stamp on the frozen crust, the squelch of "soup", the two men digging behind
m.place(IMPACT / "impactSoft_heavy_002.ogg", W["stamped"] + 0.05, -6, note="boot stamps on the frozen mud")
m.place(IMPACT / "impactGlass_light_001.ogg", W["stamped"] + 0.07, -18, note="the crust cracks")
m.place(WATER / "slime_09.ogg", W["soup"], -12, note="soup!")
for i in range(7):
    m.place(IMPACT / "impactMining_002.ogg", CUT["s6"] - 0.5 + i * 0.75, -27, note="digging far behind")

# July 2006: the train rushes past (loudest as its nose passes the camera at W.trains + 0.1)
m.place(TRAIN, W["trains"] + 0.1 - 2.8, -4, fade_in=0.3, fade_out=0.8, note="generated: the train passes")
m.place(UI / "confirmation_002.ogg", W["nothing"], -20, note="pill: NO POWER")

# The reveal, winter: the ammonia boils and bubbles, the fins give off the heat, drops fall back
m.place(WATER / "loop_bubbles_1.ogg", W["boils"], -19, fade_in=0.4, fade_out=0.15, length=CUT["s9"] - W["boils"], loop=True, note="ammonia boiling")
for i, t in enumerate([W["gas"], W["rises"], W["rises"] + 0.6]):
    m.place(WATER / f"bubble_0{i + 1}.ogg", t, -15, note="bubbles of gas")
for t in [W["drips"] + 0.1, W["drips"] + 0.45, W["down"] + 0.05]:
    m.place(WATER / "bubble_02.ogg", t, -20, note="a drop runs back")
m.place(OUTSIDE, CUT["s8"], -30, fade_in=0.1, fade_out=0.05, length=CUT["s9"] - CUT["s8"], loop=True, note="winter air")
for k in ["sealed", "ammonia", "heat", "gas", "air", "drips"]:
    m.place(UI / "click_002.ogg", W[k], -18, note=f"pill: {k}")
# The reveal, summer: still; the one-way arrow and the verdict
m.place(BIRDS, CUT["s9"], -30, fade_in=0.1, fade_out=0.08, length=CUT["back"] - CUT["s9"], loop=True, note="summer birds")
m.place(UI / "click_003.ogg", W["stops"], -16, note="pill: SUMMER: OFF")
m.place(UI / "confirmation_001.ogg", W["heat2"], -15, note="pill: HEAT OUT, NEVER IN")
m.place(UI / "confirmation_003.ogg", W["stays"], -15, note="pill: STAYS FROZEN")
